require('../helpers/register-typescript.cjs');
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { runInNewContext } = require('node:vm');
const { transformSync } = require('@swc/core');

const { buildFootballPages } = require('@/services/football/football-embed');
const { footballCompetitions } = require('@/config/football-competitions');
const texts = require('../../languages/en.json').FOOTBALL;

const match = (competitionKey, changes = {}) => ({
  competitionKey,
  home: 'Home',
  away: 'Away',
  homeId: '1',
  awayId: '2',
  homeLogo: 'https://a.espncdn.com/i/teamlogos/soccer/500/1.png',
  awayLogo: 'https://a.espncdn.com/i/teamlogos/soccer/500/2.png',
  kickoff: new Date('2026-11-14T20:00Z'),
  state: 'pre',
  ...changes,
});

function load() {
  const created = [];
  const errors = [];
  const exports = {};
  const { code } = transformSync(readFileSync('src/services/football/team-shields.ts', 'utf8'), {
    swcrc: false,
    jsc: { parser: { syntax: 'typescript' }, target: 'es2022' },
    module: { type: 'commonjs' },
  });
  runInNewContext(code, {
    exports,
    URL,
    setTimeout,
    clearTimeout,
    require: (name) => {
      if (name === '@/config/football-competitions') return { footballCompetitions };
      if (name === '@/utils') return { logger: { error: (...args) => errors.push(args) } };
      return require(name);
    },
  });
  const emoji = (name) => ({ name, toString: () => `<:${name}:9>` });
  const client = (failing) => ({
    application: {
      emojis: {
        fetch: async () => [emoji('t_1')],
        create: async (options) => {
          if (failing) throw new Error('rate limited');
          created.push(options);
          return emoji(options.name);
        },
      },
    },
  });
  return { getTeamShields: exports.getTeamShields, client, created, errors };
}

test('these competitions have shields', () => {
  assert.deepEqual(
    footballCompetitions.filter((c) => c.shields).map((c) => c.key),
    [
      'champions',
      'premier',
      'laliga',
      'betplay',
      'libertadores',
      'sudamericana',
      'uefanations',
      'copaamerica',
      'euro',
      'euroq',
      'conmebolq',
      'friendly',
    ],
  );
});

test('uploads only the missing shields, small and named by team id', async () => {
  const f = load();
  const client = f.client();
  const [first, second] = await Promise.all([
    f.getTeamShields(client, [match('premier')]),
    f.getTeamShields(client, [match('premier')]),
  ]);
  assert.equal(f.created.length, 1);
  assert.equal(f.created[0].name, 't_2');
  assert.match(f.created[0].attachment, /500\/2\.png&w=64&h=64$/);
  assert.deepEqual([...first], [...second]);
  assert.equal(first.get('2'), '<:t_2:9>');
});

test('other competitions get no shields and upload nothing', async () => {
  const f = load();
  const shields = await f.getTeamShields(f.client(), [match('seriea')]);
  assert.equal(shields.size, 0);
  assert.equal(f.created.length, 0);
});

test('a failed upload leaves that team without a shield', async () => {
  const f = load();
  const shields = await f.getTeamShields(f.client(true), [match('laliga')]);
  assert.deepEqual([...shields.keys()], ['1']);
  assert.equal(f.errors.length, 1);
});

test('match lines place the home shield before and the away shield after', () => {
  const shields = new Map([
    ['1', 'H'],
    ['2', 'A'],
  ]);
  const [pre] = buildFootballPages({ texts, title: 'T', matches: [match('premier')], shields });
  assert.match(pre.description, /H Home vs Away A/);
  const finished = match('premier', { state: 'post', homeScore: 2, awayScore: 0 });
  const [post] = buildFootballPages({ texts, title: 'T', matches: [finished], shields });
  assert.match(post.description, /H \*\*Home\*\* 2 - 0 Away A/);
});
