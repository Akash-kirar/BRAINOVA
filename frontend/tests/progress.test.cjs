const { test, afterEach } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const { transformSync } = require('esbuild');
const React = require('react');
const { create, act } = require('react-test-renderer');
globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const source = fs.readFileSync(require.resolve('../src/hooks/useProgress.ts'), 'utf8')
  .replace("import { supabase } from '@/src/lib/supabase';", 'const supabase = globalThis.progressTestClient;');
const code = transformSync(source, { loader: 'ts', format: 'cjs' }).code;
let root, progress;
function storage(seed = {}) {
  const values = new Map(Object.entries(seed));
  globalThis.localStorage = {
    getItem: key => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, value),
    removeItem: key => values.delete(key),
  };
  return values;
}
function stats(xp = 100) {
  return { totalXp: xp, novaCoins: 20, totalGamesPlayed: 1, highScores: { memory: 1250 }, weeklyPerformance: [], streakHistory: [], rewardsHistory: [] };
}
function deferred() {
  let resolve;
  const promise = new Promise(r => { resolve = r; });
  return { promise, resolve };
}
function client(initialUser = 'a') {
  const api = { writes: [], inserts: [], rows: { a: stats(100), b: stats(900) }, fail: false, listener: null, pendingInsert: null };
  api.auth = {
    getSession: async () => ({ data: { session: initialUser ? { user: { id: initialUser } } : null } }),
    onAuthStateChange: callback => { api.listener = callback; return { data: { subscription: { unsubscribe() {} } } }; },
  };
  api.from = table => ({
    select() { return this; },
    eq(_key, value) { this.user = value; return this; },
    maybeSingle() { return Promise.resolve(api.fail ? { error: new Error('offline') } : { data: { stats: api.rows[this.user] } }); },
    order() { return Promise.resolve(api.fail ? { error: new Error('offline') } : { data: [] }); },
    upsert(row) { api.writes.push(structuredClone(row)); return Promise.resolve({ error: null }); },
    insert(row) { api.inserts.push(row); return api.pendingInsert?.promise || Promise.resolve({ error: null }); },
  });
  return api;
}
async function mount(api = null) {
  globalThis.progressTestClient = api;
  const mod = { exports: {} };
  new Function('require', 'module', 'exports', code)(require, mod, mod.exports);
  function Probe() { progress = mod.exports.useProgress(); return null; }
  await act(async () => { root = create(React.createElement(React.StrictMode, null, React.createElement(Probe))); });
}
afterEach(async () => { if (root) await act(async () => root.unmount()); root = null; });

test('StrictMode reload preserves real score 1250 and existing sessions', async () => {
  const seed = JSON.stringify(stats(7345));
  const sessions = JSON.stringify([{ id: 'existing', score: 1250 }]);
  const values = storage({ brainova_stats_v2: seed, brainova_sessions_v2: sessions });
  await mount();
  assert.equal(progress.isProgressReady, true);
  assert.equal(progress.stats.totalXp, 7345);
  assert.equal(progress.stats.highScores.memory, 1250);
  assert.equal(values.get('brainova_stats_v2'), seed);
  assert.equal(values.get('brainova_sessions_v2'), sessions);
});

test('malformed saved data is preserved and retry can recover', async () => {
  const values = storage({ brainova_stats_v2: '{broken', brainova_sessions_v2: '[]' });
  await mount();
  assert.equal(progress.isProgressReady, false);
  assert.ok(progress.progressError);
  assert.equal(values.get('brainova_stats_v2'), '{broken');
  values.set('brainova_stats_v2', JSON.stringify(stats(400)));
  await act(async () => progress.retryProgress());
  assert.equal(progress.isProgressReady, true);
  assert.equal(progress.stats.totalXp, 400);
});

test('failed remote load never overwrites cloud or guest progress', async () => {
  const guest = JSON.stringify(stats(777));
  const values = storage({ brainova_stats_v2: guest });
  const api = client(); api.fail = true;
  await mount(api);
  assert.equal(progress.isProgressReady, false);
  assert.equal(api.writes.length, 0);
  assert.equal(values.get('brainova_stats_v2'), guest);
  await act(async () => progress.awardBonus('blocked', 100));
  assert.equal(api.writes.length, 0);
  api.fail = false;
  await act(async () => progress.retryProgress());
  assert.equal(progress.stats.totalXp, 100);
  assert.equal(progress.isProgressReady, true);
  assert.equal(api.writes.length, 0);
});

test('game and bonus updates preserve previous snapshots under StrictMode', async () => {
  storage(); await mount();
  const before = progress.stats;
  await act(async () => progress.recordGame({ gameType: 'memory', difficulty: 'easy', score: 100, accuracy: 0 }));
  assert.equal(before.rewardsHistory.length, 0);
  assert.equal(before.streakHistory.length, 0);
  assert.equal(progress.stats.totalXp, 100);
  assert.equal(progress.stats.novaCoins, 25);
  assert.equal(progress.stats.rewardsHistory.length, 2);
  assert.equal(progress.stats.weeklyPerformance[0].score, 100);
  const first = progress.stats;
  await act(async () => progress.recordGame({ gameType: 'memory', difficulty: 'easy', score: 50 }));
  assert.equal(first.weeklyPerformance[0].score, 100);
  assert.equal(progress.stats.weeklyPerformance[0].score, 150);
  assert.equal(progress.stats.novaCoins, 35);
  const second = progress.stats;
  await act(async () => progress.awardBonus('Milestone', 10, 5));
  assert.equal(second.rewardsHistory.length, 3);
  assert.equal(progress.stats.rewardsHistory.length, 4);
  assert.equal(progress.stats.totalXp, 160);
});

test('switching accounts and signing out keeps their progress isolated', async () => {
  const guest = JSON.stringify(stats(777));
  const values = storage({ brainova_stats_v2: guest });
  const api = client(); await mount(api);
  await act(async () => api.listener('SIGNED_IN', { user: { id: 'b' } }));
  assert.equal(progress.stats.totalXp, 900);
  assert.equal(api.writes.length, 0);
  await act(async () => api.listener('SIGNED_OUT', null));
  assert.equal(progress.stats.totalXp, 777);
  assert.equal(values.get('brainova_stats_v2'), guest);
  assert.equal(api.writes.length, 0);
});

test('late session insert cannot award points to the next account; zero accuracy survives', async () => {
  storage(); const api = client(); await mount(api);
  api.pendingInsert = deferred();
  let pending;
  await act(async () => { pending = progress.recordGame({ gameType: 'memory', difficulty: 'easy', score: 50, accuracy: 0 }); });
  assert.equal(progress.stats.totalXp, 150);
  assert.equal(api.inserts[0].accuracy, 0);
  await act(async () => api.listener('SIGNED_IN', { user: { id: 'b' } }));
  await act(async () => { api.pendingInsert.resolve({ error: null }); await pending; });
  assert.equal(progress.stats.totalXp, 900);
  assert.ok(api.writes.every(row => row.user_id === 'a'));
});
