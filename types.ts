export const XP_PER_LEVEL = 500;
export const XP_PER_CLUB = 50;

export enum UserRole {
    STUDENT = 'student',
    TEACHER = 'teacher'
}

export interface User {
    id: string;
    name: string;
    email: string;
    role: UserRole;
    avatarUrl: string;
    password: string;
}

export interface Assignment {
    id:string;
    title: string;
    course: string;
    dueDate: string;
    xp: number;
    isSubmitted: boolean;
    submittedFile?: { name: string; type: string; dataUrl: string };
    grade?: string; // e.g., 'A+', 'B', '85%', 'Pass'
    feedback?: string;
}

export interface Course {
    id: string;
    title: string;
    courseCode: string;
    instructor: string;
    color: string; // e.g., 'bg-blue-500'
    studentIds: string[];
}

export interface Club {
    id: string;
    name: string;
    description: string;
    logoUrl: string;
    memberIds: string[];
}

export interface Activity {
    id: string;
    name: string;
    description: string;
    date: string;
    location: string;
    clubId: string;
    posterUrl: string;
    enrolledStudentIds: string[];
    maxCapacity?: number;
    registrationQuestion?: string;
}

export interface Student extends User {
    role: UserRole.STUDENT;
    assignments: Assignment[];
    courses: Course[];
    academicXp: number;
    academicLevel: number;
    culturalXp: number;
    culturalLevel: number;
    clubIds: string[];
    friendIds: string[];
    incomingFriendRequestIds: string[];
    outgoingFriendRequestIds: string[];
    enrolledActivityIds: string[];
}

export interface Teacher extends User {
    role: UserRole.TEACHER;
    coursesTaught: Pick<Course, 'id' | 'title' | 'courseCode'>[];
}