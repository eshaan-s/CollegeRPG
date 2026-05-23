// This file contains the mock data extracted from the frontend's services/api.ts
// It is used by the seeder.js script to populate the database.

const UserRole = {
    STUDENT: 'student',
    TEACHER: 'teacher'
};

const studentsData = [
    {
        id_legacy: 's1', name: 'Jane Doe', email: 'student@example.com', password: 'password123', role: UserRole.STUDENT, avatarUrl: 'https://picsum.photos/seed/janedoe/100/100', clubIds: ['club1', 'club3'], friendIds: ['s2'], incomingFriendRequestIds: ['s3'], outgoingFriendRequestIds: ['s4'], enrolledActivityIds: ['act1', 'act3'],
    },
    {
        id_legacy: 's2', name: 'John Smith', email: 'john@example.com', password: 'password123', role: UserRole.STUDENT, avatarUrl: 'https://picsum.photos/seed/johnsmith/100/100', clubIds: ['club2'], friendIds: ['s1'], incomingFriendRequestIds: [], outgoingFriendRequestIds: [], enrolledActivityIds: [],
    },
    {
        id_legacy: 's3', name: 'Emily White', email: 'emily@example.com', password: 'password123', role: UserRole.STUDENT, avatarUrl: 'https://picsum.photos/seed/emilywhite/100/100', clubIds: ['club1'], friendIds: [], incomingFriendRequestIds: [], outgoingFriendRequestIds: ['s1'], enrolledActivityIds: [],
    },
     {
        id_legacy: 's4', name: 'Michael Brown', email: 'michael@example.com', password: 'password123', role: UserRole.STUDENT, avatarUrl: 'https://picsum.photos/seed/michaelbrown/100/100', clubIds: ['club3'], friendIds: [], incomingFriendRequestIds: ['s1'], outgoingFriendRequestIds: [], enrolledActivityIds: [],
    },{
        id_legacy: 's5', name: 'Caleb', email: 'caleb@example.com', password: 'cal123', role: UserRole.STUDENT, avatarUrl: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQtaQ0aurOfdFloFiQgxIOAIs4rOF6bpAMWWw&s', clubIds: [], friendIds: [], incomingFriendRequestIds: [], outgoingFriendRequestIds: [], enrolledActivityIds: [],
    },
];

const teachersData = [
    { id_legacy: 't1', name: 'Dr. Alan Turing', email: 'teacher@example.com', password: 'password123', role: UserRole.TEACHER, avatarUrl: 'https://picsum.photos/seed/alanturing/100/100' },
    { id_legacy: 't2', name: 'Dr. Ada Lovelace', email: 'ada@example.com', password: 'password123', role: UserRole.TEACHER, avatarUrl: 'https://picsum.photos/seed/adalovelace/100/100' },
    { id_legacy: 't3', name: 'Dr. Ibn Khaldun', email: 'ibn@example.com', password: 'password123', role: UserRole.TEACHER, avatarUrl: 'https://picsum.photos/seed/ibnkhaldun/100/100' },
    { id_legacy: 't4', name: 'Dr. Marie Curie', email: 'marie@example.com', password: 'password123', role: UserRole.TEACHER, avatarUrl: 'https://picsum.photos/seed/mariecurie/100/100' },
];

const coursesData = [
    { id_legacy: 'c1', title: 'Introduction to Computer Science', courseCode: 'CS 101', instructor_legacy: 't1', color: 'bg-blue-500', studentIds: ['s1', 's3'] },
    { id_legacy: 'c2', title: 'Calculus II', courseCode: 'MATH 203', instructor_legacy: 't2', color: 'bg-red-500', studentIds: ['s1', 's2'] },
    { id_legacy: 'c3', title: 'Modern World History', courseCode: 'HIST 110', instructor_legacy: 't3', color: 'bg-yellow-500', studentIds: ['s1', 's2', 's3'] },
    { id_legacy: 'c4', title: 'Principles of Physics', courseCode: 'PHYS 201', instructor_legacy: 't4', color: 'bg-green-500', studentIds: ['s1'] },
];

const assignmentsData = [
    { id_legacy: 'a1', title: 'Binary Conversion Worksheet', course_legacy: 'c1', dueDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString(), xp: 50 },
    { id_legacy: 'a2', title: 'Essay on the French Revolution', course_legacy: 'c3', dueDate: new Date(Date.now() + 4 * 24 * 60 * 60 * 1000).toISOString(), xp: 150 },
    { id_legacy: 'a3', title: 'Problem Set 5: Integration', course_legacy: 'c2', dueDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString(), xp: 100 },
    { id_legacy: 'a4', title: 'Lab Report: Kinematics', course_legacy: 'c4', dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(), xp: 120 },
    { id_legacy: 'a5', title: 'Final Project Proposal', course_legacy: 'c1', dueDate: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000).toISOString(), xp: 200 },
    { id_legacy: 'a6', title: 'Midterm Exam Study Guide', course_legacy: 'c2', dueDate: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(), xp: 75 },
];

const clubsData = [
    { id_legacy: 'club1', name: 'Computer Science Club', description: 'Explore the world of code, algorithms, and new technologies.', logoUrl: 'https://picsum.photos/seed/csclub/100/100', memberIds: ['s1', 's3'] },
    { id_legacy: 'club2', name: 'Debate Team', description: 'Sharpen your rhetoric and engage in stimulating arguments.', logoUrl: 'https://picsum.photos/seed/debateclub/100/100', memberIds: ['s2'] },
    { id_legacy: 'club3', name: 'Photography Society', description: 'Capture the world through your lens. All skill levels welcome.', logoUrl: 'https://picsum.photos/seed/photoclub/100/100', memberIds: ['s1', 's4'] },
    { id_legacy: 'club4', name: 'Entrepreneurship Hub', description: 'Connect with innovators and bring your startup ideas to life.', logoUrl: 'https://picsum.photos/seed/eclub/100/100', memberIds: [] },
];

const activitiesData = [
    { id_legacy: 'act1', name: 'Hackathon Kick-off', description: 'Join us for the start of our annual hackathon. Form teams and brainstorm ideas!', date: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString(), location: 'Engineering Hall, Room 101', clubId: 'club1', posterUrl: 'https://picsum.photos/seed/hackathon/300/424', enrolledStudentIds: ['s1'], maxCapacity: 50, registrationQuestion: "What's your primary coding language?" },
    { id_legacy: 'act2', name: 'Public Speaking Workshop', description: 'Learn the fundamentals of effective public speaking from guest experts.', date: new Date(Date.now() + 6 * 24 * 60 * 60 * 1000).toISOString(), location: 'Humanities Bldg, Lecture Hall B', clubId: 'club2', posterUrl: 'https://picsum.photos/seed/speaking/300/424', enrolledStudentIds: [], maxCapacity: 30 },
    { id_legacy: 'act3', name: 'Golden Hour Photo Walk', description: 'Let\'s explore campus and capture some beautiful shots during sunset.', date: new Date(Date.now() + 8 * 24 * 60 * 60 * 1000).toISOString(), location: 'Meet at the Main Quad', clubId: 'club3', posterUrl: 'https://picsum.photos/seed/photowalk/300/424', enrolledStudentIds: ['s1'], registrationQuestion: "What camera will you be bringing?" },
    { id_legacy: 'act4', name: 'Startup Pitch Night', description: 'Present your business idea to a panel of local investors and entrepreneurs.', date: new Date(Date.now() + 12 * 24 * 60 * 60 * 1000).toISOString(), location: 'Business School Auditorium', clubId: 'club4', posterUrl: 'https://picsum.photos/seed/pitchnight/300/424', enrolledStudentIds: [], maxCapacity: 100 },
];

module.exports = {
    studentsData,
    teachersData,
    coursesData,
    assignmentsData,
    clubsData,
    activitiesData
};
