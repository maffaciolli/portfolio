import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { prepareDrafts } from '../scripts/lib/drafts.ts';

function tree(files: Record<string, string>): string {
  const root = mkdtempSync(path.join(tmpdir(), 'drafts-'));
  for (const [file, text] of Object.entries(files)) {
    mkdirSync(path.dirname(path.join(root, file)), { recursive: true });
    writeFileSync(path.join(root, file), text);
  }
  return root;
}

describe('prepareDrafts', () => {
  it('lays the drafts over the approved content, the draft winning', () => {
    const approved = tree({ 'work/a.en.md': 'approved a', 'work/b.en.md': 'approved b' });
    const drafts = tree({ 'work/a.en.md': 'draft a', 'diagrams/a.yaml': 'draft diagram' });
    const out = path.join(mkdtempSync(path.join(tmpdir(), 'preview-')), 'content');
    prepareDrafts(approved, drafts, out);
    expect(readFileSync(path.join(out, 'work/a.en.md'), 'utf8')).toBe('draft a');
    expect(readFileSync(path.join(out, 'work/b.en.md'), 'utf8')).toBe('approved b');
    expect(readFileSync(path.join(out, 'diagrams/a.yaml'), 'utf8')).toBe('draft diagram');
  });

  it('drops what a previous preview left behind', () => {
    const out = tree({ 'work/stale.en.md': 'old draft' });
    prepareDrafts(tree({ 'work/a.en.md': 'a' }), tree({}), out);
    expect(() => readFileSync(path.join(out, 'work/stale.en.md'))).toThrow();
  });

  it('fails when there is no drafts folder', () => {
    expect(() => prepareDrafts(tree({}), path.join(tmpdir(), 'no-such-drafts-dir'), tree({}))).toThrow(/no-such-drafts-dir/);
  });
});
