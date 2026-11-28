"""Audit round 1 CSS fixes: contrast, minimum text size, touch targets, 320px overflow."""
p = 'site/css/main.css'
s = open(p, encoding='utf-8').read()
n0 = len(s)

def rep(old, new, count=1):
    global s
    assert old in s, 'missing: ' + old[:60]
    s = s.replace(old, new, count)

rep('--moss:#7CB342;', '--moss:#7CB342;--moss-ink:#3F6F18;')
rep('.display em,.h1 em,.h2 em,.em{font-style:italic;font-weight:400;color:var(--moss)}', '.display em,.h1 em,.h2 em,.em{font-style:italic;font-weight:400;color:var(--moss-ink)}')
rep('.is-split .w>.em{font-style:italic;font-weight:400;color:var(--moss)}', '.is-split .w>.em{font-style:italic;font-weight:400;color:var(--moss-ink)}')
rep('.index__n{font-family:var(--f-d);font-size:1.4rem;color:var(--moss)}', '.index__n{font-family:var(--f-d);font-size:1.4rem;color:var(--moss-ink)}')
rep('.offers__list span{font-family:var(--f-d);color:var(--moss);font-size:1.5rem}', '.offers__list span{font-family:var(--f-d);color:var(--moss-ink);font-size:1.5rem}')
rep('.ways__list span{font-family:var(--f-d);color:var(--moss);font-size:1.5rem;font-weight:400}', '.ways__list span{font-family:var(--f-d);color:var(--moss-ink);font-size:1.5rem;font-weight:400}')
rep('.how__steps b{font-family:var(--f-d);font-weight:300;font-size:2.8rem;line-height:1;color:var(--moss);', '.how__steps b{font-family:var(--f-d);font-weight:300;font-size:2.8rem;line-height:1;color:var(--moss-ink);')
rep('.pick i{font-style:normal;font-family:var(--f-d);color:var(--moss);', '.pick i{font-style:normal;font-family:var(--f-d);color:var(--moss-ink);')
rep('.scard__n{font-family:var(--f-d);font-size:clamp(3rem,6vw,5.5rem);line-height:.9;opacity:.32;font-weight:300}', '.scard__n{font-family:var(--f-d);font-size:clamp(3rem,6vw,5.5rem);line-height:.9;font-weight:300;color:var(--moss-ink)}\n.scard:nth-child(1) .scard__n,.scard:nth-child(4) .scard__n{color:var(--sage)}')
# minimum text sizes (>= 12px)
rep('figcaption,.tag{position:absolute;right:12px;bottom:12px;z-index:2;font-size:.7rem;', 'figcaption,.tag{position:absolute;right:12px;bottom:12px;z-index:2;font-size:.75rem;')
rep('.hero__cap{position:absolute;right:var(--gut);bottom:104px;z-index:3;font-size:.7rem;', '.hero__cap{position:absolute;right:var(--gut);bottom:104px;z-index:3;font-size:.75rem;')
rep('.band__cap{position:absolute;right:var(--gut);bottom:16px;z-index:2;font-size:.7rem;', '.band__cap{position:absolute;right:var(--gut);bottom:16px;z-index:2;font-size:.75rem;')
rep('.journey__tag{font-size:.74rem;', '.journey__tag{font-size:.78rem;')
rep('.finder__res small{letter-spacing:.14em;text-transform:uppercase;color:var(--sage);font-weight:600;font-size:.74rem}', '.finder__res small{letter-spacing:.14em;text-transform:uppercase;color:var(--sage);font-weight:600;font-size:.78rem}')
rep('.direct small,.direct address small{display:block;font:600 .72rem var(--f-b);', '.direct small,.direct address small{display:block;font:600 .78rem var(--f-b);')
# touch targets
rep('.btn{display:inline-flex;align-items:center;justify-content:center;gap:10px;', '.btn{min-height:44px;display:inline-flex;align-items:center;justify-content:center;gap:10px;')
rep('.chip{font:600 .92rem var(--f-b);padding:.7em 1.3em;', '.chip{min-height:44px;font:600 .92rem var(--f-b);padding:.7em 1.3em;')
# 320px overflow in the related-service cards
rep('@media (max-width:900px){.rel__grid{grid-template-columns:1fr}}@media (max-width:480px){.rel__card{grid-template-columns:92px 1fr 20px}}',
    '.rel__card>*{min-width:0}.rel__t{overflow-wrap:anywhere}\n@media (max-width:900px){.rel__grid{grid-template-columns:1fr}}@media (max-width:480px){.rel__card{grid-template-columns:72px minmax(0,1fr) 18px;gap:14px;padding:12px}}')
open(p, 'w', encoding='utf-8').write(s)
print('css bytes', n0, '->', len(s))
