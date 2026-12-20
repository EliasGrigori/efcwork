/* Vértice Docs v0.6.202 (etapa 0.8.11, R52): a galeria de Estilos na faixa, como no Word 365: cada estilo desenhado com o jeito
   dele ("AaBbCcDd" e o nome embaixo), o estilo de agora marcado, as setas para rolar e o botão Mais, que abre a galeria inteira
   com Criar um Estilo, Limpar Formatação e Aplicar Estilos. Os desenhos seguem o tema padrão do Office.
   Os itens vêm do menu da faixa (MENUS_FAIXA[chave]); a lista que abre é a ListaFaixa da faixa (vem por props). */
import { useRef, useState } from 'react';
import { Icone } from './comum.jsx';
import { MENUS_FAIXA } from './faixaMenus.js';
import { PorId } from '../nucleo/comandos.js';
import { conjuntoPorNome, amostraTitulo } from '../documento/conjuntosEstilo.js';

const AZUL = '#2f5496', AZUL2 = '#4472c4', CINZA = '#595959';
export const AMOSTRA_ESTILO = {
  'Normal': {}, 'Sem Espaçamento': {}, 'Título 1': { color: AZUL, fontSize: 15 }, 'Título 2': { color: AZUL, fontSize: 13 }, 'Título 3': { color: '#1f3763', fontSize: 12 },
  'Título': { fontSize: 19, letterSpacing: '-.5px' }, 'Subtítulo': { color: CINZA, letterSpacing: '.5px' }, 'Ênfase Sutil': { color: '#404040', fontStyle: 'italic' },
  'Ênfase': { fontStyle: 'italic' }, 'Ênfase Intensa': { color: AZUL2, fontStyle: 'italic' }, 'Forte': { fontWeight: 700 }, 'Citação': { color: '#404040', fontStyle: 'italic' },
  'Citação Intensa': { color: AZUL2, fontStyle: 'italic', borderBottom: '1px solid ' + AZUL2 }, 'Referência Sutil': { color: '#5a5a5a', fontVariant: 'small-caps' },
  'Referência Intensa': { color: AZUL2, fontVariant: 'small-caps', fontWeight: 700 }, 'Título do Livro': { fontStyle: 'italic', fontWeight: 700 }, 'Parágrafo da Lista': { paddingLeft: 8 },
};
const TEXTO = (nome) => (nome === 'Título' ? 'AaBbC' : nome.startsWith('Título ') ? 'AaBbCcD' : 'AaBbCcDd');
const VISIVEIS = 4;
/* v0.6.206 (0.8.12c): a galeria de Conjuntos de Estilos da aba Design: cada conjunto numa folhinha com o Título 1 e o Título 2 do jeito dele */
function Miniatura({ nome }) {
  const c = conjuntoPorNome(nome) || {};
  return (
    <span className="rb-gal-pag" aria-hidden="true">
      <span className="rb-gal-t" style={amostraTitulo(c.h1)}>Título 1</span><i /><i /><i className="c" />
      <span className="rb-gal-t" style={amostraTitulo(c.h2)}>Título 2</span><i /><i className="c" />
    </span>
  );
}

export function GaleriaFaixa({ chave, cx, Lista }) {
  const m = MENUS_FAIXA[chave];
  const ref = useRef(null);
  const [ini, setIni] = useState(0);
  const [aberto, setAberto] = useState(false);
  const fora = chave === 'estilosDoc' && cx.valorDe ? cx.valorDe('valor.foraDaGaleria') || [] : []; /* v0.6.212: os que o painel Estilos tirou da galeria */
  const nomeIng = (id) => { const [c, k] = String(id).split('|'); return c === 'formatar.estilo' ? ({ normal: 'normal', t1: 'heading 1', t2: 'heading 2', t3: 'heading 3' }[k] || k) : String(k || '').toLowerCase(); };
  const todos = m.itens.filter((x) => x && x !== '-' && !x.cab && String(x.id).includes('|') && !(fora.length && fora.includes(nomeIng(x.id)))).concat(m.extra ? m.extra() : []); /* v0.6.206: os conjuntos salvos neste aparelho */
  const conj = chave === 'conjuntoEstilosDoc';
  const fim = m.itens.slice(m.itens.lastIndexOf('-') + 1).filter((x) => x && x !== '-');
  const atual = m.valor && cx.valorDe ? cx.valorDe(m.valor) : undefined;
  const marcado = (x) => atual != null && (x.v === atual || x.id.split('|')[1] === atual);
  const bloq = cx.bloqueado(m.comando || 'formatar.estilo');
  const tile = (x, grande) => (
    <button key={x.id} type="button" className={'rb-gal-it' + (marcado(x) ? ' on' : '') + (grande ? ' grande' : '') + (conj ? ' conj' : '')} data-cmd={x.id} data-gal-estilo={conj ? undefined : x.nome} data-gal-conjunto={conj ? x.nome : undefined} disabled={!!bloq} title={x.nome}
      aria-label={conj ? x.nome : undefined} aria-pressed={marcado(x)} onClick={() => { setAberto(false); cx.executar(x.id); }}>
      {conj ? <><Miniatura nome={x.nome} />{grande && <span className="rb-gal-n">{x.nome}</span>}</> : <><span className="rb-gal-am" style={AMOSTRA_ESTILO[x.nome] || {}}>{TEXTO(x.nome)}</span><span className="rb-gal-n">{x.nome}</span></>}
    </button>
  );
  const vis = todos.slice(ini, ini + VISIVEIS);
  const passo = () => (ref.current ? [...ref.current.querySelectorAll('.rb-gal-l .rb-gal-it')].filter((b) => b.offsetParent).length : 0) || VISIVEIS; /* com a faixa apertada aparecem menos */
  return (
    <div className="rb-gal" ref={ref} role="group" aria-label={m.nome} data-galeria={chave}>
      {/* faixa bem apertada: a galeria vira o botão Estilos (o Word faz igual) */}
      <button type="button" className={'rbb rb-abre rb-gal-botao' + (aberto ? ' aberto' : '')} data-gal-botao data-dica={m.dica} aria-haspopup="menu" aria-expanded={aberto} onClick={() => setAberto((a) => !a)}>
        <span className="q"><Icone n={m.ic} /></span><span className="rot"><span className="rb-nw">{m.nome}<Icone n="chevronBaixo" className="rb-seta" /></span></span>
      </button>
      <div className="rb-gal-l">{vis.map((x) => tile(x))}</div>
      <div className="rb-gal-setas">
        <button type="button" aria-label={conj ? 'Conjuntos anteriores' : 'Linha anterior de estilos'} title="Linha anterior" data-gal-sobe disabled={ini === 0} onClick={() => { const n = passo(); setIni((i) => Math.max(0, i - n)); }}><Icone n="chevronCima" /></button>
        <button type="button" aria-label={conj ? 'Próximos conjuntos' : 'Próxima linha de estilos'} title="Próxima linha" data-gal-desce disabled={ini + 2 >= todos.length} onClick={() => { const n = passo(); setIni((i) => (i + n < todos.length ? i + n : i)); }}><Icone n="chevronBaixo" /></button>
        <button type="button" aria-label={conj ? 'Mais conjuntos de estilos' : 'Mais estilos'} title="Mais" data-gal-mais aria-expanded={aberto} onClick={() => setAberto((a) => !a)}><Icone n="n:galMais" /></button>
      </div>
      {aberto && (
        <Lista ancora={ref} fechar={() => setAberto(false)} rotulo={m.nome} larga={Math.min(560, innerWidth - 16)}>
          {conj && <div className="rb-lista-cab">Interno</div>}
          <div className="rb-gal-tudo" data-gal-tudo>{todos.filter((x) => !x.pessoal).map((x) => tile(x, true))}</div>
          {todos.some((x) => x.pessoal) && <><div className="rb-lista-cab">Personalizado</div><div className="rb-gal-tudo" data-gal-pessoais>{todos.filter((x) => x.pessoal).map((x) => tile(x, true))}</div></>}
          <span className="rb-lista-sep" />
          {fim.map((x) => { const id = typeof x === 'string' ? x : x.id, cmd = PorId[id.split('|')[0]]; if (!cmd) return null; return (
            <button key={id} type="button" className="rb-lista-it" data-cmd={id} disabled={!!cx.bloqueado(id.split('|')[0])} onClick={() => { setAberto(false); cx.executar(id); }}>
              <Icone n={cmd.ic} /><span>{typeof x === 'string' ? cmd.nome : x.nome}</span>
            </button>); })}
        </Lista>
      )}
    </div>
  );
}
