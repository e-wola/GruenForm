/* GrünForm: navigation + named GSAP animations. Everything degrades to a fully visible static page. */
(function () {
  'use strict';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  /* ---------- Mobile menu ---------- */
  var burger = $('.burger'), menu = $('#menu');
  function setMenu(open) {
    if (!burger || !menu) return;
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Menü schließen' : 'Menü öffnen');
    document.body.classList.toggle('menu-open', open);
    document.documentElement.style.overflow = open ? 'hidden' : '';
    ['main', '.footer', '.skip'].forEach(function (s) { $$(s).forEach(function (e) { e.inert = open; }); });
    if (open) { menu.hidden = false; requestAnimationFrame(function () { requestAnimationFrame(function () { menu.classList.add('is-open'); var a = $('a', menu); if (a) a.focus({ preventScroll: true }); }); }); }
    else { menu.classList.remove('is-open'); setTimeout(function () { if (!menu.classList.contains('is-open')) menu.hidden = true; }, 380); }
  }
  if (burger) {
    burger.addEventListener('click', function () { setMenu(burger.getAttribute('aria-expanded') !== 'true'); });
    $$('a', menu).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && burger.getAttribute('aria-expanded') === 'true') { burger.focus(); } });
  }

  /* ---------- Desktop submenu (touch + keyboard) ---------- */
  $$('.sub-toggle').forEach(function (b) {
    b.addEventListener('click', function () {
      var li = b.parentNode, open = !li.classList.contains('is-open');
      li.classList.toggle('is-open', open); b.setAttribute('aria-expanded', String(open));
    });
  });
  document.addEventListener('click', function (e) { $$('.has-sub.is-open').forEach(function (li) { if (!li.contains(e.target)) { li.classList.remove('is-open'); $('.sub-toggle', li).setAttribute('aria-expanded', 'false'); } }); });
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    setMenu(false);
    $$('.has-sub.is-open').forEach(function (li) { li.classList.remove('is-open'); $('.sub-toggle', li).setAttribute('aria-expanded', 'false'); });
  });

  /* ---------- Animation "nav-hide": header slides away on scroll down, returns on scroll up ---------- */
  var header = $('.site-header'), lastY = window.scrollY, tick = false;
  if (header && !reduce) {
    window.addEventListener('scroll', function () {
      if (tick) return; tick = true;
      requestAnimationFrame(function () {
        var y = window.scrollY, down = y > lastY + 4, up = y < lastY - 4;
        if (down && y > 260 && !header.contains(document.activeElement) && !document.body.classList.contains('menu-open')) header.classList.add('is-hidden');
        else if (up || y < 120) header.classList.remove('is-hidden');
        lastY = y; tick = false;
      });
    }, { passive: true });
  }

  /* ---------- Animation "magnetic-btn": CTA follows the pointer slightly (fine pointers only) ---------- */
  if (!reduce && window.matchMedia('(hover:hover) and (pointer:fine)').matches) {
    $$('[data-magnetic]').forEach(function (b) {
      b.addEventListener('pointermove', function (e) {
        var r = b.getBoundingClientRect(), x = (e.clientX - r.left - r.width / 2) * 0.22, y = (e.clientY - r.top - r.height / 2) * 0.3;
        b.style.transform = 'translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px)';
      });
      b.addEventListener('pointerleave', function () { b.style.transform = ''; });
    });
  }

  /* ---------- GSAP animations ---------- */
  if (reduce) return;
  function boot() {
    if (!window.gsap || !window.ScrollTrigger) return false;
    var gsap = window.gsap, ST = window.ScrollTrigger; gsap.registerPlugin(ST);
    var hh = 92;

    function words(el, cls) {
      var txt = el.textContent.trim().split(/\s+/), out = '';
      txt.forEach(function (w, i) { out += cls === 'sw' ? '<span class="sw">' + w + '</span> ' : '<span class="w2"><span>' + w + '</span></span> '; });
      el.setAttribute('aria-label', el.textContent.trim()); el.innerHTML = out;
    }

    /* "text-reveal": headline words rise out of a mask */
    $$('[data-anim="text-reveal"]').forEach(function (el) {
      if (el.children.length) return;
      words(el, 'w2');
      gsap.from($$('.w2>span', el), { yPercent: 115, duration: 1, ease: 'power4.out', stagger: 0.045, scrollTrigger: { trigger: el, start: 'top 88%', once: true } });
    });

    /* "text-scrub": statement fills in word by word while scrolling */
    $$('[data-anim="text-scrub"]').forEach(function (el) {
      words(el, 'sw');
      gsap.to($$('.sw', el), { opacity: 1, ease: 'none', stagger: 0.12, scrollTrigger: { trigger: el, start: 'top 78%', end: 'bottom 52%', scrub: 0.5 } });
    });

    /* "stagger-up": list items fade and rise in sequence */
    $$('[data-anim="stagger-up"]').forEach(function (el) {
      var idx = Array.prototype.indexOf.call(el.parentNode.children, el);
      gsap.from(el, { y: 34, opacity: 0, duration: 0.9, delay: Math.min(idx, 3) * 0.08, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 92%', once: true } });
    });

    /* "clip-reveal": image frame opens from an inset mask while the photo settles */
    $$('[data-anim="clip-reveal"]').forEach(function (el) {
      var img = $('img', el);
      gsap.fromTo(el, { clipPath: 'inset(14% 12% 14% 12% round 40px)' }, { clipPath: 'inset(0% 0% 0% 0% round 0px)', duration: 1.4, ease: 'power3.inOut', scrollTrigger: { trigger: el, start: 'top 88%', once: true }, clearProps: 'clipPath' });
      if (img) gsap.fromTo(img, { scale: 1.25 }, { scale: 1, duration: 1.8, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 88%', once: true } });
    });

    /* "parallax": photo drifts inside its frame */
    $$('[data-anim="parallax"] img').forEach(function (img) {
      gsap.fromTo(img, { yPercent: -5 }, { yPercent: 5, ease: 'none', scrollTrigger: { trigger: img.closest('[data-anim="parallax"]'), start: 'top bottom', end: 'bottom top', scrub: true } });
    });
    $$('[data-anim="parallax-band"] .band__img').forEach(function (b) {
      gsap.fromTo(b, { yPercent: -5 }, { yPercent: 5, ease: 'none', scrollTrigger: { trigger: b.parentNode, start: 'top bottom', end: 'bottom top', scrub: true } });
    });
    var hero = $('.hero__media img');
    if (hero) gsap.to(hero, { yPercent: 9, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });

    /* "stack-cards": service cards pile up; the covered card shrinks back */
    var mm = gsap.matchMedia();
    mm.add('(min-width:901px)', function () {
      var cards = $$('.scard');
      cards.forEach(function (c, i) {
        var next = cards[i + 1]; if (!next) return;
        gsap.to(c, { scale: 0.94, ease: 'none', scrollTrigger: { trigger: next, start: 'top 85%', end: 'top ' + (hh + (i + 1) * 16) + 'px', scrub: true } });
      });
    });

    /* "path-draw": journey line is drawn as the reader scrolls, steps light up in turn */
    $$('[data-anim="path-draw"]').forEach(function (el) {
      var svg = $('.journey__svg', el), bg = $('.journey__bg', el), fg = $('.journey__fg', el), steps = $$('.journey__step', el), len = 1;
      function build() {
        var H = el.offsetHeight, ys = steps.map(function (s) { return s.offsetTop + 17; }), x0 = 30, d = 'M' + x0 + ' ' + (ys[0] - 17);
        ys.forEach(function (y, i) {
          if (!i) { d += ' L' + x0 + ' ' + y; return; }
          var p = ys[i - 1], sw = (i % 2 ? 1 : -1) * 20;
          d += ' C' + (x0 + sw) + ' ' + (p + (y - p) * 0.33) + ' ' + (x0 - sw) + ' ' + (p + (y - p) * 0.66) + ' ' + x0 + ' ' + y;
        });
        bg.setAttribute('d', d); fg.setAttribute('d', d); svg.setAttribute('viewBox', '0 0 60 ' + H); svg.style.height = H + 'px';
        len = fg.getTotalLength(); fg.style.strokeDasharray = len;
      }
      build(); el.classList.add('is-ready');
      ST.addEventListener('refreshInit', build);
      gsap.fromTo(fg, { strokeDashoffset: function () { return len; } }, { strokeDashoffset: 0, ease: 'none', scrollTrigger: { trigger: el, start: 'top 62%', end: 'bottom 72%', scrub: 0.4, invalidateOnRefresh: true } });
      steps.forEach(function (s) { ST.create({ trigger: s, start: 'top 68%', onEnter: function () { s.classList.add('is-active'); }, onLeaveBack: function () { s.classList.remove('is-active'); } }); });
    });

    window.addEventListener('load', function () { ST.refresh(); });
    return true;
  }
  if (!boot()) window.addEventListener('load', boot);
})();
