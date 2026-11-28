// Visual QA helper: node docs/shoot.mjs <url> <width> <height> <outPrefix> [mobile] [maxShots]
// Drives headless Edge via CDP, scrolls the page step by step (so ScrollTrigger fires) and saves viewport screenshots.
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const [url, W, H, prefix, mobile, maxShots] = process.argv.slice(2);
const w = +W || 1440, h = +H || 900, isMobile = mobile === 'mobile', max = +maxShots || 40;
const EDGE = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const port = 9300 + Math.floor(Math.random() * 500);
const udd = fs.mkdtempSync(path.join(os.tmpdir(), 'edge-'));
const proc = spawn(EDGE, ['--headless=new', '--disable-gpu', '--hide-scrollbars', `--remote-debugging-port=${port}`, `--user-data-dir=${udd}`, 'about:blank'], { stdio: 'ignore' });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let target;
for (let i = 0; i < 50; i++) { try { const r = await fetch(`http://127.0.0.1:${port}/json/list`); const j = await r.json(); target = j.find((t) => t.type === 'page'); if (target) break; } catch {} await sleep(200); }
if (!target) { console.error('no target'); proc.kill(); process.exit(1); }
const ws = new WebSocket(target.webSocketDebuggerUrl); await new Promise((r) => (ws.onopen = r));
let id = 0; const pending = new Map(); const logs = [];
ws.onmessage = (m) => {
  const d = JSON.parse(m.data);
  if (d.id && pending.has(d.id)) { pending.get(d.id)(d.result || d.error); pending.delete(d.id); }
  if (d.method === 'Runtime.consoleAPICalled' && ['error', 'warning'].includes(d.params.type)) logs.push(d.params.type + ': ' + d.params.args.map((a) => a.value || a.description).join(' '));
  if (d.method === 'Runtime.exceptionThrown') logs.push('EXC: ' + (d.params.exceptionDetails.exception?.description || d.params.exceptionDetails.text));
  if (d.method === 'Log.entryAdded' && ['error', 'warning'].includes(d.params.entry.level)) logs.push('log ' + d.params.entry.level + ': ' + d.params.entry.text + ' ' + (d.params.entry.url || ''));
};
const send = (method, params = {}) => new Promise((r) => { const i = ++id; pending.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
const ev = async (expr) => (await send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true })).result?.value;
await send('Page.enable'); await send('Runtime.enable'); await send('Log.enable');
await send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: isMobile });
if (isMobile) await send('Emulation.setUserAgentOverride', { userAgent: 'Mozilla/5.0 (Linux; Android 13; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120 Mobile Safari/537.36' });
await send('Page.navigate', { url });
await sleep(3500);
await ev("document.documentElement.style.scrollBehavior='auto'");
if (process.env.CLICK) { await ev(`document.querySelector(${JSON.stringify(process.env.CLICK)}).click()`); await sleep(1200); }
const total = await ev('document.documentElement.scrollHeight');
fs.mkdirSync(path.dirname(prefix), { recursive: true });
let n = 0;
if (process.env.SEL) {
  // targeted mode: SEL="selector1|selector2"  OFFSET=px above element top
  for (const s of process.env.SEL.split('|')) {
    const off = +process.env.OFFSET || 120;
    await ev(`(()=>{const e=document.querySelector(${JSON.stringify(s)});if(e)window.scrollTo(0,e.getBoundingClientRect().top+scrollY-${off})})()`);
    await sleep(500); await ev('window.scrollBy(0,1)'); await sleep(900);
    const shot = await send('Page.captureScreenshot', { format: 'jpeg', quality: 62 });
    fs.writeFileSync(`${prefix}_${String(n).padStart(2, '0')}.jpg`, Buffer.from(shot.data, 'base64')); n++;
  }
  console.log(JSON.stringify({ shots: n, logs: [...new Set(logs)].slice(0, 12) })); ws.close(); proc.kill(); process.exit(0);
}
for (let y = 0; y < total && n < max; y += Math.round(h * 0.85)) {
  await ev(`window.scrollTo(0,${y})`);
  // wiggle so scroll-linked animations settle
  await sleep(350); await ev(`window.scrollTo(0,${y + 1})`); await sleep(650);
  const shot = await send('Page.captureScreenshot', { format: 'jpeg', quality: 62 });
  fs.writeFileSync(`${prefix}_${String(n).padStart(2, '0')}.jpg`, Buffer.from(shot.data, 'base64')); n++;
}
const hs = await ev('document.documentElement.scrollWidth > document.documentElement.clientWidth + 1');
console.log(JSON.stringify({ shots: n, pageHeight: total, horizontalOverflow: hs, logs: [...new Set(logs)].slice(0, 12) }));
ws.close(); proc.kill();
