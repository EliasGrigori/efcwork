/* v0.6.234: arquivo para o Elias abrir no Excel: uma aba para cada novidade da Tabela dinâmica, parte 3. Dados inventados.
   Uso: node scripts/gerar-teste-dinamica-3.mjs <saida.xlsx> */
import { readFileSync, writeFileSync } from 'node:fs';
import { lerXlsx } from '../src/planilha/xlsx/ler.js';
import { gravarXlsx } from '../src/planilha/xlsx/gravar.js';
import { Motor } from '../src/planilha/motor.js';
import * as T from '../src/planilha/dinamica.js';
import * as V from '../src/planilha/dinamicasVarias.js';
import * as L from '../src/planilha/linhaTempo.js';
import * as S from '../src/planilha/segmentacao.js';
import { aplicarDin, aplicarDins } from '../src/planilha/dinamicaAcoes.js';
import { criarDiff, aplicarDiff } from '../src/nucleo/diff.js';
const fazer = (c, m) => aplicarDiff({ conteudo: c }, criarDiff({ conteudo: c }, m)).conteudo, P = 'Peso (kg)', VAL = [{ n: P, fn: 'soma' }], K = P + '|soma';
const grava = (c, f) => { let o = null; f({ c, motor: new Motor(c), mudar: (m) => { o = fazer(c, m); return true; }, avisar: (t) => { throw new Error(t); }, perguntar: (x) => x.aoConfirmar(), rotulo: 'x' }); return o || c; };
const mexer = (c, ref, campos, mais) => grava(c, (x) => aplicarDin({ ...x, abaId: ref, novo: { ...V.expandir(c).abas[ref].din, ...campos }, mais }));
let c = (await lerXlsx(new Uint8Array(readFileSync(new URL('../testes/amostras/amostra-dinamica.xlsx', import.meta.url))))).conteudo;
const nova = (nome, campos) => { const o = T.origemDaCelula(c, new Motor(c), 'a1', { l: 3, c: 1 }, { l1: 3, c1: 1, l2: 3, c2: 1 }), k = T.criarDinamica(c, 'a1', o.src, o.fonte.campos); c = fazer(c, k.mud); c = fazer(c, { [`conteudo.abas.${k.id}.nome`]: nome }); c = mexer(c, k.id, campos); return { id: k.id, o }; };
nova('Rotulo', { lin: [{ n: 'Produto', filt: { t: 'rot', op: 'contem', a: 'mamão' } }], val: VAL }); nova('Valor', { lin: [{ n: 'Talhão', filt: { t: 'val', op: 'maior', a: 11000, v: K } }], val: VAL }); nova('2 maiores', { lin: [{ n: 'Talhão', filt: { t: 'top', n: 2, m: 'itens', v: K } }], val: VAL });
const f = nova('Faixas', { lin: [{ n: P }], col: [{ n: 'Produto' }], val: [{ n: P, fn: 'conta' }] }); c = mexer(c, f.id, T.agruparFaixas(T.arrumarDin(c.abas[f.id].din), P, { de: 200, ate: 900, por: 350 }));
const g = nova('Grupos', { lin: [{ n: 'Talhão' }], val: VAL }), ks = T.itensDoCampo(c, new Motor(c), T.calcularDinamica(c, new Motor(c), c.abas[g.id].din).fonte, { n: 'Talhão' }).map((x) => x.k); c = mexer(c, g.id, T.agruparItens(T.arrumarDin(c.abas[g.id].din), 'lin', 0, 'Talhão', [{ t: 'Baixada', ks: ks.slice(0, 2) }, { t: 'Serra', ks: ks.slice(2) }]));
const u = nova('Conexoes', { lin: [{ n: 'Talhão' }], val: VAL }), id = u.id, n = T.criarOutraDinamica(c, id, u.o.src, u.o.fonte.campos, { l: 9, c: 0 }), ligar = (nome) => { const x = S.ligarSeg(c, new Motor(c), id, nome, [id, n.ref]); c = grava(c, (y) => aplicarDins({ ...y, lista: x.dins, mais: x.mud })); };
c = mexer(fazer(c, n.mud), n.ref, { lin: [{ n: 'Responsável' }], val: VAL }); c = mexer(c, id, {}, S.novasSegsDin(c, id, id, [{ n: 'Produto' }], new Motor(c))); ligar(c.abas[id].seg[0].nome);
c = mexer(c, id, {}, { [`conteudo.abas.${id}.seg`]: L.novasLinhasDoTempo(c, id, id, ['Data'], { usados: S.nomesDeSeg(c), nomeLivre: S.nomeLivre, motor: new Motor(c), passo: 'mes', embaixo: true }) }); ligar(c.abas[id].seg.find((x) => x.tempo).nome);
const r = await gravarXlsx(c, new Motor(c), 'Teste', null); writeFileSync(process.argv[2], r.bytes || r); console.log('avisos:', r.avisos);
