const {withConnection, query} = require('../shared/db');

async function follow(from,to){
    return withConnection(async c=>{await c.execute(`INSERT INTO pandora.Seguidor(idSeguidor,idSeguido) VALUES(:from,:to)`,{from,to},{autoCommit:true});});
}

async function unfollow(from,to){
    return withConnection(async c => {
        const r=await c.execute(`DELETE FROM pandora.Seguidor WHERE idSeguidor=:from AND idSeguido=:to`,{from,to},{autoCommit:true});
        return r.rowsAffected;
    });
}

async function followers(id) {
    return withConnection(c => query(c,
        `SELECT u.idUsuario,u.nomeUsuario,u.nomeExibicao,u.fotoPerfil,s.dataInicio 
        FROM pandora.Seguidor s 
        JOIN pandora.Usuario u ON u.idUsuario=s.idSeguidor 
        WHERE s.idSeguido=:id ORDER BY s.dataInicio DESC`,{id})
    );
}

async function following(id) { 
    return withConnection(c=>query(c,
        `SELECT u.idUsuario,u.nomeUsuario,u.nomeExibicao,u.fotoPerfil,s.dataInicio 
        FROM pandora.Seguidor s 
        JOIN pandora.Usuario u ON u.idUsuario=s.idSeguido 
        WHERE s.idSeguidor=:id ORDER BY s.dataInicio DESC`,{id})
    );
}

async function feed(id){
    return withConnection(c=>query(c,`
        SELECT * FROM (
        SELECT 'AVALIACAO' tipo,a.idAvaliacao idReferencia,a.idUsuario,u.nomeUsuario,u.nomeExibicao,a.idMidia,m.titulo,a.nota,a.comentario descricao,a.dataCriacao dataAtividade
        FROM pandora.Avaliacao a JOIN pandora.Seguidor s ON s.idSeguido=a.idUsuario JOIN pandora.Usuario u ON u.idUsuario=a.idUsuario JOIN pandora.Midia m ON m.idMidia=a.idMidia
        WHERE s.idSeguidor=:id
        UNION ALL
        SELECT 'COMENTARIO',cm.idComentario,cm.idUsuario,u.nomeUsuario,u.nomeExibicao,cm.idMidia,m.titulo,NULL,cm.conteudo,cm.dataCriacao
        FROM pandora.Comentario cm JOIN pandora.Seguidor s ON s.idSeguido=cm.idUsuario JOIN pandora.Usuario u ON u.idUsuario=cm.idUsuario JOIN pandora.Midia m ON m.idMidia=cm.idMidia
        WHERE s.idSeguidor=:id
        UNION ALL
        SELECT 'BACKLOG',b.idBacklog,b.idUsuario,u.nomeUsuario,u.nomeExibicao,b.idMidia,m.titulo,NULL,b.statusItem,b.dataAdicao
        FROM pandora.Backlog b JOIN pandora.Seguidor s ON s.idSeguido=b.idUsuario JOIN pandora.Usuario u ON u.idUsuario=b.idUsuario JOIN pandora.Midia m ON m.idMidia=b.idMidia
        WHERE s.idSeguidor=:id
        ) ORDER BY dataAtividade DESC FETCH FIRST 100 ROWS ONLY
        `,{id})
    );
}

module.exports = {
    follow,
    unfollow,
    followers,
    following,
    feed
};
