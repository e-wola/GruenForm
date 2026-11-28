import { CONFIG as C } from './config.js';
import { SERVICES, JOURNEY, HOME_FAQ, PROJECT_ITEMS, FILTERS } from './content.js';
import { esc, picture, preloadImg, grass, kicker, faqBlock, faqLd, ctaBand, pageHero, journey, baSlider, waLink, url } from './layout.js';

const svc = (slug) => SERVICES.find((s) => s.slug === slug);
const arrow = '<svg class="arr" width="18" height="12" viewBox="0 0 18 12" aria-hidden="true"><path d="M1 6h15M11 1l5 5-5 5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';

/* ---------- reusable tools markup ---------- */
const plzTool = () => `<form class="plz" data-tool="plz" novalidate>
  <label for="plz-in">Ihre Postleitzahl</label>
  <div class="plz__row"><input id="plz-in" name="plz" inputmode="numeric" maxlength="5" autocomplete="postal-code" placeholder="z. B. 82110" aria-describedby="plz-out"><button class="btn btn--forest" type="submit">Prüfen</button></div>
  <p class="plz__out" id="plz-out" role="status" aria-live="polite"></p></form>`;

function calcTool() {
  const groups = [...new Set(C.prices.map((p) => p.group))];
  const opts = groups.map((g) => `<optgroup label="${esc(g)}">${C.prices.filter((p) => p.group === g).map((p) => `<option value="${p.id}">${esc(p.label)}</option>`).join('')}</optgroup>`).join('');
  return `<form class="calc" data-tool="calc" id="rechner" novalidate>
  <div class="calc__in">
    <div class="field"><label for="c-type">Was planen Sie?</label><select id="c-type" name="type">${opts}</select></div>
    <div class="field"><label for="c-amount" id="c-amount-l">Fläche in m²</label><input id="c-amount" name="amount" type="number" inputmode="decimal" min="1" step="any" placeholder="z. B. 30" aria-describedby="c-err"></div>
    <fieldset class="checks"><legend class="sr">Zusätzliche Faktoren</legend>
      <label class="check"><input type="checkbox" id="c-access"><span>Schwieriger Zugang (Hanglage, enge Zufahrt, kein Maschinenzugang)</span></label>
      <label class="check" id="c-removal-wrap"><input type="checkbox" id="c-removal"><span>Alten Belag entfernen und entsorgen</span></label>
    </fieldset>
    <p class="calc__err" id="c-err" role="alert"></p>
  </div>
  <div class="calc__out" role="status" aria-live="polite">
    <p class="calc__label">Orientierungswert</p>
    <p class="calc__sum" id="c-sum">Bitte Menge eingeben</p>
    <p class="calc__unit" id="c-unit"></p>
    <a class="btn btn--leaf" id="c-cta" href="/kontakt/">Genauen Preis anfragen</a>
    <p class="calc__note">Marktübliche Richtwerte für Privatgärten im Raum München. Das ist kein Angebot: Den verbindlichen Preis nennen wir nach der Besichtigung.</p>
  </div></form>`;
}

function finderTool() {
  const radio = (name, items) => items.map(([v, t, d]) => `<label class="opt"><input type="radio" name="${name}" value="${v}"><span><b>${t}</b>${d ? `<small>${d}</small>` : ''}</span></label>`).join('');
  return `<form class="finder" data-tool="finder" novalidate>
  <div class="finder__q">
    <fieldset><legend>1 · Wo stehen Sie?</legend><div class="opts">${radio('start', [['neu', 'Neuer Garten', 'Neubau oder leeres Grundstück'], ['umbau', 'Umgestalten', 'Der Garten soll neu werden'], ['einzel', 'Einzelmaßnahme', 'Ein konkretes Vorhaben'], ['pflege', 'Zu viel Arbeit', 'Der Garten soll gepflegt werden']])}</div></fieldset>
    <fieldset><legend>2 · Was ist Ihnen am wichtigsten?</legend><div class="opts">${radio('wish', [['sitzen', 'Sitzplatz', 'Terrasse und Wege'], ['grenze', 'Privatsphäre', 'Zaun und Sichtschutz'], ['gruen', 'Grün', 'Rasen, Beete, Hecken'], ['leicht', 'Wenig Aufwand', 'Pflegeleicht bleiben'], ['gesamt', 'Gesamtbild', 'Alles aus einem Guss']])}</div></fieldset>
    <fieldset><legend>3 · Wann soll es losgehen?</legend><div class="opts">${radio('when', [['bald', 'So bald wie möglich', ''], ['quartal', 'In den nächsten Monaten', ''], ['spaeter', 'Später', ''], ['info', 'Ich informiere mich nur', '']])}</div></fieldset>
  </div>
  <div class="finder__out" role="status" aria-live="polite"><p class="finder__hint">Beantworten Sie die ersten beiden Fragen und wir zeigen Ihnen, womit Sie am besten anfangen.</p></div></form>`;
}

/* ---------- HOME ---------- */
function home() {
  const quick = SERVICES.map((s) => `<li><a href="/kontakt/?leistung=${s.slug}">${esc(s.nav)}${arrow}</a></li>`).join('');
  const stack = SERVICES.map((s, i) => `<article class="scard" style="--i:${i}" data-stack>
    <div class="scard__txt"><span class="scard__n">${s.num}</span><h3 class="h3">${esc(s.name)}</h3><p>${esc(s.short)}</p>
      <ul class="scard__tags">${s.offers.slice(0, 3).map((o) => `<li>${esc(o[0])}</li>`).join('')}</ul>
      <a class="link-arrow" href="/leistungen/${s.slug}/">Mehr zu ${esc(s.nav)} ${arrow}</a></div>
    <figure class="scard__img frame">${picture(s.img, s.name + '', { sizes: '(min-width:900px) 44vw, 90vw' })}</figure></article>`).join('');
  const gal = PROJECT_ITEMS.filter((p) => p.home).map((p, i) => `<li class="gal__item gal__item--${i % 3}"><a href="/leistungen/${p.slug}/"><div class="frame">${picture(p.img, p.cap + '', { sizes: '(min-width:900px) 34vw, 78vw' })}</div><p><b>${esc(p.label)}</b><span>${esc(p.cap)}</span></p></a></li>`).join('');
  const ways = [['Klare Absprachen', 'Leistungsumfang, Preis und Zeitplan stehen schriftlich im Angebot, bevor wir anfangen.'], ['Sorgfalt im Unterbau', 'Was später unter Belag und Rasen liegt, entscheidet über die Haltbarkeit. Dort sparen wir nicht.'], ['Ein Ansprechpartner', 'Sie wissen, wen Sie anrufen, wenn etwas unklar ist.'], ['Aufgeräumter Abschluss', 'Wir übergeben die Fläche gesäubert und gehen am Ende gemeinsam einmal alles durch.']];
  return {
    path: '/', bodyClass: 'home',
    title: 'Garten- und Landschaftsbau Germering | GrünForm GmbH',
    desc: 'GrünForm Garten- und Landschaftsbau in Germering: Gartengestaltung, Terrassen, Zäune, Rasen und Pflege im Münchner Westen. Jetzt unverbindlich anfragen.',
    preload: preloadImg('hero', '100vw'),
    ld: [faqLd(HOME_FAQ)],
    body: `
<section class="hero">
  <div class="hero__media" data-anim="hero-reveal">${picture('hero', 'Frisch angelegter Wohngarten mit Natursteinterrasse, Rasen und Staudenbeeten', { eager: true, sizes: '100vw' })}</div>
  <div class="hero__scrim" aria-hidden="true"></div>
  <div class="wrap hero__in">
    <div class="hero__text">
      <p class="hero__kick"><span></span>Germering · Münchner Westen</p>
      <h1 class="display is-split-src" data-split>Garten- und Landschaftsbau in Germering, <em>für Gärten, in denen man gern bleibt.</em></h1>
      <p class="hero__lead">Wir planen, bauen und pflegen Gärten im Münchner Westen: Terrassen, Wege, Zäune, Rasen und Pflanzungen aus einer Hand.</p>
      <div class="hero__ctas"><a class="btn btn--leaf btn--lg" href="/kontakt/" data-magnetic>Anfrage stellen</a><a class="btn btn--ghost btn--lg" href="tel:${C.phoneTel}">${C.phoneDisplay}</a></div>
    </div>
    <aside class="quick" aria-label="Schnellstart"><p class="quick__h">Womit können wir helfen?</p><ul>${quick}</ul></aside>
  </div>
  
  ${grass('var(--paper)', 'grass--hero', 3)}
</section>

<div class="ticker" aria-hidden="true"><div class="ticker__track" data-anim="marquee">${[0, 1].map(() => '<ul>' + ['Gartengestaltung', 'Terrassen & Pflaster', 'Zaun & Sichtschutz', 'Rasen & Bewässerung', 'Gartenpflege', 'Germering', 'Münchner Westen'].map((t) => `<li>${t}</li>`).join('') + '</ul>').join('')}</div></div>

<section class="section intro"><div class="wrap intro__in">
  <div>${kicker('01', 'Unser Ansatz')}
  <p class="statement" data-anim="text-scrub">Ein Garten entsteht nicht auf dem Plan allein. Er entsteht im Boden, im Unterbau, in der Wahl der Pflanzen und in der Pflege danach. Deshalb begleiten wir Ihr Projekt von der ersten Idee bis zum gepflegten Ergebnis.</p></div>
  <ol class="pillars"><li data-anim="stagger-up"><b>Planen</b><span>Besichtigung, Beratung und ein Entwurf, der zu Haus und Grundstück passt.</span></li><li data-anim="stagger-up"><b>Bauen</b><span>Erdarbeiten, Pflaster, Zaun, Rasen und Pflanzung in einem abgestimmten Ablauf.</span></li><li data-anim="stagger-up"><b>Pflegen</b><span>Einmalig, saisonal oder im Pflegeabo, damit der Garten so bleibt, wie er gebaut wurde.</span></li></ol>
</div></section>

<section class="section stack" id="leistungen"><div class="wrap">
  <div class="sec-head">${kicker('02', 'Leistungen')}<h2 class="h2" data-anim="text-reveal">Fünf Leistungen, die ineinandergreifen.</h2><p class="sec-head__p">Sie können einzelne Leistungen anfragen oder den ganzen Garten aus einer Hand umsetzen lassen.</p></div>
  <div class="stack__list">${stack}</div>
  <p class="swipe-hint" aria-hidden="true"><svg width="18" height="12" viewBox="0 0 18 12"><path d="M17 6H2M7 1L2 6l5 5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>Nach links wischen für alle fünf Leistungen</p>
</div></section>

<section class="section ba-sec"><div class="wrap ba-sec__in">
  <div class="ba-sec__txt">${kicker('03', 'Wirkung')}<h2 class="h2" data-anim="text-reveal">Vorher, nachher: so verändert Gestaltung den Blick in den Garten.</h2>
  <p>Ein ungenutzter Gartenteil wird zum Ort mit Sitzplatz, Rasen und Pflanzen. Ziehen Sie den Regler und sehen Sie, was bei einer Umgestaltung möglich ist.</p>
  <a class="link-arrow" href="/projekte/">Alle Beispiele ansehen ${arrow}</a></div>
  ${baSlider('vorher', 'nachher')}
</div></section>

<section class="section journey-sec"><div class="wrap journey-sec__in">
  <div class="journey-sec__head">${kicker('04', 'Ablauf')}<h2 class="h2" data-anim="text-reveal">Von der Anfrage bis zum fertigen Garten: fünf klare Schritte.</h2><p>So wissen Sie jederzeit, wo Ihr Projekt steht und was als Nächstes passiert.</p><a class="link-arrow link-arrow--light" href="/preise-ablauf/">Preise und Ablauf im Detail ${arrow}</a></div>
  ${journey(JOURNEY)}
</div></section>

<section class="section gal-sec"><div class="wrap">
  <div class="sec-head sec-head--row"><div>${kicker('05', 'Beispiele')}<h2 class="h2" data-anim="text-reveal">Was entstehen kann.</h2></div>
  <div class="gal__ctrl"><button type="button" class="round" data-gal="prev" aria-label="Zurück"><svg viewBox="0 0 18 12" width="18" height="12" aria-hidden="true"><path d="M17 6H2M7 1L2 6l5 5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg></button><button type="button" class="round" data-gal="next" aria-label="Weiter">${arrow}</button></div></div>
</div>
<div class="gal" data-anim="h-gallery" tabindex="0" role="region" aria-label="Beispielbilder, horizontal scrollbar"><ul class="gal__track">${gal}</ul></div>
</section>

<section class="section ways"><div class="wrap ways__in">
  <figure class="ways__img frame" data-anim="clip-reveal">${picture('team', 'Zwei Landschaftsgärtner tragen Stauden über eine Gartenbaustelle', { sizes: '(min-width:900px) 40vw, 90vw' })}</figure>
  <div>${kicker('06', 'Arbeitsweise')}<h2 class="h2" data-anim="text-reveal">Wie wir arbeiten.</h2>
  <ol class="ways__list">${ways.map(([t, d], i) => `<li data-anim="stagger-up"><span>0${i + 1}</span><div><h3>${t}</h3><p>${d}</p></div></li>`).join('')}</ol>
  <a class="link-arrow" href="/ueber-uns/">Mehr über GrünForm ${arrow}</a></div>
</div></section>

<section class="section area"><div class="wrap area__in">
  <div>${kicker('07', 'Einsatzgebiet')}<h2 class="h2" data-anim="text-reveal">Germering und der Münchner Westen.</h2>
  <p>Unser Sitz ist Germering. Von hier aus arbeiten wir in den umliegenden Gemeinden und im Münchner Westen. Prüfen Sie kurz, ob Ihr Ort dabei ist.</p>
  <ul class="towns">${C.towns.slice(0, 8).map((t) => `<li>${t}</li>`).join('')}<li><a href="/einsatzgebiet/">alle Orte ${arrow}</a></li></ul></div>
  <div class="card">${plzTool()}</div>
</div></section>

${faqBlock(HOME_FAQ)}
${ctaBand()}`,
  };
}

/* ---------- LEISTUNGEN hub ---------- */
function leistungen() {
  const rows = SERVICES.map((s) => `<li class="index__row"><a href="/leistungen/${s.slug}/"><span class="index__n">${s.num}</span><span class="index__t">${esc(s.name)}</span><span class="index__d">${esc(s.short)}</span>${arrow}<span class="index__pv frame" aria-hidden="true">${picture(s.img, '', { sizes: '320px' })}</span></a></li>`).join('');
  return {
    path: '/leistungen/', title: 'Leistungen im Garten- und Landschaftsbau | GrünForm', crumbs: [['Leistungen', '/leistungen/']],
    desc: 'Leistungen von GrünForm in Germering: Gartengestaltung, Terrassen und Pflaster, Zaun und Sichtschutz, Rasen und Bewässerung, Gartenpflege.',
    body: `${pageHero({ crumbs: [['Leistungen', '/leistungen/']], kick: ['01', 'Leistungen'], h1: 'Alles, was ein Garten braucht, aus einer Hand.', lead: 'Von der ersten Skizze bis zur laufenden Pflege: Wählen Sie eine Leistung oder lassen Sie uns den ganzen Garten gemeinsam angehen.', tone: 'paper' })}
<section class="section index-sec"><div class="wrap"><ul class="index" data-anim="hover-preview">${rows}</ul></div></section>
<section class="section finder-sec"><div class="wrap">
  <div class="sec-head">${kicker('02', 'Orientierung')}<h2 class="h2" data-anim="text-reveal">Welche Leistung passt zu Ihrem Vorhaben?</h2><p class="sec-head__p">Drei Fragen, eine Empfehlung. Das ersetzt keine Beratung, gibt Ihnen aber einen sinnvollen Startpunkt.</p></div>
  ${finderTool()}</div></section>
${ctaBand()}`,
  };
}

/* ---------- SERVICE pages ---------- */
function servicePage(s) {
  const rel = s.related.map(svc);
  const ld = [
    { '@context': 'https://schema.org', '@type': 'Service', name: s.name, serviceType: s.name, url: url(`/leistungen/${s.slug}/`), provider: { '@id': url('/#business') }, areaServed: C.towns.slice(0, 6).map((t) => ({ '@type': 'City', name: t })), description: s.desc },
    faqLd(s.faq),
  ];
  return {
    path: `/leistungen/${s.slug}/`, title: s.title, desc: s.desc, ld,
    crumbs: [['Leistungen', '/leistungen/'], [s.nav, `/leistungen/${s.slug}/`]],
    preload: preloadImg(s.img, '(min-width:900px) 46vw, 100vw'),
    body: `${pageHero({ crumbs: [['Leistungen', '/leistungen/'], [s.nav, `/leistungen/${s.slug}/`]], kick: [s.num, 'Leistung'], h1: esc(s.h1), lead: esc(s.lead), img: s.img, alt: s.name + '' })}
<section class="section offers"><div class="wrap offers__in">
  <div class="offers__head">${kicker('A', 'Im Überblick')}<h2 class="h2" data-anim="text-reveal">Was wir für Sie tun.</h2><a class="btn btn--forest" href="/kontakt/?leistung=${s.slug}">Dazu anfragen</a></div>
  <ol class="offers__list">${s.offers.map(([t, d], i) => `<li data-anim="stagger-up"><span>0${i + 1}</span><div><h3>${esc(t)}</h3><p>${esc(d)}</p></div></li>`).join('')}</ol>
</div></section>
<div class="band" data-anim="parallax-band"><div class="band__img">${picture(s.band, s.bandAlt + '', { sizes: '100vw' })}</div></div>
<section class="section how"><div class="wrap">
  <div class="sec-head">${kicker('B', 'Vorgehen')}<h2 class="h2" data-anim="text-reveal">So gehen wir vor.</h2></div>
  <ol class="how__steps">${s.steps.map(([t, d], i) => `<li data-anim="stagger-up"><b>0${i + 1}</b><h3>${esc(t)}</h3><p>${esc(d)}</p></li>`).join('')}</ol>
</div></section>
<section class="section opts-sec"><div class="wrap opts-sec__in">
  <div>${kicker('C', 'Optionen')}<h2 class="h2" data-anim="text-reveal">${esc(s.optionsTitle)}</h2>
  <aside class="price-hint"><p><b>Wie teuer wird das?</b> Richtwerte für diese Leistung finden Sie im Orientierungsrechner. Verbindliche Preise gibt es nach der Besichtigung.</p><a class="link-arrow" href="/preise-ablauf/?r=${s.calc}#rechner">Zum Rechner ${arrow}</a></aside></div>
  <dl class="dl">${s.options.map(([t, d]) => `<div data-anim="stagger-up"><dt>${esc(t)}</dt><dd>${esc(d)}</dd></div>`).join('')}</dl>
</div></section>
<section class="section rel"><div class="wrap"><p class="rel__h">Dazu passt oft</p><div class="rel__grid">${rel.map((r) => `<a class="rel__card" href="/leistungen/${r.slug}/"><span class="frame">${picture(r.img, '', { sizes: '(min-width:900px) 30vw, 90vw' })}</span><span class="rel__t"><b>${esc(r.name)}</b>${esc(r.short)}</span>${arrow}</a>`).join('')}</div></div></section>
${faqBlock(s.faq, 'Häufige Fragen zu ' + esc(s.nav))}
${ctaBand('Sprechen wir über Ihr Vorhaben.', 'Schildern Sie uns kurz, was Sie vorhaben. Wir melden uns persönlich bei Ihnen.')}`,
  };
}

/* ---------- PROJEKTE ---------- */
function projekte() {
  const items = PROJECT_ITEMS.map((p) => `<li class="pgrid__item" data-type="${p.type}"><a href="/leistungen/${p.slug}/"><div class="frame">${picture(p.img, p.cap + '', { sizes: '(min-width:900px) 32vw, 90vw' })}</div><p><b>${esc(p.label)}</b><span>${esc(p.cap)}</span></p></a></li>`).join('');
  return {
    path: '/projekte/', title: 'Projekte & Beispiele | GrünForm Gartenbau Germering', crumbs: [['Projekte', '/projekte/']],
    desc: 'Beispiele für Gärten, Terrassen, Zäune und Pflanzungen im Garten- und Landschaftsbau. Filtern Sie nach Leistung und lassen Sie sich inspirieren.',
    body: `${pageHero({ crumbs: [['Projekte', '/projekte/']], kick: ['01', 'Projekte'], h1: 'Gärten, Terrassen und Zäune: so kann es aussehen.', lead: 'Beispiele für die Art von Arbeit, die wir bauen: Gärten, Terrassen, Zäune und Pflanzungen im Münchner Westen.', tone: 'paper' })}
<section class="section pg"><div class="wrap">
  <div class="filters" role="group" aria-label="Nach Leistung filtern">${FILTERS.map(([k, t], i) => `<button type="button" class="chip${i === 0 ? ' is-on' : ''}" data-filter="${k}" aria-pressed="${i === 0}">${t}</button>`).join('')}</div>
  <ul class="pgrid" data-anim="filter-grid">${items}</ul>
  <p class="pg__empty" hidden>Zu diesem Filter gibt es noch keine Beispiele.</p>
</div></section>
<section class="section ba-sec ba-sec--alt"><div class="wrap ba-sec__in">
  <div class="ba-sec__txt">${kicker('02', 'Vorher / Nachher')}<h2 class="h2" data-anim="text-reveal">Ein Gartenteil, zwei Zustände.</h2><p>Ziehen Sie den Regler: links der Ausgangszustand, rechts ein Beispiel für die fertige Gestaltung mit Terrasse, Rasen, Beeten und Sichtschutz.</p></div>
  ${baSlider('vorher', 'nachher')}</div></section>
${ctaBand('Ihr Garten als Nächstes?', 'Beschreiben Sie Ihr Vorhaben in drei Schritten. Fotos Ihres Gartens helfen uns bei der Einschätzung.')}`,
  };
}

/* ---------- PREISE & ABLAUF ---------- */
function preise() {
  const factors = [['Fläche und Zugang', 'Je größer die Fläche, desto geringer meist der Preis pro Quadratmeter. Enge Zufahrten und Hanglagen erhöhen den Aufwand.'], ['Zustand des Grundstücks', 'Alter Belag, Wurzeln, verdichteter Boden oder Höhenunterschiede kosten Zeit, bevor der eigentliche Bau beginnt.'], ['Material und Qualität', 'Betonstein, Naturstein und Feinsteinzeug liegen preislich weit auseinander. Das Material macht oft den größten Unterschied.'], ['Unterbau und Entwässerung', 'Tragfähiger Aufbau und sauberes Gefälle sind unsichtbar, entscheiden aber über die Haltbarkeit.'], ['Planung und Sonderwünsche', 'Ein Entwurf, Stufen, Mauern oder besondere Pflanzen kommen zum Grundpreis hinzu.']];
  return {
    path: '/preise-ablauf/', title: 'Preise & Ablauf | Gartenbau Kosten Germering | GrünForm', crumbs: [['Preise & Ablauf', '/preise-ablauf/']],
    desc: 'Was kostet Gartenbau? Orientierungsrechner für Terrasse, Zaun, Rasen und Pflege plus Ablauf von der Anfrage bis zum Garten bei GrünForm in Germering.',
    ld: [faqLd([['Wie genau ist der Preisrechner?', 'Der Rechner gibt marktübliche Spannen für Privatgärten im Raum München an. Er ersetzt kein Angebot. Den verbindlichen Preis nennen wir nach der Besichtigung.'], ['Warum gibt es so große Preisspannen?', 'Material, Zustand des Untergrunds, Zugang und Ausstattung beeinflussen den Preis stark. Deshalb nennen wir Spannen statt fester Zahlen.']])],
    body: `${pageHero({ crumbs: [['Preise & Ablauf', '/preise-ablauf/']], kick: ['01', 'Preise & Ablauf'], h1: 'Was ein Garten kostet und wie wir dorthin kommen.', lead: 'Offene Zahlen als Orientierung, ein klarer Ablauf als Sicherheit. Wir erklären, wovon der Preis abhängt, und zeigen den Weg von der Anfrage bis zur Pflege.', tone: 'paper' })}
<section class="section factors"><div class="wrap factors__in"><div>${kicker('A', 'Preisfaktoren')}<h2 class="h2" data-anim="text-reveal">Wovon der Preis abhängt.</h2></div>
<ol class="offers__list">${factors.map(([t, d], i) => `<li data-anim="stagger-up"><span>0${i + 1}</span><div><h3>${t}</h3><p>${d}</p></div></li>`).join('')}</ol></div></section>
<section class="section calc-sec"><div class="wrap">
  <div class="sec-head">${kicker('B', 'Orientierungsrechner')}<h2 class="h2" data-anim="text-reveal">Eine erste Spanne in unter einer Minute.</h2><p class="sec-head__p">Wählen Sie Ihr Vorhaben, geben Sie die Größe an und sehen Sie, in welchem Rahmen sich solche Projekte typischerweise bewegen.</p></div>
  ${calcTool()}</div></section>
<section class="section journey-sec" id="ablauf"><div class="wrap journey-sec__in">
  <div class="journey-sec__head">${kicker('C', 'Ablauf')}<h2 class="h2" data-anim="text-reveal">Ihr Projekt in fünf Schritten.</h2><p>Von der ersten Nachricht bis zum gepflegten Garten: So läuft die Zusammenarbeit ab.</p></div>${journey(JOURNEY)}</div></section>
${faqBlock([['Wie genau ist der Preisrechner?', 'Der Rechner gibt marktübliche Spannen für Privatgärten im Raum München an. Er ersetzt kein Angebot. Den verbindlichen Preis nennen wir nach der Besichtigung.'], ['Warum gibt es so große Preisspannen?', 'Material, Zustand des Untergrunds, Zugang und Ausstattung beeinflussen den Preis stark. Deshalb nennen wir Spannen statt fester Zahlen.']], 'Zu Preisen')}
${ctaBand('Genauen Preis erfahren.', 'Schicken Sie uns Ihr Vorhaben und wenn möglich ein paar Fotos. Wir melden uns persönlich bei Ihnen.')}`,
  };
}

/* ---------- ÜBER UNS ---------- */
function ueberUns() {
  const ways = [['Klare Absprachen', 'Leistungsumfang, Preis und Zeitplan stehen schriftlich im Angebot, bevor wir anfangen.'], ['Sorgfalt im Unterbau', 'Was später unter Belag und Rasen liegt, entscheidet über die Haltbarkeit. Dort sparen wir nicht.'], ['Ein Ansprechpartner', 'Sie wissen, wen Sie anrufen, wenn etwas unklar ist.'], ['Aufgeräumter Abschluss', 'Wir übergeben die Fläche gesäubert und gehen am Ende gemeinsam einmal alles durch.']];
  return {
    path: '/ueber-uns/', title: 'Über uns | GrünForm Garten- und Landschaftsbau Germering', crumbs: [['Über uns', '/ueber-uns/']],
    desc: 'GrünForm Garten- und Landschaftsbau GmbH aus Germering: unser Ansatz, unsere Arbeitsweise und Ihr Ansprechpartner für Gartenprojekte im Münchner Westen.',
    body: `${pageHero({ crumbs: [['Über uns', '/ueber-uns/']], kick: ['01', 'Über uns'], h1: 'Ein Garten, der nach dem Bau noch gut aussieht.', lead: 'GrünForm ist ein Garten- und Landschaftsbaubetrieb aus Germering. Wir bauen Gärten, die nach Jahren noch stimmig sind, weil Planung, Unterbau und Pflege zusammenpassen.', img: 'team', alt: 'Zwei Landschaftsgärtner tragen Stauden über eine Gartenbaustelle' })}
<section class="section story"><div class="wrap story__in"><div>${kicker('A', 'Wer wir sind')}<h2 class="h2" data-anim="text-reveal">Handwerk mit Blick fürs Ganze.</h2></div>
<div class="prose"><p>Wir sind die GrünForm Garten- und Landschaftsbau GmbH mit Sitz in der Landsberger Straße in Germering. Unsere Arbeit reicht von der Gestaltung eines Gartens über Terrasse, Wege, Zaun und Rasen bis zur Pflege.</p><p>Uns ist wichtig, dass Sie vorher wissen, was passiert, und hinterher einen Garten haben, der zu Ihrem Alltag passt. Deshalb sprechen wir offen über Aufwand, Material und Kosten.</p></div></div></section>
<section class="section ways ways--solo"><div class="wrap"><div class="sec-head">${kicker('B', 'Arbeitsweise')}<h2 class="h2" data-anim="text-reveal">Worauf Sie sich verlassen können.</h2></div>
<ol class="ways__list ways__list--grid">${ways.map(([t, d], i) => `<li data-anim="stagger-up"><span>0${i + 1}</span><div><h3>${t}</h3><p>${d}</p></div></li>`).join('')}</ol></div></section>
<section class="section contact-card"><div class="wrap cc__in"><div>${kicker('C', 'Ansprechpartner')}<h2 class="h2" data-anim="text-reveal">So erreichen Sie uns direkt.</h2><p>Telefonisch, per WhatsApp oder über das Anfrageformular: Wir melden uns persönlich bei Ihnen.</p></div>
<div class="card"><address><b>${esc(C.name)}</b><br>${esc(C.street)}<br>${C.zip} ${C.city}</address><p><a class="btn btn--forest" href="tel:${C.phoneTel}">${C.phoneDisplay}</a> <a class="btn btn--line" href="${waLink()}" rel="noopener">WhatsApp</a></p></div></div></section>
${ctaBand()}`,
  };
}

/* ---------- EINSATZGEBIET ---------- */
function einsatz() {
  return {
    path: '/einsatzgebiet/', title: 'Einsatzgebiet Germering & Münchner Westen | GrünForm', crumbs: [['Einsatzgebiet', '/einsatzgebiet/']],
    desc: 'GrünForm arbeitet in Germering, Gräfelfing, Planegg, Krailling, Gauting, Puchheim, Olching und im Münchner Westen. Prüfen Sie Ihre PLZ.',
    body: `${pageHero({ crumbs: [['Einsatzgebiet', '/einsatzgebiet/']], kick: ['01', 'Einsatzgebiet'], h1: 'Gartenbau in Germering und im Münchner Westen.', lead: 'Unser Sitz ist Germering. Von hier aus sind wir in den umliegenden Gemeinden und in den westlichen Stadtteilen von München unterwegs.', tone: 'paper' })}
<section class="section area"><div class="wrap area__in">
  <div>${kicker('A', 'Orte')}<h2 class="h2" data-anim="text-reveal">Hier arbeiten wir.</h2>
  <ul class="towns towns--big">${C.towns.map((t) => `<li data-anim="stagger-up">${t}</li>`).join('')}</ul>
  <p class="note">Ihr Ort steht nicht in der Liste? Fragen Sie trotzdem an. Bei größeren Projekten prüfen wir gern, ob wir zu Ihnen kommen können.</p></div>
  <div class="card card--sticky"><h3 class="card__h">PLZ-Check</h3>${plzTool()}</div></div></section>
<section class="section loc"><div class="wrap loc__in"><div>${kicker('B', 'Standort')}<h2 class="h2" data-anim="text-reveal">Unser Sitz in Germering.</h2><address><b>${esc(C.name)}</b><br>${esc(C.street)}<br>${C.zip} ${C.city}</address><p>Ein Besuch bei uns ist nach Absprache möglich. Rufen Sie vorher kurz an.</p><p><a class="link-arrow" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(C.street + ', ' + C.zip + ' ' + C.city)}" target="_blank" rel="noopener">Route in Google Maps öffnen ${arrow}</a><small class="note">Externer Link: Beim Öffnen gelten die Datenschutzbestimmungen von Google.</small></p></div></div></section>
${ctaBand()}`,
  };
}

/* ---------- KONTAKT ---------- */
function kontakt() {
  const cards = [...SERVICES.map((s) => [s.slug, s.nav, s.num]), ['unklar', 'Noch unklar', '+']].map(([v, t, n]) => `<label class="pick"><input type="checkbox" name="leistung" value="${v}"><span><i>${n}</i>${esc(t)}</span></label>`).join('');
  const sel = (id, name, label, opts) => `<div class="field"><label for="${id}">${label}</label><select id="${id}" name="${name}">${opts.map(([v, t]) => `<option value="${v}">${t}</option>`).join('')}</select></div>`;
  return {
    path: '/kontakt/', title: 'Kontakt & Anfrage | GrünForm Garten- und Landschaftsbau', crumbs: [['Kontakt', '/kontakt/']],
    desc: 'Anfrage an GrünForm Garten- und Landschaftsbau in Germering: in drei Schritten Ihr Vorhaben beschreiben, Fotos hochladen, persönliche Rückmeldung erhalten.',
    body: `<section class="kontakt"><div class="wrap kontakt__in">
  <div class="kontakt__head"><nav class="crumbs" aria-label="Brotkrumen"><a href="/">Startseite</a><span aria-current="page">Kontakt</span></nav>${kicker('01', 'Anfrage')}<h1 class="h1 is-split-src" data-split>Erzählen Sie uns von Ihrem Garten.</h1><p class="lead">Drei kurze Schritte. Wir melden uns persönlich bei Ihnen und klären offene Fragen, bevor wir einen Termin vereinbaren.</p></div>
  <form class="enq" data-tool="enquiry" novalidate>
    <ol class="enq__prog" aria-label="Fortschritt"><li class="is-on"><b>1</b><span>Vorhaben</span></li><li><b>2</b><span>Details</span></li><li><b>3</b><span>Kontakt</span></li></ol>
    <div class="enq__step is-on" data-step="1"><fieldset><legend class="enq__q">Worum geht es? <small>Mehrfachauswahl möglich</small></legend><div class="picks">${cards}</div></fieldset></div>
    <div class="enq__step" data-step="2" hidden><h2 class="enq__q">Ihr Projekt</h2>
      <div class="grid2">${sel('f-flaeche', 'flaeche', 'Ungefähre Größe', [['', 'Bitte wählen'], ['bis 50 m²', 'bis 50 m²'], ['50 bis 150 m²', '50 bis 150 m²'], ['150 bis 400 m²', '150 bis 400 m²'], ['über 400 m²', 'über 400 m²'], ['weiß ich nicht', 'weiß ich noch nicht']])}
      ${sel('f-zeit', 'zeitrahmen', 'Wann soll es losgehen?', [['', 'Bitte wählen'], ['so bald wie möglich', 'So bald wie möglich'], ['in 1 bis 3 Monaten', 'In 1 bis 3 Monaten'], ['später', 'Später'], ['nur Orientierung', 'Ich informiere mich nur']])}</div>
      ${sel('f-budget', 'budget', 'Budgetrahmen (freiwillig)', [['', 'Keine Angabe'], ['bis 5.000 €', 'bis 5.000 €'], ['5.000 bis 15.000 €', '5.000 bis 15.000 €'], ['15.000 bis 40.000 €', '15.000 bis 40.000 €'], ['über 40.000 €', 'über 40.000 €'], ['offen', 'Noch offen']])}
      <div class="field"><label for="f-msg">Ihre Beschreibung (freiwillig)</label><textarea id="f-msg" name="nachricht" rows="4" maxlength="1500" placeholder="Was soll entstehen oder erneuert werden? Was stört Sie aktuell?"></textarea></div></div>
    <div class="enq__step" data-step="3" hidden><h2 class="enq__q">Wie erreichen wir Sie?</h2>
      <div class="grid2"><div class="field"><label for="f-name">Name *</label><input id="f-name" name="name" autocomplete="name" required minlength="2" maxlength="80"><span class="err" data-for="name"></span></div>
      <div class="field"><label for="f-tel">Telefon *</label><input id="f-tel" name="telefon" type="tel" autocomplete="tel" inputmode="tel" required maxlength="30"><span class="err" data-for="telefon"></span></div>
      <div class="field"><label for="f-mail">E-Mail (freiwillig)</label><input id="f-mail" name="email" type="email" autocomplete="email" maxlength="120"><span class="err" data-for="email"></span></div>
      <div class="field"><label for="f-ort">PLZ und Ort *</label><input id="f-ort" name="ort" autocomplete="postal-code" required maxlength="60" placeholder="z. B. 82110 Germering"><span class="err" data-for="ort"></span></div></div>
      <div class="field"><label for="f-foto">Fotos Ihres Gartens (freiwillig, bis zu 3, je max. 5 MB)</label><input id="f-foto" name="fotos[]" type="file" accept="image/jpeg,image/png,image/webp" multiple><span class="err" data-for="fotos"></span></div>
      <label class="check check--consent"><input type="checkbox" name="datenschutz" value="1" required><span>Ich habe die <a href="/datenschutz/">Datenschutzerklärung</a> gelesen und bin damit einverstanden, dass meine Angaben zur Bearbeitung der Anfrage verwendet werden. *</span></label><span class="err" data-for="datenschutz"></span>
      <div class="hp" aria-hidden="true"><label>Website<input name="website" tabindex="-1" autocomplete="off"></label></div></div>
    <p class="enq__err" role="alert"></p>
    <div class="enq__nav"><button type="button" class="btn btn--line" data-back hidden>Zurück</button><button type="button" class="btn btn--forest" data-next>Weiter</button><button type="submit" class="btn btn--leaf" data-send hidden>Anfrage absenden</button></div>
    <div class="enq__fallback" hidden></div>
    <noscript><p class="enq__ns">Für das Formular wird JavaScript benötigt. Rufen Sie uns an unter <a href="tel:${C.phoneTel}">${C.phoneDisplay}</a>.</p></noscript>
  </form>
  <aside class="direct"><h2 class="direct__h">Lieber direkt?</h2><a class="direct__a" href="tel:${C.phoneTel}"><small>Anrufen</small>${C.phoneDisplay}</a><a class="direct__a" href="${waLink()}" rel="noopener"><small>WhatsApp</small>Nachricht schreiben</a><address><small>Adresse</small>${esc(C.name)}<br>${esc(C.street)}<br>${C.zip} ${C.city}</address></aside>
</div></section>`,
  };
}

const danke = () => ({
  path: '/danke/', noindex: true, title: 'Danke für Ihre Anfrage | GrünForm', desc: 'Ihre Anfrage an GrünForm ist eingegangen.',
  body: `<section class="danke"><div class="wrap danke__in"><p class="kicker"><span class="kicker__n">✓</span><span class="kicker__t">Anfrage erhalten</span><span class="kicker__line" aria-hidden="true"></span></p><h1 class="display">Vielen Dank für Ihre Anfrage.</h1><p class="lead">Wir melden uns persönlich bei Ihnen, um offene Fragen zu klären und bei Bedarf einen Termin vor Ort zu vereinbaren.</p>
<ol class="danke__steps"><li><b>1</b>Wir lesen Ihre Angaben und sehen uns Ihre Fotos an.</li><li><b>2</b>Wir rufen Sie an oder schreiben Ihnen.</li><li><b>3</b>Gemeinsam legen wir den nächsten Schritt fest.</li></ol>
<p><a class="btn btn--forest" href="/projekte/">Beispiele ansehen</a> <a class="btn btn--line" href="/">Zur Startseite</a></p></div></section>`,
});

/* ---------- legal ---------- */
const miss = (t) => `<mark class="miss">[${t}]</mark>`;
const impressum = () => ({
  path: '/impressum/', noindex: true, title: 'Impressum | GrünForm Garten- und Landschaftsbau GmbH', desc: 'Impressum der GrünForm Garten- und Landschaftsbau GmbH, Germering.',
  body: `<section class="legal"><div class="wrap legal__in"><h1 class="h1">Impressum</h1>
<h2>Angaben gemäß § 5 DDG</h2><p>${esc(C.name)}<br>${esc(C.street)}<br>${C.zip} ${C.city}</p>
<h2>Kontakt</h2><p>Telefon: <a href="tel:${C.phoneTel}">${C.phoneDisplay}</a><br>E-Mail: ${miss('E-Mail-Adresse ergänzen')}</p>
<h2>Vertretungsberechtigte Geschäftsführung</h2><p>${miss('Name der Geschäftsführerin / des Geschäftsführers ergänzen')}</p>
<h2>Registereintrag</h2><p>Eintragung im Handelsregister. Registergericht: ${miss('Amtsgericht ergänzen')}<br>Registernummer: ${miss('HRB-Nummer ergänzen')}</p>
<h2>Umsatzsteuer-ID</h2><p>Umsatzsteuer-Identifikationsnummer gemäß § 27 a UStG: ${miss('USt-IdNr. ergänzen')}</p>
<h2>Berufsbezeichnung und zuständige Kammer</h2><p>${miss('Falls zutreffend: Kammer und berufsrechtliche Regelungen ergänzen')}</p>
<h2>Verbraucherstreitbeilegung</h2><p>Wir sind nicht bereit und nicht verpflichtet, an Streitbeilegungsverfahren vor einer Verbraucherschlichtungsstelle teilzunehmen. ${miss('Angabe vom Unternehmen bestätigen lassen')}</p>
<h2>Haftung für Inhalte und Links</h2><p>Als Diensteanbieter sind wir für eigene Inhalte auf diesen Seiten nach den allgemeinen Gesetzen verantwortlich. Für Inhalte externer Links übernehmen wir keine Haftung; für diese sind ausschließlich deren Betreiber verantwortlich.</p>

<p class="legal__note">Hinweis zur Entwurfsfassung: Gelb markierte Stellen sind noch nicht bekannt und müssen vom Unternehmen ergänzt werden. Die Texte sollten rechtlich geprüft werden.</p></div></section>`,
});

const datenschutz = () => ({
  path: '/datenschutz/', noindex: true, title: 'Datenschutzerklärung | GrünForm Garten- und Landschaftsbau GmbH', desc: 'Datenschutzerklärung der GrünForm Garten- und Landschaftsbau GmbH.',
  body: `<section class="legal"><div class="wrap legal__in"><h1 class="h1">Datenschutzerklärung</h1>
<h2>1. Verantwortlicher</h2><p>${esc(C.name)}, ${esc(C.street)}, ${C.zip} ${C.city}. Telefon: ${C.phoneDisplay}. E-Mail: ${miss('E-Mail-Adresse ergänzen')}</p>
<h2>2. Hosting und Server-Logfiles</h2><p>Beim Aufruf dieser Website verarbeitet der Hosting-Anbieter technisch erforderliche Daten (z. B. IP-Adresse, Datum und Uhrzeit, aufgerufene Seite, Browsertyp) in Server-Logfiles, um die Website sicher und stabil bereitzustellen (Art. 6 Abs. 1 lit. f DSGVO). Hosting-Anbieter: ${miss('Anbieter und Standort ergänzen, Auftragsverarbeitungsvertrag prüfen')}</p>
<h2>3. Anfrageformular</h2><p>Wenn Sie das Anfrageformular nutzen, verarbeiten wir die Angaben, die Sie eintragen (Vorhaben, Größe, Zeitrahmen, Budget, Beschreibung, Name, Telefonnummer, optional E-Mail-Adresse, PLZ und Ort sowie optional hochgeladene Fotos), ausschließlich zur Bearbeitung Ihrer Anfrage und zur Kontaktaufnahme (Art. 6 Abs. 1 lit. b DSGVO und Art. 6 Abs. 1 lit. a DSGVO für Ihre Einwilligung). Die Einwilligung können Sie jederzeit mit Wirkung für die Zukunft widerrufen. Wir löschen die Daten, sobald der Zweck entfällt und keine gesetzlichen Aufbewahrungspflichten entgegenstehen. Der Orientierungsrechner und der PLZ-Check arbeiten im Browser; eingegebene Werte werden nicht an uns übertragen.</p>
<h2>4. Kontakt per Telefon und WhatsApp</h2><p>Bei Anruf oder Nachricht verarbeiten wir die mitgeteilten Daten zur Bearbeitung Ihres Anliegens. Beim Antippen des WhatsApp-Links öffnet sich der Messenger auf Ihrem Gerät; ab diesem Moment gelten die Datenschutzbestimmungen von WhatsApp. Die Nutzung ist freiwillig.</p>
<h2>5. Schriftarten, Cookies und Tracking</h2><p>Die Schriftarten werden lokal von unserem Server geladen; es findet keine Verbindung zu Google Fonts statt. Diese Website setzt keine Cookies zu Analyse- oder Werbezwecken und bindet keine Tracking-Dienste ein. ${miss('Anpassen, falls später Analyse-Tools eingesetzt werden')}</p>
<h2>6. Externe Links</h2><p>Die Seite „Einsatzgebiet“ enthält einen Link zu Google Maps. Erst nach Ihrem Klick werden Daten an Google übertragen.</p>
<h2>7. Ihre Rechte</h2><p>Sie haben das Recht auf Auskunft, Berichtigung, Löschung, Einschränkung der Verarbeitung, Datenübertragbarkeit und Widerspruch. Außerdem können Sie sich bei einer Datenschutzaufsichtsbehörde beschweren, in Bayern beim Bayerischen Landesamt für Datenschutzaufsicht, Promenade 18, 91522 Ansbach.</p>
<p class="legal__note">Hinweis zur Entwurfsfassung: Gelb markierte Stellen sind noch nicht bekannt. Die Datenschutzerklärung sollte rechtlich geprüft und an die tatsächliche technische Umgebung angepasst werden.</p></div></section>`,
});

const notFound = () => ({
  path: '/404.html', file: '404.html', noindex: true, title: 'Seite nicht gefunden | GrünForm', desc: 'Diese Seite gibt es nicht.',
  body: `<section class="danke"><div class="wrap danke__in"><p class="kicker"><span class="kicker__n">404</span><span class="kicker__t">Nicht gefunden</span><span class="kicker__line" aria-hidden="true"></span></p><h1 class="display">Hier wächst nichts.</h1><p class="lead">Die Seite, die Sie suchen, gibt es nicht (mehr). Von hier kommen Sie schnell weiter.</p><p><a class="btn btn--forest" href="/">Zur Startseite</a> <a class="btn btn--line" href="/leistungen/">Leistungen</a> <a class="btn btn--line" href="/kontakt/">Kontakt</a></p></div></section>`,
});

export function allPages() {
  return [home(), leistungen(), ...SERVICES.map(servicePage), projekte(), preise(), ueberUns(), einsatz(), kontakt(), danke(), impressum(), datenschutz(), notFound()];
}
