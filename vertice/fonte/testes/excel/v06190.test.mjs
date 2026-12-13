/* v0.6.190 (etapa 0.8.7, F327 / D-30): formas do Excel na ida e volta. O tipo de cada parte (retângulo, seta, imagem...),
   o fundo e a cor de cada pedaço do texto voltam iguais: salvando sem mexer, salvando depois de mexer na forma
   (o XML é refeito pelo app) e numa segunda volta. Só amostras inventadas do repositório. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { lerXlsx } from '../../src/planilha/xlsx/ler.js';
import { gravarXlsx } from '../../src/planilha/xlsx/gravar.js';
import { normalizarPlanilha } from '../../src/planilha/modelo.js';

const PASTA = new URL('../amostras/', import.meta.url);
const ler = async (b) => normalizarPlanilha((await lerXlsx(b)).conteudo);
const gravar = async (c, orig) => (await gravarXlsx(c, null, { original: orig })).bytes;
const corDe = (p, r) => String(r.cor || p.texto.cor || '').toLowerCase();
/** o retrato de cada forma: aba, nome, e de cada parte o desenho, o fundo e as cores do texto (pedaço por pedaço) */
const retrato = (c) => Object.values(c.abas).flatMap((a) => (a.objs || []).filter((o) => o.tipo === 'forma').map((o) => [a.nome, o.nome,
  (o.partes || []).map((p) => [p.g, p.preench ? p.preench.t : '-', ((p.texto && p.texto.pars) || []).flatMap((pa) => (pa.runs || []).filter((r) => String(r.t || '').trim()).map((r) => corDe(p, r))).join(',')].join(':')).join(' / ')].join(' | '))).sort();
const formasDe = (c) => Object.values(c.abas).flatMap((a) => (a.objs || []).filter((o) => o.tipo === 'forma'));

const AMOSTRAS = [];
for (const n of readdirSync(PASTA).filter((n) => n.endsWith('.xlsx')).sort()) {
  const b = readFileSync(new URL(n, PASTA));
  try { const c = await ler(b); if (formasDe(c).length) AMOSTRAS.push([n, b, c]); } catch { /* amostra que não abre fica para os testes dela */ }
}

test('há amostras com formas para conferir (pelo menos 3, com texto colorido e mais de 5 desenhos diferentes)', () => {
  assert.ok(AMOSTRAS.length >= 3, AMOSTRAS.map((a) => a[0]).join(', '));
  const tipos = new Set(AMOSTRAS.flatMap(([, , c]) => formasDe(c).flatMap((o) => o.partes.map((p) => p.g))));
  assert.ok(tipos.size > 5, [...tipos].join(','));
  assert.ok(AMOSTRAS.some(([, , c]) => retrato(c).some((l) => /#[0-9a-f]{6}/.test(l.split(' | ')[2]))), 'alguma forma com cor de texto');
});

for (const [nome, orig, c0] of AMOSTRAS) {
  test(`${nome}: salvar sem mexer devolve o mesmo tipo e a mesma cor de texto`, async () => {
    assert.deepEqual(retrato(await ler(await gravar(c0, orig))), retrato(c0));
  });
  test(`${nome}: depois de mexer (o app refaz o XML da forma), o tipo e a cor do texto continuam iguais`, async () => {
    const m = structuredClone(c0);
    for (const o of formasDe(m)) { delete o.xo; delete o.xoRels; delete o.xoSig; o.ed = 1; }
    assert.deepEqual(retrato(await ler(await gravar(m, orig))), retrato(c0));
  });
  test(`${nome}: a segunda volta dá o mesmo que a primeira (com e sem mexer)`, async () => {
    const um = await ler(await gravar(c0, orig));
    const dois = await ler(await gravar(um, orig));
    assert.deepEqual(retrato(dois), retrato(um));
    const m = structuredClone(c0); for (const o of formasDe(m)) { delete o.xo; delete o.xoRels; delete o.xoSig; o.ed = 1; }
    const a = await ler(await gravar(m, orig)), b = await ler(await gravar(a, orig));
    assert.deepEqual(retrato(b), retrato(a));
    assert.equal(formasDe(b).length, formasDe(c0).length, 'nenhuma forma some nem vira outra coisa');
  });
}

/* Casos difíceis inventados aqui mesmo (por cima da amostra-formas): desenho que o app ainda não tem (engrenagem,
   explosão), grupo com três cores de texto vindas do tema (lumMod), da lista de estilo e do estilo da forma,
   e uma forma dentro de "conteúdo alternativo" do Excel (mc:AlternateContent). */
import { execFileSync } from 'node:child_process';
import { writeFileSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
const ANC = (l, inner) => `<xdr:twoCellAnchor><xdr:from><xdr:col>17</xdr:col><xdr:colOff>0</xdr:colOff><xdr:row>${l}</xdr:row><xdr:rowOff>0</xdr:rowOff></xdr:from><xdr:to><xdr:col>21</xdr:col><xdr:colOff>0</xdr:colOff><xdr:row>${l + 4}</xdr:row><xdr:rowOff>0</xdr:rowOff></xdr:to>${inner}<xdr:clientData/></xdr:twoCellAnchor>`;
const SP = (id, nome, prst, x, run, extra = '') => `<xdr:sp macro="" textlink=""><xdr:nvSpPr><xdr:cNvPr id="${id}" name="${nome}"/><xdr:cNvSpPr/></xdr:nvSpPr><xdr:spPr><a:xfrm><a:off x="${x}" y="0"/><a:ext cx="1200000" cy="700000"/></a:xfrm><a:prstGeom prst="${prst}"><a:avLst/></a:prstGeom><a:solidFill><a:srgbClr val="DDEBF7"/></a:solidFill></xdr:spPr>${extra}<xdr:txBody><a:bodyPr/>${run}</xdr:txBody></xdr:sp>`;
const P = (rpr, t) => `<a:lstStyle/><a:p><a:r>${rpr}<a:t>${t}</a:t></a:r></a:p>`;
const EXTRAS = ANC(2, SP(901, 'Engrenagem do Excel', 'gear6', 0, P('<a:rPr lang="pt-BR"><a:solidFill><a:srgbClr val="C00000"/></a:solidFill></a:rPr>', 'Máquina 3')))
  + ANC(7, SP(902, 'Explosão do Excel', 'irregularSeal1', 0, P('<a:rPr lang="pt-BR"><a:solidFill><a:srgbClr val="7030A0"/></a:solidFill></a:rPr>', 'Atenção')))
  + ANC(12, `<xdr:grpSp><xdr:nvGrpSpPr><xdr:cNvPr id="903" name="Grupo de três"/><xdr:cNvGrpSpPr/></xdr:nvGrpSpPr><xdr:grpSpPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="3600000" cy="700000"/><a:chOff x="0" y="0"/><a:chExt cx="3600000" cy="700000"/></a:xfrm></xdr:grpSpPr>`
    + SP(904, 'Tema escurecido', 'rect', 0, P('<a:rPr lang="pt-BR"><a:solidFill><a:schemeClr val="accent1"><a:lumMod val="75000"/></a:schemeClr></a:solidFill></a:rPr>', 'Lote A'))
    + SP(905, 'Lista de estilo', 'ellipse', 1200000, '<a:lstStyle><a:lvl1pPr><a:defRPr><a:solidFill><a:srgbClr val="00B050"/></a:solidFill></a:defRPr></a:lvl1pPr></a:lstStyle><a:p><a:r><a:rPr lang="pt-BR"/><a:t>Conforme</a:t></a:r></a:p>')
    + SP(906, 'Pelo estilo', 'gear9', 2400000, '<a:lstStyle/><a:p><a:r><a:rPr lang="pt-BR"/><a:t>Estilo</a:t></a:r></a:p>', '<xdr:style><a:lnRef idx="2"><a:schemeClr val="accent1"/></a:lnRef><a:fillRef idx="1"><a:schemeClr val="accent1"/></a:fillRef><a:effectRef idx="0"><a:schemeClr val="accent1"/></a:effectRef><a:fontRef idx="minor"><a:schemeClr val="lt1"/></a:fontRef></xdr:style>')
    + '</xdr:grpSp>')
  + `<mc:AlternateContent xmlns:mc="http://schemas.openxmlformats.org/markup-compatibility/2006"><mc:Choice xmlns:a14="http://schemas.microsoft.com/office/drawing/2010/main" Requires="a14">`
  + ANC(17, SP(907, 'Forma alternativa', 'roundRect', 0, P('<a:rPr lang="pt-BR"><a:solidFill><a:srgbClr val="1F4E79"/></a:solidFill></a:rPr>', 'Nova')))
  + '</mc:Choice><mc:Fallback/></mc:AlternateContent>';
const DIR = mkdtempSync(join(tmpdir(), 'v06190-'));
const py = (cod, ...args) => execFileSync('python3', ['-c', cod, ...args], { maxBuffer: 64 << 20 }).toString();
const ORIG_F = readFileSync(new URL('amostra-formas.xlsx', PASTA));
writeFileSync(join(DIR, 'a.xlsx'), ORIG_F); writeFileSync(join(DIR, 'extras.xml'), EXTRAS);
py(`import zipfile,sys
a,b,e=sys.argv[1:4]
zi=zipfile.ZipFile(a); zo=zipfile.ZipFile(b,'w',zipfile.ZIP_DEFLATED)
for n in zi.namelist():
  d=zi.read(n)
  if n=='xl/drawings/drawing1.xml': d=d.decode().replace('</xdr:wsDr>',open(e,encoding='utf-8').read()+'</xdr:wsDr>').encode()
  zo.writestr(n,d)
zo.close()`, join(DIR, 'a.xlsx'), join(DIR, 'b.xlsx'), join(DIR, 'extras.xml'));
const DIFICIL = readFileSync(join(DIR, 'b.xlsx'));
const desenhoDe = (bytes) => { const f = join(DIR, 'x' + Math.random().toString(36).slice(2) + '.xlsx'); writeFileSync(f, bytes); return py("import zipfile,re,sys\nz=zipfile.ZipFile(sys.argv[1])\nprint(''.join(z.read(x).decode() for x in z.namelist() if re.search(r'drawings/drawing\\d+\\.xml$',x)))", f); };
const so = (c, nomes) => retrato(c).filter((l) => nomes.some((n) => l.includes(' | ' + n + ' | ')));
const NOMES = ['Engrenagem do Excel', 'Explosão do Excel', 'Grupo de três', 'Forma alternativa'];

test('casos difíceis: abrem com as cores certas (vermelho, roxo, tema escurecido, verde da lista, branco do estilo, azul)', async () => {
  const r = so(await ler(DIFICIL), NOMES).join('\n');
  for (const cor of ['#c00000', '#7030a0', '#00b050', '#ffffff', '#1f4e79']) assert.ok(r.includes(cor), cor + ' em\n' + r);
  assert.equal(so(await ler(DIFICIL), NOMES).length, 4, r);
});

test('casos difíceis: o desenho que o app ainda não tem (engrenagem, explosão) volta com o mesmo nome do Excel, mesmo depois de mexer', async () => {
  const c = await ler(DIFICIL);
  for (const mexer of [false, true]) {
    const m = structuredClone(c);
    if (mexer) for (const o of formasDe(m)) { delete o.xo; delete o.xoRels; delete o.xoSig; o.ed = 1; }
    const x = desenhoDe(await gravar(m, DIFICIL));
    for (const prst of ['gear6', 'irregularSeal1', 'gear9']) assert.match(x, new RegExp(`prst="${prst}"`), `${prst} (${mexer ? 'depois de mexer' : 'sem mexer'})`);
  }
});

test('casos difíceis: tipo e cor do texto iguais na ida e volta, com e sem mexer, e na segunda volta', async () => {
  const c = await ler(DIFICIL), antes = so(c, NOMES);
  const m = structuredClone(c); for (const o of formasDe(m)) { delete o.xo; delete o.xoRels; delete o.xoSig; o.ed = 1; }
  const um = await ler(await gravar(m, DIFICIL));
  assert.deepEqual(so(await ler(await gravar(c, DIFICIL)), NOMES), antes, 'sem mexer');
  assert.deepEqual(so(um, NOMES), antes, 'depois de mexer');
  assert.deepEqual(so(await ler(await gravar(um, DIFICIL)), NOMES), antes, 'segunda volta');
});

test('casos difíceis: trocar o desenho na janela esquece o nome antigo do Excel', async () => {
  const { limparParte } = await import('../../src/planilha/formas.js');
  assert.equal(limparParte({ g: 'rect', g0: 'gear6', x: 0, y: 0, w: 10, h: 10 }).g0, 'gear6');
  assert.equal(limparParte({ g: 'ellipse', g0: 'gear6', x: 0, y: 0, w: 10, h: 10 }).g0, undefined, 'outro desenho escolhido: o antigo não volta');
  assert.equal(limparParte({ g: 'rect', g0: '"><x', x: 0, y: 0, w: 10, h: 10 }).g0, undefined, 'nome estranho não entra no arquivo');
});
