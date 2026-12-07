module.exports = function errorMiddleware(error, req, res, next) {
  console.error(error);
  const status = error.status || (error.errorNum === 1 ? 409 : 500);
  res.status(status).json({
    message: status === 500 ? 'Erro interno do servidor' : error.message,
    ...(process.env.NODE_ENV === 'development' ? { detail: error.message } : {})
  });
};
