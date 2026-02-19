export interface ScheduledClass {
    id: string;
    teacher_id: string;
    student_id: string;
    scheduled_at: string;
    meet_link: string;
    notes: string | null;
    created_at: string;
    teacher?: {
        full_name: string | null;
    };
    student?: {
        full_name: string | null;
    };
}
