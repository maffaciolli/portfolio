// npm run cv              -> dist/cv/cv-en.pdf, dist/cv/cv-pt.pdf (public, no phone)
// npm run cv -- --private -> also private/out/cv-{en,pt}-private.pdf with private/contact.yaml
// npm run cv -- --cv private/vagas/<job>/cv.yaml --out private/vagas/<job> --lang en
//                         -> a CV tailored to one job, from its own YAML (kept out of git under private/)
import { parseArgs } from 'node:util';
import { buildCv, CvBuildError } from './lib/build.ts';
import { CvValidationError } from './lib/load-cv.ts';
import type { Lang } from './lib/localize.ts';

const { values } = parseArgs({
  options: {
    private: { type: 'boolean', default: false },
    cv: { type: 'string', default: 'data/cv.yaml' },
    out: { type: 'string', default: 'dist/cv' },
    lang: { type: 'string' },
  },
});
if (values.lang !== undefined && values.lang !== 'en' && values.lang !== 'pt') {
  console.error(`--lang must be en or pt, not "${values.lang}"`);
  process.exit(1);
}
const langs: Lang[] = values.lang ? [values.lang] : ['en', 'pt'];

try {
  for (const lang of langs) {
    const pub = await buildCv({ cvPath: values.cv, lang, outDir: values.out });
    console.log(`${pub.pdfPath} (${pub.pages} page${pub.pages === 1 ? '' : 's'})`);
    if (values.private) {
      const priv = await buildCv({ cvPath: values.cv, lang, outDir: 'private/out', privatePath: 'private/contact.yaml' });
      console.log(`${priv.pdfPath} (${priv.pages} page${priv.pages === 1 ? '' : 's'})`);
    }
  }
} catch (error) {
  if (error instanceof CvValidationError || error instanceof CvBuildError) {
    console.error(error.message);
    process.exit(1);
  }
  throw error;
}
