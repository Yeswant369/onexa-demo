"use client";
export const dynamic = "force-dynamic";


import { useEffect, useState, useCallback } from "react";
import { supabase } from "@/lib/supabaseClient";
import Navbar from "@/components/Navbar";
import ProtectedRoute from "@/components/ProtectedRoute";
import type { Profile } from "@/types/profile";
import type { DemoContent } from "@/types/demoContent";
import type { ScheduledClass } from "@/types/scheduledClass";

function getYouTubeEmbedUrl(url: string): string | null {
    try {
        const parsed = new URL(url);
        const videoId =
            parsed.searchParams.get("v") ||
            parsed.pathname.split("/").pop();
        if (videoId) return `https://www.youtube.com/embed/${videoId}`;
    } catch {
        return null;
    }
    return null;
}

function StudentDashboard({ profile }: { profile: Profile }) {
    const [content, setContent] = useState<DemoContent[]>([]);
    const [classes, setClasses] = useState<ScheduledClass[]>([]);
    const [loadingContent, setLoadingContent] = useState(true);
    const [loadingClasses, setLoadingClasses] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const fetchContent = useCallback(async () => {
        const { data, error } = await supabase
            .from("demo_content")
            .select("*")
            .order("created_at", { ascending: false });

        if (error) setError(error.message);
        else setContent(data ?? []);
        setLoadingContent(false);
    }, []);

    const fetchClasses = useCallback(async () => {
        // RLS ensures only this student's classes are returned
        const { data, error } = await supabase
            .from("scheduled_classes")
            .select(
                `
        *,
        teacher:profiles!scheduled_classes_teacher_id_fkey(full_name)
      `
            )
            .order("scheduled_at", { ascending: true });

        if (error) setError(error.message);
        else setClasses(data ?? []);
        setLoadingClasses(false);
    }, []);

    useEffect(() => {
        fetchContent();
        fetchClasses();
    }, [fetchContent, fetchClasses]);

    return (
        <div className="min-h-screen bg-gray-50">
            <Navbar profile={profile} />

            <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-8">
                {/* Header */}
                <div>
                    <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">
                        Welcome back,{" "}
                        <span className="text-indigo-600">
                            {profile.full_name?.split(" ")[0] ?? "Student"}
                        </span>{" "}
                        👋
                    </h1>
                    <p className="mt-1 text-gray-500 text-sm">
                        Here&apos;s your learning overview for today
                    </p>
                </div>

                {error && (
                    <div className="p-4 bg-red-50 border border-red-200 rounded-xl text-sm text-red-600">
                        {error}
                    </div>
                )}

                {/* Demo Content Section */}
                <section>
                    <div className="flex items-center gap-2 mb-4">
                        <div className="w-8 h-8 bg-indigo-100 rounded-lg flex items-center justify-center">
                            <svg className="w-4 h-4 text-indigo-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                        </div>
                        <h2 className="text-lg font-semibold text-gray-900">
                            Learning Content
                        </h2>
                        <span className="ml-auto text-xs text-gray-400 font-medium">
                            {content.length} lessons
                        </span>
                    </div>

                    {loadingContent ? (
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                            {[1, 2, 3].map((i) => (
                                <div
                                    key={i}
                                    className="bg-white rounded-2xl border border-gray-100 overflow-hidden animate-pulse"
                                >
                                    <div className="aspect-video bg-gray-100" />
                                    <div className="p-4 space-y-2">
                                        <div className="h-4 bg-gray-100 rounded w-3/4" />
                                        <div className="h-3 bg-gray-100 rounded w-full" />
                                        <div className="h-3 bg-gray-100 rounded w-2/3" />
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : content.length === 0 ? (
                        <div className="bg-white rounded-2xl border border-gray-100 p-12 text-center">
                            <div className="text-4xl mb-3">📭</div>
                            <p className="text-gray-500 text-sm">
                                No content available yet. Check back soon!
                            </p>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                            {content.map((item) => {
                                const embedUrl = item.video_url
                                    ? getYouTubeEmbedUrl(item.video_url)
                                    : null;
                                return (
                                    <div
                                        key={item.id}
                                        className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden hover:shadow-md transition-shadow duration-200"
                                    >
                                        {embedUrl ? (
                                            <div className="aspect-video bg-gray-900">
                                                <iframe
                                                    src={embedUrl}
                                                    title={item.title}
                                                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                                    allowFullScreen
                                                    className="w-full h-full"
                                                />
                                            </div>
                                        ) : (
                                            <div className="aspect-video bg-gradient-to-br from-indigo-100 to-purple-100 flex items-center justify-center">
                                                <svg className="w-12 h-12 text-indigo-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 10l4.553-2.069A1 1 0 0121 8.87v6.263a1 1 0 01-1.447.894L15 14M3 8a2 2 0 012-2h8a2 2 0 012 2v8a2 2 0 01-2 2H5a2 2 0 01-2-2V8z" />
                                                </svg>
                                            </div>
                                        )}
                                        <div className="p-4">
                                            <h3 className="font-semibold text-gray-900 text-sm leading-snug">
                                                {item.title}
                                            </h3>
                                            {item.description && (
                                                <p className="mt-1.5 text-xs text-gray-500 leading-relaxed line-clamp-2">
                                                    {item.description}
                                                </p>
                                            )}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </section>

                {/* Scheduled Classes Section */}
                <section>
                    <div className="flex items-center gap-2 mb-4">
                        <div className="w-8 h-8 bg-emerald-100 rounded-lg flex items-center justify-center">
                            <svg className="w-4 h-4 text-emerald-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                            </svg>
                        </div>
                        <h2 className="text-lg font-semibold text-gray-900">
                            My Scheduled Classes
                        </h2>
                        <span className="ml-auto text-xs text-gray-400 font-medium">
                            {classes.length} upcoming
                        </span>
                    </div>

                    {loadingClasses ? (
                        <div className="space-y-3">
                            {[1, 2].map((i) => (
                                <div
                                    key={i}
                                    className="bg-white rounded-2xl border border-gray-100 p-4 animate-pulse"
                                >
                                    <div className="flex flex-col sm:flex-row gap-3">
                                        <div className="w-20 h-5 bg-gray-100 rounded" />
                                        <div className="flex-1 space-y-2">
                                            <div className="h-4 bg-gray-100 rounded w-1/2" />
                                            <div className="h-3 bg-gray-100 rounded w-1/3" />
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : classes.length === 0 ? (
                        <div className="bg-white rounded-2xl border border-gray-100 p-12 text-center">
                            <div className="text-4xl mb-3">📅</div>
                            <p className="text-gray-500 text-sm">
                                No classes scheduled yet. Your teacher will add one soon.
                            </p>
                        </div>
                    ) : (
                        <div className="space-y-3">
                            {classes.map((cls) => {
                                const date = new Date(cls.scheduled_at);
                                const isPast = date < new Date();
                                return (
                                    <div
                                        key={cls.id}
                                        className={`bg-white rounded-2xl border shadow-sm p-4 sm:p-5 hover:shadow-md transition-shadow duration-200 ${isPast ? "border-gray-100 opacity-70" : "border-gray-100"
                                            }`}
                                    >
                                        <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4">
                                            {/* Date badge */}
                                            <div className="flex-shrink-0 flex items-center gap-3 sm:flex-col sm:items-center sm:gap-0 sm:w-20 sm:text-center">
                                                <div className="w-10 h-10 sm:w-12 sm:h-12 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl flex flex-col items-center justify-center text-white shadow-sm">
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
                                                <div className="flex flex-wrap items-center gap-2 mb-1">
                                                    <span className="text-sm font-semibold text-gray-900">
                                                        Class with{" "}
                                                        {cls.teacher?.full_name ?? "Teacher"}
                                                    </span>
                                                    {isPast && (
                                                        <span className="px-2 py-0.5 text-xs bg-gray-100 text-gray-500 rounded-full">
                                                            Completed
                                                        </span>
                                                    )}
                                                </div>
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
                                                    <svg
                                                        className="w-3.5 h-3.5"
                                                        fill="none"
                                                        viewBox="0 0 24 24"
                                                        stroke="currentColor"
                                                    >
                                                        <path
                                                            strokeLinecap="round"
                                                            strokeLinejoin="round"
                                                            strokeWidth={2}
                                                            d="M15 10l4.553-2.069A1 1 0 0121 8.87v6.263a1 1 0 01-1.447.894L15 14M3 8a2 2 0 012-2h8a2 2 0 012 2v8a2 2 0 01-2 2H5a2 2 0 01-2-2V8z"
                                                        />
                                                    </svg>
                                                    Join Google Meet →
                                                </a>
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </section>
            </main>
        </div>
    );
}

export default function StudentPage() {
    return (
        <ProtectedRoute allowedRoles={["student"]}>
            {(profile) => <StudentDashboard profile={profile} />}
        </ProtectedRoute>
    );
}
