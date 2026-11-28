import { datasetFixtures } from './dataset.fixtures.js';

export function createDatasetRepository() {
  const datasets = structuredClone(datasetFixtures);

  return {
    create(dataset) {
      datasets.push(structuredClone(dataset));
      return dataset;
    },
    remove(id) {
      const index = datasets.findIndex(dataset => dataset.id === id);
      if (index === -1) return false;
      datasets.splice(index, 1);
      return true;
    },
    list() {
      return structuredClone(datasets);
    },
  };
}
