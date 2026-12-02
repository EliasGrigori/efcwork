/* Vértice Docs v0.6.103 (item 10 do pacote de 01/12): peças pequenas da tela principal, tiradas do App.jsx sem mudar nada
   (o App.jsx estava com 799 linhas, a uma do limite de 800). */
import { useEffect, useRef, useState } from 'react';
import { pwa } from '../nucleo/pwa.js';
import { normalizarQuadro } from '../quadro/modelo.js';
import { normalizarPlanilha } from '../planilha/modelo.js';
import { Icone } from './comum.jsx';

/* v0.6.20 (R5): nas telas de lista o título grande fica na página; a barra de cima mostra o caminho */
export const TRILHA = { '': '', planilha: 'Meus arquivos', docx: 'Meus arquivos', postits: 'Meus arquivos', internos: 'Organizar', pastas: 'Organizar', externos: 'Organizar', lixeira: '' };
export const TITULOS = { '': 'Início', planilha: 'Planilhas', docx: 'Documentos', postits: 'Quadros', lixeira: 'Lixeira', pastas: 'Pastas', externos: 'Documentos externos', internos: 'Documentos internos' };

export function usePwa() {
  const [, tick] = useState(0);
  useEffect(() => {
    const f = () => tick((n) => n + 1);
    pwa.ouvintes.add(f);
    return () => pwa.ouvintes.delete(f);
  }, []);
  return pwa;
}

export const abrirConteudo = (ficha, conteudo) => (ficha.tipo === 'postits' ? normalizarQuadro(conteudo) : ficha.tipo === 'planilha' ? normalizarPlanilha(conteudo) : conteudo);

/* v0.4.9: alça do menu escondido. Fina por padrão; ao chegar o mouse (ou ao tocar) sai para fora e mostra a seta;
   dá para puxar para a direita ou só tocar. */
export function AlcaMenu({ aoAbrir }) {
  const [puxa, setPuxa] = useState(false);
  const ini = useRef(null);
  const solta = () => { ini.current = null; setPuxa(false); };
  return (
    <button type="button" className={'menu-alca' + (puxa ? ' puxa' : '')} data-menu-alca aria-label="Mostrar o menu lateral" title="Mostrar o menu lateral (toque ou puxe para a direita)"
      onClick={aoAbrir}
      onPointerDown={(ev) => { ini.current = ev.clientX; setPuxa(true); try { ev.currentTarget.setPointerCapture(ev.pointerId); } catch { /* sem captura */ } }}
      onPointerMove={(ev) => { if (ini.current != null && ev.clientX - ini.current > 28) { solta(); aoAbrir(); } }}
      onPointerUp={solta} onPointerCancel={solta}>
      <Icone n="chevronDir" />
    </button>
  );
}
