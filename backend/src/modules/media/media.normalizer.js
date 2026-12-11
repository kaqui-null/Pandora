function yearFrom(value) {
    if (!value) return null
    if (typeof value == 'number') {
        const date = new Date(value * 1000)
        const year = date.getUTCFullYear()
        return year > 0 ? year : null;
    }

    const match = String(value).match(/\b(18|19|20|21)\d{2}\b/)
    return match ? Number(match[0]) : null
}

function names(value) {
    if (!value || value == 'N/A') return []
    if (Array.isArray(value)) return value.map(x => typeof x === 'string' ? x : x?.name).filter(Boolean)
    return String(value).split(/[,;]/).map(x => x.trim()).filter(Boolean)
}

function clean(value) {
    return value && value !== "N/A" ? String(value).trim() : null 
}

// omdb devolve "Type" com T maiúsculo (movie, series, episode) e a tabela Midia só aceita FILME/SERIE
const OMDB_TIPOS = { movie: 'FILME', series: 'SERIE' }

function normalizedOMDb(data) {
    const type = OMDB_TIPOS[String(data.Type || '').toLowerCase()] || null
    const runtime = Number(String(data.Runtime || '').match(/\d+/)?.[0]) || null
    const directors = names(data.Director)

    return {
        titulo: clean(data.Title), tipoMidia: type, anoLancamento: yearFrom(data.Year),
        sinopse: clean(data.Plot),
        capaUrl: clean(data.Poster), // "N/A" vira null
        detalhes: type === 'SERIE'
            ? { temporadas: Number(data.totalSeasons) || null, episodios: null, statusSerie: null }
            : { duracaoMinutos: runtime, diretor: directors[0] || null },
        autores: directors.map(nome => ({ nome, papel: 'DIRETOR' })),
        generos: names(data.Genre), franquia: null,
        identificadorExterno: clean(data.imdbID), provedor: 'OMDB'
    }
}

// a capa do igdb vem como //images.igdb.com/.../t_thumb/xxx.jpg (precisa pedir cover.url na busca)
function igdbCover(data) {
    const url = data.cover?.url
    if (!url) return null
    return (url.startsWith('//') ? 'https:' + url : url).replace('t_thumb', 't_cover_big')
}

function normalizeIGDB(data) {
    return {
        titulo: clean(data.name), tipoMidia: 'JOGO', anoLancamento: yearFrom(data.first_release_date),
        sinopse: clean(data.summary),
        capaUrl: igdbCover(data),
        detalhes: {
        plataforma: (data.platforms || []).map(x => x.name).filter(Boolean).join(', ') || null,
        desenvolvedor: (data.involved_companies || []).map(x => x.company?.name).filter(Boolean).join(', ') || null
        },
        autores: (data.involved_companies || []).map(x => ({
        nome: x.company?.name, papel: x.developer ? 'DESENVOLVEDOR' : 'PARTICIPANTE'
        })).filter(x => x.nome),
        generos: names(data.genres), franquia: data.collection?.name || null,
        identificadorExterno: data.id == null ? null : String(data.id), provedor: 'IGDB'
    };
}

function normalizeGoogleBook(data) {
  const info = data.volumeInfo || {};
  const ids = info.industryIdentifiers || [];
  const isbn = ids.find(x => x.type === 'ISBN_13')?.identifier ||
               ids.find(x => x.type === 'ISBN_10')?.identifier || null;
  return {
    titulo: clean(info.title), tipoMidia: 'LIVRO', anoLancamento: yearFrom(info.publishedDate),
    sinopse: clean(info.description),
    capaUrl: clean(info.imageLinks?.thumbnail)?.replace('http://', 'https://') ?? null,
    detalhes: { isbn, numPaginas: Number(info.pageCount) || null, editora: clean(info.publisher) },
    autores: (info.authors || []).map(nome => ({ nome, papel: 'AUTOR' })),
    generos: info.categories || [], franquia: null,
    identificadorExterno: clean(data.id), provedor: 'GOOGLE_BOOKS'
  };
}

function normalizeMusicBrainz(data) {
  const releases = data.releases || [];
  const release = releases[0] || {};
  const artistCredits = data['artist-credit'] || [];
  return {
    titulo: clean(data.title), tipoMidia: 'MUSICA',
    anoLancamento: yearFrom(release.date),
    sinopse: null,
    capaUrl: null, // musicbrainz nao devolve capa direto
    detalhes: {
      duracaoSegundos: Number(data.length) ? Math.round(Number(data.length) / 1000) : null,
      album: clean(release.title), isrc: clean((data.isrcs || [])[0])
    },
    autores: artistCredits.map(x => ({ nome: x.name || x.artist?.name, papel: 'ARTISTA' })).filter(x => x.nome),
    generos: (data.tags || []).map(x => x.name).filter(Boolean),
    franquia: null,
    identificadorExterno: clean(data.id), provedor: 'MUSICBRAINZ'
  };
}

module.exports = {
    normalizeOMDb: normalizedOMDb, 
    normalizeIGDB, 
    normalizeGoogleBook, 
    normalizeMusicBrainz 
};