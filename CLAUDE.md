# CLAUDE.md

Public, beginner-friendly Alexa skill: "Alexa, ask Gemini ...". Free Gemini API key + free Vercel Hobby hosting. `README.md` is the user guide; keep it simple and keep it in step with the code.

## Layout
- `api/alexa.js`: the Vercel function (GET = status page, POST = Alexa requests)
- `lib/handler.js`: Amazon signature + timestamp verification, missing-setting messages
- `lib/skill.js`: intent handlers; `QUERY_INTENT_PREFIXES` must match `interaction-model.json` (a test enforces it)
- `lib/gemini.js`: native Gemini `generateContent` client
- `lib/config.js`: env vars (`GEMINI_API_KEY`, `ALEXA_SKILL_ID`, optional `GEMINI_MODEL`) and the system prompt
- `lib/speech.js`: markdown to speech-safe text
- `interaction-model.json`: pasted by users into the Alexa console JSON editor (works for any English locale)

## Commands
`npm install`, `npm test` (node:test, fake Gemini, no network)

## Notes
- Plain JavaScript ES modules, no build step, so users never need a toolchain.
- Alexa-hosted skills can't be created since 2026-12-08, hence Vercel.
- Never log request bodies or API keys.
- Verified end to end (2026-12-19): the README was followed from scratch on a phone, deployed via the Vercel button, and works on a real Echo.
