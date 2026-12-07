const {withConnection,query} = require('../shared/db');


async function byAuthor(userId){
    return withConnection(c => query(c,`
    SELECT DISTINCT m.idMidia,m.titulo,m.tipoMidia,m.anoLancamento,pa.nome autor,p.papel
    FROM pandora.Avaliacao a
    JOIN pandora.Participa p ON p.idMidia=a.idMidia
    JOIN pandora.ProducaoAutor pa ON pa.idAutor=p.idAutor
    JOIN pandora.Participa p2 ON p2.idAutor=pa.idAutor
    JOIN pandora.Midia m ON m.idMidia=p2.idMidia
    WHERE a.idUsuario=:userId AND a.nota >= 7
        AND m.idMidia NOT IN (SELECT idMidia FROM pandora.Avaliacao WHERE idUsuario=:userId)
    FETCH FIRST 50 ROWS ONLY`,{userId}));
}
async function byUniverse(userId){
    return withConnection(c=>query(c,`
        SELECT DISTINCT m.idMidia,m.titulo,m.tipoMidia,m.anoLancamento,u.nome universo
        FROM pandora.Avaliacao a
        JOIN pandora.ConexaoMidia c ON c.idMidiaOrigem=a.idMidia OR c.idMidiaDestino=a.idMidia
        JOIN pandora.Universo u ON u.idUniverso=c.idUniverso
        JOIN pandora.ConexaoMidia c2 ON c2.idUniverso=u.idUniverso
        JOIN pandora.Midia m ON m.idMidia=CASE WHEN c2.idMidiaOrigem=a.idMidia THEN c2.idMidiaDestino ELSE c2.idMidiaOrigem END
        WHERE a.idUsuario=:userId AND a.nota>=7 AND c2.idUniverso IS NOT NULL
            AND m.idMidia<>a.idMidia
            AND NOT EXISTS(SELECT 1 FROM pandora.Avaliacao x WHERE x.idUsuario=:userId AND x.idMidia=m.idMidia)
        FETCH FIRST 50 ROWS ONLY`,{userId}));
}

async function averageRated(userId){
    return withConnection(c=>query(c,`
        SELECT m.idMidia,m.titulo,m.tipoMidia,m.anoLancamento,ROUND(AVG(a.nota),1) mediaAvaliacoes,COUNT(*) quantidadeAvaliacoes
        FROM pandora.Midia m JOIN pandora.Avaliacao a ON a.idMidia=m.idMidia
        WHERE m.idMidia NOT IN (SELECT idMidia FROM pandora.Avaliacao WHERE idUsuario=:userId)
        GROUP BY m.idMidia,m.titulo,m.tipoMidia,m.anoLancamento
        HAVING COUNT(*)>=2
        ORDER BY AVG(a.nota) DESC,COUNT(*) DESC FETCH FIRST 30 ROWS ONLY`,{userId}));
}

async function getAll(userId){
    const [autores,universos,populares] = await Promise.all([byAuthor(userId),byUniverse(userId),averageRated(userId)]);
    return {porAutores:autores,porUniversos:universos,bemAvaliadas:populares,observacao:'Gêneros não são persistidos no esquema atual; filtros de gênero dependem dos metadados retornados pelas APIs externas.'};
}

module.exports = {
    getAll
};
