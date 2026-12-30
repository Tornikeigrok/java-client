import type { PageMeta } from '../../constants/page-meta.ts';

const ESCAPES: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' };
const escapeHtml = (text: string) => text.replace(/[&<>"]/g, (char) => ESCAPES[char]);

const TAGS: [pattern: RegExp, field: keyof PageMeta][] = [
  [/(<title>)[^<]*(<\/title>)/, 'title'],
  [/(<meta\s+name="description"\s+content=")[^"]*(")/, 'description'],
  [/(<meta\s+property="og:title"\s+content=")[^"]*(")/, 'title'],
  [/(<meta\s+property="og:description"\s+content=")[^"]*(")/, 'description'],
];

export const withPageMeta = (html: string, meta: PageMeta) =>
  TAGS.reduce((page, [pattern, field]) => {
    if (!pattern.test(page)) throw new Error(`index.html has no tag matching ${pattern}`);
    return page.replace(pattern, (_, open: string, close: string) => open + escapeHtml(meta[field]) + close);
  }, html);
