/* Testes da v0.6.170 (0.8.1b): Leitura Avançada (escolhas e sílabas do português), Recuperar Documentos Não Salvos (4 dias)
   e as janelas (Organizar Tudo, títulos com ":2", lista do Alternar Janelas). Falha na v0.6.169. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { silabas, acaoLeitura, ligadoLeitura, IA_PADRAO, LARGURAS, FOCOS, CORES_LEITURA } from '../../src/documento/leituraAvancada.js';
import { podar, prazoDe, nomeRecuperado, PRAZO_DIAS, MAX_COPIAS, corpoTemConteudo } from '../../src/nucleo/recuperar.js';
import { retangulos, rotulosJanelas, tituloJanela } from '../../src/nucleo/janelas.js';
import { PorId } from '../../src/nucleo/comandos.js';
import { readFileSync } from 'node:fs';
import { ABA_LEITURA_DOC, ABA_ARQUIVO_DOC } from '../../src/ui/faixaDoc.js';
const ler = (a) => readFileSync(new URL('../../src/' + a, import.meta.url), 'utf8');

test('v0.6.170: sílabas do português pelas regras da gramática', () => {
  const casos = { relatório: 're-la-tó-ri-o', inspeção: 'ins-pe-ção', carro: 'car-ro', palavra: 'pa-la-vra', atleta: 'at-le-ta', saúde: 'sa-ú-de', água: 'á-gua',
    ideia: 'i-dei-a', ainda: 'a-in-da', muito: 'mui-to', queijo: 'quei-jo', rainha: 'ra-i-nha', Uruguai: 'U-ru-guai', coração: 'co-ra-ção', transporte: 'trans-por-te',
    abstrato: 'abs-tra-to', guerra: 'guer-ra', excesso: 'ex-ces-so', nascer: 'nas-cer', piano: 'pi-a-no', técnico: 'téc-ni-co', amanhã: 'a-ma-nhã', pais: 'pais' };
  for (const [p, esperado] of Object.entries(casos)) assert.equal(silabas(p).join('-'), esperado, p);
  assert.deepEqual(silabas('a'), ['a']);
  assert.equal(silabas('Relatório').join(''), 'Relatório', 'a palavra volta inteira, com a maiúscula');
});

test('v0.6.170: Leitura Avançada abre com as escolhas guardadas, muda cada uma e fecha', () => {
  let ia = acaoLeitura('exibir.leituraAvancada', null, { ...IA_PADRAO, largura: 'estreita' });
  assert.equal(ia.largura, 'estreita');
  assert.equal(ligadoLeitura('exibir.leituraAvancada', ia), true);
  ia = acaoLeitura('leitura.largura|muitoEstreita', ia); assert.equal(ligadoLeitura('valor.larguraLeitura', ia), 'muitoEstreita');
  ia = acaoLeitura('leitura.cor|sepia', ia); assert.equal(ligadoLeitura('valor.corLeitura', ia), 'sepia');
  ia = acaoLeitura('leitura.cor|', ia); assert.equal(ia.cor, '');
  ia = acaoLeitura('leitura.foco|3', ia); assert.equal(ligadoLeitura('valor.focoLeitura', ia), '3');
  ia = acaoLeitura('leitura.foco|7', ia); assert.equal(ia.foco, 3, 'só 0, 1, 3 ou 5 linhas');
  ia = acaoLeitura('leitura.espaco', ia); assert.equal(ligadoLeitura('leitura.espaco', ia), true);
  ia = acaoLeitura('leitura.silabas', ia); assert.equal(ligadoLeitura('leitura.silabas', ia), true);
  assert.equal(acaoLeitura('leitura.fechar', ia), null);
  assert.equal(acaoLeitura('exibir.leituraAvancada', ia), null, 'o botão também fecha');
  assert.equal(ligadoLeitura('leitura.espaco', null), false);
  assert.deepEqual(Object.keys(LARGURAS), ['muitoEstreita', 'estreita', 'moderada', 'larga']);
  assert.deepEqual(FOCOS.map(([n]) => n), [0, 1, 3, 5]);
  assert.ok(CORES_LEITURA.some(([k]) => k === 'inverter'));
});

test('v0.6.170: as cópias de recuperação ficam 4 dias, no máximo 30, a mais nova primeiro', () => {
  const agora = Date.parse('2026-12-09T12:00:00Z'), dia = 864e5;
  const c = (id, dias) => ({ id, em: new Date(agora - dias * dia).toISOString() });
  const { ficar, apagar } = podar([c('a', 1), c('b', 5), c('c', 0.1), c('d', 3.9), { id: 'e', em: 'quebrado' }], agora);
  assert.deepEqual(ficar.map((x) => x.id), ['c', 'a', 'd']);
  assert.deepEqual(apagar.map((x) => x.id).sort(), ['b', 'e']);
  const muitas = Array.from({ length: MAX_COPIAS + 5 }, (_, i) => c('x' + i, i / 100));
  assert.equal(podar(muitas, agora).ficar.length, MAX_COPIAS);
  assert.equal(PRAZO_DIAS, 4);
  assert.equal(prazoDe(c('a', 0.5).em, agora), 'sai em 4 dias');
  assert.equal(prazoDe(c('a', 3.5).em, agora), 'sai hoje');
  assert.match(nomeRecuperado('Relatório', '2026-12-09T14:30:00'), /^Relatório \(recuperado 09-12 14h30\)$/);
  assert.equal(corpoTemConteudo({ blocos: [{ tipo: 'p', itens: [] }, { tipo: 'p', itens: [{ tipo: 'texto', texto: '  ' }] }] }), false, 'documento novo, vazio: sem cópia');
  assert.equal(corpoTemConteudo({ blocos: [{ tipo: 'p', itens: [{ tipo: 'texto', texto: 'Oi' }] }] }), true);
  assert.equal(corpoTemConteudo({ blocos: [{ tipo: 'ilha', nome: 'w:tbl', bruto: '<w:tbl/>' }] }), true, 'uma tabela conta');
  assert.equal(corpoTemConteudo({ blocos: [{ tipo: 'p', itens: [] }, { tipo: 'ilha', nome: 'w:sectPr', bruto: '<w:sectPr/>' }] }), false, 'só a configuração da página não conta');
  assert.equal(corpoTemConteudo({ blocos: [{ tipo: 'p', itens: [{ tipo: 'ilha', nome: 'w:r', bruto: '<w:r><w:drawing/></w:r>', texto: '' }] }] }), true, 'uma figura conta');
});

test('v0.6.170: Organizar Tudo põe as janelas uma embaixo da outra, cada uma com a largura da tela', () => {
  const rs = retangulos(3, { availLeft: 0, availTop: 0, availWidth: 1366, availHeight: 900 });
  assert.deepEqual(rs, [{ x: 0, y: 0, w: 1366, h: 300 }, { x: 0, y: 300, w: 1366, h: 300 }, { x: 0, y: 600, w: 1366, h: 300 }]);
});

test('v0.6.170: título ":2" só com o mesmo documento em duas janelas; a lista do Alternar Janelas numera', () => {
  const lista = [{ id: 'a', num: 1, arq: 'd1', nome: 'Relatório', aqui: true }, { id: 'b', num: 2, arq: 'd1', nome: 'Relatório' }, { id: 'c', num: 1, arq: 'd2', nome: 'Ata' }];
  assert.equal(tituloJanela('Relatório', 'd1', lista), 'Relatório:1');
  assert.equal(tituloJanela('Ata', 'd2', lista), 'Ata');
  assert.deepEqual(rotulosJanelas(lista).map((j) => j.nome), ['1 Relatório:1', '2 Relatório:2', '3 Ata']);
  assert.equal(rotulosJanelas([{ id: 'z', num: 1, arq: '', nome: '' }])[0].nome, '1 Vértice Docs (lista de arquivos)');
});

test('v0.6.170: os comandos estão no catálogo e nas abas Exibir, Leitura Avançada e Arquivo', () => {
  for (const id of ['exibir.novaJanela', 'exibir.organizarTudo', 'exibir.alternarJanelas', 'exibir.leituraAvancada', 'leitura.largura', 'leitura.cor', 'leitura.foco', 'leitura.espaco', 'leitura.silabas', 'leitura.fechar', 'arquivo.recuperarNaoSalvos']) {
    assert.ok(PorId[id], id); assert.equal(PorId[id].chega, 'v0.6.170', id);
  }
  const menus = ler('ui/faixaMenus.js'), faixa = ler('ui/faixa.jsx');
  for (const m of ['alternarJanelasDoc', 'larguraColunaIA', 'corPaginaIA', 'focoLinhaIA', 'gerenciarDoc']) assert.ok(menus.includes('  ' + m + ': {'), m);
  assert.match(menus, /alternarJanelasDoc: \{[^\n]*\n\s*itens: \(\) => rotulosJanelas\(\)/, 'a lista das janelas muda');
  const janela = /\{ nome: 'Janela', itens: (\[\['g', 'exibir\.novaJanela'.*?\]) \}, \.\.\.GRUPOS_EXIBIR/.exec(faixa)[1], imersivo = /\{ nome: 'Imersivo', itens: (\[.*?\]) \}/.exec(faixa)[1];
  for (const id of ['exibir.novaJanela', 'exibir.organizarTudo', 'alternarJanelasDoc']) assert.ok(janela.includes(id), id);
  assert.ok(imersivo.includes('exibir.leituraAvancada'));
  assert.ok(faixa.includes("...(FAIXAS[mod] || []).flatMap((x, i) => (i === 0 && mod === 'docx' && ctx.leituraDoc ? [x, ABA_LEITURA_DOC] : [x]))"), 'a aba aparece logo depois do Arquivo, como no Word (v0.6.178, Grok 170.4; troca aprovada pelo Elias em 11/12)');
  assert.ok(faixa.includes("if (emLeitura) setAba('leituraAvancada')"), 'e abre sozinha');
  assert.deepEqual(ABA_LEITURA_DOC.grupos.map((g) => g.nome), ['Leitura Avançada', 'Ler em Voz Alta', 'Fechar']);
  assert.ok(JSON.stringify(ABA_ARQUIVO_DOC).includes('gerenciarDoc'));
});
