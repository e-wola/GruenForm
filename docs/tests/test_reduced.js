const out = { reduced: matchMedia('(prefers-reduced-motion: reduce)').matches };
const vis = (e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; };
out.hiddenText = [...document.querySelectorAll('main h1, main h2, main h3, main p, main li, main summary')].filter((e) => vis(e) && (+getComputedStyle(e).opacity < 0.9)).map((e) => e.tagName + ':' + e.textContent.trim().slice(0, 30)).slice(0, 10);
out.swSpans = document.querySelectorAll('.sw').length; out.gsapSplit = document.querySelectorAll('.w2').length;
out.h1Transform = getComputedStyle(document.querySelector('.is-split .w>span')).transform;
out.runningAnims = document.getAnimations().filter((a) => a.playState === 'running').length;
out.journeyReady = !!document.querySelector('.journey.is-ready');
return out;
