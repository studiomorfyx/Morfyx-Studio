import { useState, type FormEvent } from "react";
import { motion } from "framer-motion";
import { SectionHeader } from "../components/common/SectionHeader";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { Input } from "../components/ui/input";
import { Button } from "../components/ui/button";
import { adminApi } from "../lib/api";
import { useAuthStore } from "../store/authStore";

const MIN_LENGTH = 10;
const MAX_BYTES = 72;

function errorMessage(error: unknown) {
    switch ((error as { status?: number })?.status) {
        case 400:
            return `Use a new password of at least ${MIN_LENGTH} characters that differs from the current one.`;
        case 403:
            return "The current password is incorrect.";
        case 429:
            return "Too many attempts. Wait 15 minutes and try again.";
        default:
            return "The password could not be changed. Please try again.";
    }
}

export function ProfilePage() {
    const user = useAuthStore((state) => state.user);
    const [current, setCurrent] = useState("");
    const [next, setNext] = useState("");
    const [confirm, setConfirm] = useState("");
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [done, setDone] = useState(false);

    const submit = async (event: FormEvent) => {
        event.preventDefault();
        setDone(false);
        if (next.length < MIN_LENGTH) return setError(`The new password needs at least ${MIN_LENGTH} characters.`);
        if (new TextEncoder().encode(next).length > MAX_BYTES) return setError("The new password is too long.");
        if (next === current) return setError("Choose a password that differs from the current one.");
        if (next !== confirm) return setError("The two new passwords do not match.");

        setError("");
        setSaving(true);
        try {
            await adminApi.changePassword({ currentPassword: current, newPassword: next });
            setCurrent("");
            setNext("");
            setConfirm("");
            setDone(true);
        } catch (err) {
            setError(errorMessage(err));
        } finally {
            setSaving(false);
        }
    };

    return (
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
            <SectionHeader title="Admin Profile" subtitle="Your account and password." />

            <div className="mt-6 grid gap-6 lg:grid-cols-2">
                <Card>
                    <CardHeader>
                        <CardTitle>Account</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-1 text-sm">
                        <div>{user?.name}</div>
                        <div className="text-mutedForeground">{user?.email}</div>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader>
                        <CardTitle>Change password</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={submit} className="space-y-3">
                            <input type="hidden" name="username" autoComplete="username" value={user?.email ?? ""} readOnly />
                            <label className="block space-y-1 text-xs text-mutedForeground">
                                <span>Current password</span>
                                <Input type="password" autoComplete="current-password" required value={current} onChange={(e) => setCurrent(e.target.value)} />
                            </label>
                            <label className="block space-y-1 text-xs text-mutedForeground">
                                <span>New password (at least {MIN_LENGTH} characters)</span>
                                <Input type="password" autoComplete="new-password" required value={next} onChange={(e) => setNext(e.target.value)} />
                            </label>
                            <label className="block space-y-1 text-xs text-mutedForeground">
                                <span>New password again</span>
                                <Input type="password" autoComplete="new-password" required value={confirm} onChange={(e) => setConfirm(e.target.value)} />
                            </label>
                            {error && <p role="alert" className="text-sm text-rose-200">{error}</p>}
                            {done && (
                                <p role="status" className="text-sm text-emerald-300">
                                    Password changed. Every other device has been logged out.
                                </p>
                            )}
                            <Button type="submit" disabled={saving}>{saving ? "Saving..." : "Change Password"}</Button>
                        </form>
                    </CardContent>
                </Card>
            </div>
        </motion.div>
    );
}
