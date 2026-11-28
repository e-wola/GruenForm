// Static build: node build.mjs  ->  writes ./site   (run `python docs/prep_images.py` first when photos change)
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { CONFIG as C } from './src/config.js';
import { renderHead, renderHeader, renderFooter } from './src/layout.js';
import { allPages } from './src/pages.js';

const OUT = 'site';
const write = (p, s) => { fs.mkdirSync(path.dirname(path.join(OUT, p)), { recursive: true }); fs.writeFileSync(path.join(OUT, p), s); };

// Server-side word split for H1: text paints immediately (good LCP, works without JS); the reveal is CSS only.
function splitHeadings(html) {
  return html.replace(/<h1 class="([^"]*)" data-split>(.*?)<\/h1>/gs, (m, cls, inner) => {
    const plain = inner.replace(/<[^>]+>/g, '');
    let em = false, i = 0; const out = [];
    for (const t of inner.match(/<[^>]+>|[^<\s]+/g) || []) {
      if (t === '<em>') { em = true; continue; }
      if (t === '</em>') { em = false; continue; }
      out.push(`<span class="w" aria-hidden="true"><span class="${em ? 'em' : ''}" style="--i:${i++}">${t}</span></span>`);
    }
    return `<h1 class="${cls.replace('is-split-src', 'is-split')}" aria-label="${plain.replace(/"/g, '&quot;')}">${out.join(' ')}</h1>`;
  });
}

const ver = (f) => crypto.createHash('md5').update(fs.readFileSync(path.join(OUT, f))).digest('hex').slice(0, 8);
write('js/site.config.js', `window.GF=${JSON.stringify({ phoneTel: C.phoneTel, phoneDisplay: C.phoneDisplay, whatsapp: C.whatsapp, formEndpoint: C.formEndpoint ? C.basePath + C.formEndpoint : null, base: C.basePath, prices: C.prices, pricesConfirmed: C.pricesConfirmedByClient, plzCore: C.plzCore })};`);
const V = { '/css/main.css': ver('css/main.css'), '/js/main.js': ver('js/main.js'), '/js/tools.js': ver('js/tools.js'), '/js/forms.js': ver('js/forms.js'), '/js/site.config.js': ver('js/site.config.js') };
const versioned = (html) => Object.entries(V).reduce((h, [u, v]) => h.split(`"${u}"`).join(`"${u}?v=${v}"`), html);
const rebase = (html) => {
  const B = C.basePath; if (!B) return html;
  return html.replace(/(href|src|action)="\/(?!\/)/g, `$1="${B}/`).replace(/srcset="([^"]*)"/g, (m, v) => `srcset="${v.replace(/(^|,\s*)\//g, `$1${B}/`)}"`).replace(/imagesrcset="([^"]*)"/g, (m, v) => `imagesrcset="${v.replace(/(^|,\s*)\//g, `$1${B}/`)}"`);
};

const pages = allPages();
for (const p of pages) {
  const html = `${renderHead(p)}
${renderHeader(p.path).replace('__BODY__', p.bodyClass || '')}
<main id="main">
${p.body}
</main>
${renderFooter()}`;
  const file = p.file || (p.path === '/' ? 'index.html' : p.path.replace(/^\//, '') + 'index.html');
  write(file, rebase(versioned(splitHeadings(html))));
}

const indexable = pages.filter((p) => !p.noindex && p.path !== '/404.html');
const today = new Date().toISOString().slice(0, 10);
write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${indexable.map((p) => `  <url><loc>${C.siteUrl}${p.path}</loc><lastmod>${today}</lastmod></url>`).join('\n')}\n</urlset>\n`);
write('robots.txt', C.staging ? 'User-agent: *\nDisallow: /\n' : `User-agent: *\nAllow: /\nDisallow: /api/\n\nSitemap: ${C.siteUrl}/sitemap.xml\n`);
console.log(`built ${pages.length} pages (${indexable.length} in sitemap)`);
