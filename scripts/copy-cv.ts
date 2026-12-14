// npm run build (last step): dist/cv/cv-{en,pt}.pdf -> <site out>/cv/
import { copyCv } from './lib/copy-cv.ts';

const outDir = process.env.SITE_OUT_DIR ?? 'dist/site';

try {
  for (const file of copyCv('dist/cv', `${outDir}/cv`)) console.log(file);
} catch (error) {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
}
