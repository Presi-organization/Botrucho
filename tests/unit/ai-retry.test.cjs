require('../helpers/register-typescript.cjs');
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { runInNewContext } = require('node:vm');
const { transformSync } = require('@swc/core');

const { code } = transformSync(
  readFileSync('src/events/discord/reactionHandlers/ai-retry.handler.ts', 'utf8'),
  {
    swcrc: false,
    jsc: { parser: { syntax: 'typescript' }, target: 'es2022' },
    module: { type: 'commonjs' },
  },
);

function setup({ emoji = '⏳', me = true, canRemoveOthers = true } = {}) {
  const calls = [];
  const exports = {};
  runInNewContext(code, {
    exports,
    require: (name) => {
      if (name === '@/events/discord/messageHandlers/ai-mention.handler')
        return { handleAiMention: async (_client, message) => calls.push(`retry ${message.id}`) };
      if (name === '@/utils') return { logger: { error: () => {} } };
      return require(name);
    },
  });
  const reaction = {
    emoji: { name: emoji },
    me,
    message: { id: 'm1', author: { id: 'author' } },
    users: {
      remove: async (id) => {
        if (id !== 'bot' && !canRemoveOthers) throw new Error('missing permissions');
        calls.push(`remove ${id}`);
      },
    },
  };
  const handler = new exports.AiRetryHandler({ user: { id: 'bot' } });
  return { run: (userId = 'author') => handler.handle(reaction, { id: userId }), calls };
}

test('the author pressing the hourglass clears it and sends the mention again', async () => {
  const f = setup();
  await f.run();
  assert.deepEqual(f.calls, ['remove author', 'remove bot', 'retry m1']);
});

test('retries even when the bot cannot remove the reaction of the author', async () => {
  const f = setup({ canRemoveOthers: false });
  await f.run();
  assert.deepEqual(f.calls, ['remove bot', 'retry m1']);
});

test('ignores other users, other emojis and hourglasses the bot did not add', async () => {
  for (const [options, userId] of [
    [{}, 'someone'],
    [{ emoji: '👽' }, 'author'],
    [{ me: false }, 'author'],
  ]) {
    const f = setup(options);
    await f.run(userId);
    assert.deepEqual(f.calls, []);
  }
});
