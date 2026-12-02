# Abertura da família (ITENS 559 a 575, aprovados em 01/12): HTML + CSS da tela "Abrindo...", desenhada direto no index.html
# (aparece antes de qualquer script). Fusão com rastro (~1,2 s); a linha em espiral só aparece se ainda estiver carregando.
# Uso: from abertura import html_abertura; html_abertura('broto', 'EFCwork', 'Quality')
SV = {
 'broto': '<path d="M24 44V24" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" fill="none"/><path d="M24 26C24 16 17 11 8 11c0 9 6 15 16 15z" fill="currentColor"/><path d="M24 22C24 12 31 7 40 7c0 9-6 15-16 15z" fill="currentColor"/>',
 'pino': '<path d="M24 43s-13-11-13-22a13 13 0 0 1 26 0c0 11-13 22-13 22z" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linejoin="round"/><circle cx="24" cy="21" r="4.5" fill="none" stroke="currentColor" stroke-width="3.4"/>',
 'tri': '<path d="M24 7 6 40h36z" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linejoin="round"/>',
 'sabia': '<path d="M7 31c2-10 10-16 19-16 3 0 6 1 8 3l8-2-5 6c1 2 1 4 1 6 0 8-7 13-15 13-5 0-9-2-12-5l-9 3 5-8z" fill="currentColor"/>'}
svg = lambda k, s: '<svg width="%d" height="%d" viewBox="0 0 48 48" aria-hidden="true">%s</svg>' % (s, s, SV[k])
CSS = ('<style>'
 '.ab{position:fixed;inset:0;z-index:9999;background:#0b0d16;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:22px;pointer-events:none;font-family:"Source Sans 3",system-ui,-apple-system,"Segoe UI",sans-serif;transition:opacity .25s ease-out}'
 '.ab.sai{opacity:0}'
 '.ab-palco{position:relative;width:180px;height:180px}'
 '.ab-rd{position:absolute;inset:0;animation:abO 1.2s cubic-bezier(.65,0,.35,1) both}'
 '.ab-sm{position:absolute;left:69px;top:69px;width:42px;height:42px;display:flex;align-items:center;justify-content:center;color:#d9b46a;animation:abJ 1.2s cubic-bezier(.65,0,.35,1) both}'
 '@keyframes abO{0%{transform:rotate(-260deg)}100%{transform:rotate(100deg)}}'
 '@keyframes abJ{0%,50%{transform:translate(var(--x),var(--y));opacity:var(--o)}100%{transform:translate(0,0) scale(.3);opacity:0}}'
 '.ab-brilho{position:absolute;left:42px;top:42px;width:96px;height:96px;border-radius:50%;background:radial-gradient(circle,rgba(247,223,158,.9),rgba(217,180,106,.25) 45%,transparent 70%);animation:abG 1.3s ease-out both}'
 '@keyframes abG{0%,70%{opacity:0;transform:scale(.4)}82%{opacity:.9;transform:scale(1.4)}100%{opacity:0;transform:scale(1.8)}}'
 '.ab-selo{position:absolute;left:54px;top:54px;width:72px;height:72px;box-sizing:border-box;border-radius:18px;background:#121524;border:2px solid #d9b46a;box-shadow:0 14px 34px rgba(0,0,0,.5);display:flex;align-items:center;justify-content:center;color:#d9b46a;animation:abS 1.3s cubic-bezier(.22,1,.36,1) both}'
 '@keyframes abS{0%,74%{opacity:0;transform:scale(.8)}100%{opacity:1;transform:none}}'
 '.ab-esp{position:absolute;inset:0;opacity:0;animation:abE .25s ease-out 1.5s forwards}'
 '.ab-esp path{stroke-dasharray:72 190;animation:abR 1.4s linear 1.5s infinite}'
 '@keyframes abE{to{opacity:.85}}@keyframes abR{to{stroke-dashoffset:-262}}'
 '.ab-nm{text-align:center;color:#f3eee3;animation:abN .4s cubic-bezier(.22,1,.36,1) .95s both}'
 '.ab-nm b{display:block;font:600 22px Fraunces,Georgia,serif}.ab-nm span{font-size:13px;color:#bcb3a1}'
 '.ab .cs-preso{max-width:28em;padding:0 16px;text-align:center;font-size:14px;line-height:1.45;color:#bcb3a1}'
 '@keyframes abN{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}'
 '@media (prefers-reduced-motion:reduce){.ab *{animation:none!important}.ab-rd,.ab-brilho,.ab-esp{display:none}}'
 '</style>')
def html_abertura(fim, nome, sub):
    s = {'broto': svg('broto', 32), 'pino': svg('pino', 30), 'tri': svg('tri', 30), 'sabia': svg('sabia', 34)}
    pos = [('broto', '0px', '-68px'), ('pino', '68px', '0px'), ('tri', '0px', '68px'), ('sabia', '-68px', '0px')]
    h = ''
    for k, x, y in pos:
        for g, o in ((3, '.16'), (2, '.3'), (1, '.55'), (0, '1')):
            h += '<div class="ab-rd" style="animation-delay:%dms"><div class="ab-sm" style="--x:%s;--y:%s;--o:%s;animation-delay:%dms">%s</div></div>' % (g * 45, x, y, o, g * 45, s[k])
    esp = '<svg class="ab-esp" width="180" height="180" viewBox="0 0 180 180" aria-hidden="true"><path d="M90 90m0-66a66 66 0 1 1-1 0M90 90m0-54a54 54 0 1 0 1 0" fill="none" stroke="#d9b46a" stroke-width="1.4" stroke-linecap="round"/></svg>'
    return (CSS + '<div class="ab" id="ab" aria-hidden="true"><div class="ab-palco">' + h + '<div class="ab-brilho"></div>' + esp +
            '<div class="ab-selo">' + svg(fim, 40) + '</div></div><div class="ab-nm"><b>' + nome + '</b><span>' + sub + '</span></div></div>')
