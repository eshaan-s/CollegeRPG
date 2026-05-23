const express = require('express');
const router = express.Router();
const db = require('../config/db');
const { protect } = require('../middleware/auth');

// Helper to find another user by their legacy ID
const findUserByLegacyId = async (legacyId) => {
    const { rows } = await db.query('SELECT id FROM users WHERE id_legacy = $1', [legacyId]);
    return rows[0];
};

// @desc    Send a friend request
// @route   POST /api/friends/request/:toId
// @access  Private
router.post('/request/:toId', protect, async (req, res) => {
    try {
        const toUser = await findUserByLegacyId(req.params.toId);
        if (!toUser) return res.status(404).json({ message: 'User not found' });

        await db.query('INSERT INTO friend_requests (from_user_id, to_user_id) VALUES ($1, $2) ON CONFLICT DO NOTHING', [req.user.id, toUser.id]);
        res.status(200).json({ message: 'Friend request sent' });
    } catch (err) {
        res.status(500).json({ message: 'Server error' });
    }
});

// @desc    Accept a friend request
// @route   POST /api/friends/accept/:fromId
// @access  Private
router.post('/accept/:fromId', protect, async (req, res) => {
    const client = await db.pool.connect();
    try {
        const fromUser = await findUserByLegacyId(req.params.fromId);
        if(!fromUser) return res.status(404).json({ message: 'User not found' });
        
        await client.query('BEGIN');
        
        // Remove request
        await client.query('DELETE FROM friend_requests WHERE from_user_id = $1 AND to_user_id = $2', [fromUser.id, req.user.id]);
        
        // Add to friends table, ensuring user1_id < user2_id
        const [user1, user2] = [req.user.id, fromUser.id].sort((a,b) => a - b);
        await client.query('INSERT INTO friends (user_id_1, user_id_2) VALUES ($1, $2) ON CONFLICT DO NOTHING', [user1, user2]);
        
        await client.query('COMMIT');
        res.status(200).json({ message: 'Friend request accepted' });
    } catch (err) {
        await client.query('ROLLBACK');
        res.status(500).json({ message: 'Server error' });
    } finally {
        client.release();
    }
});

// @desc    Decline a friend request
// @route   POST /api/friends/decline/:fromId
// @access  Private
router.post('/decline/:fromId', protect, async (req, res) => {
    try {
        const fromUser = await findUserByLegacyId(req.params.fromId);
        if(!fromUser) return res.status(404).json({ message: 'User not found' });
        
        await db.query('DELETE FROM friend_requests WHERE from_user_id = $1 AND to_user_id = $2', [fromUser.id, req.user.id]);
        res.status(200).json({ message: 'Friend request declined' });
    } catch (err) {
        res.status(500).json({ message: 'Server error' });
    }
});

// @desc    Remove a friend
// @route   DELETE /api/friends/:friendId
// @access  Private
router.delete('/:friendId', protect, async (req, res) => {
    try {
        const friendUser = await findUserByLegacyId(req.params.friendId);
        if(!friendUser) return res.status(404).json({ message: 'User not found' });
        
        const [user1, user2] = [req.user.id, friendUser.id].sort((a,b) => a - b);
        await db.query('DELETE FROM friends WHERE user_id_1 = $1 AND user_id_2 = $2', [user1, user2]);
        res.status(200).json({ message: 'Friend removed' });
    } catch (err) {
        res.status(500).json({ message: 'Server error' });
    }
});

module.exports = router;
