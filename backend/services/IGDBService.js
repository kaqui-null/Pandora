const baseUrl = 'https://api.igdb.com/v4';
const tokenUrl = 'https://id.twitch.tv/oauth2/token';

let accessToken = null;
let tokenExpiration = 0;

async function authenticate() {
    const params = new URLSearchParams({
        client_id: process.env.IGDB_CLIENT_ID,
        client_secret: process.env.IGDB_CLIENT_SECRET,
        grant_type: 'client_credentials',
    });

    const response = await fetch(`${tokenUrl}?${params.toString()}`, {
        method: 'POST',
    });

    if (!response.ok) {
        throw new Error(`Failed to authenticate with IGDB: ${response.statusText}`);
    }

    const data = await response.json();

    tokenExpiration = Date.now() + data.expires_in * 1000;

    return data.access_token;

}


async function getAccessToken() {
    if (!accessToken || Date.now() >= tokenExpiration) {
        accessToken = await authenticate();
    }
    return accessToken;
}

async function requestIGDB(endpoint, query) {
    const token = await getAccessToken();

    const response = await fetch(`${baseUrl}/${endpoint}`, {
        method: 'POST',
        headers: {
            'Client-ID': process.env.IGDB_CLIENT_ID,
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'text/plain',
        },
        body: query,
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(`IGDB request failed: ${data.message || response.statusText}`);
    }

    return data;
}

async function searchGames(query) {
    const igdbQuery = `search "${query}"; fields name, cover.image_id, first_release_date, platforms.name, genres.name, summary, involved_companies.company.name, involved_companies.developer, collection.name; limit 10;`;
    return await requestIGDB('games', igdbQuery);
}

async function getGameDetailsById(id) {
    const result = await requestIGDB("games",
        `fields
            name,
            cover.image_id,
            first_release_date,
            platforms.name,
            genres.name,
            summary,
            involved_companies.company.name,
            involved_companies.developer,
            collection.name;
        where id = ${id};
        limit 1;
        `);

    return result[0];
}

async function getPopularGames() {
    return requestIGDB("games",
        `fields
            name,
            cover.image_id,
            first_release_date,
            platforms.name,
            genres.name,
            summary,
            rating,
            rating_count,
            popularity;
        where rating != null & rating_count > 0;
        sort rating_count desc;
        limit 10;
        `);
}

async function getImageUrl(imageId, size = 'cover_big') {
    if (!imageId) return null;
    return `https://images.igdb.com/igdb/image/upload/t_${size}/${imageId}.jpg`;
}

module.exports = {
    searchGames,
    getGameDetailsById,
    getPopularGames,
    getImageUrl,
};c