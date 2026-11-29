import { createDatasetCurator } from "../src/datasets/dataset.curator.js";
import assert from 'node:assert/strict';
import { test } from 'node:test';
import request from 'supertest';
import { createApp } from '../src/app.js';
import { datasetFixtures } from '../src/datasets/dataset.fixtures.js';

test('GET /datasets returns the full assessment fixtures in order on successive requests', async () => {
  const client = request(createApp());
  assert.deepEqual(datasetFixtures.map(({ id }) => id), ['1', '2', '3']);

  const first = await client.get('/datasets').expect(200).expect('Content-Type', /json/);
  assert.deepEqual(first.body, datasetFixtures);

  const second = await client.get('/datasets').expect(200);
  assert.deepEqual(second.body, first.body);
});

test('a custom repository is scoped to its app and a fresh app starts seeded', async () => {
  const emptyRepository = { list: () => [] };

  await request(createApp({ repository: emptyRepository }))
    .get('/datasets')
    .expect(200, []);

  await request(createApp())
    .get('/datasets')
    .expect(200, datasetFixtures);
});

const trade = {
  name: 'Trade Confirmations',
  owner: 'Middle Office',
  description: 'Daily export of confirmed trades including instrument type, counterparty, notional value, and settlement date.',
};

test('create normalises metadata, allows duplicate names and assigns unique IDs', async () => {
  const client = request(createApp({ curate: createDatasetCurator({ apiKey: '' }) }));
  const records = [];
  for (let i = 0; i < 2; i++) {
    const { body } = await client.post('/datasets').send({ ...trade, owner: ' Middle Office ' }).expect(201);
    assert.deepEqual(body, { dataset: {
      ...trade, id: body.dataset.id, tags: ['trading', 'finance', 'settlements', 'daily'], summary: trade.description,
    } });
    assert.equal(typeof body.dataset.id, 'string');
    records.push(body.dataset);
  }
  assert.notEqual(records[0].id, records[1].id);
  await client.get('/datasets').expect(200, [...datasetFixtures, ...records]);
});

test('invalid input returns descriptive 400 before curation or storage', async () => {
  let calls = 0;
  const client = request(createApp({ curate: () => { calls++; } }));
  for (const field of Object.keys(trade)) {
    for (const value of [undefined, '  ', 42]) {
      const { body } = await client.post('/datasets').send({ ...trade, [field]: value }).expect(400);
      assert.equal(body.code, 'validation_error');
      assert.ok(body.field_errors[field]);
    }
  }
  for (const payload of ['{', '[]', JSON.stringify({ ...trade, id: '1' })]) {
    const { body } = await client.post('/datasets').type('json').send(payload).expect(400);
    assert.equal(body.code, 'validation_error');
    assert.ok(body.message);
  }
  assert.equal(calls, 0);
  await client.get('/datasets').expect(200, datasetFixtures);
});

for (const [scenario, curate, expectedCode] of [
  ['local fallback', createDatasetCurator({ apiKey: 'test', fetchImpl: async () => { throw Error('offline'); } }), 'curation_fallback'],
  ['total failure', async () => { throw Error('unavailable'); }, 'curation_unavailable'],
  ['invalid output', async () => ({ tags: 'daily', summary: '' }), 'curation_unavailable'],
]) {
  test(`create saves exactly once after ${scenario}`, async () => {
    const client = request(createApp({ curate }));
    const { body } = await client.post('/datasets').send(trade).expect(201);
    assert.equal(body.warning.code, expectedCode);
    assert.equal(body.dataset.description, trade.description);
    if (expectedCode === 'curation_unavailable') {
      assert.deepEqual(body.dataset.tags, []);
      assert.equal(body.dataset.summary, '');
    } else {
      assert.ok(body.dataset.tags.length);
      assert.ok(body.dataset.summary);
    }
    await client.get('/datasets').expect(200, [...datasetFixtures, body.dataset]);
  });
}

test('create accepts label punctuation and returns actionable character errors', async () => {
  const client = request(createApp({ curate: createDatasetCurator({ apiKey: '' }) }));
  await client.post('/datasets').send({
    name: 'Résumé (UK)', owner: 'R&D - O’Brien', description: 'Amount: £10 + 5%.\nWeekly.',
  }).expect(201);
  const invalid = await client.post('/datasets').send({
    name: 'C#', owner: '--', description: 'Bad\u0000text',
  }).expect(400);
  assert.deepEqual(invalid.body.field_errors, {
    name: "The dataset name accepts letters, numbers, spaces, and these symbols: & - _ . , ' ’ ( ) /",
    owner: 'Include at least one letter or number in the dataset owner.',
    description: 'Remove unsupported control characters from the description.',
  });
});

test('create rejects plus and colon in name and owner', async () => {
  const client = request(createApp({ curate: createDatasetCurator({ apiKey: '' }) }));
  for (const field of ['name', 'owner']) {
    for (const symbol of ['+', ':']) {
      const { body } = await client.post('/datasets').send({ ...trade, [field]: `Trade${symbol}Ops` }).expect(400);
      assert.equal(body.field_errors[field], `The dataset ${field} accepts letters, numbers, spaces, and these symbols: & - _ . , ' ’ ( ) /`);
    }
  }
});

const internalError = { code: 'internal_error', message: 'Unable to complete the request.' };

test('GET /datasets returns 500 when the repository read fails', async (t) => {
  const list = t.mock.fn(() => { throw new Error('Repository read failed'); });
  await request(createApp({ repository: { list } }))
    .get('/datasets')
    .expect('Content-Type', /json/)
    .expect(500, internalError);
  assert.equal(list.mock.callCount(), 1);
});

test('POST /datasets returns 500 when the repository write fails', async (t) => {
  const create = t.mock.fn(() => { throw new Error('Repository write failed'); });
  const app = createApp({ repository: { create }, curate: createDatasetCurator({ apiKey: '' }) });
  await request(app)
    .post('/datasets')
    .send(trade)
    .expect('Content-Type', /json/)
    .expect(500, internalError);
  assert.equal(create.mock.callCount(), 1);
});

test('DELETE removes the requested seed and preserves other records on repeated or unknown IDs', async () => {
  const client = request(createApp());
  await client.delete('/datasets/1').expect(200, { id: '1' });
  const remaining = datasetFixtures.slice(1);
  await client.get('/datasets').expect(200, remaining);

  for (const id of ['1', 'unknown']) {
    await client.delete('/datasets/' + id)
      .expect(404, { code: 'dataset_not_found', message: 'Dataset not found.' });
    await client.get('/datasets').expect(200, remaining);
  }
});

test('DELETE supports newly created IDs', async () => {
  const client = request(createApp({ curate: createDatasetCurator({ apiKey: '' }) }));
  const { body } = await client.post('/datasets').send(trade).expect(201);
  const { id } = body.dataset;
  await client.delete('/datasets/' + id).expect(200, { id });
  await client.get('/datasets').expect(200, datasetFixtures);
});

test('deleting every seed leaves an empty catalogue', async () => {
  const client = request(createApp());
  for (const { id } of datasetFixtures) {
    await client.delete('/datasets/' + id).expect(200, { id });
  }
  await client.get('/datasets').expect(200, []);
});

test('DELETE returns 500 when repository deletion fails', async (t) => {
  const remove = t.mock.fn(() => { throw new Error('Repository deletion failed'); });
  await request(createApp({ repository: { remove } }))
    .delete('/datasets/1')
    .expect(500, internalError);
  assert.equal(remove.mock.callCount(), 1);
});

test('request ID tracks a dataset creation through OpenAI fallback and logs', async (t) => {
  const entries = [];
  for (const level of ['info', 'warn']) {
    t.mock.method(console, level, line => entries.push(JSON.parse(line)));
  }
  let upstreamId;
  const curate = createDatasetCurator({ apiKey: 'test', fetchImpl: async (_, options) => {
    upstreamId = options.headers['X-Client-Request-Id'];
    return Response.json({ error: { code: 'rate_limit_exceeded' } }, {
      status: 429, headers: { 'Retry-After': '10' },
    });
  } });
  const requestId = 'catalogue-test-01';
  await request(createApp({ curate })).post('/datasets')
    .set('X-Request-ID', requestId)
    .send({ name: 'Trades', owner: 'Finance', description: 'Confirmed trades.' })
    .expect(201).expect('X-Request-ID', requestId);
  assert.equal(upstreamId, requestId);
  assert.deepEqual(entries.map(entry => entry.event), ['curation_fallback', 'dataset_created', 'http_request']);
  assert.ok(entries.every(entry => entry.requestId === requestId));
  assert.equal(entries[0].upstreamStatus, 429);
  assert.equal(entries[0].upstreamCode, 'rate_limit_exceeded');
  assert.equal(entries[0].retryAfterSeconds, 10);
});

test('missing or invalid request IDs receive distinct generated IDs on errors', async () => {
  const client = request(createApp());
  const first = await client.get('/unknown').expect(404);
  const second = await client.post('/datasets').set('X-Request-ID', 'invalid value').send({}).expect(400);
  for (const response of [first, second]) assert.match(response.headers['x-request-id'], /^[0-9a-f-]{36}$/);
  assert.notEqual(first.headers['x-request-id'], second.headers['x-request-id']);
});
