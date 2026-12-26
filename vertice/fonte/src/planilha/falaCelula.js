/* Vértice Docs · Planilha (v0.6.281): o que o leitor de tela fala ao andar pela grade. A grade é um desenho; sem isto, a seta mudava de
   célula e o leitor ficava calado. Fala o endereço, o que se vê na célula, e se tem fórmula ou comentário; com várias, a faixa. */
import { useEffect, useRef } from 'react';
import { anunciar } from '../ui/acessivel.js';
import { falaDaCelula } from './falaTexto.js';

export function usarFalaDaCelula(dados, chave) {
  const antes = useRef(null);
  useEffect(() => {
    if (antes.current === null) { antes.current = chave; return; }
    if (antes.current === chave) return;
    antes.current = chave;
    const a = document.activeElement; if (a && a.classList && a.classList.contains('pl-cap')) anunciar(falaDaCelula(dados()));
  }, [chave]); // eslint-disable-line react-hooks/exhaustive-deps
}
