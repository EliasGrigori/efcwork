/* Vértice Docs · Documento (v0.6.147, 0.7.5d): a janela Comparar/Combinar Documentos, o painel Histórico de Versões e a folha de
   comentários do Imprimir Marcações. Carregam só quando abrem. */
import { ACEITA_DOC } from '../nucleo/formatosDoc.js'; /* v0.6.274 */
import { useState } from 'react';
import { Icone, Janela } from '../ui/comum.jsx';
import { quandoVersao, conteudoDaVersao } from './versoesDoc.js';
import { conteudoDoDocx } from './conteudo.js';

const ORIGENS = [['atual', 'Este documento'], ['versao', 'Uma versão do histórico'], ['arquivo', 'Um arquivo do Word (.docx, .doc, .rtf ou .odt)']];
function Origem({ rotulo, nome, valor, aoMudar, versoes }) {
  return (
    <section className="rg-cartao" data-origem={nome}><h3>{rotulo}</h3>
      <select value={valor.tipo} data-campo={nome + '-tipo'} aria-label={rotulo} onChange={(e) => aoMudar({ tipo: e.target.value })}>
        {ORIGENS.filter(([k]) => k !== 'versao' || versoes.length).map(([k, n]) => <option key={k} value={k}>{n}</option>)}
      </select>
      {valor.tipo === 'versao' && <select value={valor.id || ''} data-campo={nome + '-versao'} aria-label="Versão" onChange={(e) => aoMudar({ ...valor, id: e.target.value })}><option value="">Escolha a versão</option>{[...versoes].reverse().map((v) => <option key={v.id} value={v.id}>{quandoVersao(v.em)}{v.motivo ? ' · ' + v.motivo : v.auto ? ' · automática' : ''}</option>)}</select>}
      {valor.tipo === 'arquivo' && <input type="file" accept={ACEITA_DOC} data-campo={nome + '-arquivo'} aria-label="Arquivo do Word" onChange={(e) => aoMudar({ ...valor, arquivo: e.target.files && e.target.files[0] })} />}
    </section>
  );
}
export function JanelaComparar({ dados, aoOk, aoFechar }) {
  const combinar = dados.modo === 'combinar';
  const [ori, setOri] = useState({ tipo: dados.versoes.length ? 'versao' : 'arquivo', id: dados.versoes.length ? dados.versoes[dados.versoes.length - 1].id : '' });
  const [rev, setRev] = useState({ tipo: 'atual' });
  const [rotulo, setRotulo] = useState(dados.autor || ''), [formato, setFormato] = useState(true); /* v0.6.299: como a caixa Formatação do Word */
  const [erro, setErro] = useState('');
  const pronto = (x) => (x.tipo === 'atual' || (x.tipo === 'versao' && x.id) || (x.tipo === 'arquivo' && x.arquivo));
  const ok = () => {
    if (!pronto(ori) || !pronto(rev)) { setErro('Escolha os dois documentos.'); return; }
    if (ori.tipo === 'atual' && rev.tipo === 'atual') { setErro('O original e o revisado não podem ser o mesmo documento.'); return; }
    aoOk({ modo: dados.modo, original: ori, revisado: rev, rotulo: rotulo.trim() || 'Autor', formato });
  };
  return (
    <Janela titulo={combinar ? 'Combinar Documentos' : 'Comparar Documentos'} icone={combinar ? 'n:combinarDoc' : 'n:compararDoc'} aoFechar={aoFechar} classe="rg-jan dc-jan" rodape={<><span style={{ flex: 1 }} /><button type="button" className="btn sm" onClick={aoFechar}>Cancelar</button><button type="button" className="btn sm primary" data-janela-ok onClick={ok}>OK</button></>}>
      <div className="janela-c" data-janela-comparar={dados.modo}>
        <Origem rotulo="Documento original" nome="original" valor={ori} aoMudar={setOri} versoes={dados.versoes} />
        <Origem rotulo="Documento revisado" nome="revisado" valor={rev} aoMudar={setRev} versoes={dados.versoes} />
        <label className="campo rg-campo"><span>Nome nas alterações</span><input value={rotulo} maxLength={60} data-campo="rotulo" onChange={(e) => setRotulo(e.target.value)} /></label>
        <label className="dc-marca"><input type="checkbox" checked={formato} data-campo="formato" onChange={(e) => setFormato(e.target.checked)} /> Marcar também a formatação que mudou</label>
        <p className="dc-dica">{combinar ? 'O resultado abre num documento novo, com as diferenças marcadas, as alterações que o revisado já tinha e os comentários dos dois.' : 'O resultado abre num documento novo, com as diferenças marcadas (Controlar Alterações). As alterações que já estavam nos documentos contam como aceitas.'}</p>
        {erro && <p className="dc-ccp-erro" role="alert">{erro}</p>}
      </div>
    </Janela>
  );
}

/** lê a origem escolhida: { corpo, partes } */
export async function lerOrigem(x, { ed, conteudo, destravar }) {
  if (x.tipo === 'atual') return { corpo: ed.corpo(), partes: ed.partes() };
  if (x.tipo === 'versao') { const v = (conteudo.versoes || []).find((y) => y.id === x.id); if (!v) throw new Error('A versão não existe mais.'); const c = conteudoDaVersao(v, { partes: ed.partes() }); return { corpo: c.corpo, partes: c.partes }; }
  const f = destravar ? await destravar(x.arquivo) : x.arquivo; if (!f) return null;
  const c = await conteudoDoDocx(new Uint8Array(await f.arrayBuffer()), { nome: f.name });
  return { corpo: c.corpo, partes: c.partes };
}
export const nomeDaOrigem = (x, nomeDoc, conteudo) => (x.tipo === 'atual' ? nomeDoc : x.tipo === 'arquivo' ? String(x.arquivo.name || 'Word').replace(/\.docx?$/i, '') : (() => { const v = (conteudo.versoes || []).find((y) => y.id === x.id); return v ? 'versão de ' + quandoVersao(v.em) : 'versão'; })());

export function PainelVersoes({ conteudo, podeEditar, aoSalvar, aoRestaurar, aoComparar, aoCopia, aoFechar }) {
  const [motivo, setMotivo] = useState('');
  const vs = [...(conteudo.versoes || [])].reverse();
  return (
    <aside className="dc-painel-rev dc-painel-dir" data-painel-versoes aria-label="Histórico de Versões">
      <header><b>Histórico de Versões</b><span className="dc-coms-n">{vs.length}</span><span style={{ flex: 1 }} /><button type="button" className="btn sm ic" aria-label="Fechar o painel" title="Fechar" onClick={aoFechar}><Icone n="n:x" /></button></header>
      {podeEditar && <form className="dc-sin-busca" onSubmit={(e) => { e.preventDefault(); aoSalvar(motivo.trim()); setMotivo(''); }}>
        <input value={motivo} placeholder="Motivo (opcional)" aria-label="Motivo da versão" data-ver-motivo maxLength={120} onChange={(e) => setMotivo(e.target.value)} onKeyDown={(e) => e.stopPropagation()} />
        <button type="submit" className="btn sm" data-ver-salvar>Salvar Versão Agora</button>
      </form>}
      <p className="dc-pr-resumo">As versões ficam dentro do documento, neste aparelho. Uma versão automática é feita antes da primeira mudança de cada vez que o documento abre.</p>
      {!vs.length ? <p className="dc-pr-resumo" data-ver-nenhuma>Nenhuma versão ainda.</p> : (
        <ul>
          {vs.map((v) => (
            <li key={v.id} data-ver-item={v.id}>
              <span className="dc-pr-tit">{quandoVersao(v.em)}<span className="dc-pr-tipo">{v.auto ? ' · automática' : ''}</span></span>
              <span className="dc-pr-txt">{v.motivo || (v.auto ? 'Antes das mudanças desta vez' : 'Versão salva')}{v.por ? ' · ' + v.por : ''}</span>
              <span className="dc-pr-acoes">
                <button type="button" className="btn sm" data-ver-comparar onClick={() => aoComparar(v)}>Comparar</button>
                <button type="button" className="btn sm" data-ver-copia onClick={() => aoCopia(v)}>Abrir cópia</button>
                {podeEditar && <button type="button" className="btn sm" data-ver-restaurar onClick={() => aoRestaurar(v)}>Restaurar</button>}
              </span>
            </li>
          ))}
        </ul>
      )}
    </aside>
  );
}

/** Imprimir Marcações: folhas no fim com os comentários (quem, quando, o texto comentado e o comentário), como o Word mostra na margem */
export function folhasDeComentarios(doc, lista, { largura, altura }) {
  const pgs = [];
  for (let k = 0; k < lista.length; k += 8) {
    const pg = doc.createElement('div');
    pg.className = 'dc-pg dc-pg-coms';
    pg.style.cssText = `position:relative;width:${largura}pt;height:${altura}pt;overflow:hidden;background:#fff;color:#000;box-sizing:border-box;padding:56pt 64pt;font:10pt/1.4 Arial,sans-serif`;
    const h = doc.createElement('h2'); h.textContent = k ? 'Comentários (continuação)' : 'Comentários'; h.style.cssText = 'font:700 14pt/1.2 Arial,sans-serif;margin:0 0 12pt'; pg.appendChild(h);
    for (const c of lista.slice(k, k + 8)) {
      const b = doc.createElement('div'); b.style.cssText = 'margin:0 0 10pt;padding:6pt 8pt;border-left:2pt solid #c98a0a;background:#fdf6e3';
      const t = doc.createElement('div'); t.style.cssText = 'font-weight:700'; t.textContent = `${c.autor || 'Autor'} · ${c.data ? quandoVersao(c.data) : ''}${c.resolvido ? ' · Resolvido' : ''}`;
      const s2 = doc.createElement('div'); s2.style.cssText = 'color:#555;font-style:italic'; s2.textContent = c.trecho ? `Sobre: “${c.trecho.slice(0, 120)}”` : '';
      const x = doc.createElement('div'); x.textContent = c.texto; x.style.whiteSpace = 'pre-wrap';
      b.append(t, s2, x);
      for (const r of c.respostas || []) { const y = doc.createElement('div'); y.style.cssText = 'margin-top:4pt;padding-left:8pt;border-left:1pt solid #ccc'; y.textContent = `${r.autor || 'Autor'}: ${r.texto}`; b.appendChild(y); }
      pg.appendChild(b);
    }
    pgs.push(pg);
  }
  return pgs;
}
