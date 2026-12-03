require('../helpers/register-typescript.cjs');
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { runInNewContext } = require('node:vm');
const { transformSync } = require('@swc/core');

const { normalizeEvents } = require('@/services/REST/espn.normalizer');
const { buildDailyPages } = require('@/services/football/football-post');
const texts = require('../../languages/en.json').FOOTBALL;

const compile = (path) =>
  transformSync(readFileSync(path, 'utf8'), {
    swcrc: false,
    jsc: { parser: { syntax: 'typescript' }, target: 'es2022' },
    module: { type: 'commonjs' },
  }).code;

const load = (path, modules) => {
  const exports = {};
  runInNewContext(compile(path), { exports, require: (name) => modules[name] ?? require(name) });
  return exports;
};

const createdAt = new Date('2026-11-14T13:00:00Z');
const match = (home) => ({
  uid: 's:600~l:650~e:1',
  date: '2026-11-14T20:00Z',
  status: { type: { state: 'pre' } },
  competitions: [
    {
      competitors: [
        { homeAway: 'home', team: { displayName: home } },
        { homeAway: 'away', team: { displayName: 'B' } },
      ],
    },
  ],
});
const matchesFor = (home) => normalizeEvents([match(home)]);

function refreshFixture(fetch) {
  const edits = [];
  const requests = [];
  const { refreshFootballPost } = load('src/services/football/football-refresh.service.ts', {
    '@/services/REST': {
      getEspnMatches: async (...args) => {
        requests.push(args);
        return fetch();
      },
    },
    '@/utils': { Info: (data) => data },
    '@/services/football/date.util': require('@/services/football/date.util'),
    '@/services/football/football-embed': require('@/services/football/football-embed'),
    '@/services/football/football-post': require('@/services/football/football-post'),
    '@/services/football/team-shields': { getTeamShields: async () => new Map() },
  });
  const [shown] = buildDailyPages('2026-11-14', matchesFor('A'), texts);
  const message = {
    id: 'm1',
    createdAt,
    embeds: [shown],
    guild: { translate: async () => texts },
    edit: async (payload) => edits.push(payload),
  };
  return { run: () => refreshFootballPost({}, message), edits, requests };
}

test('refresh edits the post when the results changed, asking for fresh data of its day', async () => {
  const f = refreshFixture(() => matchesFor('C'));
  await f.run();
  assert.match(f.edits[0].embeds[0].description, /C vs B/);
  assert.deepEqual(f.requests[0], ['2026-11-14', '2026-11-15', 60_000]);
});

test('refresh leaves the post alone when nothing changed, ESPN fails or no matches come back', async () => {
  for (const result of [matchesFor('A'), undefined, []]) {
    const f = refreshFixture(() => result);
    await f.run();
    assert.equal(f.edits.length, 0);
  }
});

test('simultaneous refreshes of one post fetch only once', async () => {
  const f = refreshFixture(() => matchesFor('C'));
  await Promise.all([f.run(), f.run()]);
  assert.equal(f.requests.length, 1);
  assert.equal(f.edits.length, 1);
});

function handlerFixture() {
  const order = [];
  const { FootballRefreshHandler } = load(
    'src/events/discord/reactionHandlers/football-refresh.handler.ts',
    {
      '@/config/emojis': require('@/config/emojis'),
      '@/services/football/football-refresh.service': {
        refreshFootballPost: async () => order.push('refresh'),
      },
      '@/utils': { logger: { error() {} } },
    },
  );
  const handler = new FootballRefreshHandler({ user: { id: 'bot' } });
  const reaction = (changes = {}) => ({
    emoji: { id: '1578101682863349791', name: 'f5' },
    me: true,
    message: { author: { id: 'bot' } },
    users: { remove: async () => order.push('remove') },
    ...changes,
  });
  return { handler, reaction, order };
}

test('removes the user reaction before refreshing', async () => {
  const f = handlerFixture();
  await f.handler.handle(f.reaction(), { id: 'u1' });
  assert.deepEqual(f.order, ['remove', 'refresh']);
});

test('ignores other emojis, other authors and posts without the bot reaction', async () => {
  const f = handlerFixture();
  for (const changes of [
    { emoji: { id: null, name: '👽' } },
    { me: false },
    { message: { author: { id: 'someone' } } },
  ]) {
    await f.handler.handle(f.reaction(changes), { id: 'u1' });
  }
  assert.deepEqual(f.order, []);
});

test('still refreshes when the reaction cannot be removed', async () => {
  const f = handlerFixture();
  const users = {
    remove: async () => {
      throw new Error('Missing Permissions');
    },
  };
  await f.handler.handle(f.reaction({ users }), { id: 'u1' });
  assert.deepEqual(f.order, ['refresh']);
});
