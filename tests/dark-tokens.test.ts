import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const css = readFileSync(new URL('../src/styles/global.css', import.meta.url), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');

/** The custom properties declared in the first rule whose selector is `selector`, up to its closing brace. */
function customProperties(source: string, selector: string): Record<string, string> {
  const start = source.indexOf(`${selector} {`);
  expect(start, `no rule for ${selector}`).toBeGreaterThanOrEqual(0);
  const body = source.slice(source.indexOf('{', start) + 1, source.indexOf('}', start));
  const props: Record<string, string> = {};
  for (const [, name, value] of body.matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g)) props[name] = value.trim();
  return props;
}

// Dark has to be written twice: once for visitors whose system is dark and who have not chosen, once for
// the toggle's explicit choice. A value that drifts between the two makes the site change with the click.
describe('dark theme tokens', () => {
  const system = customProperties(css, ":root:not([data-theme='light'])");
  const chosen = customProperties(css, ":root[data-theme='dark']");

  it('declares tokens in both blocks', () => {
    expect(Object.keys(system).length).toBeGreaterThan(0);
    expect(Object.keys(chosen).length).toBeGreaterThan(0);
  });

  it('gives the system-dark block the same custom properties as the chosen-dark block', () => {
    expect(system).toEqual(chosen);
  });
});
