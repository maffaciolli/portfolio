import { cpSync, existsSync, mkdirSync, rmSync } from 'node:fs';

/**
 * Builds the content folder for the draft preview: the approved content, then the drafts on top (a draft
 * with the same file name replaces the approved file). The output is rebuilt from scratch every time, so a
 * draft deleted since the last preview does not linger.
 */
export function prepareDrafts(approvedDir: string, draftsDir: string, outDir: string): void {
  if (!existsSync(draftsDir)) {
    throw new Error(`no drafts folder at ${draftsDir}; put case drafts in work/ and diagrams/ there`);
  }
  rmSync(outDir, { recursive: true, force: true });
  mkdirSync(outDir, { recursive: true });
  cpSync(approvedDir, outDir, { recursive: true });
  cpSync(draftsDir, outDir, { recursive: true });
}
