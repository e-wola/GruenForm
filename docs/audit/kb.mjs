// node docs/audit/kb.mjs : keyboard-only walkthrough with real key events (Tab, Enter, Escape, arrows)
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
await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
const key = async (k, code = k, vk = 0) => { const o = { key: k, code, windowsVirtualKeyCode: vk }; const text = k === 'Enter' ? String.fromCharCode(13) : k === ' ' ? ' ' : undefined; await send('Input.dispatchKeyEvent', { type: text ? 'keyDown' : 'rawKeyDown', ...o, ...(text ? { text } : {}) }); await send('Input.dispatchKeyEvent', { type: 'keyUp', ...o }); await sleep(120); };
const tab = (n = 1) => (async () => { for (let i = 0; i < n; i++) await key('Tab', 'Tab', 9); })();
const active = () => ev(`(()=>{const e=document.activeElement;if(!e||e===document.body)return 'BODY';const s=getComputedStyle(e);const ol=s.outlineStyle!=='none'&&parseFloat(s.outlineWidth)>0;return e.tagName.toLowerCase()+(e.id?'#'+e.id:'')+'['+((e.getAttribute('aria-label')||e.textContent||'').trim().slice(0,24))+'] outline='+ol})()`);
const out = {};

// 1 desktop home
await send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
await send('Page.navigate', { url: base + '/' }); await sleep(2500);
const seq = []; for (let i = 0; i < 14; i++) { await tab(); seq.push(await active()); }
out.desktop_tab_order_first14 = seq;
out.desktop_all_focus_visible = seq.every((s) => /outline=true/.test(s));
// dropdown opens by keyboard focus?
await ev(`document.querySelector('.sub-toggle').focus()`); await sleep(200);
out.dropdown_visible_on_focus = await ev(`getComputedStyle(document.querySelector('.sub')).visibility`);

// 2 mobile menu
await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
await send('Page.navigate', { url: base + '/' }); await sleep(2500);
await ev(`document.querySelector('.burger').focus()`); await key('Enter', 'Enter', 13); await sleep(700);
out.menu_open = await ev(`document.querySelector('.burger').getAttribute('aria-expanded')`);
out.focus_after_open = await active();
out.main_inert_while_open = await ev(`document.querySelector('main').inert`);
await tab(3); out.focus_after_3_tabs = await active();
await key('Escape', 'Escape', 27); await sleep(700);
out.menu_closed = await ev(`document.querySelector('.burger').getAttribute('aria-expanded')`);
out.focus_returns_to = await active();
out.main_inert_after_close = await ev(`document.querySelector('main').inert`);

// 3 contact form keyboard
await send('Emulation.setDeviceMetricsOverride', { width: 1024, height: 800, deviceScaleFactor: 1, mobile: false });
await send('Page.navigate', { url: base + '/kontakt/' }); await sleep(2500);
await ev(`document.querySelector('input[name=leistung]').focus()`); await key(' ', 'Space', 32);
out.checkbox_toggled_by_space = await ev(`document.querySelector('input[name=leistung]').checked`);
await ev(`document.querySelector('[data-next]').focus()`); await key('Enter', 'Enter', 13); await sleep(300); await key('Enter', 'Enter', 13); await sleep(300);
out.step_after_two_enters = await ev(`[...document.querySelectorAll('.enq__step')].findIndex(s=>!s.hidden)+1`);
out.focus_on_step_heading = await active();
await ev(`document.querySelector('[data-send]').focus()`); await key('Enter', 'Enter', 13); await sleep(300);
out.error_focus = await active();
out.name_aria_describedby = await ev(`document.querySelector('#f-name').getAttribute('aria-describedby')`);
out.name_error_text = await ev(`document.querySelector('#err-name').textContent`);

console.log(JSON.stringify(out, null, 1));
ws.close(); proc.kill();
