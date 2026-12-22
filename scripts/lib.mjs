// Shared helpers for turning content/site.json into every published format.
// Each output (human page, agent page, Markdown, llms.txt, JSON, JSON-LD) is
// rendered from the same object, so the facts can't drift between versions.

import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

export const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');

export function loadContent() {
  return JSON.parse(readFileSync(join(ROOT, 'content/site.json'), 'utf8'));
}

// Absolute base URL of the deployed site, always ending in "/".
// SITE_URL wins; on Vercel the production domain is used; otherwise the
// GitHub Pages address.
export function siteUrl(env = process.env) {
  let url = env.SITE_URL
    || (env.VERCEL_PROJECT_PRODUCTION_URL && `https://${env.VERCEL_PROJECT_PRODUCTION_URL}/`)
    || 'https://sheikhnazmul.github.io/onetap-solution/';
  return url.endsWith('/') ? url : url + '/';
}

// Paths of the machine-readable files, relative to the site root.
export const FILES = {
  agentPage: 'agent/',
  markdown: 'index.md',
  llms: 'llms.txt',
  llmsFull: 'llms-full.txt',
  json: 'services.json',
};

export const esc = (s) => String(s)
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;');

export const mailto = (c) =>
  `mailto:${c.contact.email}?subject=${encodeURIComponent(c.contact.emailSubject)}`;

// ---------- Markdown (index.md and llms-full.txt) ----------

export function toMarkdown(c, base) {
  const L = [];
  L.push(`# ${c.name}`, '', `> ${c.summary}`, '', `**${c.tagline}.**`, '');
  L.push(`## ${c.hero.title}`, '', c.hero.lede, '');
  L.push(`Led by ${c.founder.name}, ${c.founder.role}. ${c.founder.note}`, '');

  L.push(`## ${c.how.title}`, '', c.how.lede, '');
  c.how.steps.forEach((s, i) => L.push(`${i + 1}. **${s.name}:** ${s.text} You get ${s.youGet}`));
  L.push('');

  L.push(`## ${c.work.title}`, '', c.work.lede, '');
  for (const p of c.work.products) {
    L.push(`### ${p.name}`, '', `*${p.kind}.* ${p.summary}`, '');
    if (p.url) L.push(`Live demo: ${p.url}`, '');
    L.push(`- **The problem:** ${p.problem}`, `- **What we built:** ${p.built}`);
    p.features.forEach((f) => L.push(`  - ${f}`));
    L.push('');
  }
  const ex = c.work.example;
  L.push(`### ${ex.title}`, '', `*${ex.kind}.* ${ex.summary}`, '');
  ex.steps.forEach((s, i) => L.push(`${i + 1}. **${s.name}:** ${s.text}`));
  L.push('', ex.note, '');

  L.push(`## ${c.services.title}`, '', c.services.lede, '');
  for (const s of c.services.items) {
    L.push(`### ${s.name}`, '', s.text, '', `${s.detailLabel} ${s.detail}`, '');
  }

  L.push(`## ${c.stack.title}`, '', c.stack.lede, '');
  c.stack.groups.forEach((g) => L.push(`- **${g.name}:** ${g.items.join(', ')}`));
  L.push('');

  L.push(`## Contact`, '', `**${c.contact.title}**`, '', c.contact.lede, '');
  L.push(`- **Email:** ${c.contact.email}`);
  c.contact.links.forEach((l) => L.push(`- **${l.name}:** ${l.url}`));
  L.push('');

  L.push('## Other versions of this site', '');
  L.push(`- Website for people: ${base}`);
  L.push(`- Same content as HTML for AI agents: ${base}${FILES.agentPage}`);
  L.push(`- Same content as JSON: ${base}${FILES.json}`);
  L.push(`- Index for language models: ${base}${FILES.llms}`, '');
  return L.join('\n');
}

// ---------- llms.txt (https://llmstxt.org) ----------

export function toLlmsTxt(c, base) {
  const L = [];
  L.push(`# ${c.name}`, '', `> ${c.summary}`, '');
  L.push(`${c.hero.lede} Led by ${c.founder.name}, ${c.founder.role}. ${c.founder.note}`, '');
  L.push('## Site');
  L.push(`- [Full site as Markdown](${base}${FILES.markdown}): how we work, products, services, stack and contact in one file`);
  L.push(`- [Services and contact as JSON](${base}${FILES.json}): the same facts as structured data`);
  L.push(`- [Agent page](${base}${FILES.agentPage}): the agent version of the site as HTML, with schema.org data`);
  L.push(`- [Website for people](${base}): the visual version`, '');
  L.push('## Products');
  for (const p of c.work.products) {
    L.push(p.url ? `- [${p.name}](${p.url}): ${p.summary}` : `- ${p.name}: ${p.summary}`);
  }
  L.push('', '## Services');
  c.services.items.forEach((s) => L.push(`- ${s.name}: ${s.text}`));
  L.push('', '## Contact');
  L.push(`- Email: ${c.contact.email}`);
  c.contact.links.forEach((l) => L.push(`- [${l.name}](${l.url})`));
  L.push('');
  return L.join('\n');
}

// ---------- JSON (services.json) ----------

export function toJson(c, base) {
  return {
    name: c.name,
    tagline: c.tagline,
    summary: c.summary,
    description: c.hero.lede,
    url: base,
    founder: { name: c.founder.name, role: c.founder.role, location: c.founder.location },
    howWeWork: c.how.steps.map((s) => ({ step: s.name, what: s.text, youGet: s.youGet })),
    products: c.work.products.map((p) => ({
      name: p.name, for: p.kind, summary: p.summary, problem: p.problem,
      whatWeBuilt: p.built, features: p.features, ...(p.url ? { url: p.url } : {}),
    })),
    exampleWorkflow: {
      title: c.work.example.title, summary: c.work.example.summary,
      steps: c.work.example.steps.map((s) => `${s.name}: ${s.text}`), note: c.work.example.note,
    },
    services: c.services.items.map((s) => ({ name: s.name, description: s.text, [s.detailLabel.toLowerCase().replace(/\s+/g, '_')]: s.detail })),
    stack: Object.fromEntries(c.stack.groups.map((g) => [g.name, g.items])),
    contact: { email: c.contact.email, links: c.contact.links.map(({ name, url }) => ({ name, url })) },
    versions: {
      human: base, agent: base + FILES.agentPage, markdown: base + FILES.markdown,
      json: base + FILES.json, llms: base + FILES.llms,
    },
  };
}

// ---------- schema.org JSON-LD ----------

export function toJsonLd(c, base) {
  const org = base + '#organization';
  const founder = c.contact.links.find((l) => /portfolio/i.test(l.name));
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization',
        '@id': org,
        name: c.name,
        url: base,
        description: c.summary,
        slogan: c.tagline,
        email: c.contact.email,
        sameAs: c.contact.links.filter((l) => /github|youtube/i.test(l.name)).map((l) => l.url),
        founder: { '@type': 'Person', name: c.founder.name, jobTitle: 'Founder and engineer', ...(founder ? { url: founder.url } : {}) },
        areaServed: 'Worldwide',
        knowsLanguage: ['en', 'bn'],
        makesOffer: c.services.items.map((s) => ({
          '@type': 'Offer',
          itemOffered: { '@type': 'Service', name: s.name, description: `${s.text} ${s.detailLabel} ${s.detail}`, provider: { '@id': org } },
        })),
        owns: c.work.products.map((p) => ({
          '@type': 'SoftwareApplication', name: p.name, description: p.summary,
          applicationCategory: 'BusinessApplication', ...(p.url ? { url: p.url } : {}),
        })),
      },
      { '@type': 'WebSite', '@id': base + '#website', url: base, name: c.name, publisher: { '@id': org } },
    ],
  };
}
