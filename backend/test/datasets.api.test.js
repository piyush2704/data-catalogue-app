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
