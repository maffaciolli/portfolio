/**
 * The official site of each tool the site names, keyed by the name exactly as the stacks, the skills and the
 * intro write it, plus the bare names the prose uses. null keeps a name as plain text on purpose: in the prose
 * it also stops a shorter name from linking inside it ("jQuery" in "jQuery Mobile").
 */
export const TOOLS: Record<string, string | null> = {
  '.NET': 'https://dotnet.microsoft.com/',
  '.NET 10': 'https://dotnet.microsoft.com/',
  '.NET Aspire': 'https://aspire.dev/',
  'Angular': 'https://angular.dev/',
  'Angular 19': 'https://angular.dev/',
  'Apache Kafka': 'https://kafka.apache.org/',
  'Application Insights': 'https://learn.microsoft.com/azure/azure-monitor/app/app-insights-overview',
  'Azure Blob Storage': 'https://azure.microsoft.com/products/storage/blobs',
  'Azure Container Apps': 'https://azure.microsoft.com/products/container-apps',
  'Azure DevOps': 'https://azure.microsoft.com/products/devops',
  'Azure Functions': 'https://azure.microsoft.com/products/functions',
  'Azure SQL': 'https://azure.microsoft.com/products/azure-sql',
  'BenchmarkDotNet': 'https://benchmarkdotnet.org/',
  'C#': 'https://dotnet.microsoft.com/languages/csharp',
  'CliSiTef': null,
  'Django': 'https://www.djangoproject.com/',
  'Django 1.3': 'https://www.djangoproject.com/',
  'Django 4': 'https://www.djangoproject.com/',
  'Docker': 'https://www.docker.com/',
  'FastAPI': 'https://fastapi.tiangolo.com/',
  'FastEndpoints': 'https://fast-endpoints.com/',
  'FsCheck': 'https://fscheck.github.io/FsCheck/',
  'JavaScript': 'https://developer.mozilla.org/docs/Web/JavaScript',
  'jQuery': 'https://jquery.com/',
  'jQuery Mobile': null,
  'Kafka': 'https://kafka.apache.org/',
  'MSBuild': 'https://learn.microsoft.com/visualstudio/msbuild/msbuild',
  'Nuxt': 'https://nuxt.com/',
  'OpenTelemetry': 'https://opentelemetry.io/',
  'Oracle': 'https://www.oracle.com/database/',
  'PL/SQL': 'https://www.oracle.com/database/technologies/appdev/plsql.html',
  'Playwright': 'https://playwright.dev/',
  'PostgreSQL': 'https://www.postgresql.org/',
  'Python': 'https://www.python.org/',
  'Python 2.7': 'https://www.python.org/',
  'Roslyn': 'https://github.com/dotnet/roslyn',
  'Serilog': 'https://serilog.net/',
  'shadcn-vue': 'https://www.shadcn-vue.com/',
  'SOAP': 'https://www.w3.org/TR/soap/',
  'SQL Server': 'https://www.microsoft.com/sql-server',
  'T-SQL': 'https://learn.microsoft.com/sql/t-sql/language-reference',
  'Tailwind CSS': 'https://tailwindcss.com/',
  'Testcontainers': 'https://testcontainers.com/',
  'TypeScript': 'https://www.typescriptlang.org/',
  'Vitest': 'https://vitest.dev/',
  'Vue': 'https://vuejs.org/',
  'WinForms': 'https://learn.microsoft.com/dotnet/desktop/winforms/',
  'xUnit': 'https://xunit.net/',
  'xUnit v3': 'https://xunit.net/',
};

/** Every external link opens in a new tab. Base.astro holds #new-tab, the "Opens in a new tab" screen readers add. */
export const NEW_TAB = { target: '_blank', rel: 'noopener', 'aria-describedby': 'new-tab' } as const;
const NEW_TAB_HTML = Object.entries(NEW_TAB)
  .map(([name, value]) => `${name}="${value}"`)
  .join(' ');

const escapeHtml = (text: string) => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
const escapeRegExp = (text: string) => text.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&');

function toolLink(name: string): string {
  if (!Object.hasOwn(TOOLS, name)) throw new Error(`src/data/tools.ts: no entry for "${name}" (give its URL, or null for no link)`);
  const url = TOOLS[name];
  return url ? `<a href="${url}" ${NEW_TAB_HTML}>${escapeHtml(name)}</a>` : escapeHtml(name);
}

/** A stack or skills line as HTML, each name a link, joined by " · ". "Python/Django" is two tools; "PL/SQL" is one. */
export function toolList(names: readonly string[]): string {
  return names
    .map((name) => (Object.hasOwn(TOOLS, name) ? [name] : name.split('/')).map(toolLink).join('/'))
    .join(' · ');
}

// Longest name first, so ".NET Aspire" wins over ".NET"; a name never matches inside a word ("AgenteCliSiTef").
const MENTION = new RegExp(
  `(?<![\\p{L}\\p{N}])(?:${Object.keys(TOOLS)
    .sort((a, b) => b.length - a.length)
    .map(escapeRegExp)
    .join('|')})(?![\\p{L}\\p{N}])`,
  'gu',
);
const SKIP_TAG = /^<(\/?)(a|code|pre|h[1-6])[\s>]/i;

/** Links every mention of a tool in rendered HTML, except inside headings, links and code. */
export function linkTools(html: string): string {
  let skip = 0;
  return html
    .split(/(<[^>]*>)/)
    .map((part) => {
      if (part.startsWith('<')) {
        const tag = SKIP_TAG.exec(part);
        if (tag) skip += tag[1] ? -1 : 1;
        return part;
      }
      return skip > 0 ? part : part.replace(MENTION, (name) => toolLink(name));
    })
    .join('');
}

/** linkTools for plain text, such as a summary. */
export const linkText = (text: string) => linkTools(escapeHtml(text));
