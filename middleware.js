// Vercel Routing Middleware: serves the agent version of the home page to
// AI agents and the visual version to everyone else, on the same URL.
// Only the home page is routed; every other file is served as is.

import { chooseVersion, TARGETS } from './routing/choose-version.js';

export const config = { matcher: ['/', '/index.html'] };

export default function middleware(request) {
  const url = new URL(request.url);
  const version = chooseVersion({
    userAgent: request.headers.get('user-agent') || '',
    accept: request.headers.get('accept') || '',
    view: url.searchParams.get('view') || '',
  });
  if (version === 'human') return; // continue to index.html

  // Rewrite (not redirect): the address stays the same, the content is the
  // agent version. Same header the @vercel/functions rewrite() helper sets.
  return new Response(null, {
    headers: {
      'x-middleware-rewrite': new URL(TARGETS[version], url).toString(),
      'x-site-version': version,
    },
  });
}
