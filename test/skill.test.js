import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { handleAlexa } from '../lib/handler.js';
import { QUERY_INTENT_PREFIXES } from '../lib/skill.js';

const SKILL_ID = 'amzn1.ask.skill.test';
const cfg = { apiKey: 'test-key', model: 'gemini-test', skillId: SKILL_ID, timeoutMs: 1000, maxOutputTokens: 100, maxSpeechChars: 700 };
const noVerify = async () => {};

function envelope(request, { skillId = SKILL_ID, attributes = {}, isNew = true } = {}) {
  return {
    version: '1.0',
    session: { new: isNew, sessionId: 's1', application: { applicationId: skillId }, attributes, user: { userId: 'u1' } },
    context: { System: { application: { applicationId: skillId }, user: { userId: 'u1' }, apiEndpoint: 'https://api.amazonalexa.com', apiAccessToken: 'x' } },
    request: { requestId: 'r1', timestamp: new Date().toISOString(), locale: 'en-GB', ...request },
  };
}

function intent(name, query) {
  return envelope({ type: 'IntentRequest', intent: { name, slots: { query: { name: 'query', value: query } } } });
}

function post(env) {
  return new Request('https://example.vercel.app/api/alexa', { method: 'POST', body: JSON.stringify(env) });
}

function fakeGemini(reply, { status = 200, calls = [] } = {}) {
  return async (url, init) => {
    calls.push({ url, init, body: JSON.parse(init.body) });
    if (status !== 200) return new Response('{"error":"nope"}', { status });
    return Response.json({ candidates: [{ content: { parts: [{ text: reply }] }, finishReason: 'STOP' }] });
  };
}

async function run(env, opts = {}) {
  const res = await handleAlexa(post(env), { ...cfg, ...opts.cfg }, { verify: noVerify, ...opts });
  return { status: res.status, json: res.status === 200 ? await res.json() : null };
}

test('one-shot question: prefix restored, answer spoken, session ends', async () => {
  const calls = [];
  const { json } = await run(intent('WhyIntent', 'is the sky blue'), { fetchImpl: fakeGemini('Because of **Rayleigh** scattering.', { calls }) });
  assert.equal(calls[0].body.contents.at(-1).parts[0].text, 'Why is the sky blue');
  assert.match(calls[0].url, /models\/gemini-test:generateContent$/);
  assert.equal(calls[0].init.headers['x-goog-api-key'], 'test-key');
  assert.match(calls[0].body.systemInstruction.parts[0].text, /en-GB/);
  assert.equal(json.response.outputSpeech.ssml, '<speak>Because of Rayleigh scattering.</speak>');
  assert.equal(json.response.shouldEndSession, true);
});

test('after "open Gemini" the session stays open and keeps history', async () => {
  const launch = await run(envelope({ type: 'LaunchRequest' }));
  assert.match(launch.json.response.outputSpeech.ssml, /Gemini here/);
  const attributes = launch.json.sessionAttributes;

  const calls = [];
  const env = intent('WhoIsIntent', 'the king');
  env.session.attributes = attributes;
  env.session.new = false;
  const { json } = await run(env, { fetchImpl: fakeGemini('Charles the Third.', { calls }) });
  assert.equal(json.response.shouldEndSession, false);
  assert.deepEqual(json.sessionAttributes.history.map((m) => m.role), ['user', 'assistant']);
});

test('Gemini quota error gives a friendly spoken message', async () => {
  const { json } = await run(intent('AskIntent', 'anything'), { fetchImpl: fakeGemini('', { status: 429 }) });
  assert.match(json.response.outputSpeech.ssml, /free Gemini limit/);
});

test('bad API key gives a spoken hint', async () => {
  const { json } = await run(intent('AskIntent', 'anything'), { fetchImpl: fakeGemini('', { status: 403 }) });
  assert.match(json.response.outputSpeech.ssml, /API key/);
});

test('unknown model gives a spoken hint', async () => {
  const { json } = await run(intent('AskIntent', 'anything'), { fetchImpl: fakeGemini('', { status: 404 }) });
  assert.match(json.response.outputSpeech.ssml, /GEMINI_MODEL/);
});

test('missing settings are spoken instead of failing silently', async () => {
  const { json } = await run(intent('AskIntent', 'x'), { cfg: { apiKey: '' } });
  assert.match(json.response.outputSpeech.text, /GEMINI_API_KEY/);
});

test('requests from another skill are rejected', async () => {
  const env = intent('AskIntent', 'x');
  env.context.System.application.applicationId = 'amzn1.ask.skill.someone-else';
  const { status } = await run(env, { fetchImpl: fakeGemini('should not be called') });
  assert.equal(status, 400);
});

test('unsigned requests are rejected by the real verifier', async () => {
  const res = await handleAlexa(post(intent('AskIntent', 'x')), cfg, { fetchImpl: fakeGemini('no') });
  assert.equal(res.status, 400);
});

test('interaction model and code agree on intents', () => {
  const model = JSON.parse(readFileSync(new URL('../interaction-model.json', import.meta.url)));
  const lm = model.interactionModel.languageModel;
  assert.equal(lm.invocationName, 'gemini');
  const custom = lm.intents.filter((i) => !i.name.startsWith('AMAZON.')).map((i) => i.name).sort();
  assert.deepEqual(custom, Object.keys(QUERY_INTENT_PREFIXES).sort());
  for (const i of lm.intents.filter((i) => !i.name.startsWith('AMAZON.'))) {
    const prefix = QUERY_INTENT_PREFIXES[i.name].toLowerCase();
    for (const s of i.samples) {
      if (prefix) assert.ok(s.toLowerCase().startsWith(prefix) || s.toLowerCase().startsWith(prefix.replace(' is', "'s")), `${i.name}: "${s}" must start with "${prefix}"`);
    }
  }
});
