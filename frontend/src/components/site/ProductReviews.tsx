import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { api } from "@/lib/api";
import { StarRating } from "./StarRating";

type PublicReview = { id: string; name: string; rating: number; comment: string; createdAt: string };

const PAGE_SIZE = 5;

export function ProductReviews({ productId }: { productId: string }) {
    const [items, setItems] = useState<PublicReview[]>([]);
    const [total, setTotal] = useState(0);
    const [page, setPage] = useState(1);
    const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");

    useEffect(() => {
        let cancelled = false;
        setStatus("loading");
        api.getReviews(productId, page, PAGE_SIZE)
            .then((response) => {
                if (cancelled) return;
                const next: PublicReview[] = response.data?.items ?? [];
                setItems((current) => (page === 1 ? next : [...current, ...next]));
                setTotal(response.data?.total ?? 0);
                setStatus("ready");
            })
            .catch(() => {
                if (!cancelled) setStatus("error");
            });
        return () => {
            cancelled = true;
        };
    }, [productId, page]);

    return (
        <section className="mt-2 border-t border-border/60 pt-4" aria-label="Customer reviews">
            <h4 className="font-display text-lg">Customer reviews{total > 0 ? ` (${total})` : ""}</h4>

            {status === "error" && <p className="mt-2 text-sm text-muted-foreground">Reviews could not be loaded.</p>}
            {status === "loading" && items.length === 0 && (
                <p className="mt-2 text-sm text-muted-foreground">Loading reviews...</p>
            )}
            {status === "ready" && items.length === 0 && (
                <p className="mt-2 text-sm text-muted-foreground">No reviews yet. Be the first to share yours.</p>
            )}

            <ul className="mt-3 grid gap-3">
                {items.map((review) => (
                    <li key={review.id} className="rounded-2xl border border-border/60 bg-secondary/30 p-3">
                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
                            <StarRating value={review.rating} />
                            <span className="font-semibold">{review.name}</span>
                            <span className="text-green-400">Verified buyer</span>
                            <span className="text-muted-foreground">
                                {new Date(review.createdAt).toLocaleDateString("en-IN", {
                                    day: "numeric",
                                    month: "short",
                                    year: "numeric",
                                })}
                            </span>
                        </div>
                        {review.comment && (
                            <p className="mt-2 whitespace-pre-line break-words text-sm text-muted-foreground">
                                {review.comment}
                            </p>
                        )}
                    </li>
                ))}
            </ul>

            {items.length < total && (
                <button
                    type="button"
                    onClick={() => setPage((current) => current + 1)}
                    disabled={status === "loading"}
                    className="mt-3 rounded-full border border-border px-4 py-2 text-xs hover:bg-secondary/60 transition disabled:opacity-50"
                >
                    Show more
                </button>
            )}

            <p className="mt-3 text-xs text-muted-foreground">
                Bought this? Rate it from{" "}
                <Link to="/orders" className="text-accent underline">
                    My Orders
                </Link>{" "}
                once it is delivered.
            </p>
        </section>
    );
}
