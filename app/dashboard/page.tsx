"use client";
export const dynamic = "force-dynamic";


import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { getCurrentProfile } from "@/lib/auth";
import { supabase } from "@/lib/supabaseClient";
import ProtectedRoute from "@/components/ProtectedRoute";
import type { Profile } from "@/types/profile";

function DashboardRedirect({ profile }: { profile: Profile }) {
    const router = useRouter();

    useEffect(() => {
        if (profile.role === "student") router.replace("/dashboard/student");
        else if (profile.role === "teacher") router.replace("/dashboard/teacher");
        else if (profile.role === "admin") router.replace("/dashboard/admin");
    }, [profile.role, router]);

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50">
            <div className="flex flex-col items-center gap-3">
                <div className="w-10 h-10 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin" />
                <p className="text-sm text-gray-500 font-medium">
                    Redirecting to your dashboard...
                </p>
            </div>
        </div>
    );
}

export default function DashboardPage() {
    return (
        <ProtectedRoute>
            {(profile) => <DashboardRedirect profile={profile} />}
        </ProtectedRoute>
    );
}
