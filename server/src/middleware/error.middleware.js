export function notFoundHandler(req, res) {
  res.status(404).json({
    success: false,
    message: `Route ${req.method} ${req.originalUrl} not found`,
  });
}

export function errorHandler(error, req, res, next) {
  const statusCode = error.statusCode || error.status || 500;

  if (statusCode >= 500) {
    console.error(error);
  }
  
  res.status(statusCode).json({
    success: false,
    message: statusCode >= 500
      ? "Internal Server Error"
      : error.message || "Request failed",
  });
}