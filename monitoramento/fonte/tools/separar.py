"""Usado uma vez só, na v0.7.35. Plano B (v0.7.35): separa o arquivo montado do Monitoramento nas peças de origem.
Uso: python3 -I tools/separar.py <index.html montado> <pasta do projeto>
As peças são marcadas no arquivo por /* ===== nome ===== */ (o montar.py da outra conta põe essas marcas)."""
import re, sys, os
src, raiz = sys.argv[1], sys.argv[2]
t = open(src, encoding='utf-8').read()
marcas = [(m.start(), m.group(1)) for m in re.finditer(r'/\* ===== ([^=]+?) ===== \*/', t)]
def nome(rotulo):
    r = rotulo.split(' ')[0]
    return r
css_ini = t.index('/* ===== leaflet.css')
css_fim = t.index('</style>', t.index('/* ===== estilo.css'))
js_ini = t.index('/* ===== leaflet.js')
js_fim = t.rindex('</script>', 0, t.rindex('<script>'))
# peças CSS: leaflet.css e estilo.css (as outras marcas dentro do estilo.css são seções dele)
pecas = []
est = t.index('/* ===== estilo.css')
pecas.append(('css', 'vendor/leaflet.css', t[css_ini:est]))
pecas.append(('css', 'src/estilo.css', t[est:css_fim]))
js_marcas = [(p, n) for p, n in marcas if js_ini <= p < js_fim]
for i, (p, n) in enumerate(js_marcas):
    fim = js_marcas[i + 1][0] if i + 1 < len(js_marcas) else js_fim
    arq = {'leaflet.js': 'vendor/leaflet.js', 'polygon-clipping': 'vendor/polygon-clipping.js'}.get(nome(n), 'src/' + nome(n))
    pecas.append(('js', arq, t[p:fim]))
assert len(set(a for _, a, _ in pecas)) == len(pecas), 'duas peças com o mesmo nome: a separação perderia uma'
moldura = t[:css_ini] + '/*@@CSS@@*/' + t[css_fim:js_ini] + '/*@@JS@@*/' + t[js_fim:]
os.makedirs(os.path.join(raiz, 'src'), exist_ok=True); os.makedirs(os.path.join(raiz, 'vendor'), exist_ok=True)
open(os.path.join(raiz, 'src/moldura.html'), 'w', encoding='utf-8', newline='').write(moldura)
with open(os.path.join(raiz, 'ordem.txt'), 'w', encoding='utf-8') as o:
    for tipo, arq, conteudo in pecas:
        open(os.path.join(raiz, arq), 'w', encoding='utf-8', newline='').write(conteudo)
        o.write(tipo + ' ' + arq + '\n')
print(len(pecas), 'peças;', sum(1 for p in pecas if p[1].startswith('src/')), 'em src/')
