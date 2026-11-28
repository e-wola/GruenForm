// after load + a few interactions: cookies, storage, and any request leaving the origin
document.querySelector('.faq summary')?.click();
document.querySelector('input[name=start]') && document.querySelector('input[name=start]').click();
await new Promise((r) => setTimeout(r, 800));
const hosts = [...new Set(performance.getEntriesByType('resource').map((e) => new URL(e.name).host))];
return { cookies: document.cookie, localStorage: localStorage.length, sessionStorage: sessionStorage.length, hosts, externalLinks: [...document.querySelectorAll('a[href^="http"]')].map((a) => new URL(a.href).host).filter((h) => h !== location.host), iframes: document.querySelectorAll('iframe').length, scriptsInline: document.querySelectorAll('script:not([src]):not([type="application/ld+json"])').length };
