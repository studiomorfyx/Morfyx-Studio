import type { ReactNode } from "react";
import { useAuth } from "@/lib/auth";
import { useCart } from "@/lib/cart";

/**
 * Waits until the saved login and cart are read from the browser.
 * Account pages redirect visitors who are logged out, so they must not run before that.
 */
export function RequireReady({ children }: { children: ReactNode }) {
    const { ready: authReady } = useAuth();
    const { ready: cartReady } = useCart();
    return authReady && cartReady ? <>{children}</> : null;
}
