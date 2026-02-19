"use client";

import { useState } from "react";
import { supabase } from "@/lib/supabaseClient";

interface ScheduleFormProps {
    teacherId: string;
    onSuccess?: () => void;
}

interface FormState {
    studentEmail: string;
    scheduledAt: string;
    meetLink: string;
    notes: string;
}

export default function ScheduleForm({
    teacherId,
    onSuccess,
}: ScheduleFormProps) {
    const [form, setForm] = useState<FormState>({
        studentEmail: "",
        scheduledAt: "",
        meetLink: "",
        notes: "",
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState(false);

    const handleChange = (
        e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
    ) => {
        setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
        setError(null);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError(null);
        setSuccess(false);

        try {
            // 1. Look up student by email (case-insensitive)
            const { data: studentProfile, error: studentError } = await supabase
                .from("profiles")
                .select("id, role")
                .ilike("email", form.studentEmail.trim())
                .single();

            if (studentError) {
                console.error("Student lookup error:", studentError);
                throw new Error(
                    "Student not found. Make sure they have logged in at least once and their email is correct."
                );
            }

            // 2. Insert scheduled class — RLS enforces teacher_id = auth.uid()
            const { error: insertError } = await supabase
                .from("scheduled_classes")
                .insert({
                    teacher_id: teacherId,
                    student_id: studentProfile.id,
                    scheduled_at: new Date(form.scheduledAt).toISOString(),
                    meet_link: form.meetLink.trim(),
                    notes: form.notes.trim() || null,
                });

            if (insertError) throw insertError;

            setSuccess(true);
            setForm({ studentEmail: "", scheduledAt: "", meetLink: "", notes: "" });
            onSuccess?.();
        } catch (err: unknown) {
            let msg = "Failed to schedule class";
            if (err instanceof Error) msg = err.message;
            else if (err && typeof err === "object" && "message" in err)
                msg = String((err as { message: unknown }).message);
            setError(msg);
        } finally {
            setLoading(false);
        }
    };

    return (
        <form
            onSubmit={handleSubmit}
            className="space-y-4"
        >
            {/* Student Email */}
            <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                    Student Email <span className="text-red-500">*</span>
                </label>
                <input
                    type="email"
                    name="studentEmail"
                    value={form.studentEmail}
                    onChange={handleChange}
                    placeholder="student@example.com"
                    required
                    className="w-full px-4 py-2.5 text-sm bg-white border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-shadow placeholder:text-gray-400"
                />
            </div>

            {/* Date & Time */}
            <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                    Date & Time <span className="text-red-500">*</span>
                </label>
                <input
                    type="datetime-local"
                    name="scheduledAt"
                    value={form.scheduledAt}
                    onChange={handleChange}
                    required
                    className="w-full px-4 py-2.5 text-sm bg-white border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-shadow"
                />
            </div>

            {/* Google Meet Link */}
            <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                    Google Meet Link <span className="text-red-500">*</span>
                </label>
                <input
                    type="url"
                    name="meetLink"
                    value={form.meetLink}
                    onChange={handleChange}
                    placeholder="https://meet.google.com/xxx-xxxx-xxx"
                    required
                    className="w-full px-4 py-2.5 text-sm bg-white border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-shadow placeholder:text-gray-400"
                />
            </div>

            {/* Notes */}
            <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                    Notes{" "}
                    <span className="text-gray-400 font-normal text-xs">(optional)</span>
                </label>
                <textarea
                    name="notes"
                    value={form.notes}
                    onChange={handleChange}
                    placeholder="Any additional info for the student..."
                    rows={3}
                    className="w-full px-4 py-2.5 text-sm bg-white border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-shadow resize-none placeholder:text-gray-400"
                />
            </div>

            {/* Error */}
            {error && (
                <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-sm text-red-600">
                    {error}
                </div>
            )}

            {/* Success */}
            {success && (
                <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-sm text-emerald-700 flex items-center gap-2">
                    <svg
                        className="w-4 h-4 flex-shrink-0"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                    >
                        <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M5 13l4 4L19 7"
                        />
                    </svg>
                    Class scheduled successfully!
                </div>
            )}

            <button
                type="submit"
                disabled={loading}
                className="w-full py-3 px-4 bg-gradient-to-r from-indigo-500 to-purple-600 text-white font-semibold rounded-xl shadow-sm hover:shadow-md hover:from-indigo-600 hover:to-purple-700 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
                {loading ? (
                    <>
                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        Scheduling...
                    </>
                ) : (
                    "Schedule Class"
                )}
            </button>
        </form>
    );
}
