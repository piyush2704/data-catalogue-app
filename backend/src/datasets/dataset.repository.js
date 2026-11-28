import { datasetFixtures } from './dataset.fixtures.js';

export function createDatasetRepository() {
  const datasets = structuredClone(datasetFixtures);

  return {
    list() {
      return structuredClone(datasets);
    },
  };
}
