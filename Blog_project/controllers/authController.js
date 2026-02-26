const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Generate JWT Token
const generateToken = (user) => {
    return jwt.sign(
        { id: user._id, role: user.role, username: user.username },
        process.env.JWT_SECRET,
        { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
    );
};

// GET /register
exports.getRegister = (req, res) => {
    if (req.user) return res.redirect('/articles');
    res.render('register', { title: 'Register' });
};

// POST /register
exports.postRegister = async (req, res) => {
    try {
        const { username, email, password, confirmPassword } = req.body;

        // Validation
        if (!username || !email || !password || !confirmPassword) {
            req.flash('error', 'All fields are required');
            return res.redirect('/register');
        }

        if (password !== confirmPassword) {
            req.flash('error', 'Passwords do not match');
            return res.redirect('/register');
        }

        if (password.length < 6) {
            req.flash('error', 'Password must be at least 6 characters');
            return res.redirect('/register');
        }

        // Check existing user
        const existingUser = await User.findOne({
            $or: [{ email }, { username }]
        });

        if (existingUser) {
            req.flash('error', 'Username or email already exists');
            return res.redirect('/register');
        }

        // Create user
        const user = await User.create({ username, email, password });

        // Generate token and set cookie
        const token = generateToken(user);
        res.cookie('token', token, {
            httpOnly: true,
            maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'lax'
        });

        req.flash('success', `Welcome, ${user.username}! Your account has been created.`);
        res.redirect('/articles');
    } catch (error) {
        console.error('Registration error:', error);
        req.flash('error', error.message || 'Registration failed');
        res.redirect('/register');
    }
};

// GET /login
exports.getLogin = (req, res) => {
    if (req.user) return res.redirect('/articles');
    res.render('login', { title: 'Login' });
};

// POST /login
exports.postLogin = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            req.flash('error', 'Email and password are required');
            return res.redirect('/login');
        }

        // Find user
        const user = await User.findOne({ email });
        if (!user) {
            req.flash('error', 'Invalid email or password');
            return res.redirect('/login');
        }

        // Compare password
        const isMatch = await user.comparePassword(password);
        if (!isMatch) {
            req.flash('error', 'Invalid email or password');
            return res.redirect('/login');
        }

        // Generate token and set cookie
        const token = generateToken(user);
        res.cookie('token', token, {
            httpOnly: true,
            maxAge: 7 * 24 * 60 * 60 * 1000,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'lax'
        });

        req.flash('success', `Welcome back, ${user.username}!`);
        res.redirect('/articles');
    } catch (error) {
        console.error('Login error:', error);
        req.flash('error', 'Login failed. Please try again.');
        res.redirect('/login');
    }
};

// GET /logout
exports.logout = (req, res) => {
    res.clearCookie('token');
    req.flash('success', 'You have been logged out successfully');
    res.redirect('/login');
};
