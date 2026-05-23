const express = require('express');
const router = express.Router();
const db = require('../config/db');
const { protect } = require('../middleware/auth');

// @desc    Get all students for a course
// @route   GET /api/courses/:courseId/students
// @access  Private
router.get('/:courseId/students', protect, async (req, res) => {
    try {
        const { rows: courseRows } = await db.query('SELECT id FROM courses WHERE id_legacy = $1', [req.params.courseId]);
        const course = courseRows[0];
        if (!course) {
            return res.status(404).json({ message: 'Course not found' });
        }

        const { rows: studentRows } = await db.query(`
            SELECT u.id_legacy, u.name, u.email, u.avatarurl
            FROM users u
            JOIN course_enrollments ce ON u.id = ce.user_id
            WHERE ce.course_id = $1
        `, [course.id]);
        
        const formattedStudents = studentRows.map(s => ({
            id: s.id_legacy,
            name: s.name,
            email: s.email,
            avatarUrl: s.avatarurl
        }));

        res.json(formattedStudents);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server Error' });
    }
});

module.exports = router;
