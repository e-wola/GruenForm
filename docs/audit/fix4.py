"""Audit round 4: 320px overflow on the contact page, long German words in headings."""
p = 'site/css/main.css'
s = open(p, encoding='utf-8').read()
a = '@media (max-width:980px){.kontakt__in{grid-template-columns:1fr}.direct{position:static}}'
assert a in s
s = s.replace(a, '@media (max-width:980px){.kontakt__in{grid-template-columns:minmax(0,1fr)}.direct{position:static}}\n'
              '@media (max-width:420px){.enq__prog li{font-size:0;gap:0;justify-content:center;min-width:0}.enq__prog li b{font-size:.78rem}.enq__prog li.is-on{font-size:.86rem;gap:8px;flex:2}}', 1)
b = ".display,.h1,.h2,.h3{font-family:var(--f-d);font-weight:500;letter-spacing:-.018em;line-height:1.04;text-wrap:balance}"
assert b in s
s = s.replace(b, b[:-1] + ";overflow-wrap:break-word;hyphens:auto}", 1)
open(p, 'w', encoding='utf-8').write(s)
print('ok')
