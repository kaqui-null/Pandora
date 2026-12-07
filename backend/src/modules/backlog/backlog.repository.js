const {withConnection, query, oracledb} = require('../shared/db');

async function add(userId,idMidia,statusItem='QUERO_VER'){
    return withConnection(async c=>{
        const existing = await query(c,`SELECT idBacklog FROM pandora.Backlog WHERE idUsuario=:userId AND idMidia=:idMidia`,{userId,idMidia});
        if (existing[0]) {
            await c.execute(`UPDATE pandora.Backlog SET statusItem=:statusItem WHERE idBacklog=:id`,{statusItem,id:existing[0].IDBACKLOG});
            await c.commit();
            return existing[0].IDBACKLOG;
        }
        const r = await c.execute(`INSERT INTO pandora.Backlog(idUsuario,idMidia,statusItem) VALUES(:userId,:idMidia,:statusItem) RETURNING idBacklog INTO :id`,{userId,idMidia,statusItem,id:{dir:oracledb.BIND_OUT,type:oracledb.NUMBER}});
        await c.commit();
        return r.outBinds.id[0];
    });
}
async function list(userId,status){
    return withConnection(c => query(c,
        `SELECT b.idBacklog,b.idMidia,b.statusItem,b.dataAdicao,m.titulo,m.tipoMidia,m.anoLancamento,m.sinopse,f.duracaoMinutos,mu.duracaoSegundos,l.numPaginas FROM pandora.Backlog b 
        JOIN pandora.Midia m ON m.idMidia=b.idMidia 
        LEFT JOIN pandora.Filme f ON f.idMidia=m.idMidia 
        LEFT JOIN pandora.Musica mu ON mu.idMidia=m.idMidia 
        LEFT JOIN pandora.Livro l ON l.idMidia=m.idMidia 
        WHERE b.idUsuario=:userId ${status?'AND b.statusItem=:status':''} ORDER BY b.dataAdicao DESC`,{userId,...(status?{status}:{})}
    ));
}

async function update(userId,idBacklog,statusItem){
    return withConnection(async c => {const r=await c.execute(
        `UPDATE pandora.Backlog SET statusItem=:statusItem WHERE idBacklog=:idBacklog AND idUsuario=:userId`,{statusItem,idBacklog,userId},{autoCommit:true});
        return r.rowsAffected;
    });
}
async function remove(userId,idBacklog){
    return withConnection(async c => {const r=await c.execute(
        `DELETE FROM pandora.Backlog WHERE idBacklog=:idBacklog AND idUsuario=:userId`,{idBacklog,userId},{autoCommit:true});
        return r.rowsAffected;
    });
}
async function preference(userId){
    return withConnection(async c => {
        const rows=await query(c,`SELECT tempoDisponivelPadraoMinutos FROM pandora.PreferenciasUsuario WHERE idUsuario=:userId`,{userId});
        return rows[0]?.TEMPODISPONIVELPADRAOMINUTOS ?? 60;
    });
}
async function savePreference(userId,minutes){
    return withConnection(async c => {
        await c.execute(
            `MERGE INTO pandora.PreferenciasUsuario p 
            USING(SELECT :userId idUsuario FROM dual) s ON(p.idUsuario=s.idUsuario) 
            WHEN MATCHED THEN UPDATE SET tempoDisponivelPadraoMinutos=:minutes
            WHEN NOT MATCHED THEN INSERT(idUsuario,tempoDisponivelPadraoMinutos) 
            VALUES(:userId,:minutes)`,{userId,minutes});
        await c.commit();
    });
}
async function suggestions(userId,minutes){
    return withConnection(async c => {
        const rows=await query(c,`
        SELECT m.idMidia,m.titulo,m.tipoMidia,m.anoLancamento,
                f.duracaoMinutos,mu.duracaoSegundos,
                CASE WHEN f.duracaoMinutos IS NOT NULL THEN f.duracaoMinutos
                    WHEN mu.duracaoSegundos IS NOT NULL THEN CEIL(mu.duracaoSegundos/60)
                    ELSE NULL END tempoMinutos
        FROM pandora.Midia m
        LEFT JOIN pandora.Filme f ON f.idMidia=m.idMidia
        LEFT JOIN pandora.Musica mu ON mu.idMidia=m.idMidia
        WHERE NOT EXISTS(SELECT 1 FROM pandora.Backlog b WHERE b.idMidia=m.idMidia AND b.idUsuario=:userId)
            AND (f.duracaoMinutos <= :minutes OR mu.duracaoSegundos <= :seconds)
        ORDER BY CASE WHEN f.duracaoMinutos IS NOT NULL THEN f.duracaoMinutos ELSE CEIL(mu.duracaoSegundos/60) END
        FETCH FIRST 30 ROWS ONLY`,{userId,minutes,seconds:minutes*60});
        return rows;
    });
}

module.exports = {
    add,
    list,
    update,
    remove,
    preference,
    savePreference,
    suggestions
};
