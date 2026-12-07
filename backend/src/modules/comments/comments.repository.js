const { withConnection, query, oracledb } = require('../shared/db');

async function create(userId, idMidia, conteudo, idComentarioPai){
    return withConnection( async c => {
        const r = await c.execute(`
            INSERT INTO pandora.Comentario(idUsuario,idMidia,idComentarioPai,conteudo) 
            VALUES(:userId,:idMidia,:parent,:conteudo) 
            RETURNING idComentario INTO :id`, {
                userId,
                idMidia,
                parent:idComentarioPai||null,
                conteudo,
                id:{
                    dir:oracledb.BIND_OUT,
                    type:oracledb.NUMBER
                }
            });
        await c.commit();
        return r.outBinds.id[0];
    });
}
async function list(idMidia){
    return withConnection( c => query(c,`
        SELECT cm.idComentario,cm.idUsuario,u.nomeUsuario,u.nomeExibicao,cm.idMidia,cm.idComentarioPai,cm.conteudo,cm.dataCriacao,
        (SELECT COUNT(*) 
        FROM pandora.CurtidaComentario cc 
        WHERE cc.idComentario=cm.idComentario) AS curtidas 
        FROM pandora.Comentario cm 
        JOIN pandora.Usuario u ON u.idUsuario=cm.idUsuario 
        WHERE cm.idMidia=:idMidia ORDER BY cm.dataCriacao`,{idMidia}));
}

async function like(userId,idComentario){
    return withConnection(async c => {
        await c.execute(`
            MERGE INTO pandora.CurtidaComentario t USING (SELECT :userId idUsuario,:idComentario idComentario FROM dual) s ON(t.idUsuario=s.idUsuario AND t.idComentario=s.idComentario) 
            WHEN NOT MATCHED THEN INSERT(idUsuario,idComentario) VALUES(s.idUsuario,s.idComentario)`,{userId,idComentario});
        await c.commit();      const r=await c.execute(`DELETE FROM pandora.Comentario WHERE idComentario=:id AND idUsuario=:userId`,{id:idComentario,userId},{autoCommit:true});
        return r.rowsAffected;
    });
}

async function unlike(userId,idComentario){
    return withConnection(async c => {
        const r=await c.execute(`
            DELETE FROM pandora.CurtidaComentario 
            WHERE idUsuario=:userId AND idComentario=:idComentario`,{userId,idComentario},{autoCommit:true});
            return r.rowsAffected;});
}

async function remove(userId,idComentario){
    return withConnection(async c => {
        const r = await c.execute(`
            DELETE FROM pandora.Comentario 
            WHERE idComentario=:id AND idUsuario=:userId`,{id:idComentario,userId},{autoCommit:true});
        return r.rowsAffected;
    });
}

module.exports={
    create,
    list,
    like,
    unlike,
    remove
};
