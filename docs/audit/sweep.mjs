// node docs/audit/sweep.mjs [widths=320,375,390,768,1024,1440] [base=http://localhost:8820]
// One headless Edge session: every page x every width. Runs docs/audit/inpage.js (layout + a11y heuristics) with reduced motion
// emulated (so scroll reveals cannot hide content), and prints a compact issue table.
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const widths = (process.argv[2] || '320,375,390,768,1024,1440').split(',').map(Number);
const base = process.argv[3] || 'http://localhost:8820';
const pages = ['/', '/leistungen/', '/leistungen/gartengestaltung/', '/leistungen/terrassen-pflaster/', '/leistungen/zaun-mauern-sichtschutz/', '/leistungen/rasen-bepflanzung-bewaesserung/', '/leistungen/gartenpflege/', '/projekte/', '/preise-ablauf/', '/ueber-uns/', '/einsatzgebiet/', '/kontakt/', '/danke/', '/impressum/', '/datenschutz/', '/404.html'];
const code = fs.readFileSync(new URL('./inpage.js', import.meta.url), 'utf8');
const EDGE = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const port = 9300 + Math.floor(Math.random() * 500);
const proc = spawn(EDGE, ['--headless=new', '--disable-gpu', `--remote-debugging-port=${port}`, `--user-data-dir=${fs.mkdtempSync(path.join(os.tmpdir(), 'edge-'))}`, 'about:blank'], { stdio: 'ignore' });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let target; for (let i = 0; i < 50; i++) { try { target = (await (await fetch(`http://127.0.0.1:${port}/json/list`)).json()).find((t) => t.type === 'page'); if (target) break; } catch {} await sleep(200); }
const ws = new WebSocket(target.webSocketDebuggerUrl); await new Promise((r) => (ws.onopen = r));
let id = 0; const pending = new Map(); const jsErrors = [];
ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id && pending.has(d.id)) { pending.get(d.id)(d.result || d.error); pending.delete(d.id); } if (d.method === 'Runtime.exceptionThrown') jsErrors.push(d.params.exceptionDetails.exception?.description || d.params.exceptionDetails.text); };
const send = (method, params = {}) => new Promise((r) => { const i = ++id; pending.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
await send('Page.enable'); await send('Runtime.enable');
await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
const all = [];
for (const w of widths) {
  await send('Emulation.setDeviceMetricsOverride', { width: w, height: w < 600 ? 800 : 900, deviceScaleFactor: 1, mobile: w < 600 });
  for (const p of pages) {
    await send('Page.navigate', { url: base + p }); await sleep(1300);
    const r = await send('Runtime.evaluate', { expression: `(()=>{${code}})()`, returnByValue: true });
    const v = r.result?.value; if (!v) { all.push({ w, p, issues: ['audit script failed ' + JSON.stringify(r).slice(0, 120)] }); continue; }
    all.push({ w, p, issues: v });
  }
}
const byIssue = new Map();
for (const { w, p, issues } of all) for (const i of issues) { const k = i.replace(/\d+(\.\d+)?px/g, 'Npx'); if (!byIssue.has(k)) byIssue.set(k, new Set()); byIssue.get(k).add(`${p}@${w}`); }
console.log(`checked ${all.length} page-width combinations, ${[...byIssue.values()].reduce((a, b) => a + b.size, 0)} issue instances`);
for (const [k, s] of [...byIssue].sort((a, b) => b[1].size - a[1].size)) console.log(`- [${s.size}x] ${k}\n    e.g. ${[...s].slice(0, 4).join(', ')}`);
if (jsErrors.length) console.log('JS errors:', [...new Set(jsErrors)]);
ws.close(); proc.kill();
