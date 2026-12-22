// Decides which version of the home page a request gets.
// Pure function, no platform APIs, so it is unit tested and reusable on
// Vercel, a Cloudflare Worker or any other edge runtime.
//
// Returns one of:
//   'human'    the visual website (default for browsers and search engines)
//   'agent'    the agent page (agent/index.html)
//   'markdown' index.md
//   'json'     services.json

// AI agents and AI crawlers that announce themselves in User-Agent.
// Search engine crawlers (Googlebot, Bingbot, ...) are deliberately NOT here:
// they get the same page as people, so search results match what people see.
export const AI_AGENT_PATTERN = new RegExp([
  'GPTBot', 'ChatGPT-User', 'OAI-SearchBot',
  'ClaudeBot', 'Claude-User', 'Claude-SearchBot', 'Claude-Web', 'anthropic-ai',
  'PerplexityBot', 'Perplexity-User',
  'Google-CloudVertexBot',
  'meta-externalagent', 'meta-externalfetcher',
  'MistralAI-User', 'DuckAssistBot', 'cohere-ai', 'YouBot',
  'Amazonbot', 'CCBot', 'Bytespider', 'Diffbot',
].map((s) => s.replace(/[-]/g, '\\-')).join('|'), 'i');

const MARKDOWN_TYPES = ['text/markdown', 'text/x-markdown'];
const JSON_TYPES = ['application/json', 'application/ld+json'];

// Parses an Accept header into { type: q }. Wildcards are ignored, since
// "*/*" says nothing about which version the client wants.
export function parseAccept(header) {
  const out = {};
  for (const part of String(header || '').split(',')) {
    const [type, ...params] = part.trim().toLowerCase().split(';').map((s) => s.trim());
    if (!type || type.includes('*')) continue;
    let q = 1;
    for (const p of params) {
      const m = /^q=([0-9.]+)$/.exec(p);
      if (m) q = Math.min(1, Math.max(0, Number(m[1]) || 0));
    }
    out[type] = Math.max(out[type] ?? 0, q);
  }
  return out;
}

const best = (accept, types) => Math.max(0, ...types.map((t) => accept[t] ?? 0));

export function chooseVersion({ userAgent = '', accept = '', view = '' } = {}) {
  // Explicit choice, for testing and for anyone who wants the other version.
  if (['human', 'agent', 'markdown', 'json'].includes(view)) return view;

  // A client that asks for Markdown or JSON over HTML gets it, whoever it is.
  const a = parseAccept(accept);
  const html = Math.max(a['text/html'] ?? 0, a['application/xhtml+xml'] ?? 0);
  const md = best(a, MARKDOWN_TYPES);
  const json = best(a, JSON_TYPES);
  if (md > 0 && md >= html && md >= json) return 'markdown';
  if (json > 0 && json > html) return 'json';

  if (AI_AGENT_PATTERN.test(userAgent)) return 'agent';
  return 'human';
}

// Where each version lives, relative to the site root.
export const TARGETS = {
  agent: '/agent/',
  markdown: '/index.md',
  json: '/services.json',
};
