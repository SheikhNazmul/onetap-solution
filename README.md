# One Tap Solution

Forward deployed AI engineering: we join your team and ship the AI that runs your operations.

The site has two versions with the **same facts in different forms**: a visual
website for people, and a version for AI agents. Both are generated from one
file, so they can't say different things.

## How it fits together

| File | What it is |
|---|---|
| `content/site.json` | **The only place to edit content.** Every fact on every version comes from here. |
| `templates/` | Designs. A design only decides layout; it renders the content it's given. `sky` is the website for people, `editorial` the agent page. |
| `scripts/build.mjs` | Builds every output below from the content. |
| `index.html` | Website for people (`sky` design: fonts self-hosted in `assets/`, no images, no framework). |
| `agent/index.html` | Agent version: the editorial design, with schema.org JSON-LD and links to the files below. |
| `index.md`, `llms-full.txt` | The whole site as Markdown. |
| `llms.txt` | Index for language models ([llmstxt.org](https://llmstxt.org)). |
| `services.json` | The same facts as structured JSON. |
| `middleware.js`, `routing/` | Serves the right version on the same URL (Vercel). |

After editing `content/site.json`, run `node scripts/build.mjs` and commit the
generated files. CI runs `node scripts/build.mjs --check` and the tests, and
fails if a generated file is out of date or a version is missing a fact.

## Who gets which version

Only the home page is routed; every other file is served as is.

1. `?view=human|agent|markdown|json` picks a version explicitly.
2. A client whose `Accept` header prefers `text/markdown` gets `index.md`;
   one that prefers `application/json` over HTML gets `services.json`.
3. Known AI agents and AI crawlers (GPTBot, ChatGPT-User, ClaudeBot,
   Claude-User, PerplexityBot and others, see `routing/choose-version.js`)
   get the agent page.
4. Everyone else, **including Googlebot and Bingbot**, gets the website for
   people, so search engines index exactly what people see.

Every HTML page also links the other versions with `<link rel="alternate">`,
so an agent that isn't detected can still find them. The agent page and the
Markdown point back to the home page as canonical.

## Hosting

- **Vercel** (full routing): import the repo, framework preset *Other*.
  `vercel.json` sets the build command, and `middleware.js` does the routing.
  On Vercel the build uses the project's production domain in absolute links.
- **GitHub Pages** (static only): serves `main` from the root. There is no
  per-request routing, so everyone gets `index.html`, but `llms.txt`,
  `index.md`, `services.json`, `agent/` and the `<link rel="alternate">`
  pointers all work.

## Local

```
node scripts/build.mjs        # build
node --test tests/*.test.mjs  # tests
node tests/local-server.mjs   # http://localhost:4321 with the routing
curl -A "GPTBot/1.2" localhost:4321/
curl -H "Accept: text/markdown" localhost:4321/
```

No dependencies; Node 20 or later.
