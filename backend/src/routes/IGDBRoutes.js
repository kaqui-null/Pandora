const express = require('express');
const router = express.Router();

const igdbController = require('../controllers/IGDBController');

// Route to search games by name
router.get('/games/search', igdbController.searchGamesByName);

// Route to get game details by ID
router.get('/games/:id', igdbController.getGameDetails);

// Route popular games
router.get('/games/popular', igdbController.getPopularGames);

module.exports = router;