import { readdirSync, statSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { OUT, exists, page, text } from './helpers.ts';

const SITE = 'https://maffaciolli.dev';
const pages = readdirSync(OUT, { recursive: true, encoding: 'utf8' })
  .filter((file) => file.endsWith('.html'))
  .map((file) => file.replaceAll('\\', '/'));

describe('meta', () => {
  it('builds the pages this suite expects', () => {
    expect(pages).toEqual(expect.arrayContaining(['index.html', 'pt/index.html', 'work/sped-ecd/index.html', '404.html']));
  });

  it.each(pages)('%s has an og:image that the build ships', (file) => {
    const image = page(file).querySelector('meta[property="og:image"]')?.getAttribute('content') ?? '';
    expect(image.startsWith(`${SITE}/og/`)).toBe(true);
    const png = path.join(OUT, new URL(image).pathname);
    expect(statSync(png).size).toBeGreaterThan(0);
  });

  it.each(pages.filter((file) => file !== '404.html'))('%s has og:url equal to its canonical', (file) => {
    const doc = page(file);
    const canonical = doc.querySelector('link[rel="canonical"]')?.getAttribute('href');
    expect(canonical).toMatch(new RegExp(`^${SITE}/`));
    expect(doc.querySelector('meta[property="og:url"]')?.getAttribute('content')).toBe(canonical);
  });

  it('serves one bilingual 404 that is not indexed', () => {
    const doc = page('404.html');
    expect(doc.querySelector('meta[name="robots"]')?.getAttribute('content')).toBe('noindex');
    expect(doc.querySelector('link[rel="canonical"]')).toBeNull();
    const hrefs = doc.querySelectorAll('a').map((a) => a.getAttribute('href'));
    expect(hrefs).toContain('/');
    expect(hrefs).toContain('/pt');
  });

  it.each(pages)('%s links internally without a trailing slash, as the Worker serves pages', (file) => {
    const internal = page(file)
      .querySelectorAll('a[href^="/"], link[rel="canonical"], link[rel="alternate"]')
      .map((el) => el.getAttribute('href')!.replace(SITE, '') || '/');
    for (const href of internal) {
      const pathname = href.split('#')[0]!;
      expect(pathname === '/' || !pathname.endsWith('/'), href).toBe(true);
    }
  });

  it('lists the published pages in the sitemap, never the 404 or the images', () => {
    expect(exists('sitemap-index.xml')).toBe(true);
    const sitemap = text('sitemap-0.xml');
    expect(sitemap).toContain(`<loc>${SITE}/work/sped-ecd</loc>`);
    expect(sitemap).not.toContain('404');
    expect(sitemap).not.toContain('/og/');
  });
});
