"use client";
export const dynamic = "force-dynamic";


import { useEffect, useState, useCallback } from "react";
import { supabase } from "@/lib/supabaseClient";
import Navbar from "@/components/Navbar";
import ProtectedRoute from "@/components/ProtectedRoute";
import ScheduleForm from "@/components/ScheduleForm";
import type { Profile } from "@/types/profile";
import type { ScheduledClass } from "@/types/scheduledClass";

function TeacherDashboard({ profile }: { profile: Profile }) {
    const [classes, setClasses] = useState<ScheduledClass[]>([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const fetchClasses = useCallback(async () => {
        setLoading(true);
        // RLS ensures teacher only sees their own classes
        const { data, error } = await supabase
            .from("scheduled_classes")
            .select(
                `
        *,
        student:profiles!scheduled_classes_student_id_fkey(full_name)
      `
            )
            .order("scheduled_at", { ascending: true });

        if (error) setError(error.message);
        else setClasses(data ?? []);
        setLoading(false);
    }, []);

    useEffect(() => {
        fetchClasses();
    }, [fetchClasses]);

    const upcomingClasses = classes.filter(
        (c) => new Date(c.scheduled_at) >= new Date()
    );
    const pastClasses = classes.filter(
        (c) => new Date(c.scheduled_at) < new Date()
    );

    return (
        <div className="min-h-screen bg-gray-50">
            <Navbar profile={profile} />

            <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-8">
                {/* Header */}
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <div>
                        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">
                            Teacher Dashboard
                        </h1>
                        <p className="mt-1 text-gray-500 text-sm">
                            Manage your students and scheduled classes
                        </p>
                    </div>
                    <button
                        onClick={() => setShowForm(!showForm)}
                        className="flex items-center justify-center gap-2 px-5 py-2.5 bg-gradient-to-r from-indigo-500 to-purple-600 text-white font-semibold rounded-xl shadow-sm hover:shadow-md hover:from-indigo-600 hover:to-purple-700 transition-all duration-200 text-sm self-start sm:self-auto"
                    >
                        <svg
                            className="w-4 h-4"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                        >
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M12 4v16m8-8H4"
                            />
                        </svg>
                        {showForm ? "Cancel" : "Schedule Class"}
                    </button>
                </div>

                {/* Stats row */}
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-4">
                    {[
                        {
                            label: "Total Classes",
                            value: classes.length,
                            color: "bg-indigo-50 text-indigo-700 border-indigo-100",
                            icon: "📚",
                        },
                        {
                            label: "Upcoming",
                            value: upcomingClasses.length,
                            color: "bg-emerald-50 text-emerald-700 border-emerald-100",
                            icon: "📅",
                        },
                        {
                            label: "Completed",
                            value: pastClasses.length,
                            color: "bg-gray-50 text-gray-700 border-gray-100",
                            icon: "✅",
                        },
                    ].map((stat) => (
                        <div
                            key={stat.label}
                            className={`rounded-2xl border p-4 sm:p-5 ${stat.color}`}
                        >
                            <div className="text-2xl mb-1">{stat.icon}</div>
                            <div className="text-2xl sm:text-3xl font-bold">{stat.value}</div>
                            <div className="text-xs font-medium mt-0.5 opacity-75">
                                {stat.label}
                            </div>
                        </div>
                    ))}
                </div>

                {/* Schedule Form */}
                {showForm && (
                    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 sm:p-6">
                        <h2 className="text-base font-semibold text-gray-900 mb-5">
                            Schedule a New Class
                        </h2>
                        <ScheduleForm
                            teacherId={profile.id}
                            onSuccess={() => {
                                setShowForm(false);
                                fetchClasses();
                            }}
                        />
                    </div>
                )}

                {error && (
                    <div className="p-4 bg-red-50 border border-red-200 rounded-xl text-sm text-red-600">
                        {error}
                    </div>
                )}

                {/* Upcoming Classes */}
                <section>
                    <div className="flex items-center gap-2 mb-4">
                        <div className="w-8 h-8 bg-emerald-100 rounded-lg flex items-center justify-center">
                            <svg className="w-4 h-4 text-emerald-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                            </svg>
                        </div>
                        <h2 className="text-base font-semibold text-gray-900">
                            Upcoming Classes
                        </h2>
                    </div>

                    {loading ? (
                        <div className="space-y-3">
                            {[1, 2].map((i) => (
                                <div key={i} className="bg-white rounded-2xl border border-gray-100 p-4 animate-pulse">
                                    <div className="h-4 bg-gray-100 rounded w-1/3 mb-2" />
                                    <div className="h-3 bg-gray-100 rounded w-1/2" />
                                </div>
                            ))}
                        </div>
                    ) : upcomingClasses.length === 0 ? (
                        <div className="bg-white rounded-2xl border border-gray-100 p-10 text-center">
                            <div className="text-4xl mb-3">📅</div>
                            <p className="text-gray-500 text-sm">
                                No upcoming classes. Schedule one above!
                            </p>
                        </div>
                    ) : (
                        <div className="space-y-3">
                            {upcomingClasses.map((cls) => {
                                const date = new Date(cls.scheduled_at);
                                return (
                                    <div
                                        key={cls.id}
                                        className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 sm:p-5 hover:shadow-md transition-shadow duration-200"
                                    >
                                        <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4">
                                            {/* Date badge */}
                                            <div className="flex items-center gap-3 sm:flex-col sm:items-center sm:gap-0 sm:w-20 sm:text-center flex-shrink-0">
                                                <div className="w-10 h-10 sm:w-12 sm:h-12 bg-gradient-to-br from-emerald-400 to-teal-500 rounded-xl flex flex-col items-center justify-center text-white shadow-sm">
                                                    <span className="text-xs font-bold leading-none">
                                                        {date.toLocaleDateString("en-US", { month: "short" })}
                                                    </span>
                                                    <span className="text-lg font-bold leading-none">
                                                        {date.getDate()}
                                                    </span>
                                                </div>
                                                <span className="text-xs text-gray-400 sm:mt-1">
                                                    {date.toLocaleTimeString("en-US", {
                                                        hour: "2-digit",
                                                        minute: "2-digit",
                                                    })}
                                                </span>
                                            </div>

                                            {/* Details */}
                                            <div className="flex-1 min-w-0">
                                                <p className="text-sm font-semibold text-gray-900 mb-1">
                                                    Session with{" "}
                                                    {cls.student?.full_name ?? "Student"}
                                                </p>
                                                {cls.notes && (
                                                    <p className="text-xs text-gray-500 mb-2 line-clamp-2">
                                                        {cls.notes}
                                                    </p>
                                                )}
                                                <a
                                                    href={cls.meet_link}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="inline-flex items-center gap-1.5 text-xs font-medium text-indigo-600 hover:text-indigo-800 transition-colors"
                                                >
                                                    <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.069A1 1 0 0121 8.87v6.263a1 1 0 01-1.447.894L15 14M3 8a2 2 0 012-2h8a2 2 0 012 2v8a2 2 0 01-2 2H5a2 2 0 01-2-2V8z" />
                                                    </svg>
                                                    Open Meet →
                                                </a>
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </section>

                {/* Past Classes */}
                {pastClasses.length > 0 && (
                    <section>
                        <div className="flex items-center gap-2 mb-4">
                            <div className="w-8 h-8 bg-gray-100 rounded-lg flex items-center justify-center">
                                <svg className="w-4 h-4 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                            </div>
                            <h2 className="text-base font-semibold text-gray-900">
                                Past Classes
                            </h2>
                        </div>
                        <div className="space-y-3">
                            {pastClasses.map((cls) => {
                                const date = new Date(cls.scheduled_at);
                                return (
                                    <div
                                        key={cls.id}
                                        className="bg-white rounded-2xl border border-gray-100 p-4 sm:p-5 opacity-60"
                                    >
                                        <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                                            <div className="flex items-center gap-3 flex-shrink-0">
                                                <div className="w-10 h-10 bg-gray-200 rounded-xl flex flex-col items-center justify-center text-gray-600">
                                                    <span className="text-xs font-bold leading-none">
                                                        {date.toLocaleDateString("en-US", { month: "short" })}
                                                    </span>
                                                    <span className="text-base font-bold leading-none">
                                                        {date.getDate()}
                                                    </span>
                                                </div>
                                                <span className="text-xs text-gray-400">
                                                    {date.toLocaleTimeString("en-US", {
                                                        hour: "2-digit",
                                                        minute: "2-digit",
                                                    })}
                                                </span>
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <p className="text-sm font-medium text-gray-700">
                                                    {cls.student?.full_name ?? "Student"}
                                                </p>
                                                {cls.notes && (
                                                    <p className="text-xs text-gray-400 line-clamp-1">
                                                        {cls.notes}
                                                    </p>
                                                )}
                                            </div>
                                            <span className="px-2.5 py-1 text-xs bg-gray-100 text-gray-500 rounded-full font-medium self-start sm:self-auto flex-shrink-0">
                                                Completed
                                            </span>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </section>
                )}
            </main>
        </div>
    );
}

export default function TeacherPage() {
    return (
        <ProtectedRoute allowedRoles={["teacher"]}>
            {(profile) => <TeacherDashboard profile={profile} />}
        </ProtectedRoute>
    );
}
