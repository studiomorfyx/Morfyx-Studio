import { useEffect, useState, type FormEvent } from "react";
import { Star, X } from "lucide-react";
import { toast } from "sonner";
import { api } from "@/lib/api";

export type MyReview = { id: string; productId: string; rating: number; comment: string };

const LABELS = ["", "Poor", "Fair", "Good", "Very good", "Excellent"];
const MAX_LENGTH = 1000;

function errorMessage(error: any) {
    switch (error?.response?.status) {
        case 401:
            return "Please log in again to submit your review.";
        case 403:
            return "You can review this product once it has been delivered.";
        case 409:
            return "You have already reviewed this product.";
        case 404:
            return "This product is no longer available for review.";
        default:
            return "Your review could not be saved. Please try again.";
    }
}

export function ReviewDialog({
    product,
    existing,
    onClose,
    onSaved,
}: {
    product: { id: string; name: string };
    existing?: MyReview;
    onClose: () => void;
    onSaved: () => void;
}) {
    const [rating, setRating] = useState(existing?.rating ?? 0);
    const [comment, setComment] = useState(existing?.comment ?? "");
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        const onKey = (event: KeyboardEvent) => {
            if (event.key === "Escape") onClose();
        };
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, [onClose]);

    const submit = async (event: FormEvent) => {
        event.preventDefault();
        if (rating < 1) {
            toast.error("Please choose a star rating.");
            return;
        }
        setSaving(true);
        try {
            if (existing) {
                await api.updateReview(existing.id, { rating, comment });
            } else {
                await api.createReview({ productId: product.id, rating, comment });
            }
            toast.success(existing ? "Your review was updated." : "Thank you! Your review is live.");
            onSaved();
            onClose();
        } catch (error) {
            toast.error(errorMessage(error));
        } finally {
            setSaving(false);
        }
    };

    return (
        <div
            className="fixed inset-0 z-[130] grid place-items-center overflow-y-auto bg-black/80 p-4 backdrop-blur-sm"
            onClick={onClose}
        >
            <form
                role="dialog"
                aria-modal="true"
                aria-labelledby="review-title"
                onSubmit={submit}
                onClick={(event) => event.stopPropagation()}
                className="glass neon-border relative w-full max-w-md rounded-3xl p-6"
            >
                <button
                    type="button"
                    onClick={onClose}
                    aria-label="Close"
                    className="absolute right-4 top-4 grid h-9 w-9 place-items-center rounded-full glass"
                >
                    <X className="h-5 w-5" />
                </button>
                <h3 id="review-title" className="pr-10 font-display text-xl">
                    {existing ? "Edit your review" : "Rate this product"}
                </h3>
                <p className="mt-1 text-sm text-muted-foreground">{product.name}</p>

                <fieldset className="mt-5">
                    <legend className="sr-only">Star rating</legend>
                    <div className="flex items-center gap-1">
                        {[1, 2, 3, 4, 5].map((value) => (
                            <label
                                key={value}
                                className="cursor-pointer rounded-lg p-1 focus-within:ring-2 focus-within:ring-accent"
                            >
                                <input
                                    type="radio"
                                    name="rating"
                                    value={value}
                                    checked={rating === value}
                                    onChange={() => setRating(value)}
                                    className="sr-only"
                                    aria-label={`${value} ${value === 1 ? "star" : "stars"}`}
                                />
                                <Star
                                    className={`h-9 w-9 transition ${value <= rating ? "fill-accent text-accent" : "text-muted-foreground/50"}`}
                                />
                            </label>
                        ))}
                        <span className="ml-2 text-sm text-muted-foreground">{LABELS[rating]}</span>
                    </div>
                </fieldset>

                <label className="mt-5 block text-sm">
                    Your feedback (optional)
                    <textarea
                        value={comment}
                        onChange={(event) => setComment(event.target.value)}
                        maxLength={MAX_LENGTH}
                        rows={4}
                        placeholder="How was the quality, paint and packaging?"
                        className="mt-2 w-full rounded-2xl border border-white/10 bg-black/20 p-3 text-sm outline-none focus:border-accent"
                    />
                </label>
                <div className="mt-1 text-right text-xs text-muted-foreground">
                    {comment.length}/{MAX_LENGTH}
                </div>
                <p className="mt-2 text-xs text-muted-foreground">Your first name and last initial are shown with the review.</p>

                <button
                    type="submit"
                    disabled={saving}
                    className="mt-4 w-full rounded-full bg-[image:var(--gradient-button)] px-6 py-3 font-semibold text-primary-foreground glow-pink transition disabled:opacity-50"
                >
                    {saving ? "Saving..." : existing ? "Update review" : "Submit review"}
                </button>
            </form>
        </div>
    );
}
