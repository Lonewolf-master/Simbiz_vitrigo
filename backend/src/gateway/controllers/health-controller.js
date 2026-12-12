export function createHealthController({ catalogueModel, mediaConfigured }) {
  return async function health(req, res) {
    try {
      await catalogueModel.health();
      return res.json({
        status: 'ok',
        service: 'simbiz-api-gateway',
        mode: 'postgresql',
        media: mediaConfigured ? 'cloudinary' : 'not-configured',
      });
    } catch {
      return res.status(503).json({
        error: {
          code: 'DATABASE_UNAVAILABLE',
          message: 'The catalogue database is not available.',
          request_id: req.requestId,
        },
      });
    }
  };
}
