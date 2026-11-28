import { Router, json } from 'express';

import { validateDataset } from './dataset.validation.js';
import { registerDataset } from './dataset.service.js';

export function createDatasetRouter(repository, curate) {
  const router = Router();

  router.get('/', (request, response) => {
    const datasets = repository.list();
    console.info(JSON.stringify({ event: 'datasets_listed', requestId: request.get('X-Request-ID'), count: datasets.length }));
    response.json(datasets);
  });

  router.post('/', json(), async (request, response) => {
    const { metadata, error } = validateDataset(request.body);
    if (error) return response.status(400).json(error);
    const result = await registerDataset(metadata, repository, curate, request.get('X-Request-ID'));
    response.status(201).json(result);
  });

  router.delete('/:id', (request, response) => {
    const { id } = request.params;
    const removed = repository.remove(id);
    console.info(JSON.stringify({ event: 'dataset_delete', requestId: request.get('X-Request-ID'), removed }));
    if (!removed) {
      return response.status(404).json({ code: 'dataset_not_found', message: 'Dataset not found.' });
    }
    response.status(200).json({ id });
  });

  return router;
}
