import { Star } from "lucide-react";

export function StarRating({ value, className = "h-3 w-3" }: { value: number; className?: string }) {
    const filled = Math.round(value);
    return (
        <span className="inline-flex items-center gap-0.5" role="img" aria-label={`${value} out of 5 stars`}>
            {Array.from({ length: 5 }).map((_, i) => (
                <Star
                    key={i}
                    className={`${className} ${i < filled ? "fill-accent text-accent" : "text-muted-foreground/40"}`}
                />
            ))}
        </span>
    );
}

/** Shows the average only when real customers have reviewed the product. */
export function ProductRating({ rating, count }: { rating: number; count: number }) {
    if (count <= 0) {
        return <span className="text-xs text-muted-foreground">No reviews yet</span>;
    }
    return (
        <span className="inline-flex items-center gap-1 text-xs">
            <StarRating value={rating} />
            <span className="text-muted-foreground ml-1">
                {rating.toFixed(1)} ({count})
            </span>
        </span>
    );
}
