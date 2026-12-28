import { useCallback, useEffect, useState } from "react";
import { motion } from "framer-motion";
import { SectionHeader } from "../components/common/SectionHeader";
import { Card, CardContent } from "../components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeaderCell, TableRow } from "../components/ui/table";
import { Badge } from "../components/ui/badge";
import { Button } from "../components/ui/button";
import { adminApi } from "../lib/api";

interface AdminReview {
    id: string;
    product: string;
    customer: string;
    email: string;
    rating: number;
    comment: string;
    hidden: boolean;
    createdAt: string;
}

const PAGE_SIZE = 20;

export function ReviewsPage() {
    const [reviews, setReviews] = useState<AdminReview[]>([]);
    const [total, setTotal] = useState(0);
    const [page, setPage] = useState(1);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [busyId, setBusyId] = useState<string | null>(null);

    const load = useCallback(async () => {
        setLoading(true);
        setError("");
        try {
            const response = await adminApi.getReviews({ page, limit: PAGE_SIZE });
            setReviews(response.data?.items ?? []);
            setTotal(response.data?.total ?? 0);
        } catch {
            setError("Reviews could not be loaded.");
        } finally {
            setLoading(false);
        }
    }, [page]);

    useEffect(() => {
        load();
    }, [load]);

    const toggle = async (review: AdminReview) => {
        setBusyId(review.id);
        setError("");
        try {
            await adminApi.setReviewHidden(review.id, !review.hidden);
            setReviews((current) =>
                current.map((item) => (item.id === review.id ? { ...item, hidden: !review.hidden } : item))
            );
        } catch {
            setError("The review could not be updated.");
        } finally {
            setBusyId(null);
        }
    };

    const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));

    return (
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
            <SectionHeader
                title="Reviews"
                subtitle="Ratings and feedback from customers whose order was delivered. Hide spam or abuse only."
            />
            {error && <p className="mt-4 text-sm text-rose-200">{error}</p>}

            <Card className="mt-6">
                <CardContent className="overflow-x-auto">
                    <Table>
                        <TableHead>
                            <TableRow>
                                <TableHeaderCell>Product</TableHeaderCell>
                                <TableHeaderCell>Customer</TableHeaderCell>
                                <TableHeaderCell>Rating</TableHeaderCell>
                                <TableHeaderCell>Feedback</TableHeaderCell>
                                <TableHeaderCell>Status</TableHeaderCell>
                                <TableHeaderCell>Action</TableHeaderCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {reviews.map((review) => (
                                <TableRow key={review.id}>
                                    <TableCell>{review.product}</TableCell>
                                    <TableCell>
                                        <div>{review.customer}</div>
                                        <div className="text-xs text-mutedForeground">{review.email}</div>
                                    </TableCell>
                                    <TableCell className="whitespace-nowrap">{review.rating} / 5</TableCell>
                                    <TableCell>
                                        <div className="max-w-sm whitespace-pre-line break-words">{review.comment || "—"}</div>
                                        <div className="mt-1 text-xs text-mutedForeground">
                                            {new Date(review.createdAt).toLocaleDateString("en-IN")}
                                        </div>
                                    </TableCell>
                                    <TableCell>
                                        <Badge variant={review.hidden ? "danger" : "success"}>
                                            {review.hidden ? "Hidden" : "Live"}
                                        </Badge>
                                    </TableCell>
                                    <TableCell>
                                        <Button
                                            size="sm"
                                            variant="outline"
                                            disabled={busyId === review.id}
                                            onClick={() => toggle(review)}
                                        >
                                            {review.hidden ? "Show" : "Hide"}
                                        </Button>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                    {!loading && !error && reviews.length === 0 && (
                        <p className="py-8 text-center text-sm text-mutedForeground">No reviews yet.</p>
                    )}
                    {loading && <p className="py-8 text-center text-sm text-mutedForeground">Loading reviews...</p>}
                </CardContent>
            </Card>

            {pages > 1 && (
                <div className="mt-4 flex items-center justify-end gap-3 text-sm">
                    <Button size="sm" variant="outline" disabled={page <= 1} onClick={() => setPage(page - 1)}>Prev</Button>
                    Page {page} of {pages}
                    <Button size="sm" variant="outline" disabled={page >= pages} onClick={() => setPage(page + 1)}>Next</Button>
                </div>
            )}
        </motion.div>
    );
}
