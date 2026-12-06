const googleBooksService = require('../../services/GoogleBooksService');

async function searchBooks(req, res) {
    try {
        const { query, page, maxResults } = req.query;

        if (!query) {
            return res.status(400).json({ error: 'Query parameter is required' });
        }

        const results = await googleBooksService.searchBooks(query, parseInt(page) || 0, parseInt(maxResults) || 10);
        res.json(results);
    } catch (error) {
        console.error('Error searching books:', error);
        res.status(500).json({ error: 'An error occurred while searching for books.' });
    }
}

async function getBookById(req, res) {
    try {
        const results = await googleBooksService.searchBookById(req.params.id);
        res.json(results);
    } catch (error) {
        console.error('Error fetching book by ID:', error);
        res.status(500).json({ error: 'An error occurred while fetching the book by ID.' });
    }
}

async function searchBooksByISBN(req, res) {
    try {
        const isbn = req.params.isbn;
        if (!isbn) {
            return res.status(400).json({ error: 'ISBN parameter is required' });
        }
        const results = await googleBooksService.searchBooksByISBN(isbn);
        res.json(results);
    } catch (error) {
        console.error('Error fetching book by ISBN:', error);
        res.status(500).json({ error: 'An error occurred while fetching the book by ISBN.' });
    }
}

async function searchBooksByTitle(req, res) {
    try {
        const title = req.params.title;
        if (!title) {
            return res.status(400).json({ error: 'Title parameter is required' });
        }
        const results = await googleBooksService.searchBooksByTitle(title);
        res.json(results);
    } catch (error) {
        console.error('Error fetching book by title:', error);
        res.status(500).json({ error: 'An error occurred while fetching the book by title.' });
    }
}

async function searchBooksByAuthor(req, res) {
    try {
        const author = req.params.author;
        if (!author) {
            return res.status(400).json({ error: 'Author parameter is required' });
        }
        const results = await googleBooksService.searchBooksByAuthor(author);
        res.json(results);
    } catch (error) {
        console.error('Error fetching book by author:', error);
        res.status(500).json({ error: 'An error occurred while fetching the book by author.' });
    }
}

module.exports = {
    searchBooks,
    getBookById,
    searchBooksByISBN,
    searchBooksByTitle,
    searchBooksByAuthor
};

