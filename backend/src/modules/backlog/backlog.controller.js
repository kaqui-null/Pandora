const repo = require('./backlog.repository')
const { positiveId } =require('../shared/db');
const statuses=['QUERO_VER','EM_ANDAMENTO','CONCLUIDO','ABANDONADO'];

exports.add = async (req, res, next) => {
    try {
        const id = positiveId(req.body.idMidia,'idMidia'), status=req.body.statusItem||'QUERO_VER';
        if (!statuses.includes(status)) return res.status(400).json({message:'Status inválido'});
        res.status(201).json({idBacklog:await repo.add(req.user.idUsuario,id,status)})
    } catch (e) {next(e)}};

exports.list = async (req, res, next) => {
    try {
        if (req.query.status&&!statuses.includes(req.query.status)) return res.status(400).json({message:'Status inválido'});
        res.json(await repo.list(req.user.idUsuario,req.query.status))
    } catch (e) {next(e)}};

exports.update = async (req, res, next) => {
    try {
        const status=req.body.statusItem;
        if (!statuses.includes(status)) return res.status(400).json({message:'Status inválido'});
        const n = await repo.update(req.user.idUsuario,positiveId(req.params.id),status);
        if (!n) return res.status(404).json({message:'Item não encontrado'});
        res.json({updated:true})
    } catch (e) {next(e)}};

exports.remove = async (req, res, next) => {
    try { 
        const n = await repo.remove(req.user.idUsuario,positiveId(req.params.id));
        if (!n) return res.status(404).json({message:'Item não encontrado'});
        res.status(204).end()
    } catch (e) {next(e)}};

exports.preference = async (req, res, next) => {
    try { 
        if (req.method==='GET') return res.json({tempoDisponivelPadraoMinutos:await repo.preference(req.user.idUsuario)});
        const n = Number(req.body.tempoDisponivelPadraoMinutos);
        if (!Number.isInteger(n)||n<1||n>10080) return res.status(400).json({message:'Informe tempo entre 1 e 10080 minutos'});
        await repo.savePreference(req.user.idUsuario,n);
        res.json({tempoDisponivelPadraoMinutos:n})
    } catch (e) {next(e)}};

exports.suggestions = async (req, res, next) => {
    try {
        const n = req.query.minutos?Number(req.query.minutos):await repo.preference(req.user.idUsuario);
        if (!Number.isInteger(n)||n<1||n>10080) return res.status(400).json({message:'Tempo inválido'});
        res.json({tempoDisponivelMinutos:n,itens:await repo.suggestions(req.user.idUsuario,n)})
    } catch (e) {next(e)}};
