import { Router } from 'express';

export function createDatasetRouter(repository) {
  const router = Router();

  router.get('/', (_request, response) => {
    response.json(repository.list());
  });

  return router;
}
