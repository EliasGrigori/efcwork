/* Vértice Docs — soltar arquivos em qualquer lugar do app (v0.6.22, D-62; v0.6.225: todos os tipos e vários de uma vez).
   Excel e CSV viram planilha nova, Word vira documento novo, PDF e foto abrem a janela Importar PDF já com o arquivo.
   Vários: uma fila, um por vez, com o aviso "2 de 5" em cima. Quem já trata o arrasto (as áreas das janelas) chama preventDefault. */
import { Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react';
import { Icone } from './comum.jsx';
import { separarSoltos, trazArquivo } from '../nucleo/soltar.js';
import { lerWordNovo } from './abrirWord.jsx';
import { sobDemanda } from './sobDemanda.jsx'; /* v0.6.279 */
import { JanelaImportarPdf, destinosDoPdf } from './externos.jsx';
import { usarCopiaDoDia } from '../copia/LembreteCopia.jsx';
import './soltar.css';

const JanelaAbrirExcel = sobDemanda(() => import('./excel.jsx'), 'JanelaAbrirExcel', { janela: true });
const JanelaRestaurar = lazy(() => import('../copia/copiaUi.jsx').then((m) => ({ default: m.JanelaRestaurar })));
const JanelaAbrirCsv = lazy(() => import('./abrirCsv.jsx'));
/** Outra tela que escolheu um arquivo (ex.: um .csv na janela do Excel) manda para a mesma fila. */
export const abrirArquivos = (lista) => dispatchEvent(new CustomEvent('vt-abrir-arquivos', { detail: lista }));

export function SoltarArquivo({ cx, criarExcel, avisar, nuvem, fecharExcel }) {
  const [sobre, setSobre] = useState(false), [fila, setFila] = useState(null); /* { itens, i } */
  const conta = useRef(0), filaRef = useRef(null); filaRef.current = fila;
  const cxRef = useRef(cx); cxRef.current = cx; usarCopiaDoDia(cx.banco, cx.demo); const [volta, setVolta] = useState(null); /* v0.6.278 */
  const abrir = useCallback((lista) => {
    const cop = Array.from(lista || []).find((f) => /\.vertice$/i.test(f.name || '')); if (cop) { if (cxRef.current.demo || !cxRef.current.pode('arquivo.criar')) avisar(cxRef.current.demo ? 'Na demonstração não dá para restaurar uma cópia.' : 'Seu perfil não cria arquivos.', { ic: 'aviso' }); else setVolta(cop); return; }
    const { abrir: itens, aviso } = separarSoltos(lista);
    if (aviso) avisar(aviso, { ic: 'info', longo: true });
    if (itens.length) setFila((f) => (f ? { ...f, itens: [...f.itens, ...itens] } : { itens, i: 0 }));
  }, [avisar]);
  useEffect(() => {
    const entra = (ev) => { if (!trazArquivo(ev.dataTransfer)) return; conta.current++; setSobre(true); };
    const sai = () => { conta.current = Math.max(0, conta.current - 1); if (!conta.current) setSobre(false); };
    const sobreTela = (ev) => { if (trazArquivo(ev.dataTransfer)) { ev.preventDefault(); ev.dataTransfer.dropEffect = 'copy'; } };
    const solta = (ev) => {
      conta.current = 0; setSobre(false);
      if (!trazArquivo(ev.dataTransfer) || ev.defaultPrevented) return; /* a área de uma janela já tratou */
      ev.preventDefault(); /* nunca deixar o navegador abrir o arquivo no lugar do app */
      const lista = Array.from(ev.dataTransfer.files || []);
      if (!lista.length) return;
      const excel = !filaRef.current && document.querySelector('.fundo .janela-excel');
      if (excel) fecharExcel(); /* a janela do Excel aberta dá lugar ao que foi solto, como antes */
      else if (document.querySelector('.fundo .janela')) { avisar('Feche a janela aberta (ou solte na área marcada dela) para abrir outro arquivo.', { ic: 'info' }); return; }
      abrir(lista);
    };
    const pedido = (ev) => abrir(ev.detail);
    window.addEventListener('dragenter', entra); window.addEventListener('dragleave', sai);
    window.addEventListener('dragover', sobreTela); window.addEventListener('drop', solta); window.addEventListener('vt-abrir-arquivos', pedido);
    return () => { window.removeEventListener('dragenter', entra); window.removeEventListener('dragleave', sai); window.removeEventListener('dragover', sobreTela); window.removeEventListener('drop', solta); window.removeEventListener('vt-abrir-arquivos', pedido); };
  }, [abrir, avisar, fecharExcel]);

  const seguir = useCallback(() => setFila((f) => (f && f.i + 1 < f.itens.length ? { ...f, i: f.i + 1 } : null)), []);
  const item = fila && fila.itens[fila.i], tipo = item && item.tipo;
  /* o que barra cada tipo (perfil Visitante, demonstração, nuvem só de leitura) */
  const barrado = !item ? '' : tipo === 'pdf' || tipo === 'foto'
    ? (cx.bloqueado('arquivo.novoDocumento') || (!cx.pode('arquivo.criar') || (nuvem && nuvem.ligada && !nuvem.pode) || !destinosDoPdf().length ? 'Você não tem permissão para guardar PDF aqui.' : ''))
    : cx.bloqueado(tipo === 'word' ? 'arquivo.novoDocumento' : 'arquivo.abrir');
  useEffect(() => {
    if (!item) return undefined;
    if (barrado) { avisar(barrado, { ic: 'aviso' }); setFila(null); return undefined; }
    if (tipo !== 'word') return undefined;
    let vivo = true;
    lerWordNovo(item.arq, cxRef.current).then(() => { if (vivo) seguir(); });
    return () => { vivo = false; };
  }, [item]); // eslint-disable-line react-hooks/exhaustive-deps

  const total = fila ? fila.itens.length : 0;
  const criou = async (fazer) => { await fazer(); seguir(); };
  return (
    <>
      {volta && <Suspense fallback={null}><JanelaRestaurar arquivo={volta} cx={cx} aoFechar={() => setVolta(null)} /></Suspense>}
      {sobre && !document.querySelector('.fundo .janela') && (
        <div className="solta-tela" aria-hidden="true">
          <div className="solta-tela-c"><Icone n="importar" /><b>Solte para abrir</b><span>Excel, CSV, Word, LibreOffice, página da web, PDF ou foto de um papel. O original não muda.</span></div>
        </div>
      )}
      {item && !barrado && (
        <div data-solta-janela={tipo}>
          {total > 1 && (
            <div className="solta-fila" role="status" data-solta-fila><span><b>{fila.i + 1} de {total}</b> · {item.arq.name}</span>
              {fila.i + 1 < total && <button type="button" className="btn sm" data-solta-parar onClick={() => setFila(null)}>Parar aqui</button>}</div>
          )}
          {tipo === 'excel' && <JanelaAbrirExcel key={fila.i} arquivoInicial={item.arq} aoFechar={seguir} aoAbrir={(c, nome, original) => criou(() => criarExcel(c, nome, original))} />}
          {tipo === 'csv' && <Suspense fallback={null}><JanelaAbrirCsv key={fila.i} arquivo={item.arq} aoFechar={seguir}
            aoAbrir={(r, nome) => criou(() => cx.criarCom('planilha', nome, r.conteudo, `"{nome}" veio do CSV: ${r.linhas.toLocaleString('pt-BR')} ${r.linhas === 1 ? 'linha' : 'linhas'}.`))} /></Suspense>}
          {(tipo === 'pdf' || tipo === 'foto') && <JanelaImportarPdf key={fila.i} arquivoInicial={item.arq} cx={cx} aoFechar={(guardou) => { if (guardou && !location.hash.startsWith('#/arq/')) location.hash = '#/externos'; seguir(); }} />}
        </div>
      )}
    </>
  );
}
