// Writes one static HTML page per language after `vite build`:
//   dist/index.html     → Portuguese (/)
//   dist/en/index.html  → English (/en/)
// Each page carries its own title, description, canonical, hreflang and
// Open Graph tags plus the full rendered markup, which React then hydrates.
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const dist = join(root, 'dist');

const { render, messages, LOCALES, pathForLocale, SITE_URL } = await import(
  join(root, '.ssr', 'entry-server.js')
);

const template = await readFile(join(dist, 'index.html'), 'utf8');

const escapeAttr = (value) =>
  value
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');

/** Replaces exactly one match, so a renamed tag in index.html fails the build. */
function replaceOne(html, pattern, replacement, label) {
  const matches = html.match(new RegExp(pattern.source, 'g')) ?? [];
  if (matches.length !== 1) {
    throw new Error(
      `prerender: expected 1 "${label}", found ${matches.length}`
    );
  }
  return html.replace(pattern, replacement);
}

function setMeta(html, attr, key, value) {
  const pattern = new RegExp(
    `(<meta\\s+${attr}="${key.replace(/:/g, '\\:')}"\\s+content=")[^"]*(")`
  );
  return replaceOne(html, pattern, `$1${escapeAttr(value)}$2`, key);
}

const ogLocale = (locale) => locale.replace('-', '_');
const urlFor = (locale) => `${SITE_URL}${pathForLocale(locale)}`;

const alternates = [
  ...LOCALES.map(
    (locale) =>
      `<link rel="alternate" hreflang="${locale}" href="${urlFor(locale)}" />`
  ),
  `<link rel="alternate" hreflang="x-default" href="${urlFor('pt-BR')}" />`,
].join('\n    ');

for (const locale of LOCALES) {
  const t = messages[locale];
  const other = LOCALES.find((l) => l !== locale);
  let html = template;

  html = replaceOne(
    html,
    /<html lang="[^"]*">/,
    `<html lang="${locale}">`,
    'html lang'
  );
  html = replaceOne(
    html,
    /<title>[^<]*<\/title>/,
    `<title>${escapeAttr(t['seo.title'])}</title>`,
    'title'
  );
  html = replaceOne(
    html,
    /<link rel="canonical" href="[^"]*" \/>/,
    `<link rel="canonical" href="${urlFor(locale)}" />\n    ${alternates}`,
    'canonical'
  );

  html = setMeta(html, 'name', 'description', t['seo.description']);
  html = setMeta(html, 'property', 'og:title', t['seo.title']);
  html = setMeta(html, 'property', 'og:description', t['seo.description']);
  html = setMeta(html, 'property', 'og:url', urlFor(locale));
  html = setMeta(html, 'property', 'og:locale', ogLocale(locale));
  html = setMeta(html, 'property', 'og:locale:alternate', ogLocale(other));
  html = setMeta(html, 'property', 'og:image:alt', t['seo.ogImageAlt']);
  html = setMeta(html, 'name', 'twitter:title', t['seo.title']);
  html = setMeta(html, 'name', 'twitter:description', t['seo.description']);
  html = setMeta(html, 'name', 'twitter:image:alt', t['seo.ogImageAlt']);

  html = replaceOne(
    html,
    /<div id="root"><\/div>/,
    `<div id="root">${render(locale)}</div>`,
    'root'
  );

  const out = join(dist, pathForLocale(locale), 'index.html');
  await mkdir(dirname(out), { recursive: true });
  await writeFile(out, html);
  console.log(`prerendered ${pathForLocale(locale)} (${locale})`);
}
