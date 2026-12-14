// npm run cv              -> dist/cv/cv-en.pdf, dist/cv/cv-pt.pdf (public, no phone)
// npm run cv -- --private -> also private/out/cv-{en,pt}-private.pdf with private/contact.yaml
import { parseArgs } from 'node:util';
import { buildCv, CvBuildError } from './lib/build.ts';
import { CvValidationError } from './lib/load-cv.ts';
import type { Lang } from './lib/localize.ts';

const { values } = parseArgs({ options: { private: { type: 'boolean', default: false } } });
const langs: Lang[] = ['en', 'pt'];

try {
  for (const lang of langs) {
    const pub = await buildCv({ cvPath: 'data/cv.yaml', lang, outDir: 'dist/cv' });
    console.log(`${pub.pdfPath} (${pub.pages} pages)`);
    if (values.private) {
      const priv = await buildCv({ cvPath: 'data/cv.yaml', lang, outDir: 'private/out', privatePath: 'private/contact.yaml' });
      console.log(`${priv.pdfPath} (${priv.pages} pages)`);
    }
  }
} catch (error) {
  if (error instanceof CvValidationError || error instanceof CvBuildError) {
    console.error(error.message);
    process.exit(1);
  }
  throw error;
}
