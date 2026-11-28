import { useEffect, useState } from 'react';
import { createDataset, deleteDataset, listDatasets } from '../services/datasetService.js';

import { CatalogueContext } from './CatalogueContext.js';
const loading = { status: 'loading', datasets: [], error: null };

export function CatalogueProvider({ children }) {
  const [state, setState] = useState(loading);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      try {
        const datasets = await listDatasets(controller.signal);
        if (!controller.signal.aborted) setState({ status: 'success', datasets, error: null });
      } catch {
        if (!controller.signal.aborted) {
          setState({ status: 'error', datasets: [], error: 'Couldn’t load datasets.' });
        }
      }
    }
    load();
    return () => controller.abort();
  }, [attempt]);

  function reload() {
    setState(loading);
    setAttempt(previous => previous + 1);
  }

  async function registerDataset(metadata) {
    const result = await createDataset(metadata);
    setState(previous => ({ ...previous, datasets: [...previous.datasets, result.dataset] }));
    return result;
  }

  async function removeDataset(id) {
    await deleteDataset(id);
    setState(previous => ({
      ...previous, datasets: previous.datasets.filter(dataset => dataset.id !== id),
    }));
  }

  return <CatalogueContext.Provider value={{ ...state, reload, registerDataset, removeDataset }}>{children}</CatalogueContext.Provider>;
}
