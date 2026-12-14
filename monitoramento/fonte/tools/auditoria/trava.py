"""Trava das auditorias (v0.7.35, ITEM 974): nenhuma medida de programa pode piorar contra a linha de base aprovada (v0.7.34).
Uso: python3 -I tools/auditoria/trava.py <pasta com os resultados desta versão>
- visual: as MESMAS telas da base (aparelho, tema, tela) têm de estar medidas; nenhuma medida que estava dentro pode ficar fora;
- rapidez: medida lado a lado com a v0.7.34 (a melhor de 2 medianas de cada); toda ação da base tem de estar medida nas duas;
  não pode subir mais de 25% (40% com o processador freado) E mais de 20 ms;
- segurança: nenhum achado da varredura sensível que a v0.7.34 não tinha (compara tipo, arquivo e um resumo do texto);
- código: nenhum arquivo do src/ acima de 800 linhas que já não estivesse acima.
Medida que falta conta como piora (revisor da v0.7.35, achado 2). Sai com 1 se alguma medida piorou."""
import json, sys, os, collections
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from achados import achados
r = sys.argv[1]; raiz = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
base = lambda n: os.path.join(raiz, 'docs/linha-de-base', n)
pior = []; lin = []
def ler(p):
    try: return json.load(open(p, encoding='utf-8'))
    except Exception: pior.append('não rodou: ' + os.path.relpath(p, r)); return None
# visual
_vb = json.load(open(base('visual-v0.7.34.json'), encoding='utf-8'))['telas']
assert not any(t.get('falhou') for t in _vb), 'a linha de base visual tem tela que não abriu'
vb = {(t['aparelho'], t['tema'], t['tela']): set(x.split(':')[0] for x in t.get('fora', [])) for t in _vb}
vj = ler(os.path.join(r, 'auditoria-visual.json')); vn = {(t['aparelho'], t['tema'], t['tela']): set(x.split(':')[0] for x in t.get('fora', [])) for t in (vj or {}).get('telas', [])}
nao_abriu = [' · '.join((t['aparelho'], t.get('tema') or '', t['tela'])) for t in (vj or {}).get('telas', []) if t.get('falhou')]
if nao_abriu: pior.append('visual: %d tela(s) não abriram: %s' % (len(nao_abriu), ', '.join(nao_abriu[:4])))
vn = {k: v for k, v in vn.items() if ' · '.join((k[0], k[1] or '', k[2])) not in nao_abriu}
faltam = sorted(set(vb) - set(vn))
if vj is not None and faltam: pior.append('visual: %d tela(s) da base não foram medidas: %s' % (len(faltam), ', '.join(' · '.join(k) for k in faltam[:4])))
for k, agora in vn.items():
    novas = agora - vb.get(k, set())
    if novas: pior.append('visual ' + ' · '.join(k) + ': ' + ', '.join(sorted(novas)))
lin.append('visual: %d de %d telas dentro (base: %d de %d)' % (sum(1 for v in vn.values() if not v), len(vn), sum(1 for v in vb.values() if not v), len(vb)))
# rapidez
def rap(nome):
    o = {}
    for i in (1, 2):
        j = ler(os.path.join(r, nome + '-%d' % i, 'auditoria-rapidez.json'))
        for m in (j or {}).get('medidas', []):
            k = (m['acao'], m['freio'] > 1); o[k] = min(o.get(k, 10 ** 9), m['ms'])
    return o
acoes = [(a['nome'], f) for a in json.load(open(os.path.join(raiz, 'tools/auditoria/rapidez.config.json'), encoding='utf-8'))['acoes'] for f in (False, True)]
rb, rn = rap('rapidez-base'), rap('rapidez')
for k in acoes:
    if k not in rb or k not in rn: pior.append('rapidez %s%s: não foi medida %s' % (k[0], ' (4x)' if k[1] else '', 'na v0.7.34' if k not in rb else 'nesta versão')); continue
    b, ms = rb[k], rn[k]; lim = 1.40 if k[1] else 1.25
    if ms > b * lim and ms - b > 20: pior.append('rapidez %s%s: %d ms (v0.7.34 medida junto: %d ms)' % (k[0], ' (4x)' if k[1] else '', ms, b))
    lin.append('rapidez %-32s %s %5d ms (v0.7.34 medida junto: %5d ms)' % (k[0], '4x' if k[1] else '  ', ms, b))
# segurança
try:
    sens = open(os.path.join(r, 'sensivel.txt'), encoding='utf-8').read()
    if 'ACHADOS' not in sens and 'Nada achado' not in sens: raise ValueError
    novo = collections.Counter(achados(sens)); velho = collections.Counter([l for l in open(base('sensivel-v0.7.34.txt'), encoding='utf-8').read().splitlines() if l.strip()])
    mais = novo - velho
    if mais: pior.append('segurança: %d achado(s) que a v0.7.34 não tinha: %s' % (sum(mais.values()), ', '.join(sorted(set(x.rsplit('|', 1)[0] for x in mais)))))
    lin.append('segurança: %d achados (v0.7.34: %d; %d a menos)' % (sum(novo.values()), sum(velho.values()), sum((velho - novo).values())))
except Exception: pior.append('segurança: a varredura sensível não rodou')
# código
grandes = []
for f in sorted(os.listdir(os.path.join(raiz, 'src'))):
    nl = open(os.path.join(raiz, 'src', f), encoding='utf-8').read().count('\n') + 1
    if nl > 800: grandes.append('%s (%d)' % (f, nl))
conhecidos = set(open(base('codigo-acima-de-800.txt'), encoding='utf-8').read().split())
novos = [g for g in grandes if g.split(' ')[0] not in conhecidos]
if novos: pior.append('código: arquivo novo acima de 800 linhas: ' + ', '.join(novos))
lin.append('código: %d arquivo(s) do src acima de 800 linhas (já existiam: %s)' % (len(grandes), ', '.join(grandes) or 'nenhum'))
print('\n'.join(lin)); print('PIOROU:\n  ' + '\n  '.join(pior) if pior else 'TRAVA OK: nenhuma medida de programa piorou contra a v0.7.34')
sys.exit(1 if pior else 0)
