"""Prepara a cópia do dist/ só para as auditorias: o satélite vira um quadro local e as letras do Google saem
(a rede do teste não alcança esses endereços). Nada disso vai para o ar. Uso: python3 -I tools/auditoria/alvo.py <dist> <saida>"""
import re, shutil, sys, os
d, o = sys.argv[1], sys.argv[2]
shutil.rmtree(o, ignore_errors=True); shutil.copytree(d, o)
t = open(os.path.join(o, 'index.html'), encoding='utf-8').read()
t = t.replace('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', 'quadro.png?{z}{y}{x}')
t = re.sub(r'<link[^>]+fonts\.(googleapis|gstatic)\.com[^>]*>', '', t)
open(os.path.join(o, 'index.html'), 'w', encoding='utf-8').write(t)
shutil.copy(os.path.join(os.path.dirname(__file__), '..', '..', 'testes', 'quadro.png'), os.path.join(o, 'quadro.png'))
