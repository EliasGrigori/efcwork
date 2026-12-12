/* Vértice Docs v0.6.102 (item 9 do pacote de 01/12): barra que aparece em cima do que está selecionado.
   Tirado do Quadro.jsx sem mudar o código (o Quadro passava do limite de 800 linhas). q: o que o Quadro passa a cada desenho. */
import { BarraSelecao } from './partes.jsx';
import * as Q from './modelo.js';
import { fazerIrmao, setaDoPai } from './mapaMental.js';
import { limites } from './geometria.js';
import { tituloDe } from './postit.js';
import { COM_COR, COM_TEXTO, LIGAVEL, NOME_TIPO } from './comumQuadro.js';

export function barraDaSelecao(q) {
  const { aplicarQ, area, arrasto, c, comecarEdicao, cv, cx, duplicar, editando, excluir, faixaCores, modo, mostrarItem, mudarSeta, pedirComentario, proximo, selValida, setEditando, setJanela, setModo, setSel, somenteLeitura, trata, view, vista } = q;
  /* ---------- barra da seleção ---------- */
  let barra = null;
  if (vista === 'quadro' && !arrasto && !editando && !modo && (selValida.itens.length || selValida.seta)) {
    const z = view.z;
    let caixa = null, botoes = [], rotuloExcluir = '';
    if (selValida.seta) {
      const s = c.setas[selValida.seta];
      const a = c.itens[s.de.id], b = c.itens[s.para.id];
      caixa = limites([a, b]);
      rotuloExcluir = 'Excluir a seta';
      botoes = [
        { id: 'rotulo', ic: 'texto', titulo: 'Escrever na seta (ex.: Sim, Não)', fazer: () => setEditando({ seta: s.id, valor: s.rotulo || '' }) },
        { id: 'estilo', ic: { cotovelo: 'setaReta', reta: 'setaCurva', curva: 'setaCotovelo' }[s.estilo || 'cotovelo'], titulo: { cotovelo: 'Seta reta', reta: 'Seta curva', curva: 'Seta em cotovelo' }[s.estilo || 'cotovelo'], fazer: () => mudarSeta({ estilo: { cotovelo: 'reta', reta: 'curva', curva: 'cotovelo' }[s.estilo || 'cotovelo'] }, 'Estilo da seta') }, ...(s.rotulo ? [{ id: 'rotuloModo', ic: 'textoLinha', on: s.rotuloModo === 'linha', titulo: s.rotuloModo === 'linha' ? 'Texto numa etiqueta no meio' : 'Texto acompanhando a linha', fazer: () => mudarSeta({ rotuloModo: s.rotuloModo === 'linha' ? 'etiqueta' : 'linha' }, 'Texto da seta') }] : []), /* v0.6.52 */
        { id: 'inverter', ic: 'inverter', titulo: 'Inverter o sentido', fazer: () => mudarSeta({ de: s.para, para: s.de }, 'Inverter seta') },
        { id: 'pontas', ic: 'pontas', titulo: { fim: 'Ponta nos dois lados', ambas: 'Sem ponta (só linha)', nenhuma: 'Ponta só no fim' }[s.pontas || 'fim'], fazer: () => mudarSeta({ pontas: { fim: 'ambas', ambas: 'nenhuma', nenhuma: 'fim' }[s.pontas || 'fim'] }, 'Pontas da seta') },
      ];
    } else {
      const its = selValida.itens.map((id) => cv.itens[id]).filter(Boolean);
      caixa = limites(its);
      const temCor = its.some(COM_COR);
      rotuloExcluir = its.length === 1 ? 'Excluir ' + NOME_TIPO(its[0]).toLowerCase() : `Excluir ${its.length} itens`;
      if (temCor) botoes.push({ id: 'cor', cor: Q.COR[(its.find((it) => it.cor) || {}).cor] || '#fff', titulo: 'Cor', fazer: () => setJanela('cores') });
      if (its.length === 1) {
        const it = its[0];
        if (COM_TEXTO(it)) botoes.push({ id: 'editar', ic: 'renomear', titulo: 'Escrever (Enter)', fazer: () => comecarEdicao(it) }); if (it.tipo === 'postit' && !somenteLeitura) botoes.push({ id: 'titulo', ic: 'titulo', titulo: tituloDe(it) ? 'Mudar o título' : 'Título', on: !!tituloDe(it), fazer: () => setJanela('titulo') });
        if (it.tipo === 'assinatura') botoes.push({ id: 'editar', ic: 'assinatura', titulo: 'Nome e rubrica (Enter)', fazer: () => comecarEdicao(it) });
        if (it.tipo === 'grafico' && !somenteLeitura) botoes.push({ id: 'editar', ic: 'grafico', titulo: 'Editar gráfico (Enter)', fazer: () => comecarEdicao(it) }); /* v0.6.186 */
        if (LIGAVEL(it)) {
          botoes.push({ id: 'proximo', ic: 'conector', titulo: 'Próximo passo já ligado (Tab; Shift+Tab embaixo)', fazer: () => proximo(it.id) }); if (setaDoPai(c, it.id)) botoes.push({ id: 'irmao', ic: 'irmao', titulo: 'Cartão irmão (Shift+Enter)', fazer: () => fazerIrmao({ c, id: it.id, aplicarQ, setSel, setEditando, mostrarItem, avisar: cx.avisar }) }); /* v0.6.71 (Q1) */
          botoes.push({ id: 'ligar', ic: 'seta', titulo: 'Ligar com seta: toque depois no destino', fazer: () => setModo({ tipo: 'seta', de: it.id }) });
        }
        botoes.push({ id: 'comentar', ic: 'comentario', titulo: it.nota ? 'Ver ou mudar o comentário' : 'Comentário', on: !!it.nota, fazer: pedirComentario });
      } else {
        botoes.push({ id: 'frente', ic: 'frente', titulo: 'Trazer para a frente', fazer: () => trata('organizar.frente') });
      }
      botoes.push({ id: 'duplicar', ic: 'dupl', titulo: 'Duplicar (Ctrl+D)', fazer: duplicar });
      if (cx.cel || !cx.painelAberto) botoes.push({ id: 'detalhes', ic: 'painel', titulo: 'Detalhes no painel', fazer: cx.abrirPainel });
    }
    if (caixa && !somenteLeitura) {
      const ancoraBarra = { x: view.x + (caixa.x + caixa.w / 2) * z, topo: view.y + caixa.y * z, base: view.y + (caixa.y + caixa.h) * z };
      barra = <BarraSelecao ancora={ancoraBarra} area={area} botoes={botoes} onExcluir={excluir} rotuloExcluir={rotuloExcluir} fixa={cx.cel} folga={cx.cel && faixaCores ? 74 : 64} />;
    }
  }

  return barra;
}
