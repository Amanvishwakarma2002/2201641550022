export default (err, req, res, _next) => {
  // agar logger available hai to error log karo
  req.logger?.error('unhandled_error', { message: err.message, stack: err.stack });

  // response send karo
  res.status(err.statusCode || 500).json({
    error: err.expose ? err.message : 'Internal Server Error'
  });
};
