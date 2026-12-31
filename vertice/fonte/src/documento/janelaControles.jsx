/* Vértice Docs · Documento (v0.6.140, 0.7.4a): o painel de preencher um Controle de Conteúdo (abre no clique, perto do controle)
   e a janela Propriedades do Controle de Conteúdo, com os campos do Word em português. */
import { useEffect, useRef, useState } from 'react';
import { Janela } from '../ui/comum.jsx';
import { TIPOS_CC, NOME_CURTO, FORMATOS_DATA, formatarData } from './controlesDoc.js';
import { lerImagemDoc } from './imagemDoc.js';

const hoje = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };

/** o painel pequeno de preencher. dados: o que lerControle devolve + { pos, texto, rect, itensSecao, blocos } */
export function PainelControle({ dados, aoOk, aoFechar }) {
  const d = dados, ref = useRef(null);
  const [texto, setTexto] = useState(d.texto || '');
  const [data, setData] = useState(d.data ? d.data.slice(0, 10) : hoje());
  const [itens, setItens] = useState(d.itensSecao && d.itensSecao.length ? d.itensSecao : ['']);
  const [erro, setErro] = useState('');
  useEffect(() => {
    const el = ref.current; if (!el) return;
    const f = el.querySelector('input,textarea,button[data-item]'); if (f) f.focus();
    const fora = (e) => { if (!el.contains(e.target)) aoFechar(); };
    const esc = (e) => { if (e.key === 'Escape') { e.stopPropagation(); aoFechar(); } };
    const t = setTimeout(() => document.addEventListener('pointerdown', fora, true), 0); el.addEventListener('keydown', esc);
    return () => { clearTimeout(t); document.removeEventListener('pointerdown', fora, true); el.removeEventListener('keydown', esc); };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const ok = (acao, valor) => aoOk({ pos: d.pos, acao, valor });
  const larg = Math.min(320, innerWidth - 16), x = Math.max(8, Math.min(d.rect.x, innerWidth - larg - 8));
  const embaixo = d.rect.y + 8 + 260 < innerHeight;
  const estilo = { left: x, width: larg, ...(embaixo ? { top: d.rect.y + 6 } : { bottom: innerHeight - d.rect.top + 6 }) };
  const titulo = d.titulo || NOME_CURTO[d.tipo];
  let corpo;
  if (d.tipo === 'lista' || d.tipo === 'combinacao') {
    corpo = (<>
      <div className="dc-ccp-lista" role="listbox" aria-label={titulo}>
        {d.itens.map((it, i) => <button key={i} type="button" role="option" data-item={i} className="dc-ccp-item" onClick={() => ok('item', i)}>{it.texto || '(vazio)'}</button>)}
      </div>
      {d.tipo === 'combinacao' && <div className="dc-ccp-linha"><input type="text" value={texto} data-campo="texto" placeholder="Ou escreva outro" onChange={(e) => setTexto(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') ok('texto', texto); }} /><button type="button" className="btn sm primary" data-janela-ok onClick={() => ok('texto', texto)}>OK</button></div>}
    </>);
  } else if (d.tipo === 'data') {
    corpo = (<>
      <div className="dc-ccp-linha"><input type="date" value={data} data-campo="data" onChange={(e) => setData(e.target.value)} /><button type="button" className="btn sm" data-hoje onClick={() => setData(hoje())}>Hoje</button></div>
      <p className="dc-ccp-previa">{formatarData(data, d.formato)}</p>
      <div className="dc-ccp-acoes"><button type="button" className="btn sm" data-limpar onClick={() => ok('data', '')}>Limpar</button><button type="button" className="btn sm primary" data-janela-ok onClick={() => ok('data', data)}>OK</button></div>
    </>);
  } else if (d.tipo === 'imagem') {
    corpo = (<>
      <label className="btn sm primary dc-ccp-arquivo">Escolher imagem<input type="file" accept="image/png,image/jpeg,image/webp,image/gif" data-campo="imagem" onChange={async (e) => { const f = e.target.files && e.target.files[0]; if (!f) return; try { const im = await lerImagemDoc(f); aoOk({ pos: d.pos, acao: 'imagem', valor: im }); } catch (er) { setErro(er.message); } }} /></label>
      {erro && <p className="dc-ccp-erro">{erro}</p>}
    </>);
  } else if (d.tipo === 'repetida') {
    corpo = (<>
      {itens.map((t, i) => (
        <div key={i} className="dc-ccp-linha"><span className="dc-ccp-num">{i + 1}</span>
          <input type="text" value={t} data-campo={'item' + i} onChange={(e) => setItens((l) => l.map((x, j) => (j === i ? e.target.value : x)))} />
          {itens.length > 1 && <button type="button" className="btn sm ic" aria-label={`Tirar o item ${i + 1}`} data-tirar={i} onClick={() => setItens((l) => l.filter((_, j) => j !== i))}>×</button>}
        </div>))}
      <div className="dc-ccp-acoes"><button type="button" className="btn sm" data-mais-item onClick={() => setItens((l) => [...l, l.length ? l[l.length - 1] : ''])} data-dica="Mais um item|Repete o último item, como no Word (depois é só mudar o texto).">+ Item</button><button type="button" className="btn sm primary" data-janela-ok onClick={() => ok('itens', itens)}>OK</button></div>
    </>);
  } else if (d.tipo === 'galeria') {
    corpo = <div className="dc-ccp-lista">{(d.blocos || []).map((b) => <button key={b.id} type="button" className="dc-ccp-item" data-item={b.id} onClick={() => ok('bloco', b.id)}>{b.nome}</button>)}</div>;
  } else {
    const multi = d.tipo === 'formatado' || d.multilinha;
    corpo = (<>
      {multi ? <textarea rows={3} value={texto} data-campo="texto" onChange={(e) => setTexto(e.target.value)} /> : <input type="text" value={texto} data-campo="texto" onChange={(e) => setTexto(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') ok('texto', texto); }} />}
      <div className="dc-ccp-acoes"><button type="button" className="btn sm" onClick={aoFechar}>Cancelar</button><button type="button" className="btn sm primary" data-janela-ok onClick={() => ok('texto', texto)}>OK</button></div>
    </>);
  }
  return (
    <div ref={ref} className="dc-cc-painel" role="dialog" aria-label={'Preencher: ' + titulo} data-painel-controle data-tipo={d.tipo} style={estilo}>
      <div className="dc-ccp-cab">{titulo}</div>
      {corpo}
    </div>
  );
}

/** Propriedades do Controle de Conteúdo (Desenvolvedor › Propriedades) */
export function JanelaPropsControle({ dados, aoOk, aoFechar }) {
  const d = dados;
  const [v, setV] = useState({ titulo: d.titulo, marca: d.marca, naoApaga: /sdt(Content)?Locked/.test(d.bloqueio) && d.bloqueio !== 'contentLocked', naoMuda: /contentLocked|sdtContentLocked/.test(d.bloqueio), formato: d.formato, multilinha: d.multilinha, itens: d.itens.length ? d.itens : [] });
  const [novo, setNovo] = useState('');
  const muda = (k) => (x) => setV((o) => ({ ...o, [k]: x }));
  const ok = () => {
    const bloqueio = v.naoApaga && v.naoMuda ? 'sdtContentLocked' : v.naoApaga ? 'sdtLocked' : v.naoMuda ? 'contentLocked' : '';
    aoOk({ pos: d.pos, titulo: v.titulo.trim(), marca: v.marca.trim(), bloqueio, formato: v.formato, multilinha: v.multilinha, itens: v.itens });
  };
  const comLista = d.tipo === 'lista' || d.tipo === 'combinacao';
  const mover = (i, s) => setV((o) => { const l = [...o.itens]; const j = i + s; if (j < 0 || j >= l.length) return o; [l[i], l[j]] = [l[j], l[i]]; return { ...o, itens: l }; });
  return (
    <Janela titulo="Propriedades do Controle de Conteúdo" icone="n:propsControle" aoFechar={aoFechar} classe="rg-jan dc-jan" rodape={<><span style={{ flex: 1 }} /><button type="button" className="btn sm" onClick={aoFechar}>Cancelar</button><button type="button" className="btn sm primary" data-janela-ok onClick={ok}>OK</button></>}>
      <div className="janela-c" data-janela-props-controle>
        <section className="rg-cartao"><h3>Geral</h3>
          <p className="dc-dica">{TIPOS_CC[d.tipo]}</p>
          <label className="campo rg-campo"><span>Título</span><input type="text" value={v.titulo} data-campo="titulo" onChange={(e) => muda('titulo')(e.target.value)} /></label>
          <label className="campo rg-campo"><span>Marca</span><input type="text" value={v.marca} data-campo="marca" onChange={(e) => muda('marca')(e.target.value)} /></label>
        </section>
        <section className="rg-cartao"><h3>Bloqueio</h3>
          <label className="dc-marca"><input type="checkbox" checked={v.naoApaga} data-campo="naoApaga" onChange={(e) => muda('naoApaga')(e.target.checked)} /> O controle de conteúdo não pode ser excluído</label>
          <label className="dc-marca"><input type="checkbox" checked={v.naoMuda} data-campo="naoMuda" onChange={(e) => muda('naoMuda')(e.target.checked)} /> O conteúdo não pode ser editado</label>
        </section>
        {d.tipo === 'texto' && <section className="rg-cartao"><h3>Propriedades do Texto Simples</h3><label className="dc-marca"><input type="checkbox" checked={v.multilinha} data-campo="multilinha" onChange={(e) => muda('multilinha')(e.target.checked)} /> Permitir retornos de carro (vários parágrafos)</label></section>}
        {d.tipo === 'data' && <section className="rg-cartao"><h3>Propriedades do Seletor de Data</h3>
          <label className="campo rg-campo"><span>Exibir a data assim</span><select value={v.formato} data-campo="formato" onChange={(e) => muda('formato')(e.target.value)}>{FORMATOS_DATA.map((f) => <option key={f} value={f}>{formatarData(hoje(), f)}</option>)}</select></label></section>}
        {comLista && <section className="rg-cartao"><h3>Propriedades da Lista</h3>
          <ul className="dc-cc-itens">{v.itens.map((it, i) => (
            <li key={i}><span>{it.texto || '(vazio)'}</span>
              <button type="button" className="btn sm ic" aria-label="Mover para cima" data-subir={i} onClick={() => mover(i, -1)}>↑</button>
              <button type="button" className="btn sm ic" aria-label="Mover para baixo" data-descer={i} onClick={() => mover(i, 1)}>↓</button>
              <button type="button" className="btn sm ic" aria-label="Remover" data-remover={i} onClick={() => setV((o) => ({ ...o, itens: o.itens.filter((_, j) => j !== i) }))}>×</button></li>))}
          </ul>
          <div className="dc-ccp-linha"><input type="text" value={novo} placeholder="Nome de exibição" data-campo="novoItem" onChange={(e) => setNovo(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter' && novo.trim()) { setV((o) => ({ ...o, itens: [...o.itens, { texto: novo.trim(), valor: novo.trim() }] })); setNovo(''); } }} />
            <button type="button" className="btn sm" data-adicionar onClick={() => { if (novo.trim()) { setV((o) => ({ ...o, itens: [...o.itens, { texto: novo.trim(), valor: novo.trim() }] })); setNovo(''); } }}>Adicionar</button></div>
        </section>}
      </div>
    </Janela>
  );
}
