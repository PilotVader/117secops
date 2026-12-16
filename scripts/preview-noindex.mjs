#!/usr/bin/env node
// Preview-only post-build step for preview.117secops.com (branch redesign/modes).
//
// Run AFTER `npm run build` with NEXT_PUBLIC_SITE_ENV=preview. It:
//   1. writes out/robots.txt that blocks every crawler;
//   2. writes out/.htaccess = the repo's .htaccess (all rewrites kept, unchanged)
//      plus an X-Robots-Tag noindex,nofollow,noarchive header on every response;
//   3. checks every exported HTML page carries a noindex robots meta tag and none
//      still says "index, follow". Exits non-zero on any problem so the deploy
//      job never uploads an indexable preview.
//
// Production never runs this: deploy-hostinger.yml does not call it and keeps
// excluding .htaccess from its upload.
//
// Usage: node scripts/preview-noindex.mjs [outDir]   (default: out)

import { readFileSync, writeFileSync, readdirSync, existsSync } from 'node:fs'
import { join, resolve } from 'node:path'

const outDir = resolve(process.argv[2] || 'out')
const repoHtaccess = resolve('.htaccess')
const problems = []

if (!existsSync(join(outDir, 'index.html'))) {
  console.error(`No build found at ${outDir}/index.html. Run the build first.`)
  process.exit(1)
}
if (process.env.NEXT_PUBLIC_SITE_ENV !== 'preview') {
  console.error('NEXT_PUBLIC_SITE_ENV is not "preview" in this step')
  process.exit(1)
}

// 1. robots.txt: block everything.
writeFileSync(join(outDir, 'robots.txt'), 'User-agent: *\nDisallow: /\n')

// 2. .htaccess: keep the production rules byte-for-byte, then add the header.
const base = readFileSync(repoHtaccess, 'utf8')
const previewBlock = [
  '',
  '# --- Preview only (added by scripts/preview-noindex.mjs) ---',
  '# preview.117secops.com must never appear in search results.',
  '# HTML and Next navigation data must come from the same release.',
  '# Keep the normal long lifetime for fingerprinted JS, CSS and media.',
  '<FilesMatch "[.](html?|txt|json)$">',
  '  <IfModule mod_expires.c>',
  '    ExpiresActive Off',
  '  </IfModule>',
  '  <IfModule mod_headers.c>',
  '    Header unset Cache-Control',
  '    Header always set Cache-Control "private, no-store, no-cache, max-age=0, must-revalidate"',
  '    Header unset Expires',
  '  </IfModule>',
  '</FilesMatch>',
  '<IfModule mod_headers.c>',
  '  Header always set X-Robots-Tag "noindex, nofollow, noarchive"',
  '</IfModule>',
  '',
].join('\n')
const htaccess = base.replace(/\s*$/, '\n') + previewBlock
writeFileSync(join(outDir, '.htaccess'), htaccess)
if (!htaccess.startsWith(base.replace(/\s*$/, ''))) problems.push('.htaccess rewrites were not preserved')

// 3. Every HTML page must say noindex.
function htmlFiles(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = join(dir, e.name)
    if (e.isDirectory()) return htmlFiles(p)
    return e.name.endsWith('.html') ? [p] : []
  })
}
const pages = htmlFiles(outDir)
let checked = 0
for (const file of pages) {
  const html = readFileSync(file, 'utf8')
  const metas = [...html.matchAll(/<meta[^>]+name="robots"[^>]*>/gi)].map((m) => m[0])
  // Static SEO copies without the Next layout may have no robots meta; the
  // X-Robots-Tag header and robots.txt still cover them, so only flag pages
  // whose meta tag allows indexing.
  if (metas.some((m) => !/noindex/i.test(m))) problems.push(`indexable robots meta in ${file}`)
  if (metas.length) checked++
}

console.log(`robots.txt written, .htaccess written (${htaccess.length} bytes)`)
console.log(`HTML pages: ${pages.length}, with noindex meta: ${checked}`)
if (checked === 0) problems.push('no page has a noindex robots meta tag')

if (problems.length) {
  console.error('Preview noindex check FAILED:\n - ' + problems.join('\n - '))
  process.exit(1)
}
console.log('Preview noindex check passed')
