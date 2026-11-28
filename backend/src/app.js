import { randomUUID } from 'node:crypto';
import express from 'express';
import { createDatasetRepository } from './datasets/dataset.repository.js';
import { createDatasetRouter } from './datasets/dataset.routes.js';

import { createDatasetCurator } from './datasets/dataset.curator.js';

export function createApp({ repository = createDatasetRepository(), curate = createDatasetCurator() } = {}) {
  const app = express();
  app.use((request, response, next) => {
    const suppliedId = request.get('X-Request-ID');
    const requestId = suppliedId && /^[A-Za-z0-9._-]{1,128}$/.test(suppliedId) ? suppliedId : randomUUID();
    request.headers['x-request-id'] = requestId;
    response.set('X-Request-ID', requestId);
    const started = performance.now();
    response.once('finish', () => {
      // Use Express route templates so IDs and query strings stay out of logs.
      const path = request.route?.path;
      const route = path ? '/datasets' + (path === '/' ? '' : path) : 'unmatched';
      const entry = JSON.stringify({
        event: 'http_request', requestId, method: request.method, route,
        status: response.statusCode, durationMs: Math.round(performance.now() - started),
      });
      if (response.statusCode >= 500) console.error(entry);
      else console.info(entry);
    });
    next();
  });
  app.use('/datasets', createDatasetRouter(repository, curate));
  app.use((error, _request, response, next) => {
    if (response.headersSent) return next(error);
    if (error.type === 'entity.parse.failed') {
      return response.status(400).json({ code: 'validation_error', message: 'Send a valid JSON object.' });
    }
    if (error.status >= 400 && error.status < 500) {
      return response.status(error.status).json({ code: 'invalid_request', message: 'Unable to read the request body.' });
    }
    response.status(500).json({ code: 'internal_error', message: 'Unable to complete the request.' });
  });
  return app;
}
