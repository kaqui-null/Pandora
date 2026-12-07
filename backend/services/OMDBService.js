const baseURL = 'http://www.omdbapi.com/';

async function requestOMDB(params) {
    const url = new URL(baseURL);
    
    url.search = new URLSearchParams({
        ...params,
        apikey: process.env.OMDB_API_KEY
    });

    const response = await fetch(url);
    const data = await response.json();

    if (data.Response === 'False') {
        throw new Error(data.Error || "Media not found");
    }

    return data;
}

async function searchMedia(title, year) {
    return requestOMDB({ s: title, y: year });
}

async function getOMDBMediaById(imdbID) {
    return requestOMDB({ i: imdbID });
}

async function getOMDBMediaByTitle(title, year) {
    return requestOMDB({ t: title, y: year });
}

module.exports = {
    searchOMDBMedia: searchMedia,
    searchMedia,
    getOMDBMediaById,
    getOMDBMediaByTitle
};