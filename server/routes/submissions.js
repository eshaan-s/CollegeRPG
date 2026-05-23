const express = require('express');
const router = express.Router();
const upload = require('../middleware/upload');
const cloudinary = require('../config/cloudinary');
const db = require('../config/db');
const { protect } = require('../middleware/auth');

// @desc    Submit an assignment
// @route   POST /api/submissions/:assignmentId
// @access  Private (Student)
router.post('/:assignmentId', protect, upload.single('document'), async (req, res) => {
    try {
        const { rows: assignmentRows } = await db.query(
            `SELECT a.*, c.coursecode
             FROM assignments a 
             JOIN courses c ON a.course_id = c.id 
             WHERE a.id_legacy = $1`, [req.params.assignmentId]
        );
        const assignment = assignmentRows[0];
        if (!assignment) {
            return res.status(404).json({ message: 'Assignment not found' });
        }

        // Upload file to Cloudinary
        const result = await new Promise((resolve, reject) => {
            const uploadStream = cloudinary.uploader.upload_stream(
                { resource_type: "raw", folder: "submissions" },
                (error, result) => {
                    if (error) reject(error);
                    resolve(result);
                }
            );
            uploadStream.end(req.file.buffer);
        });

        const query = `
            INSERT INTO submissions (assignment_id, student_id, isSubmitted, submittedAt, submittedFile_url, submittedFile_filename)
            VALUES ($1, $2, true, NOW(), $3, $4)
            ON CONFLICT (assignment_id, student_id) DO UPDATE
            SET isSubmitted = true, submittedAt = NOW(), submittedFile_url = $3, submittedFile_filename = $4
            RETURNING *;
        `;
        const values = [assignment.id, req.user.id, result.secure_url, req.file.originalname];
        const { rows: submissionRows } = await db.query(query, values);
        const submission = submissionRows[0];

        // Return a complete Assignment object matching the frontend type
        res.status(200).json({
            id: assignment.id_legacy,
            title: assignment.title,
            course: assignment.coursecode,
            dueDate: assignment.duedate.toISOString(),
            xp: assignment.xp,
            isSubmitted: submission.issubmitted,
            submittedFile: {
                name: submission.submittedfile_filename,
                dataUrl: submission.submittedfile_url,
                type: req.file.mimetype,
            },
            grade: submission.grade,
            feedback: submission.feedback,
        });

    } catch (err) {
        console.error(err);
        res.status(500).send('Server Error');
    }
});

// @desc    Grade a submission
// @route   POST /api/submissions/:assignmentId/grade/:studentId
// @access  Private (Teacher)
router.post('/:assignmentId/grade/:studentId', protect, async (req, res) => {
    const { grade, feedback } = req.body;
    try {
        const { rows: assignmentRows } = await db.query('SELECT a.*, c.instructor_id FROM assignments a JOIN courses c ON a.course_id = c.id WHERE a.id_legacy = $1', [req.params.assignmentId]);
        const { rows: studentRows } = await db.query('SELECT * FROM users WHERE id_legacy = $1', [req.params.studentId]);
        const assignment = assignmentRows[0];
        const student = studentRows[0];

        if (!assignment || !student) {
            return res.status(404).json({ message: 'Assignment or Student not found' });
        }
        
        if (assignment.instructor_id.toString() !== req.user.id.toString()) {
            return res.status(403).json({ message: 'Not authorized to grade this assignment' });
        }
        
        const { rows: submissionRows } = await db.query(
            `UPDATE submissions SET grade = $1, feedback = $2 WHERE assignment_id = $3 AND student_id = $4 RETURNING *`,
            [grade, feedback, assignment.id, student.id]
        );
        
        res.status(200).json(submissionRows[0]);

    } catch (err) {
        console.error(err);
        res.status(500).send('Server Error');
    }
});

module.exports = router;
