// The editorial design (white layout, red name tab, serif headlines).
// Renders every fact from content/site.json; only layout lives here.
//
// opts.variant: 'agent' (the version served to AI agents) or 'human'
// opts.root:    relative path back to the site root ('' or '../'), so the
//               page works both on a domain root and under GitHub Pages' /repo/
// opts.base:    absolute site URL, used for canonical and JSON-LD

import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT, FILES, esc, mailto, toJsonLd } from '../../scripts/lib.mjs';

const css = readFileSync(join(ROOT, 'templates/editorial/style.css'), 'utf8');
const heroSvg = readFileSync(join(ROOT, 'templates/editorial/hero.svg'), 'utf8');

const extraCss = `
.versions{font-size:14px;color:var(--mute)}
.versions a{color:var(--mute)}
.agentnote{background:var(--panel);border-bottom:1px solid var(--hair);font-size:15px;padding:10px max(5vw,16px)}
.agentnote p{max-width:1240px;margin:0 auto}`;

export function render(c, { variant, root, base }) {
  const isAgent = variant === 'agent';
  const jsonLd = JSON.stringify(toJsonLd(c, base)).replace(/</g, '\\u003c');
  const stack = c.stack.groups.map((g) =>
    `<div><h3>${esc(g.name)}</h3><div class="chips">${g.items.map((x) => `<span>${esc(x)}</span>`).join('')}</div></div>`).join('\n');

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(c.name)} | ${esc(c.tagline)}</title>
<meta name="description" content="${esc(c.summary)}">
<link rel="canonical" href="${esc(base)}">
<link rel="alternate" type="text/markdown" href="${root}${FILES.markdown}" title="${esc(c.name)} as Markdown">
<link rel="alternate" type="application/json" href="${root}${FILES.json}" title="${esc(c.name)} as JSON">
<link rel="help" type="text/plain" href="${root}${FILES.llms}" title="llms.txt">
<meta property="og:title" content="${esc(c.name)} | ${esc(c.tagline)}">
<meta property="og:description" content="We join your team and ship the AI that runs your operations: ${esc(c.services.items.map((s) => s.name).join(', '))}.">
<meta property="og:type" content="website">
<meta property="og:url" content="${esc(base)}">
<meta name="theme-color" content="#e3120b">
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' fill='%23e3120b'/%3E%3Ccircle cx='32' cy='32' r='12' fill='%23fff'/%3E%3C/svg%3E">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Source+Serif+4:opsz,wght@8..60,500;8..60,600;8..60,700&family=Inter:wght@400;500;600&display=swap" rel="stylesheet">
<script type="application/ld+json">${jsonLd}</script>
<style>
${css}${extraCss}
</style>
</head>
<body>
${isAgent ? `<aside class="agentnote" aria-label="About this page"><p>This is the ${esc(c.name)} site for AI agents and tools: the same facts as the <a href="${root || './'}">website for people</a>, also as <a href="${root}${FILES.markdown}">Markdown</a>, <a href="${root}${FILES.json}">JSON</a> and <a href="${root}${FILES.llms}">llms.txt</a>.</p></aside>\n` : ''}
<header>
<nav aria-label="Main">
<a class="tab" href="#top">One Tap<br>Solution</a>
<div class="links">
<a href="#how">How we work</a>
<a href="#work">Work</a>
<a href="#services">Services</a>
<a href="#stack">Stack</a>
<a href="#contact">Contact</a>
</div>
</nav>
</header>

<main id="top">
<section class="band">
<div class="wrap hero">
<div>
<h1>${esc(c.hero.title)}</h1>
<p class="lede">${esc(c.hero.lede)}</p>
<div class="ctas">
<a class="btn main" href="#contact">${esc(c.hero.primaryCta)}</a>
<a class="btn" href="#work">${esc(c.hero.secondaryCta)}</a>
</div>
<p class="who">Led by <b>${esc(c.founder.name)}</b>, ${esc(c.founder.role)}. ${esc(c.founder.note)}</p>
</div>

<figure>
${heroSvg}
</figure>
</div>
</section>

<section class="band panel" id="how">
<div class="wrap">
<div class="head">
<h2>${esc(c.how.title)}</h2>
<p class="lede">${esc(c.how.lede)}</p>
</div>
<div class="steps">
${c.how.steps.map((s) => `<div class="step"><h3>${esc(s.name)}</h3><p>${esc(s.text)}</p><p class="out"><b>You get</b> ${esc(s.youGet)}</p></div>`).join('\n')}
</div>
</div>
</section>

<section class="band" id="work">
<div class="wrap">
<div class="head">
<h2>${esc(c.work.title)}</h2>
<p class="lede">${esc(c.work.lede)}</p>
</div>
${c.work.products.map((p) => `
<article class="case">
<div>
<p class="kind">${esc(p.kind)}</p>
<h3>${esc(p.name)}</h3>
<p class="lede">${esc(p.summary)}</p>
${p.url ? `<a class="btn go" href="${esc(p.url)}" target="_blank" rel="noopener">${esc(p.urlLabel)}</a>` : ''}
</div>
<div class="pb">
<div><h4>The problem</h4><p>${esc(p.problem)}</p></div>
<div><h4>What we built</h4><p>${esc(p.built)}</p><ul>${p.features.map((f) => `<li>${esc(f)}</li>`).join('')}</ul></div>
</div>
</article>`).join('\n')}

<article class="case">
<div>
<p class="kind">${esc(c.work.example.kind)}</p>
<h3>${esc(c.work.example.title)}</h3>
<p class="lede">${esc(c.work.example.summary)}</p>
</div>
<div>
<div class="flow">
${c.work.example.steps.map((s) => `<div class="node${s.role ? ' ' + s.role : ''}"><b>${esc(s.name)}</b><span>${esc(s.text)}</span></div>`).join('\n')}
</div>
<p class="note">${esc(c.work.example.note)}</p>
</div>
</article>
</div>
</section>

<section class="band panel" id="services">
<div class="wrap">
<div class="head">
<h2>${esc(c.services.title)}</h2>
<p class="lede">${esc(c.services.lede)}</p>
</div>
<div class="svc">
${c.services.items.map((s) => `<article><h3>${esc(s.name)}</h3><p>${esc(s.text)}</p><p class="get"><b>${esc(s.detailLabel)}</b> ${esc(s.detail)}</p></article>`).join('\n')}
</div>
</div>
</section>

<section class="band" id="stack">
<div class="wrap">
<div class="head">
<h2>${esc(c.stack.title)}</h2>
<p class="lede">${esc(c.stack.lede)}</p>
</div>
<div class="stack">
${stack}
</div>
</div>
</section>

<section class="band contact" id="contact">
<div class="wrap grid">
<div>
<h2>${esc(c.contact.title)}</h2>
<p class="lede">${esc(c.contact.lede)}</p>
<p class="mail" style="margin-top:28px">${esc(c.contact.email)}</p>
<div class="ctas" style="margin-top:16px">
<a class="btn light" href="${esc(mailto(c))}">Email us</a>
<button class="btn" id="copy" type="button">Copy address</button>
</div>
<p id="copied" aria-live="polite"></p>
</div>
<ul>
${c.contact.links.map((l) => `<li><a href="${esc(l.url)}" target="_blank" rel="noopener"><b>${esc(l.name)}</b><span>${esc(l.label)}</span></a></li>`).join('\n')}
</ul>
</div>
</section>
</main>

<footer class="band" style="padding-block:24px">
<div class="wrap"><p>&copy; 2026 ${esc(c.name)}. ${esc(c.tagline)}.</p><p class="versions">For AI agents: <a href="${root}${FILES.llms}">llms.txt</a> · <a href="${root}${FILES.markdown}">Markdown</a> · <a href="${root}${FILES.json}">JSON</a></p><p>Founded by ${esc(c.founder.name)}</p></div>
</footer>

<script>
{
const msg=document.getElementById('copied');
document.getElementById('copy').addEventListener('click',async()=>{
 try{await navigator.clipboard.writeText(${JSON.stringify(c.contact.email)});msg.textContent='Address copied.'}
 catch(e){msg.textContent='Copy was blocked here. Select the address above to copy it.'}
});
}
</script>
</body>
</html>
`;
}
