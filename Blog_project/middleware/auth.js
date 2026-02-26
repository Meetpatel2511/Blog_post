const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Verify JWT from cookies
const authMiddleware = async (req, res, next) => {
    try {
        const token = req.cookies.token;
        if (!token) {
            req.flash('error', 'Please login to access this page');
            return res.redirect('/login');
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const user = await User.findById(decoded.id).select('-password');

        if (!user) {
            res.clearCookie('token');
            req.flash('error', 'User not found. Please login again.');
            return res.redirect('/login');
        }

        req.user = user;
        next();
    } catch (error) {
        res.clearCookie('token');
        req.flash('error', 'Session expired. Please login again.');
        return res.redirect('/login');
    }
};

// Role-based access middleware
const roleMiddleware = (...roles) => {
    return (req, res, next) => {
        if (!req.user) {
            req.flash('error', 'Please login first');
            return res.redirect('/login');
        }
        if (!roles.includes(req.user.role)) {
            req.flash('error', 'You do not have permission to perform this action');
            return res.redirect('/articles');
        }
        next();
    };
};

// Attach user info to request and res.locals for EJS
const attachUserMiddleware = async (req, res, next) => {
    try {
        const token = req.cookies.token;
        if (token) {
            const decoded = jwt.verify(token, process.env.JWT_SECRET);
            const user = await User.findById(decoded.id).select('-password');
            if (user) {
                req.user = user;
                res.locals.currentUser = user;
            } else {
                res.locals.currentUser = null;
            }
        } else {
            res.locals.currentUser = null;
        }
    } catch (error) {
        res.locals.currentUser = null;
    }
    next();
};

module.exports = { authMiddleware, roleMiddleware, attachUserMiddleware };
