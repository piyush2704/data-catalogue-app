function catalogueRequest(url, options = {}) {
  const headers = new Headers(options.headers);
  if (globalThis.crypto?.randomUUID) headers.set('X-Request-ID', crypto.randomUUID());
  return fetch(url, { ...options, headers });
}

export async function listDatasets(signal) {
  const response = await catalogueRequest('/datasets', { signal });
  if (!response.ok) throw new Error('Could not load datasets.');
  const datasets = await response.json();
  if (!Array.isArray(datasets)) throw new Error('Unexpected catalogue response.');
  return datasets;
}

export async function createDataset(metadata) {
  const response = await catalogueRequest('/datasets', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(metadata),
  });
  const result = await response.json();
  if (!response.ok) {
    const error = new Error(result.message || 'Couldn’t save the dataset.');
    error.fieldErrors = result.field_errors;
    throw error;
  }
  return result;
}

export async function deleteDataset(id) {
  const response = await catalogueRequest(`/datasets/${encodeURIComponent(id)}`, { method: 'DELETE' });
  if (!response.ok) throw new Error('Couldn’t delete the dataset.');
}
