const express = require('express');
const router = express.Router();
const db = require('../config/db');
const { protect } = require('../middleware/auth');

// @desc    Get courses for a teacher
// @route   GET /api/teachers/:teacherId/courses
// @access  Private
router.get('/:teacherId/courses', protect, async (req, res) => {
    try {
        const { rows: teacherRows } = await db.query("SELECT id FROM users WHERE id_legacy = $1 AND role = 'teacher'", [req.params.teacherId]);
        const teacher = teacherRows[0];
        
        if (!teacher) {
            return res.status(404).json({ message: 'Teacher not found' });
        }
        
        const { rows: courseRows } = await db.query(`
            SELECT c.id_legacy, c.title, c.courseCode, c.color, u.name as instructor
            FROM courses c
            JOIN users u ON c.instructor_id = u.id
            WHERE c.instructor_id = $1
        `, [teacher.id]);
        
        const formattedCourses = courseRows.map(c => ({
            id: c.id_legacy,
            title: c.title,
            courseCode: c.coursecode,
            instructor: c.instructor,
            color: c.color,
            studentIds: [] // Student IDs would be populated on a different endpoint
        }));
        
        res.json(formattedCourses);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server Error' });
    }
});

module.exports = router;
