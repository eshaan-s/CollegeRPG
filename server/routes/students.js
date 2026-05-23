const express = require('express');
const router = express.Router();
const db = require('../config/db');
const { protect } = require('../middleware/auth');

// @desc    Get all students with fully populated data
// @route   GET /api/students
// @access  Private
router.get('/', protect, async (req, res) => {
    try {
        // 1. Fetch all data in parallel
        const [
            studentsRes,
            coursesRes,
            assignmentsRes,
            submissionsRes,
            clubsRes,
            activitiesRes,
            enrollmentsRes,
            membershipsRes,
            activityEnrollmentsRes,
            friendsRes,
            requestsRes
        ] = await Promise.all([
            db.query("SELECT * FROM users WHERE role = 'student'"),
            db.query("SELECT c.*, i.name as instructor_name FROM courses c JOIN users i ON c.instructor_id = i.id"),
            db.query('SELECT * FROM assignments'),
            db.query('SELECT * FROM submissions'),
            db.query('SELECT * FROM clubs'),
            db.query('SELECT * FROM activities'),
            db.query('SELECT * FROM course_enrollments'),
            db.query('SELECT * FROM club_memberships'),
            db.query('SELECT * FROM activity_enrollments'),
            db.query('SELECT * FROM friends'),
            db.query('SELECT * FROM friend_requests'),
        ]);

        // 2. Create lookup maps for efficient data assembly
        const userMap = new Map(studentsRes.rows.map(u => [u.id, u]));
        const courseMap = new Map(coursesRes.rows.map(c => [c.id, c]));
        
        // Map data relations
        const studentCourses = new Map();
        enrollmentsRes.rows.forEach(e => {
            if (!studentCourses.has(e.user_id)) studentCourses.set(e.user_id, []);
            studentCourses.get(e.user_id).push(e.course_id);
        });

        const studentClubs = new Map();
        membershipsRes.rows.forEach(m => {
            if (!studentClubs.has(m.user_id)) studentClubs.set(m.user_id, []);
            studentClubs.get(m.user_id).push(m.club_id);
        });
        
        const studentActivities = new Map();
        activityEnrollmentsRes.rows.forEach(ae => {
            if (!studentActivities.has(ae.user_id)) studentActivities.set(ae.user_id, []);
            studentActivities.get(ae.user_id).push(ae.activity_id);
        });

        const studentSubmissions = new Map();
        submissionsRes.rows.forEach(s => {
            if (!studentSubmissions.has(s.student_id)) studentSubmissions.set(s.student_id, new Map());
            studentSubmissions.get(s.student_id).set(s.assignment_id, s);
        });

        const studentFriends = new Map();
        friendsRes.rows.forEach(f => {
            if (!studentFriends.has(f.user_id_1)) studentFriends.set(f.user_id_1, []);
            if (!studentFriends.has(f.user_id_2)) studentFriends.set(f.user_id_2, []);
            studentFriends.get(f.user_id_1).push(userMap.get(f.user_id_2)?.id_legacy);
            studentFriends.get(f.user_id_2).push(userMap.get(f.user_id_1)?.id_legacy);
        });
        
        const studentIncomingRequests = new Map();
        const studentOutgoingRequests = new Map();
        requestsRes.rows.forEach(r => {
            if(!studentIncomingRequests.has(r.to_user_id)) studentIncomingRequests.set(r.to_user_id, []);
            studentIncomingRequests.get(r.to_user_id).push(userMap.get(r.from_user_id)?.id_legacy);
            
            if(!studentOutgoingRequests.has(r.from_user_id)) studentOutgoingRequests.set(r.from_user_id, []);
            studentOutgoingRequests.get(r.from_user_id).push(userMap.get(r.to_user_id)?.id_legacy);
        });

        // 3. Assemble the final formatted student objects
        const formattedStudents = studentsRes.rows.map(student => {
            const myCourseIds = studentCourses.get(student.id) || [];
            const myAssignments = assignmentsRes.rows.filter(a => myCourseIds.includes(a.course_id));
            const mySubmissions = studentSubmissions.get(student.id) || new Map();
            
            const formattedAssignments = myAssignments.map(assignment => {
                const submission = mySubmissions.get(assignment.id);
                return {
                    id: assignment.id_legacy,
                    title: assignment.title,
                    course: courseMap.get(assignment.course_id)?.coursecode || 'N/A',
                    dueDate: assignment.duedate.toISOString(),
                    xp: assignment.xp,
                    isSubmitted: !!submission,
                    submittedFile: submission ? { 
                        name: submission.submittedfile_filename,
                        dataUrl: submission.submittedfile_url,
                        type: '' 
                    } : undefined,
                    grade: submission?.grade,
                    feedback: submission?.feedback,
                };
            });
            
            const academicXp = formattedAssignments.filter(a => a.isSubmitted).reduce((sum, a) => sum + a.xp, 0);
            const culturalXp = (studentClubs.get(student.id)?.length || 0) * 50;

            return {
                id: student.id_legacy,
                name: student.name,
                email: student.email,
                role: student.role,
                avatarUrl: student.avatarurl,
                academicXp,
                culturalXp,
                academicLevel: 1 + Math.floor(academicXp / 500),
                culturalLevel: 1 + Math.floor(culturalXp / 500),
                courses: myCourseIds.map(id => {
                    const c = courseMap.get(id);
                    return {
                        id: c.id_legacy,
                        title: c.title,
                        courseCode: c.coursecode,
                        instructor: c.instructor_name,
                        color: c.color,
                        studentIds: [] // This is not needed on the student object itself
                    }
                }),
                assignments: formattedAssignments,
                clubIds: (studentClubs.get(student.id) || []).map(id => clubsRes.rows.find(c => c.id === id)?.id_legacy),
                enrolledActivityIds: (studentActivities.get(student.id) || []).map(id => activitiesRes.rows.find(a => a.id === id)?.id_legacy),
                friendIds: studentFriends.get(student.id) || [],
                incomingFriendRequestIds: studentIncomingRequests.get(student.id) || [],
                outgoingFriendRequestIds: studentOutgoingRequests.get(student.id) || [],
            };
        });

        res.json(formattedStudents);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server Error' });
    }
});

module.exports = router;
