const express = require('express');
const router = express.Router();
const db = require('../config/db');
const { protect } = require('../middleware/auth');

// @desc    Get all clubs
// @route   GET /api/clubs
// @access  Private
router.get('/', protect, async (req, res) => {
    try {
        const { rows: clubs } = await db.query('SELECT * FROM clubs');
        const { rows: memberships } = await db.query('SELECT cm.club_id, u.id_legacy as user_id_legacy FROM club_memberships cm JOIN users u ON cm.user_id = u.id');

        const membersMap = new Map();
        memberships.forEach(m => {
            if (!membersMap.has(m.club_id)) {
                membersMap.set(m.club_id, []);
            }
            membersMap.get(m.club_id).push(m.user_id_legacy);
        });
        
        const formattedClubs = clubs.map(c => ({
            id: c.id_legacy,
            name: c.name,
            description: c.description,
            logoUrl: c.logourl,
            memberIds: membersMap.get(c.id) || []
        }));
        res.json(formattedClubs);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server Error' });
    }
});

const updateClubMembership = async (req, res, shouldJoin) => {
    try {
        const { rows: clubRows } = await db.query('SELECT id FROM clubs WHERE id_legacy = $1', [req.params.id]);
        const club = clubRows[0];
        if (!club) {
            return res.status(404).json({ message: 'Club not found' });
        }
        
        if (shouldJoin) {
            await db.query(
                'INSERT INTO club_memberships (user_id, club_id) VALUES ($1, $2) ON CONFLICT DO NOTHING',
                [req.user.id, club.id]
            );
        } else {
            await db.query(
                'DELETE FROM club_memberships WHERE user_id = $1 AND club_id = $2',
                [req.user.id, club.id]
            );
        }
        
        res.status(200).json({ message: `Successfully ${shouldJoin ? 'joined' : 'left'} club` });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server Error' });
    }
};

// @desc    Join a club
// @route   POST /api/clubs/:id/join
// @access  Private (Student)
router.post('/:id/join', protect, (req, res) => updateClubMembership(req, res, true));

// @desc    Leave a club
// @route   POST /api/clubs/:id/leave
// @access  Private (Student)
router.post('/:id/leave', protect, (req, res) => updateClubMembership(req, res, false));

module.exports = router;
