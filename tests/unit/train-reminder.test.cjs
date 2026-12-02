const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { runInNewContext } = require('node:vm');
const { transformSync } = require('@swc/core');

const compile = (path) =>
  transformSync(readFileSync(path, 'utf8'), {
    swcrc: false,
    jsc: { parser: { syntax: 'typescript' }, target: 'es2022' },
    module: { type: 'commonjs' },
  }).code;

const handlerCode = compile('src/events/discord/voiceStateHandlers/train-reminder.handler.ts');
const messageCode = compile('src/utils/guildManagement/message.util.ts');
const TARGET = '219637158162464768';

function load({ clips = [] } = {}) {
  const calls = { clips: [], dms: [], cleanups: [], timers: [], errors: [] };
  const exports = {};
  runInNewContext(handlerCode, {
    exports,
    process,
    setTimeout: (fn, ms) => calls.timers.push([fn, ms]),
    require: (name) => {
      if (name === 'fs') return { readdirSync: () => clips };
      if (name === '@/events/discord/voiceStateHandlers/voice-clip')
        return { playVoiceClip: async (...args) => calls.clips.push(args) };
      if (name === '@/mongodb') return {};
      if (name === '@/utils')
        return {
          Info: (options) => options,
          logger: { error: (...args) => calls.errors.push(args) },
          deleteMessagesFromChannel: async (_c, id) => {
            calls.cleanups.push(id);
          },
        };
      return require(name);
    },
  });
  return { exports, calls };
}

const member = (id, calls) => ({
  id,
  displayName: 'Presi',
  guild: {
    translate: async () => ({ TITLE: 'Alerta', MESSAGE: 'Presi, andá a entrenar', FOOTER: 'bye' }),
  },
  send: async (payload) => {
    calls.dms.push(payload);
    return { channelId: 'dm-1' };
  },
});

const state = (channelId, m) => ({ channel: channelId ? { id: channelId } : null, member: m });

test('ignores other users', async () => {
  const { exports, calls } = load();
  await exports.handleTrainReminder({}, state(null), state('c1', member('1', calls)));
  assert.equal(calls.dms.length, 0);
});

test('ignores moves and leaves of the target user', async () => {
  const { exports, calls } = load();
  const m = member(TARGET, calls);
  await exports.handleTrainReminder({}, state('c1', m), state('c2', m));
  await exports.handleTrainReminder({}, state('c1', m), state(null, m));
  assert.equal(calls.dms.length, 0);
});

test('DMs the target user on join and schedules the DM cleanup', async () => {
  const { exports, calls } = load();
  await exports.handleTrainReminder({}, state(null), state('c1', member(TARGET, calls)));
  const embed = calls.dms[0].embeds[0];
  assert.equal(embed.title, 'Alerta');
  assert.equal(embed.description, 'Presi, andá a entrenar');
  assert.match(embed.footer.text, /bye$/);
  assert.equal(calls.clips.length, 0);
  assert.equal(calls.timers[0][1], 180_000);
  calls.timers[0][0]();
  await new Promise((resolve) => setImmediate(resolve));
  assert.deepEqual(calls.cleanups, ['dm-1']);
});

test('plays a clip from the folder, skipping non-mp3 files', async () => {
  const { exports, calls } = load({ clips: ['a.mp3', 'notes.txt'] });
  await exports.handleTrainReminder({}, state(null), state('c1', member(TARGET, calls)));
  assert.equal(calls.clips.length, 1);
  assert.equal(calls.clips[0][2], 'assets/voice/train-reminder/a.mp3');
});

test('ignores a second join inside the cooldown', async () => {
  const { exports, calls } = load({ clips: ['a.mp3'] });
  const m = member(TARGET, calls);
  await exports.handleTrainReminder({}, state(null), state('c1', m));
  await exports.handleTrainReminder({}, state(null), state('c1', m));
  assert.equal(calls.dms.length, 1);
  assert.equal(calls.clips.length, 1);
});

test('pickClip never repeats the last clip when there is a choice', () => {
  const { exports } = load();
  for (let i = 0; i < 50; i++) {
    assert.notEqual(exports.pickClip(['a.mp3', 'b.mp3', 'c.mp3'], 'b.mp3'), 'b.mp3');
  }
  assert.equal(exports.pickClip(['a.mp3'], 'a.mp3'), 'a.mp3');
  assert.equal(exports.pickClip([]), undefined);
});

test('deleteMessagesFromChannel only deletes the bot messages', async () => {
  const exports = {};
  runInNewContext(messageCode, {
    exports,
    require: (name) => (name === '@/mongodb' ? {} : require(name)),
  });
  const deleted = [];
  const msg = (id, author) => ({
    id,
    author: { id: author },
    delete: async () => deleted.push(id),
  });
  const list = [msg('a', 'bot'), msg('b', 'user'), msg('c', 'bot')];
  const messages = {
    filter: (fn) => {
      const f = list.filter(fn);
      return { map: (g) => f.map(g) };
    },
  };
  const client = {
    user: { id: 'bot' },
    channels: { fetch: async () => ({ messages: { fetch: async () => messages } }) },
  };
  await exports.deleteMessagesFromChannel(client, 'dm-1');
  assert.deepEqual(deleted, ['a', 'c']);
});
