function notFoundHandler(req, res) {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
}

// Centralized error handler — never leaks stack traces or SQLite internals to clients
function errorHandler(err, req, res, next) {
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({
      success: false,
      message: 'Malformed JSON in request body.',
    });
  }

  const statusCode = err.statusCode || 500;
  const isOperational = Boolean(err.isOperational);

  if (!isOperational && process.env.NODE_ENV !== 'production') {
    console.error('Unhandled backend error:', err.message);
  }

  return res.status(statusCode).json({
    success: false,
    message: isOperational ? err.message : 'An unexpected server error occurred.',
  });
}

module.exports = { notFoundHandler, errorHandler };
