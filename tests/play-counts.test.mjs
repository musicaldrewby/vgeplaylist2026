import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import fs from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import { createPlayCountApi } from '../lib/play-count-api.ts';
const context = {};
vm.runInNewContext(fs.readFileSync('public/play-counts.js', 'utf8'), context);
const { createTracker, topTracks } = context.GrizzlyPlayCounts;
const ids = ['yt-first', 'yt-second'];
const eventId = '12345678-1234-4123-8123-123456789012';
function sample(tracker, time, now = time * 1000, active = true) { tracker.sample({ time, now, active }); }
test('counts after 30 listening seconds, once per play; deliberate repeats count again', () => {
  const events = [];
  const t = createTracker(null, e => events.push(e), () => eventId);
  t.begin(ids[0]);
  for (let s = 0; s < 30; s++) sample(t, s);
  assert.equal(events.length, 0);
  sample(t, 30); sample(t, 31); sample(t, 32);
  assert.equal(events.length, 1);
  t.begin(ids[0]);
  for (let s = 0; s <= 30; s++) sample(t, s);
  assert.equal(events.length, 2);
});
test('skips, seeking, buffering and pause time do not turn into listens', () => {
  const events = [];
  const t = createTracker(null, e => events.push(e), () => eventId);
  t.begin(ids[0]); sample(t, 0); sample(t, 10);
  sample(t, 150, 11000); // Seeking forward is not 140 seconds of listening.
  sample(t, 150, 40000); // Buffering adds nothing.
  sample(t, 150, 41000, false);
  sample(t, 150, 100000, true);
  sample(t, 160, 110000);
  assert.equal(events.length, 0);
  t.begin(ids[1]); sample(t, 0, 111000); sample(t, 10, 121000);
  assert.equal(events.length, 0); // Switching songs starts a new attempt.
});
test('refresh preserves partial listening and already-counted playback', () => {
  const events = [];
  let t = createTracker(null, e => events.push(e), () => eventId);
  t.begin(ids[0]); sample(t, 0); sample(t, 15);
  t = createTracker(t.snapshot(), e => events.push(e), () => eventId);
  t.begin(ids[0], true); sample(t, 15, 0); sample(t, 30, 15000);
  assert.equal(events.length, 1);
  t = createTracker(t.snapshot(), e => events.push(e), () => eventId);
  t.begin(ids[0], true); sample(t, 30, 0); sample(t, 65, 35000);
  assert.equal(events.length, 1);
});
test('ranking selects at most ten played catalog tracks with stable ties', () => {
  const catalog = Array.from({ length: 13 }, (_, i) => 'track-' + i.toString().padStart(2, '0'));
  const counts = Object.fromEntries(catalog.map((id, i) => [id, i < 2 ? 0 : 3]));
  counts.unknown = 999;
  const result = topTracks(counts, catalog);
  assert.equal(result.length, 10);
  assert.equal(result[0], 'track-02');
  assert.equal(result[9], 'track-11');
  assert.equal(topTracks({}, catalog).length, 0);
});
function setup() {
  const sqlite = new DatabaseSync(':memory:');
  sqlite.exec(fs.readFileSync('drizzle/0001_fancy_nightcrawler.sql', 'utf8'));
  const db = { prepare(sql) {
    let args = [];
    return { bind(...values) { args = values; return this; },
      async run() { return sqlite.prepare(sql).run(...args); },
      async all() { return { results: sqlite.prepare(sql).all(...args) }; } };
  } };
  return createPlayCountApi(db, new Set(ids));
}
const url = 'https://grizzly-movie-night.musicaldrewby.chatgpt.site/api/plays';
function post(data, origin = 'https://musicaldrewby.github.io') {
  return new Request(url, { method: 'POST', headers: { Origin: origin, 'Content-Type': 'application/json' }, body: JSON.stringify(data) });
}
test('shared endpoint counts retries once and combines plays from both sites', async () => {
  const api = setup();
  assert.deepEqual(await (await api(new Request(url))).json(), { counts: {} });
  const play = { trackId: ids[0], eventId, listenedSeconds: 30 };
  const first = await api(post(play));
  assert.equal(first.headers.get('Access-Control-Allow-Origin'), 'https://musicaldrewby.github.io');
  await api(post(play));
  await api(post({ ...play, eventId: '22345678-1234-4123-8123-123456789012' }, new URL(url).origin));
  assert.deepEqual(await (await api(new Request(url))).json(), { counts: { [ids[0]]: 2 } });
});
test('rejects unknown songs, invalid/short plays and other origins; allows preflight', async () => {
  const api = setup();
  const play = { trackId: ids[0], eventId, listenedSeconds: 30 };
  assert.equal((await api(post({ ...play, trackId: 'unknown' }))).status, 400);
  assert.equal((await api(post({ ...play, listenedSeconds: 29 }))).status, 400);
  assert.equal((await api(post({ ...play, eventId: 'bad' }))).status, 400);
  assert.equal((await api(post(play, 'https://elsewhere.example'))).status, 403);
  const preflight = await api(new Request(url, { method: 'OPTIONS', headers: { Origin: 'https://musicaldrewby.github.io' } }));
  assert.equal(preflight.status, 204);
  assert.equal(preflight.headers.get('Access-Control-Allow-Origin'), 'https://musicaldrewby.github.io');
  assert.deepEqual(await (await api(new Request(url))).json(), { counts: {} });
});
