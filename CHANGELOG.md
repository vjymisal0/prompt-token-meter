# Changelog

## 1.2.0

- `checkTokenLimit` is stricter: it now throws a `TypeError` when the input is not a string or an array of messages. Before, a single message object or a whole request body counted as 0 tokens, so the check always passed. `null` and `undefined` still count as empty text.
- A bare string inside a messages array is now counted as its text. Before, any such string counted as 1 token, however long.
- A message with `null` or missing `content`, such as an assistant message that only calls a tool, no longer counts 1 token for content it does not have. Its total is now the same as for an empty string.
- `usagePercent` is now 0 to 100 for a limit of zero or less. Before, it could be `NaN` or negative.
- README: corrected the size given for other tokenizers, and added measured errors for other languages, emoji and message parts.

## 1.1.0

- Added current models: GPT-6.3 Astra, GPT-6.2 Sol, GPT-6.1 Terra, GPT-6 Luna, GPT-5, GPT-4.1, Claude Fable 5.2, Opus 5.6, Sonnet 5.6, Haiku 5.5, Opus 4.7, Opus 4.6, Sonnet 4.6, Haiku 4.5, and the Gemini 4 and Gemini 3 models.
- Claude models from Opus 4.7 on now count about 30% more tokens, to match their newer tokenizer. Before, they used the `gpt-4o` settings and came out too low.
- Unlisted IDs use the settings of their model family. This changes estimates for IDs such as `gpt-4-turbo` and `claude-3-7-sonnet`, which used the `gpt-4o` settings before.
- A name from no known family still uses the `gpt-4o` settings, and now logs one warning.
- Estimates for the models listed in 1.0.5 are unchanged.

## 1.0.5

- LICENSE and README follow the package standard.
- CI tests Node 18, 20, 22 and 24.

## 1.0.4

- Set the npm `author` field to Vijay Misal (https://github.com/vjymisal0).

## 1.0.1

- Fixed `require()` failing with `ERR_PACKAGE_PATH_NOT_EXPORTED`: the exports map only had an `import` condition. It now uses `default`, so CommonJS callers on Node 20.19+ / 22.12+ can `require()` the package. ESM imports are unchanged.
- Exposed `./package.json` in the exports map.

## 1.0.0

- Initial release.
