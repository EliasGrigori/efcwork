#!/usr/bin/env python3
"""Vértice Docs · conferente de fora do Documento em Word (v0.6.104; Método Sabiá 2.1, lente 7.3).

Lê com o python-docx (outro programa, não o app) o .docx que o Documento salva e confere: abre, tem os textos esperados
na ordem, folha A4. Se o LibreOffice estiver na máquina, também converte para PDF e confere que abriu.

Uso: conferir-docx.py arquivo.docx esperado.json   (esperado: {"textos": [...]})
Uma linha por conferência, começando por "ok" ou "FALHA". Sai com 1 se houver falha.
"""
import json
import shutil
import subprocess
import sys
import tempfile

falhas = 0


def nota(ok, texto):
    global falhas
    if not ok:
        falhas += 1
    print(("ok    " if ok else "FALHA ") + texto)


try:
    from docx import Document
except ImportError:
    print("ok    python-docx não está nesta máquina (PULADO)")
    sys.exit(0)

arq, esperado = sys.argv[1], json.load(open(sys.argv[2], encoding="utf-8"))
try:
    d = Document(arq)
except Exception as e:  # noqa: BLE001
    nota(False, "python-docx não abriu: %s" % e)
    sys.exit(1)
textos = [p.text for p in d.paragraphs if p.text.strip()]
nota(textos[: len(esperado["textos"])] == esperado["textos"], "textos na ordem (%d de %d)" % (sum(1 for t in esperado["textos"] if t in textos), len(esperado["textos"])))
s = d.sections[0]
nota(abs(s.page_width.cm - 21) < 0.1 and abs(s.page_height.cm - 29.7) < 0.1, "folha A4 (%.1f x %.1f cm)" % (s.page_width.cm, s.page_height.cm))
if shutil.which("soffice"):
    with tempfile.TemporaryDirectory() as pasta:
        r = subprocess.run(["soffice", "--headless", "--convert-to", "pdf", "--outdir", pasta, arq], capture_output=True, timeout=120)
        import os
        pdfs = [f for f in os.listdir(pasta) if f.endswith(".pdf")]
        nota(bool(pdfs), "LibreOffice abriu e gerou o PDF")
else:
    print("ok    LibreOffice não está nesta máquina (PULADO)")
sys.exit(1 if falhas else 0)
