import express from 'express';
import { createDatasetRepository } from './datasets/dataset.repository.js';
import { createDatasetRouter } from './datasets/dataset.routes.js';

import { createDatasetCurator } from './datasets/dataset.curator.js';

export function createApp({ repository = createDatasetRepository(), curate = createDatasetCurator() } = {}) {
  const app = express();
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
