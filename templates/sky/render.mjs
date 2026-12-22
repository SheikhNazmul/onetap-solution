// "Sky": the design for people. A full-width sky band on top holds the
// headline and the example workflow, drawn as a run of steps that ends on the
// one a person approves. Ink type on white below, orange only for what
// matters, an ink band for contact. Outfit for headlines, Inter for text.
// Everything on the page comes from content/site.json.
//
// Built for phones first: inline CSS, two self-hosted fonts (62 KB), no
// images, no framework, a few lines of script for the copy button.

import { FILES, esc, mailto, toJsonLd } from '../../scripts/lib.mjs';

const css = `
@font-face{font-family:"Outfit";src:url(FONT_OUTFIT) format("woff2");font-weight:600;font-display:swap}
@font-face{font-family:"Inter";src:url(FONT_INTER) format("woff2");font-weight:400 600;font-display:swap}
:root{color-scheme:light dark;
--sky:light-dark(#4fb3e8,#163e5e);--onsky:light-dark(#10223a,#eaf4fb);--onsky2:light-dark(#173a5c,#b4cde0);
--bg:light-dark(#ffffff,#0b1726);--ink:light-dark(#10223a,#e8eef5);--mute:light-dark(#4b5d73,#9fb0c3);
--line:light-dark(#dde5ee,#22344a);--tint:light-dark(#eef7fd,#102236);--card:light-dark(#ffffff,#0f1f33);
--orange:#ff7a1a;--orangeink:light-dark(#c2560a,#ff9a52);--band:light-dark(#10223a,#060f1a);--onband:#eef3f8;--onband2:#a9b9cb}
:root[data-theme=light]{color-scheme:light}:root[data-theme=dark]{color-scheme:dark}
*{box-sizing:border-box;min-width:0}
html{scroll-behavior:smooth;-webkit-text-size-adjust:100%}
body{margin:0;background:var(--bg);color:var(--ink);font:16.5px/1.6 Inter,system-ui,-apple-system,Roboto,sans-serif;overflow-x:clip}
h1,h2,h3{font-family:Outfit,Inter,system-ui,sans-serif;font-weight:600;line-height:1.05;margin:0;letter-spacing:-.01em}
h1{font-size:clamp(38px,5.6vw,66px);line-height:1.02}
h2{font-size:clamp(30px,3.6vw,46px)}
h3{font-size:clamp(22px,2.2vw,27px)}
p,ul,ol,dl,dd{margin:0}
a{color:var(--orangeink);text-underline-offset:3px}
a:focus-visible,button:focus-visible{outline:3px solid var(--orange);outline-offset:3px;border-radius:4px}
.in{max-width:1240px;margin:0 auto;padding:0 max(5vw,16px)}
.sec{padding:clamp(56px,8vw,104px) 0}
.lede{font-size:clamp(17px,1.6vw,19px);color:var(--mute);max-width:60ch}
.btn{display:inline-flex;align-items:center;justify-content:center;min-height:48px;padding:0 24px;border-radius:10px;font:600 16px/1 Inter,system-ui,sans-serif;text-decoration:none;border:0;cursor:pointer;background:var(--orange);color:#1a0d02}
.btn:hover{background:#ff8f3d}
.sky .btn,.band .btn{color:#1a0d02}
.btn.ghost,.band .btn.ghost{background:transparent;color:var(--onband);box-shadow:inset 0 0 0 2px rgba(238,243,248,.4)}
.btn.ghost:hover{box-shadow:inset 0 0 0 2px var(--onband)}

/* sky band */
.sky{background:var(--sky);color:var(--onsky)}
.sky a{color:var(--onsky)}
.bar{display:flex;align-items:center;justify-content:space-between;gap:16px;padding-top:20px;padding-bottom:20px}
.mark{display:flex;align-items:center;gap:10px;font:600 21px/1 Outfit,Inter,sans-serif;text-decoration:none}
.mark i{width:22px;height:22px;border-radius:7px;background:var(--onsky);position:relative}
.mark i::after{content:"";position:absolute;inset:7px;border-radius:50%;background:var(--orange)}
.bar nav{display:flex;gap:24px;font-size:15px;font-weight:500}
.bar nav a{text-decoration:none;padding:12px 0}
.bar nav a:hover{text-decoration:underline}
@media(max-width:720px){.bar nav{display:none}}
.hero{display:grid;grid-template-columns:minmax(0,1.1fr) minmax(0,1fr);gap:clamp(32px,5vw,72px);align-items:center;padding-top:clamp(24px,4vw,56px);padding-bottom:clamp(56px,7vw,96px)}
.hero h1{max-width:15ch}
.hero .lede{margin-top:22px;color:var(--onsky2)}
.acts{display:flex;flex-wrap:wrap;align-items:center;gap:14px 24px;margin-top:30px}
.sky .tlink{font-weight:600}
.who{margin-top:34px;font-size:15px;color:var(--onsky2);max-width:52ch}
.who b{color:var(--onsky);font-weight:600}
@media(max-width:900px){.hero{grid-template-columns:minmax(0,1fr)}}

/* the example workflow, as the hero picture */
.run{background:var(--card);color:var(--ink);border-radius:16px;padding:24px;box-shadow:0 18px 40px -18px rgba(16,34,58,.45)}
.run .kind{font-size:14px;color:var(--mute)}
.run h2{font-size:clamp(21px,2vw,24px);line-height:1.2;margin-top:4px}
.run>p.sum{font-size:15px;color:var(--mute);margin-top:8px}
.run ol{list-style:none;padding:0;margin-top:20px}
.run li{display:grid;grid-template-columns:28px minmax(0,1fr) auto;gap:0 12px;align-items:start;padding:10px 0;border-top:1px solid var(--line);opacity:0;animation:step .4s ease-out forwards;animation-delay:calc(var(--i) * .32s + .2s)}
.run li::before{content:"";width:14px;height:14px;margin:5px 0 0 7px;border-radius:50%;background:var(--line)}
.run li.ai::before{background:var(--sky)}
.run li.you{background:var(--tint);border-radius:10px;border-top-color:transparent;padding-left:0;padding-right:10px}
.run li.you::before{background:var(--orange);box-shadow:0 0 0 5px rgba(255,122,26,.22)}
.run b{display:block;font-weight:600;font-size:15.5px}
.run span{font-size:14.5px;color:var(--mute)}
.run em{font-style:normal;font-size:12.5px;font-weight:600;padding:2px 9px;border-radius:999px;background:var(--tint);color:var(--ink);align-self:center}
.run li.you em{background:var(--orange);color:#1a0d02}
.run .note{margin-top:14px;font-size:13.5px;color:var(--mute)}
@keyframes step{from{opacity:0;transform:translateY(5px)}to{opacity:1;transform:none}}

/* how: a sequence, drawn as a track */
.top{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:18px 64px;align-items:end;margin-bottom:clamp(34px,5vw,56px)}
@media(max-width:820px){.top{grid-template-columns:minmax(0,1fr)}}
.track{list-style:none;padding:0;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:32px 28px;position:relative}
.track::before{content:"";position:absolute;left:0;right:0;top:9px;height:2px;background:var(--line)}
.track li{position:relative;padding-top:38px}
.track li::before{content:"";position:absolute;top:0;left:0;width:20px;height:20px;border-radius:50%;background:var(--bg);box-shadow:inset 0 0 0 4px var(--sky)}
.track li:last-child::before{box-shadow:inset 0 0 0 4px var(--orange)}
.track p{margin-top:10px;color:var(--mute)}
.track .get{margin-top:14px;color:var(--ink);font-size:15.5px;padding-top:12px;border-top:1px solid var(--line)}
.track .get b{font-weight:600}
@media(max-width:960px){.track{grid-template-columns:repeat(2,minmax(0,1fr))}.track::before{display:none}}
@media(max-width:560px){.track{grid-template-columns:minmax(0,1fr);gap:0;padding-left:34px}.track::before{display:block;left:9px;right:auto;top:10px;bottom:10px;width:2px;height:auto}.track li{padding:0 0 30px}.track li::before{left:-34px}}

/* work */
.work{background:var(--tint)}
.prod{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.3fr);gap:26px clamp(32px,5vw,72px);padding:clamp(34px,5vw,52px) 0;border-top:1px solid var(--line)}
.prod .kind{color:var(--mute);font-weight:500;font-size:15px;margin-bottom:8px}
.prod h3{font-size:clamp(36px,4.6vw,56px)}
.prod .lede{margin-top:14px}
.prod .demo{display:inline-block;margin-top:20px;font-weight:600}
.pb{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:26px}
.pb h4{margin:0 0 8px;font-size:15px;font-weight:600}
.pb p{color:var(--mute)}
.pb ul{padding-left:20px;margin-top:10px}
.pb li{margin:6px 0}
.pb li::marker{color:var(--orange)}
.also{margin-top:10px;font-size:15px;color:var(--mute)}
@media(max-width:860px){.prod{grid-template-columns:minmax(0,1fr)}}
@media(max-width:600px){.pb{grid-template-columns:minmax(0,1fr)}}

/* services */
.svc{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:0 clamp(32px,5vw,72px)}
.svc article{padding:26px 0 30px;border-top:2px solid var(--ink)}
.svc p{margin-top:12px;color:var(--mute);max-width:56ch}
.svc .d{color:var(--ink);font-size:15.5px}
.svc .d b{font-weight:600}
@media(max-width:720px){.svc{grid-template-columns:minmax(0,1fr)}}

/* stack */
.stack{display:grid;grid-template-columns:170px minmax(0,1fr);border-top:1px solid var(--line)}
.stack dt,.stack dd{padding:14px 0;border-bottom:1px solid var(--line)}
.stack dt{font-weight:600}
.stack dd{color:var(--mute)}
@media(max-width:560px){.stack{grid-template-columns:minmax(0,1fr)}.stack dt{border-bottom:0;padding-bottom:0}.stack dd{padding-top:4px}}

/* contact */
.band{background:var(--band);color:var(--onband)}
.band .lede{color:var(--onband2)}
.band a{color:var(--onband)}
.contact .grid{display:grid;grid-template-columns:minmax(0,1.3fr) minmax(0,1fr);gap:40px clamp(40px,6vw,96px);align-items:start}
.contact h2{max-width:16ch}
.contact .lede{margin-top:18px}
.email{display:block;margin-top:30px;font:600 clamp(22px,3vw,34px)/1.15 Outfit,Inter,sans-serif;overflow-wrap:anywhere;text-decoration:none}
.email:hover{text-decoration:underline}
.contact .acts{margin-top:20px}
#copied{min-height:1.6em;margin-top:10px;font-size:15px;color:var(--onband2)}
.links{list-style:none;padding:0;border-top:1px solid rgba(238,243,248,.2)}
.links li{border-bottom:1px solid rgba(238,243,248,.2)}
.links a{display:flex;justify-content:space-between;flex-wrap:wrap;gap:4px 16px;padding:15px 0;text-decoration:none}
.links a b{font-weight:600}
.links a span{color:var(--onband2);font-size:15px;overflow-wrap:anywhere}
.links a:hover b{text-decoration:underline}
@media(max-width:860px){.contact .grid{grid-template-columns:minmax(0,1fr)}}
footer{padding:24px 0 32px;font-size:14px;color:var(--onband2);border-top:1px solid rgba(238,243,248,.14)}
footer .in{display:flex;flex-wrap:wrap;justify-content:space-between;gap:8px 24px}
footer a{color:var(--onband2)}

@media(prefers-reduced-motion:reduce){html{scroll-behavior:auto}.run li{animation:none;opacity:1}}
`;

export function render(c, { root, base }) {
  const fo = `${root}assets/outfit-600.woff2`, fi = `${root}assets/inter-var.woff2`;
  const jsonLd = JSON.stringify(toJsonLd(c, base)).replace(/</g, '\\u003c');
  const ex = c.work.example;

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(c.name)} | ${esc(c.tagline)}</title>
<meta name="claude:search" content="The website of One Tap Solution, an AI engineering agency that embeds with a client team and ships AI agents and n8n automation into production. Visitors read how the team works, see its products and an example workflow, and find contact links. Sky-blue top band with a step-by-step workflow card, white sections below and an ink-blue contact band. Also an agency site or landing page.">
<meta name="description" content="${esc(c.summary)}">
<link rel="canonical" href="${esc(base)}">
<link rel="alternate" type="text/markdown" href="${root}${FILES.markdown}" title="${esc(c.name)} as Markdown">
<link rel="alternate" type="application/json" href="${root}${FILES.json}" title="${esc(c.name)} as JSON">
<link rel="help" type="text/plain" href="${root}${FILES.llms}" title="llms.txt">
<meta property="og:title" content="${esc(c.name)} | ${esc(c.tagline)}">
<meta property="og:description" content="${esc(c.hero.title)}">
<meta property="og:type" content="website">
<meta property="og:url" content="${esc(base)}">
<meta name="theme-color" content="#4fb3e8">
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' rx='14' fill='%2310223a'/%3E%3Ccircle cx='32' cy='32' r='11' fill='%23ff7a1a'/%3E%3C/svg%3E">
<link rel="preload" href="${fo}" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="${fi}" as="font" type="font/woff2" crossorigin>
<script type="application/ld+json">${jsonLd}</script>
<style>${css.replace('FONT_OUTFIT', fo).replace('FONT_INTER', fi)}</style>
</head>
<body>

<div class="sky">
<header class="in bar">
<a class="mark" href="#top"><i aria-hidden="true"></i>${esc(c.name)}</a>
<nav aria-label="Main">
<a href="#how">How we work</a>
<a href="#work">Work</a>
<a href="#services">Services</a>
<a href="#contact">Contact</a>
</nav>
</header>
</div>

<main id="top">
<div class="sky">
<section class="in hero">
<div>
<h1>${esc(c.hero.title)}</h1>
<p class="lede">${esc(c.hero.lede)}</p>
<div class="acts">
<a class="btn" href="#contact">${esc(c.hero.primaryCta)}</a>
<a class="tlink" href="#work">${esc(c.hero.secondaryCta)}</a>
</div>
<p class="who">Led by <b>${esc(c.founder.name)}</b>, ${esc(c.founder.role)}. ${esc(c.founder.note)}</p>
</div>

<aside class="run" id="example" aria-labelledby="ex-title">
<p class="kind">${esc(ex.kind)}</p>
<h2 id="ex-title">${esc(ex.title)}</h2>
<p class="sum">${esc(ex.summary)}</p>
<ol>
${ex.steps.map((s, i) => `<li class="${s.role || ''}" style="--i:${i}"><div><b>${esc(s.name)}</b><span>${esc(s.text)}</span></div>${s.role === 'ai' ? '<em>AI</em>' : s.role === 'you' ? '<em>You</em>' : '<i></i>'}</li>`).join('\n')}
</ol>
<p class="note">${esc(ex.note)}</p>
</aside>
</section>
</div>

<section class="sec" id="how">
<div class="in">
<div class="top">
<h2>${esc(c.how.title)}</h2>
<p class="lede">${esc(c.how.lede)}</p>
</div>
<ol class="track">
${c.how.steps.map((s) => `<li><h3>${esc(s.name)}</h3><p>${esc(s.text)}</p><p class="get"><b>You get</b> ${esc(s.youGet)}</p></li>`).join('\n')}
</ol>
</div>
</section>

<section class="sec work" id="work">
<div class="in">
<div class="top">
<h2>${esc(c.work.title)}</h2>
<div><p class="lede">${esc(c.work.lede)}</p><p class="also">The example workflow is at the <a href="#example">top of the page</a>.</p></div>
</div>
${c.work.products.map((p) => `<article class="prod">
<div>
<p class="kind">${esc(p.kind)}</p>
<h3>${esc(p.name)}</h3>
<p class="lede">${esc(p.summary)}</p>
${p.url ? `<a class="demo" href="${esc(p.url)}" target="_blank" rel="noopener">${esc(p.urlLabel)}</a>` : ''}
</div>
<div class="pb">
<div><h4>The problem</h4><p>${esc(p.problem)}</p></div>
<div><h4>What we built</h4><p>${esc(p.built)}</p><ul>${p.features.map((f) => `<li>${esc(f)}</li>`).join('')}</ul></div>
</div>
</article>`).join('\n')}
</div>
</section>

<section class="sec" id="services">
<div class="in">
<div class="top">
<h2>${esc(c.services.title)}</h2>
<p class="lede">${esc(c.services.lede)}</p>
</div>
<div class="svc">
${c.services.items.map((s) => `<article><h3>${esc(s.name)}</h3><p>${esc(s.text)}</p><p class="d"><b>${esc(s.detailLabel)}</b> ${esc(s.detail)}</p></article>`).join('\n')}
</div>
</div>
</section>

<section class="sec" id="stack" style="padding-top:0">
<div class="in">
<div class="top">
<h2>${esc(c.stack.title)}</h2>
<p class="lede">${esc(c.stack.lede)}</p>
</div>
<dl class="stack">
${c.stack.groups.map((g) => `<dt>${esc(g.name)}</dt><dd>${g.items.map(esc).join(', ')}</dd>`).join('\n')}
</dl>
</div>
</section>

<section class="sec band contact" id="contact">
<div class="in grid">
<div>
<h2>${esc(c.contact.title)}</h2>
<p class="lede">${esc(c.contact.lede)}</p>
<a class="email" href="${esc(mailto(c))}">${esc(c.contact.email)}</a>
<div class="acts">
<a class="btn" href="${esc(mailto(c))}">Email us</a>
<button class="btn ghost" id="copy" type="button">Copy address</button>
</div>
<p id="copied" aria-live="polite"></p>
</div>
<ul class="links">
${c.contact.links.map((l) => `<li><a href="${esc(l.url)}" target="_blank" rel="noopener"><b>${esc(l.name)}</b><span>${esc(l.label)}</span></a></li>`).join('\n')}
</ul>
</div>
</section>
</main>

<footer class="band">
<div class="in"><p>&copy; 2026 ${esc(c.name)}. ${esc(c.tagline)}. Founded by ${esc(c.founder.name)}.</p><p>For AI agents: <a href="${root}${FILES.llms}">llms.txt</a>, <a href="${root}${FILES.markdown}">Markdown</a>, <a href="${root}${FILES.json}">JSON</a></p></div>
</footer>

<script>
document.getElementById('copy').addEventListener('click',async()=>{
 const m=document.getElementById('copied');
 try{await navigator.clipboard.writeText(${JSON.stringify(c.contact.email)});m.textContent='Address copied.'}
 catch(e){m.textContent='Copy was blocked here. Select the address above to copy it.'}
});
</script>
</body>
</html>
`;
}
