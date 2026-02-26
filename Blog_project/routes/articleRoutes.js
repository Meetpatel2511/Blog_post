const express = require('express');
const router = express.Router();
const articleController = require('../controllers/articleController');
const commentController = require('../controllers/commentController');
const { authMiddleware } = require('../middleware/auth');

// Public routes
router.get('/', articleController.getAllArticles);

// Protected routes (require login)
router.get('/new', authMiddleware, articleController.getNewArticle);
router.post('/', authMiddleware, articleController.createArticle);
router.get('/:id/edit', authMiddleware, articleController.getEditArticle);
router.put('/:id', authMiddleware, articleController.updateArticle);
router.delete('/:id', authMiddleware, articleController.deleteArticle);

// Comment routes (require login)
router.post('/:id/comments', authMiddleware, commentController.createComment);

// Single article (public)
router.get('/:id', articleController.getArticle);

module.exports = router;
