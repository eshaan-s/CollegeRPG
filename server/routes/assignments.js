const express = require('express');
const router = express.Router();
const db = require('../config/db');
const { protect } = require('../middleware/auth');

// @desc    Get assignments for a course
// @route   GET /api/assignments/course/:courseId
// @access  Private
router.get('/course/:courseId', protect, async (req, res) => {
    try {
        const { rows: courseRows } = await db.query('SELECT id, coursecode FROM courses WHERE id_legacy = $1', [req.params.courseId]);
        const course = courseRows[0];
        if (!course) {
            return res.status(404).json({ message: 'Course not found' });
        }

        const { rows: assignmentRows } = await db.query('SELECT * FROM assignments WHERE course_id = $1', [course.id]);
        
        const formattedAssignments = assignmentRows.map(a => ({
            id: a.id_legacy,
            title: a.title,
            course: course.coursecode,
            dueDate: a.duedate,
            xp: a.xp
        }));

        res.json(formattedAssignments);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server Error' });
    }
});

// @desc    Create a new assignment
// @route   POST /api/assignments
// @access  Private (Teacher)
router.post('/', protect, async (req, res) => {
    const { title, xp, dueDate, courseId } = req.body;
    try {
        const { rows: courseRows } = await db.query('SELECT id, instructor_id FROM courses WHERE id_legacy = $1', [courseId]);
        const course = courseRows[0];
        if (!course) {
            return res.status(404).json({ message: 'Course not found' });
        }
        
        // Check if user is the instructor
        if (course.instructor_id.toString() !== req.user.id.toString()) {
            return res.status(403).json({ message: 'User is not the instructor of this course' });
        }

        const id_legacy = `a${Date.now()}`;
        const { rows: newAssignmentRows } = await db.query(
            'INSERT INTO assignments (id_legacy, title, xp, dueDate, course_id) VALUES ($1, $2, $3, $4, $5) RETURNING *',
            [id_legacy, title, xp, dueDate, course.id]
        );

        res.status(201).json(newAssignmentRows[0]);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server Error' });
    }
});

module.exports = router;
