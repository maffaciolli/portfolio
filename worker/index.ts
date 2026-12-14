// The site's Worker. Static assets do the serving (html_handling and the 404 page live in wrangler.jsonc);
// this only sends www to the bare domain. Local types instead of @cloudflare/workers-types: one binding.
type Env = { ASSETS: { fetch(request: Request): Promise<Response> } };

const CANONICAL_HOST = 'maffaciolli.dev';

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    if (url.hostname === `www.${CANONICAL_HOST}`) {
      return Response.redirect(`https://${CANONICAL_HOST}${url.pathname}${url.search}`, 301);
    }
    return env.ASSETS.fetch(request);
  },
};
