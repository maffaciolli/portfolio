import { existsSync, readFileSync } from 'node:fs';
import { parse } from 'yaml';
import { z } from 'zod';

const PrivateContactSchema = z.strictObject({
  phone: z.string().trim().min(1, 'must not be empty').optional(),
});

export type PrivateContact = z.infer<typeof PrivateContactSchema>;

/** Contact data that must never reach the public repo. Returns null when the file does not exist. */
export function loadPrivate(path: string): PrivateContact | null {
  if (!existsSync(path)) return null;
  const result = PrivateContactSchema.safeParse(parse(readFileSync(path, 'utf8')) ?? {});
  if (!result.success) {
    const issues = result.error.issues.map((issue) => `${issue.path.join('.') || '(root)'}: ${issue.message}`);
    throw new Error(`${path} is invalid: ${issues.join('; ')}`);
  }
  return result.data;
}
