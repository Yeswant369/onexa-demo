"use client";
export const dynamic = "force-dynamic";


import { useEffect, useState, useCallback } from "react";
import { supabase } from "@/lib/supabaseClient";
import Navbar from "@/components/Navbar";
import ProtectedRoute from "@/components/ProtectedRoute";
import type { Profile, UserRole } from "@/types/profile";

const ROLES: UserRole[] = ["student", "teacher", "admin"];

const roleStyles: Record<UserRole, string> = {
    student: "bg-blue-100 text-blue-700",
    teacher: "bg-emerald-100 text-emerald-700",
    admin: "bg-purple-100 text-purple-700",
};

function AdminDashboard({ profile }: { profile: Profile }) {
    const [users, setUsers] = useState<Profile[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [updating, setUpdating] = useState<string | null>(null);
    const [search, setSearch] = useState("");

    const fetchUsers = useCallback(async () => {
        setLoading(true);
        const { data, error } = await supabase
            .from("profiles")
            .select("*")
            .order("full_name", { ascending: true });

        if (error) setError(error.message);
        else setUsers(data ?? []);
        setLoading(false);
    }, []);

    useEffect(() => {
        fetchUsers();
    }, [fetchUsers]);

    const handleRoleChange = async (userId: string, newRole: UserRole) => {
        setUpdating(userId);
        const { error } = await supabase
            .from("profiles")
            .update({ role: newRole })
            .eq("id", userId);

        if (error) {
            setError(error.message);
        } else {
            setUsers((prev) =>
                prev.map((u) => (u.id === userId ? { ...u, role: newRole } : u))
            );
        }
        setUpdating(null);
    };

    const filtered = users.filter((u) =>
        [u.full_name, u.state, u.role]
            .filter(Boolean)
            .join(" ")
            .toLowerCase()
            .includes(search.toLowerCase())
    );

    const counts = {
        total: users.length,
        students: users.filter((u) => u.role === "student").length,
        teachers: users.filter((u) => u.role === "teacher").length,
        admins: users.filter((u) => u.role === "admin").length,
        unassigned: users.filter((u) => !u.role).length,
    };

    return (
        <div className="min-h-screen bg-gray-50">
            <Navbar profile={profile} />

            <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
                {/* Header */}
                <div>
                    <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">
                        Admin Dashboard
                    </h1>
                    <p className="mt-1 text-gray-500 text-sm">
                        Manage all users and their roles
                    </p>
                </div>

                {/* Stats */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {[
                        { label: "Total Users", value: counts.total, color: "bg-gray-50 border-gray-100 text-gray-800" },
                        { label: "Students", value: counts.students, color: "bg-blue-50 border-blue-100 text-blue-800" },
                        { label: "Teachers", value: counts.teachers, color: "bg-emerald-50 border-emerald-100 text-emerald-800" },
                        { label: "Unassigned", value: counts.unassigned, color: "bg-amber-50 border-amber-100 text-amber-800" },
                    ].map((s) => (
                        <div
                            key={s.label}
                            className={`rounded-2xl border p-4 ${s.color}`}
                        >
                            <div className="text-2xl sm:text-3xl font-bold">{s.value}</div>
                            <div className="text-xs font-medium mt-0.5 opacity-70">
                                {s.label}
                            </div>
                        </div>
                    ))}
                </div>

                {error && (
                    <div className="p-4 bg-red-50 border border-red-200 rounded-xl text-sm text-red-600">
                        {error}
                    </div>
                )}

                {/* Search + Table */}
                <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                    {/* Search bar */}
                    <div className="p-4 border-b border-gray-100">
                        <div className="relative">
                            <svg
                                className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400"
                                fill="none"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={2}
                                    d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                                />
                            </svg>
                            <input
                                type="text"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Search by name, state, or role..."
                                className="w-full pl-9 pr-4 py-2.5 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent focus:bg-white transition-all"
                            />
                        </div>
                    </div>

                    {/* Desktop Table */}
                    {loading ? (
                        <div className="p-8 text-center">
                            <div className="w-8 h-8 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin mx-auto" />
                            <p className="text-sm text-gray-400 mt-3">Loading users...</p>
                        </div>
                    ) : filtered.length === 0 ? (
                        <div className="p-12 text-center">
                            <div className="text-4xl mb-3">👥</div>
                            <p className="text-gray-500 text-sm">No users found.</p>
                        </div>
                    ) : (
                        <>
                            {/* Desktop table */}
                            <div className="hidden sm:block overflow-x-auto">
                                <table className="w-full">
                                    <thead>
                                        <tr className="bg-gray-50 border-b border-gray-100">
                                            <th className="text-left py-3 px-5 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                                                User
                                            </th>
                                            <th className="text-left py-3 px-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                                                Age
                                            </th>
                                            <th className="text-left py-3 px-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                                                State
                                            </th>
                                            <th className="text-left py-3 px-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                                                Role
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-50">
                                        {filtered.map((user) => (
                                            <tr
                                                key={user.id}
                                                className="hover:bg-gray-50 transition-colors"
                                            >
                                                <td className="py-3.5 px-5">
                                                    <div className="flex items-center gap-3">
                                                        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-400 to-purple-500 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                                                            {user.full_name
                                                                ? user.full_name
                                                                    .split(" ")
                                                                    .map((n) => n[0])
                                                                    .join("")
                                                                    .toUpperCase()
                                                                    .slice(0, 2)
                                                                : "?"}
                                                        </div>
                                                        <span className="text-sm font-medium text-gray-900 truncate max-w-[160px]">
                                                            {user.full_name ?? "—"}
                                                        </span>
                                                    </div>
                                                </td>
                                                <td className="py-3.5 px-4 text-sm text-gray-600">
                                                    {user.age ?? "—"}
                                                </td>
                                                <td className="py-3.5 px-4 text-sm text-gray-600">
                                                    {user.state ?? "—"}
                                                </td>
                                                <td className="py-3.5 px-4">
                                                    <div className="flex items-center gap-2">
                                                        {updating === user.id ? (
                                                            <div className="w-4 h-4 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
                                                        ) : null}
                                                        <select
                                                            value={user.role ?? ""}
                                                            onChange={(e) =>
                                                                handleRoleChange(
                                                                    user.id,
                                                                    e.target.value as UserRole
                                                                )
                                                            }
                                                            disabled={updating === user.id}
                                                            className={`text-xs font-semibold px-2.5 py-1.5 rounded-lg border-0 focus:outline-none focus:ring-2 focus:ring-indigo-500 cursor-pointer transition-colors disabled:opacity-50 ${user.role
                                                                    ? roleStyles[user.role]
                                                                    : "bg-gray-100 text-gray-500"
                                                                }`}
                                                        >
                                                            <option value="">Unassigned</option>
                                                            {ROLES.map((r) => (
                                                                <option key={r} value={r}>
                                                                    {r.charAt(0).toUpperCase() + r.slice(1)}
                                                                </option>
                                                            ))}
                                                        </select>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>

                            {/* Mobile card list */}
                            <div className="sm:hidden divide-y divide-gray-50">
                                {filtered.map((user) => (
                                    <div key={user.id} className="p-4 space-y-3">
                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-400 to-purple-500 flex items-center justify-center text-white text-sm font-bold flex-shrink-0">
                                                {user.full_name
                                                    ? user.full_name
                                                        .split(" ")
                                                        .map((n) => n[0])
                                                        .join("")
                                                        .toUpperCase()
                                                        .slice(0, 2)
                                                    : "?"}
                                            </div>
                                            <div className="min-w-0">
                                                <p className="text-sm font-semibold text-gray-900 truncate">
                                                    {user.full_name ?? "—"}
                                                </p>
                                                <p className="text-xs text-gray-500">
                                                    {[user.state, user.age ? `Age ${user.age}` : null]
                                                        .filter(Boolean)
                                                        .join(" · ") || "No details"}
                                                </p>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            {updating === user.id && (
                                                <div className="w-4 h-4 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
                                            )}
                                            <select
                                                value={user.role ?? ""}
                                                onChange={(e) =>
                                                    handleRoleChange(user.id, e.target.value as UserRole)
                                                }
                                                disabled={updating === user.id}
                                                className={`text-xs font-semibold px-3 py-2 rounded-xl border-0 focus:outline-none focus:ring-2 focus:ring-indigo-500 cursor-pointer transition-colors disabled:opacity-50 ${user.role
                                                        ? roleStyles[user.role]
                                                        : "bg-gray-100 text-gray-500"
                                                    }`}
                                            >
                                                <option value="">Unassigned</option>
                                                {ROLES.map((r) => (
                                                    <option key={r} value={r}>
                                                        {r.charAt(0).toUpperCase() + r.slice(1)}
                                                    </option>
                                                ))}
                                            </select>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </>
                    )}

                    {/* Footer */}
                    {!loading && filtered.length > 0 && (
                        <div className="px-5 py-3 border-t border-gray-100 flex items-center justify-between">
                            <p className="text-xs text-gray-400">
                                Showing {filtered.length} of {users.length} users
                            </p>
                        </div>
                    )}
                </div>
            </main>
        </div>
    );
}

export default function AdminPage() {
    return (
        <ProtectedRoute allowedRoles={["admin"]}>
            {(profile) => <AdminDashboard profile={profile} />}
        </ProtectedRoute>
    );
}
