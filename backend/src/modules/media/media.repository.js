const { withConnection, query, oracledb } = require('../shared/db');

const SUBTYPE_INSERTS = {
  FILME: `INSERT INTO pandora.Filme (idMidia, duracaoMinutos, diretor)
          VALUES (:idMidia, :duracaoMinutos, :diretor)`,
  SERIE: `INSERT INTO pandora.Serie (idMidia, temporadas, episodios, statusSerie)
          VALUES (:idMidia, :temporadas, :episodios, :statusSerie)`,
  JOGO: `INSERT INTO pandora.Jogo (idMidia, plataforma, desenvolvedor)
         VALUES (:idMidia, :plataforma, :desenvolvedor)`,
  LIVRO: `INSERT INTO pandora.Livro (idMidia, isbn, numPaginas, editora)
          VALUES (:idMidia, :isbn, :numPaginas, :editora)`,
  MUSICA: `INSERT INTO pandora.Musica (idMidia, duracaoSegundos, album, isrc)
           VALUES (:idMidia, :duracaoSegundos, :album, :isrc)`
};

// o oracledb exige que o objeto de binds tenha exatamente os nomes que o sql usa,
// entao cada tipo tem seus campos com null por padrao
const DEFAULT_DETAILS = {
  FILME: { duracaoMinutos: null, diretor: null },
  SERIE: { temporadas: null, episodios: null, statusSerie: null },
  JOGO: { plataforma: null, desenvolvedor: null },
  LIVRO: { isbn: null, numPaginas: null, editora: null },
  MUSICA: { duracaoSegundos: null, album: null, isrc: null }
};

async function findExisting(connection, media) {
  // antes passava o objeto media inteiro como binds (com campos que o sql nao usa),
  // agora vai so o que a query precisa
  const rows = await query(connection, `
    SELECT idMidia FROM pandora.Midia
    WHERE tipoMidia = :tipoMidia
      AND LOWER(titulo) = LOWER(:titulo)
      AND ((anoLancamento = :anoLancamento) OR
           (anoLancamento IS NULL AND :anoLancamento IS NULL))
    FETCH FIRST 1 ROWS ONLY
  `, {
    tipoMidia: media.tipoMidia,
    titulo: media.titulo,
    anoLancamento: media.anoLancamento ?? null
  });
  return rows[0]?.IDMIDIA ?? null;
}

async function findOrCreateAuthor(connection, author) {
  const rows = await query(connection, `
    SELECT idAutor FROM pandora.ProducaoAutor
    WHERE LOWER(nome) = LOWER(:nome)
    FETCH FIRST 1 ROWS ONLY
  `, { nome: author.nome });
  if (rows[0]) return rows[0].IDAUTOR;

  const result = await connection.execute(`
    INSERT INTO pandora.ProducaoAutor (nome)
    VALUES (:nome)
    RETURNING idAutor INTO :idAutor
  `, {
    nome: author.nome,
    idAutor: { dir: oracledb.BIND_OUT, type: oracledb.NUMBER }
  });
  return result.outBinds.idAutor[0];
}

async function importMedia(media) {
  return withConnection(async connection => {
    let idMidia = await findExisting(connection, media);
    const isNew = !idMidia;
    try {
      if (isNew) {
        const sql = SUBTYPE_INSERTS[media.tipoMidia];
        if (!sql) throw new Error(`Tipo de mídia não suportado: ${media.tipoMidia}`);

        const result = await connection.execute(`
          INSERT INTO pandora.Midia (titulo, tipoMidia, anoLancamento, sinopse, capaUrl)
          VALUES (:titulo, :tipoMidia, :anoLancamento, :sinopse, :capaUrl)
          RETURNING idMidia INTO :idMidia
        `, {
          titulo: media.titulo, tipoMidia: media.tipoMidia,
          anoLancamento: media.anoLancamento ?? null, sinopse: media.sinopse ?? null,
          capaUrl: media.capaUrl ?? null,
          idMidia: { dir: oracledb.BIND_OUT, type: oracledb.NUMBER }
        });
        idMidia = result.outBinds.idMidia[0];

        // defaults primeiro, depois o que veio do normalizer por cima
        const binds = { idMidia, ...DEFAULT_DETAILS[media.tipoMidia], ...(media.detalhes || {}) };
        await connection.execute(sql, binds);
      } else if (media.capaUrl) {
        // midia ja existia: so preenche a capa se ainda estiver vazia
        await connection.execute(`
          UPDATE pandora.Midia SET capaUrl = :capaUrl
          WHERE idMidia = :idMidia AND capaUrl IS NULL
        `, { capaUrl: media.capaUrl, idMidia });
      }

      for (const author of media.autores || []) {
        if (!author.nome) continue;
        const idAutor = await findOrCreateAuthor(connection, author);
        await connection.execute(`
          MERGE INTO pandora.Participa p
          USING (SELECT :idMidia idMidia, :idAutor idAutor FROM dual) src
          ON (p.idMidia = src.idMidia AND p.idAutor = src.idAutor)
          WHEN NOT MATCHED THEN
            INSERT (idMidia, idAutor, papel)
            VALUES (src.idMidia, src.idAutor, :papel)
        `, { idMidia, idAutor, papel: author.papel || null });
      }

      if (media.franquia) {
        const universeRows = await query(connection, `
          SELECT idUniverso FROM pandora.Universo
          WHERE LOWER(nome) = LOWER(:nome)
          FETCH FIRST 1 ROWS ONLY
        `, { nome: media.franquia });
        let idUniverso = universeRows[0]?.IDUNIVERSO;
        if (!idUniverso) {
          const created = await connection.execute(`
            INSERT INTO pandora.Universo (nome)
            VALUES (:nome)
            RETURNING idUniverso INTO :idUniverso
          `, {
            nome: media.franquia,
            idUniverso: { dir: oracledb.BIND_OUT, type: oracledb.NUMBER }
          });
          idUniverso = created.outBinds.idUniverso[0];
        }
        // Universo é associado por ConexaoMidia; não existe tabela de associação direta.
        await connection.execute(`
          INSERT INTO pandora.ConexaoMidia
            (idUniverso, idMidiaOrigem, idMidiaDestino, tipoConexao)
          SELECT :idUniverso, :idMidia, :idMidia, 'PERTENCE_UNIVERSO'
          FROM dual
          WHERE NOT EXISTS (
            SELECT 1 FROM pandora.ConexaoMidia
            WHERE idUniverso = :idUniverso
              AND idMidiaOrigem = :idMidia
              AND idMidiaDestino = :idMidia
              AND tipoConexao = 'PERTENCE_UNIVERSO'
          )
        `, { idUniverso, idMidia });
      }

      await connection.commit();
      return { idMidia, existente: !isNew };
    } catch (error) {
      await connection.rollback();
      throw error;
    }
  });
}

// os aliases entre aspas fazem o oracle devolver as chaves em camelCase
// (sem aspas ele devolveria IDMIDIA, TITULO...), mais facil pro front consumir
async function listMedia(filters = {}) {
  return withConnection(async connection => {
    const where = [];
    const binds = {};
    if (filters.tipo) { where.push('m.tipoMidia = :tipo'); binds.tipo = String(filters.tipo).toUpperCase(); }
    if (filters.titulo) { where.push('LOWER(m.titulo) LIKE LOWER(:titulo)'); binds.titulo = `%${filters.titulo}%`; }
    if (filters.ano) { where.push('m.anoLancamento = :ano'); binds.ano = Number(filters.ano); }
    const sql = `
      SELECT m.idMidia AS "idMidia", m.titulo AS "titulo", m.tipoMidia AS "tipoMidia",
             m.anoLancamento AS "anoLancamento", m.sinopse AS "sinopse", m.capaUrl AS "capaUrl"
      FROM pandora.Midia m
      ${where.length ? 'WHERE ' + where.join(' AND ') : ''}
      ORDER BY m.titulo
      FETCH FIRST 100 ROWS ONLY
    `;
    return query(connection, sql, binds);
  });
}

async function getMedia(idMidia) {
  return withConnection(async connection => {
    const rows = await query(connection, `
      SELECT m.idMidia AS "idMidia", m.titulo AS "titulo", m.tipoMidia AS "tipoMidia",
             m.anoLancamento AS "anoLancamento", m.sinopse AS "sinopse", m.capaUrl AS "capaUrl",
             f.duracaoMinutos AS "duracaoMinutos", f.diretor AS "diretor",
             s.temporadas AS "temporadas", s.episodios AS "episodios", s.statusSerie AS "statusSerie",
             j.plataforma AS "plataforma", j.desenvolvedor AS "desenvolvedor",
             l.isbn AS "isbn", l.numPaginas AS "numPaginas", l.editora AS "editora",
             mu.duracaoSegundos AS "duracaoSegundos", mu.album AS "album", mu.isrc AS "isrc"
      FROM pandora.Midia m
      LEFT JOIN pandora.Filme f ON f.idMidia = m.idMidia
      LEFT JOIN pandora.Serie s ON s.idMidia = m.idMidia
      LEFT JOIN pandora.Jogo j ON j.idMidia = m.idMidia
      LEFT JOIN pandora.Livro l ON l.idMidia = m.idMidia
      LEFT JOIN pandora.Musica mu ON mu.idMidia = m.idMidia
      WHERE m.idMidia = :idMidia
    `, { idMidia });
    return rows[0] || null;
  });
}

async function addConnection(data) {
  return withConnection(async connection => {
    const result = await connection.execute(`
      INSERT INTO pandora.ConexaoMidia
        (idUniverso, idMidiaOrigem, idMidiaDestino, tipoConexao)
      VALUES (:idUniverso, :idMidiaOrigem, :idMidiaDestino, :tipoConexao)
      RETURNING idConexao INTO :idConexao
    `, {
      ...data,
      idUniverso: data.idUniverso || null,
      idConexao: { dir: oracledb.BIND_OUT, type: oracledb.NUMBER }
    });
    await connection.commit();
    return result.outBinds.idConexao[0];
  });
}

async function getConnections(idMidia) {
  return withConnection(connection => query(connection, `
    SELECT c.idConexao, c.tipoConexao, c.idUniverso,
           u.nome AS universo,
           c.idMidiaOrigem, origem.titulo AS tituloOrigem,
           c.idMidiaDestino, destino.titulo AS tituloDestino
    FROM pandora.ConexaoMidia c
    LEFT JOIN pandora.Universo u ON u.idUniverso = c.idUniverso
    JOIN pandora.Midia origem ON origem.idMidia = c.idMidiaOrigem
    JOIN pandora.Midia destino ON destino.idMidia = c.idMidiaDestino
    WHERE c.idMidiaOrigem = :idMidia OR c.idMidiaDestino = :idMidia
    ORDER BY c.idConexao DESC
  `, { idMidia }));
}

module.exports = { 
    importMedia, 
    listMedia, 
    getMedia, 
    addConnection, 
    getConnections 
};