import { formatRupees } from "../../utils/money";

interface MonthlySalesChartProps {
    data: Array<{ month: string; sales: number; orders: number }>;
}

const monthFormat = new Intl.DateTimeFormat("en-IN", { month: "short", year: "2-digit", timeZone: "UTC" });

export function MonthlySalesChart({ data }: MonthlySalesChartProps) {
    const max = Math.max(...data.map((entry) => entry.sales), 1);

    return (
        <ol className="flex gap-2" aria-label="Sales by month">
            {data.map((entry, index) => (
                <li key={entry.month} tabIndex={0} className="group relative min-w-0 flex-1 rounded-lg text-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent">
                    <div className="flex h-48 flex-col justify-end border-b border-border">
                        <div className="mb-1 truncate text-xs">{formatRupees(entry.sales)}</div>
                        <div
                            className="mx-auto w-6 rounded-t bg-primary transition-opacity group-hover:opacity-80"
                            style={{ height: `${(entry.sales / max) * 80}%` }}
                        />
                    </div>
                    <div className="mt-2 text-xs text-mutedForeground">{monthFormat.format(new Date(`${entry.month}-01T00:00:00Z`))}</div>
                    <div className={`pointer-events-none absolute top-0 z-10 w-max rounded-lg border border-border bg-background px-2 py-1 text-xs opacity-0 group-hover:opacity-100 group-focus:opacity-100 ${index < data.length / 2 ? "left-0" : "right-0"}`}>
                        {formatRupees(entry.sales)}, {entry.orders} paid {entry.orders === 1 ? "order" : "orders"}
                    </div>
                </li>
            ))}
        </ol>
    );
}
