import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createDatasetCurator } from '../src/datasets/dataset.curator.js';

const trade = { description: 'Daily export of confirmed trades including instrument type, counterparty, notional value, and settlement date.' };
const tradeResult = { tags: ['trading', 'finance', 'settlements', 'daily'], summary: trade.description };
const output = part => Response.json({ status: 'completed', output: [{ type: 'message', content: [part] }] });
const generated = value => output({ type: 'output_text', text: JSON.stringify(value) });

test('offline curation is repeatable and varies with the input', async () => {
  const curate = createDatasetCurator({ apiKey: '', fetchImpl: assert.fail });
  assert.deepEqual(await curate(trade), tradeResult);
  assert.deepEqual(await curate(trade), tradeResult);
  assert.deepEqual(await curate({ description: 'Warehouse stock levels. Updated weekly.' }), {
    tags: ['inventory', 'operations', 'warehouse', 'weekly'], summary: 'Warehouse stock levels.',
  });
  assert.deepEqual(await curate({ description: 'A weather map.' }), { tags: [], summary: 'A weather map.' });
});

test('live curation uses both returned fields and enforces the vocabulary', async () => {
  let requestBody;
  const curate = createDatasetCurator({ apiKey: 'test', model: 'test-model', fetchImpl: async (_, options) => {
    requestBody = JSON.parse(options.body);
    return generated({ tags: ['daily', 'SETTLEMENT', 'settlements', 'new-label'], summary: 'Confirmed trades are exported daily.' });
  } });
  assert.deepEqual(await curate(trade), { tags: ['settlements', 'daily'], summary: 'Confirmed trades are exported daily.' });
  assert.equal(requestBody.input, trade.description);
  assert.equal(requestBody.model, 'test-model');
  assert.equal(requestBody.text.format.strict, true);
});

for (const [name, respond] of Object.entries({
  network: () => { throw new Error('offline'); },
  timeout: async (_, { signal }) => {
    const keepAlive = setTimeout(() => {}, 1000);
    try { await new Promise((_, reject) => signal.addEventListener('abort', () => reject(signal.reason))); }
    finally { clearTimeout(keepAlive); }
  },
  rateLimit: () => new Response(null, { status: 429 }),
  refusal: () => output({ type: 'refusal' }),
  malformed: () => output({ type: 'output_text', text: '{' }),
  blank: () => generated({ tags: [], summary: ' ' }),
  invalidTags: () => generated({ tags: 'daily', summary: 'Daily trades.' }),
})) {
  test(`${name} falls back after one attempt`, async (t) => {
    const warn = t.mock.method(console, 'warn', () => {});
    let calls = 0;
    const curate = createDatasetCurator({ apiKey: 'test', timeoutMs: 10, fetchImpl: (...args) => {
      calls++;
      return respond(...args);
    } });
    assert.deepEqual(await curate(trade), {
      ...tradeResult, warning: { code: 'curation_fallback', message: 'Dataset saved using local curation.' },
    });
    assert.equal(calls, 1);
    if (name === 'timeout') assert.equal(JSON.parse(warn.mock.calls[0].arguments[0]).reason, 'timeout');
  });
}

test('a fast DNS failure logs its safe code and elapsed time with a longer deadline', async (t) => {
  const warn = t.mock.method(console, 'warn', () => {});
  const curate = createDatasetCurator({
    apiKey: 'test', timeoutMs: 15000,
    fetchImpl: async () => { throw new TypeError('private detail', { cause: { code: 'ENOTFOUND' } }); },
  });
  await curate(trade, 'dns-check');
  const [line] = warn.mock.calls[0].arguments;
  const entry = JSON.parse(line);
  assert.equal(entry.reason, 'connection_failed');
  assert.equal(entry.transportCode, 'ENOTFOUND');
  assert.equal(entry.timeoutMs, 15000);
  assert.ok(entry.elapsedMs >= 0 && entry.elapsedMs < entry.timeoutMs);
  assert.ok(!line.includes('private detail'));
});
