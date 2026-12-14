"""Monta o Monitoramento: junta as peças da ordem.txt na moldura e carimba a versão no sw.js.
Uso: python3 -I tools/montar.py [pasta de saída, padrão dist]
Para (com erro) se: uma peça de src/ ou vendor/ não estiver na ordem.txt (ou estiver duas vezes); a ordem citar arquivo que não existe;
a versão não for carimbada no sw.js; ou (v0.7.37, ITEM 971) a varredura sensível achar uma palavra do dono no arquivo montado.
A lista do dono fica FORA do projeto: PALAVRAS=<arquivo>; sem ela, a montagem avisa que não conferiu.
Apaga a saída antes de montar (arquivo tirado de estatico/ não fica para trás)."""
import os, re, sys, shutil
raiz = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
saida = os.path.join(raiz, sys.argv[1] if len(sys.argv) > 1 else 'dist')
ler = lambda p: open(os.path.join(raiz, p), encoding='utf-8', newline='').read()
css, js, vistos = [], [], []
for linha in ler('ordem.txt').splitlines():
    if linha.strip(): vistos.append(linha.split(' ', 1)[1])
fora = sorted((set('src/' + f for f in os.listdir(os.path.join(raiz, 'src')) if f != 'moldura.html') | set('vendor/' + f for f in os.listdir(os.path.join(raiz, 'vendor')))) - set(vistos))
assert not fora, 'peça fora da ordem.txt: ' + ', '.join(fora)
assert len(vistos) == len(set(vistos)), 'peça repetida na ordem.txt'
for linha in ler('ordem.txt').splitlines():
    if not linha.strip(): continue
    tipo, arq = linha.split(' ', 1)
    (css if tipo == 'css' else js).append(ler(arq))
moldura = ler('src/moldura.html')
assert moldura.count('/*@@CSS@@*/') == 1 and moldura.count('/*@@JS@@*/') == 1, 'moldura sem as duas marcas'
html = moldura.replace('/*@@CSS@@*/', ''.join(css)).replace('/*@@JS@@*/', ''.join(js))
m = re.search(r"const VERSAO = '([0-9.]+)';", ler('src/versao.js'))
assert m, 'versao.js sem a linha da versão'
versao = m.group(1)
# v0.7.37 · ITEM 971: varredura sensível ANTES de montar; achou palavra do dono, não monta
lista = os.environ.get('PALAVRAS', '')
if lista and os.path.isfile(lista):
    import tempfile, subprocess
    varre = os.path.join(raiz, 'scripts/sabia/varredura-sensivel.py')
    if not os.path.isfile(varre): print('NÃO MONTADO: falta o kit do método em scripts/sabia/ (veja scripts/LEIA-ME.txt); sem ele a lista do dono não é conferida'); sys.exit(1) # v0.7.39 (resposta do dono, 13/12)
    tmp = tempfile.mkdtemp(prefix='mon-varre-'); open(os.path.join(tmp, 'index.html'), 'w', encoding='utf-8').write(html)
    r = subprocess.run([sys.executable, '-I', os.path.join(raiz, 'scripts/sabia/varredura-sensivel.py'), tmp, '--palavras', lista], capture_output=True, text=True)
    shutil.rmtree(tmp, ignore_errors=True)
    achou = [l for l in r.stdout.splitlines() if '[palavra do dono]' in l]
    if achou:
        print('NÃO MONTADO: %d palavra(s) do dono no código (linhas %s)' % (len(achou), ', '.join(re.findall(r'index\.html:(\d+)', ' '.join(achou[:8])))))
        sys.exit(1)
else:
    print('aviso: montado sem a varredura das palavras do dono (PALAVRAS não aponta para a lista)')
if os.path.isdir(saida): shutil.rmtree(saida)
os.makedirs(saida)
open(os.path.join(saida, 'index.html'), 'w', encoding='utf-8', newline='').write(html)
sw = ler('estatico/sw.js')
sw2 = re.sub(r"const VERSAO = 'monitoramento-[0-9.]+';", "const VERSAO = 'monitoramento-" + versao + "';", sw)
sw2 = re.sub(r"troca monitoramento-[0-9.]+\)", "troca monitoramento-" + versao + ")", sw2)
assert "const VERSAO = 'monitoramento-" + versao + "';" in sw2, 'a versão não foi carimbada no sw.js'
open(os.path.join(saida, 'sw.js'), 'w', encoding='utf-8', newline='').write(sw2)
for f in sorted(os.listdir(os.path.join(raiz, 'estatico'))):
    if f != 'sw.js': shutil.copy(os.path.join(raiz, 'estatico', f), os.path.join(saida, f))
print('montado v' + versao + ':', len(css), 'CSS e', len(js), 'JS,', len(html.encode()), 'bytes,', html.count('\n') + 1, 'linhas')
