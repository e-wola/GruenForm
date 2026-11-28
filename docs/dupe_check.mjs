// node docs/dupe_check.mjs : lists every page's photos and flags any photo used twice on the same page
import fs from 'node:fs';
import path from 'node:path';
const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : e.name.endsWith('.html') ? [path.join(d, e.name)] : []));
let bad = 0;
for (const f of walk('site')) {
  const h = fs.readFileSync(f, 'utf8');
  const names = [...h.matchAll(/<img[^>]*src="\/img\/photos\/([a-z]+)-w\d+\.webp"/g)].map((m) => m[1]);
  const dup = names.filter((n, i) => names.indexOf(n) !== i);
  console.log(f.split(path.sep).join('/').replace('site/', '').padEnd(52), String(names.length).padStart(2), 'photos', dup.length ? 'DUPLICATES: ' + [...new Set(dup)] : 'all distinct');
  bad += dup.length;
}
console.log(bad ? 'Duplicates found' : 'No page repeats a photo.');
