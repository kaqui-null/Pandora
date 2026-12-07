const repo = require('./moderation.repository')
const { positiveId } = require('../shared/db');
const allowed = ['EM_ANALISE','ACEITA','REJEITADA','RESOLVIDA'];

exports.create = async (req, res, next) => {
    try {
        const type = String(req.body.tipoAlvo||'').toUpperCase(),id=positiveId(req.body.idAlvo,'idAlvo'),reason=String(req.body.motivo||'').trim();
        if (!['MIDIA','AVALIACAO','COMENTARIO','USUARIO'].includes(type)) return res.status(400).json({message:'tipoAlvo deve ser MIDIA, AVALIACAO, COMENTARIO ou USUARIO'});
        if (!reason||reason.length>800) return res.status(400).json({message:'Motivo obrigatório (até 800 caracteres)'});
        const motivo = `ALVO=${type};ID=${id};MOTIVO=${reason}`;
        const idDenuncia = await repo.create(req.user.idUsuario,motivo);
        res.status(201).json({idDenuncia,statusDenuncia:'ABERTA'});
    } catch (e) {next(e)}
};

exports.list = async (req, res, next) => {
    try {res.json(await repo.list(req.query.status))} catch (e) {next(e)}
};

exports.resolve = async (req, res, next) => {
    try {
        const status = String(req.body.statusDenuncia||'').toUpperCase();
        if (!allowed.includes(status)) return res.status(400).json({message:`Status permitido: ${allowed.join(', ')}`});
        const n = await repo.resolve(positiveId(req.params.id),req.user.idUsuario,status);
        if (!n) return res.status(404).json({message:'Denúncia não encontrada'});
        res.json({updated:true,statusDenuncia:status})
    } catch (e) {next(e)}
};
