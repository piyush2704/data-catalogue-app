import { randomUUID } from 'node:crypto';

export async function registerDataset(metadata, repository, curate, requestId) {
  let result;
  try {
    result = await curate(metadata, requestId);
    if (!Array.isArray(result.tags) || !result.tags.every(tag => typeof tag === 'string' && tag.trim()) ||
        typeof result.summary !== 'string' || !result.summary.trim() ||
        [...new Intl.Segmenter('en', { granularity: 'sentence' }).segment(result.summary.trim())].length !== 1) {
      throw new Error('Invalid curation result.');
    }
  } catch {
    console.warn(JSON.stringify({ event: 'curation_unavailable', requestId }));
    result = {
      tags: [],
      summary: '',
      warning: { code: 'curation_unavailable', message: 'Dataset saved. Tags and summary are unavailable.' },
    };
  }

  const dataset = repository.create({
    id: randomUUID(), ...metadata, tags: result.tags, summary: result.summary,
  });
  console.info(JSON.stringify({ event: 'dataset_created', requestId }));
  return result.warning ? { dataset, warning: result.warning } : { dataset };
}
