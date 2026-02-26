require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cookieParser = require('cookie-parser');
const bodyParser = require('body-parser');
const methodOverride = require('method-override');
const path = require('path');

// Middleware imports
const { attachUserMiddleware } = require('./middleware/auth');
const flashMiddleware = require('./middleware/flash');

// Route imports
const authRoutes = require('./routes/authRoutes');
const articleRoutes = require('./routes/articleRoutes');
const commentRoutes = require('./routes/commentRoutes');
const { authMiddleware } = require('./middleware/auth');
const articleController = require('./controllers/articleController');

const app = express();

// ─── Connect to MongoDB ───
mongoose.connect(process.env.MONGODB_URI)
    .then(() => console.log('✅ MongoDB connected successfully'))
    .catch(err => {
        console.error('❌ MongoDB connection error:', err.message);
        process.exit(1);
    });

// ─── EJS Setup with Layout ───
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// ─── Middleware ───
app.use(express.static(path.join(__dirname, 'public')));
app.use(bodyParser.urlencoded({ extended: true }));
app.use(bodyParser.json());
app.use(cookieParser());
app.use(methodOverride('_method'));
app.use(flashMiddleware);
app.use(attachUserMiddleware);

// Custom render to support layout
const originalRender = express.response.render;
express.response.render = function (view, options, callback) {
    const self = this;
    const req = this.req;

    // Don't wrap layout itself
    if (view === 'layout') {
        return originalRender.call(self, view, options, callback);
    }

    // Render the view first
    self.req.app.render(view, { ...self.locals, ...options }, (err, body) => {
        if (err) {
            if (callback) return callback(err);
            return self.req.next(err);
        }
        // Render layout with the body
        originalRender.call(self, 'layout', { ...self.locals, ...options, body }, callback);
    });
};

// ─── Routes ───
app.use('/', authRoutes);
app.use('/articles', articleRoutes);
app.use('/comments', commentRoutes);

// My Articles route
app.get('/my-articles', authMiddleware, articleController.getMyArticles);

// Root redirect
app.get('/', (req, res) => {
    res.redirect('/articles');
});

// ─── 404 Handler ───
app.use((req, res) => {
    res.status(404).render('error', {
        title: 'Page Not Found',
        statusCode: 404,
        message: 'Page Not Found'
    });
});

// ─── Error Handler ───
app.use((err, req, res, next) => {
    console.error('Server Error:', err);
    res.status(err.status || 500).render('error', {
        title: 'Error',
        statusCode: err.status || 500,
        message: err.message || 'Internal Server Error'
    });
});

// ─── Start Server ───
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`\n🚀 BlogVerse server running on http://localhost:${PORT}`);
    console.log(`📝 Environment: ${process.env.NODE_ENV || 'development'}\n`);
});
