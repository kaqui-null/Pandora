const express = require('express');
const router = express.Router();

const musicBrainzController = require('../controllers/MusicBrainzController');

router.get('/artists/search', musicBrainzController.searchArtists);
router.get('/recordings/search', musicBrainzController.searchRecordings);
router.get('/artist/:id', musicBrainzController.getArtistById);
router.get('/recording/:id', musicBrainzController.getRecordingById);

module.exports = router;