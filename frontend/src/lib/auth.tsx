import { createContext, useContext, useEffect, useMemo, useState } from "react";

export type User = {
    id?: string;
    _id?: string;
    name: string;
    email: string;
    phone?: string;
    addresses?: any[];
    orderHistory?: any[];
    role?: "customer" | "admin";
};

type AuthContextValue = {
    user: User | null;
    isAuthenticated: boolean;
    /** False until the saved login has been read from the browser. */
    ready: boolean;
    login: (user: User, accessToken?: string) => void;
    logout: () => void;
};

const AuthContext = createContext<AuthContextValue | null>(null);
export const STORAGE_KEY = "morfyx-user";
export const ACCESS_TOKEN_KEY = "morfyx_access_token";

export function AuthProvider({ children }: { children: React.ReactNode }) {
    const [user, setUser] = useState<User | null>(null);
    const [ready, setReady] = useState(false);

    // Load user from localStorage on mount
    useEffect(() => {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) {
            try {
                const parsedUser = JSON.parse(raw);
                if (parsedUser?.role === "admin") {
                    localStorage.removeItem(STORAGE_KEY);
                } else {
                    setUser(parsedUser);
                }
            } catch {
                localStorage.removeItem(STORAGE_KEY);
            }
        }
        setReady(true);
    }, []);

    const login = (nextUser: User, accessToken?: string) => {
        if (nextUser?.role === "admin") {
            return;
        }

        setUser(nextUser);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(nextUser));
        if (typeof accessToken === "string") {
            localStorage.setItem(ACCESS_TOKEN_KEY, accessToken);
        }
    };

    const logout = () => {
        setUser(null);
        localStorage.removeItem(STORAGE_KEY);
        localStorage.removeItem(ACCESS_TOKEN_KEY);
        // Clear auth cookies
        document.cookie = "access_token=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";
        document.cookie = "refresh_token=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";
    };

    const value = useMemo(
        () => ({ user, isAuthenticated: !!user, login, logout, ready }),
        [user, ready],
    );

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
    const ctx = useContext(AuthContext);
    if (!ctx) {
        throw new Error("useAuth must be used within AuthProvider");
    }
    return ctx;
}
