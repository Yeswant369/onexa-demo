"use client";

import { useState } from "react";
import { updateRole } from "@/lib/auth";
import type { UserRole } from "@/types/profile";

interface RoleSelectorProps {
    userId: string;
}

const roles: { value: UserRole; label: string; desc: string; icon: string }[] =
    [
        {
            value: "student",
            label: "Student",
            desc: "Access learning content and join scheduled classes",
            icon: "🎓",
        },
        {
            value: "teacher",
            label: "Teacher",
            desc: "Schedule classes and manage your students",
            icon: "📚",
        },
        {
            value: "admin",
            label: "Admin",
            desc: "Full platform management and user oversight",
            icon: "⚙️",
        },
    ];

export default function RoleSelector({ userId }: RoleSelectorProps) {
    const [selected, setSelected] = useState<UserRole | null>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleConfirm = async () => {
        if (!selected) return;
        setLoading(true);
        setError(null);
        try {
            await updateRole(userId, selected);
            // Hard navigate so ProtectedRoute re-runs its effect with fresh profile
            window.location.href = "/dashboard";
        } catch (err: unknown) {
            // Supabase PostgrestError is a plain object, not an Error instance
            let msg = "Failed to set role";
            if (err instanceof Error) msg = err.message;
            else if (err && typeof err === "object" && "message" in err)
                msg = String((err as { message: unknown }).message);
            setError(msg);
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-indigo-50 via-white to-purple-50 px-4 py-8">
            <div className="w-full max-w-lg">
                <div className="text-center mb-8">
                    <div className="inline-flex items-center justify-center w-14 h-14 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-2xl mb-4 shadow-lg">
                        <svg
                            className="w-7 h-7 text-white"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                        >
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                            />
                        </svg>
                    </div>
                    <h1 className="text-2xl font-bold text-gray-900">
                        Choose your role
                    </h1>
                    <p className="mt-2 text-gray-500 text-sm">
                        This sets your access level and cannot be changed without admin
                        approval
                    </p>
                </div>

                <div className="space-y-3">
                    {roles.map((role) => (
                        <button
                            key={role.value}
                            onClick={() => setSelected(role.value)}
                            className={`w-full flex items-center gap-4 p-4 rounded-2xl border-2 text-left transition-all duration-200 ${selected === role.value
                                ? "border-indigo-500 bg-indigo-50 shadow-sm"
                                : "border-gray-200 bg-white hover:border-gray-300 hover:bg-gray-50"
                                }`}
                        >
                            <div
                                className={`w-12 h-12 rounded-xl flex items-center justify-center text-2xl flex-shrink-0 transition-colors ${selected === role.value ? "bg-indigo-100" : "bg-gray-100"
                                    }`}
                            >
                                {role.icon}
                            </div>
                            <div className="min-w-0">
                                <p
                                    className={`font-semibold text-base ${selected === role.value
                                        ? "text-indigo-700"
                                        : "text-gray-900"
                                        }`}
                                >
                                    {role.label}
                                </p>
                                <p className="text-sm text-gray-500 mt-0.5">{role.desc}</p>
                            </div>
                            <div className="ml-auto flex-shrink-0">
                                <div
                                    className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all ${selected === role.value
                                        ? "border-indigo-500 bg-indigo-500"
                                        : "border-gray-300"
                                        }`}
                                >
                                    {selected === role.value && (
                                        <svg
                                            className="w-3 h-3 text-white"
                                            fill="none"
                                            viewBox="0 0 24 24"
                                            stroke="currentColor"
                                        >
                                            <path
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                                strokeWidth={3}
                                                d="M5 13l4 4L19 7"
                                            />
                                        </svg>
                                    )}
                                </div>
                            </div>
                        </button>
                    ))}
                </div>

                {error && (
                    <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-xl text-sm text-red-600">
                        {error}
                    </div>
                )}

                <button
                    onClick={handleConfirm}
                    disabled={!selected || loading}
                    className="mt-6 w-full py-3.5 px-4 bg-gradient-to-r from-indigo-500 to-purple-600 text-white font-semibold rounded-xl shadow-md hover:shadow-lg hover:from-indigo-600 hover:to-purple-700 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed disabled:shadow-none flex items-center justify-center gap-2"
                >
                    {loading ? (
                        <>
                            <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                            <span>Setting up your account...</span>
                        </>
                    ) : (
                        "Continue to Dashboard"
                    )}
                </button>
            </div>
        </div>
    );
}
