/* Vértice Docs · Planilha (v0.6.240): as janelas de Revisão › Proteger: pasta de trabalho, intervalos e a senha de um intervalo. */
import { useState } from 'react'; import { CampoCel } from './CampoCel.jsx';
import { Icone, Janela } from '../ui/comum.jsx';
import * as P from './protecao.js';
import './excel3.css'; import './hipoteses.css';

const Senha = ({ rotulo, dado, v, por, ok, foco }) => <label className="campo-t">{rotulo}<input type="password" autoComplete="new-password" autoFocus={foco} value={v} {...{ [dado]: true }} onChange={(e) => por(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter' && ok) ok(); }} /></label>;
const AVISO = 'Guarde bem a senha: nem o Vértice nem o Excel conseguem recuperar.';
/** confere a senha e diz o que houve ('' = certa) */
const erroDaSenha = async (a, t) => { const r = await P.conferirSenha(a, t); return r ? '' : r === null ? 'Esta senha foi guardada de um jeito que o Vértice não consegue conferir. Use o programa em que ela foi feita.' : 'Senha incorreta.'; };

/* ---------- Proteger Pasta de Trabalho ---------- */
export function JanelaPasta({ x, aoFechar }) {
  const { c, mudar, cx } = x, prot = P.pastaProtegida(c), com = prot && !!P.senhaDaPasta(c), [s, setS] = useState(''), [s2, setS2] = useState(''), [erro, setErro] = useState(''), [indo, setIndo] = useState(false), dif = !prot && s2 !== s;
  const gravar = (v, rot, msg) => { aoFechar(); if (mudar({ 'conteudo.protPasta': v }, rot, 'editou', { limparHistorico: true })) cx.avisar(msg, { ic: 'cadeado' }); };
  const ok = async () => {
    if (indo || dif) return; setIndo(true);
    try { if (prot) { const e = com ? await erroDaSenha(P.senhaDaPasta(c), s) : ''; if (e) { setErro(e); setIndo(false); return; } gravar(undefined, 'Desproteger a pasta de trabalho', 'Pasta de trabalho desprotegida.'); } else { const a = await P.embaralharSenha(s); gravar(P.temSenha(a) ? { a } : {}, 'Proteger a pasta de trabalho', 'Pasta de trabalho protegida: as abas ficam como estão. O desfazer foi limpo.'); } } catch (e) { setErro(String(e.message || e)); setIndo(false); }
  };
  return (
    <Janela titulo="Proteger Pasta de Trabalho" icone="n:protegerPasta" aoFechar={aoFechar} classe="rg-jan hp-jan" rodape={<><span className="sp" /><button type="button" className="btn sm" onClick={aoFechar}>Cancelar</button><button type="button" className="btn sm primary" data-pasta-ok data-foco={prot && !com ? '' : undefined} disabled={indo || dif || (com && !s)} onClick={ok}>{indo ? 'Um instante...' : prot ? 'Desproteger' : 'Proteger'}</button></>}>
      <div className="janela-c rg-corpo">
        <p className="rg-sub">{prot ? 'As abas estão protegidas: ninguém cria, exclui, renomeia, move nem esconde.' : 'Ninguém cria, exclui, renomeia, move nem esconde abas. As células continuam livres: para travar as células, use Proteger Planilha.'}</p>
        {prot ? com && <Senha rotulo="Senha" dado="data-pasta-senha" v={s} por={(t) => { setS(t); setErro(''); }} ok={ok} foco /> : <><div className="hp-dois"><Senha rotulo="Senha (opcional)" dado="data-pasta-senha" v={s} por={setS} ok={ok} foco /><Senha rotulo="Repita a senha" dado="data-pasta-senha2" v={s2} por={setS2} ok={ok} /></div>{s && <p className="rg-sub">{AVISO}</p>}</>}
        {(erro || (dif && s2)) && <p className="rg-erro" role="alert">{erro || 'As duas senhas estão diferentes.'}</p>}
      </div>
    </Janela>
  );
}

/* ---------- Permitir Edição de Intervalos ---------- */
export function JanelaIntervalos({ x, area, aoFechar }) {
  const { abaId, aba, mudar } = x, [lista, setLista] = useState(aba.inter || []), [ed, setEd] = useState(null), trav = !!aba.prot;
  const gravar = (l, rot) => { if (!mudar({ [`conteudo.abas.${abaId}.inter`]: l.length ? l : undefined }, rot)) return false; setLista(l); return true; };
  const nomeNovo = () => { let n = 1; while (lista.some((q) => q.n.toLowerCase() === 'intervalo' + n)) n++; return 'Intervalo' + n; };
  if (ed) return <EditarIntervalo {...{ ed, lista }} aoVoltar={() => setEd(null)} aoFechar={aoFechar} aoGravar={(q) => { if (gravar(ed.i < 0 ? [...lista, q] : lista.map((y, i) => (i === ed.i ? q : y)), ed.i < 0 ? 'Adicionar intervalo' : 'Editar intervalo')) setEd(null); }} />;
  return (
    <Janela titulo="Permitir Edição de Intervalos" icone="n:intervalos" aoFechar={aoFechar} classe="rg-jan hp-jan" rodape={<><button type="button" className="btn sm" data-inter-proteger onClick={() => { aoFechar(); x.abrirTravar(); }}>{trav ? 'Desproteger planilha' : 'Proteger planilha'}</button><span className="sp" />{!trav && <button type="button" className="btn sm" data-inter-novo onClick={() => setEd({ i: -1, n: nomeNovo(), fx: area })}><Icone n="inserir" />Adicionar</button>}<button type="button" className="btn sm primary" data-foco onClick={aoFechar}>Pronto</button></>}>
      <div className="janela-c rg-corpo">
        {trav ? <p className="rg-sub" data-inter-trav>A aba está protegida. Para mudar os intervalos, desproteja primeiro.</p> : <p className="rg-sub">Escolha as áreas que continuam livres quando a aba estiver protegida. Com senha, só quem souber muda.</p>}
        {!!lista.length && <ul className="hp-lista" aria-label="Intervalos" data-inter-lista>
          {lista.map((q, i) => <li key={q.n + i}><div className="hp-it hp-fixo"><b>{q.n}</b><span>{q.fx} · {P.temSenha(q.a) ? 'pede senha' : q.sd ? 'só algumas pessoas do Windows' : 'livre'}</span></div>
            {!trav && <><button type="button" className="iconbtn" title="Editar" aria-label={'Editar ' + q.n} onClick={() => setEd({ i, n: q.n, fx: q.fx, a: q.a, sd: q.sd })}><Icone n="renomear" /></button>
              <button type="button" className="iconbtn" title="Excluir" aria-label={'Excluir ' + q.n} onClick={() => gravar(lista.filter((_, j) => j !== i), 'Excluir intervalo')}><Icone n="lixeira" /></button></>}</li>)}
        </ul>}
      </div>
    </Janela>
  );
}
function EditarIntervalo({ ed, lista, aoVoltar, aoGravar, aoFechar }) {
  const tinha = P.temSenha(ed.a), [n, setN] = useState(ed.n), [fx, setFx] = useState(ed.fx), [s, setS] = useState(''), [tirar, setTirar] = useState(false), [indo, setIndo] = useState(false), [falha, setFalha] = useState(''), r = P.lerAreas(fx);
  const nome = n.trim().replace(/\s+/g, '_'), repetido = lista.some((q, i) => i !== ed.i && q.n.toLowerCase() === nome.toLowerCase()), erro = nome && !/^[\p{L}_][\p{L}\d_.]*$/u.test(nome) ? 'O nome começa com letra e tem só letras, números e _.' : repetido ? 'Já existe um intervalo com esse nome.' : fx.trim() && r.erro ? r.erro : falha;
  const ok = async () => { if (!nome || erro || r.erro || indo) return; setIndo(true); try { const a = s ? await P.embaralharSenha(s) : tirar ? null : ed.a; aoGravar({ n: nome, fx: r.fx, ...(P.temSenha(a) ? { a } : {}), ...(ed.sd ? { sd: ed.sd } : {}) }); } catch (e) { setFalha(String(e.message || e)); } setIndo(false); };
  return (
    <Janela titulo={ed.i < 0 ? 'Adicionar intervalo' : 'Editar intervalo'} icone="n:intervalos" aoFechar={aoFechar} classe="rg-jan hp-jan" rodape={<><button type="button" className="btn sm" onClick={aoVoltar}>Voltar</button><span className="sp" /><button type="button" className="btn sm primary" data-inter-ok disabled={!nome || !!erro || !!r.erro || indo} onClick={ok}>{indo ? 'Um instante...' : 'Guardar'}</button></>}>
      <div className="janela-c rg-corpo">
        <div className="hp-dois"><label className="campo-t">Nome<input value={n} data-inter-nome autoFocus spellCheck={false} onChange={(e) => setN(e.target.value)} /></label>
          <label className="campo-t">Células<CampoCel op={{ varias: 1 }} nomeDoCampo="Células" value={fx} data-inter-fx spellCheck={false} placeholder="B2:B20" onChange={(e) => setFx(e.target.value)} /></label></div>
        <Senha rotulo={tinha ? 'Senha nova (vazio: fica a mesma)' : 'Senha (opcional)'} dado="data-inter-senha" v={s} por={setS} ok={ok} />
        {tinha && !s && <label className="hp-mrc"><input type="checkbox" checked={tirar} data-inter-tirar onChange={(e) => setTirar(e.target.checked)} /><span>Tirar a senha</span></label>}
        {s && <p className="rg-sub">{AVISO}</p>}
        {erro && <p className="rg-erro" role="alert">{erro}</p>}
      </div>
    </Janela>
  );
}

/* ---------- a senha de um intervalo, na hora de mudar a célula ---------- */
export function JanelaSenhaIntervalo({ b, denovo, aoFechar }) {
  const [s, setS] = useState(''), [erro, setErro] = useState(''), [indo, setIndo] = useState(false);
  const ok = async () => { if (!s || indo) return; setIndo(true); let e; try { e = await erroDaSenha(b.intervalo.a, s); } catch (q) { e = String(q.message || q); } if (e) { setErro(e); setIndo(false); return; } P.abrirIntervalo(b.abaId, b.intervalo); aoFechar(); setTimeout(denovo, 0); };
  return (
    <Janela titulo="Desbloquear intervalo" icone="n:intervalos" aoFechar={aoFechar} classe="rg-jan hp-jan" rodape={<><span className="sp" /><button type="button" className="btn sm" onClick={aoFechar}>Cancelar</button><button type="button" className="btn sm primary" data-inter-abrir disabled={!s || indo} onClick={ok}>{indo ? 'Conferindo...' : 'Desbloquear'}</button></>}>
      <div className="janela-c rg-corpo">
        <p className="rg-sub">A célula que você quer mudar está em <b>{b.intervalo.n}</b> e pede senha. Com a senha certa, a mudança entra e a área fica livre até fechar o arquivo.</p>
        <Senha rotulo="Senha" dado="data-inter-pede" v={s} por={(t) => { setS(t); setErro(''); }} ok={ok} foco />
        {erro && <p className="rg-erro" role="alert">{erro}</p>}
      </div>
    </Janela>
  );
}
