export function notFound(req, res) {
  res.status(404).json({ error: 'Not found' });
}

// Details go to the server console only. The client never sees SQL errors or stack traces.
export function errorHandler(err, req, res, next) {
  if (res.headersSent) return next(err);

  const status = err.status >= 400 && err.status < 500 ? err.status : 500;
  if (status === 500) console.error(err);
  res.status(status).json({ error: status === 500 ? 'Something went wrong' : 'Invalid request' });
}
