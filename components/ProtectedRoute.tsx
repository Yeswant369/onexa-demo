"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabaseClient";
import { getCurrentProfile } from "@/lib/auth";
import type { Profile, UserRole } from "@/types/profile";
import RoleSelector from "./RoleSelector";

interface ProtectedRouteProps {
    children: (profile: Profile) => React.ReactNode;
    allowedRoles?: UserRole[];
}

export default function ProtectedRoute({
    children,
    allowedRoles,
}: ProtectedRouteProps) {
    const router = useRouter();
    const [profile, setProfile] = useState<Profile | null>(null);
    const [loading, setLoading] = useState(true);
    const [userId, setUserId] = useState<string | null>(null);

    useEffect(() => {
        const init = async () => {
            // getSession() reads from memory/storage — no network call, no race
            const {
                data: { session },
            } = await supabase.auth.getSession();

            if (!session) {
                router.replace("/");
                return;
            }

            const uid = session.user.id;
            setUserId(uid);

            const p = await getCurrentProfile(uid);
            setProfile(p);
            setLoading(false);
        };

        init();
    }, [router]);

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50">
                <div className="flex flex-col items-center gap-3">
                    <div className="w-10 h-10 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin" />
                    <p className="text-sm text-gray-500 font-medium">Loading...</p>
                </div>
            </div>
        );
    }

    if (!profile?.role && userId) {
        return <RoleSelector userId={userId} />;
    }

    if (
        allowedRoles &&
        profile?.role &&
        !allowedRoles.includes(profile.role)
    ) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
                <div className="text-center max-w-sm">
                    <div className="text-5xl mb-4">🚫</div>
                    <h2 className="text-xl font-bold text-gray-900 mb-2">
                        Access Denied
                    </h2>
                    <p className="text-gray-500 text-sm mb-6">
                        You don&apos;t have permission to view this page.
                    </p>
                    <button
                        onClick={() => router.replace("/dashboard")}
                        className="px-5 py-2.5 bg-indigo-600 text-white font-semibold rounded-xl hover:bg-indigo-700 transition-colors text-sm"
                    >
                        Back to Dashboard
                    </button>
                </div>
            </div>
        );
    }

    if (!profile) return null;

    return <>{children(profile)}</>;
}
