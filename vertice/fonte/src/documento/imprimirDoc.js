/* Vértice Docs · Documento (v0.6.106, 3ª parte da v0.7.0): imprimir e salvar em PDF com as mesmas folhas da tela.
   As folhas montadas pelo editor (folhasParaImprimir) entram no próprio app, escondidas na tela; na impressão só elas aparecem,
   uma por página, no tamanho do papel do documento (A4, Carta, paisagem...). O PDF sai pela mesma janela, em "Salvar como PDF"
   (escolha do Elias em 02/12/2026): assim a letra é a mesma da tela e o texto do PDF dá para pesquisar. */

let limparAnterior = null;

/** monta e chama a janela de imprimir; devolve quando a janela foi chamada */
export async function imprimirFolhas({ raiz, largura, altura, papeis = null }, titulo) {
  if (limparAnterior) limparAnterior();
  const st = document.createElement('style');
  st.setAttribute('data-dc-imprimir', '');
  st.textContent = `@media screen { .dc-imprimir { display: none !important; } }
@media print {
  @page { size: ${largura}pt ${altura}pt; margin: 0; }
  html, body { margin: 0 !important; padding: 0 !important; background: #fff !important; height: auto !important; min-height: 0 !important; overflow: visible !important; }
  body > *:not(.dc-imprimir) { display: none !important; }
  .dc-imprimir { display: block !important; }
  .dc-imprimir .dc-pg { break-after: page; page-break-after: always; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  .dc-imprimir .dc-pg:last-child { break-after: auto; page-break-after: auto; }
${(papeis || []).map(([k, p], i) => `  @page pg${i} { size: ${p.largura}pt ${p.altura}pt; margin: 0; }\n  .dc-imprimir .dc-pg[data-papel="${k}"] { page: pg${i}; }`).join('\n')}
}`; /* v0.6.139: cada folha no papel da sua seção (página com nome, como o Word imprime a seção em paisagem) */
  document.head.appendChild(st);
  document.body.appendChild(raiz);
  const tituloAntes = document.title;
  /* o nome que a janela sugere para o PDF é o título da página */
  document.title = String(titulo || 'Documento').replace(/[\\/:*?"<>|]/g, '_');
  await Promise.all([...raiz.querySelectorAll('img')].map((im) => (im.decode ? im.decode().catch(() => {}) : null)));
  if (document.fonts && document.fonts.ready) await document.fonts.ready;
  (await import('./flutuantesNoPapel.js')).acertarFlutuantes(raiz); /* v0.6.157: as caixas ligadas na impressão; v0.6.280: e os desenhos de parágrafo que quebra de folha */
  (await import('./numeraisDoc.js')).numeraisNaFolha(raiz); /* v0.6.169: Numerais (Hindi) também no papel */
  const limpar = () => { raiz.remove(); st.remove(); document.title = tituloAntes; removeEventListener('afterprint', limpar); limparAnterior = null; };
  limparAnterior = limpar;
  addEventListener('afterprint', limpar);
  window.print();
}
