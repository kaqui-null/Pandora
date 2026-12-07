const repo = require('./reviews.repository');
const { positiveId } = require('../shared/db');

exports.create = async (req,res,next) => {
  try {
    const mediaId = positiveId(req.body.idMidia, 'idMidia');
    const nota = Number(req.body.nota);
    if (!Number.isFinite(nota) || nota < 0 || nota > 10) return res.status(400).json({message:'A nota deve estar entre 0 e 10'});
    const comentario = req.body.comentario == null ? null : String(req.body.comentario).trim();
    if (comentario && comentario.length > 1000) return res.status(400).json({message:'Comentário excede 1000 caracteres'});
    const idAvaliacao = await repo.upsert(req.user.idUsuario, mediaId, nota, comentario);
    res.status(201).json({idAvaliacao});
  } catch(e){next(e);}
};

exports.list = async (req,res,next) => {
    try {
        res.json(await repo.list(positiveId(req.params.id,'idMidia')))
    } catch (e) { next(e) }};

exports.remove = async (req,res,next) => { 
    try {
        const n = await repo.remove(req.user.idUsuario,positiveId(req.params.id, 'idAvaliacao')); 
        if(!n) return res.status(404).json({message:'Avaliação não encontrada'});
        res.status(204).end()
    } catch (e) { next(e) }};
