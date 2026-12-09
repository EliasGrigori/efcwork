/* v0.6.162 a v0.6.164 (0.7.9): Mala Direta sem tela: destinatários, filtros, campos, regras, bloco de endereço, saudação e mesclar */
import test from 'node:test';
import assert from 'node:assert/strict';
import { lerCsv, tabelaDaAba, registrosAtivos, duplicatas, mesclarXml, avaliarPedaco, contexto, campoMalaXml, campoCodigoXml, regraXml, codigoDaRegra, blocoEnderecoCodigo, saudacaoCodigo, perguntasDo, camposSemColuna, comparar, mapaDeCampos, malaVazia } from '../../src/documento/malaDireta.js';

const textoDe = (xml) => (xml.match(/<w:t[^>]*>[^<]*<\/w:t>|<w:br\/>|<w:sectPr\b/g) || []).map((x) => (x === '<w:br/>' ? '\n' : x.startsWith('<w:sectPr') ? '|' : x.replace(/<[^>]+>/g, ''))).join('');
const par = (dentro) => `<w:p>${dentro}</w:p>`;
const run = (t) => `<w:r><w:t xml:space="preserve">${t}</w:t></w:r>`;
const MALA = { ...malaVazia(), campos: ['Nome', 'Cidade', 'Lote', 'Endereço 1', 'CEP', 'Tratamento', 'Sobrenome'],
  linhas: [['Ana', 'Russas', '12', 'Rua A, 1', '62900-000', 'Sra.', 'Lima'], ['Bruno', 'Jaguaruana', '5', '', '', '', ''], ['Carla', 'Russas', '30', 'Rua C', '62900-111', 'Sra.', 'Melo']] };

test('CSV com ponto e vírgula e aspas do Excel; nomes repetidos ganham número', () => {
  const t = lerCsv('Nome;Cidade;Nome\r\n"Silva; Ana";Russas;x\r\n"Disse ""oi""";Limoeiro;y\r\n');
  assert.deepEqual(t.campos, ['Nome', 'Cidade', 'Nome 2']);
  assert.deepEqual(t.linhas, [['Silva; Ana', 'Russas', 'x'], ['Disse "oi"', 'Limoeiro', 'y']]);
  assert.deepEqual(lerCsv('a,b\n1,2').linhas, [['1', '2']]);
});

test('aba da Planilha do Vértice vira lista (números com vírgula)', () => {
  const t = tabelaDaAba({ cel: { A1: { v: 'Nome' }, B1: { v: 'pH' }, A2: { v: 'Ana' }, B2: { v: 6.5 }, A4: { v: 'Caio' } } });
  assert.deepEqual(t, { campos: ['Nome', 'pH'], linhas: [['Ana', '6,5'], ['Caio', '']] });
});

test('registros: desmarcados ficam fora, filtro (e/ou) e classificação; duplicatas', () => {
  assert.deepEqual(registrosAtivos({ ...MALA, fora: [1] }).map((r) => r.rec.Nome), ['Ana', 'Carla']);
  assert.deepEqual(registrosAtivos({ ...MALA, filtro: [{ campo: 'Cidade', op: '=', valor: 'Russas' }, { campo: 'Lote', op: '>', valor: '20', liga: 'e' }] }).map((r) => r.rec.Nome), ['Carla']);
  assert.deepEqual(registrosAtivos({ ...MALA, filtro: [{ campo: 'Cidade', op: '=', valor: 'Jaguaruana' }, { campo: 'Lote', op: '>', valor: '20', liga: 'ou' }] }).map((r) => r.rec.Nome), ['Bruno', 'Carla']);
  assert.deepEqual(registrosAtivos({ ...MALA, ordem: [{ campo: 'Lote', desc: false }] }).map((r) => r.rec.Lote), ['5', '12', '30']);
  assert.deepEqual(duplicatas({ linhas: [['a', 'b'], ['A', 'b'], ['c', 'd']] }), [[0, 1]]);
  assert.ok(comparar('10', '>', '9') && comparar('Russas', '=', 'Rus*') && !comparar('b', '<', 'a'));
});

test('mesclar: uma carta por registro, separadas por seção; campo com a formatação dele', () => {
  const corpo = [par(run('Prezada ') + campoMalaXml('Nome', '<w:rPr><w:b/></w:rPr>') + run(', lote ') + campoMalaXml('Lote'))];
  const sect = '<w:sectPr><w:pgSz w:w="11906" w:h="16838"/></w:sectPr>';
  const r = mesclarXml(corpo, sect, MALA);
  assert.equal(r.n, 3);
  assert.equal(textoDe(r.xml), 'Prezada Ana, lote 12|Prezada Bruno, lote 5|Prezada Carla, lote 30');
  assert.ok(r.xml.includes('<w:rPr><w:b/></w:rPr><w:t xml:space="preserve">Ana</w:t>') && !r.xml.includes('MERGEFIELD'));
  assert.equal(mesclarXml(corpo, sect, MALA, { faixa: { de: 2, ate: 2 } }).n, 1);
  assert.equal(mesclarXml(corpo, sect, { ...MALA, registro: 3 }, { faixa: 'atual' }).xml.includes('Carla'), true);
});

test('regras: Se...Então...Senão com o campo dentro, Ignorar Registro Se, Mesclar Número, Próximo Registro (etiquetas)', () => {
  const se = codigoDaRegra('se', { campo: 'Cidade', op: '=', valor: 'Russas', entao: 'Entrega na matriz', senao: 'Entrega na filial' });
  const corpo = [par(campoMalaXml('Nome') + run(': ') + regraXml(se.antes, se.campo, se.depois, se.mostra))];
  assert.ok(textoDe(mesclarXml(corpo, '', MALA).xml).startsWith('Ana: Entrega na matrizBruno'));
  assert.ok(textoDe(mesclarXml(corpo, '', MALA).xml).includes('Bruno: Entrega na filial'));
  const ig = codigoDaRegra('ignorarSe', { campo: 'Cidade', op: '=', valor: 'Jaguaruana' });
  const r = mesclarXml([par(regraXml(ig.antes, ig.campo, ig.depois) + campoMalaXml('Nome') + run(' #') + campoCodigoXml('MERGEREC', '') + run('/') + campoCodigoXml('MERGESEQ', ''))], '', MALA);
  assert.equal(r.n, 2); assert.equal(r.puladas, 1);
  assert.equal(textoDe(r.xml), 'Ana #1/1Carla #3/3');
  const etiqueta = [par(campoMalaXml('Nome')), par(campoCodigoXml('NEXT', '') + campoMalaXml('Nome'))];
  const e = mesclarXml(etiqueta, '', { ...MALA, tipo: 'etiquetas' });
  assert.equal(e.n, 2); assert.equal(textoDe(e.xml), 'AnaBrunoCarla');
});

test('Perguntar e Preencher: as perguntas saem uma vez e a resposta vale; Definir Indicador e REF', () => {
  const p = codigoDaRegra('preencher', { pergunta: 'Data da coleta?', padrao: '08/12' });
  const a = codigoDaRegra('perguntar', { indicador: 'Turno', pergunta: 'Qual turno?', padrao: 'manhã' });
  const corpo = [par(campoCodigoXml(a.codigo, '') + campoCodigoXml(p.codigo, p.mostra) + run(' ') + campoCodigoXml('REF Turno', ''))];
  assert.deepEqual(perguntasDo(corpo.join('')).map((x) => [x.tipo, x.pergunta, x.padrao]), [['ASK', 'Qual turno?', 'manhã'], ['FILLIN', 'Data da coleta?', '08/12']]);
  const r = mesclarXml(corpo, '', MALA, { faixa: 'atual', respostas: { 'Data da coleta?': '09/12', 'Qual turno?': 'tarde' } });
  assert.equal(textoDe(r.xml), '09/12 tarde');
  const s = mesclarXml([par(campoCodigoXml(codigoDaRegra('indicador', { indicador: 'Setor', valor: 'Qualidade' }).codigo, '') + campoCodigoXml('REF Setor', ''))], '', MALA, { faixa: 'atual' });
  assert.equal(textoDe(s.xml), 'Qualidade');
});

test('Bloco de Endereço e Linha de Saudação (sem os campos vazios); nomes parecidos coincidem', () => {
  assert.equal(mapaDeCampos(MALA.campos)._STREET1_, 'Endereço 1');
  const corpo = [par(campoCodigoXml(saudacaoCodigo({ saudacao: 'Prezado(a)', nome: '<<_TITLE0_ >><<_LAST0_>>', pontuacao: ',' }), '«LinhaDeSaudação»')), par(campoCodigoXml(blocoEnderecoCodigo({ nomeEmpresa: false }), '«BlocoDeEndereço»'))];
  const t = textoDe(mesclarXml(corpo, '', MALA).xml);
  assert.ok(t.startsWith('Prezado(a) Sra. Lima,Sra. Ana Lima\nRua A, 1\nRussas  62900-000'), t);
  assert.ok(t.includes('Prezado(a) Senhor(a),Bruno\nJaguaruana'), t);
});

test('Visualizar: o campo continua campo e só o resultado muda; «Nome» com os marcadores; campos fora da lista', () => {
  const x = campoMalaXml('Nome');
  const cx = contexto(MALA, registrosAtivos(MALA), 1);
  const v = avaliarPedaco(x, cx, 'previa');
  assert.ok(v.includes('MERGEFIELD Nome') && v.includes('>Bruno<'));
  assert.ok(avaliarPedaco(v, { marcadores: true }, 'previa').includes('«Nome»'));
  const data = '<w:fldSimple w:instr=" DATE "><w:r><w:t>01/01</w:t></w:r></w:fldSimple>';
  assert.equal(avaliarPedaco(data, cx, 'previa'), data);
  assert.deepEqual(camposSemColuna(x + campoMalaXml('Setor'), MALA.campos), ['Setor']);
});

test('etiquetas Pimaco: margens da folha, colunas com o vão, «Próximo Registro» nas outras e Atualizar Etiquetas', async () => {
  const E = await import('../../src/documento/malaEtiquetas.js');
  const et = E.etiquetaPorId('6180');
  assert.equal(et.col * et.lin, 30);
  assert.ok(E.sectEtiqueta(et).includes('w:top="720"') && E.sectEtiqueta(et).includes('w:left="272"') && E.sectEtiqueta(et).includes('w:w="12240"'));
  const tab = E.tabelaEtiquetas(et, () => null);
  assert.equal((tab.match(/<w:gridCol /g) || []).length, 5); /* 3 etiquetas e 2 vãos */
  assert.equal((tab.match(/<w:tr>/g) || []).length, 10);
  const mala = E.corpoEtiquetas(et, { modo: 'mala', texto: 'X' });
  assert.equal((mala.match(/ NEXT /g) || []).length, 29);
  const prim = E.primeiraEtiqueta(E.tabelaEtiquetas(et, (i) => (i ? E.comProximo(E.paragrafosDe('Ana')) : E.paragrafosDe('Ana'))));
  assert.ok(prim.includes('Ana') && !prim.includes('NEXT'));
  const so = E.corpoEtiquetas(et, { modo: 'unica', texto: 'Só esta', linha: 2, coluna: 3 });
  assert.equal((so.match(/Só esta/g) || []).length, 1);
  assert.equal(E.erroDaEtiqueta({ ...et, larg: 8 }), 'A distância horizontal não pode ser menor que a largura da etiqueta.');
  assert.equal(E.erroDaEtiqueta(E.etiquetaPorId('A4256')), '');
  const r = mesclarXml([E.tabelaEtiquetas(et, (i) => (i ? E.comProximo('<w:p>' + campoMalaXml('Nome') + '</w:p>') : '<w:p>' + campoMalaXml('Nome') + '</w:p>'))], '', { ...MALA, tipo: 'etiquetas' });
  assert.equal(r.n, 1); assert.equal(textoDe(r.xml), 'AnaBrunoCarla');
});

test('envelope: paisagem no tamanho escolhido, remetente no canto e o destinatário recuado', async () => {
  const E = await import('../../src/documento/malaEtiquetas.js');
  const dl = E.ENVELOPES.find((x) => x.id === 'DL');
  assert.ok(E.sectEnvelope(dl).includes('w:w="12474"') && E.sectEnvelope(dl).includes('w:orient="landscape"'));
  const x = E.corpoEnvelope(dl, { remetente: 'Fazenda Matriz\nRussas - CE', destinatario: 'Ana Lima\nRua A, 1', esq: 10, sup: 5 });
  assert.equal(textoDe(x), 'Fazenda MatrizRussas - CEAna LimaRua A, 1');
  assert.equal((x.match(/<w:ind w:left="4950"\/>/g) || []).length, 2);
  assert.ok(E.corpoEnvelope(dl, { remetente: 'R', omitir: true, destinatario: 'D' }).startsWith('<w:p><w:pPr><w:spacing w:before='));
});
