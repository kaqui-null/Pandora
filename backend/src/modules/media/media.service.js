const repo = require('./media.repository');
const normalizers = require('./media.normalizer');
const igdb = require('../../../services/IGDBService');
const omdb = require('../../../services/OMDBService');
const books = require('../../../services/GoogleBooksService');
const music = require('../../../services/MusicBrainzService');

async function searchExternal({ tipo, query, genero, autor, franquia }) {
  if (!query?.trim()) {
    const error = new Error('Informe o parâmetro query');
    error.status = 400; throw error;
  }
  let raw = [], normalize;
  switch (tipo) {
    case 'JOGO':
      raw = await igdb.searchGames(query.trim()); normalize = normalizers.normalizeIGDB; break;
    case 'FILME':
    case 'SERIE':
      raw = await omdb.searchMedia(query.trim());
      raw = raw.Search || [];
      normalize = normalizers.normalizeOMDb;
      break;
    case 'LIVRO':
      raw = (await books.searchBooks(query.trim())).items || [];
      normalize = normalizers.normalizeGoogleBook; break;
    case 'MUSICA':
      raw = (await music.searchRecordings(query.trim())).recordings || [];
      normalize = normalizers.normalizeMusicBrainz; break;
    default:
      throw Object.assign(new Error('Tipo deve ser FILME, SERIE, JOGO, LIVRO ou MUSICA'), { status: 400 });
  }
  let items = raw.map(normalize).filter(x => x.titulo && (!tipo || x.tipoMidia === tipo));
  if (genero) items = items.filter(x => (x.generos || []).some(g => g.toLowerCase().includes(genero.toLowerCase())));
  if (autor) items = items.filter(x => (x.autores || []).some(a => a.nome.toLowerCase().includes(autor.toLowerCase())));
  if (franquia) items = items.filter(x => (x.franquia || '').toLowerCase().includes(franquia.toLowerCase()));
  return items;
}

async function importExternal(payload) {
  const { tipo, idExterno, query } = payload;
  let raw, normalized;
  if (tipo === 'JOGO') {
    raw = await igdb.getGameDetailsById(idExterno); normalized = normalizers.normalizeIGDB(raw);
  } else if (tipo === 'FILME' || tipo === 'SERIE') {
    raw = idExterno ? await omdb.getOMDBMediaById(idExterno) : await omdb.getOMDBMediaByTitle(query);
    normalized = normalizers.normalizeOMDb(raw);
  } else if (tipo === 'LIVRO') {
    raw = await books.searchBookById(idExterno); normalized = normalizers.normalizeGoogleBook(raw);
  } else if (tipo === 'MUSICA') {
    raw = await music.getRecordingById(idExterno); normalized = normalizers.normalizeMusicBrainz(raw);
  } else {
    throw Object.assign(new Error('Tipo de mídia inválido'), { status: 400 });
  }
  if (!normalized?.titulo || normalized.tipoMidia !== tipo) {
    throw Object.assign(new Error('A API não retornou uma mídia compatível'), { status: 422 });
  }
  return { normalized, ...(await repo.importMedia(normalized)) };
}

module.exports = { 
    searchExternal, 
    importExternal 
};
