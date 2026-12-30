import test from 'node:test';
import assert from 'node:assert/strict';
import { estimateTokens, estimateChatTokens, checkTokenLimit, MODEL_CONFIGS } from '../src/index.js';

test('estimateTokens - Basic strings', () => {
  assert.equal(estimateTokens(''), 0);
  assert.equal(estimateTokens(null), 0);
  assert.equal(estimateTokens('hello world'), 2);
  assert.ok(estimateTokens('The quick brown fox jumps over the lazy dog.') >= 9);
});

test('estimateTokens - Code snippet', () => {
  const code = `
    function calculateSum(a, b) {
      return a + b;
    }
  `;
  const count = estimateTokens(code);
  assert.ok(count >= 10 && count <= 30);
});

test('estimateTokens - CJK glyphs', () => {
  const zh = '你好世界';
  const count = estimateTokens(zh);
  // In tokenizers, 4 Chinese characters are approximately 4-6 tokens
  assert.ok(count >= 4 && count <= 8);
});

test('estimateChatTokens', () => {
  const messages = [
    { role: 'system', content: 'You are a helpful coding assistant.' },
    { role: 'user', content: 'How do I sort an array in JavaScript?' }
  ];

  const result = estimateChatTokens(messages, 'gpt-4o');
  assert.ok(result.totalTokens > 0);
  assert.ok(result.messagesTokens > 0);
  assert.equal(result.overheadTokens, 3);
  assert.equal(result.breakdown.length, 2);
  assert.equal(result.breakdown[0].role, 'system');
  assert.equal(result.breakdown[1].role, 'user');
});

test('checkTokenLimit', () => {
  const text = 'Hello world, checking limits.';
  const res = checkTokenLimit(text, 100);
  assert.equal(res.withinLimit, true);
  assert.ok(res.remaining > 80);
  assert.ok(res.usagePercent < 20);

  const overflow = checkTokenLimit(text, 2);
  assert.equal(overflow.withinLimit, false);
});

test('MODEL_CONFIGS keeps earlier models and lists current ones', () => {
  for (const id of [
    'gpt-4o', 'claude-3-5-sonnet', 'gemini-1.5-pro',
    'gpt-6.3-astra', 'gpt-6.2-sol', 'claude-opus-5-6', 'claude-sonnet-5-6', 'claude-haiku-5-5',
    'gemini-4-carbon', 'gemini-helium'
  ]) {
    assert.ok(MODEL_CONFIGS[id], id);
  }
});

const PROSE = 'Understanding tokenization matters because providers charge separately for input and output. '.repeat(20);

test('Claude models from Opus 4.7 on count about 30% more tokens', () => {
  const ratio = estimateTokens(PROSE, 'claude-opus-5-6') / estimateTokens(PROSE, 'claude-opus-4-6');
  assert.ok(ratio > 1.29 && ratio < 1.31, String(ratio));
});

test('Unlisted IDs use the settings of their model family without a warning', (t) => {
  const warn = t.mock.method(console, 'warn', () => {});
  const families = {
    'claude-opus-5-6': ['claude-opus-5-5', 'claude-opus-4-8', 'claude-opus-4.7', 'claude-fable-5', 'us.anthropic.claude-sonnet-5-6', 'claude-opus-10'],
    'claude-opus-4-6': ['claude-sonnet-4-5-20250929', 'claude-opus-4-20250514', 'claude-3-7-sonnet-20250219', 'claude-2.1', 'claude-haiku-4-5@20251001'],
    'gpt-4o': ['gpt-4o-mini', 'gpt-5.1-codex', 'openai/gpt-6-luna', 'gpt-4.1-mini', 'o3-mini', 'openai/o1'],
    'gpt-4': ['gpt-4-turbo', 'gpt-4-0613'],
    'gpt-3.5-turbo': ['gpt-3.5-turbo-0125', 'gpt-35-turbo'],
    'gemini-4-carbon': ['models/gemini-3.6-flash', 'gemini-2.5-pro']
  };
  const messages = [{ role: 'user', content: PROSE }];
  for (const [family, ids] of Object.entries(families)) {
    for (const id of ids) {
      assert.deepEqual(estimateChatTokens(messages, id), estimateChatTokens(messages, family), id);
    }
  }
  assert.equal(warn.mock.callCount(), 0);
});

test('Unknown models fall back to gpt-4o and warn once', (t) => {
  const warn = t.mock.method(console, 'warn', () => {});
  assert.equal(estimateTokens(PROSE, 'some-local-model'), estimateTokens(PROSE, 'gpt-4o'));
  estimateChatTokens([{ role: 'user', content: PROSE }], 'some-local-model');
  assert.equal(warn.mock.callCount(), 1);
  assert.match(warn.mock.calls[0].arguments[0], /some-local-model/);
  assert.ok(Number.isFinite(estimateTokens(PROSE, 'constructor')));
});

test('checkTokenLimit rejects input it cannot count instead of passing it', () => {
  const message = { role: 'user', content: 'word '.repeat(5000) };
  for (const input of [message, { messages: [message] }, 42, new String('hello')]) {
    assert.throws(() => checkTokenLimit(input, 10), { name: 'TypeError', message: /string or an array of messages/ });
  }
  assert.equal(checkTokenLimit(null, 10).tokens, 0);
  assert.equal(checkTokenLimit(undefined, 10).tokens, 0);
});

test('A bare string in a messages array is counted as its text', () => {
  const text = 'word '.repeat(5000);
  assert.deepEqual(estimateChatTokens([text]), estimateChatTokens([{ role: 'user', content: text }]));
  assert.equal(checkTokenLimit([text], 10).withinLimit, false);
});

test('Missing content counts the same as empty content', () => {
  const empty = estimateChatTokens([{ role: 'assistant', content: '' }]);
  assert.deepEqual(estimateChatTokens([{ role: 'assistant', content: null }]), empty);
  assert.deepEqual(estimateChatTokens([{ role: 'assistant' }]), empty);
});

test('usagePercent stays between 0 and 100 when the limit is zero or negative', () => {
  assert.equal(checkTokenLimit('', 0).usagePercent, 0);
  assert.equal(checkTokenLimit('hello world', 0).usagePercent, 100);
  assert.equal(checkTokenLimit('hello world', -5).usagePercent, 100);
});
