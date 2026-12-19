/** Turn LLM output into something safe and pleasant to speak via Alexa SSML. */

export function stripMarkdown(text) {
  return text
    .replace(/```[\s\S]*?```/g, ' ')           // fenced code blocks
    .replace(/`([^`]*)`/g, '$1')               // inline code
    .replace(/!\[[^\]]*\]\([^)]*\)/g, '')      // images
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')   // links -> label
    .replace(/https?:\/\/\S+/g, '')            // bare URLs
    .replace(/^#{1,6}\s*/gm, '')               // headings
    .replace(/^\s*[-*+]\s+/gm, '')             // bullets
    .replace(/^\s*\d+[.)]\s+/gm, '')           // numbered lists
    .replace(/(\*\*|__)(.*?)\1/g, '$2')        // bold
    .replace(/(\*|_)(.*?)\1/g, '$2')           // italics
    .replace(/\s*\n+\s*/g, '. ')               // newlines -> sentence breaks
    .replace(/\.{2,}/g, '.')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

export function truncateAtSentence(text, max) {
  if (text.length <= max) return text;
  const slice = text.slice(0, max);
  const lastStop = Math.max(slice.lastIndexOf('. '), slice.lastIndexOf('! '), slice.lastIndexOf('? '));
  if (lastStop > max * 0.5) return slice.slice(0, lastStop + 1);
  return slice.replace(/\s+\S*$/, '') + '.';
}

export function escapeXml(text) {
  return text
    .replace(/\s*&\s*/g, ' and ')
    .replace(/[<>]/g, ' ')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

/** Full pipeline: markdown -> plain -> truncated -> XML-safe. */
export function toSpeech(text, maxChars) {
  return escapeXml(truncateAtSentence(stripMarkdown(text), maxChars));
}
