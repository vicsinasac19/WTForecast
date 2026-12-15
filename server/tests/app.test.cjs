const { test } = require('node:test');
const assert = require('node:assert/strict');
const { mkdtemp, writeFile, rm } = require('node:fs/promises');
const path = require('node:path');
const os = require('node:os');
const createApp = require('../app');

async function start(t, options) {
  const server = createApp(options).listen(0, '127.0.0.1');
  await new Promise((resolve) => server.once('listening', resolve));
  t.after(() => new Promise((resolve, reject) => {
    server.close((error) => error ? reject(error) : resolve());
    server.closeAllConnections();
  }));
  return 'http://127.0.0.1:' + server.address().port;
}

test('health and validation routes return JSON with the expected status', async (t) => {
  const base = await start(t, {});
  for (const [route, status] of [
    ['/api/health', 200], ['/api/weather', 400], ['/api/weather?city=A&city=B', 400],
    ['/api/weather?city=Toronto', 503], ['/api/history?date=2026-02-30', 400], ['/api/missing', 404]
  ]) {
    const response = await fetch(base + route);
    assert.equal(response.status, status);
    assert.equal(typeof (await response.json()).message, 'string');
  }
});

test('an upstream failure produces a 502 message without leaking provider details', async (t) => {
  const base = await start(t, { apiKey: 'test-only', fetchImpl: async () => { throw new Error('private provider detail'); } });
  const response = await fetch(base + '/api/weather?city=Toronto');
  assert.equal(response.status, 502);
  assert.equal(JSON.stringify(await response.json()).includes('private'), false);
});

test('serves the production website and keeps API 404s as JSON', async (t) => {
  const dir = await mkdtemp(path.join(os.tmpdir(), 'wtforecast-test-'));
  if (!path.resolve(dir).startsWith(path.resolve(os.tmpdir()) + path.sep)) throw new Error('Unexpected test directory.');
  t.after(() => rm(dir, { recursive: true, force: true }));
  await writeFile(path.join(dir, 'index.html'), '<h1>WTForecast</h1>');
  const base = await start(t, { distPath: dir });
  const page = await fetch(base);
  assert.equal(page.status, 200);
  assert.match(await page.text(), /WTForecast/);
  const api = await fetch(base + '/api/unknown');
  assert.equal(api.status, 404);
  assert.match(api.headers.get('content-type'), /json/);
});
