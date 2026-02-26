// Simple flash message middleware (no external dependency needed)
const flashMiddleware = (req, res, next) => {
    // Initialize flash storage on session-like cookies
    if (!req.cookies._flash) {
        res.locals.flash = { success: null, error: null, info: null };
    } else {
        try {
            res.locals.flash = JSON.parse(req.cookies._flash);
        } catch (e) {
            res.locals.flash = { success: null, error: null, info: null };
        }
        // Clear flash cookie after reading
        res.clearCookie('_flash');
    }

    // Add flash method to req
    req.flash = (type, message) => {
        const flash = { success: null, error: null, info: null };
        flash[type] = message;
        res.cookie('_flash', JSON.stringify(flash), {
            httpOnly: true,
            maxAge: 10000 // 10 seconds
        });
    };

    next();
};

module.exports = flashMiddleware;
