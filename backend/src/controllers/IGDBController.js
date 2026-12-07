const igdb_service = require('../../services/IGDBService');


function handleError(res, error) {
    console.error('IGDB Error: ', error.message);
    res.status(error.status || 500).json({ error: error.message || 'Internal Server Error' });
}

// GET /api/games/search?query=gameName 
async function searchGamesByName(req, res) {
    try {
        const {query, page = 1} = req.query; 
        
        if (!query || !query.trim()) {
            return res.status(400).json({ error: 'Query parameter is required and cannot be empty' });
        }
        const pageNumber = parseInt(page);

        if (isNaN(pageNumber) || pageNumber < 1) {
            return res.status(400).json({ error: 'Page parameter must be a positive integer' });
        }

        const results = await igdb_service.searchGames(
            query.trim(),
            pageNumber
        );

        res.status(200).json(results.map(game => ({
            id: game.id,
            name: game.name,
            coverUrl: game.cover ? igdb_service.getImageUrl(game.cover.image_id) : null,
            firstReleaseDate: game.first_release_date,
            platforms: game.platforms ? game.platforms.map(p => p.name) : [],
            genres: game.genres ? game.genres.map(g => g.name) : [],
            summary: game.summary
        })));
    } catch (error) {
        handleError(res, error);
    }
}

// GET /api/games/:id
async function getGameDetails(req, res) {
    try {
        const id = Number(req.params.id);

        if (isNaN(id) || id < 1) {
            return res.status(400).json({ error: 'Invalid game ID' });
        }

        const gameDetails = await igdb_service.getGameDetailsById(id);

        if (!gameDetails) {
            return res.status(404).json({ error: 'Game not found' });
        }

        res.status(200).json({
            id: gameDetails.id,
            name: gameDetails.name,
            coverUrl: gameDetails.cover ? igdb_service.getImageUrl(gameDetails.cover.image_id) : null,
            firstReleaseDate: gameDetails.first_release_date,
            platforms: gameDetails.platforms ? gameDetails.platforms.map(p => p.name) : [],
            genres: gameDetails.genres ? gameDetails.genres.map(g => g.name) : [],
            summary: gameDetails.summary
        });
    } catch (error) {
        handleError(res, error);
    }
}

// GET /api/games/popular?page=1
async function getPopularGames(req, res) {
    try {
        const pageNumber = parseInt(req.query.page) || 1;
        
        if (isNaN(pageNumber) || pageNumber < 1) {
            return res.status(400).json({ error: 'Page parameter must be a positive integer' });
        }

        const popularGames = await igdb_service.getPopularGames();

        res.status(200).json(popularGames.map(game => ({
            id: game.id,
            name: game.name,
            coverUrl: game.cover ? igdb_service.getImageUrl(game.cover.image_id) : null,
            firstReleaseDate: game.first_release_date,
            platforms: game.platforms ? game.platforms.map(p => p.name) : [],
            genres: game.genres ? game.genres.map(g => g.name) : [],
            summary: game.summary,
            rating: game.rating,
            ratingCount: game.rating_count,
            popularity: game.popularity
        })));
    } catch (error) {
        handleError(res, error);
    }
}


module.exports = { searchGamesByName, getGameDetails, getPopularGames };
