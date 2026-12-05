/* Vértice Docs · Documento (v0.6.146, 0.7.5c): o painel Editor (ortografia do navegador + revisão do Vértice), o Dicionário de
   Sinônimos (lista do VERO, do LibreOffice pt_BR, código aberto, com crédito) e as janelas Contar Palavras, Idioma e AutoCorreção.
   Carregam só quando abrem; a lista de sinônimos (2,8 MB) baixa no primeiro uso e o navegador guarda. */
import { useEffect, useMemo, useState } from 'react';
import { Icone, Janela } from '../ui/comum.jsx';
import { achadosNoDoc, sinonimosDe, TIPOS_EDITOR, TROCAS_PADRAO } from './revisaoTexto.js';
import { ortografiaLigada } from './ortografiaVista.js';

const pararTeclas = { onKeyUp: (e) => e.stopPropagation(), onKeyPress: (e) => e.stopPropagation() };
let dadosSin = null;
export const carregarSinonimos = () => dadosSin || (dadosSin = fetch('assets/dados/sinonimos-pt-BR.json').then((r) => { if (!r.ok) throw new Error('não baixou'); return r.json(); }).catch((e) => { dadosSin = null; throw e; }));

export function PainelEditor({ ed, aoFechar }) {
  const [, setTick] = useState(0);
  const [ignorados, setIgnorados] = useState(() => new Set());
  useEffect(() => ed.revisao.ouvir(() => setTick((t) => t + 1)), [ed]);
  const achados = achadosNoDoc(ed.view.state.doc).filter((a) => !ignorados.has(a.id));
  const ligada = ortografiaLigada();
  const json = (o) => JSON.stringify(o);
  const porTipo = Object.keys(TIPOS_EDITOR).map((t) => [t, achados.filter((a) => a.tipo === t)]).filter(([, l]) => l.length);
  return (
    <aside className="dc-painel-rev dc-painel-dir" data-painel-editor aria-label="Editor">
      <header><b>Editor</b><span className="dc-coms-n" data-ed-total>{achados.length}</span><span style={{ flex: 1 }} /><button type="button" className="btn sm ic" aria-label="Fechar o painel" title="Fechar" onClick={aoFechar}><Icone n="n:x" /></button></header>
      <section className="dc-ed-bloco">
        <label className="dc-marca"><input type="checkbox" checked={ligada} data-ed-ortografia onChange={() => { ed.comando('ortografia.aoDigitar'); setTick((t) => t + 1); }} /> Verificar ortografia enquanto digita</label>
        <p className="dc-pr-resumo">As palavras com erro ficam sublinhadas em vermelho pelo corretor do navegador. Clique com o botão direito (no celular, toque e segure) na palavra para ver as sugestões.</p>
      </section>
      <p className="dc-pr-resumo">{achados.length ? `Revisão de texto: ${achados.length} ${achados.length === 1 ? 'sugestão' : 'sugestões'}.` : 'Revisão de texto: nenhuma sugestão.'}</p>
      {!!achados.length && (
        <ul>
          {porTipo.flatMap(([t, l]) => l.map((a) => (
            <li key={a.id} data-ed-item={t}>
              <button type="button" className="dc-pr-ir" onClick={() => ed.comando('editor.ir|' + json({ de: a.de, ate: a.ate }))}>
                <span className="dc-pr-tit">{a.nome}</span>
                <span className="dc-pr-txt">{a.tipo === 'longa' ? a.trecho.slice(0, 60) + '…' : a.tipo === 'espacoDuplo' ? 'Dois espaços seguidos: deixar um só' : <>“{a.trecho.replace(/\ufffc/g, '')}”{a.troca != null && <> por <b>“{a.troca}”</b></>}</>}</span>
              </button>
              <span className="dc-pr-acoes">
                {a.troca != null && ed.view.editable && <button type="button" className="btn sm" data-ed-corrigir onClick={() => ed.comando('editor.corrigir|' + json({ de: a.de, ate: a.ate, troca: a.troca }))}><Icone n="check" />Corrigir</button>}
                <button type="button" className="btn sm" data-ed-ignorar onClick={() => setIgnorados((s) => new Set([...s, a.id]))}>Ignorar</button>
              </span>
            </li>
          )))}
        </ul>
      )}
      <footer className="dc-ed-rodape"><button type="button" className="btn sm" onClick={() => ed.comando('revisao.idioma')}><Icone n="n:idioma" />Idioma de revisão</button><button type="button" className="btn sm" onClick={() => ed.comando('revisao.autocorrecao')}><Icone n="n:autocorrecao" />AutoCorreção</button></footer>
    </aside>
  );
}

export function PainelSinonimos({ ed, inicial, aoFechar }) {
  const [q, setQ] = useState(inicial || '');
  const [busca, setBusca] = useState(inicial || '');
  const [dados, setDados] = useState(null);
  const [erro, setErro] = useState('');
  useEffect(() => { let vivo = true; carregarSinonimos().then((d) => { if (vivo) setDados(d); }).catch(() => { if (vivo) setErro('Não deu para baixar a lista de sinônimos. Confira a internet e tente de novo.'); }); return () => { vivo = false; }; }, []);
  const r = useMemo(() => (dados && busca ? sinonimosDe(dados, busca) : null), [dados, busca]);
  const procurar = (p) => { setQ(p); setBusca(p); };
  return (
    <aside className="dc-painel-rev dc-painel-dir" data-painel-sinonimos aria-label="Dicionário de Sinônimos">
      <header><b>Sinônimos</b><span style={{ flex: 1 }} /><button type="button" className="btn sm ic" aria-label="Fechar o painel" title="Fechar" onClick={aoFechar}><Icone n="n:x" /></button></header>
      <form className="dc-sin-busca" onSubmit={(e) => { e.preventDefault(); setBusca(q.trim()); }}>
        <input value={q} placeholder="Palavra" aria-label="Palavra para procurar" data-sin-campo onChange={(e) => setQ(e.target.value)} onKeyDown={(e) => e.stopPropagation()} {...pararTeclas} />
        <button type="submit" className="btn sm ic" aria-label="Procurar" title="Procurar"><Icone n="busca" /></button>
      </form>
      {erro ? <p className="dc-pr-resumo" role="alert">{erro}</p> : !dados ? <p className="dc-pr-resumo">Baixando a lista de sinônimos...</p>
        : !busca ? <p className="dc-pr-resumo">Escreva uma palavra ou escolha uma no texto.</p>
        : !r ? <p className="dc-pr-resumo" data-sin-nada>Nenhum sinônimo para “{busca}”.</p> : (
          <ul data-sin-lista>
            {r.sentidos.map((s, i) => (
              <li key={i} data-sin-sentido>
                <span className="dc-pr-tit">{s.nome}</span>
                <span className="dc-sin-lista">{s.lista.slice(0, 24).map((w) => (
                  <span key={w} className="dc-sin-it">
                    <button type="button" className="dc-sin-pal" data-sin-palavra={w} title={'Inserir “' + w + '” no lugar da palavra'} disabled={!ed.view.editable} onClick={() => ed.comando('sinonimos.inserir|' + w)}>{w}</button>
                    <button type="button" className="dc-sin-ver" aria-label={'Ver os sinônimos de ' + w} title="Ver os sinônimos desta" onClick={() => procurar(w)}><Icone n="busca" /></button>
                  </span>
                ))}</span>
              </li>
            ))}
          </ul>
        )}
      <p className="dc-sin-credito">Lista de sinônimos: VERO, do LibreOffice (pt_BR), por Raimundo Moura e equipe, licença LGPL/MPL.</p>
    </aside>
  );
}

export function JanelaContarPalavras({ dados, aoFechar }) {
  const d = dados.doc || {}, s = dados.sel;
  const n = (x) => (x == null ? '—' : Number(x).toLocaleString('pt-BR'));
  const linhas = [['Páginas', d.paginas], ['Palavras', s ? s.palavras : d.palavras], ['Caracteres (sem espaços)', s ? s.semEspaco : d.semEspaco], ['Caracteres (com espaços)', s ? s.caracteres : d.caracteres], ['Parágrafos', s ? s.paragrafos : d.paragrafos], ['Linhas', s ? null : d.linhas]];
  return (
    <Janela titulo="Contar Palavras" icone="n:contarPalavras" aoFechar={aoFechar} classe="rg-jan dc-jan" rodape={<><span style={{ flex: 1 }} /><button type="button" className="btn sm primary" data-janela-ok onClick={aoFechar}>Fechar</button></>}>
      <div className="janela-c" data-janela-contar>
        <p className="dc-dica">{s ? 'Estatísticas do texto escolhido (as páginas são do documento).' : 'Estatísticas do documento inteiro, com o texto das tabelas.'}</p>
        <table className="dc-contar"><tbody>{linhas.map(([k, v]) => <tr key={k} data-contar={k}><th scope="row">{k}</th><td>{n(v)}</td></tr>)}</tbody></table>
      </div>
    </Janela>
  );
}

export function JanelaIdioma({ dados, aoOk, aoFechar }) {
  const [lang, setLang] = useState(dados.lang || 'pt-BR');
  const [sem, setSem] = useState(!!dados.noProof);
  return (
    <Janela titulo="Idioma" icone="n:idioma" aoFechar={aoFechar} classe="rg-jan dc-jan" rodape={<><span style={{ flex: 1 }} /><button type="button" className="btn sm" onClick={aoFechar}>Cancelar</button><button type="button" className="btn sm primary" data-janela-ok onClick={() => aoOk({ lang, noProof: sem })}>OK</button></>}>
      <div className="janela-c" data-janela-idioma>
        <p className="dc-dica">Marcar o texto escolhido como:</p>
        <select size={6} value={lang} data-campo="lang" aria-label="Idioma do texto" onChange={(e) => setLang(e.target.value)} className="dc-idioma-lista">{dados.idiomas.map(([k, nome]) => <option key={k} value={k}>{nome}</option>)}</select>
        <label className="dc-marca"><input type="checkbox" checked={sem} data-campo="noProof" onChange={(e) => setSem(e.target.checked)} /> Não verificar a ortografia ou a gramática</label>
        <p className="dc-dica">O corretor do navegador usa o idioma marcado no texto quando ele estiver instalado no aparelho. O idioma vai junto no Salvar como Word.</p>
      </div>
    </Janela>
  );
}

export function JanelaAutoCorrecao({ dados, aoOk, aoFechar }) {
  const [o, setO] = useState({ ...dados, trocas: [...(dados.trocas || TROCAS_PADRAO)] });
  const [de, setDe] = useState(''), [por, setPor] = useState('');
  const marca = (k, nome) => <label className="dc-marca"><input type="checkbox" checked={!!o[k]} data-campo={k} onChange={(e) => setO({ ...o, [k]: e.target.checked })} /> {nome}</label>;
  const juntar = () => { const a = de.trim(), b = por.trim(); if (!a || !b) return; setO({ ...o, trocas: [...o.trocas.filter(([x]) => x !== a), [a, b]] }); setDe(''); setPor(''); };
  return (
    <Janela titulo="AutoCorreção" icone="n:autocorrecao" aoFechar={aoFechar} classe="rg-jan dc-jan" rodape={<><button type="button" className="btn sm" data-auto-padrao onClick={() => setO({ ...o, trocas: [...TROCAS_PADRAO] })}>Voltar a lista padrão</button><span style={{ flex: 1 }} /><button type="button" className="btn sm" onClick={aoFechar}>Cancelar</button><button type="button" className="btn sm primary" data-janela-ok onClick={() => aoOk(o)}>OK</button></>}>
      <div className="janela-c" data-janela-auto>
        <section className="rg-cartao"><h3>Ao digitar</h3>
          {marca('ligada', 'Usar a AutoCorreção')}
          {marca('duasIniciais', 'Corrigir DUas INiciais MAiúsculas')}
          {marca('primeiraFrase', 'Primeira letra da frase em maiúscula')}
          {marca('capsLock', 'Corrigir o uso sem querer da tecla cAPS LOCK')}
          {marca('trocar', 'Substituir o texto ao digitar')}
        </section>
        <section className="rg-cartao"><h3>Substituir</h3>
          <div className="dc-auto-novo">
            <input value={de} placeholder="Substituir" aria-label="Substituir" data-campo="de" onChange={(e) => setDe(e.target.value)} />
            <input value={por} placeholder="Por" aria-label="Por" data-campo="por" onChange={(e) => setPor(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); juntar(); } }} />
            <button type="button" className="btn sm" data-auto-juntar onClick={juntar}>Adicionar</button>
          </div>
          <ul className="dc-auto-lista">{o.trocas.map(([a, b]) => (
            <li key={a} data-auto-troca={a}><span>{a}</span><span className="dc-auto-por">por</span><span>{b}</span><button type="button" className="btn sm ic" aria-label={'Tirar ' + a} title="Tirar" onClick={() => setO({ ...o, trocas: o.trocas.filter(([x]) => x !== a) })}><Icone n="lixeira" /></button></li>
          ))}</ul>
        </section>
      </div>
    </Janela>
  );
}
