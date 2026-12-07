const repo = require('./comments.repository')
const { positiveId } = require('../shared/db');

exports.create = async (req, res, next) => {
    try {
        const idMidia = positiveId(req.body.idMidia,'idMidia'), text=String(req.body.conteudo||'').trim();

        if ( !text || text.length > 2000 ) return res.status(400).json({ message:'Conteúdo obrigatório, máximo 2000 caracteres' });

        const parent = req.body.idComentarioPai ? positiveId(req.body.idComentarioPai,'idComentarioPai') : null;
        const idComentario = await repo.create(req.user.idUsuario,idMidia,text,parent);

        res.status(201).json({ idComentario });
} catch (e) { next(e) }};

exports.list = async (req, res, next) => {
    try { res.json(await repo.list(positiveId(req.params.id,'idMidia'))) } catch (e) { next(e) }
};

exports.like = async (req, res, next) => {
    try { 
        await repo.like(req.user.idUsuario,positiveId(req.params.id,'idComentario'));
        res.status(204).end()
    } catch (e) { next(e) }
};

exports.unlike = async (req, res, next) => {
    try { 
        await repo.unlike(req.user.idUsuario,positiveId(req.params.id,'idComentario'));
        res.status(204).end()
    } catch (e) { next(e) }
};

exports.remove = async (req, res, next) => {
    try { 
        const n=await repo.remove(req.user.idUsuario,positiveId(req.params.id,'idComentario'));
        if (!n) return res.status(404).json({message:'Comentário não encontrado ou não pertence ao usuário'});
        res.status(204).end()
    } catch (e) { next(e) }
};
