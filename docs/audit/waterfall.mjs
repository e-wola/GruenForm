// node docs/audit/waterfall.mjs <url> [mobile|desktop]  : single throttled load, prints the request waterfall + FCP/LCP
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
const url = process.argv[2], profile = process.argv[3] || 'mobile';
const EDGE = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const port = 9300 + Math.floor(Math.random() * 500);
const proc = spawn(EDGE, ['--headless=new', '--disable-gpu', `--remote-debugging-port=${port}`, `--user-data-dir=${fs.mkdtempSync(path.join(os.tmpdir(), 'edge-'))}`, 'about:blank'], { stdio: 'ignore' });
let target; for (let i = 0; i < 50; i++) { try { target = (await (await fetch(`http://127.0.0.1:${port}/json/list`)).json()).find((t) => t.type === 'page'); if (target) break; } catch {} await sleep(200); }
const ws = new WebSocket(target.webSocketDebuggerUrl); await new Promise((r) => (ws.onopen = r));
let id = 0; const pending = new Map(); const reqs = new Map(); let t0 = null;
ws.onmessage = (m) => {
  const d = JSON.parse(m.data); if (d.id && pending.has(d.id)) { pending.get(d.id)(d.result || d.error); pending.delete(d.id); }
  const p = d.params;
  if (d.method === 'Network.requestWillBeSent') { if (t0 === null) t0 = p.timestamp; reqs.set(p.requestId, { url: p.request.url.replace(/^https?:\/\/[^/]+/, ''), start: p.timestamp - t0 }); }
  if (d.method === 'Network.responseReceived') { const r = reqs.get(p.requestId); if (r) r.type = p.type; }
  if (d.method === 'Network.loadingFinished') { const r = reqs.get(p.requestId); if (r) { r.end = p.timestamp - t0; r.kb = Math.round(p.encodedDataLength / 1024); } }
};
const send = (method, params = {}) => new Promise((r) => { const i = ++id; pending.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
await send('Page.enable'); await send('Network.enable'); await send('Runtime.enable'); await send('Network.setCacheDisabled', { cacheDisabled: true });
if (profile === 'mobile') {
  await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
  await send('Emulation.setCPUThrottlingRate', { rate: 4 });
  await send('Network.emulateNetworkConditions', { offline: false, latency: 150, downloadThroughput: (1.6 * 1024 * 1024) / 8, uploadThroughput: (750 * 1024) / 8 });
}
if (process.env.BLOCK) await send('Network.setBlockedURLs', { urls: process.env.BLOCK.split(',') });
await send('Page.addScriptToEvaluateOnNewDocument', { source: `window.__m={};new PerformanceObserver(l=>{for(const e of l.getEntries()){window.__m.lcp=e.startTime;window.__m.lcpEl=(e.element&&e.element.tagName+'.'+e.element.className)||'';window.__m.lcpUrl=e.url}}).observe({type:'largest-contentful-paint',buffered:true});new PerformanceObserver(l=>{for(const e of l.getEntries()) if(e.name==='first-contentful-paint') window.__m.fcp=e.startTime}).observe({type:'paint',buffered:true});` });
await send('Page.navigate', { url }); await sleep(10000);
const r = await send('Runtime.evaluate', { expression: 'JSON.stringify(window.__m)', returnByValue: true });
console.log('metrics', r.result.value);
for (const x of [...reqs.values()].sort((a, b) => a.start - b.start)) console.log(String(Math.round(x.start * 1000)).padStart(6), '->', String(Math.round((x.end ?? 0) * 1000)).padStart(6), String(x.kb ?? '?').padStart(4) + 'KB', (x.type || '').padEnd(10), x.url.slice(0, 70));
ws.close(); proc.kill();
