/* Vértice Docs (v0.6.281): janela Atalhos do teclado. As teclas dos comandos vêm da mesma lista dos balões (nucleo/dicas.js). */
import { useMemo, useState } from 'react';
import { Janela } from './comum.jsx';
import { ATALHOS } from '../nucleo/dicas.js';
import { PorId } from '../nucleo/comandos.js';
import './atalhos.css';

const GERAL = [['F6', 'Ir para a próxima parte da tela (faixa, conteúdo, abas, rodapé)'], ['Shift+F6', 'Voltar para a parte anterior'], ['Alt+Q', 'O que você quer fazer? (achar qualquer comando)'], ['Setas', 'Andar entre os botões da faixa e dentro das listas'], ['Enter ou Espaço', 'Usar o botão em que o teclado está'], ['Esc', 'Fechar a janela ou a lista; na faixa, voltar ao conteúdo'], ['Tab', 'Próximo campo ou botão da janela'], ['Ctrl+F1', 'Mostrar ou recolher a faixa']];
const PROPRIOS = {
  planilha: [['Setas', 'Andar de célula em célula'], ['Ctrl+Setas', 'Ir até o fim dos dados'], ['Shift+Setas', 'Escolher várias células'], ['Enter', 'Confirmar e descer'], ['F2', 'Escrever na célula'], ['Ctrl+Home', 'Ir para o começo da aba'], ['Shift+Home', 'Escolher até o começo da linha'], ['Ctrl+Shift+End', 'Escolher até o fim dos dados'], ['Ctrl+Shift+Home', 'Escolher até o começo da aba'], ['Alt+Page Down', 'Uma tela para a direita'], ['F8', 'Estender a seleção com as setas ou o clique'], ['Ctrl+.', 'Ir ao canto seguinte da seleção'], ['Ctrl+Backspace', 'Mostrar a célula ativa'], ['Ctrl+[', 'Ir às células que a fórmula usa'], ['Ctrl+]', 'Ir às fórmulas que usam a célula'], ['Alt+F1', 'Inserir um gráfico com os dados escolhidos'], ['Setas com objeto escolhido', 'Mover o gráfico, a imagem ou a forma (Ctrl: devagar)'], ['Tab com objeto escolhido', 'Próximo objeto'], ['Ctrl+Page Down', 'Próxima aba']],
  docx: [['Ctrl+Home', 'Ir para o começo do documento'], ['Ctrl+End', 'Ir para o fim do documento'], ['Tab na tabela', 'Próxima célula']],
  postits: [['Seta', 'Escolher o primeiro item (Quadro)'], ['Alt+Seta', 'Ir ao item vizinho (Quadro)'], ['Seta com item escolhido', 'Mover o item (Shift anda mais)'], ['Enter', 'Escrever no item'], ['Seta no Kanban', 'Andar entre os post-its'], ['Alt+Seta no Kanban', 'Mudar o post-it de coluna ou de lugar'], ['Espaço no Kanban', 'Abrir os detalhes do post-it']],
};
const NOME = { planilha: 'Planilha', docx: 'Documento', postits: 'Quadro e Kanban' };
const limpo = (t) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

export function JanelaAtalhos({ mod, aoFechar }) {
  const [q, setQ] = useState('');
  const partes = useMemo(() => {
    const ordem = mod && NOME[mod] ? [mod, ...Object.keys(NOME).filter((m) => m !== mod)] : Object.keys(NOME);
    return [['Em qualquer tela', GERAL], ...ordem.map((m) => [NOME[m], [...PROPRIOS[m], ...Object.entries(ATALHOS[m] || {}).filter(([id, t]) => t && PorId[id]).map(([id, t]) => [t, PorId[id].nome])]])];
  }, [mod]);
  const f = limpo(q.trim()), vistas = partes.map(([n, l]) => [n, f ? l.filter(([t, d]) => limpo(t + ' ' + d).includes(f)) : l]).filter(([, l]) => l.length);
  return (
    <Janela titulo="Atalhos do teclado" icone="teclado" classe="atl-jan" aoFechar={aoFechar} rodape={<><span style={{ flex: 1 }} /><button type="button" className="btn sm primary" onClick={aoFechar}>Fechar</button></>}>
      <div className="janela-c atl-c" data-atalhos>
        <input type="search" className="atl-busca" value={q} data-foco placeholder="Procurar: negrito, F6, aba…" aria-label="Procurar um atalho" onChange={(ev) => setQ(ev.target.value)} />
        <div className="atl-lista" tabIndex={0} role="group" aria-label="Lista de atalhos">
          {vistas.map(([n, l]) => <section key={n}><h3>{n}</h3><dl>{l.map(([t, d], i) => <div key={i}><dt><kbd>{t}</kbd></dt><dd>{d}</dd></div>)}</dl></section>)}
          {!vistas.length && <p className="atl-nada" role="status">Nenhum atalho com “{q}”.</p>}
        </div>
      </div>
    </Janela>
  );
}
