const jwt = require('jsonwebtoken');
function authMiddleware(req, res, next) {
  try {
    const header = req.headers.authorization;
    if (!header || !header.startsWith('Bearer ')) return res.status(401).json({ message: 'Token não fornecido' });
    const decoded = jwt.verify(header.slice(7), process.env.JWT_SECRET || 'pandora-dev-secret');
    const idUsuario = decoded.idUsuario ?? decoded.id;
    if (!idUsuario) return res.status(401).json({ message: 'Token sem identificador de usuário' });
    req.user = { idUsuario: Number(idUsuario), tipoPerfil: decoded.tipoPerfil || 'PADRAO' };
    next();
  } catch (error) {
    return res.status(401).json({ message: 'Token inválido ou expirado' });
  }
}
module.exports = authMiddleware;