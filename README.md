# prompt-token-meter

> Blazing fast zero-dependency token estimator and budget calculator for OpenAI, Claude, and Gemini prompt engineering without bulky WASM or BPE table binaries.

[![npm version](https://img.shields.io/npm/v/prompt-token-meter.svg)](https://www.npmjs.com/package/prompt-token-meter)
[![npm downloads](https://img.shields.io/npm/dm/prompt-token-meter.svg)](https://www.npmjs.com/package/prompt-token-meter)
[![CI](https://github.com/vjymisal0/prompt-token-meter/actions/workflows/ci.yml/badge.svg)](https://github.com/vjymisal0/prompt-token-meter/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

## Why prompt-token-meter?

Full BPE tokenizers like `tiktoken` or `@anthropic-ai/tokenizer` require massive 10MB–25MB WASM binary tables that bloat Lambda, Cloudflare Workers, and frontend bundles.

`prompt-token-meter`:
- ⚡ **Zero dependencies** (one small source file).
- 🏎️ **Runs anywhere**: Edge runtime, Cloudflare Workers, Node.js, Bun, Browser.
- 🎯 **Close estimates**: Sub-word regex token boundary detection. On five sample files (prose, code, JSON, YAML) it came out 3% to 13% above OpenAI's `o200k_base` tokenizer.
- 💬 **Chat Completion message support**: Estimates role framing and system overhead tokens.

## Installation

```bash
npm install prompt-token-meter
# or
pnpm add prompt-token-meter
```

## Quick Start

### 1. Estimate Tokens for Text

```javascript
import { estimateTokens } from 'prompt-token-meter';

const text = "Explain quantum computing in simple terms.";
const tokens = estimateTokens(text, 'gpt-6.2-sol');
console.log(tokens); // 11 (estimate)
```

### 2. Estimate Chat Completion Array

```javascript
import { estimateChatTokens } from 'prompt-token-meter';

const messages = [
  { role: 'system', content: 'You are a senior TypeScript architect.' },
  { role: 'user', content: 'How do I build a micro-frontend architecture?' }
];

const result = estimateChatTokens(messages, 'claude-opus-5-6');
console.log(result);
/*
{
  totalTokens: 47,
  messagesTokens: 44,
  overheadTokens: 3,
  breakdown: [
    { index: 0, role: 'system', tokens: 20 },
    { index: 1, role: 'user', tokens: 24 }
  ]
}
*/
```

### 3. Check Token Budget Before API Calls

```javascript
import { checkTokenLimit } from 'prompt-token-meter';

const status = checkTokenLimit(promptText, 4096, 'gpt-6.2-sol');
if (!status.withinLimit) {
  console.warn(`Prompt exceeds budget! Used: ${status.tokens}, Limit: 4096`);
}
```

## Supported Models

- **OpenAI:** `gpt-6.3-astra`, `gpt-6.2-sol`, `gpt-6.1-terra`, `gpt-6-luna`, `gpt-5`, `gpt-4.1`, `gpt-4o`, `gpt-4`, `gpt-3.5-turbo`
- **Anthropic:** `claude-fable-5-2`, `claude-opus-5-6`, `claude-sonnet-5-6`, `claude-haiku-5-5`, `claude-opus-4-7`, `claude-opus-4-6`, `claude-sonnet-4-6`, `claude-haiku-4-5`, `claude-3-5-sonnet`, `claude-3-opus`, `claude-3-haiku`
- **Google:** `gemini-4-carbon`, `gemini-4-neon`, `gemini-4-hydrogen`, `gemini-helium`, `gemini-3.8-flash`, `gemini-3.5-flash-lite`, `gemini-2.0-flash`, `gemini-1.5-pro`, `gemini-1.5-flash`

Other OpenAI, Claude and Gemini IDs, including dated snapshots and provider prefixes such as `openai/`, use the settings of their model family. Any other name uses the `gpt-4o` settings and logs one warning.

### Accuracy

These are estimates, so leave headroom near a hard limit.

- **Claude:** models from Opus 4.7 on use a tokenizer that yields about 30% more tokens. The estimate applies a flat 1.3 multiplier, and the real increase depends on the content.
- **GPT-6:** OpenAI has not published the encoding. The estimate assumes the one GPT-4o and GPT-5 use.
- **Exact counts:** use the provider's own token counting API.

## License

MIT

## Support

[Sponsor this project on GitHub](https://github.com/sponsors/vjymisal0) or [buy me a coffee](https://buymeacoffee.com/vjymisal0).
