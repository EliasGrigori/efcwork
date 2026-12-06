/* Vértice Docs · Documento (v0.6.148, 0.7.6a): as janelas de Referências: Notas de Rodapé e Notas de Fim (formato, começo, converter),
   Sumário Personalizado e Atualizar Sumário. Carregam só quando abrem. */
import { useState } from 'react';
import { Icone, Janela } from '../ui/comum.jsx';
import { formatoDeNumero } from './notasXml.js';

const FORMATOS = [['decimal', '1, 2, 3, …'], ['lowerLetter', 'a, b, c, …'], ['upperLetter', 'A, B, C, …'], ['lowerRoman', 'i, ii, iii, …'], ['upperRoman', 'I, II, III, …'], ['chicago', '*, †, ‡, §, …']];
const LIDERES = [['dot', 'Pontinhos'], ['hyphen', 'Traços'], ['underscore', 'Linha'], ['none', 'Nenhum']];

export function JanelaOpcoesNotas({ dados, aoOk, aoFechar }) {
  const [f, setF] = useState({ ...dados.f }), [e, setE] = useState({ ...dados.e });
  const [conv, setConv] = useState('');
  const bloco = (nome, o, set, chave) => (
    <section className="rg-cartao" data-notas-bloco={chave}><h3>{nome}</h3>
      <label className="campo rg-campo"><span>Formato do número</span>
        <select value={o.fmt} data-campo={chave + 'Fmt'} onChange={(x) => set({ ...o, fmt: x.target.value })}>{FORMATOS.map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
      <label className="campo rg-campo"><span>Começar em</span>
        <input type="number" min={1} max={999} value={o.ini} data-campo={chave + 'Ini'} onChange={(x) => set({ ...o, ini: Math.max(1, Math.min(999, Number(x.target.value) || 1)) })} /></label>
      <p className="dc-dica">Fica assim: {formatoDeNumero(o.fmt, o.ini)}, {formatoDeNumero(o.fmt, o.ini + 1)}, {formatoDeNumero(o.fmt, o.ini + 2)}</p>
    </section>
  );
  const rodape = <><span style={{ flex: 1 }} /><button type="button" className="btn sm" onClick={aoFechar}>Cancelar</button><button type="button" className="btn sm primary" data-janela-ok onClick={() => aoOk({ f, e, converter: conv })}>Aplicar</button></>;
  return (
    <Janela titulo="Notas de Rodapé e Notas de Fim" icone="n:opcoesNotas" aoFechar={aoFechar} classe="rg-jan dc-jan" rodape={rodape}>
      <div className="janela-c" data-janela-opcoes-notas>
        {bloco('Notas de rodapé (no pé da página)', f, setF, 'f')}
        {bloco('Notas de fim (no fim do documento)', e, setE, 'e')}
        <section className="rg-cartao"><h3>Converter</h3>
          <label className="campo rg-campo"><span>Passar todas as notas de um tipo para o outro</span>
            <select value={conv} data-campo="converter" onChange={(x) => setConv(x.target.value)}>
              <option value="">Não converter</option>
              <option value="f" disabled={!dados.nf}>{`Notas de rodapé para notas de fim (${dados.nf})`}</option>
              <option value="e" disabled={!dados.ne}>{`Notas de fim para notas de rodapé (${dados.ne})`}</option>
            </select></label>
        </section>
      </div>
    </Janela>
  );
}

export function JanelaSumario({ dados, aoOk, aoFechar }) {
  const [o, setO] = useState({ titulo: dados.titulo ?? 'Sumário', niveis: dados.niveis || 3, hiperlinks: dados.hiperlinks !== false, numeros: dados.numeros !== false, alinhar: dados.alinhar !== false, lider: dados.lider || 'dot' });
  const marca = (k, nome, off) => <label className="dc-marca"><input type="checkbox" checked={!!o[k]} disabled={!!off} data-campo={k} onChange={(x) => setO({ ...o, [k]: x.target.checked })} /> {nome}</label>;
  const rodape = <><span style={{ flex: 1 }} /><button type="button" className="btn sm" onClick={aoFechar}>Cancelar</button><button type="button" className="btn sm primary" data-janela-ok onClick={() => aoOk({ ...o, existe: !!dados.existe })}>{dados.existe ? 'Substituir o sumário' : 'Inserir'}</button></>;
  return (
    <Janela titulo="Sumário" icone="n:sumarioDoc" aoFechar={aoFechar} classe="rg-jan dc-jan" rodape={rodape}>
      <div className="janela-c" data-janela-sumario>
        <section className="rg-cartao"><h3>Mostrar</h3>
          <label className="campo rg-campo"><span>Título do sumário (vazio: sem título)</span><input value={o.titulo} maxLength={60} data-campo="titulo" onChange={(x) => setO({ ...o, titulo: x.target.value })} /></label>
          <label className="campo rg-campo"><span>Níveis de título</span>
            <select value={o.niveis} data-campo="niveis" onChange={(x) => setO({ ...o, niveis: Number(x.target.value) })}>{[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => <option key={n} value={n}>{n}</option>)}</select></label>
        </section>
        <section className="rg-cartao"><h3>Páginas e links</h3>
          {marca('numeros', 'Mostrar números de página')}
          {marca('alinhar', 'Alinhar os números à direita', !o.numeros)}
          <label className="campo rg-campo"><span>Preenchimento até o número</span>
            <select value={o.lider} disabled={!o.numeros || !o.alinhar} data-campo="lider" onChange={(x) => setO({ ...o, lider: x.target.value })}>{LIDERES.map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
          {marca('hiperlinks', 'Usar links em vez de números de página (Ctrl+clique no computador, toque no celular)')}
        </section>
        <p className="dc-dica">Os níveis vêm dos estilos Título 1, 2, 3… Depois de mudar os títulos, use Atualizar Tabela.</p>
      </div>
    </Janela>
  );
}

export function JanelaAtualizarSumario({ aoOk, aoFechar }) {
  const [modo, setModo] = useState('numeros');
  const rodape = <><span style={{ flex: 1 }} /><button type="button" className="btn sm" onClick={aoFechar}>Cancelar</button><button type="button" className="btn sm primary" data-janela-ok onClick={() => aoOk(modo)}>OK</button></>;
  return (
    <Janela titulo="Atualizar Sumário" icone="n:atualizarSumario" aoFechar={aoFechar} classe="rg-jan dc-jan" rodape={rodape}>
      <div className="janela-c" data-janela-atualizar-sumario>
        <p className="dc-dica">O que atualizar:</p>
        <label className="dc-marca"><input type="radio" name="atsum" checked={modo === 'numeros'} data-campo="numeros" onChange={() => setModo('numeros')} /> Somente os números de página</label>
        <label className="dc-marca"><input type="radio" name="atsum" checked={modo === 'tudo'} data-campo="tudo" onChange={() => setModo('tudo')} /> Tabela inteira (títulos novos, mudados e apagados)</label>
      </div>
    </Janela>
  );
}

/* ---------- v0.6.150 (0.7.6b): Legenda, Índice de Ilustrações, Indicador e Referência Cruzada ---------- */
const parar = { onKeyDown: (e) => { if (e.key !== 'Escape' && e.key !== 'Enter') e.stopPropagation(); }, onKeyUp: (e) => e.stopPropagation() };
const okCancela = (ok, rotulo, aoFechar, off) => <><span style={{ flex: 1 }} /><button type="button" className="btn sm" onClick={aoFechar}>Cancelar</button><button type="button" className="btn sm primary" data-janela-ok disabled={!!off} onClick={ok}>{rotulo || 'OK'}</button></>;

export function JanelaLegenda({ dados, aoOk, aoFechar }) {
  const [rot, setRot] = useState(dados.rotulo || 'Figura'), [novo, setNovo] = useState('');
  const [texto, setTexto] = useState(''), [pos, setPos] = useState(dados.posicao || 'abaixo'), [sem, setSem] = useState(false);
  const rotulos = [...new Set([...(dados.rotulos || []), ...(novo.trim() ? [novo.trim()] : [])])];
  const ok = () => aoOk({ rotulo: novo.trim() || rot, texto, posicao: pos, semRotulo: sem });
  return (
    <Janela titulo="Legenda" icone="n:legenda" aoFechar={aoFechar} classe="rg-jan dc-jan" rodape={okCancela(ok, 'Inserir', aoFechar)}>
      <div className="janela-c" data-janela-legenda>
        <section className="rg-cartao"><h3>Legenda</h3>
          <p className="dc-dica" data-legenda-previa>{sem ? '' : (novo.trim() || rot) + ' '}1{texto.trim() ? ' – ' + texto.trim() : ''}</p>
          <label className="campo rg-campo"><span>Texto depois do número (opcional)</span><input value={texto} maxLength={200} data-campo="texto" autoFocus onChange={(e) => setTexto(e.target.value)} {...parar} /></label>
          <label className="campo rg-campo"><span>Rótulo</span><select value={rot} data-campo="rotulo" onChange={(e) => { setRot(e.target.value); setNovo(''); }}>{rotulos.map((r) => <option key={r} value={r}>{r}</option>)}</select></label>
          <label className="campo rg-campo"><span>Novo rótulo (opcional)</span><input value={novo} maxLength={30} data-campo="novo" placeholder="Ex.: Quadro, Gráfico, Mapa" onChange={(e) => setNovo(e.target.value)} {...parar} /></label>
          <label className="campo rg-campo"><span>Posição</span><select value={pos} data-campo="posicao" onChange={(e) => setPos(e.target.value)}><option value="abaixo">Abaixo do item escolhido</option><option value="acima">Acima do item escolhido</option></select></label>
          <label className="dc-marca"><input type="checkbox" checked={sem} data-campo="semRotulo" onChange={(e) => setSem(e.target.checked)} /> Excluir o rótulo da legenda (só o número)</label>
        </section>
        <p className="dc-dica">O número é automático (Figura 1, 2, 3…). Depois de mudar a ordem, use Atualizar Campos (F9).</p>
      </div>
    </Janela>
  );
}

export function JanelaIndiceIlustracoes({ dados, aoOk, aoFechar }) {
  const [o, setO] = useState({ rotulo: dados.rotulo || 'Figura', lider: dados.lider || 'dot', numeros: dados.numeros !== false, links: dados.links !== false });
  return (
    <Janela titulo="Índice de Ilustrações" icone="n:indiceIlustracoes" aoFechar={aoFechar} classe="rg-jan dc-jan" rodape={okCancela(() => aoOk(o), 'Inserir', aoFechar)}>
      <div className="janela-c" data-janela-indice>
        <section className="rg-cartao"><h3>Mostrar</h3>
          <label className="campo rg-campo"><span>Rótulo da legenda</span><select value={o.rotulo} data-campo="rotulo" onChange={(e) => setO({ ...o, rotulo: e.target.value })}>{(dados.rotulos || []).map((r) => <option key={r} value={r}>{r}</option>)}</select></label>
          <label className="dc-marca"><input type="checkbox" checked={o.numeros} data-campo="numeros" onChange={(e) => setO({ ...o, numeros: e.target.checked })} /> Mostrar números de página</label>
          <label className="campo rg-campo"><span>Preenchimento até o número</span><select value={o.lider} disabled={!o.numeros} data-campo="lider" onChange={(e) => setO({ ...o, lider: e.target.value })}>{LIDERES.map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
          <label className="dc-marca"><input type="checkbox" checked={o.links} data-campo="links" onChange={(e) => setO({ ...o, links: e.target.checked })} /> Usar links (Ctrl+clique no computador, toque no celular)</label>
        </section>
      </div>
    </Janela>
  );
}

export function JanelaIndicador({ dados, aoAdicionar, aoIr, aoExcluir, aoFechar }) {
  const [nome, setNome] = useState(dados.sugestao || ''), [lista, setLista] = useState(dados.lista || []), [ordem, setOrdem] = useState('nome');
  const ok = /^[A-Za-zÀ-ÿ][A-Za-zÀ-ÿ0-9_]{0,39}$/.test(nome.trim());
  const vistos = [...lista].sort((a, b) => (ordem === 'nome' ? a.nome.localeCompare(b.nome, 'pt-BR') : 0));
  return (
    <Janela titulo="Indicador" icone="n:indicador" aoFechar={aoFechar} classe="rg-jan dc-jan" rodape={okCancela(() => aoAdicionar(nome.trim()), 'Adicionar', aoFechar, !ok)}>
      <div className="janela-c" data-janela-indicador>
        <label className="campo rg-campo"><span>Nome do indicador (começa com letra, sem espaço)</span><input value={nome} maxLength={40} data-campo="nome" autoFocus onChange={(e) => setNome(e.target.value.replace(/\s/g, '_'))} {...parar} /></label>
        <section className="rg-cartao"><h3>No documento <small>({lista.length})</small></h3>
          {lista.length > 1 && <label className="campo rg-campo"><span>Classificar por</span><select value={ordem} data-campo="ordem" onChange={(e) => setOrdem(e.target.value)}><option value="nome">Nome</option><option value="local">Local</option></select></label>}
          {!lista.length ? <p className="dc-dica">Ainda não há indicadores neste documento.</p> : (
            <ul className="dc-ind-lista" data-indicadores>{vistos.map((x) => (
              <li key={x.nome} data-indicador={x.nome}><span><b>{x.nome}</b><small>{x.texto ? ' · ' + x.texto.slice(0, 40) : ''} · página {x.pagina}</small></span>
                <button type="button" className="btn sm" data-indicador-ir={x.nome} onClick={() => aoIr(x.nome)}>Ir para</button>
                <button type="button" className="btn sm ic" aria-label={`Excluir o indicador ${x.nome}`} title="Excluir" data-indicador-excluir={x.nome} onClick={() => { aoExcluir(x.nome); setLista(lista.filter((y) => y.nome !== x.nome)); }}><Icone n="lixeira" /></button></li>))}</ul>)}
        </section>
      </div>
    </Janela>
  );
}

const COMO = { titulos: [['texto', 'Texto do título'], ['pagina', 'Número da página']], indicadores: [['texto', 'Texto do indicador'], ['pagina', 'Número da página']], legendas: [['texto', 'Somente rótulo e número'], ['pagina', 'Número da página']] };
export function JanelaReferenciaCruzada({ dados, aoOk, aoFechar }) {
  const tipos = [['titulos', 'Título'], ['indicadores', 'Indicador'], ...(dados.rotulos || []).map((r) => ['l:' + r, r])];
  const [tipo, setTipo] = useState('titulos'), [como, setComo] = useState('texto'), [alvo, setAlvo] = useState(''), [link, setLink] = useState(true);
  const grupo = tipo.startsWith('l:') ? 'legendas' : tipo;
  const itens = grupo === 'legendas' ? (dados.legendas || []).filter((l) => l.rotulo.toLowerCase() === tipo.slice(2).toLowerCase()) : (dados[grupo] || []);
  return (
    <Janela titulo="Referência Cruzada" icone="n:referenciaCruzada" aoFechar={aoFechar} classe="rg-jan dc-jan" rodape={okCancela(() => aoOk({ alvo, como, link }), 'Inserir', aoFechar, !alvo)}>
      <div className="janela-c" data-janela-referencia>
        <label className="campo rg-campo"><span>Tipo de referência</span><select value={tipo} data-campo="tipo" onChange={(e) => { setTipo(e.target.value); setAlvo(''); setComo('texto'); }}>{tipos.map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
        <label className="campo rg-campo"><span>Inserir referência a</span><select value={como} data-campo="como" onChange={(e) => setComo(e.target.value)}>{COMO[grupo].map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
        <label className="dc-marca"><input type="checkbox" checked={link} data-campo="link" onChange={(e) => setLink(e.target.checked)} /> Inserir como link</label>
        <section className="rg-cartao"><h3>Para qual item</h3>
          {!itens.length ? <p className="dc-dica">Não há {grupo === 'titulos' ? 'títulos (use os estilos Título 1, 2 e 3)' : grupo === 'indicadores' ? 'indicadores (Inserir › Indicador)' : 'legendas deste rótulo (Referências › Inserir Legenda)'} neste documento.</p> : (
            <ul className="dc-ind-lista" data-referencia-itens>{itens.map((x) => (
              <li key={x.chave}><label className="dc-marca"><input type="radio" name="refalvo" checked={alvo === x.chave} data-ref-alvo={x.chave} onChange={() => setAlvo(x.chave)} /> <span style={{ paddingLeft: x.nivel ? (x.nivel - 1) * 14 : 0 }}>{x.texto}</span></label></li>))}</ul>)}
        </section>
      </div>
    </Janela>
  );
}
