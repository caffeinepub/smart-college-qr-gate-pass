import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface Watchman {
    id: string;
    username: string;
    password: string;
    name: string;
}
export interface ActivityLog {
    result: string;
    studentId: string;
    timestamp: Time;
    watchmanId: string;
}
export type Time = bigint;
export interface UserProfile {
    userId: string;
    name: string;
    role: string;
}
export interface Student {
    id: string;
    name: string;
    photoUrl: string;
    isActive: boolean;
    rollNumber: string;
    department: string;
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    addStudent(student: Student): Promise<void>;
    addWatchman(watchman: Watchman): Promise<void>;
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    deleteStudent(id: string): Promise<void>;
    deleteWatchman(id: string): Promise<void>;
    editStudent(student: Student): Promise<void>;
    editWatchman(watchman: Watchman): Promise<void>;
    exportCsvLogs(): Promise<string>;
    generateQrToken(studentId: string): Promise<string>;
    getActivityLogs(): Promise<Array<ActivityLog>>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getStudent(id: string): Promise<Student | null>;
    getStudents(): Promise<Array<Student>>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    getWatchman(id: string): Promise<Watchman | null>;
    getWatchmen(): Promise<Array<Watchman>>;
    isCallerAdmin(): Promise<boolean>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    validateQrToken(watchmanId: string, token: string): Promise<Student>;
}
