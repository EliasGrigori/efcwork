/* Cópia de segurança (copia.js): o arquivo feito volta igual, e os arquivos ruins são recusados com a frase certa. */
import { createRequire } from 'node:module'; import { teste, confere } from '../_app.mjs';
const require = createRequire(import.meta.url); const Copia = require('../../src/copia.js');
export default [
  teste('ida e volta do formato 2 mantém visitas, fila e tudo', () => {
    const c = Copia.montar({ versao: '0.7.35', modo: 'demonstracao', banco: 'b', visitas: [{ id: 'v1', col: 'visitas', doc: { a: 1, pontos: [{ i: 1 }] } }],
      fila: [{ t: 1, d: 'x', carga: { id: 'n1', col: 'notas', op: 'set', dados: { t: 'oi' } } }], tudo: { talhoes: [{ id: 'T1', nome: 'TD01' }], visitas: [{ id: 'v1' }] }, em: Date.UTC(2026, 11, 13) });
    const r = Copia.ler(Copia.texto(c)); confere(r.ok, 'não leu a própria cópia');
    confere(JSON.stringify(r.c) === JSON.stringify(c), 'voltou diferente');
    confere(r.c.tudo.visitas.length === 0, 'a visita da caixa ficou repetida em tudo');
    confere(Copia.resumo(r.c).visitas === 1, 'resumo errado');
  }),
  teste('recusa arquivo que não é cópia, formato novo demais e cortado', () => {
    confere(/não é uma cópia/.test(Copia.ler('{"a":1}').erro), 'aceitou arquivo de outro tipo');
    confere(/não deu para ler/.test(Copia.ler('{').erro), 'aceitou texto quebrado');
    confere(/mais nova/.test(Copia.ler(JSON.stringify({ tipo: Copia.TIPO, v: 99, visitas: [], fila: [] })).erro), 'aceitou formato do futuro');
    confere(/incompleta/.test(Copia.ler(JSON.stringify({ tipo: Copia.TIPO, v: 2, visitas: [{}], fila: [] })).erro), 'aceitou cópia cortada');
  }),
  teste('o nome do arquivo usa o relógio do aparelho', () => { confere(/^monitoramento-copia-\d{4}-\d\d-\d\d-\d\dh\d\d\.json$/.test(Copia.nome(Date.now())), 'nome fora do padrão'); }),
];
