const service=require('./recommendations.service');

exports.get = async(req, res, next) => { 
    try {
        res.json(await service.getAll(req.user.idUsuario))
    } catch (e) { next(e) }};
