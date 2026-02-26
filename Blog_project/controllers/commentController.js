const Comment = require('../models/Comment');
const Article = require('../models/Article');

// POST /articles/:id/comments — Create comment
exports.createComment = async (req, res) => {
    try {
        const { text } = req.body;
        const articleId = req.params.id;

        if (!text || text.trim() === '') {
            req.flash('error', 'Comment text is required');
            return res.redirect(`/articles/${articleId}`);
        }

        const article = await Article.findById(articleId);
        if (!article) {
            req.flash('error', 'Article not found');
            return res.redirect('/articles');
        }

        const comment = await Comment.create({
            text: text.trim(),
            user: req.user._id,
            article: articleId
        });

        // Add comment to article
        article.comments.push(comment._id);
        await article.save();

        req.flash('success', 'Comment added successfully!');
        res.redirect(`/articles/${articleId}`);
    } catch (error) {
        console.error('Error creating comment:', error);
        req.flash('error', 'Failed to add comment');
        res.redirect(`/articles/${req.params.id}`);
    }
};

// DELETE /comments/:id — Delete comment
exports.deleteComment = async (req, res) => {
    try {
        const comment = await Comment.findById(req.params.id);

        if (!comment) {
            req.flash('error', 'Comment not found');
            return res.redirect('/articles');
        }

        // Check ownership or admin
        if (comment.user.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
            req.flash('error', 'You can only delete your own comments');
            return res.redirect(`/articles/${comment.article}`);
        }

        // Remove comment reference from article
        await Article.findByIdAndUpdate(comment.article, {
            $pull: { comments: comment._id }
        });

        const articleId = comment.article;
        await Comment.findByIdAndDelete(comment._id);

        req.flash('success', 'Comment deleted successfully!');
        res.redirect(`/articles/${articleId}`);
    } catch (error) {
        console.error('Error deleting comment:', error);
        req.flash('error', 'Failed to delete comment');
        res.redirect('/articles');
    }
};
