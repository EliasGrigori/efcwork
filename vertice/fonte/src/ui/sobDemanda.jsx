/* Vértice Docs v0.6.279 (0.8.75) — as telas grandes (os três editores, o abrir do Excel, os pedidos do Cwork) só entram quando alguém usa.
   Depois que a primeira tela aparece, elas chegam de mansinho, com o app parado; e quem já chegou aparece na hora, sem piscar. */
import { useEffect, useState } from 'react';
import { Icone } from './comum.jsx';

const FILA = [];
/** importar: () => import('...'); nome: o componente; antes: chega sozinha com o app parado. nada: não mostra nada enquanto espera nem se falhar, e tenta de novo sozinha; janela: não mostra nada enquanto espera e, se falhar, diz numa janela. */
export function sobDemanda(importar, nome, { antes = false, nada = false, janela = false } = {}) {
  let C = null, vindo = null;
  const carregar = () => vindo || (vindo = importar().then((m) => { C = m[nome]; return C; }, (e) => { vindo = null; throw e; }));
  function Tela(props) {
    const [, redesenhar] = useState(0), [falhou, setFalhou] = useState(false), [demora, setDemora] = useState(false), pronto = !!C;
    useEffect(() => { if (pronto || falhou) return undefined; let vivo = true; const t = setTimeout(() => { if (vivo) setDemora(true); }, 400); carregar().then(() => { if (vivo) redesenhar((n) => n + 1); }, () => { if (vivo) setFalhou(true); }); return () => { vivo = false; clearTimeout(t); }; }, [pronto, falhou]);
    useEffect(() => { if (!falhou || !nada) return undefined; const t = setTimeout(() => setFalhou(false), 3000); return () => clearTimeout(t); }, [falhou]);
    if (C) return <C {...props} />; if (nada || (janela && !falhou)) return null;
    if (falhou) return <div className={janela ? 'fundo protecao-j' : 'pagina protecao'} role="alert" data-sob-demanda-falhou><section className="rg-cartao protecao-c"><Icone n="aviso" /><div><b>Esta parte do Vértice não carregou.</b><p>Confira a internet e tente de novo. Seus arquivos estão guardados.</p></div><div className="protecao-b">{janela && props.aoFechar && <button type="button" className="btn sm" onClick={() => props.aoFechar()}>Fechar</button>}<button type="button" className="btn sm primary" onClick={() => setFalhou(false)}>Tentar de novo</button></div></section></div>;
    return <div className="pagina" aria-busy="true">{demora && <p className="abrindo-arq" role="status">Abrindo…</p>}</div>;
  }
  Tela.carregar = carregar; if (antes) FILA.push(carregar); return Tela;
}

/** Uma por vez, com o app parado. Em internet que a pessoa paga por dado (economia ligada), espera o uso. */
export function adiantarTelas() {
  if (typeof navigator !== 'undefined' && navigator.connection && navigator.connection.saveData) return;
  const quando = (f) => (typeof requestIdleCallback === 'function' ? requestIdleCallback(f, { timeout: 4000 }) : setTimeout(f, 300)); let i = 0;
  const proxima = () => { if (i < FILA.length) quando(() => { FILA[i++]().catch(() => {}).then(proxima); }); }; setTimeout(proxima, 700);
}
