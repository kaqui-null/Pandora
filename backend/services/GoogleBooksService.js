const baseUrl = 'https://www.googleapis.com/books/v1';

const API_KEY = process.env.GOOGLE_BOOKS_API_KEY;

async function requestGoogleBooks(endpoint, params = {}) {
    const url = new URL(`${baseUrl}${endpoint}`);

    Object.entries({
        ...params,
        key: API_KEY
    }).forEach(([key, value]) => {
        if (value !== undefined && value !== null){
            url.searchParams.append(key, value);
        }
    });

    const response = await fetch(url);

    if (!response.ok) {
        throw new Error(`Google Books API request failed with status ${response.status}`);
    }

    return await response.json();
}

async function searchBooks(query,page=0, maxResults = 10) {
    const startIndex = page * maxResults;

    return requestGoogleBooks('/volumes', {
        q: query,
        startIndex,
        maxResults: Math.min(maxResults, 40), 
        printType: 'books'
    });
}

async function searchBookById(bookId) {
    return requestGoogleBooks(`/volumes/${bookId}`);
}

async function searchBooksByISBN(isbn) {
    return requestGoogleBooks('/volumes', {
        q: `isbn:${isbn}`,
        maxResults: 1
    });
}

async function searchBooksByTitle(title) {
    return requestGoogleBooks('/volumes', {
        q: `intitle:${title}`,
        maxResults: 1
    });
}

async function searchBooksByAuthor(author) {
    return requestGoogleBooks('/volumes', {
        q: `inauthor:${author}`,
        maxResults: 1
    });
}

module.exports = {
    searchBooks,
    searchBookById,
    searchBooksByISBN,
    searchBooksByTitle,
    searchBooksByAuthor
};