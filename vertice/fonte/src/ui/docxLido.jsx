/* Vértice Docs v0.6.290: o documento do Word no modo documento (quem só lê vê as folhas e imprime) e o "Propor mudança" dele.
   Antes, só a planilha abria assim, e quem só entra pelo documento ligado via um aviso no lugar do Word. */
import { useEffect, useMemo, useRef, useState } from 'react';
import { Icone } from './comum.jsx';
import { SituacaoRevisao, FimDaProposta, enviarProposta } from './proporRevisao.jsx';
import { FolhasDocx, JanelaParagrafo, AntesDepoisTexto, imprimirDocx } from './folhasDocx.jsx';
import { paragrafosDe, itensDe, aplicarItens, avaliar, ehNovo, ehFormato, entradaDe, lugarDe, mudarBase, trechosMudados, vistaDoRascunho, lerRascunhoDoc, guardarRascunhoDoc, rascunhoDe, MAX_ITENS } from '../documento/propostaDoc.js';
import { documentoDeAntigo, parteTexto } from '../documento/conteudo.js'; import { lerEstilos } from '../documento/estilos.js';
import { portaRevisoes, usarRevisoes } from '../ponte/revisoes.js';

const guarda = () => { try { return window.localStorage; } catch { return null; } };
export const conteudoDocx = (c) => (c && c.corpo ? c : documentoDeAntigo(c));

/** a cópia com as mudanças marcadas, e qual parágrafo desenhado é qual */
export function comMarcas(c, itens, autor) {
  const { lista } = paragrafosDe(c.corpo), corpo = itens.length ? aplicarItens(c.corpo, itens, { autor }) : c.corpo, seq = [];
  const novos = new Map(); for (const x of itens) if (ehNovo(x) && x.alvo) novos.set(x.alvo, [...(novos.get(x.alvo) || []), x.cel]);
  for (const x of lista) { seq.push(x.n); for (const k of (novos.get(x.n) || []).sort()) seq.push(k); }
  const chaves = new Map(paragrafosDe(corpo).lista.map((x, i) => [x.dentro < 0 ? '' : x.bloco + '.' + x.dentro, seq[i]])); chaves.delete('');
  return { conteudo: corpo === c.corpo ? c : { ...c, corpo }, chaves };
}

export function DocxLido({ id, ficha, conteudo, login, avisar, perguntar, menu }) {
  const c = useMemo(() => conteudoDocx(conteudo), [conteudo]), [propondo, setPropondo] = useState(false), [ocupado, setOcupado] = useState(false), revisoes = usarRevisoes(id);
  const pode = !!(login && login.semSalvar && portaRevisoes());
  const imprimir = async () => { if (ocupado) return; setOcupado(true); try { await imprimirDocx(c, ficha.nome); } catch (e) { avisar('Não deu para imprimir: ' + ((e && e.message) || e), { ic: 'aviso', longo: true }); } finally { setOcupado(false); } };
  const impRef = useRef(null); impRef.current = imprimir;
  useEffect(() => { if (propondo) return undefined; const t = (ev) => { if ((ev.ctrlKey || ev.metaKey) && !ev.altKey && ev.key.toLowerCase() === 'p') { ev.preventDefault(); impRef.current(); } }; addEventListener('keydown', t); return () => removeEventListener('keydown', t); }, [propondo]);
  if (propondo && pode) return <ProporDocx ficha={ficha} original={c} login={login} avisar={avisar} perguntar={perguntar} aoSair={() => setPropondo(false)} />;
  const g = guarda(), rasc = pode && g ? lerRascunhoDoc(g, login.uid, id) : null;
  return (
    <div className="md" data-modo-documento="pronto" data-md-docx>
      <header className="md-barra">
        <span className="md-nome" title={ficha.nome}>{ficha.nome}</span>
        {pode && <button type="button" className="btn sm md-propor" data-md-propor onClick={() => setPropondo(true)}><Icone n="renomear" /><span>Propor mudança</span></button>}
        <button type="button" className="iconbtn md-bt" data-md-imprimir aria-label="Imprimir" title="Imprimir" aria-busy={ocupado} onClick={imprimir}><Icone n="imprimir" /></button>
        {menu}
      </header>
      {pode && <SituacaoRevisao revisoes={revisoes} rascunho={rasc} aoContinuar={() => setPropondo(true)} />}
      <div className="md-corpo"><FolhasDocx conteudo={c} /></div>
    </div>
  );
}

function ProporDocx({ ficha, original, login, avisar, perguntar, aoSair }) {
  const g = guarda(), uid = login.uid, arq = ficha.id, { lista } = useMemo(() => paragrafosDe(original.corpo), [original]);
  const inicio = useMemo(() => { const r = g && lerRascunhoDoc(g, uid, arq); return r ? { ...rascunhoDe(original.corpo, r.itens), motivo: r.motivo || '' } : { textos: {}, novos: [], fmts: {}, motivo: '', fora: 0 }; }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const [rasc, setRasc] = useState({ textos: inicio.textos, novos: inicio.novos, fmts: inicio.fmts }), [motivo, setMotivo] = useState(inicio.motivo), [aberto, setAberto] = useState(null), [foco, setFoco] = useState(null);
  const E = useMemo(() => { const q = (n) => parteTexto(original, n) || ''; return lerEstilos({ estilos: q('word/styles.xml'), numeracao: q('word/numbering.xml'), tema: q('word/theme/theme1.xml') }); }, [original]);
  const itens = useMemo(() => itensDe(lista, rasc, E), [lista, rasc, E]), feito = useRef(false);
  const vista = useMemo(() => comMarcas(original, avaliar(original.corpo, itens), login.nome || 'Você'), [original, itens, login.nome]);
  const mudados = useMemo(() => new Set(itens.map((x) => entradaDe(x))), [itens]);
  useEffect(() => { if (inicio.fora) avisar(`${inicio.fora === 1 ? 'Uma mudança do rascunho saiu' : inicio.fora + ' mudanças do rascunho saíram'}: o documento mudou nesses parágrafos depois.`, { ic: 'aviso', longo: true }); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (g && !feito.current) guardarRascunhoDoc(g, uid, arq, { itens, motivo, em: new Date().toISOString() }); }, [itens, motivo, g, uid, arq]);
  const toca = (e) => { if (e === null) { avisar('Aqui não dá para propor pela folha. Escreva no motivo o que deve mudar.', { ic: 'info' }); return; } if (typeof e === 'number') { setAberto({ n: e }); return; } const n = Number(e.slice(2)); setAberto({ n, novo: true, i: e.charCodeAt(1) - 65 }); };
  const noGrupo = (r, n, i) => { let k = -1; return r.novos.findIndex((v) => v.n === n && v.texto.trim() && ++k === i); };
  const guardar = (t, f) => {
    const a = aberto, x = lista[a.n - 1], ops = t === null || !f ? [] : trechosMudados(x, t, !!a.novo, f.letras, f.al, E); /* v0.6.307: a formatação vai num item à parte */
    if (JSON.stringify(ops).length > 4900) return 'É formatação demais para um parágrafo só. Mude menos trechos.';
    setAberto(null);
    setRasc((r) => {
      if (a.novo) { const novos = [...r.novos], j = a.i == null ? -1 : noGrupo(r, a.n, a.i), v = { n: a.n, texto: t, ops }; if (j < 0) novos.push(v); else novos[j] = v; return { ...r, novos }; }
      const textos = { ...r.textos }, fmts = { ...r.fmts }; if (t === x.t) delete textos[a.n]; else textos[a.n] = t; if (ops.length) fmts[a.n] = ops; else delete fmts[a.n]; return { ...r, textos, fmts };
    });
    return '';
  };
  const tirar = (x) => setRasc((r) => {
    const n = Number(x.cel.replace(/\D/g, '')), novo = ehNovo(x) || /^F[A-Z]/.test(x.cel);
    if (novo) { const j = noGrupo(r, n, x.cel.charCodeAt(1) - 65); return { ...r, novos: ehFormato(x) ? r.novos.map((v, i) => (i === j ? { ...v, ops: [] } : v)) : r.novos.filter((_, i) => i !== j) }; }
    const textos = { ...r.textos }, fmts = { ...r.fmts }; if (ehFormato(x)) delete fmts[n]; else { if (fmts[n] && typeof textos[n] === 'string') { const o = mudarBase(fmts[n], textos[n], lista[n - 1].t); if (o.length) fmts[n] = o; else delete fmts[n]; } delete textos[n]; } return { ...r, textos, fmts };
  });
  const sair = () => { if (itens.length) avisar('O rascunho ficou guardado neste aparelho.', { ic: 'check' }); aoSair(); };
  const descartar = () => perguntar({ titulo: 'Descartar o rascunho?', texto: 'As mudanças que você escreveu aqui se perdem. O documento continua como está.', confirmar: 'Descartar', perigo: true, aoConfirmar: () => { feito.current = true; if (g) guardarRascunhoDoc(g, uid, arq, null); aoSair(); } });
  const enviar = async () => { const erro = itens.length > MAX_ITENS ? `São ${itens.length} mudanças: mande até ${MAX_ITENS} por vez.` : await enviarProposta({ ficha, motivo, itens, avisar }); if (erro) return erro; feito.current = true; if (g) guardarRascunhoDoc(g, uid, arq, null); aoSair(); return ''; };
  const par = aberto && lista[aberto.n - 1], doNovo = aberto && aberto.novo && aberto.i != null ? rasc.novos[noGrupo(rasc, aberto.n, aberto.i)] : null;
  const txtAberto = !par ? '' : aberto.novo ? (doNovo ? doNovo.texto : '') : rasc.textos[aberto.n] !== undefined ? rasc.textos[aberto.n] : par.t;
  return (
    <div className="md rv" data-propor={arq}>
      <header className="md-barra">
        <button type="button" className="iconbtn md-bt" data-rv-voltar aria-label="Voltar para o documento" title="Voltar para o documento" onClick={sair}><Icone n="setaEsq" /></button>
        <span className="md-nome" title={ficha.nome}>{ficha.nome}<small>Proposta de mudança</small></span>
      </header>
      <div className="md-corpo">
        <div className="rv-meio"><FolhasDocx conteudo={vista.conteudo} chaves={vista.chaves} marcadas mudados={mudados} aoTocar={toca} foco={foco} /></div>
        <aside className="rv-lado" aria-label="Mudanças propostas">
          <h2>{itens.length === 0 ? 'Nenhuma mudança ainda' : itens.length === 1 ? '1 mudança' : itens.length + ' mudanças'}</h2>
          {itens.length === 0 ? <p className="rv-dica">Toque no parágrafo que deve mudar e escreva. O documento de verdade não muda: quem decide é o seu superior ou o Administrador.</p>
            : <ul className="rv-lista">{itens.map((x) => (
              <li key={x.cel} data-rv-item={x.cel}>
                <button type="button" className="rv-ir" onClick={() => setFoco({ e: entradaDe(x) })}>{lugarDe(x)}</button>
                <button type="button" className="iconbtn" data-rv-tirar={x.cel} aria-label={'Desfazer: ' + lugarDe(x)} title="Desfazer esta mudança" onClick={() => tirar(x)}><Icone n="desfazer" /></button>
                <AntesDepoisTexto x={x} />
              </li>))}</ul>}
          {itens.length > 0 && <FimDaProposta motivo={motivo} aoMotivo={setMotivo} aoDescartar={descartar} aoEnviar={enviar} />}
        </aside>
      </div>
      {par && <JanelaParagrafo key={aberto.n + '|' + !!aberto.novo} x={par} novo={!!aberto.novo} texto={txtAberto} vista={vistaDoRascunho(par, txtAberto === null ? par.t : txtAberto, !!aberto.novo, aberto.novo ? doNovo && doNovo.ops : txtAberto === null ? null : rasc.fmts[aberto.n], E)} aoGuardar={guardar} aoNovo={() => setAberto({ n: aberto.n, novo: true })} aoFechar={() => setAberto(null)} />}
    </div>
  );
}
