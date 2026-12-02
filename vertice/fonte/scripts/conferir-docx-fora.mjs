/* Documento · conferente de fora da prova 2 (02/12/2026). Precisa do LibreOffice (soffice) e do python-docx na máquina.
   Abre o POP de teste no Vértice (modelo + ProseMirror), edita dois parágrafos, grava e confere com dois leitores de fora:
   o python-docx lê o texto novo e as ilhas; o LibreOffice abre e gera o PDF com o mesmo número de páginas. Dados inventados.
   Uso: node scripts/conferir-docx-fora.mjs [pasta de saída] */
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { EditorState } from 'prosemirror-state';
import { lerDocx } from '../src/documento/docx/lerDocx.js';
import { gravarDocx } from '../src/documento/docx/gravarDocx.js';
import { paraPm, dePm } from '../src/documento/esquema.js';

const saida = process.argv[2] || '/tmp/conferir-docx';
mkdirSync(saida, { recursive: true });
const orig = new URL('../testes/amostras/pop-teste-documento.docx', import.meta.url);
const m = await lerDocx(new Uint8Array(readFileSync(orig)));
let st = EditorState.create({ doc: paraPm(m.corpo) });
let alvo = -1; st.doc.forEach((n, pos) => { if (alvo < 0 && /Definir a limpeza/.test(n.textContent)) n.forEach((f, off) => { if (alvo < 0 && f.isText) alvo = pos + 1 + off; }); });
st = st.apply(st.tr.insertText('(revisado) ', alvo));
writeFileSync(saida + '/sem-editar.docx', await gravarDocx({ partes: m.partes, corpo: dePm(paraPm(m.corpo), m.corpo) }));
writeFileSync(saida + '/editado.docx', await gravarDocx({ partes: m.partes, corpo: dePm(st.doc, m.corpo) }));
let ok = 0, falhas = 0;
const caso = (nome, f) => { try { const i = f(); ok++; console.log(`  ok    ${nome}${i ? ' — ' + i : ''}`); } catch (e) { falhas++; console.log(`  FALHA ${nome} — ${String(e.message).split('\n')[0]}`); } };
const certo = (c, m) => { if (!c) throw new Error(m); };
const py = (arq) => JSON.parse(execFileSync('python3', ['-I', '-c', `import json,sys
from docx import Document
d=Document(sys.argv[1]); b=d.element.body
print(json.dumps({'paragrafos':[p.text for p in d.paragraphs],'tabelas':len(d.tables),'sdt':len(b.findall('.//{http://schemas.openxmlformats.org/wordprocessingml/2006/main}sdt')),'link':len(b.findall('.//{http://schemas.openxmlformats.org/wordprocessingml/2006/main}hyperlink')),'ins':len(b.findall('.//{http://schemas.openxmlformats.org/wordprocessingml/2006/main}ins')),'comentarios':len(d.comments),'cabecalho':len(d.sections[0].header.tables),'imagens':len(d.inline_shapes)}))`, arq]).toString());
const paginas = (arq) => { execFileSync('soffice', ['--headless', '--convert-to', 'pdf', '--outdir', saida, arq], { stdio: 'ignore' }); const pdf = saida + '/' + arq.split('/').pop().replace(/\.docx$/, '.pdf'); return { n: Number(/Pages:\s+(\d+)/.exec(execFileSync('pdfinfo', [pdf]).toString())[1]), texto: execFileSync('pdftotext', [pdf, '-']).toString() }; };
const a = py(orig.pathname), s = py(saida + '/sem-editar.docx'), e = py(saida + '/editado.docx');
caso('python-docx: sem editar, tudo igual ao original', () => { certo(JSON.stringify(a) === JSON.stringify(s), 'diferente'); return `${a.paragrafos.length} parágrafos, ${a.tabelas} tabela, ${a.sdt} campos, ${a.link} link, ${a.ins} alteração, ${a.comentarios} comentário, ${a.imagens} imagem`; });
caso('python-docx: editado tem o texto novo', () => { certo(e.paragrafos.some((p) => p.startsWith('(revisado) Definir a limpeza')), 'sem o texto'); });
caso('python-docx: editado mantém tabela, campos, link, alteração, comentário, cabeçalho e imagem', () => { const { paragrafos: _a, ...ra } = a, { paragrafos: _e, ...re } = e; certo(JSON.stringify(ra) === JSON.stringify(re), JSON.stringify(re)); });
const po = paginas(orig.pathname.replace(/^(.*)$/, '$1')), pe = paginas(saida + '/editado.docx');
caso('LibreOffice: abre o editado, mesmo número de páginas', () => { certo(po.n === pe.n, `${po.n} e ${pe.n}`); return `${pe.n} páginas`; });
caso('LibreOffice: o PDF do editado tem o texto novo e o resto', () => { for (const t of ['(revisado) Definir a limpeza', 'o objetivo', 'Bloco de campo para preencher', 'texto inserido com controle', 'POP-TESTE-02']) certo(pe.texto.includes(t), 'falta ' + t); });
console.log(`\n${ok} de ${ok + falhas} conferências de fora passaram.`);
process.exit(falhas ? 1 : 0);
