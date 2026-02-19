export type UserRole = "student" | "teacher" | "admin";

export interface Profile {
    id: string;
    full_name: string | null;
    age: number | null;
    state: string | null;
    role: UserRole | null;
}
