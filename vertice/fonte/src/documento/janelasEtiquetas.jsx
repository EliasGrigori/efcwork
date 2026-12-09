/* Vértice Docs · Documento (v0.6.164, 0.7.9c): Correspondências › Criar › Envelopes e Etiquetas, e as Opções de Envelope e de
   Etiqueta do Iniciar Mala Direta, como no Word. Etiquetas Pimaco (Carta e A4) e Personalizada; envelopes nos tamanhos do Word.
   Carrega só quando abre. */
import { useState } from 'react';
import { Janela } from '../ui/comum.jsx';
import * as E from './malaEtiquetas.js';
import { malaVazia } from './malaDireta.js';
import { imprimirConteudo } from './malaDoc.js';

const num = (v) => Number(String(v).replace(',', '.')) || 0;
const Rodape = ({ children, aoFechar }) => (<><span style={{ flex: 1 }} /><button type="button" className="btn sm" onClick={aoFechar}>Cancelar</button>{children}</>);
const Campo = ({ r, v, set, dado, tipo = 'text', ...x }) => <label className="campo rg-campo"><span>{r}</span><input type={tipo} value={v} data-campo={dado} onChange={(e) => set(e.target.value)} {...x} /></label>;

/** escolher a etiqueta (Pimaco ou Personalizada), com o desenho da folha */
function EscolherEtiqueta({ et, setEt }) {
  const pers = et.id === 'pers', p = E.PAPEIS[et.papel] || E.PAPEIS.a4;
  const mudar = (k) => (v) => setEt((x) => ({ ...x, id: 'pers', nome: 'Personalizada', [k]: k === 'papel' ? v : num(v) }));
  const esc = 120 / p.alt;
  return (
    <section className="rg-cartao dc-et-escolha"><span className="rg-cab">Etiqueta</span>
      <label className="campo rg-campo"><span>Produto</span><select value={et.id} data-campo="etiqueta" onChange={(e) => setEt(e.target.value === 'pers' ? { ...et, id: 'pers', nome: 'Personalizada' } : { ...E.etiquetaPorId(e.target.value) })}>
        <optgroup label="Folha Carta">{E.ETIQUETAS.filter((x) => x.papel === 'carta').map((x) => <option key={x.id} value={x.id}>{x.nome}</option>)}</optgroup>
        <optgroup label="Folha A4">{E.ETIQUETAS.filter((x) => x.papel === 'a4').map((x) => <option key={x.id} value={x.id}>{x.nome}</option>)}</optgroup>
        <option value="pers">Personalizada…</option></select></label>
      <div className="dc-et-info">
        <svg className="dc-et-folha" viewBox={`0 0 ${p.larg * esc} ${p.alt * esc}`} width={p.larg * esc} height={p.alt * esc} aria-hidden="true"><rect x="0.5" y="0.5" width={p.larg * esc - 1} height={p.alt * esc - 1} rx="2" className="papel" />
          {Array.from({ length: Math.min(et.lin, 40) }, (_, l) => Array.from({ length: Math.min(et.col, 10) }, (_, c) => <rect key={l + '-' + c} x={(et.lat + c * et.dh) * esc} y={(et.sup + l * et.dv) * esc} width={et.larg * esc} height={et.alt * esc} rx="1" className="et" />))}</svg>
        <dl><dt>Papel</dt><dd>{p.nome}</dd><dt>Etiqueta</dt><dd>{String(et.alt).replace('.', ',')} × {String(et.larg).replace('.', ',')} cm</dd><dt>Por folha</dt><dd>{et.col * et.lin} ({et.col} × {et.lin})</dd></dl>
      </div>
      {pers && <div className="dc-et-pers" data-et-pers>
        <label className="campo rg-campo"><span>Papel</span><select value={et.papel} onChange={(e) => mudar('papel')(e.target.value)}><option value="a4">A4</option><option value="carta">Carta</option></select></label>
        {[['sup', 'Margem superior (cm)'], ['lat', 'Margem lateral (cm)'], ['dv', 'Distância vertical (cm)'], ['dh', 'Distância horizontal (cm)'], ['alt', 'Altura da etiqueta (cm)'], ['larg', 'Largura da etiqueta (cm)'], ['col', 'Etiquetas por linha'], ['lin', 'Linhas por folha']].map(([k, r]) => <Campo key={k} r={r} v={String(et[k]).replace('.', ',')} set={mudar(k)} dado={'et-' + k} inputMode="decimal" />)}
      </div>}
    </section>
  );
}
const etInicial = () => ({ ...E.etiquetaPorId(E.ETIQUETA_PADRAO) });

/** Criar › Etiquetas: a mesma etiqueta na folha inteira ou uma só (linha, coluna); Novo Documento ou Imprimir */
function Etiquetas({ api, aoFechar }) {
  const [texto, setTexto] = useState(''), [modo, setModo] = useState('pagina'), [lin, setLin] = useState(1), [col, setCol] = useState(1), [et, setEt] = useState(etInicial);
  const erro = E.erroDaEtiqueta(et) || (modo === 'unica' && (lin < 1 || lin > et.lin || col < 1 || col > et.col) ? 'Essa linha ou coluna não existe nessa etiqueta.' : '');
  const conteudo = () => api.conteudoCom(E.corpoEtiquetas(et, { modo, texto, linha: Number(lin), coluna: Number(col) }));
  return (
    <Janela titulo="Envelopes e Etiquetas" icone="n:etiquetasMala" subtitulo="Etiquetas" aoFechar={aoFechar} classe="rg-jan dc-jan dc-jan-mm-larga"
      rodape={<Rodape aoFechar={aoFechar}><button type="button" className="btn sm" disabled={!!erro} data-et-imprimir onClick={async () => { aoFechar(); await imprimirConteudo(conteudo(), 'Etiquetas'); }}>Imprimir ou PDF</button><button type="button" className="btn sm primary" data-janela-ok disabled={!!erro} onClick={() => { api.criarDoc((api.nome || 'Documento') + ' - Etiquetas', conteudo(), '"{nome}" criado com as etiquetas.'); aoFechar(); }}>Novo Documento</button></Rodape>}>
      <div className="janela-c rg-duas" data-janela-etiquetas>
        <div>
          <section className="rg-cartao"><span className="rg-cab">Endereço</span><textarea rows={5} value={texto} data-campo="enderecoEtiqueta" data-foco onChange={(e) => setTexto(e.target.value)} placeholder={'Nome\nRua, número\nCidade - UF  CEP'} /></section>
          <section className="rg-cartao"><span className="rg-cab">Imprimir</span>
            <div className="rg-seg"><button type="button" aria-pressed={modo === 'pagina'} data-et-modo="pagina" onClick={() => setModo('pagina')}>Página inteira com a mesma etiqueta</button><button type="button" aria-pressed={modo === 'unica'} data-et-modo="unica" onClick={() => setModo('unica')}>Etiqueta única</button></div>
            {modo === 'unica' && <div className="rg-duas"><Campo r="Linha" v={lin} set={setLin} dado="et-linha" tipo="number" min="1" /><Campo r="Coluna" v={col} set={setCol} dado="et-coluna" tipo="number" min="1" /></div>}
          </section>
        </div>
        <div><EscolherEtiqueta et={et} setEt={setEt} />{erro && <p className="rg-alerta nivel-warning" data-et-erro>{erro}</p>}</div>
      </div>
    </Janela>
  );
}

/** escolher o envelope e a posição do endereço */
function EscolherEnvelope({ env, setEnv, pos, setPos }) {
  const auto = E.posicaoAuto(env);
  return (
    <section className="rg-cartao"><span className="rg-cab">Envelope</span>
      <label className="campo rg-campo"><span>Tamanho</span><select value={env.id} data-campo="envelope" onChange={(e) => setEnv(e.target.value === 'pers' ? { ...env, id: 'pers', nome: 'Personalizado' } : E.ENVELOPES.find((x) => x.id === e.target.value))}>{E.ENVELOPES.map((x) => <option key={x.id} value={x.id}>{x.nome}</option>)}<option value="pers">Personalizado…</option></select></label>
      {env.id === 'pers' && <div className="rg-duas"><Campo r="Largura (cm)" v={String(env.larg).replace('.', ',')} set={(v) => setEnv((x) => ({ ...x, larg: num(v) }))} dado="env-larg" /><Campo r="Altura (cm)" v={String(env.alt).replace('.', ',')} set={(v) => setEnv((x) => ({ ...x, alt: num(v) }))} dado="env-alt" /></div>}
      <div className="rg-duas"><Campo r="Endereço: da esquerda (cm)" v={pos.esq} set={(v) => setPos((x) => ({ ...x, esq: v }))} dado="env-esq" placeholder={'Automático (' + String(auto.esq).replace('.', ',') + ')'} /><Campo r="Endereço: de cima (cm)" v={pos.sup} set={(v) => setPos((x) => ({ ...x, sup: v }))} dado="env-sup" placeholder={'Automático (' + String(auto.sup).replace('.', ',') + ')'} /></div>
    </section>
  );
}
const envInicial = () => E.ENVELOPES.find((x) => x.id === E.ENVELOPE_PADRAO);
const posCm = (pos) => ({ esq: pos.esq === '' ? undefined : num(pos.esq), sup: pos.sup === '' ? undefined : num(pos.sup) });

/** Criar › Envelopes: Adicionar ao Documento (uma seção no começo) ou Imprimir */
function Envelopes({ api, aoFechar }) {
  const [dest, setDest] = useState(''), [rem, setRem] = useState(() => { try { return localStorage.getItem('vertice-remetente') || ''; } catch { return ''; } }), [omitir, setOmitir] = useState(false), [env, setEnv] = useState(envInicial), [pos, setPos] = useState({ esq: '', sup: '' });
  const o = () => ({ destinatario: dest, remetente: rem, omitir, ...posCm(pos) });
  const guardarRem = () => { try { localStorage.setItem('vertice-remetente', rem); } catch { /* sem espaço */ } };
  const erro = !(env.larg > 5 && env.alt > 5) ? 'O envelope precisa ter pelo menos 5 × 5 cm.' : '';
  return (
    <Janela titulo="Envelopes e Etiquetas" icone="n:envelopesMala" subtitulo="Envelopes" aoFechar={aoFechar} classe="rg-jan dc-jan dc-jan-mm-larga"
      rodape={<Rodape aoFechar={aoFechar}><button type="button" className="btn sm" disabled={!!erro} data-env-imprimir onClick={async () => { guardarRem(); aoFechar(); await imprimirConteudo(api.conteudoCom(E.corpoEnvelope(env, o()) + E.sectEnvelope(env)), 'Envelope'); }}>Imprimir ou PDF</button><button type="button" className="btn sm primary" data-janela-ok disabled={!!erro} onClick={() => { guardarRem(); api.envelopeNoComeco(E.envelopeAntes(env, o())); aoFechar(); }}>Adicionar ao Documento</button></Rodape>}>
      <div className="janela-c rg-duas" data-janela-envelopes>
        <div>
          <section className="rg-cartao"><span className="rg-cab">Endereço do destinatário</span><textarea rows={5} value={dest} data-campo="destinatario" data-foco onChange={(e) => setDest(e.target.value)} /></section>
          <section className="rg-cartao"><span className="rg-cab">Endereço do remetente</span><textarea rows={4} value={rem} disabled={omitir} data-campo="remetente" onChange={(e) => setRem(e.target.value)} /><label className="dc-marca"><input type="checkbox" checked={omitir} data-campo="omitir" onChange={(e) => setOmitir(e.target.checked)} /> Omitir</label></section>
        </div>
        <div><EscolherEnvelope env={env} setEnv={setEnv} pos={pos} setPos={setPos} />{erro && <p className="rg-alerta nivel-warning">{erro}</p>}<p className="dc-pr-resumo">O remetente fica guardado neste aparelho para a próxima vez.</p></div>
      </div>
    </Janela>
  );
}

/** Iniciar Mala Direta › Etiquetas: o documento vira a folha de etiquetas (a primeira para preencher, as outras com «Próximo Registro») */
function OpcoesEtiqueta({ api, aoFechar }) {
  const m0 = api.mala(); const [et, setEt] = useState(() => (m0 && m0.etiqueta) || etInicial());
  const erro = E.erroDaEtiqueta(et);
  const ok = () => { api.trocarCorpo(E.corpoEtiquetas(et, { modo: 'mala', primeira: null }), { ...(m0 || malaVazia()), tipo: 'etiquetas', etiqueta: et }, 'Iniciar Mala Direta: Etiquetas'); aoFechar(); api.avisar('Folha de etiquetas pronta: preencha a primeira (Bloco de Endereço ou campos) e clique em Atualizar Etiquetas.'); };
  return (
    <Janela titulo="Opções de Etiqueta" icone="n:etiquetasMala" subtitulo="O texto do documento é trocado pela folha de etiquetas" aoFechar={aoFechar} classe="rg-jan dc-jan dc-jan-mm" rodape={<Rodape aoFechar={aoFechar}><button type="button" className="btn sm primary" data-janela-ok disabled={!!erro} onClick={ok}>OK</button></Rodape>}>
      <div className="janela-c" data-janela-opcoes-etiqueta><EscolherEtiqueta et={et} setEt={setEt} />{erro && <p className="rg-alerta nivel-warning">{erro}</p>}</div>
    </Janela>
  );
}
/** Iniciar Mala Direta › Envelopes: o documento vira o envelope (remetente e o lugar do endereço) */
function OpcoesEnvelope({ api, aoFechar }) {
  const m0 = api.mala(); const [env, setEnv] = useState(envInicial), [pos, setPos] = useState({ esq: '', sup: '' });
  const [rem] = useState(() => { try { return localStorage.getItem('vertice-remetente') || ''; } catch { return ''; } });
  const ok = () => { api.trocarCorpo(E.corpoEnvelope(env, { remetente: rem, destinatario: '', ...posCm(pos) }) + E.sectEnvelope(env), { ...(m0 || malaVazia()), tipo: 'envelopes', envelope: { ...env, ...posCm(pos) } }, 'Iniciar Mala Direta: Envelopes'); aoFechar(); api.avisar('Envelope pronto: o cursor está no lugar do endereço; clique em Bloco de Endereço.'); };
  return (
    <Janela titulo="Opções de Envelope" icone="n:envelopesMala" subtitulo="O texto do documento é trocado pelo envelope" aoFechar={aoFechar} classe="rg-jan dc-jan dc-jan-mm" rodape={<Rodape aoFechar={aoFechar}><button type="button" className="btn sm primary" data-janela-ok onClick={ok}>OK</button></Rodape>}>
      <div className="janela-c" data-janela-opcoes-envelope><EscolherEnvelope env={env} setEnv={setEnv} pos={pos} setPos={setPos} /><p className="dc-pr-resumo">{rem ? 'O remetente guardado vai no canto do envelope.' : 'Sem remetente guardado (use Criar › Envelopes para guardar um).'}</p></div>
    </Janela>
  );
}

export const JANELAS_ETIQUETAS = { etiquetas: Etiquetas, envelopes: Envelopes, opcoesEtiqueta: OpcoesEtiqueta, opcoesEnvelope: OpcoesEnvelope };
