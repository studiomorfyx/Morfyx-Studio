import { Order } from "../models/Order";
import { Product } from "../models/Product";
import { User } from "../models/User";
import { Inventory } from "../models/Inventory";

export const getRevenueAnalytics = async () => {
  const result = await Order.aggregate([
    { $match: { orderStatus: { $in: ["paid", "processing", "shipped", "delivered"] } } },
    { $group: { _id: null, total: { $sum: "$totalAmount" }, count: { $sum: 1 } } }
  ]);

  return result[0] || { total: 0, count: 0 };
};

export const getOrderAnalytics = async () => {
  const totalOrders = await Order.countDocuments();
  const pending = await Order.countDocuments({ orderStatus: "pending" });
  const shipped = await Order.countDocuments({ orderStatus: "shipped" });

  return { totalOrders, pending, shipped };
};

export const getProductAnalytics = async () => {
  const totalProducts = await Product.countDocuments();
  const featured = await Product.countDocuments({ featured: true });
  const trending = await Product.countDocuments({ trending: true });

  return { totalProducts, featured, trending };
};

export const getUserAnalytics = async () => {
  const totalUsers = await User.countDocuments({ role: "customer" });
  const totalAdmins = await User.countDocuments({ role: "admin" });

  return { totalUsers, totalAdmins };
};

export const getInventoryAnalytics = async () => {
  const lowStock = await Inventory.find({ $expr: { $lte: ["$stock", "$lowStockThreshold"] } })
    .populate("product", "name")
    .limit(20);

  return { lowStockCount: lowStock.length, lowStock };
};

const IST_OFFSET_MS = 5.5 * 60 * 60 * 1000;
const LOW_STOCK_LIMIT = 2;
const CHART_MONTHS = 6;
const monthKey = (date: Date) => new Date(date.getTime() + IST_OFFSET_MS).toISOString().slice(0, 7);
const dayKey = (date: Date) => new Date(date.getTime() + IST_OFFSET_MS).toISOString().slice(0, 10);
const money = (value: number) => Math.round(value * 100) / 100;

/** Admin edits shipmentStatus while orderStatus stays "processing", so either one can carry the progress. */
const progressOf = (order: { orderStatus: string; shipmentStatus?: string; paymentInfo?: { status?: string } }) => {
  const states = [order.orderStatus, order.shipmentStatus];
  if (states.includes("cancelled")) return "cancelled";
  if (states.includes("delivered")) return "delivered";
  if (states.includes("shipped") || states.includes("picked")) return "shipped";
  return order.paymentInfo?.status === "paid" ? "to_ship" : "unpaid";
};

export const getDashboard = async (now = new Date()) => {
  const [orders, customers, products] = await Promise.all([
    Order.find()
      .select("shippingInfo.name totalAmount remainingCOD paymentInfo.status orderStatus shipmentStatus createdAt")
      .sort({ createdAt: -1 })
      .lean(),
    User.countDocuments({ role: "customer" }),
    Product.find({ status: "active" }).select("name stock").sort({ stock: 1, name: 1 }).lean()
  ]);

  const today = dayKey(now);
  const [year, month] = monthKey(now).split("-").map(Number);
  const months = Array.from({ length: CHART_MONTHS }, (_, index) => {
    const date = new Date(Date.UTC(year, month - CHART_MONTHS + index, 1));
    return { month: date.toISOString().slice(0, 7), sales: 0, orders: 0 };
  });
  const thisMonth = months[months.length - 1];
  const total = { sales: 0, orders: 0 };
  const todayTotal = { sales: 0, orders: 0 };
  const cod = { amount: 0, orders: 0 };
  let toShip = 0;
  let unpaid = 0;

  for (const order of orders) {
    const progress = progressOf(order);
    if (progress === "unpaid") unpaid += 1;
    if (progress === "cancelled" || order.paymentInfo?.status !== "paid") continue;

    const buckets = [total, months.find((entry) => entry.month === monthKey(order.createdAt))];
    if (dayKey(order.createdAt) === today) buckets.push(todayTotal);
    for (const bucket of buckets) {
      if (!bucket) continue;
      bucket.sales = money(bucket.sales + order.totalAmount);
      bucket.orders += 1;
    }

    if (progress === "to_ship") toShip += 1;
    if (progress !== "delivered" && (order.remainingCOD ?? 0) > 0) {
      cod.amount = money(cod.amount + order.remainingCOD);
      cod.orders += 1;
    }
  }

  return {
    today: todayTotal,
    month: { sales: thisMonth.sales, orders: thisMonth.orders },
    total,
    toShip,
    unpaid,
    cod,
    customers,
    products: products.length,
    lowStock: products
      .filter((product) => product.stock <= LOW_STOCK_LIMIT)
      .map((product) => ({ id: String(product._id), name: product.name, stock: product.stock })),
    months,
    recentOrders: orders.slice(0, 6).map((order) => ({
      id: String(order._id),
      customer: order.shippingInfo?.name || "Unknown",
      total: order.totalAmount,
      progress: progressOf(order),
      createdAt: order.createdAt
    }))
  };
};
