import { Router, json } from 'express';

import { validateDataset } from './dataset.validation.js';
import { registerDataset } from './dataset.service.js';

export function createDatasetRouter(repository, curate) {
  const router = Router();

  router.get('/', (_request, response) => {
    response.json(repository.list());
  });

  router.post('/', json(), async (request, response) => {
    const { metadata, error } = validateDataset(request.body);
    if (error) return response.status(400).json(error);
    const result = await registerDataset(metadata, repository, curate);
    response.status(201).json(result);
  });

  return router;
}
