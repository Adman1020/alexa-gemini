import { test } from 'node:test';
import assert from 'node:assert/strict';
import { stripMarkdown, truncateAtSentence, escapeXml, toSpeech } from '../lib/speech.js';

test('stripMarkdown removes formatting, links, code and bullets', () => {
  const md = '# Title\n\n- **Bold** point\n- see [docs](https://x.io/a)\n\n```js\nconst a = 1;\n```\nUse `npm i`.';
  const out = stripMarkdown(md);
  assert.ok(!/[#*`\[\]]/.test(out), out);
  assert.ok(!out.includes('https'), out);
  assert.ok(!out.includes('const a'), out);
  assert.ok(out.includes('Bold point'));
  assert.ok(out.includes('docs'));
});

test('truncateAtSentence cuts on a sentence boundary', () => {
  const t = 'First sentence is here. Second sentence is also here. Third one goes on and on.';
  const out = truncateAtSentence(t, 60);
  assert.equal(out, 'First sentence is here. Second sentence is also here.');
});

test('truncateAtSentence leaves short text alone', () => {
  assert.equal(truncateAtSentence('Short.', 100), 'Short.');
});

test('escapeXml neutralises SSML-breaking characters', () => {
  const out = escapeXml('Tom & Jerry <b>"hi"</b> it\'s');
  assert.ok(!/[<>]/.test(out));
  assert.ok(!out.includes('&') || /&(quot|apos);/.test(out));
});

test('toSpeech end-to-end', () => {
  const out = toSpeech('**Yes.** It costs £5 & is cheap.', 100);
  assert.equal(out, 'Yes. It costs £5 and is cheap.');
});
