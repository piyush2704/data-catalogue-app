import express from 'express';
import { createDatasetRepository } from './datasets/dataset.repository.js';
import { createDatasetRouter } from './datasets/dataset.routes.js';

export function createApp({ repository = createDatasetRepository() } = {}) {
  const app = express();
  app.use('/datasets', createDatasetRouter(repository));
  return app;
}
