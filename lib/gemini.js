export class GeminiError extends Error {
  constructor(message, kind) {
    super(message);
    this.kind = kind; // 'timeout' | 'http' | 'empty' | 'network' | 'quota' | 'key' | 'model'
  }
}

/**
 * Ask Gemini (native generateContent API).
 * history: [{ role: 'user' | 'assistant', content: string }]
 */
export async function askGemini(history, { apiKey, model, timeoutMs, maxOutputTokens, system }, fetchImpl = fetch) {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetchImpl(url, {
      method: 'POST',
      signal: controller.signal,
      headers: { 'content-type': 'application/json', 'x-goog-api-key': apiKey },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: system }] },
        contents: history.map((m) => ({ role: m.role === 'assistant' ? 'model' : 'user', parts: [{ text: m.content }] })),
        generationConfig: { maxOutputTokens },
      }),
    });
    if (!res.ok) {
      const body = (await res.text().catch(() => '')).slice(0, 300);
      const kind = res.status === 429 ? 'quota' : res.status === 404 ? 'model' : res.status === 400 || res.status === 401 || res.status === 403 ? 'key' : 'http';
      throw new GeminiError(`Gemini HTTP ${res.status}: ${body}`, kind);
    }
    const data = await res.json();
    const parts = data?.candidates?.[0]?.content?.parts || [];
    const text = parts.filter((p) => !p.thought && typeof p.text === 'string').map((p) => p.text).join('').trim();
    if (!text) throw new GeminiError(`Gemini returned no text (finishReason ${data?.candidates?.[0]?.finishReason})`, 'empty');
    return text;
  } catch (err) {
    if (err instanceof GeminiError) throw err;
    if (err?.name === 'AbortError') throw new GeminiError('Gemini timed out', 'timeout');
    throw new GeminiError(`Gemini network error: ${err?.message}`, 'network');
  } finally {
    clearTimeout(timer);
  }
}
