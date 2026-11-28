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

  router.delete('/:id', (request, response) => {
    const { id } = request.params;
    if (!repository.remove(id)) {
      return response.status(404).json({ code: 'dataset_not_found', message: 'Dataset not found.' });
    }
    response.status(200).json({ id });
  });

  return router;
}
