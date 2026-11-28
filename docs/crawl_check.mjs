// node docs/crawl_check.mjs [base]   (preview server must be running) : status, links, assets, titles, h1, schema, alt
const base = process.argv[2] || 'http://localhost:8820';
const seen = new Map(), queue = ['/'], report = [], bad = [];
const get = async (p) => { const r = await fetch(base + p, { redirect: 'manual' }); const body = await r.text(); return { status: r.status, text: body }; };
const assets = new Set();
while (queue.length) {
  const p = queue.shift(); if (seen.has(p)) continue;
  const r = await get(p); seen.set(p, r.status);
  if (r.status !== 200) { bad.push(`${p} -> ${r.status}`); continue; }
  const h = r.text;
  const title = (h.match(/<title>(.*?)<\/title>/s) || [])[1] || '', desc = (h.match(/<meta name="description" content="([^"]*)"/) || [])[1] || '';
  const h1s = (h.match(/<h1[\s>]/g) || []).length, canon = (h.match(/rel="canonical" href="([^"]*)"/) || [])[1];
  const ld = [...h.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/gs)].map((m) => { try { return JSON.parse(m[1]); } catch { return null; } });
  const imgsNoAlt = (h.match(/<img(?![^>]*\balt=)[^>]*>/g) || []).length;
  const types = ld.flat().filter(Boolean).flatMap((o) => [].concat(o['@type']));
  report.push({ p, title: title.length, desc: desc.length, h1: h1s, canon: !!canon, ldOK: ld.every(Boolean), types: types.join(','), imgsNoAlt, emptyAlt: (h.match(/alt=""/g) || []).length });
  for (const m of h.matchAll(/(?:href|src)="([^"#?]+)(?:[?#][^"]*)?"/g)) {
    const u = m[1]; if (/^(https?:|mailto:|tel:|data:)/.test(u)) continue;
    if (/\.(css|js|webp|png|jpg|ico|woff2|svg)$/.test(u)) assets.add(u); else if (u.startsWith('/') && !seen.has(u)) queue.push(u);
  }
  for (const m of h.matchAll(/(?:srcset|imagesrcset)="([^"]*)"/g)) for (const part of m[1].split(',')) assets.add(part.trim().split(/\s+/)[0]);
}
for (const a of assets) { const r = await fetch(base + a); await r.arrayBuffer(); if (r.status !== 200) bad.push(`asset ${a} -> ${r.status}`); }
console.table(report);
console.log('pages crawled:', seen.size, '| assets checked:', assets.size);
console.log(bad.length ? 'PROBLEMS:\n' + bad.join('\n') : 'No broken internal links or assets.');
