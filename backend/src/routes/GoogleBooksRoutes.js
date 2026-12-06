const express = require('express');
const router = express.Router();
const googleBooksController = require('../controllers/GoogleBooksController');

router.get('/search', googleBooksController.searchBooks);
router.get('/search/title', googleBooksController.searchBooksByTitle);
router.get('/search/author', googleBooksController.searchBooksByAuthor);
router.get('/search/isbn', googleBooksController.searchBooksByISBN);

router.get('/:id', googleBooksController.getBookById);

module.exports = router;