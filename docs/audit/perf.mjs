// node docs/audit/perf.mjs <url> [runs=3] [profile=mobile|desktop]
// Lab measurement in headless Edge via CDP: FCP, LCP, CLS, TBT (long tasks after FCP), transfer size, request count.
// mobile profile = 390x844 @ DPR 2, 4x CPU slowdown, ~Slow 4G (1.6 Mbit/s down, 150 ms RTT). Lab numbers, not real-user data.
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const url = process.argv[2], runs = +(process.argv[3] || 3), profile = process.argv[4] || 'mobile';
const EDGE = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const med = (a) => [...a].sort((x, y) => x - y)[Math.floor(a.length / 2)];

async function once() {
  const port = 9300 + Math.floor(Math.random() * 500);
  const proc = spawn(EDGE, ['--headless=new', '--disable-gpu', `--remote-debugging-port=${port}`, `--user-data-dir=${fs.mkdtempSync(path.join(os.tmpdir(), 'edge-'))}`, 'about:blank'], { stdio: 'ignore' });
  let target; for (let i = 0; i < 50; i++) { try { target = (await (await fetch(`http://127.0.0.1:${port}/json/list`)).json()).find((t) => t.type === 'page'); if (target) break; } catch {} await sleep(200); }
  const ws = new WebSocket(target.webSocketDebuggerUrl); await new Promise((r) => (ws.onopen = r));
  let id = 0; const pending = new Map(); let bytes = 0, reqs = 0; const byType = {};
  const types = new Map();
  ws.onmessage = (m) => {
    const d = JSON.parse(m.data); if (d.id && pending.has(d.id)) { pending.get(d.id)(d.result || d.error); pending.delete(d.id); }
    if (d.method === 'Network.responseReceived') types.set(d.params.requestId, d.params.type);
    if (d.method === 'Network.loadingFinished') { bytes += d.params.encodedDataLength; reqs++; const t = types.get(d.params.requestId) || 'Other'; byType[t] = (byType[t] || 0) + d.params.encodedDataLength; }
  };
  const send = (method, params = {}) => new Promise((r) => { const i = ++id; pending.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
  await send('Page.enable'); await send('Network.enable'); await send('Runtime.enable'); await send('Network.setCacheDisabled', { cacheDisabled: true });
  if (profile === 'mobile') {
    await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
    await send('Emulation.setCPUThrottlingRate', { rate: 4 });
    await send('Network.emulateNetworkConditions', { offline: false, latency: 150, downloadThroughput: (1.6 * 1024 * 1024) / 8, uploadThroughput: (750 * 1024) / 8 });
  } else await send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
  await send('Page.addScriptToEvaluateOnNewDocument', { source: `
    window.__m={lcp:0,cls:0,fcp:0,tbt:0};
    new PerformanceObserver(l=>{for(const e of l.getEntries()) window.__m.lcp=e.startTime}).observe({type:'largest-contentful-paint',buffered:true});
    new PerformanceObserver(l=>{for(const e of l.getEntries()) if(!e.hadRecentInput) window.__m.cls+=e.value}).observe({type:'layout-shift',buffered:true});
    new PerformanceObserver(l=>{for(const e of l.getEntries()) if(e.name==='first-contentful-paint') window.__m.fcp=e.startTime}).observe({type:'paint',buffered:true});
    new PerformanceObserver(l=>{for(const e of l.getEntries()) if(e.startTime>=window.__m.fcp) window.__m.tbt+=Math.max(0,e.duration-50)}).observe({type:'longtask',buffered:true});` });
  await send('Page.navigate', { url });
  await sleep(profile === 'mobile' ? 9000 : 4500);
  const r = await send('Runtime.evaluate', { expression: 'JSON.stringify(window.__m)', returnByValue: true });
  ws.close(); proc.kill();
  return { ...JSON.parse(r.result.value), kb: Math.round(bytes / 1024), reqs, byType: Object.fromEntries(Object.entries(byType).map(([k, v]) => [k, Math.round(v / 1024)])) };
}
const res = []; for (let i = 0; i < runs; i++) res.push(await once());
console.log(JSON.stringify({ url, profile, runs, fcp_ms: Math.round(med(res.map((r) => r.fcp))), lcp_ms: Math.round(med(res.map((r) => r.lcp))), cls: +med(res.map((r) => r.cls)).toFixed(3), tbt_ms: Math.round(med(res.map((r) => r.tbt))), transfer_kb: med(res.map((r) => r.kb)), requests: med(res.map((r) => r.reqs)), by_type_kb: res[0].byType }));
