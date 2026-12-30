// Heuristic settings per model. tokenMultiplier scales the text estimate (default 1).
export const MODEL_CONFIGS = {
  // OpenAI has not published the GPT-6 encoding; these entries assume the GPT-4o/GPT-5 one (o200k_base).
  'gpt-6.3-astra': { charToTokenRatio: 3.75, msgPadding: 3, name: 'OpenAI GPT-6.3 Astra' },
  'gpt-6.2-sol': { charToTokenRatio: 3.75, msgPadding: 3, name: 'OpenAI GPT-6.2 Sol' },
  'gpt-6.1-terra': { charToTokenRatio: 3.75, msgPadding: 3, name: 'OpenAI GPT-6.1 Terra' },
  'gpt-6-luna': { charToTokenRatio: 3.75, msgPadding: 3, name: 'OpenAI GPT-6 Luna' },
  'gpt-5': { charToTokenRatio: 3.75, msgPadding: 3, name: 'OpenAI GPT-5' },
  'gpt-4.1': { charToTokenRatio: 3.75, msgPadding: 3, name: 'OpenAI GPT-4.1' },
  'gpt-4o': { charToTokenRatio: 3.75, msgPadding: 3, name: 'OpenAI GPT-4o' },
  'gpt-4': { charToTokenRatio: 3.85, msgPadding: 4, name: 'OpenAI GPT-4' },
  'gpt-3.5-turbo': { charToTokenRatio: 3.85, msgPadding: 4, name: 'OpenAI GPT-3.5 Turbo' },

  // Claude Opus 4.7 introduced a tokenizer that yields about 30% more tokens for the same text.
  'claude-fable-5-2': { charToTokenRatio: 3.70, msgPadding: 3, tokenMultiplier: 1.3, name: 'Anthropic Claude Fable 5.2' },
  'claude-opus-5-6': { charToTokenRatio: 3.70, msgPadding: 3, tokenMultiplier: 1.3, name: 'Anthropic Claude Opus 5.6' },
  'claude-sonnet-5-6': { charToTokenRatio: 3.70, msgPadding: 3, tokenMultiplier: 1.3, name: 'Anthropic Claude Sonnet 5.6' },
  'claude-haiku-5-5': { charToTokenRatio: 3.70, msgPadding: 3, tokenMultiplier: 1.3, name: 'Anthropic Claude Haiku 5.5' },
  'claude-opus-4-7': { charToTokenRatio: 3.70, msgPadding: 3, tokenMultiplier: 1.3, name: 'Anthropic Claude Opus 4.7' },
  'claude-opus-4-6': { charToTokenRatio: 3.70, msgPadding: 3, name: 'Anthropic Claude Opus 4.6' },
  'claude-sonnet-4-6': { charToTokenRatio: 3.70, msgPadding: 3, name: 'Anthropic Claude Sonnet 4.6' },
  'claude-haiku-4-5': { charToTokenRatio: 3.70, msgPadding: 3, name: 'Anthropic Claude Haiku 4.5' },
  'claude-3-5-sonnet': { charToTokenRatio: 3.70, msgPadding: 3, name: 'Anthropic Claude 3.5 Sonnet' },
  'claude-3-opus': { charToTokenRatio: 3.70, msgPadding: 3, name: 'Anthropic Claude 3 Opus' },
  'claude-3-haiku': { charToTokenRatio: 3.70, msgPadding: 3, name: 'Anthropic Claude 3 Haiku' },

  'gemini-4-carbon': { charToTokenRatio: 3.90, msgPadding: 2, name: 'Google Gemini 4 Carbon' },
  'gemini-4-neon': { charToTokenRatio: 3.90, msgPadding: 2, name: 'Google Gemini 4 Neon' },
  'gemini-4-hydrogen': { charToTokenRatio: 3.90, msgPadding: 2, name: 'Google Gemini 4 Hydrogen' },
  'gemini-helium': { charToTokenRatio: 3.90, msgPadding: 2, name: 'Google Gemini Helium' },
  'gemini-3.8-flash': { charToTokenRatio: 3.90, msgPadding: 2, name: 'Google Gemini 3.8 Flash' },
  'gemini-3.5-flash-lite': { charToTokenRatio: 3.90, msgPadding: 2, name: 'Google Gemini 3.5 Flash-Lite' },
  'gemini-2.0-flash': { charToTokenRatio: 3.90, msgPadding: 2, name: 'Google Gemini 2.0 Flash' },
  'gemini-1.5-pro': { charToTokenRatio: 3.90, msgPadding: 2, name: 'Google Gemini 1.5 Pro' },
  'gemini-1.5-flash': { charToTokenRatio: 3.90, msgPadding: 2, name: 'Google Gemini 1.5 Flash' }
};

const DEFAULT_MODEL = 'gpt-4o';
const warnedModels = new Set();

// Maps an unlisted ID (dated snapshot, provider prefix, newer release) to the entry with the same tokenizer family.
function findFamily(model) {
  const id = model.toLowerCase();
  if (id.includes('claude')) {
    const oldTokenizer = /claude-(?:instant|v?[1-3](?!\d)|(?:opus|sonnet|haiku)-4(?![-.][78](?!\d)))/.test(id);
    return oldTokenizer ? 'claude-opus-4-6' : 'claude-opus-5-6';
  }
  if (id.includes('gemini')) return 'gemini-4-carbon';
  if (/gpt-3/.test(id)) return 'gpt-3.5-turbo';
  if (/gpt-4(?!o|\.)/.test(id)) return 'gpt-4';
  if (/gpt-\d|(?:^|[/:])o[134](?:-|$)/.test(id)) return 'gpt-4o';
  return undefined;
}

function resolveConfig(model) {
  if (Object.prototype.hasOwnProperty.call(MODEL_CONFIGS, model)) return MODEL_CONFIGS[model];

  const family = findFamily(String(model));
  if (!family && !warnedModels.has(model)) {
    warnedModels.add(model);
    console.warn(`prompt-token-meter: unknown model "${model}", using ${DEFAULT_MODEL} settings`);
  }
  return MODEL_CONFIGS[family || DEFAULT_MODEL];
}

// Standard GPT/Claude-style regex pattern that captures words with leading whitespace, punctuation, etc.
const BPE_LIKE_REGEX = /(?:[^\r\n\p{L}\p{N}]?[\p{L}]+|\p{N}{1,3}| ?[^\s\p{L}\p{N}]+[\r\n]*|\s*[\r\n]+|\s+(?!\S)|\s+)/gu;
const CJK_REGEX = /[\u4e00-\u9fa5\u3040-\u30ff\uac00-\ud7af]/u;

/**
 * Estimates token count for a piece of text without WASM binaries.
 *
 * @param {string} text
 * @param {string} [model='gpt-4o']
 * @returns {number}
 */
export function estimateTokens(text, model = 'gpt-4o') {
  if (!text || typeof text !== 'string') return 0;
  if (text.length === 0) return 0;

  const config = resolveConfig(model);

  const multiplier = config.tokenMultiplier ?? 1;

  let estimatedTokens = 0;
  const matches = text.match(BPE_LIKE_REGEX);

  if (!matches || matches.length === 0) {
    return Math.max(1, Math.ceil((text.length / config.charToTokenRatio) * multiplier));
  }

  for (const chunk of matches) {
    if (CJK_REGEX.test(chunk)) {
      // CJK characters average ~1 to 1.3 tokens per glyph
      estimatedTokens += Math.ceil(chunk.length * 1.2);
    } else {
      // Most English words under 7 chars (e.g. " hello", " world", " computer") map to a single token in BPE vocabularies
      const trimmed = chunk.trim();
      if (trimmed.length <= 6) {
        estimatedTokens += 1;
      } else {
        estimatedTokens += Math.max(1, Math.ceil(trimmed.length / config.charToTokenRatio));
      }
    }
  }

  return Math.max(1, Math.ceil(estimatedTokens * multiplier));
}

/**
 * Estimates token count for chat completion messages array:
 * [{ role: 'system' | 'user' | 'assistant', content: '...' }]
 *
 * @param {Array<{ role?: string, content: string | any }>} messages
 * @param {string} [model='gpt-4o']
 * @returns {{
 *   totalTokens: number,
 *   messagesTokens: number,
 *   overheadTokens: number,
 *   breakdown: Array<{ index: number, role: string, tokens: number }>
 * }}
 */
export function estimateChatTokens(messages, model = 'gpt-4o') {
  if (!Array.isArray(messages)) {
    return { totalTokens: 0, messagesTokens: 0, overheadTokens: 0, breakdown: [] };
  }

  const config = resolveConfig(model);
  const msgPadding = config.msgPadding;

  let messagesTokens = 0;
  const breakdown = [];

  for (let i = 0; i < messages.length; i++) {
    const msg = messages[i];
    const role = msg?.role || 'user';
    // A bare string counts as its own text. Missing content is empty text, not the JSON for it.
    const value = (typeof msg === 'string' ? msg : msg?.content) ?? '';
    const content = typeof value === 'string' ? value : JSON.stringify(value);

    const contentTokens = estimateTokens(content, model);
    const roleTokens = estimateTokens(role, model);
    const itemTokens = contentTokens + roleTokens + msgPadding;

    messagesTokens += itemTokens;
    breakdown.push({
      index: i,
      role,
      tokens: itemTokens
    });
  }

  // System base turn overhead (typically 3 tokens for assistant response framing)
  const overheadTokens = 3;
  const totalTokens = messagesTokens + overheadTokens;

  return {
    totalTokens,
    messagesTokens,
    overheadTokens,
    breakdown
  };
}

/**
 * Checks whether text or messages fit within a target token budget.
 *
 * @param {string | Array<any>} input - null and undefined count as empty text
 * @param {number} maxLimit - Token context limit
 * @param {string} [model='gpt-4o']
 * @returns {{ withinLimit: boolean, tokens: number, remaining: number, usagePercent: number }}
 * @throws {TypeError} when input is anything else, because it would count as 0 tokens and always pass
 */
export function checkTokenLimit(input, maxLimit, model = 'gpt-4o') {
  if (input != null && typeof input !== 'string' && !Array.isArray(input)) {
    throw new TypeError('checkTokenLimit: input must be a string or an array of messages');
  }

  const tokens = Array.isArray(input)
    ? estimateChatTokens(input, model).totalTokens
    : estimateTokens(input, model);

  const remaining = Math.max(0, maxLimit - tokens);
  const usagePercent = maxLimit <= 0
    ? (tokens > 0 ? 100 : 0)
    : Number(Math.min(100, (tokens / maxLimit) * 100).toFixed(2));

  return {
    withinLimit: tokens <= maxLimit,
    tokens,
    remaining,
    usagePercent
  };
}
