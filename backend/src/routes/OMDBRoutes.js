const express = require('express');
const router = express.Router();
const omdbController = require('../controllers/OMDBController');

router.get('/search', omdbController.searchMovies);
router.get('/:imdbID', omdbController.getMovieById);
router.get('/title/:title', omdbController.getMovieByTitle);    

module.exports = router;