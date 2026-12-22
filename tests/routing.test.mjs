import { test } from 'node:test';
import assert from 'node:assert/strict';
import { chooseVersion, parseAccept } from '../routing/choose-version.js';
import { handle } from './local-server.mjs';

const CHROME = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';
const BROWSER_ACCEPT = 'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8';

test('browsers get the website for people', () => {
  assert.equal(chooseVersion({ userAgent: CHROME, accept: BROWSER_ACCEPT }), 'human');
  assert.equal(chooseVersion({}), 'human');
  assert.equal(chooseVersion({ userAgent: 'curl/8.5.0', accept: '*/*' }), 'human');
});

test('search engines get the same page as people', () => {
  for (const ua of [
    'Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)',
    'Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko; compatible; bingbot/2.0; +http://www.bing.com/bingbot.htm) Chrome/116.0.1938.76 Safari/537.36',
  ]) assert.equal(chooseVersion({ userAgent: ua, accept: BROWSER_ACCEPT }), 'human', ua);
});

test('AI agents and AI crawlers get the agent version', () => {
  for (const ua of [
    'Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko; compatible; GPTBot/1.2; +https://openai.com/gptbot)',
    'Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko); compatible; ChatGPT-User/1.0; +https://openai.com/bot',
    'Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko; compatible; ClaudeBot/1.0; +claudebot@anthropic.com)',
    'Claude-User/1.0',
    'Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko; compatible; PerplexityBot/1.0; +https://perplexity.ai/perplexitybot)',
    'meta-externalagent/1.1 (+https://developers.facebook.com/docs/sharing/webmasters/crawler)',
  ]) assert.equal(chooseVersion({ userAgent: ua, accept: BROWSER_ACCEPT }), 'agent', ua);
});

test('Accept header asks for Markdown or JSON', () => {
  assert.equal(chooseVersion({ accept: 'text/markdown' }), 'markdown');
  assert.equal(chooseVersion({ accept: 'text/markdown, text/html;q=0.9, */*;q=0.1' }), 'markdown');
  assert.equal(chooseVersion({ accept: 'text/html, text/markdown;q=0.5' }), 'human');
  assert.equal(chooseVersion({ accept: 'application/json' }), 'json');
  assert.equal(chooseVersion({ accept: 'text/html, application/json;q=0.9' }), 'human');
  assert.equal(chooseVersion({ userAgent: 'ClaudeBot/1.0', accept: 'text/markdown' }), 'markdown');
});

test('?view= overrides detection', () => {
  assert.equal(chooseVersion({ userAgent: CHROME, view: 'agent' }), 'agent');
  assert.equal(chooseVersion({ userAgent: 'GPTBot/1.2', view: 'human' }), 'human');
  assert.equal(chooseVersion({ view: 'nonsense', userAgent: CHROME }), 'human');
});

test('parseAccept ignores wildcards and reads q', () => {
  assert.deepEqual(parseAccept('text/html;q=0.8, */*'), { 'text/html': 0.8 });
});

const get = (path, headers = {}) => handle(new Request('http://x' + path, { headers }));

test('end to end through the middleware', async () => {
  let r = await get('/', { 'user-agent': CHROME, accept: BROWSER_ACCEPT });
  assert.equal(r.headers.get('x-site-version'), 'human');
  assert.match(await r.text(), /<html/);

  r = await get('/', { 'user-agent': 'GPTBot/1.2' });
  assert.equal(r.headers.get('x-site-version'), 'agent');
  assert.match(await r.text(), /site for AI agents and tools/);

  r = await get('/', { accept: 'text/markdown' });
  assert.match(r.headers.get('content-type'), /markdown/);
  assert.match(await r.text(), /^# One Tap Solution/);

  r = await get('/?view=json');
  assert.equal(JSON.parse(await r.text()).name, 'One Tap Solution');

  r = await get('/llms.txt', { 'user-agent': 'GPTBot/1.2' });
  assert.equal(r.status, 200);
  assert.equal(r.headers.get('x-site-version'), 'human'); // files are served as is
});
