import { describe, expect, it, vi } from 'vitest';
import worker from '../worker/index.ts';

function envWithAssets() {
  const fetch = vi.fn(async (_request: Request) => new Response('asset'));
  return { env: { ASSETS: { fetch } }, fetch };
}

describe('worker', () => {
  it('sends www to the bare domain, keeping path and query', async () => {
    const { env, fetch } = envWithAssets();
    const response = await worker.fetch(new Request('https://www.maffaciolli.dev/pt/?a=1'), env);
    expect(response.status).toBe(301);
    expect(response.headers.get('Location')).toBe('https://maffaciolli.dev/pt/?a=1');
    expect(fetch).not.toHaveBeenCalled();
  });

  it.each(['https://maffaciolli.dev/work/x', 'https://pr-3-maffaciolli-site.example.workers.dev/'])(
    'serves %s from the static assets',
    async (url) => {
      const { env, fetch } = envWithAssets();
      const request = new Request(url);
      const response = await worker.fetch(request, env);
      expect(fetch).toHaveBeenCalledWith(request);
      expect(await response.text()).toBe('asset');
    },
  );
});
