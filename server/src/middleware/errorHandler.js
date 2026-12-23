export function notFoundHandler(req, res, next) {
  const error = new Error(`Route not found: ${req.method} ${req.originalUrl}`);
  error.status = 404;
  next(error);
}

export function errorHandler(error, req, res, _next) {
  let status = error.status || 500;
  let message = error.message || "Internal server error";

  if (error.name === "ValidationError") {
    status = 400;
    message = Object.values(error.errors)
      .map((item) => item.message)
      .join(", ");
  } else if (error.name === "CastError") {
    status = 400;
    message = "Invalid bill ID";
  } else if (error.code === 11000) {
    status = 409;
    message = "A record with that value already exists";
  } else if (error.type === "entity.parse.failed") {
    status = 400;
    message = "Malformed JSON request body";
  }

  if (status >= 500) {
    console.error(error);
    message = "Internal server error";
  }

  res.status(status).json({ error: message });
}
