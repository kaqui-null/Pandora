const repo = require('./social.repository')
const { positiveId } = require('../shared/db');

exports.follow = async (req, res, next) => {
    try {
        const target = positiveId(req.params.id);
        if (target===req.user.idUsuario) return res.status(400).json({message:'Não é possível seguir a si mesmo'});
        await repo.follow(req.user.idUsuario,target);
        res.status(201).json({following:true})
    } catch (e) {
        if(e.errorNum===1) return res.status(409).json({message:'Usuário já seguido'});
        next(e)
    }
};

exports.unfollow = async (req, res, next) => {
    try { 
        await repo.unfollow(req.user.idUsuario,positiveId(req.params.id));
        res.status(204).end()
    } catch (e) { next(e) }
};

exports.followers = async (req, res, next) => {
    try {
        res.json(await repo.followers(positiveId(req.params.id)))
    } catch (e) {next(e)}
};

exports.following = async (req, res, next) => {
    try {
        res.json(await repo.following(positiveId(req.params.id)))
    } catch (e) {next(e)}
};

exports.feed = async(req, res, next) => {
    try {
        res.json(await repo.feed(req.user.idUsuario))
    } catch (e) { next(e) }
};
