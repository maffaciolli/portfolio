import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { verifySite } from '../scripts/lib/verify-site.ts';

/** A built site in a temp folder. Paths use "/" and are relative to the site root. */
function site(files: Record<string, string>): string {
  const root = mkdtempSync(path.join(tmpdir(), 'verify-site-'));
  for (const [file, text] of Object.entries(files)) {
    mkdirSync(path.dirname(path.join(root, file)), { recursive: true });
    writeFileSync(path.join(root, file), text);
  }
  return root;
}

const html = (body: string) => `<!doctype html><html><head></head><body>${body}</body></html>`;

describe('verifySite', () => {
  it('reports an internal link to a page that does not exist', async () => {
    const issues = await verifySite(site({ 'index.html': html('<a href="/nope/">x</a>') }), {});
    expect(issues).toHaveLength(1);
    expect(issues[0]).toContain('/nope/');
  });

  it('accepts links to files and pages that exist, in every form the Worker serves', async () => {
    const dir = site({
      'index.html': html(
        '<a href="/cv/cv-en.pdf">cv</a><a href="/work/x">x</a><a href="/pt#work">pt</a><a href="/#top">top</a>' +
          '<link rel="stylesheet" href="/_astro/a.css"><a href="mailto:a@b.dev">m</a><a href="https://github.com">gh</a>',
      ),
      'cv/cv-en.pdf': 'pdf',
      'work/x/index.html': html(''),
      'pt/index.html': html(''),
      '_astro/a.css': '',
    });
    expect(await verifySite(dir, {})).toEqual([]);
  });

  it('checks absolute links to the site itself, sitemap included', async () => {
    const dir = site({
      'index.html': html('<link rel="alternate" hreflang="pt-BR" href="https://maffaciolli.dev/pt/work/ghost">'),
      'sitemap-0.xml': '<urlset><url><loc>https://maffaciolli.dev/work/gone</loc></url></urlset>',
    });
    const issues = await verifySite(dir, {});
    expect(issues.some((i) => i.includes('/pt/work/ghost'))).toBe(true);
    expect(issues.some((i) => i.includes('/work/gone'))).toBe(true);
  });

  it('reports the private phone without repeating it', async () => {
    const issues = await verifySite(site({ 'index.html': html('<p>+55 (54) 1234-5678</p>') }), { phoneDigits: '12345678' });
    expect(issues).toHaveLength(1);
    expect(issues[0]).not.toMatch(/1234|5678/);
  });

  it('does not mistake drawing coordinates for a phone number', async () => {
    const path = '<path d="M1.2 34.5 C56.7 81.2, 3.4 56.7, 81.2 34.5"/>';
    expect(await verifySite(site({ 'index.html': html(path) }), { phoneDigits: '12345678' })).toEqual([]);
  });

  it('reports anything under a private path', async () => {
    const issues = await verifySite(site({ 'index.html': html(''), 'private/x.txt': 'secret' }), {});
    expect(issues).toEqual([expect.stringContaining('private/x.txt')]);
  });

  it('passes a clean site', async () => {
    expect(await verifySite(site({ 'index.html': html('<a href="/">home</a>') }), { phoneDigits: '12345678' })).toEqual([]);
  });
});
