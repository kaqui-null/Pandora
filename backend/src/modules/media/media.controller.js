const service = require("./media.service")
const repo = require("./media.repository")
const { positiveId } = require("../shared/db")


exports.search = async (req, res, next) => {
    try {
        const { tipo, query, genero, autor, franquia } = req.query
        res.json(await service.searchExternal({ 
            tipo: String(tipo || '').toUpperCase(),
            query,
            genero,
            autor,
            franquia
        }))
    } catch (e) { next(e); }
}

exports.import = async (req, res, next) => {
    try { res.status(201).json(await service.importExternal(req.body) )}
    catch (e) { next(e); }
}

exports.list = async (req, res, next) => {
    try {
        res.json(await repo.listMedia({
            ...req.query,
            tipo: req.query.tipo || req.query.tipoMedia,
            titulo: req.query.titulo || req.query.q
        }))
    } catch (e) { next(e); }
}

exports.get = async (req, res, next) => {
    try {
        const item = await repo.getMedia(positiveId(req.params.id))
        if (!item) return res.status(404).json({ message: "Mídia não encontrada" })
            res.json(item)
    } catch (e) { next(e); }
}

exports.connections = async (req, res, next) => {
    try { res.json(await repo.getConnections(positiveId(req.params.id))); } catch (e) { next(e); }
}

exports.createConnection = async (req, res, next) => {
    try {
        const idMidiaOrigem = positiveId(req.body.idMidiaOrigem, 'idMidiaOrigem');
        const idMidiaDestino = positiveId(req.body.idMidiaDestino, 'idMidiaDestino');

        if (idMidiaOrigem === idMidiaDestino) return res.status(400).json({ message: "Uma mídia não deve conectar a si mesma" })
        
        const idConexao = await repo.addConnection({
            idMidiaOrigem, idMidiaDestino,
            idUniverso: req.body.idUniverso ? positiveId(req.body.idUniverso, 'idUniverso') : null,
            tipoConexao: String(req.body.tipoConexao || 'RELACIONADA').slice(0,80)
        })
        res.status(201).json({ idConexao })
    } catch (e) { next(e) }
}





