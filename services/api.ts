import { Student, Teacher, Course, Assignment, Club, Activity, UserRole, User } from '../types';

const API_URL = 'http://localhost:5000/api';

const getAuthHeaders = () => {
    const token = localStorage.getItem('authToken');
    return {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
    };
};

const handleResponse = async (response: Response) => {
    if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
    }
    return response.json();
};

export const loginUser = async (email: string, password: string, role: UserRole): Promise<{ token: string; user: User }> => {
    const response = await fetch(`${API_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, role }),
    });
    return handleResponse(response);
};

export const getStudentData = async (studentId: string): Promise<Student> => {
    const students = await getAllStudents();
    const student = students.find(s => s.id === studentId);
    if (!student) throw new Error("Student data could not be loaded");
    return student;
};

// Removed studentId as the backend uses the JWT token to identify the student
export const updateAssignment = async (assignmentId: string, file: File): Promise<Assignment> => {
    const formData = new FormData();
    formData.append('document', file);
    
    const token = localStorage.getItem('authToken');
    const response = await fetch(`${API_URL}/submissions/${assignmentId}`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` },
        body: formData,
    });
    return handleResponse(response);
};

export const getCoursesForTeacher = async (teacherId: string): Promise<Course[]> => {
    const response = await fetch(`${API_URL}/teachers/${teacherId}/courses`, { headers: getAuthHeaders() });
    return handleResponse(response);
};

export const getAssignmentsForCourse = async (courseId: string): Promise<Assignment[]> => {
    const response = await fetch(`${API_URL}/assignments/course/${courseId}`, { headers: getAuthHeaders() });
    return handleResponse(response);
};

export const createAssignment = async (
    { title, xp, dueDate }: { title: string, xp: number, dueDate: string },
    courseId: string
): Promise<Assignment> => {
    const response = await fetch(`${API_URL}/assignments`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({ title, xp, dueDate, courseId }),
    });
    return handleResponse(response);
};

export const getAllStudents = async (): Promise<Student[]> => {
    const response = await fetch(`${API_URL}/students`, { headers: getAuthHeaders() });
    return handleResponse(response);
};

export const getStudentsForCourse = async (courseId: string): Promise<Student[]> => {
    const response = await fetch(`${API_URL}/courses/${courseId}/students`, { headers: getAuthHeaders() });
    return handleResponse(response);
};

export const getClubs = async (): Promise<Club[]> => {
    const response = await fetch(`${API_URL}/clubs`, { headers: getAuthHeaders() });
    return handleResponse(response);
};

export const getActivities = async (): Promise<Activity[]> => {
    const response = await fetch(`${API_URL}/activities`, { headers: getAuthHeaders() });
    return handleResponse(response);
};

export const joinClub = async (clubId: string): Promise<void> => {
    const response = await fetch(`${API_URL}/clubs/${clubId}/join`, { method: 'POST', headers: getAuthHeaders() });
    return handleResponse(response);
};

export const leaveClub = async (clubId: string): Promise<void> => {
    const response = await fetch(`${API_URL}/clubs/${clubId}/leave`, { method: 'POST', headers: getAuthHeaders() });
    return handleResponse(response);
};

export const enrollInActivity = async (activityId: string): Promise<void> => {
    const response = await fetch(`${API_URL}/activities/${activityId}/enroll`, { method: 'POST', headers: getAuthHeaders() });
    return handleResponse(response);
};

export const unenrollFromActivity = async (activityId: string): Promise<void> => {
    const response = await fetch(`${API_URL}/activities/${activityId}/unenroll`, { method: 'POST', headers: getAuthHeaders() });
    return handleResponse(response);
};

export const gradeAssignment = async (studentId: string, assignmentId: string, grade: string, feedback: string): Promise<Assignment> => {
    const response = await fetch(`${API_URL}/submissions/${assignmentId}/grade/${studentId}`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({ grade, feedback }),
    });
    return handleResponse(response);
};

export const sendFriendRequest = async (toId: string): Promise<void> => {
    const response = await fetch(`${API_URL}/friends/request/${toId}`, { method: 'POST', headers: getAuthHeaders() });
    return handleResponse(response);
};

export const acceptFriendRequest = async (fromId: string): Promise<void> => {
    const response = await fetch(`${API_URL}/friends/accept/${fromId}`, { method: 'POST', headers: getAuthHeaders() });
    return handleResponse(response);
};

export const declineFriendRequest = async (fromId: string): Promise<void> => {
    const response = await fetch(`${API_URL}/friends/decline/${fromId}`, { method: 'POST', headers: getAuthHeaders() });
    return handleResponse(response);
};

export const removeFriend = async (friendId: string): Promise<void> => {
    const response = await fetch(`${API_URL}/friends/${friendId}`, { method: 'DELETE', headers: getAuthHeaders() });
    return handleResponse(response);
}