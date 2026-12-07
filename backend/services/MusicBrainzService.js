const baseUrl = 'https://musicbrainz.org/ws/2';

const USER_AGENT = process.env.MUSICBRAINZ_USER_AGENT;

if (!USER_AGENT) {
    throw new Error('MUSICBRAINZ_USER_AGENT environment variable is not set');
}

// Req limiter
let requestQueue = Promise.resolve();
let lastRequestTime = 0;

async function requestMusicBrainz(endpoint, params = {}) {
    const executeRequest = async () => {
        const elapsed = Date.now() - lastRequestTime;
        const waitTime = Math.max(0, 1000 - elapsed);

        if (waitTime > 0) {
            await new Promise(resolve => setTimeout(resolve, waitTime));
        }

        lastRequestTime = Date.now();

        Object.entries({
            ...params,
            fmt: 'json'
        }).forEach(([key, value]) => {
            url.searchParams.set(key, value);
        });

        const response = await fetch(url, {
            headers: {
                'User-Agent': USER_AGENT,
                'Accept': 'application/json'
            }
        });

        if (!response.ok) {
            throw new Error(`MusicBrainz API request failed: ${response.status} ${response.statusText}`);
        }
        
        return response.json();

    }

    const result = requestQueue.then(executeRequest);
    requestQueue = result.catch(() => {});
    
    return result;
}

async function searchArtists(query, limit = 20) {
    return requestMusicBrainz('/artist', {
        query,
        limit : Math.min(Math.max(Number(limit) || 20, 1), 100)
    });
}

async function getArtistById(id) {
    return requestMusicBrainz(`/artist/${id}`, {
        inc : 'releases+release-groups+recordings+aliases+tags'
    });
}

async function searchRecordings(query, limit = 20) {
    return requestMusicBrainz('/recording', {
        query,
        limit : Math.min(Math.max(Number(limit) || 20, 1), 100)
    });
}

async function getRecordingById(id) {
    return requestMusicBrainz(`/recording/${id}`, {
        inc : 'artists+releases+tags'
    });
}

module.exports = {
    searchArtists,
    getArtistById,
    searchRecordings,
    getRecordingById
};
