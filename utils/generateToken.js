const jwt = require('jsonwebtoken');
const { JWT_KEY } = require('../config/key'); // adjust path as needed

const generateToken = (user) => {
    return jwt.sign({ email: user.email, id: user.id }, JWT_KEY, { expiresIn: '1h' });
};

module.exports = { generateToken };
