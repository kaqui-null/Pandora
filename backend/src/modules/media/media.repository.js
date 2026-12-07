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

async function findExisting(connection, media) {
  const rows = await query(connection, `
    SELECT idMidia FROM pandora.Midia
    WHERE tipoMidia = :tipoMidia
      AND LOWER(titulo) = LOWER(:titulo)
      AND ((anoLancamento = :anoLancamento) OR
           (anoLancamento IS NULL AND :anoLancamento IS NULL))
    FETCH FIRST 1 ROWS ONLY
  `, media);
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
        const result = await connection.execute(`
          INSERT INTO pandora.Midia (titulo, tipoMidia, anoLancamento, sinopse)
          VALUES (:titulo, :tipoMidia, :anoLancamento, :sinopse)
          RETURNING idMidia INTO :idMidia
        `, {
          titulo: media.titulo, tipoMidia: media.tipoMidia,
          anoLancamento: media.anoLancamento, sinopse: media.sinopse,
          idMidia: { dir: oracledb.BIND_OUT, type: oracledb.NUMBER }
        });
        idMidia = result.outBinds.idMidia[0];

        const d = media.detalhes || {};
        const binds = { idMidia, ...d };
        const sql = SUBTYPE_INSERTS[media.tipoMidia];
        if (!sql) throw new Error(`Tipo de mídia não suportado: ${media.tipoMidia}`);
        await connection.execute(sql, binds);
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

async function listMedia(filters = {}) {
  return withConnection(async connection => {
    const where = [];
    const binds = {};
    if (filters.tipo) { where.push('m.tipoMidia = :tipo'); binds.tipo = filters.tipo; }
    if (filters.titulo) { where.push('LOWER(m.titulo) LIKE LOWER(:titulo)'); binds.titulo = `%${filters.titulo}%`; }
    if (filters.ano) { where.push('m.anoLancamento = :ano'); binds.ano = Number(filters.ano); }
    const sql = `
      SELECT m.idMidia, m.titulo, m.tipoMidia, m.anoLancamento, m.sinopse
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
      SELECT m.idMidia, m.titulo, m.tipoMidia, m.anoLancamento, m.sinopse,
             f.duracaoMinutos, f.diretor,
             s.temporadas, s.episodios, s.statusSerie,
             j.plataforma, j.desenvolvedor,
             l.isbn, l.numPaginas, l.editora,
             mu.duracaoSegundos, mu.album, mu.isrc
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
