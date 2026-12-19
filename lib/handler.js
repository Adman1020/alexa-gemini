import { SkillRequestSignatureVerifier, TimestampVerifier } from 'ask-sdk-express-adapter';
import { buildSkill } from './skill.js';

const realVerify = async (body, headers) => {
  await new SkillRequestSignatureVerifier().verify(body, headers);
  await new TimestampVerifier().verify(body);
};

/**
 * Turns an incoming web Request from Alexa into a Response.
 * Every request is checked to really come from Amazon (signature + timestamp), and from your skill.
 */
export async function handleAlexa(request, cfg, { verify = realVerify, fetchImpl } = {}) {
  const body = await request.text();
  const headers = Object.fromEntries(request.headers);

  try {
    await verify(body, headers);
  } catch (err) {
    console.error('[rejected]', err.message);
    return new Response('Request could not be verified as coming from Alexa', { status: 400 });
  }

  if (!cfg.apiKey) {
    return speakOnly('This skill is not set up yet. Add your Gemini API key as GEMINI_API_KEY in Vercel, then redeploy.');
  }
  if (!cfg.skillId) {
    return speakOnly('This skill is not set up yet. Add your Alexa skill ID as ALEXA_SKILL_ID in Vercel, then redeploy.');
  }

  try {
    const envelope = JSON.parse(body);
    const result = await buildSkill(cfg, { fetchImpl }).invoke(envelope);
    return Response.json(result);
  } catch (err) {
    console.error('[skill]', err.message);
    return new Response('Bad request', { status: 400 });
  }
}

function speakOnly(text) {
  return Response.json({
    version: '1.0',
    response: { outputSpeech: { type: 'PlainText', text }, shouldEndSession: true },
  });
}
