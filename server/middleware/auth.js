const jwt = require('jsonwebtoken');
const db = require('../config/db');

// Protect routes
exports.protect = async (req, res, next) => {
    let token;

    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
        token = req.headers.authorization.split(' ')[1];
    }

    // Make sure token exists
    if (!token) {
        return res.status(401).json({ message: 'Not authorized to access this route' });
    }

    try {
        // Verify token
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        
        const { rows } = await db.query('SELECT * FROM users WHERE id = $1', [decoded.id]);
        
        if (!rows[0]) {
             return res.status(401).json({ message: 'User not found' });
        }
        
        req.user = rows[0];
        next();
    } catch (err) {
        return res.status(401).json({ message: 'Not authorized to access this route' });
    }
};
