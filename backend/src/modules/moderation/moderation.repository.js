const {withConnection, query, oracledb} = require('../shared/db');

async function create(idDenunciante,motivo) {
    return withConnection(async c => {
        const r = await c.execute(`INSERT INTO pandora.Denuncia(idDenunciante,motivo) VALUES(:idDenunciante,:motivo) RETURNING idDenuncia INTO :id`,{idDenunciante,motivo,id:{dir:oracledb.BIND_OUT,type:oracledb.NUMBER}});
        await c.commit();
        return r.outBinds.id[0]
    })
}

async function list(status) { 
    return withConnection(c => query(c,
        `SELECT d.idDenuncia,d.idDenunciante,u.nomeUsuario denunciante,d.idModerador,d.motivo,d.statusDenuncia,d.dataCriacao 
        FROM pandora.Denuncia d JOIN pandora.Usuario u ON u.idUsuario=d.idDenunciante ${status?'WHERE d.statusDenuncia=:status':''} ORDER BY d.dataCriacao DESC`,status?{status}:{})
    )
}
 
async function resolve(id,idModerador,status) {
    return withConnection(async c => {
        const r = await c.execute(`UPDATE pandora.Denuncia SET idModerador=:idModerador,statusDenuncia=:status WHERE idDenuncia=:id`,{idModerador,status,id},{autoCommit:true});
        return r.rowsAffected
    })
}

module.exports = {
    create,
    list,
    resolve
};
