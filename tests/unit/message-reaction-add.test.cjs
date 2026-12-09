require('../helpers/register-typescript.cjs');
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { runInNewContext } = require('node:vm');
const { transformSync } = require('@swc/core');

const { code } = transformSync(readFileSync('src/events/discord/messageReactionAdd.ts', 'utf8'), {
  swcrc: false,
  jsc: { parser: { syntax: 'typescript' }, target: 'es2022' },
  module: { type: 'commonjs' },
});

test('handlers get the fetched reaction when the message was not cached', async () => {
  const seen = [];
  class Handler {
    handle(reaction) {
      seen.push(reaction.me);
    }
  }
  const exports = {};
  runInNewContext(code, {
    exports,
    require: () => ({
      AiRetryHandler: Handler,
      AttendanceReactionHandler: Handler,
      EventHandler: Handler,
      FootballRefreshHandler: Handler,
    }),
  });

  const emoji = { id: null, name: '⏳' };
  const fetched = { emoji, me: true, partial: false, message: { guild: {} } };
  const message = {
    partial: true,
    guild: {},
    fetch: async () => ({ reactions: { cache: new Map([['⏳', fetched]]) } }),
  };
  await exports.execute({}, { emoji, me: false, partial: true, message }, { bot: false });

  assert.deepEqual(seen, [true, true, true, true]);
});
