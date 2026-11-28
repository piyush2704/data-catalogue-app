import { datasetFixtures } from './dataset.fixtures.js';

export function createDatasetRepository() {
  const datasets = structuredClone(datasetFixtures);

  return {
    create(dataset) {
      datasets.push(structuredClone(dataset));
      return dataset;
    },
    list() {
      return structuredClone(datasets);
    },
  };
}
