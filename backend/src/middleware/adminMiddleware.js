module.exports = function adminMiddleware(req,res,next) {
  const role = String(req.user?.tipoPerfil || '').toUpperCase();
  if (!['ADMIN','ADMINISTRADOR','MODERADOR'].includes(role)) {
    return res.status(403).json({ message: 'Acesso restrito à moderação' });
  }
  next();
};
