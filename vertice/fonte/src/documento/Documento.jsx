/* Vértice Docs · Documento (v0.6.104, 1ª parte da v0.7.0): a tela do Documento.
   O editor (ProseMirror e a paginação) carrega à parte, só quando um Documento abre. Aqui ficam as folhas de fundo
   (cabeçalho, rodapé e número da página), o salvar no aparelho e o "Exportar Word". */
import { useEffect, useRef, useState } from 'react';
import { documentoDeAntigo, ehDocumentoNovo, docxDoConteudo } from './conteudo.js';
import { baixar } from '../quadro/exportar.js';
import './documento.css';

const PT = 4 / 3;

function Folhas({ ed, n }) {
  const ref = useRef(null);
  useEffect(() => {
    const caixa = ref.current;
    if (!caixa || !ed) return;
    caixa.textContent = '';
    const { pag, cab, rod, largura } = ed.geometria;
    for (let k = 0; k < n; k++) {
      const f = document.createElement('div');
      f.className = 'dc-folha';
      f.setAttribute('data-folha', String(k + 1));
      f.style.cssText = `top:${k * (pag.altura + ed.vao)}pt;width:${pag.largura}pt;height:${pag.altura}pt`;
      const c = ed.desenharBlocosFolha(cab, () => String(k + 1)); c.className = 'dc-cab'; c.style.cssText = `left:${pag.esq}pt;top:${pag.cab}pt;width:${largura}pt`;
      const r = ed.desenharBlocosFolha(rod, () => String(k + 1)); r.className = 'dc-rod'; r.style.cssText = `left:${pag.esq}pt;bottom:${pag.rod}pt;width:${largura}pt`;
      f.append(c, r);
      caixa.appendChild(f);
    }
  }, [ed, n]);
  return <div ref={ref} aria-hidden="true" />;
}

export function Documento({ arquivo, cx }) {
  const c = arquivo.conteudo;
  const novo = ehDocumentoNovo(c);
  const alvo = useRef(null);
  const [ed, setEd] = useState(null);
  const [n, setN] = useState(1);
  const [escala, setEscala] = useState(1);
  const area = useRef(null);
  const ultimo = useRef(c && c.corpo);
  const edRef = useRef(null);
  const cxRef = useRef(cx); cxRef.current = cx;

  /* documento criado antes da v0.6.104 ({ blocos }): vira um documento do Word, com o texto que houver em parágrafos */
  useEffect(() => { if (!novo) cx.aplicar({ conteudo: documentoDeAntigo(c) }, 'Documento do Word', undefined, { limparHistorico: true }); }, [novo]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!novo || !alvo.current) return undefined;
    let vivo = true, e = null;
    import('./editor.js').then((m) => {
      if (!vivo) return;
      e = m.criarEditor(alvo.current, c, {
        aoMudar: (corpo) => { ultimo.current = corpo; cxRef.current.aplicar({ 'conteudo.corpo': corpo }, 'Texto'); },
        podeEditar: () => !cxRef.current.travado && cxRef.current.pode('planilha.editar'),
        aoFolhas: (info) => { setN(info.paginas); cxRef.current.setStatus({ documento: info }); },
      });
      e.vao = m.VAO;
      edRef.current = e;
      setEd(e);
    });
    return () => { vivo = false; if (e) { e.descarregar(); e.destruir(); } edRef.current = null; };
  }, [novo, arquivo.ficha.id]); // eslint-disable-line react-hooks/exhaustive-deps

  /* o corpo mudou por fora (desfazer do app, linha do tempo, outra aba): o editor recebe o novo */
  useEffect(() => { if (ed && novo && c.corpo !== ultimo.current) { ultimo.current = c.corpo; ed.trocar(c.corpo); } }, [ed, novo, c && c.corpo]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (ed) ed.view.setProps({}); }, [ed, cx.travado]);

  useEffect(() => {
    const exportar = async () => {
      if (edRef.current) edRef.current.descarregar();
      const atual = edRef.current ? { ...c, corpo: edRef.current.corpo() } : c;
      const bytes = await docxDoConteudo(atual);
      baixar(new Blob([bytes], { type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' }), String(arquivo.ficha.nome || 'documento').replace(/[\\/:*?"<>|]/g, '_') + '.docx');
      cxRef.current.avisar('Documento salvo como Word (.docx). O que o Vértice ainda não edita foi junto, como veio.', { ic: 'check' });
    };
    cx.registrarEditor({
      trata: (id) => {
        if (id === 'arquivo.exportarWord') { exportar(); return true; }
        if (id === 'arquivo.salvar') { if (edRef.current) edRef.current.descarregar(); return false; }
        return false;
      },
      ligado: () => undefined,
    });
    const sair = (ev) => { if ((ev.type === 'pagehide' || document.visibilityState === 'hidden') && edRef.current) edRef.current.descarregar(); };
    addEventListener('pagehide', sair); document.addEventListener('visibilitychange', sair);
    return () => { cx.registrarEditor(null); removeEventListener('pagehide', sair); document.removeEventListener('visibilitychange', sair); };
  }, [arquivo.ficha.id]); // eslint-disable-line react-hooks/exhaustive-deps

  /* celular e janela estreita: a folha inteira cabe na largura (como o Word no celular), sem rolar para o lado */
  useEffect(() => {
    const a = area.current;
    if (!a || !ed) return undefined;
    const ajustar = () => setEscala(Math.min(1, Math.max(0.3, (a.clientWidth - 24) / (ed.geometria.pag.largura * PT))));
    ajustar();
    const ro = new ResizeObserver(ajustar); ro.observe(a);
    return () => ro.disconnect();
  }, [ed]);
  const g = ed && ed.geometria;
  const alturaTotal = g ? n * (g.pag.altura + ed.vao) - ed.vao : 842;
  return (
    <div ref={area} className="sup sup-docx dc-area" data-documento>
      {/* encolhe só o desenho (transform): as linhas quebram igual às do medidor, que mede sem encolher */}
      <div className="dc-moldura" style={g ? { width: g.pag.largura * PT * escala, height: alturaTotal * PT * escala } : undefined}>
      <div className="dc-papel" style={g ? { width: g.pag.largura * PT, height: alturaTotal * PT, transform: escala < 1 ? `scale(${escala})` : undefined, transformOrigin: '0 0' } : { width: 794, height: 1123 }}>
        {ed && <Folhas ed={ed} n={n} />}
        <div ref={alvo} data-dc-editor style={g ? { position: 'absolute', left: g.pag.esq * PT, top: g.topo * PT, width: g.largura * PT } : { display: 'none' }} />
        {!ed && <div className="dc-carregando">Abrindo o documento...</div>}
      </div>
      </div>
    </div>
  );
}
