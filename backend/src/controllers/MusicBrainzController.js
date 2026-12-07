const musicBrainzService = require('../../services/MusicBrainzService');

async function searchArtists(req, res) {
    try {
        const { query, limit } = req.query;

        if (!query) {
            return res.status(400).json({ error: 'Query parameter is required' });
        }

        const result = await musicBrainzService.searchArtists(query, limit);

        res.json(result);
    } catch (error) {
        console.error('Error searching artists:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
}

async function searchRecordings(req, res) {
    try {
        const { query, limit } = req.query;
        
        if (!query) {
            return res.status(400).json({ error: 'Query parameter is required' });
        }

        const result = await musicBrainzService.searchRecordings(query, limit);

        res.json(result);
    } catch (error) {
        console.error('Error searching recordings:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
}

async function getArtistById(req, res) {
    try {
        const result = await musicBrainzService.getArtistById(req.params.id);
        res.json(result);
    } catch (error) {
        console.error('Error fetching artist by ID:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
}

async function getRecordingById(req, res) {
    try {
        const result = await musicBrainzService.getRecordingById(req.params.id);
        res.json(result);
    } catch (error) {
        console.error('Error fetching recording by ID:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
}

module.exports = {
    searchArtists,
    searchRecordings,
    getArtistById,
    getRecordingById
};