import { supabase } from "./supabaseClient";
import type { Profile } from "@/types/profile";

/**
 * Get the current user's profile.
 * Accepts an optional userId to avoid calling getUser() again
 * when we already have the id from getSession().
 */
export async function getCurrentProfile(
    userId?: string
): Promise<Profile | null> {
    let uid = userId;

    if (!uid) {
        const {
            data: { session },
        } = await supabase.auth.getSession();
        uid = session?.user?.id;
    }

    if (!uid) return null;

    const { data, error } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", uid)
        .single();

    if (error) {
        if (error.code === "PGRST116") return null;
        console.error("Error fetching profile:", error.message);
        return null;
    }

    return data as Profile;
}

export async function signInWithGoogle() {
    const { error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
            redirectTo: `${window.location.origin}/dashboard`,
        },
    });
    if (error) throw error;
}

export async function signOut() {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
}

export async function updateRole(
    userId: string,
    role: "student" | "teacher" | "admin"
) {
    const { error } = await supabase
        .from("profiles")
        .update({ role })
        .eq("id", userId);

    if (error) throw error;
}
