const vw = document.documentElement.clientWidth; const res = [];
document.querySelectorAll('main *').forEach((e) => { const r = e.getBoundingClientRect(); if (r.width && r.right > vw + 0.5) res.push(e.tagName + '.' + (e.className.baseVal ?? e.className) + '#' + e.id + ' right=' + Math.round(r.right) + ' w=' + Math.round(r.width)); });
return { vw, sw: document.documentElement.scrollWidth, res: res.slice(0, 12) };
