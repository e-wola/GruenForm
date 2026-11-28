// node docs/audit/inp.mjs  : INP-style check. Real clicks/typing via CDP under 4x CPU slowdown, durations from the Event Timing API.
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
const base = process.argv[2] || 'http://localhost:8830';
const EDGE = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const port = 9300 + Math.floor(Math.random() * 500);
const proc = spawn(EDGE, ['--headless=new', '--disable-gpu', `--remote-debugging-port=${port}`, `--user-data-dir=${fs.mkdtempSync(path.join(os.tmpdir(), 'edge-'))}`, 'about:blank'], { stdio: 'ignore' });
let target; for (let i = 0; i < 50; i++) { try { target = (await (await fetch(`http://127.0.0.1:${port}/json/list`)).json()).find((t) => t.type === 'page'); if (target) break; } catch {} await sleep(200); }
const ws = new WebSocket(target.webSocketDebuggerUrl); await new Promise((r) => (ws.onopen = r));
let id = 0; const pending = new Map();
ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id && pending.has(d.id)) { pending.get(d.id)(d.result || d.error); pending.delete(d.id); } };
const send = (method, params = {}) => new Promise((r) => { const i = ++id; pending.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
const ev = async (e) => (await send('Runtime.evaluate', { expression: e, returnByValue: true, awaitPromise: true })).result?.value;
await send('Page.enable'); await send('Runtime.enable');
await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
await send('Emulation.setCPUThrottlingRate', { rate: 4 });
await send('Page.addScriptToEvaluateOnNewDocument', { source: `window.__ev=[];new PerformanceObserver(l=>{for(const e of l.getEntries()) window.__ev.push([e.name,Math.round(e.duration),e.target&&e.target.tagName+'.'+(e.target.className||'').toString().split(' ')[0]])}).observe({type:'event',durationThreshold:16,buffered:true});` });
const click = async (sel) => {
  await ev(`document.documentElement.style.scrollBehavior='auto';document.querySelector(${JSON.stringify(sel)}).scrollIntoView({block:'center'})`); await sleep(400);
  const r = JSON.parse(await ev(`(()=>{const b=document.querySelector(${JSON.stringify(sel)}).getBoundingClientRect();return JSON.stringify([b.x+b.width/2,b.y+b.height/2])})()`));
  for (const type of ['mousePressed', 'mouseReleased']) await send('Input.dispatchMouseEvent', { type, x: r[0], y: r[1], button: 'left', clickCount: 1 });
  await sleep(600);
};
const out = {};
const run = async (name, url, steps) => {
  await send('Page.navigate', { url: base + url }); await sleep(3500); await ev('window.__ev.length=0');
  for (const s of steps) { if (s.click) await click(s.click); if (s.type) { await click(s.focus); await send('Input.insertText', { text: s.type }); await sleep(500); } if (s.key) { for (const k of s.key) { await send('Input.dispatchKeyEvent', { type: 'keyDown', key: k }); await send('Input.dispatchKeyEvent', { type: 'keyUp', key: k }); await sleep(300); } } }
  const evs = JSON.parse(await ev('JSON.stringify(window.__ev)')); out[name] = { interactions_over_16ms: evs.length, worst_ms: Math.max(0, ...evs.map((e) => e[1])), worst: evs.sort((a, b) => b[1] - a[1])[0] || null };
};
await run('home: burger open/close, FAQ, quick link focus', '/', [{ click: '.burger' }, { click: '.burger' }, { click: '.faq summary' }, { click: '.faq summary:nth-of-type(1)' }]);
await run('leistungen: finder choices', '/leistungen/', [{ click: 'input[name=start][value=neu]' }, { click: 'input[name=wish][value=sitzen]' }, { click: 'input[name=when][value=bald]' }]);
await run('preise: calculator typing', '/preise-ablauf/', [{ focus: '#c-amount', type: '45' }, { click: '#c-access' }]);
await run('projekte: filter chips', '/projekte/', [{ click: '.chip[data-filter=zaun]' }, { click: '.chip[data-filter=alle]' }]);
await run('kontakt: step navigation', '/kontakt/', [{ click: '.pick' }, { click: '[data-next]' }, { click: '[data-next]' }]);
console.log(JSON.stringify(out, null, 1));
ws.close(); proc.kill();
