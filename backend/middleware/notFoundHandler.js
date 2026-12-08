// notFoundHandler: Catch-all 404 middleware for unknown API routes, returning structured JSON.
function notFoundHandler(req, res) {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
}

module.exports = notFoundHandler;
