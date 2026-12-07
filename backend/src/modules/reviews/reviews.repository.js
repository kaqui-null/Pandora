const { withConnection, query, oracledb } = require('../shared/db');

async function upsert(userId, mediaId, nota, comentario) {
  return withConnection(async c => {
    const existing = await query(c, `
        SELECT idAvaliacao FROM pandora.Avaliacao 
        WHERE idUsuario=:userId AND idMidia=:mediaId`,
        { userId, mediaId });
    if (existing[0]) {
        await c.execute(`
            UPDATE pandora.Avaliacao SET nota=:nota, comentario=:comentario, dataCriacao=CURRENT_TIMESTAMP 
            WHERE idUsuario=:userId AND idMidia=:mediaId`, 
        { userId, mediaId, nota, comentario });
        await c.commit();
        return existing[0].IDAVALIACAO;
    }
    const r = await c.execute(`
        INSERT INTO pandora.Avaliacao (idUsuario,idMidia,nota,comentario) VALUES (:userId,:mediaId,:nota,:comentario) 
        RETURNING idAvaliacao INTO :id`, {
        userId, mediaId, nota, comentario,
        id: { dir: oracledb.BIND_OUT, type: oracledb.NUMBER }
    });
    await c.commit(); return r.outBinds.id[0];
  });
}

async function list(mediaId) {
  return withConnection(c => query(c, `
    SELECT a.idAvaliacao,a.idUsuario,u.nomeUsuario,u.nomeExibicao,a.idMidia,a.nota,a.comentario,a.dataCriacao FROM pandora.Avaliacao a 
    JOIN pandora.Usuario u ON u.idUsuario=a.idUsuario 
    WHERE a.idMidia=:mediaId ORDER BY a.dataCriacao DESC`,
    { mediaId }));
}

async function remove(userId, id) {
  return withConnection(async c => {
    const r = await c.execute(`
        DELETE FROM pandora.Avaliacao 
        WHERE idAvaliacao=:id AND idUsuario=:userId`, 
        { id, userId }, 
        { autoCommit: true });
    return r.rowsAffected;
  });
}
module.exports = { 
    upsert, 
    list, 
    remove 
};
