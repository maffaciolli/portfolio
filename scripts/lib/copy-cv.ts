import { copyFileSync, existsSync, mkdirSync } from 'node:fs';
import path from 'node:path';

export const CV_FILES = ['cv-en.pdf', 'cv-pt.pdf'] as const;

/** Copies the public CV PDFs (never the private ones) into the built site. */
export function copyCv(fromDir: string, toDir: string): string[] {
  const missing = CV_FILES.filter((file) => !existsSync(path.join(fromDir, file)));
  if (missing.length > 0) {
    throw new Error(`missing CV PDF in ${fromDir}: ${missing.join(', ')} (run npm run cv first)`);
  }
  mkdirSync(toDir, { recursive: true });
  return CV_FILES.map((file) => {
    const dest = path.join(toDir, file);
    copyFileSync(path.join(fromDir, file), dest);
    return dest;
  });
}
