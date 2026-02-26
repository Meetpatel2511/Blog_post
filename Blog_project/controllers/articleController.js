const Article = require('../models/Article');
const User = require('../models/User');
const Comment = require('../models/Comment');

// GET /articles — List all articles
exports.getAllArticles = async (req, res) => {
    try {
        const articles = await Article.find()
            .populate('author', 'username role')
            .populate({
                path: 'comments',
                populate: { path: 'user', select: 'username' }
            })
            .sort({ createdAt: -1 });

        res.render('articleList', { title: 'All Articles', articles });
    } catch (error) {
        console.error('Error fetching articles:', error);
        req.flash('error', 'Failed to load articles');
        res.redirect('/');
    }
};

// GET /my-articles — User's own articles
exports.getMyArticles = async (req, res) => {
    try {
        let articles;
        if (req.user.role === 'admin') {
            // Admin sees all articles grouped by user
            articles = await Article.find()
                .populate('author', 'username role')
                .sort({ createdAt: -1 });
        } else {
            // Regular user sees only their own
            articles = await Article.find({ author: req.user._id })
                .populate('author', 'username role')
                .sort({ createdAt: -1 });
        }

        res.render('myArticles', { title: 'My Articles', articles });
    } catch (error) {
        console.error('Error fetching my articles:', error);
        req.flash('error', 'Failed to load your articles');
        res.redirect('/articles');
    }
};

// GET /articles/new — Show create form
exports.getNewArticle = (req, res) => {
    res.render('articleForm', {
        title: 'Create Article',
        article: null,
        editing: false
    });
};

// POST /articles — Create article
exports.createArticle = async (req, res) => {
    try {
        const { title, content } = req.body;

        if (!title || !content) {
            req.flash('error', 'Title and content are required');
            return res.redirect('/articles/new');
        }

        const article = await Article.create({
            title,
            content,
            author: req.user._id
        });

        // Add article reference to user
        await User.findByIdAndUpdate(req.user._id, {
            $push: { articles: article._id }
        });

        req.flash('success', 'Article created successfully!');
        res.redirect(`/articles/${article._id}`);
    } catch (error) {
        console.error('Error creating article:', error);
        req.flash('error', error.message || 'Failed to create article');
        res.redirect('/articles/new');
    }
};

// GET /articles/:id — Show single article
exports.getArticle = async (req, res) => {
    try {
        const article = await Article.findById(req.params.id)
            .populate('author', 'username role')
            .populate({
                path: 'comments',
                populate: { path: 'user', select: 'username role' },
                options: { sort: { createdAt: -1 } }
            });

        if (!article) {
            req.flash('error', 'Article not found');
            return res.redirect('/articles');
        }

        res.render('articleItem', { title: article.title, article });
    } catch (error) {
        console.error('Error fetching article:', error);
        req.flash('error', 'Failed to load article');
        res.redirect('/articles');
    }
};

// GET /articles/:id/edit — Show edit form
exports.getEditArticle = async (req, res) => {
    try {
        const article = await Article.findById(req.params.id);

        if (!article) {
            req.flash('error', 'Article not found');
            return res.redirect('/articles');
        }

        // Check ownership or admin
        if (article.author.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
            req.flash('error', 'You can only edit your own articles');
            return res.redirect('/articles');
        }

        res.render('articleForm', {
            title: 'Edit Article',
            article,
            editing: true
        });
    } catch (error) {
        console.error('Error loading edit form:', error);
        req.flash('error', 'Failed to load article for editing');
        res.redirect('/articles');
    }
};

// PUT /articles/:id — Update article
exports.updateArticle = async (req, res) => {
    try {
        const article = await Article.findById(req.params.id);

        if (!article) {
            req.flash('error', 'Article not found');
            return res.redirect('/articles');
        }

        // Check ownership or admin
        if (article.author.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
            req.flash('error', 'You can only edit your own articles');
            return res.redirect('/articles');
        }

        const { title, content } = req.body;
        article.title = title;
        article.content = content;
        await article.save();

        req.flash('success', 'Article updated successfully!');
        res.redirect(`/articles/${article._id}`);
    } catch (error) {
        console.error('Error updating article:', error);
        req.flash('error', error.message || 'Failed to update article');
        res.redirect(`/articles/${req.params.id}/edit`);
    }
};

// DELETE /articles/:id — Delete article
exports.deleteArticle = async (req, res) => {
    try {
        const article = await Article.findById(req.params.id);

        if (!article) {
            req.flash('error', 'Article not found');
            return res.redirect('/articles');
        }

        // Check ownership or admin
        if (article.author.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
            req.flash('error', 'You can only delete your own articles');
            return res.redirect('/articles');
        }

        // Remove article reference from user
        await User.findByIdAndUpdate(article.author, {
            $pull: { articles: article._id }
        });

        // Delete associated comments
        await Comment.deleteMany({ article: article._id });

        // Delete article
        await Article.findByIdAndDelete(article._id);

        req.flash('success', 'Article deleted successfully!');
        res.redirect('/articles');
    } catch (error) {
        console.error('Error deleting article:', error);
        req.flash('error', 'Failed to delete article');
        res.redirect('/articles');
    }
};
