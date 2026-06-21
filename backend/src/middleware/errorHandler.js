export function errorHandler(err, _req, res, _next) {
  console.error("[API Error]", err.message)

  const status = err.status || err.statusCode || 500
  res.status(status).json({
    success: false,
    message: err.message || "Internal Server Error",
    ...(process.env.NODE_ENV === "development" && { stack: err.stack }),
  })
}

export class ApiError extends Error {
  constructor(status, message) {
    super(message)
    this.status = status
  }
}
