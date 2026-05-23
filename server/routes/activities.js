const express = require('express');
const router = express.Router();
const db = require('../config/db');
const { protect } = require('../middleware/auth');

// @desc    Get all activities
// @route   GET /api/activities
// @access  Private
router.get('/', protect, async (req, res) => {
    try {
        const { rows: activities } = await db.query("SELECT a.*, c.id_legacy as club_id_legacy FROM activities a JOIN clubs c ON a.club_id = c.id WHERE a.date >= NOW()");
        const { rows: enrollments } = await db.query('SELECT ae.activity_id, u.id_legacy as user_id_legacy FROM activity_enrollments ae JOIN users u ON ae.user_id = u.id');

        const enrollmentsMap = new Map();
        enrollments.forEach(e => {
            if (!enrollmentsMap.has(e.activity_id)) {
                enrollmentsMap.set(e.activity_id, []);
            }
            enrollmentsMap.get(e.activity_id).push(e.user_id_legacy);
        });

        const formattedActivities = activities.map(a => ({
            id: a.id_legacy,
            name: a.name,
            description: a.description,
            date: a.date.toISOString(),
            location: a.location,
            clubId: a.club_id_legacy,
            posterUrl: a.posterurl,
            enrolledStudentIds: enrollmentsMap.get(a.id) || [],
            maxCapacity: a.maxcapacity,
            registrationQuestion: a.registrationquestion,
        }));

        res.json(formattedActivities);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server Error' });
    }
});

const updateActivityEnrollment = async (req, res, shouldEnroll) => {
    try {
        const { rows: activityRows } = await db.query('SELECT * FROM activities WHERE id_legacy = $1', [req.params.id]);
        const activity = activityRows[0];
        if (!activity) {
            return res.status(404).json({ message: 'Activity not found' });
        }
        
        if (shouldEnroll) {
            const { rows: enrollments } = await db.query('SELECT count(*)::int as count FROM activity_enrollments WHERE activity_id = $1', [activity.id]);
            if (activity.maxcapacity && enrollments[0].count >= activity.maxcapacity) {
                return res.status(400).json({ message: 'Event is at full capacity' });
            }
            await db.query(
                'INSERT INTO activity_enrollments (user_id, activity_id) VALUES ($1, $2) ON CONFLICT DO NOTHING',
                [req.user.id, activity.id]
            );
        } else {
            await db.query(
                'DELETE FROM activity_enrollments WHERE user_id = $1 AND activity_id = $2',
                [req.user.id, activity.id]
            );
        }

        res.status(200).json({ message: `Successfully ${shouldEnroll ? 'enrolled in' : 'unenrolled from'} activity` });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server Error' });
    }
};

// @desc    Enroll in an activity
// @route   POST /api/activities/:id/enroll
// @access  Private (Student)
router.post('/:id/enroll', protect, (req, res) => updateActivityEnrollment(req, res, true));

// @desc    Unenroll from an activity
// @route   POST /api/activities/:id/unenroll
// @access  Private (Student)
router.post('/:id/unenroll', protect, (req, res) => updateActivityEnrollment(req, res, false));

module.exports = router;
