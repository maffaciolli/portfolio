// npm run preview:drafts: the site with the approved cases plus the drafts from private/drafts, served
// locally for review before approval. Everything goes to build/ (git-ignored); nothing is deployed.
import { spawnSync } from 'node:child_process';
import { prepareDrafts } from './lib/drafts.ts';

const env = { ...process.env, CONTENT_DIR: 'build/preview-content', SITE_OUT_DIR: 'build/preview-site' };

try {
  prepareDrafts('src/content', 'private/drafts', env.CONTENT_DIR);
} catch (error) {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
}

// npx is npx.cmd on Windows, which only runs through a shell.
const astro = (command: string) =>
  spawnSync('npx', ['astro', command], { stdio: 'inherit', env, shell: process.platform === 'win32' });

const build = astro('build');
if (build.status !== 0) process.exit(build.status ?? 1);
astro('preview');
