import { Card, CardContent, CardHeader } from "../ui/card";

interface StatCardProps {
    label: string;
    value: string;
    note: string;
}

export function StatCard({ label, value, note }: StatCardProps) {
    return (
        <Card>
            <CardHeader>
                <div className="text-sm text-mutedForeground">{label}</div>
            </CardHeader>
            <CardContent>
                <div className="text-2xl font-semibold">{value}</div>
                <div className="mt-1 text-xs text-mutedForeground">{note}</div>
            </CardContent>
        </Card>
    );
}
