// Builds every version of the site from content/site.json.
//
//   node scripts/build.mjs          write the files
//   node scripts/build.mjs --check  fail if a committed file is out of date
//
// Outputs (all at the repository root, so GitHub Pages and Vercel serve them
// with no further setup):
//   index.html       website for people
//   agent/index.html the same facts as plain HTML for AI agents
//   index.md         the same facts as Markdown (also llms-full.txt)
//   llms.txt         index for language models (https://llmstxt.org)
//   services.json    the same facts as structured JSON
//   robots.txt, sitemap.xml

import { mkdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { ROOT, FILES, loadContent, siteUrl, toMarkdown, toLlmsTxt, toJson } from './lib.mjs';
import { render as editorial } from '../templates/editorial/render.mjs';
import { render as sky } from '../templates/sky/render.mjs';

// Which design renders which version. Both receive the same content object,
// so they can't show different facts; only the form differs.
const DESIGNS = {
  agent: editorial, // the original editorial page
  human: sky,       // the visual website for people
};

export function buildAll(env = process.env) {
  const c = loadContent();
  const base = siteUrl(env);
  const md = toMarkdown(c, base);
  return {
    'index.html': DESIGNS.human(c, { variant: 'human', root: '', base }),
    'agent/index.html': DESIGNS.agent(c, { variant: 'agent', root: '../', base }),
    [FILES.markdown]: md,
    [FILES.llmsFull]: md,
    [FILES.llms]: toLlmsTxt(c, base),
    [FILES.json]: JSON.stringify(toJson(c, base), null, 2) + '\n',
    'robots.txt': `User-agent: *\nAllow: /\n\nSitemap: ${base}sitemap.xml\n`,
    'sitemap.xml': `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n<url><loc>${base}</loc></url>\n</urlset>\n`,
  };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const check = process.argv.includes('--check');
  // --check compares against the committed GitHub Pages build.
  const out = buildAll(check ? {} : process.env);
  const stale = [];
  for (const [rel, body] of Object.entries(out)) {
    const path = join(ROOT, rel);
    if (check) {
      if (!existsSync(path) || readFileSync(path, 'utf8') !== body) stale.push(rel);
    } else {
      mkdirSync(dirname(path), { recursive: true });
      writeFileSync(path, body);
    }
  }
  if (check && stale.length) {
    console.error(`Out of date, run "node scripts/build.mjs": ${stale.join(', ')}`);
    process.exit(1);
  }
  console.log(check ? 'All generated files are up to date.' : `Wrote ${Object.keys(out).length} files for ${process.env.SITE_URL || siteUrl()}`);
}
