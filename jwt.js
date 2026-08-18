const jwt = require('jsonwebtoken');
require('dotenv').config();

const jwtAuthMiddleware = (req, res, next) => {
    const authorization = req.headers.authorization;

    if (!authorization || !authorization.startsWith('Bearer ')) {
        return res.status(401).json({ error: 'Authorization header missing or invalid' });
    }

    const token = authorization.split(' ')[1];
    if (!token) {
        return res.status(401).json({ error: 'Unauthorized' });
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.user = decoded;
        next();
    } catch (error) {
        console.log(error);
        return res.status(401).json({ error: 'Invalid token' });
    }
};

const generateToken = (userData) => {
    const payload = typeof userData === 'string' ? { id: userData } : userData;

    if (!payload || (!payload.id && !payload._id)) {
        throw new Error('Token payload must include a user id');
    }

    return jwt.sign(payload, process.env.JWT_SECRET);
};

module.exports = { jwtAuthMiddleware, generateToken };