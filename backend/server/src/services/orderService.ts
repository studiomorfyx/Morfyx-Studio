import type { FilterQuery } from "mongoose";
import { Order, OrderDocument } from "../models/Order";
import { Product } from "../models/Product";
import { ApiError } from "../utils/apiError";
import { parsePagination } from "../utils/pagination";

export const createOrder = async (payload: any) => {
  const orderedProducts = Array.isArray(payload.orderedProducts) ? payload.orderedProducts : [];
  if (!payload.user || orderedProducts.length === 0) {
    throw new ApiError(400, "Order items are required");
  }

  type NormalizedOrderItem = {
    product: unknown;
    name: string;
    price: number;
    quantity: number;
    image?: string;
  };

  const productIds = orderedProducts.map((item: any) => String(item.product));
  const uniqueProductIds = Array.from(new Set(productIds));
  const products = await Product.find({ _id: { $in: uniqueProductIds }, status: "active" });
  const productMap = new Map(products.map((p) => [String(p._id), p]));

  const normalizedItems: NormalizedOrderItem[] = orderedProducts.map((item: any) => {
    const productId = String(item.product);
    const product = productMap.get(productId);
    const quantity = Number(item.quantity);

    if (!product) {
      throw new ApiError(404, `Product not found: ${productId}`);
    }

    if (!Number.isInteger(quantity) || quantity <= 0) {
      throw new ApiError(400, `Invalid quantity for product: ${product.name}`);
    }

    if (product.stock < quantity) {
      throw new ApiError(400, `Insufficient stock for product: ${product.name}`);
    }

    // price is what the customer pays; discountPrice only holds the struck-through MRP.
    const unitPrice = Number(product.price);
    if (!Number.isFinite(unitPrice) || unitPrice <= 0) {
      throw new ApiError(400, `Invalid price for product: ${product.name}`);
    }
    return {
      product: product._id,
      name: product.name,
      price: unitPrice,
      quantity,
      image: product.images?.[0]?.url
    };
  });

  const totalAmount = Number(
    normalizedItems
      .reduce((sum: number, item: NormalizedOrderItem) => sum + item.price * item.quantity, 0)
      .toFixed(2)
  );

  return Order.create({
    user: payload.user,
    customerEmail: (payload.customerEmail || "").toString().trim().toLowerCase(),
    orderedProducts: normalizedItems,
    totalAmount,
    shippingInfo: payload.shippingInfo,
    paymentInfo: {
      provider: "razorpay",
      status: "pending",
      advancePaid: false
    },
    orderStatus: "pending",
    shipmentStatus: "not_created"
  });
};

export const getUserOrders = async (userId: string, query: any = {}) => {
  const { page, limit, skip } = parsePagination(query);
  const filter = { user: userId };

  const [total, orders] = await Promise.all([
    Order.countDocuments(filter),
    Order.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
  ]);

  return {
    items: orders,
    pagination: {
      page,
      limit,
      total,
      pages: Math.ceil(total / limit)
    }
  };
};

export const getAllOrders = async () => {
  const orders = await Order.find()
    .sort({ createdAt: -1 })
    .populate("user", "name email");

  // Transform data for admin display
  return orders.map((order: any) => ({
    _id: order._id,
    customer: order.shippingInfo?.name || order.user?.name || "Unknown",
    customerEmail: order.customerEmail || order.user?.email || "N/A",
    orderStatus: order.orderStatus || "pending",
    paymentStatus: order.paymentInfo?.status || "pending",
    total: order.totalAmount,
    advanceAmount: order.advanceAmount,
    remainingCOD: order.remainingCOD,
    createdAt: order.createdAt,
    itemCount: order.orderedProducts?.length || 0,
    shipmentId: order.shipmentId,
    trackingId: order.trackingId,
    deliveryDays: order.deliveryDays,
    shipmentStatus: order.shipmentStatus,
    shippingInfo: {
      name: order.shippingInfo?.name,
      address: order.shippingInfo?.address,
      addressLine1: order.shippingInfo?.addressLine1,
      addressLine2: order.shippingInfo?.addressLine2,
      landmark: order.shippingInfo?.landmark,
      city: order.shippingInfo?.city,
      state: order.shippingInfo?.state,
      postalCode: order.shippingInfo?.postalCode,
      phone: order.shippingInfo?.phone
    }
  }));
};

// The admin panel only edits the shipment, so the order status follows it.
const ORDER_STATUS_BY_SHIPMENT: Record<string, OrderDocument["orderStatus"]> = {
  not_created: "processing",
  pending: "processing",
  picked: "shipped",
  shipped: "shipped",
  delivered: "delivered"
};

export const updateOrderStatus = async (
  id: string,
  status?: string,
  trackingId?: string,
  shipmentStatus?: string,
  deliveryDays?: number
) => {
  // Cancelling also has to return the stock, so it has its own path.
  if (status === "cancelled" || shipmentStatus === "cancelled") return cancelOrderAsAdmin(id);

  const order = await Order.findById(id);
  if (!order) throw new ApiError(404, "Order not found");
  if (order.orderStatus === "cancelled") throw new ApiError(409, "This order is cancelled");

  const hasShipmentUpdate = trackingId !== undefined || shipmentStatus !== undefined;
  const movingToShipmentState = status === "processing" || status === "shipped" || status === "delivered";
  const isPaymentVerified = order.paymentInfo?.status === "paid";

  if ((hasShipmentUpdate || movingToShipmentState) && !isPaymentVerified) {
    throw new ApiError(400, "Payment must be verified before shipment updates");
  }

  const update: Record<string, unknown> = {};

  if (status !== undefined) {
    update.orderStatus = status;
  }

  if (trackingId !== undefined) {
    update.trackingId = trackingId;
  }

  if (shipmentStatus !== undefined) {
    update.shipmentStatus = shipmentStatus;
    const nextStatus = ORDER_STATUS_BY_SHIPMENT[shipmentStatus];
    if (nextStatus) {
      update.orderStatus = nextStatus;
    }
  }

  if (deliveryDays !== undefined) {
    update.deliveryDays = deliveryDays;
  }

  if (Object.keys(update).length === 0) {
    return order;
  }

  const updatedOrder = await Order.findByIdAndUpdate(id, update, { new: true });
  if (!updatedOrder) throw new ApiError(404, "Order not found");

  return updatedOrder;
};

/**
 * Cancels an order once and puts paid items back in stock (stock is only taken on payment).
 * The filter makes the update atomic, so a double click cannot return the stock twice.
 */
const cancelMatchingOrder = async (filter: FilterQuery<OrderDocument>, reason: string) => {
  const order = await Order.findOneAndUpdate(
    filter,
    { orderStatus: "cancelled", shipmentStatus: "cancelled", cancellationDate: new Date(), cancellationReason: reason },
    { new: true }
  );
  if (!order) return null;

  if (order.paymentInfo?.status === "paid") {
    await Promise.all(
      order.orderedProducts.map((item) =>
        Product.updateOne({ _id: item.product }, { $inc: { stock: item.quantity } })
      )
    );
  }

  return order;
};

export const cancelOrderAsAdmin = async (id: string) => {
  const order = await cancelMatchingOrder(
    { _id: id, orderStatus: { $nin: ["cancelled", "delivered"] }, shipmentStatus: { $ne: "delivered" } },
    "Cancelled by the store"
  );
  if (order) return order;

  if (!(await Order.exists({ _id: id }))) throw new ApiError(404, "Order not found");
  throw new ApiError(409, "Delivered or cancelled orders cannot be cancelled");
};

/** Customers can only cancel before dispatch, as the returns policy says. */
export const cancelOrder = async (id: string, userId: string) => {
  const order = await cancelMatchingOrder(
    {
      _id: id,
      user: userId,
      orderStatus: { $in: ["pending", "paid", "processing"] },
      shipmentStatus: { $nin: ["picked", "shipped", "delivered", "cancelled"] }
    },
    "Cancelled by the customer"
  );
  if (order) return order;

  if (!(await Order.exists({ _id: id, user: userId }))) throw new ApiError(404, "Order not found");
  throw new ApiError(409, "This order can no longer be cancelled");
};

/**
 * Update product stock after successful payment
 * Decreases stock for each product in the order based on purchased quantity
 */
export const updateStockAfterPayment = async (orderId: string) => {
  const order = await Order.findById(orderId);
  if (!order) throw new ApiError(404, "Order not found");

  // Decrease stock for each product in the order
  for (const orderedProduct of order.orderedProducts) {
    const product = await Product.findById(orderedProduct.product);
    if (!product) {
      console.warn(`Product ${orderedProduct.product} not found for order ${orderId}`);
      continue;
    }

    // Decrease stock by purchased quantity
    product.stock = Math.max(0, product.stock - orderedProduct.quantity);
    await product.save();

    console.log(
      `✅ Stock updated for ${product.name}: Decreased by ${orderedProduct.quantity}, New stock: ${product.stock}`
    );
  }

  return order;
};
