/* Vértice Docs v0.6.248 — arquivo do Word, do Excel e do LibreOffice com senha para abrir: a pergunta da senha ao abrir e a janela Salvar com Senha
   (no Office, Arquivo › Informações › Proteger › Criptografar com Senha). O cofre é o nucleo/cofre.js; a senha não fica guardada. */
import { useEffect, useRef, useState } from 'react';
import { Icone, Janela } from './comum.jsx';

const cofre = () => import('../nucleo/senhaAntiga.js'), ASSINA = [0xd0, 0xcf, 0x11, 0xe0], ODF = 'mimetypeapplication/vnd.oasis';
export const Campo = ({ rotulo, dado, v, por, ok, foco }) => <label className="campo-t">{rotulo}<input type="password" autoComplete="new-password" autoFocus={foco} value={v} {...{ [dado]: true }} onChange={(e) => por(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); ok(); } }} /></label>;
/** O arquivo pede senha? (só lê o começo; o resto só se for a pasta do Office) */
export async function pedeSenha(arq) {
  const a = new Uint8Array(await arq.slice(0, 80).arrayBuffer()), ole = ASSINA.every((x, i) => a[i] === x), odf = a[0] === 0x50 && a[1] === 0x4b && String.fromCharCode(...a.slice(30)).startsWith(ODF); if (!ole && !odf) return false;
  const C = await cofre(), b = new Uint8Array(await arq.arrayBuffer()), t = await C.senhaDe(b); return !!t && !(t === 'xls' && C.abrirXlsSemPerguntar(b)); /* v0.6.252: .xls, .doc e .ods */
}

/** A senha do arquivo: dentro de uma janela que já existe (abrir Excel) ou na JanelaSenha. aoAbrir(arquivo já aberto) */
export function PedirSenha({ arq, aoAbrir, refOk }) {
  const [s, setS] = useState(''), [erro, setErro] = useState(''), [indo, setIndo] = useState(false), vivo = useRef(true); useEffect(() => () => { vivo.current = false; }, []);
  const ok = async () => {
    if (indo) return; if (!s) { setErro('Digite a senha do arquivo.'); return; } setIndo(true); setErro('');
    try { const C = await cofre(), b = await C.abrirComSenha(new Uint8Array(await arq.arrayBuffer()), s); if (vivo.current) { const f = new File([b], arq.name, { type: arq.type }); f.vtSenha = true; aoAbrir(f); }; } catch (e) { if (!vivo.current) return; setIndo(false); setErro(e && e.constructor && e.message === 'Senha errada.' ? 'Senha errada. Confira as maiúsculas e tente de novo.' : (e && e.message) || String(e)); }
  };
  if (refOk) refOk.current = ok;
  return (
    <div className="senha-arq" data-senha-arquivo>
      <p><b>"{arq.name}"</b> tem senha para abrir.</p>
      <Campo rotulo="Senha" dado="data-arq-senha" v={s} por={(t) => { setS(t); setErro(''); }} ok={ok} foco />
      {erro && <p className="rg-erro" role="alert">{erro}</p>}
      {indo && <p className="sub" role="status">Abrindo o cofre…</p>}
      <p className="sub">A senha não fica guardada. A cópia aberta fica no Vértice sem ela; o arquivo original não muda.</p>
    </div>
  );
}
function JanelaSenha({ arq, aoAbrir, aoFechar }) {
  const r = useRef(null);
  return <Janela titulo="Arquivo com senha" icone="cadeado" aoFechar={aoFechar} classe="rg-jan senha-jan" rodape={<><span className="sp" /><button type="button" className="btn sm" onClick={aoFechar}>Cancelar</button><button type="button" className="btn sm primary" data-arq-senha-ok onClick={() => r.current && r.current()}>Abrir</button></>}><div className="janela-c rg-corpo"><PedirSenha arq={arq} aoAbrir={(a) => { aoAbrir(a); aoFechar(); }} refOk={r} /></div></Janela>;
}
/** Devolve o arquivo pronto para ler: o mesmo, se não tem senha; aberto, se a pessoa deu a senha certa; null, se desistiu. */
export async function destravar(arq, cx) {
  if (!(await pedeSenha(arq))) return arq;
  return new Promise((ok) => { let feito = null; const Dentro = ({ aoFechar }) => { useEffect(() => () => { setTimeout(() => ok(feito), 0); }, []); return <JanelaSenha arq={arq} aoAbrir={(a) => { feito = a; }} aoFechar={aoFechar} />; }; cx.perguntar({ Componente: Dentro, props: {} }); });
}

/** Salvar com Senha. oque: 'a planilha' | 'o documento' · programa: 'Excel' | 'Word' · aoSalvar(senha) → promessa */
export function JanelaSalvarSenha({ oque, programa, aoSalvar, aoFechar }) {
  const [s, setS] = useState(''), [s2, setS2] = useState(''), [erro, setErro] = useState(''), [indo, setIndo] = useState(false), dif = !!s2 && s !== s2;
  const ok = async () => { if (indo) return; if (!s) { setErro('Digite uma senha.'); return; } if (s.length > 255) { setErro('A senha pode ter até 255 letras.'); return; } if (s !== s2) { setErro('As duas senhas estão diferentes.'); return; } setIndo(true); try { await aoSalvar(s); aoFechar(); } catch (e) { setIndo(false); setErro((e && e.message) || String(e)); } };
  return (
    <Janela titulo="Salvar com Senha" icone="cadeado" aoFechar={aoFechar} classe="rg-jan senha-jan" rodape={<><span className="sp" /><button type="button" className="btn sm" onClick={aoFechar}>Cancelar</button><button type="button" className="btn sm primary" data-salvar-senha-ok disabled={indo} onClick={ok}>{indo ? 'Salvando…' : 'Salvar'}</button></>}>
      <div className="janela-c rg-corpo" data-salvar-senha>
        <p className="rg-sub">Baixa {oque} como arquivo do {programa} que só abre com a senha.</p>
        <div className="senha-duas"><Campo rotulo="Senha" dado="data-senha-1" v={s} por={(t) => { setS(t); setErro(''); }} ok={ok} foco /><Campo rotulo="Repita a senha" dado="data-senha-2" v={s2} por={(t) => { setS2(t); setErro(''); }} ok={ok} /></div>
        {(erro || dif) && <p className="rg-erro" role="alert">{erro || 'As duas senhas estão diferentes.'}</p>}
        <p className="senha-aviso"><Icone n="aviso" /><span>Guarde bem a senha: sem ela, ninguém abre o arquivo, nem o Vértice nem o {programa}. Aqui no Vértice, {oque} continua sem senha.</span></p>
      </div>
    </Janela>
  );
}
