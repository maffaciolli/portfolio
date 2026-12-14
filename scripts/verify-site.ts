// npm run verify: checks the built site before it ships. No private files, no internal link to nowhere,
// and (when private/contact.yaml exists) no trace of the phone number. Prints problems, never the phone.
import { loadPrivate } from './lib/private-contact.ts';
import { verifySite } from './lib/verify-site.ts';

const dir = process.env.SITE_OUT_DIR ?? 'dist/site';

try {
  const digits = loadPrivate('private/contact.yaml')?.phone?.replace(/\D/g, '');
  const phoneDigits = digits && digits.length >= 8 ? digits.slice(-8) : undefined;
  const issues = await verifySite(dir, { phoneDigits });
  for (const issue of issues) console.error(issue);
  if (issues.length > 0) process.exit(1);
  console.log(`verify: ${dir} ok${phoneDigits ? '' : ' (no private phone to look for)'}`);
} catch (error) {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
}
