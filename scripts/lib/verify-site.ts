import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';
import { parse } from 'node-html-parser';
import { SITE } from '../../src/i18n/paths.ts';
import { checkPdf } from './pdf-check.ts';

const SCANNED = new Set(['.html', '.xml', '.txt']);

/** Every file under `dir`, as "/"-separated paths relative to it, sorted. */
function filesIn(dir: string): string[] {
  return readdirSync(dir, { recursive: true, encoding: 'utf8' })
    .filter((file) => statSync(path.join(dir, file)).isFile())
    .map((file) => file.replaceAll('\\', '/'))
    .sort();
}

/** The site path of an internal URL ("/x", or the site's own absolute URL), or null for anything else. */
function internalPath(url: string): string | null {
  const local = url === SITE || url.startsWith(`${SITE}/`) ? url.slice(SITE.length) || '/' : url;
  if (!local.startsWith('/') || local.startsWith('//')) return null;
  return decodeURI(local.split(/[?#]/)[0]!);
}

/** Whether the Worker would serve a file for this path: "/x/" → x/index.html, "/x" → x.html or x/index.html. */
function served(files: ReadonlySet<string>, pathname: string): boolean {
  const rel = pathname.slice(1);
  if (rel === '' || rel.endsWith('/')) return files.has(`${rel}index.html`);
  if (path.posix.extname(rel)) return files.has(rel);
  return files.has(`${rel}.html`) || files.has(`${rel}/index.html`);
}

function linksIn(file: string, text: string): string[] {
  if (file.endsWith('.xml')) {
    return [...text.matchAll(/<loc>([^<]+)<\/loc>|\shref="([^"]+)"/g)].map((m) => (m[1] ?? m[2])!);
  }
  return parse(text)
    .querySelectorAll('[href], [src]')
    .flatMap((el) => [el.getAttribute('href'), el.getAttribute('src')])
    .filter((value): value is string => Boolean(value));
}

/**
 * Whether the text holds the phone. Only phone-shaped runs count (digits with spaces, dots, dashes, "+"
 * and parentheses between them), so the digits of drawing coordinates are never glued into a false match.
 */
function hasPhone(text: string, phoneDigits: string): boolean {
  return [...text.matchAll(/\d[\d\s().+-]*\d/g)].some((run) => run[0].replace(/\D/g, '').includes(phoneDigits));
}

/**
 * Problems in a built site before it ships: files under a private path, internal links (pages, assets,
 * canonical, hreflang, sitemap) that point at nothing, and the private phone number in any page or PDF.
 * Messages never contain the phone itself.
 */
export async function verifySite(dir: string, opts: { phoneDigits?: string }): Promise<string[]> {
  if (!existsSync(dir)) return [`${dir}: no built site here (run npm run build first)`];
  const files = filesIn(dir);
  const fileSet = new Set(files);
  const issues: string[] = [];

  for (const file of files) {
    if (file.toLowerCase().includes('private')) issues.push(`${file}: private file in the site`);
    const ext = path.extname(file);

    if (SCANNED.has(ext)) {
      const text = readFileSync(path.join(dir, file), 'utf8');
      if (ext !== '.txt') {
        for (const link of new Set(linksIn(file, text))) {
          const target = internalPath(link);
          if (target !== null && !served(fileSet, target)) issues.push(`${file}: broken link ${link}`);
        }
      }
      if (opts.phoneDigits && hasPhone(text, opts.phoneDigits)) issues.push(`${file}: contains the private phone number`);
    }

    if (ext === '.pdf' && opts.phoneDigits) {
      const { text } = await checkPdf(path.join(dir, file));
      if (hasPhone(text, opts.phoneDigits)) issues.push(`${file}: contains the private phone number`);
    }
  }
  return issues;
}
