const omdbService = require('../../services/omdbService');

// GET /api/filmes/search?title=movieTitle
exports.searchMovies = async (req, res) => {
    try {
        const { title, year } = req.query;

        if (!title) {
            return res.status(400).json({ error: 'Title query parameter is required' });
        }

        const results = await omdbService.searchMovies(title.trim(), year);

        res.status(200).json(results);

    } catch (error) {
        res.status(404).json({ message: error.message });
    }
}

// GET /api/filmes/:imdbID
exports.getMovieById = async (req, res) => {
    try {
        const results = await omdbService.getMovieById(req.params.imdbID);
        res.status(200).json(results);
    } catch (error) {
        res.status(404).json({ message: error.message });
    }
}

// GET /api/filmes/title/:title
exports.getMovieByTitle = async (req, res) => {
    try {
        const year = req.query.year; // Optional year parameter
        const results = await omdbService.getMovieByTitle(req.params.title.trim(), year);
        res.status(200).json(results);
    } catch (error) {
        res.status(404).json({ message: error.message });
    }
}


