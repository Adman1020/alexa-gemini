/** All settings come from environment variables (set them in Vercel: Project > Settings > Environment Variables). */

export const DEFAULT_MODEL = 'gemini-flash-lite-latest';

export function systemPrompt(locale) {
  return [
    'You are Gemini, answering through an Alexa smart speaker.',
    'Your reply is spoken aloud, so use plain sentences only: no markdown, no lists, no code, no URLs, no emoji.',
    'Be direct and brief: usually one to three sentences, answer first.',
    `The listener's language and region is ${locale || 'en-US'}: use matching spelling, units and currency.`,
    'The question was transcribed from speech and may contain recognition errors; infer the most likely meaning.',
    'You have no live information such as the current time, weather or news, and cannot control devices, set timers or play music. If asked, say so briefly and suggest asking Alexa directly.',
  ].join(' ');
}

export function loadConfig(env = process.env) {
  return {
    apiKey: (env.GEMINI_API_KEY || '').trim(),
    model: (env.GEMINI_MODEL || DEFAULT_MODEL).trim(),
    skillId: (env.ALEXA_SKILL_ID || '').trim(),
    timeoutMs: 6500,
    maxOutputTokens: 1024,
    maxSpeechChars: 700,
  };
}
