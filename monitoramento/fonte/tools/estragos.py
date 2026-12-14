"""Monta cópias estragadas de propósito do dist/ para provar que o teste da cópia pega defeito.
Uso: python3 -I tools/estragos.py <dist> <saida-base>  → cria <saida-base>-1, -2, -3"""
import sys, shutil, os
d, o = sys.argv[1], sys.argv[2]
ESTRAGOS = {
  '1-so-visitas': ("fila: DB.fila.lista(), tudo: td });", "fila: DB.fila.lista(), tudo: td && { visitas: td.visitas } }); /* ESTRAGO */"),
  '2-aberta-sem-pontos': ("fila: DB.fila.lista(), tudo: td });", "fila: DB.fila.lista(), tudo: td }); if (c.aberta) c.aberta.rascunho.pontos = []; /* ESTRAGO */"),
  '3-sem-visitas': ("fila: DB.fila.lista(), tudo: td });", "fila: DB.fila.lista(), tudo: td && Object.assign({}, td, { visitas: [] }) }); /* ESTRAGO */"),
}
for nome, (a, b) in ESTRAGOS.items():
    s = o + '-' + nome; shutil.rmtree(s, ignore_errors=True); shutil.copytree(d, s)
    t = open(os.path.join(s, 'index.html'), encoding='utf-8').read(); assert t.count(a) == 1, nome
    open(os.path.join(s, 'index.html'), 'w', encoding='utf-8').write(t.replace(a, b)); print(s)
