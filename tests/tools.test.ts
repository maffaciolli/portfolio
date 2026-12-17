import { describe, expect, it } from 'vitest';
import { linkText, linkTools, toolList } from '../src/data/tools.ts';
import { getCv } from '../src/lib/cv.ts';

const hrefs = (html: string) => [...html.matchAll(/<a href="([^"]+)"[^>]*>([^<]+)<\/a>/g)].map((m) => `${m[2]} ${m[1]}`);

describe('linkTools', () => {
  it('links every mention, the longest name first, never inside a word', () => {
    const html = '<p>.NET Aspire on .NET 10, Kafka and Kafka, via AgenteCliSiTef and ASP.NET.</p>';
    expect(hrefs(linkTools(html))).toEqual([
      '.NET Aspire https://aspire.dev/',
      '.NET 10 https://dotnet.microsoft.com/',
      'Kafka https://kafka.apache.org/',
      'Kafka https://kafka.apache.org/',
    ]);
  });

  it('leaves headings, links, code and null names alone', () => {
    const html =
      '<h2>Kafka</h2><p><a href="/x">Kafka</a> <code>Kafka</code></p><pre><code>Vue</code></pre><p>jQuery Mobile, then Vue</p>';
    expect(hrefs(linkTools(html))).toEqual(['Kafka /x', 'Vue https://vuejs.org/']);
  });

  it('opens each link in a new tab, described by #new-tab', () => {
    expect(linkTools('Vue')).toBe('<a href="https://vuejs.org/" target="_blank" rel="noopener" aria-describedby="new-tab">Vue</a>');
  });

  it('escapes plain text before linking it', () => {
    expect(linkText('<b>Vue</b> & Nuxt')).toMatch(/^&lt;b&gt;<a [^>]+>Vue<\/a>&lt;\/b&gt; &amp; <a [^>]+>Nuxt<\/a>$/);
  });
});

describe('toolList', () => {
  it('joins the names with " · " and splits a pair that is not itself a tool', () => {
    expect(toolList(['Python/Django', 'PL/SQL', 'CliSiTef']).replace(/<a [^>]+>/g, '<a>')).toBe(
      '<a>Python</a>/<a>Django</a> · <a>PL/SQL</a> · CliSiTef',
    );
  });

  it('throws on a name the map does not know', () => {
    expect(() => toolList(['Cobol'])).toThrow('no entry for "Cobol"');
  });

  it('knows every stack, skill and intro name in data/cv.yaml', () => {
    const { basics, projects, skills } = getCv();
    expect(() => toolList([...basics.stacks, ...projects.flatMap((p) => p.stack), ...skills.flatMap((s) => s.items)])).not.toThrow();
  });
});
