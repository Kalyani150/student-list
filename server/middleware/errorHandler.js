// Converts Mongoose / Mongo errors into consistent JSON responses:
// { message: string, errors?: { [field]: string } }
export function notFound(req, res) {
  res.status(404).json({ message: `Route not found: ${req.method} ${req.originalUrl}` });
}

// eslint-disable-next-line no-unused-vars
export function errorHandler(err, req, res, next) {
  if (err.name === 'ValidationError') {
    const errors = Object.fromEntries(
      Object.entries(err.errors).map(([field, e]) => [
        field,
        e.name === 'CastError'
          ? `${field[0].toUpperCase()}${field.slice(1)} must be ${e.kind === 'Number' ? 'a number' : 'valid'}`
          : e.message,
      ])
    );
    return res.status(400).json({ message: 'Validation failed', errors });
  }

  if (err.code === 11000) {
    const field = Object.keys(err.keyValue ?? {})[0] ?? 'field';
    return res.status(409).json({
      message: `A student with this ${field} already exists`,
      errors: { [field]: `This ${field} is already in use` },
    });
  }

  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ message: 'Malformed JSON body' });
  }

  console.error(err);
  res.status(500).json({ message: 'Internal server error' });
}
