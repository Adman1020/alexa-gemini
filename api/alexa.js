import { loadConfig } from '../lib/config.js';
import { handleAlexa } from '../lib/handler.js';

/** Open this URL in a browser to check your deployment. */
export function GET() {
  const cfg = loadConfig();
  const lines = [
    'alexa-gemini is running.',
    `GEMINI_API_KEY: ${cfg.apiKey ? 'set' : 'MISSING - add it in Vercel > Settings > Environment Variables, then redeploy'}`,
    `ALEXA_SKILL_ID: ${cfg.skillId ? 'set' : 'MISSING - add it in Vercel > Settings > Environment Variables, then redeploy'}`,
    `Model: ${cfg.model}`,
    'Use this exact address as your skill endpoint in the Alexa developer console.',
  ];
  return new Response(lines.join('\n'), { headers: { 'content-type': 'text/plain; charset=utf-8' } });
}

/** Alexa sends every request here. */
export function POST(request) {
  return handleAlexa(request, loadConfig());
}
