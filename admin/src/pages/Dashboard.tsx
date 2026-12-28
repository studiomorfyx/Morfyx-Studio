import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { SectionHeader } from "../components/common/SectionHeader";
import { StatCard } from "../components/common/StatCard";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { MonthlySalesChart } from "../components/charts/MonthlySalesChart";
import { Table, TableBody, TableCell, TableHead, TableHeaderCell, TableRow } from "../components/ui/table";
import { Badge } from "../components/ui/badge";
import { Button } from "../components/ui/button";
import { adminApi } from "../lib/api";
import { formatRupees } from "../utils/money";

type Progress = "unpaid" | "to_ship" | "shipped" | "delivered" | "cancelled";
type Bucket = { sales: number; orders: number };

interface DashboardData {
    today: Bucket;
    month: Bucket;
    total: Bucket;
    toShip: number;
    unpaid: number;
    cod: { amount: number; orders: number };
    customers: number;
    products: number;
    lowStock: Array<{ id: string; name: string; stock: number }>;
    months: Array<Bucket & { month: string }>;
    recentOrders: Array<{ id: string; customer: string; total: number; progress: Progress; createdAt: string }>;
}

const progressBadge: Record<Progress, { label: string; variant: "info" | "success" | "warning" | "danger" }> = {
    unpaid: { label: "Not paid", variant: "warning" },
    to_ship: { label: "To ship", variant: "info" },
    shipped: { label: "Shipped", variant: "info" },
    delivered: { label: "Delivered", variant: "success" },
    cancelled: { label: "Cancelled", variant: "danger" },
};

const plural = (count: number, word: string) => `${count} ${word}${count === 1 ? "" : "s"}`;
const dateFormat = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Kolkata" });

export function DashboardPage() {
    const [data, setData] = useState<DashboardData | null>(null);
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(true);

    const load = useCallback(async () => {
        setLoading(true);
        setError("");
        try {
            const response = await adminApi.getDashboard();
            setData(response.data);
        } catch {
            setError("The dashboard could not be loaded. Please try again.");
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        load();
    }, [load]);

    return (
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
            <SectionHeader
                title="Dashboard"
                subtitle="Sales count paid orders only. Cancelled orders are left out."
                action={<Button onClick={load} disabled={loading}>{loading ? "Loading..." : "Refresh"}</Button>}
            />
            {error && <p role="alert" className="mt-4 text-sm text-rose-200">{error}</p>}

            {data && (
                <>
                    <div className="mt-6 grid grid-cols-2 gap-4 xl:grid-cols-4">
                        <StatCard label="Today" value={formatRupees(data.today.sales)} note={plural(data.today.orders, "paid order")} />
                        <StatCard label="This month" value={formatRupees(data.month.sales)} note={plural(data.month.orders, "paid order")} />
                        <StatCard label="All time" value={formatRupees(data.total.sales)} note={plural(data.total.orders, "paid order")} />
                        <StatCard label="COD to collect" value={formatRupees(data.cod.amount)} note={`${plural(data.cod.orders, "order")} not delivered yet`} />
                        <StatCard label="To ship" value={String(data.toShip)} note="Paid, not sent yet" />
                        <StatCard label="Not paid" value={String(data.unpaid)} note="Checkout started, payment not confirmed" />
                        <StatCard label="Customers" value={String(data.customers)} note="Registered accounts" />
                        <StatCard label="Products" value={String(data.products)} note={`${data.lowStock.length} low or out of stock`} />
                    </div>

                    <div className="mt-8 grid gap-6 lg:grid-cols-3">
                        <Card className="lg:col-span-2">
                            <CardHeader>
                                <CardTitle>Monthly sales</CardTitle>
                                <p className="text-xs text-mutedForeground">Paid orders, last {data.months.length} months</p>
                            </CardHeader>
                            <CardContent>
                                <MonthlySalesChart data={data.months} />
                            </CardContent>
                        </Card>
                        <Card>
                            <CardHeader>
                                <CardTitle>Low stock</CardTitle>
                                <p className="text-xs text-mutedForeground">2 pieces or fewer left</p>
                            </CardHeader>
                            <CardContent>
                                {data.lowStock.length === 0 && <p className="text-sm text-mutedForeground">All products have enough stock.</p>}
                                <ul className="mt-2 max-h-64 space-y-3 overflow-y-auto text-sm">
                                    {data.lowStock.map((product) => (
                                        <li key={product.id} className="flex items-center justify-between gap-3">
                                            <Link to={`/products/${product.id}`} className="min-w-0 truncate hover:underline">{product.name}</Link>
                                            <Badge className="shrink-0" variant={product.stock <= 0 ? "danger" : "warning"}>
                                                {product.stock <= 0 ? "Out" : `${product.stock} left`}
                                            </Badge>
                                        </li>
                                    ))}
                                </ul>
                            </CardContent>
                        </Card>
                    </div>

                    <Card className="mt-8">
                        <CardHeader>
                            <CardTitle>Recent orders</CardTitle>
                        </CardHeader>
                        <CardContent className="overflow-x-auto">
                            {data.recentOrders.length === 0 ? (
                                <p className="text-sm text-mutedForeground">No orders yet.</p>
                            ) : (
                                <Table>
                                    <TableHead>
                                        <TableRow>
                                            <TableHeaderCell>Order</TableHeaderCell>
                                            <TableHeaderCell>Date</TableHeaderCell>
                                            <TableHeaderCell>Customer</TableHeaderCell>
                                            <TableHeaderCell>Total</TableHeaderCell>
                                            <TableHeaderCell>Status</TableHeaderCell>
                                        </TableRow>
                                    </TableHead>
                                    <TableBody>
                                        {data.recentOrders.map((order) => (
                                            <TableRow key={order.id}>
                                                <TableCell>
                                                    <Link to={`/orders?orderId=${order.id}`} className="font-mono text-xs underline">
                                                        #{order.id.slice(-6)}
                                                    </Link>
                                                </TableCell>
                                                <TableCell className="whitespace-nowrap">{dateFormat.format(new Date(order.createdAt))}</TableCell>
                                                <TableCell>{order.customer}</TableCell>
                                                <TableCell className="whitespace-nowrap">{formatRupees(order.total)}</TableCell>
                                                <TableCell>
                                                    <Badge variant={progressBadge[order.progress].variant}>{progressBadge[order.progress].label}</Badge>
                                                </TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            )}
                        </CardContent>
                    </Card>
                </>
            )}
        </motion.div>
    );
}
