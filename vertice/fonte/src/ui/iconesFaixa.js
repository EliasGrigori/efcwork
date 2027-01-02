/* EFCdocs — ícones novos da faixa (v0.6.2; desenhados na proposta da v0.6.1).
   Regras: grade 24, área útil 3,5–20,5, traço 1,6 com pontas e cantos redondos, cantos de 2 px nos quadros,
   uma só espessura em todos; "t" = parte com toque de cor (preenchimento suave), "f" = ponto cheio,
   "barra" = faixa de cor (cor da fonte / preenchimento). Um ícone diferente para cada botão. */
const FOLHA = 'M13.5 3.5H7A1.5 1.5 0 0 0 5.5 5v14A1.5 1.5 0 0 0 7 20.5h10a1.5 1.5 0 0 0 1.5-1.5V8.5z';
const DOBRA = 'M13.5 3.5v5h5';
const JAN = '<rect x="3.5" y="4.5" width="17" height="15" rx="2"/>';
const CANTOS = '<path d="M4 8.5V4h4.5M15.5 4H20v4.5M20 15.5V20h-4.5M8.5 20H4v-4.5"/>';

export const NOVOS = {
  envelopesMala: '<rect x="3.5" y="6" width="17" height="12" rx="1.5"/><path d="M5.5 8.5h3.5"/><path class="t" d="M10.5 12.5h6.5M10.5 15h5"/>', /* v0.6.164 (0.7.9c) */
  etiquetasMala: '<rect x="4.5" y="3.5" width="15" height="17" rx="1.5"/><rect class="t" x="6.5" y="6" width="5" height="3" rx="0.6"/><rect class="t" x="12.5" y="6" width="5" height="3" rx="0.6"/><rect x="6.5" y="10.5" width="5" height="3" rx="0.6"/><rect x="12.5" y="10.5" width="5" height="3" rx="0.6"/><rect x="6.5" y="15" width="5" height="3" rx="0.6"/><rect x="12.5" y="15" width="5" height="3" rx="0.6"/>',
  atualizarEtiquetas: '<rect x="3.5" y="4.5" width="7" height="5" rx="1"/><rect class="t" x="13.5" y="4.5" width="7" height="5" rx="1"/><rect class="t" x="13.5" y="14.5" width="7" height="5" rx="1"/><path d="M10.5 7h3M7 9.5v7.5h6.5"/>',
  iniciarMala: '<path d="M4 7.5l8 5 8-5"/><rect x="3.5" y="5.5" width="17" height="13" rx="2"/><path class="t" d="M15.5 15.5h3.5M17.25 13.75v3.5"/>', /* v0.6.162 a v0.6.164 (0.7.9): Correspondências */
  destinatariosMala: '<circle cx="9" cy="8.5" r="3"/><path d="M3.5 19a5.5 5.5 0 0 1 11 0"/><path class="t" d="M15 7.5h5.5M15 11h5.5M16.5 14.5h4"/>',
  novaListaMala: '<rect x="3.5" y="4.5" width="13" height="15" rx="2"/><path d="M6.5 9h7M6.5 12.5h7M6.5 16h4"/><path class="t" d="M18.5 13v6M15.5 16h6"/>',
  usarListaMala: '<rect x="3.5" y="4.5" width="17" height="15" rx="2"/><path d="M3.5 9.5h17M9 9.5v10"/><path class="t" d="M12 14.5h6"/>',
  editarListaMala: '<path d="M4 6.5h10M4 11h10M4 15.5h6"/><path class="t" d="M14.5 19.5l1-3.5 4.5-4.5 2.5 2.5-4.5 4.5z"/>',
  realcarMala: '<rect class="t" x="3.5" y="8.5" width="17" height="7" rx="1.5"/><path d="M7 12h10"/>',
  blocoEndereco: '<rect x="3.5" y="5.5" width="17" height="13" rx="2"/><path class="t" d="M9.5 11h7M9.5 13.5h7M9.5 16h4"/><path d="M6 8.5h3"/>',
  saudacaoMala: '<path d="M4 8.5h16M4 12.5h11"/><path class="t" d="M4 16.5h6l-1.5 2.5"/>',
  campoMala: '<path d="M8 7l-4 5 4 5M16 7l4 5-4 5"/><path class="t" d="M10 12h4"/>',
  coincidirMala: '<path d="M4 7h6M4 12h6M4 17h6M14 7h6M14 12h6M14 17h6"/><path class="t" d="M10 7l4 5M10 12l4-5M10 17h4"/>',
  regrasMala: '<path d="M5 5.5h14v4H5z"/><path d="M12 9.5v3M8 12.5h8M8 12.5v3M16 12.5v3"/><rect class="t" x="5.5" y="15.5" width="5" height="4" rx="1"/><rect class="t" x="13.5" y="15.5" width="5" height="4" rx="1"/>',
  visualizarMala: '<path d="M3.5 12s3-6 8.5-6 8.5 6 8.5 6-3 6-8.5 6-8.5-6-8.5-6z"/><circle class="t" cx="12" cy="12" r="2.8"/>',
  primeiroMala: '<path d="M6.5 6v12"/><path class="t" d="M17.5 6v12l-8-6z"/>',
  anteriorMala: '<path class="t" d="M15.5 6v12l-8-6z"/>',
  proximoMala: '<path class="t" d="M8.5 6v12l8-6z"/>',
  ultimoMala: '<path d="M17.5 6v12"/><path class="t" d="M6.5 6v12l8-6z"/>',
  localizarMala: '<circle cx="9" cy="8.5" r="3"/><path d="M3.5 19a5.5 5.5 0 0 1 8-4.9"/><circle class="t" cx="16" cy="15" r="3"/><path d="M18.2 17.2l2.3 2.3"/>',
  verificarMala: '<rect x="3.5" y="5.5" width="17" height="13" rx="2"/><path d="M4 7.5l8 5 8-5"/><path class="t" d="M14.5 16l1.8 1.8 3.2-3.3"/>',
  concluirMala: '<rect x="6.5" y="3.5" width="12" height="15" rx="2"/><path d="M4 7v12.5a1.5 1.5 0 0 0 1.5 1.5H15"/><path class="t" d="M9.5 11l2 2 3.5-3.8"/>',
  equacao: '<path d="M5 7.5h14"/><path d="M9.5 7.5v11"/><path class="t" d="M15 7.5v9.5a1.5 1.5 0 0 0 2.5 1"/>', /* v0.6.165 (0.8.0a): Equação */
  simbolosEq: '<path class="t" d="M4 12c0-2.2 1.6-3.5 3.5-3.5 3.5 0 5.5 7 9 7 1.9 0 3.5-1.3 3.5-3.5s-1.6-3.5-3.5-3.5c-3.5 0-5.5 7-9 7C5.6 15.5 4 14.2 4 12z"/>',
  fracaoEq: '<rect x="8.5" y="3.5" width="7" height="6" rx="1"/><path class="t" d="M5 12h14"/><rect x="8.5" y="14.5" width="7" height="6" rx="1"/>',
  indiceEq: '<rect x="4.5" y="9.5" width="9" height="10" rx="1"/><rect class="t" x="15.5" y="4.5" width="5" height="5" rx="1"/>',
  radicalEq: '<path d="M3.5 13l2.5-1.5 3 7 4-14.5h7.5"/><rect class="t" x="13" y="9" width="6" height="7" rx="1"/>',
  integralEq: '<path d="M13.5 4.5c-1.5-1-3.5-.5-3.8 1.6L8.3 18c-.3 2.1-2.3 2.6-3.8 1.6"/><rect class="t" x="14" y="9" width="6" height="7" rx="1"/>',
  operadorGrandeEq: '<path d="M15.5 5h-10l6 7-6 7h10"/><rect class="t" x="16.5" y="9" width="4" height="6" rx="1"/>',
  colcheteEq: '<path d="M8 4c-3 3-3 13 0 16M16 4c3 3 3 13 0 16"/><rect class="t" x="9.5" y="8.5" width="5" height="7" rx="1"/>',
  funcaoEq: '<path d="M11 4.5c-2 0-2.5 1.5-2.7 3L7 19.5M5.5 10h5"/><path class="t" d="M14 8c-1.5 2-1.5 6 0 8M19 8c1.5 2 1.5 6 0 8"/>',
  acentoEq: '<rect x="7.5" y="10.5" width="9" height="9" rx="1"/><path class="t" d="M8.5 7l3.5-3 3.5 3"/>',
  limiteEq: '<path d="M5 5v9M8.5 8v6M11.5 14V8M11.5 9.5c.5-1 3.5-1.5 3.5 1v3.5M15 10.5c.5-1 3.5-1.5 3.5 1v2.5"/><path class="t" d="M6 18.5h11M15 16.5l2 2-2 2"/>',
  operadorEq: '<path d="M4 15h14M15 12l3 3-3 3"/><rect class="t" x="8" y="4.5" width="6" height="5" rx="1"/>',
  matrizEq: '<path d="M6 4H4v16h2M18 4h2v16h-2"/><rect class="t" x="7.5" y="7" width="3.5" height="3.5" rx=".5"/><rect x="13" y="7" width="3.5" height="3.5" rx=".5"/><rect x="7.5" y="13.5" width="3.5" height="3.5" rx=".5"/><rect class="t" x="13" y="13.5" width="3.5" height="3.5" rx=".5"/>',
  exibicaoEq: '<path d="M4 5h16M4 19h16"/><rect class="t" x="7.5" y="8.5" width="9" height="7" rx="1"/>',
  justificarEq: '<path d="M4 5h16M4 19h16M16 12h4"/><rect class="t" x="4" y="8.5" width="9" height="7" rx="1"/>',
  smartArt: '<rect x="3.5" y="4" width="7" height="5" rx="1.2"/><rect class="t" x="13.5" y="4" width="7" height="5" rx="1.2"/><rect x="8.5" y="15" width="7" height="5" rx="1.2"/><path d="M7 9v3h10V9M12 12v3"/>', /* v0.6.167 (0.8.0c): SmartArt e WordArt */
  adicionarFormaSa: '<rect x="3.5" y="7" width="9" height="10" rx="1.5"/><path class="t" d="M17.5 8.5v7M14 12h7"/>',
  promoverSa: '<path d="M9 7l-4 5 4 5"/><path class="t" d="M5 12h9"/><path d="M15 7h5M17 12h3M15 17h5"/>',
  rebaixarSa: '<path d="M10 7l4 5-4 5"/><path class="t" d="M5 12h9"/><path d="M17 7h3M17 12h3M17 17h3"/>',
  painelTextoSa: '<rect x="3.5" y="4.5" width="17" height="15" rx="2"/><path d="M9.5 4.5v15"/><path class="t" d="M5.5 8.5h2M5.5 12h2M12 8.5h6M12 12h6M12 15.5h4"/>',
  layoutsSa: '<rect x="3.5" y="4.5" width="7.5" height="6.5" rx="1.2"/><rect class="t" x="13" y="4.5" width="7.5" height="6.5" rx="1.2"/><rect x="3.5" y="13" width="7.5" height="6.5" rx="1.2"/><rect x="13" y="13" width="7.5" height="6.5" rx="1.2"/>',
  coresSa: '<circle cx="9" cy="9" r="4.5"/><circle class="t" cx="15" cy="9" r="4.5"/><circle cx="12" cy="15" r="4.5"/>',
  redefinirSa: '<path d="M5 12a7 7 0 1 0 2.1-5"/><path class="t" d="M5 4.5V9h4.5"/>',
  wordArt: '<path d="M5 19L11 4.5h2L19 19"/><path class="t" d="M7.8 13.5h8.4"/>',
  preenchimentoTexto: '<path d="M6 16L10.5 5h1L16 16"/><path d="M7.6 12h6.8"/><rect class="t" x="4" y="18" width="16" height="2.5" rx=".8"/>',
  contornoTexto: '<path d="M6 16L10.5 5h1L16 16" stroke-dasharray="2 1.5"/><path d="M7.6 12h6.8"/><rect class="t" x="4" y="18" width="16" height="2.5" rx=".8"/>',
  transformarWa: '<path d="M4 15c3-6 13-6 16 0"/><path class="t" d="M8 18.5c2.3-2.4 5.7-2.4 8 0"/><path d="M9 9l1.5-3.5h1L13 9"/>',
  /* v0.6.168 (0.8.0d): a aba Desenhar */
  selecionarTinta: '<path d="M6 4l11 7.5-5 1.2 2.8 5.3-2 1-2.8-5.3L6 17z"/>',
  lacoTinta: '<path d="M12 5c4.5 0 8 2 8 4.5S16.5 14 12 14 4 12 4 9.5 7.5 5 12 5z" stroke-dasharray="2.2 2"/><path class="t" d="M7 13c-1 2 0 4 2 4.5s2 2 1 3.5"/>',
  borrachaTinta: '<path d="M14.5 4.5l5 5-8.5 8.5H6.5l-3-3z"/><path class="t" d="M9 10l5 5"/><path d="M11 18h9"/>',
  canetaTinta: '<path d="M15 4l5 5-10 10-6 1 1-6z"/><path class="t" d="M13 6l5 5"/>',
  lapisTinta: '<path d="M16 3.5l4.5 4.5L9 19.5 3.5 20.5l1-5.5z"/><path class="t" d="M4.5 15l4.5 4.5"/>',
  marcaTexto: '<path d="M14 3l7 7-6 6-7-7z"/><path d="M8 9l7 7-2 2H9l-3-3v-4z"/><path class="t" d="M3 21h8"/>',
  adicionarCaneta: '<path d="M13 6l5 5-8 8-5 1 1-5z"/><path class="t" d="M18 2.5v6M15 5.5h6"/>',
  tintaParaForma: '<path d="M3.5 15c2-5 5.5-6 7-3s-1 6-3 5"/><path class="t" d="M14 9h7v7h-7z"/>',
  telaDesenho: '<rect x="3" y="5" width="18" height="14" rx="1.5" stroke-dasharray="2.5 2"/><path class="t" d="M7 15c2-4 4-4 5-2s3 2 5-2"/>',
  repeticaoTinta: '<path d="M4 12a8 8 0 1 0 2.4-5.7"/><path d="M4 4.5V9h4.5"/><path class="t" d="M10 9l5 3-5 3z"/>',
  ocultarTinta: '<path d="M14 5l5 5-8.5 8.5-5 1 1-5z"/><path class="t" d="M3.5 3.5l17 17"/>',
  /* v0.6.169 (0.8.1a) */
  reduzirPagina: '<path d="M6 3h8l4 4v6"/><path d="M14 3v4h4"/><path d="M6 3v18h6"/><path class="t" d="M15 15v6M12.5 18.5 15 21l2.5-2.5"/>',
  efeitosTema: '<rect x="4" y="5" width="11" height="9" rx="1.5"/><path class="t" d="M7 17h10a2 2 0 0 0 2-2V8"/><path d="M17.5 3.5l.5 1.5 1.5.5-1.5.5-.5 1.5-.5-1.5L15.5 5l1.5-.5z"/>',
  /* v0.6.170 (0.8.1b) */
  novaJanela: '<rect x="3.5" y="6.5" width="13" height="12" rx="1.5"/><path d="M3.5 9.5h13"/><path class="t" d="M19.5 3v5M17 5.5h5"/>',
  organizarTudo: '<rect x="4" y="3.5" width="16" height="7.5" rx="1.2"/><rect class="t" x="4" y="13" width="16" height="7.5" rx="1.2"/>',
  alternarJanelas: '<rect x="3.5" y="9" width="11" height="9.5" rx="1.2"/><path d="M8 6h11.5v9"/><path class="t" d="M16 21l2.5-2.5L21 21"/>',
  leituraAvancada: '<path d="M12 6.5C10 5 7 4.5 3.5 5v13c3.5-.5 6.5 0 8.5 1.5 2-1.5 5-2 8.5-1.5V5C17 4.5 14 5 12 6.5z"/><path class="t" d="M12 6.5v13"/><path d="M6 9.5h3.5M6 12.5h3.5M14.5 9.5H18"/>',
  larguraColunaLeitura: '<path d="M8 4v16M16 4v16"/><path class="t" d="M2.5 12h3.5M4 10.5 2.5 12 4 13.5M21.5 12H18M20 10.5l1.5 1.5-1.5 1.5"/><path d="M10.5 8h3M10.5 11h3M10.5 14h3"/>',
  focoLinha: '<rect x="3.5" y="4" width="17" height="16" rx="1.5"/><path class="t" d="M3.5 10h17M3.5 14h17"/><path d="M6.5 12h11"/>',
  espacoTexto: '<path d="M4 17l3.5-10L11 17M5.3 13.5h4.4"/><path class="t" d="M13 12h7.5M14.5 10.5 13 12l1.5 1.5M19 10.5l1.5 1.5-1.5 1.5"/>',
  silabas: '<path d="M3 15.5h4.5M9.75 15.5h4.5M16.5 15.5H21"/><circle class="f" cx="8.6" cy="15.5" r="1"/><circle class="f" cx="15.4" cy="15.5" r="1"/><path class="t" d="M4 8.5h16"/>',
  fecharLeitura: '<path d="M12 6.5C10 5 7 4.5 3.5 5v13c3.5-.5 6.5 0 8.5 1.5V6.5z"/><path class="t" d="M15 9l6 6M21 9l-6 6"/>',
  recuperarDoc: '<path d="M7 3h7l4 4v4"/><path d="M14 3v4h4"/><path d="M7 3v18h4"/><path class="t" d="M14 17.5a3.5 3.5 0 1 0 1-2.5M14 13v2.5h2.5"/>',
  gerenciarDoc: '<path d="M6 3h8l4 4v5"/><path d="M14 3v4h4"/><path d="M6 3v18h6"/><circle class="t" cx="17" cy="17" r="2.2"/><path class="t" d="M17 13v1.6M17 19.4V21M13 17h1.6M19.4 17H21"/>',
  /* v0.6.171 (0.8.1c) */
  removerFundo: '<rect x="3.5" y="4" width="17" height="16" rx="1.5" stroke-dasharray="2.2 2"/><path d="M8.5 20c0-3.2 1.6-5 3.5-5s3.5 1.8 3.5 5"/><circle cx="12" cy="10.5" r="2.6"/><path class="t" d="M16.5 4.5l3 3M19.5 4.5l-3 3"/>',
  marcarManter: '<path d="M4 20l3.2-.8L18.5 7.9a1.9 1.9 0 0 0-2.7-2.7L4.6 16.5z"/><path class="t" d="M14.5 19.5h6M17.5 16.5v6"/>',
  marcarRemover: '<path d="M4 20l3.2-.8L18.5 7.9a1.9 1.9 0 0 0-2.7-2.7L4.6 16.5z"/><path class="t" d="M14.5 19.5h6"/>',
  unicodeEq: '<path d="M5 18L11 6M4 14h5"/><path class="t" d="M13 8.5v4a2.5 2.5 0 0 0 5 0v-4"/><path d="M14 18h6"/>',
  latexEq: '<path d="M4 6v9h4"/><path class="t" d="M9 7l2 5 2-5"/><path d="M13 13h7M16.5 13v6M14 19h5"/>',
  converterEq: '<path d="M5 9h11l-3-3M19 15H8l3 3"/><rect class="t" x="16.5" y="6.5" width="3" height="5" rx=".8"/>',
  textoNormalEq: '<path d="M4 17l3-9 3 9M5 14.5h4"/><path class="t" d="M12.5 8v9M12.5 12.5c1-1.5 4.5-1.5 4.5 1.5s-3.5 3-4.5 1.5"/><path d="M21 13c-.6-1-3.5-1-3.5 1.5s2.9 2.5 3.5 1.5"/>',
  numeroEq: '<path d="M4 12h8"/><rect x="3.5" y="7" width="9" height="10" rx="1"/><path class="t" d="M16 8c-1.3 2-1.3 6 0 8M20.5 8c1.3 2 1.3 6 0 8M18 10v4"/>',
  comandosEq: '<rect x="4.5" y="4.5" width="9" height="9" rx="1"/><path class="t" d="M15 12.5h5M15 16h5M15 19.5h5"/>',
  dividir: '<rect x="3.5" y="4.5" width="17" height="15" rx="2"/><path class="t" d="M3.5 12h17"/><path d="M7 8h7M7 15.5h9"/>', /* v0.6.161 (0.7.8c): Janela, Fala, Acessibilidade e Verificar */
  verLadoALado: '<path d="M3.5 5.5h7.5v13H3.5zM13 5.5h7.5v13H13z"/><path class="t" d="M5.5 9h3.5M5.5 12h3.5M15 9h3.5M15 12h3.5"/>',
  rolagemSinc: '<path d="M6.5 4.5v15M17.5 4.5v15"/><path class="t" d="M4.5 8l2-2.5 2 2.5M15.5 8l2-2.5 2 2.5M4.5 16l2 2.5 2-2.5M15.5 16l2 2.5 2-2.5"/>',
  redefinirJanela: '<rect x="3.5" y="5.5" width="17" height="13" rx="2"/><path d="M12 5.5v13"/><path class="t" d="M6.5 12h3M14.5 12h3M8.5 10.5L10 12l-1.5 1.5M15.5 10.5L14 12l1.5 1.5"/>',
  lerVoz: '<path d="M4.5 9.5h3l4-3.5v12l-4-3.5h-3z"/><path class="t" d="M15 9a4 4 0 0 1 0 6M17.5 6.5a7.5 7.5 0 0 1 0 11"/>',
  acessibilidade: '<circle cx="12" cy="12" r="8.5"/><circle class="f" cx="12" cy="7.8" r="1.2"/><path class="t" d="M7.5 10.5l4.5 1 4.5-1M12 11.5v3M12 14.5l-2 3.5M12 14.5l2 3.5"/>',
  inspecionar: '<path d="M6.5 3.5h7l4 4v4"/><path d="M6.5 3.5v17h5"/><circle class="t" cx="15.5" cy="16" r="3"/><path d="M17.7 18.2l2.3 2.3"/>',
  compatibilidade: '<rect x="3.5" y="5" width="9" height="11" rx="1.5"/><rect class="t" x="11.5" y="8" width="9" height="11" rx="1.5"/><path d="M14 13.5l1.5 1.5 3-3"/>',
  maisOpcoes: '<circle cx="6" cy="12" r="1.3"/><circle class="f" cx="12" cy="12" r="1.3"/><circle cx="18" cy="12" r="1.3"/>', /* v0.6.156 (0.7.7c): Estilos e Design */
  novoEstilo: '<path d="M5 18.5l4.5-13 4.5 13M6.6 14h5.8"/><path class="t" d="M17.5 13v6M14.5 16h6"/>',
  inspetorEstilo: '<path d="M5 5.5h9M5 9h6M5 12.5h4"/><circle class="t" cx="15" cy="15" r="3.5"/><path d="M17.5 17.5l2.5 2.5"/>',
  gerenciarEstilos: '<path d="M5 6h8M5 10h8M5 14h5"/><circle class="t" cx="16.5" cy="15.5" r="2.5"/><path d="M16.5 11.5v1.5M16.5 18v1.5M12.5 15.5H14M19 15.5h1.5"/>',
  atualizarEstilo: '<path d="M5 6h10M5 10h7"/><path class="t" d="M19 14a5 5 0 0 1-8.6 3.4M11 18v-3h3"/>',
  temasDoc: '<rect x="4" y="4.5" width="16" height="15" rx="2"/><path class="t" d="M4 10.5h16"/><path d="M7.5 14h5M7.5 16.5h8"/><circle class="f" cx="16.5" cy="7.5" r="1.2"/>',
  conjuntoEstilos: '<path class="t" d="M5 6h9"/><path d="M5 9.5h6M5 13h14M5 16.5h14M5 20h10"/><path d="M17 4.5l2 2-2 2"/>',
  coresTema: '<circle cx="12" cy="12" r="7.5"/><circle class="f" cx="9" cy="9.5" r="1.3"/><circle class="f" cx="14.5" cy="8.5" r="1.3"/><circle class="f" cx="16" cy="13.5" r="1.3"/><path class="t" d="M9.5 16.5a2 2 0 0 0 2-2"/>',
  fontesTema: '<path d="M4 18l4-12 4 12M5.4 14h5.2"/><path class="t" d="M14 18V9.5a2.5 2.5 0 0 1 5 0V18M14 13.5h5"/>',
  espacoPar: '<path d="M9 6.5h11M9 10h11M9 14h11M9 17.5h11"/><path class="t" d="M5 5v14M3.5 6.5L5 5l1.5 1.5M3.5 17.5L5 19l1.5-1.5"/>',
  definirPadrao: '<path d="M6 4.5h9l3 3v12H6z"/><path class="t" d="M9 13l2 2 4-4"/>',
  corPagina: '<path d="M6 4.5h9l3 3v12H6z" fill="currentColor" opacity=".15"/><path d="M6 4.5h9l3 3v12H6z"/><path class="t" d="M9 15.5c1-2 2.5-2 3-2s2 0 3 2"/>',
  bordasPagina: '<rect x="5" y="3.5" width="14" height="17" rx="1"/><rect class="t" x="7.5" y="6" width="9" height="12" rx=".5" stroke-dasharray="1.6 1.4"/>',
  bordaInfPar: '<path d="M5 6h14M5 9.5h14M5 13h14" opacity=".45"/><path class="t" d="M4 18.5h16"/>', /* v0.6.155 (0.7.7b): Bordas, Sombreamento, Tabulações, Classificar e Letra Capitular */
  bordaSupPar: '<path d="M5 11h14M5 14.5h14M5 18h14" opacity=".45"/><path class="t" d="M4 5.5h16"/>',
  bordaEsqPar: '<path d="M8.5 6h11M8.5 10h11M8.5 14h11M8.5 18h8" opacity=".45"/><path class="t" d="M5 4v16"/>',
  bordaDirPar: '<path d="M4.5 6h11M4.5 10h11M4.5 14h11M4.5 18h8" opacity=".45"/><path class="t" d="M19 4v16"/>',
  semBordaPar: '<rect x="4" y="4.5" width="16" height="15" rx="1" stroke-dasharray="2 2" opacity=".55"/><path d="M8 9.5h8M8 13.5h6"/>',
  todasBordasPar: '<rect class="t" x="4" y="4.5" width="16" height="15" rx="1"/><path class="t" d="M4 12h16"/><path d="M7 8.5h10M7 15.5h8"/>',
  bordasExtPar: '<rect class="t" x="4" y="4.5" width="16" height="15" rx="1"/><path d="M7 9h10M7 12.5h10M7 16h7"/>',
  bordasIntPar: '<path d="M6 7h12M6 17h12" opacity=".45"/><path class="t" d="M4 12h16"/>',
  linhaHorizontal: '<path d="M5 6.5h14M5 9.5h9" opacity=".5"/><path class="t" d="M3.5 13.5h17"/><path d="M5 17.5h14" opacity=".5"/>',
  bordasSombreamento: '<rect x="4" y="4.5" width="16" height="15" rx="1.5"/><rect class="t" x="7" y="8" width="10" height="8" rx="1" fill="currentColor" opacity=".2"/>',
  sombreamentoPar: '<path d="M7 10.5l5-5 6 6-5 5z"/><path class="t" d="M5.5 19.5h13"/><path d="M18 14.5c1 1.4 1.5 2.3 1.5 3a1.5 1.5 0 0 1-3 0c0-.7.5-1.6 1.5-3z"/>',
  tabulacoes: '<path d="M4 6.5h16M4 17.5h16" opacity=".45"/><path class="t" d="M5 12h11M13 9l3 3-3 3"/><path d="M19 9v6"/>',
  classificarTexto: '<path d="M5 5.5l2.5-1 2.5 1M7.5 4.5v8"/><path class="t" d="M5 15.5h5l-5 4h5"/><path d="M13 6.5h7M13 10.5h5.5M13 14.5h4M13 18.5h2.5"/>',
  distribuido: '<path d="M4 6h16M4 10h16M4 14h16"/><path class="t" d="M4 18h16"/><path d="M4 17v2M20 17v2"/>',
  rtl: '<path d="M9 4.5h8M13 4.5v10M15.5 4.5v10M9 4.5a3 3 0 0 0 0 6h4"/><path class="t" d="M20 18.5H5M8 15.5l-3 3 3 3"/>',
  ltr: '<path d="M8 4.5h8M12 4.5v10M14.5 4.5v10M8 4.5a3 3 0 0 0 0 6h4"/><path class="t" d="M4 18.5h15M16 15.5l3 3-3 3"/>',
  capitular: '<path class="t" d="M4 15V5h3.5a3.5 3.5 0 0 1 0 7H4"/><path d="M12.5 6h7.5M12.5 10h7.5M12.5 14h7.5M4 18.5h16"/>',
  capitularMargem: '<path class="t" d="M2.5 15V5H6a3.5 3.5 0 0 1 0 7H2.5"/><path d="M11 6h9M11 10h9M11 14h9M11 18.5h9"/>',
  /* v0.6.157 (0.7.7d): Modelos, Folha de Rosto, Números de Linha, Hifenização, Estilo de Tabela, Quebrar Vínculo */
  modelo: '<path d="M6 3.5h8l4 4v13H6z"/><path d="M14 3.5v4h4"/><path class="t" d="M9 12h6M9 15h6M9 18h3.5"/>',
  salvarModelo: '<path d="M5 4h11l3 3v13H5z"/><path d="M8 4v4.5h7V4"/><path class="t" d="M8.5 14h7v6h-7z"/>',
  folhaRosto: '<path d="M5.5 3h13v18h-13z"/><path class="t" d="M8.5 8h7M9.5 11h5"/><path d="M8.5 17h7"/>',
  numerosLinha: '<path class="t" d="M4 5.5h1.5v4M4 9.5h3M3.8 14.2a1.4 1.4 0 0 1 2.6.6c0 1-2.6 2-2.6 3.2h2.8"/><path d="M10 7h10M10 11h10M10 15h10M10 19h7"/>',
  hifenizacao: '<path d="M3.5 7h17M3.5 11h17M3.5 15h11"/><path class="t" d="M16.5 15h4"/><path d="M3.5 19h9"/>',
  estiloTabela: '<path d="M3.5 5h17v14h-17zM3.5 9.5h17M3.5 14h17M9.5 5v14"/><path class="t" d="M3.5 5h17v4.5h-17z"/>',
  desvincular: '<path d="M10 7.5 8.6 6.1a3.4 3.4 0 0 0-4.8 4.8L6.2 13.3M14 16.5l1.4 1.4a3.4 3.4 0 0 0 4.8-4.8l-2.4-2.4"/><path class="t" d="M5 19l2.5-2.5M19 5l-2.5 2.5M9 3.5v2.5M15 18v2.5"/>',
  /* v0.6.158 (0.7.7e): Efeitos Artísticos e Efeitos de Forma */
  artisticos: '<path d="M4 5h16v14H4z"/><path class="t" d="M7 15c1.5-3 3-4.5 4.5-3s2.5 1 3.5-1 2-2.5 2-2.5"/><circle cx="8.5" cy="8.5" r="1.3"/>',
  /* v0.6.159 (0.7.8a): Exibir */
  /* v0.6.160 (0.7.8b): Estrutura de Tópicos, Localização Avançada, Ir para, Formatação Semelhante */
  topicos: '<path d="M4 6h3M9 6h11M7 12h2M11 12h9M10 18h2M14 18h6"/><path class="t" d="M4 9v9h4"/>',
  topTitulo1: '<path d="M11 7l-5 5 5 5M18 7l-5 5 5 5"/><path class="t" d="M3.5 5v14"/>',
  topPromover: '<path class="t" d="M14 7l-5 5 5 5"/>',
  topRebaixar: '<path class="t" d="M10 7l5 5-5 5"/>',
  topCorpo: '<path d="M6 7l5 5-5 5M13 7l5 5-5 5"/><path class="t" d="M20.5 5v14"/>',
  topSubir: '<path class="t" d="M12 19V6M7 11l5-5 5 5"/>',
  topDescer: '<path class="t" d="M12 5v13M7 13l5 5 5-5"/>',
  topExpandir: '<circle cx="12" cy="12" r="8"/><path class="t" d="M12 8v8M8 12h8"/>',
  topRecolher: '<circle cx="12" cy="12" r="8"/><path class="t" d="M8 12h8"/>',
  topFechar: '<path d="M5 4.5h11v15H5z"/><path class="t" d="M14 9l5 5M19 9l-5 5"/>',
  nivelTopico: '<path d="M4 6h16M8 11h12M12 16h8"/><path class="t" d="M4 11v5h4"/>',
  mostrarNivel: '<path d="M4 6h10M4 11h7M4 16h4"/><path class="t" d="M17 9v10M14.5 16.5 17 19l2.5-2.5"/>',
  localizarMais: '<circle cx="10" cy="10" r="5.5"/><path d="M14 14l5.5 5.5"/><path class="t" d="M17 4v5M14.5 6.5h5"/>',
  irEspecial: '<path d="M3 12h9M8.5 8l4 4-4 4"/><rect class="t" x="15" y="4" width="6" height="6" rx="1"/><rect x="15" y="14" width="6" height="6" rx="1" stroke-dasharray="2 1.6"/>', preencherSerie: '<path d="M5 5h3M5 10.5h5M5 16h8"/><path class="t" d="M18 4v15M14.8 15.8L18 19l3.2-3.2"/>', nomesSel: '<rect x="3.5" y="4" width="17" height="16" rx="2"/><path class="t" d="M3.5 9h17M9 9v11"/><path d="M12 13h5M12 16.5h3"/>', usarNome: '<path d="M4 7h9l4 5-4 5H4z"/><circle class="f" cx="7.5" cy="12" r="1.2"/><path class="t" d="M19 5v14"/>', /* v0.6.316 */
  recolherCampo: '<rect class="t" x="3.5" y="3.5" width="17" height="17" rx="2"/><path class="t" d="M3.5 9.5h17M9.5 3.5v17"/><path d="M19 19l-7-7M12 17v-5h5"/>', /* v0.6.343 */
  irPara: '<path d="M4 12h12M12 7l5 5-5 5"/><path class="t" d="M20 5v14"/>',
  selSemelhante: '<path d="M4 6h7M4 12h7M4 18h7"/><path class="t" d="M14 4.5h6v3h-6zM14 10.5h6v3h-6zM14 16.5h6v3h-6z"/>',
  unicode: '<path d="M4 6v7a4 4 0 0 0 8 0V6"/><path class="t" d="M15 6h5M17.5 6v12"/>',
  estender: '<path d="M4 12h16M7 9l-3 3 3 3M17 9l3 3-3 3"/><path class="t" d="M10 7v10M14 7v10"/>',
  impressao: '<path d="M6 3.5h12v17H6z"/><path class="t" d="M8.5 7h7M8.5 10h7M8.5 13h7M8.5 16h4"/>',
  web: '<circle cx="12" cy="12" r="8.5"/><path class="t" d="M3.5 12h17M12 3.5c2.5 2.6 3.5 5.4 3.5 8.5s-1 5.9-3.5 8.5c-2.5-2.6-3.5-5.4-3.5-8.5s1-5.9 3.5-8.5z"/>',
  rascunho: '<path d="M4 6h16M4 10h16M4 14h10"/><path class="t" d="M4 18h2M8 18h2M12 18h2M16 18h2M20 18h0"/>',
  foco: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/><path class="t" d="M9 10h6M9 14h6"/>',
  vertical: '<path d="M7 3.5h10v7H7zM7 13.5h10v7H7z"/><path class="t" d="M20 7v10M18.5 15.5 20 17l1.5-1.5"/>',
  ladoALado: '<path d="M3.5 6h8v12h-8zM12.5 6h8v12h-8z"/><path class="t" d="M5.5 9h4M5.5 12h4M14.5 9h4M14.5 12h4"/>',
  variasPaginas: '<path d="M3.5 4h7v7h-7zM13.5 4h7v7h-7zM3.5 13h7v7h-7zM13.5 13h7v7h-7z"/>',
  regua: '<path d="M3 8h18v8H3z"/><path class="t" d="M6 8v3M9 8v2M12 8v3M15 8v2M18 8v3"/>',
  navegacao: '<path d="M3.5 4.5h17v15h-17zM9 4.5v15"/><path class="t" d="M5 8h2.5M5 11h2.5M5 14h2.5M11 8h7M11 11h7M11 14h5"/>',
  efeitosForma: '<path class="t" d="M6 6h10v10H6z"/><path d="M8.5 18.5H18.5V8.5"/><path d="M19.5 3.5l.6 1.4 1.4.6-1.4.6-.6 1.4-.6-1.4-1.4-.6 1.4-.6z"/>',
  janelaFonte: '<path d="M5 18.5l5-13 5 13M7 13.5h6"/><path class="t" d="M16.5 15.5h3.5M18.25 13.75v3.5"/>', /* v0.6.154 (0.7.7a): janela Fonte, efeitos e Área de Transferência */
  efeitosTexto: '<path d="M5 18.5l5-13 5 13M7 13.5h6"/><path class="t" d="M17 5.5l.8 1.7 1.7.8-1.7.8-.8 1.7-.8-1.7-1.7-.8 1.7-.8z"/>',
  efeitoContorno: '<path d="M6 19l5-14h2l5 14h-2.4l-1.2-3.5H9.6L8.4 19z"/><path class="t" d="M10.4 13.2h3.2L12 8.4z"/>',
  efeitoSombra: '<path d="M5 18l5-13 5 13M7 13h6"/><path class="t" d="M7.5 19.5l5-13 5 13" opacity=".5"/>',
  efeitoRelevo: '<path d="M5 18l5-13 5 13M7 13h6"/><path class="t" d="M4 6.5l2-2M18 19.5l2-2"/>',
  efeitoBaixo: '<path d="M5 18l5-13 5 13M7 13h6"/><path class="t" d="M18 4.5l2 2M4 17.5l2 2"/>',
  bordaCaractere: '<rect x="3.5" y="4.5" width="17" height="15" rx="1.5"/><path class="t" d="M8 16.5l4-9 4 9M9.4 13.5h5.2"/>',
  sombreamentoCar: '<rect x="3.5" y="4.5" width="17" height="15" rx="1.5" fill="currentColor" opacity=".18" stroke="none"/><path class="t" d="M8 16.5l4-9 4 9M9.4 13.5h5.2"/>',
  areaTransf: '<rect x="5.5" y="5" width="13" height="15" rx="1.5"/><path d="M9 5V3.5h6V5"/><path class="t" d="M8.5 10h7M8.5 13h7M8.5 16h4"/>',
  codigoCampo: '<path d="M8 5.5c-2 0-2 1-2 3s-1.5 3.5-2 3.5c.5 0 2 1.5 2 3.5s0 3 2 3"/><path d="M16 5.5c2 0 2 1 2 3s1.5 3.5 2 3.5c-.5 0-2 1.5-2 3.5s0 3-2 3"/><path class="t" d="M10 12h4"/>', /* v0.6.153 (0.7.6e): códigos de campo e Índice de Autoridades */
  desvincularCampo: '<path d="M4.5 7.5h6v9h-6z"/><path class="t" d="M14 12h6M17 9l3 3-3 3"/>',
  travarCampo: '<rect x="5" y="11" width="14" height="9" rx="1.5"/><path d="M8.5 11V8a3.5 3.5 0 0 1 7 0v3"/><path class="t" d="M12 14.5v2"/>',
  destravarCampo: '<rect x="5" y="11" width="14" height="9" rx="1.5"/><path d="M8.5 11V8a3.5 3.5 0 0 1 6.8-1.2"/><path class="t" d="M12 14.5v2"/>',
  proximoCampo: '<path d="M4.5 8.5h8v7h-8z"/><path class="t" d="M15 12h5M17.5 9.5L20 12l-2.5 2.5"/>',
  campoAnterior: '<path d="M11.5 8.5h8v7h-8z"/><path class="t" d="M9 12H4M6.5 9.5L4 12l2.5 2.5"/>',
  marcarCitacao: '<path d="M12 4.5v15M7 8.5h10"/><path d="M5 8.5l-2 5h4zM19 8.5l-2 5h4z"/><path class="t" d="M8.5 19.5h7"/>',
  indiceAutoridades: '<path d="M5 5v14"/><path class="t" d="M5 7.5h3M5 14h3"/><path d="M10 7.5h9M10 10.5h7M10 14h9M10 17h7"/><path class="t" d="M17 4l1.5 1.5"/>',
  campoWord: '<path d="M4.5 7.5h15v9h-15z"/><path class="t" d="M8 10.5l-1.5 1.5L8 13.5M16 10.5l1.5 1.5-1.5 1.5"/><path d="M11 13.5l2-3"/>', /* v0.6.152 (0.7.6d): Campos, Fórmula, Índice e Partes Rápidas */
  formulaTab: '<rect x="4" y="4.5" width="16" height="15" rx="1.5"/><path d="M4 9.5h16M10 9.5v10"/><path class="t" d="M13 13h4M15 11v4M13 17h4"/>',
  marcarEntrada: '<path d="M5 6.5h10M5 10h7"/><path class="t" d="M14 12.5l5 5-2 2-5-5z"/><path d="M5 13.5h5"/>',
  indiceRem: '<path d="M5 5v14"/><path class="t" d="M5 7.5h3M5 13.5h3"/><path d="M10 7.5h9M10 10.5h6M10 13.5h9M10 16.5h6"/>',
  partesRapidas: '<rect x="4" y="4.5" width="7" height="6" rx="1"/><rect class="t" x="13" y="4.5" width="7" height="6" rx="1"/><rect x="4" y="13.5" width="16" height="6" rx="1"/>',
  textoArquivo: '<path d="M7 4.5h7l4 4v11H7z"/><path d="M14 4.5v4h4"/><path class="t" d="M10 13.5h5M12.5 11v5"/>',
  citacao: '<path d="M6 8.5h4v4H7.5c0 1.6.8 2.5 2 3"/><path d="M13.5 8.5h4v4H15c0 1.6.8 2.5 2 3"/><path class="t" d="M5 18.5h14"/>', /* v0.6.151 (0.7.6c): Citações e Bibliografia */
  fonteBib: '<path d="M6 4.5h9a2 2 0 0 1 2 2v13H8a2 2 0 0 1-2-2z"/><path class="t" d="M9 9h5M9 12h4"/><path d="M15.5 16.5h4M17.5 14.5v4"/>',
  gerenciarFontes: '<path d="M4.5 5.5h6v13h-6zM13.5 5.5h6v13h-6z"/><path class="t" d="M11 10h2M11 13h2"/><path d="M6.5 9h2M15.5 9h2"/>',
  estiloBib: '<path d="M5 18.5l4-12 4 12M6.4 14.5h5.2"/><path class="t" d="M15 9.5h4.5M15 13h4.5M15 16.5h3"/>',
  bibliografiaDoc: '<path d="M5.5 4.5h10a2 2 0 0 1 2 2v13h-10a2 2 0 0 1-2-2z"/><path class="t" d="M8.5 8.5h6M8.5 11.5h6M8.5 14.5h4"/><path d="M17.5 7.5h1.5v12"/>',
  legendaDoc: '<rect x="5" y="4.5" width="14" height="10" rx="1.5"/><path d="M8 12l3-3 2 2 2-2 2 3"/><path class="t" d="M6 18h9M17 18h1.5"/>', /* v0.6.150 (0.7.6b): Legendas, Indicador e Referência Cruzada */
  indiceIlustracoes: '<rect x="4.5" y="4.5" width="5" height="4" rx="1"/><rect x="4.5" y="10.5" width="5" height="4" rx="1"/><path class="t" d="M12 6.5h7.5M12 12.5h7.5"/><path d="M4.5 18h15"/>',
  referenciaCruzada: '<path d="M5 6.5h8M5 10h5"/><path class="t" d="M13 14.5h6v5h-6z"/><path d="M8 13v3.5a1.5 1.5 0 0 0 1.5 1.5H13"/>',
  indicador: '<path d="M7 4.5h10v15l-5-3.5-5 3.5z"/><path class="t" d="M10 9h4"/>',
  notaRodape: '<path d="M6 4.5h8l4 4v11H6z"/><path d="M9 9h5"/><path class="t" d="M9 17h6M9 14.5h3"/><circle class="f" cx="16" cy="10" r=".8"/>', /* v0.6.148 (0.7.6a): Referências › Sumário e Notas de Rodapé */
  notaFim: '<path d="M6 4.5h8l4 4v11H6z"/><path d="M9 9h5M9 11.5h4"/><path class="t" d="M9 16.5h6"/>',
  proximaNota: '<path d="M4.5 5.5h9v13h-9z"/><path class="t" d="M16 12h4.5M18.5 10l2 2-2 2"/><path d="M7 9h4M7 12h3"/>',
  notaAnterior: '<path d="M10.5 5.5h9v13h-9z"/><path class="t" d="M8 12H3.5M5.5 10l-2 2 2 2"/><path d="M13 9h4M13 12h3"/>',
  mostrarNotas: '<path d="M6 4.5h8l4 4v11H6z"/><path class="t" d="M9 14.5h6M9 17h4"/><circle cx="12" cy="10.5" r="2"/>',
  opcoesNotas: '<path d="M6 4.5h8l4 4v11H6z"/><path class="t" d="M9 11h6M9 14h6M9 17h3"/>',
  sumarioDoc: '<path d="M5.5 4.5h13v15h-13z"/><path d="M8.5 8.5h7"/><path class="t" d="M8.5 12h7M8.5 15.5h5"/>',
  sumarioManual: '<path d="M5.5 4.5h13v15h-13z"/><path d="M8.5 8.5h4"/><path class="t" d="M8.5 12h7M8.5 15.5h7" stroke-dasharray="1.5 2"/>',
  atualizarSumario: '<path d="M5 6.5h9M5 11h6M5 15.5h5"/><path class="t" d="M20 12a5 5 0 1 0-1.5 3.5M20 8v4h-4"/>',
  removerSumario: '<path d="M5.5 4.5h13v15h-13z"/><path class="t" d="M9.5 10l5 5M14.5 10l-5 5"/>',
  addTexto: '<path d="M5 6.5h8M5 11h6M5 15.5h5"/><path class="t" d="M17 9v7M13.5 12.5h7"/>',
  combinarDoc: '<path d="M4.5 4.5h7v9h-7zM12.5 10.5h7v9h-7z"/><path class="t" d="M11.5 9l2-2M13.5 7v3"/>', /* v0.6.147 (0.7.5d): Comparar, Combinar e Imprimir Marcações */
  imprimirMarc: '<path d="M7 8.5V4h10v4.5"/><rect x="4" y="8.5" width="16" height="7" rx="1.5"/><path d="M7 13.5V20h10v-6.5"/><path class="t" d="M9.5 17h5"/>',
  compararDoc: '<path d="M5 4.5h6v15H5zM13 4.5h6v15h-6z"/><path class="t" d="M7 9h2M15 9h2M15 12.5h2"/>',
  sinonimos: '<path d="M5 4.5h10.5a2 2 0 0 1 2 2v13H7a2 2 0 0 1-2-2z"/><path d="M5 17.5a2 2 0 0 1 2-2h10.5"/><path class="t" d="M8.5 8.5h6M8.5 11.5h4"/>', /* v0.6.146 (0.7.5c): Revisão de Texto e Idioma */
  contarPalavras: '<path d="M4 16.5l2.5-8 2.5 8M4.8 14h3.4"/><path d="M11 8.5h2.5a2 2 0 0 1 0 4H11zM11 12.5h3a2 2 0 0 1 0 4h-3z"/><path class="t" d="M17.5 7v10M20 9.5l-2.5-2.5L15 9.5"/>',
  autocorrecao: '<path d="M4 15.5l3-9 3 9M5 12.5h4"/><path class="t" d="M12.5 13.5l2.5 2.5 5-6"/>',
  idioma: '<circle cx="12" cy="12" r="8"/><path d="M4 12h16"/><path class="t" d="M12 4c2.5 2.2 3.5 5 3.5 8s-1 5.8-3.5 8c-2.5-2.2-3.5-5-3.5-8s1-5.8 3.5-8z"/>',
  editorRev: '<path d="M4 19.5l1-4L15 5.5l3 3-10 10z"/><path class="t" d="M17.5 14l.8 1.7 1.7.8-1.7.8-.8 1.7-.8-1.7-1.7-.8 1.7-.8z"/>',
  exibirRev: '<rect x="4" y="4.5" width="16" height="15" rx="1.5"/><path d="M7.5 9h9M7.5 12.5h5"/><path class="t" d="M14.5 15.5l1.5 1.5 3-3"/>', /* v0.6.145 (0.7.5b): Revisão › Controle e Alterações */
  mostrarMarc: '<path d="M6 4.5h8l4 4v11H6z"/><path d="M8.5 11h7"/><path class="t" d="M8.5 14.5h7"/><path class="t" d="M3.5 9v8"/>',
  painelRev: '<rect x="3.5" y="4.5" width="17" height="15" rx="1.5"/><path d="M9.5 4.5v15"/><path class="t" d="M5.5 8h2M5.5 11h2M5.5 14h2"/><path d="M12 9h6M12 12.5h4"/>',
  opcoesRev: '<path d="M5 6h9M5 12h5M5 18h9"/><circle class="t" cx="17" cy="12" r="3"/><path d="M17 6.5v2.5M17 15v2.5"/>',
  aceitar: '<path d="M6 4.5h8l4 4v11H6z"/><path class="t" d="M9 13.5l2.5 2.5 4.5-5"/>',
  rejeitar: '<path d="M6 4.5h8l4 4v11H6z"/><path class="t" d="M9.5 11l5 5M14.5 11l-5 5"/>',
  altAnterior: '<path d="M8 5.5h11v13H8"/><path d="M11 9.5h5M11 13h4"/><path class="t" d="M6 12H3M4.5 10.5L3 12l1.5 1.5"/>',
  altProxima: '<path d="M16 5.5H5v13h11"/><path d="M8 9.5h5M8 13h4"/><path class="t" d="M18 12h3M19.5 10.5L21 12l-1.5 1.5"/>',
  excluirCom: '<path d="M4.5 5.5h11v8h-6l-4 3.5v-3.5h-1z"/><path class="t" d="M16 13.5l5 5M21 13.5l-5 5"/>', /* v0.6.144 (0.7.5a): Revisão › Comentários */
  comAnterior: '<path d="M7.5 4.5h12v8h-6l-4 3.5v-3.5h-2z"/><path class="t" d="M7 20H3M5 18l-2 2 2 2"/>',
  comProximo: '<path d="M4.5 4.5h12v8h-6l-4 3.5v-3.5h-2z"/><path class="t" d="M16 20h5M19 18l2 2-2 2"/>',
  mostrarCom: '<path d="M4.5 4.5h15v9h-8l-4 3.5v-3.5h-3z"/><path class="t" d="M8 8h8M8 10.5h5"/>',
  restringir: '<path d="M6 3.5h8l4 4v4"/><path d="M6 3.5v17h6"/><rect class="t" x="13.5" y="14.5" width="7" height="6" rx="1.2"/><path d="M15 14.5v-1.5a2 2 0 0 1 4 0v1.5"/>', /* v0.6.141 (0.7.4b) */
  desenvolvedor: '<path d="M8 7l-4.5 5L8 17M16 7l4.5 5L16 17"/><path class="t" d="M13.5 5l-3 14"/>', /* v0.6.140 (0.7.4a) */
  ccFormatado: '<rect x="3.5" y="5.5" width="17" height="13" rx="2"/><path d="M7 15l2.5-6 2.5 6M7.8 13h3.4"/><path class="t" d="M14 9.5h3.5M14 12.5h3.5M14 15.5h2.5"/>',
  ccTexto: '<rect x="3.5" y="5.5" width="17" height="13" rx="2"/><path d="M7.5 9h5M10 9v6"/><path class="t" d="M14.5 15h2.5"/>',
  ccImagem: '<rect x="3.5" y="4.5" width="17" height="15" rx="2"/><circle class="t" cx="9" cy="9.5" r="1.6"/><path d="M5 17l4.5-4.5 3 3 2.5-2.5 4 4"/>',
  ccGaleria: '<rect x="3.5" y="3.5" width="7" height="7" rx="1.2"/><rect class="t" x="13.5" y="3.5" width="7" height="7" rx="1.2"/><rect class="t" x="3.5" y="13.5" width="7" height="7" rx="1.2"/><rect x="13.5" y="13.5" width="7" height="7" rx="1.2"/>',
  ccCaixa: '<rect x="4.5" y="4.5" width="15" height="15" rx="2.5"/><path class="t" d="M8 12.5l3 3 5.5-6.5"/>',
  ccCombinacao: '<rect x="3.5" y="6.5" width="17" height="11" rx="2"/><path d="M6.5 12h6"/><path class="t" d="M15 10.5l1.8 2 1.8-2"/>',
  ccLista: '<rect x="3.5" y="4" width="17" height="6.5" rx="1.5"/><path class="t" d="M15.5 6.5l1.5 1.5 1.5-1.5"/><path d="M5.5 14h9M5.5 17.5h7"/>',
  ccData: '<rect x="3.5" y="5" width="17" height="15" rx="2"/><path d="M3.5 9.5h17M8 3.5v3M16 3.5v3"/><rect class="t" x="7" y="12.5" width="3.5" height="3.5" rx=".6"/>',
  ccRepetida: '<rect x="3.5" y="3.5" width="17" height="6" rx="1.5"/><rect x="3.5" y="11.5" width="17" height="6" rx="1.5" stroke-dasharray="2 1.6"/><path class="t" d="M12 19.5v2M11 20.5h2"/>',
  modoDesign: '<path d="M4 20l1-4L15.5 5.5l3 3L8 19z"/><path class="t" d="M13.5 7.5l3 3"/><path d="M4 20h5"/>',
  propsControle: '<rect x="3.5" y="4.5" width="17" height="15" rx="2"/><path d="M7 9h3M7 13h3M7 17h3"/><path class="t" d="M12.5 9h4.5M12.5 13h4.5M12.5 17h3"/>',
  secaoAnterior: '<rect x="4" y="3.5" width="16" height="7" rx="1.5"/><rect class="t" x="4" y="13.5" width="16" height="7" rx="1.5"/><path d="M12 11.5V9M10 10.5l2-2 2 2"/>', /* v0.6.139 (0.7.2f) */
  secaoProxima: '<rect class="t" x="4" y="3.5" width="16" height="7" rx="1.5"/><rect x="4" y="13.5" width="16" height="7" rx="1.5"/><path d="M12 12.5V15M10 13.5l2 2 2-2"/>', /* v0.6.139 */
  vincular: '<path d="M10 14a3.5 3.5 0 0 0 5 0l3-3a3.5 3.5 0 0 0-5-5l-1 1"/><path class="t" d="M14 10a3.5 3.5 0 0 0-5 0l-3 3a3.5 3.5 0 0 0 5 5l1-1"/>', /* v0.6.139 */
  quebraCol: '<path d="M4.5 4h6M4.5 7.5h6M4.5 11h6"/><path class="t" d="M13.5 13h6M13.5 16.5h6M13.5 20h6"/><path d="M12 3.5v17" stroke-dasharray="2.2 2.2"/>', /* v0.6.138 (0.7.2e) */
  quebraTxtAuto: '<rect x="3.5" y="4" width="7" height="7" rx="1"/><path d="M13 5h7.5M13 9h7.5M3.5 15h10"/><path class="t" d="M17 13v4.5a1.5 1.5 0 0 1-1.5 1.5h-9M8.5 17l-2 2 2 2"/>', /* v0.6.138 */
  quebraSecao: '<path d="M6 3.5V8a1 1 0 0 0 1 1h10a1 1 0 0 0 1-1V3.5M6 20.5V16a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v4.5"/><path class="t" d="M3.5 12h17" stroke-dasharray="1 2"/><circle class="f" cx="12" cy="12" r="1.4"/>', /* v0.6.138 */
  colunas: '<rect x="3.5" y="3.5" width="17" height="17" rx="2"/><path d="M6.5 7.5h4M6.5 10.5h4M6.5 13.5h4M6.5 16.5h4"/><path class="t" d="M13.5 7.5h4M13.5 10.5h4M13.5 13.5h4M13.5 16.5h4"/>', /* v0.6.138 */
  iconesDoc: '<circle cx="8" cy="8" r="4"/><path class="t" d="M16 4l4.5 8h-9z"/><rect x="4" y="14" width="7" height="6.5" rx="1.2"/><path class="t" d="M17.5 14.5l1 2 2.2.3-1.6 1.5.4 2.2-2-1-2 1 .4-2.2-1.6-1.5 2.2-.3z"/>', /* v0.6.136 (0.7.3f) */
  editarDados: '<rect x="3.5" y="4.5" width="17" height="15" rx="1.5"/><path d="M3.5 9.5h17M9 4.5v15"/><path class="t" d="M13 17l4.5-4.5 1.6 1.6-4.5 4.5H13z"/>', /* v0.6.136 (0.7.3f) */
  alterarTipoGraf: '<rect x="3.5" y="11" width="3" height="8" rx=".6"/><rect x="8.5" y="7" width="3" height="12" rx=".6"/><path class="t" d="M14.5 14.5a4.5 4.5 0 1 0 4.5-4.5v4.5z"/>', /* v0.6.136 (0.7.3f) */
  tituloGraf: '<path class="t" d="M7 4.5h10M12 4.5v4"/><path d="M3.5 20.5h17"/><rect x="6" y="13" width="3" height="5" rx=".6"/><rect x="11" y="11" width="3" height="7" rx=".6"/><rect x="16" y="14" width="3" height="4" rx=".6"/>', /* v0.6.136 (0.7.3f) */
  formatarGraf: '<path d="M3.5 20.5h17"/><rect x="5" y="12" width="3.5" height="6" rx=".6"/><rect x="10.5" y="8.5" width="3.5" height="9.5" rx=".6"/><path class="t" d="M19.8 3.2l-5 5.4M14 9.2c-1 .2-1.6 1-1.6 2.4 1.4 0 2.3-.4 2.6-1.5z"/>',
  limparGraf: '<path d="M3.5 20.5h17"/><rect x="5" y="11" width="3.5" height="7" rx=".6"/><rect x="10.5" y="7" width="3.5" height="11" rx=".6"/><path class="t" d="M16.5 4.5L21 9M21 4.5L16.5 9"/>',
  legendaGraf: '<rect x="3.5" y="4.5" width="11" height="15" rx="1.5"/><path class="t" d="M16.5 8h4M16.5 12h4M16.5 16h4"/><path d="M6.5 15.5l2.5-3 2 2 1.5-2"/>', /* v0.6.136 (0.7.3f) */
  rotulosGraf: '<path d="M3.5 20.5h17"/><rect x="5.5" y="12" width="4" height="6" rx=".6"/><rect x="13.5" y="8" width="4" height="10" rx=".6"/><path class="t" d="M6 8.5h3M14 4.5h3"/>', /* v0.6.136 (0.7.3f) */
  olho: '<path d="M2.5 12s3.5-6.5 9.5-6.5S21.5 12 21.5 12s-3.5 6.5-9.5 6.5S2.5 12 2.5 12z"/><circle class="t" cx="12" cy="12" r="3"/>', /* v0.6.135 (0.7.3e) */
  olhoFechado: '<path d="M2.5 12s3.5-6.5 9.5-6.5S21.5 12 21.5 12s-3.5 6.5-9.5 6.5S2.5 12 2.5 12z"/><path d="M4 20L20 4"/>', /* v0.6.135 (0.7.3e) */
  agruparObj: '<path d="M3.5 7V3.5H7M17 3.5h3.5V7M20.5 17v3.5H17M7 20.5H3.5V17"/><rect class="t" x="6.5" y="6.5" width="6" height="6" rx="1"/><circle cx="14.5" cy="14.5" r="3.5"/>', /* v0.6.135 (0.7.3e) */
  alinharObj: '<path d="M4 3.5v17"/><rect class="t" x="6.5" y="5.5" width="11" height="4.5" rx="1"/><rect x="6.5" y="13.5" width="7" height="4.5" rx="1"/>', /* v0.6.135 (0.7.3e) */
  painelSel: '<rect x="3.5" y="3.5" width="17" height="17" rx="2"/><path d="M13.5 3.5v17"/><path class="t" d="M15.5 7.5h3M15.5 11h3M15.5 14.5h3"/><path d="M6 8.5h4.5M6 12h4.5"/>', /* v0.6.135 (0.7.3e) */
  selecionarObj: '<path class="t" d="M5 3.5l12 7.5-5.2 1.3 3 5.6-2.2 1.2-3-5.6-4.6 3.5z"/>', /* v0.6.135 (0.7.3e) */
  formasDoc: '<circle class="t" cx="8" cy="8" r="4.5"/><rect x="11.5" y="11.5" width="9" height="9" rx="1.5"/><path d="M3.5 20.5l4-6.5 4 6.5z"/>', /* v0.6.134 (0.7.3d) */
  caixaTexto: '<rect x="3.5" y="5.5" width="17" height="13" rx="1.5"/><path class="t" d="M8 9.5h8M12 9.5v6"/>', /* v0.6.134 (0.7.3d) */
  alterarForma: '<rect x="3.5" y="3.5" width="9" height="9" rx="1.5"/><circle class="t" cx="16" cy="16" r="4.5"/><path d="M14.5 5.5a4 4 0 0 1 4 4M17 8l1.5 1.5L20 8"/>', /* v0.6.134 (0.7.3d) */
  estiloForma: '<rect x="3.5" y="5.5" width="17" height="13" rx="2.5"/><path class="t" d="M3.5 12h17v4.5a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2z"/>', /* v0.6.134 (0.7.3d) */
  contornoForma: '<rect x="4.5" y="4.5" width="15" height="15" rx="2" stroke-dasharray="3 2"/><path class="t" d="M8 16l7.5-7.5 1.5 1.5L9.5 17.5H8z"/>', /* v0.6.134 (0.7.3d) */
  tracos: '<path d="M3.5 7.5h4M10 7.5h4M16.5 7.5h4"/><path class="t" d="M3.5 12h2M8 12h2M12.5 12h2M17 12h2"/><path d="M3.5 16.5h17"/>', /* v0.6.134 (0.7.3d) */
  setasLinha: '<path d="M4 18L18 6"/><path class="t" d="M12.5 5.5H18.5V11.5"/><path d="M4 18l1.5-4.5 3 3z"/>', /* v0.6.134 (0.7.3d) */
  editarTextoForma: '<rect x="3.5" y="5.5" width="13" height="13" rx="2"/><path class="t" d="M7 10h6M10 10v5.5"/><path d="M15 17l5-5-2-2-5 5v2z"/>', /* v0.6.134 (0.7.3d) */
  painelForma: '<rect x="3.5" y="3.5" width="17" height="17" rx="2"/><path d="M14.5 3.5v17"/><path class="t" d="M16.5 7.5h2M16.5 10.5h2M16.5 13.5h2"/><rect class="t" x="6" y="8" width="6" height="6" rx="1"/>', /* v0.6.134 (0.7.3d) */
  correcoes: '<circle cx="12" cy="12" r="4"/><path class="t" d="M12 8a4 4 0 0 1 0 8z"/><path d="M12 3.5v2M12 18.5v2M3.5 12h2M18.5 12h2M6 6l1.4 1.4M16.6 16.6L18 18M6 18l1.4-1.4M16.6 7.4L18 6"/>', /* v0.6.133 (0.7.3c) */
  corImagem: '<rect x="3.5" y="5.5" width="17" height="13" rx="2"/><path class="t" d="M12 5.5h6.5a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H12z"/><path d="M6 15.5l2.5-3 2 2"/>', /* v0.6.133 (0.7.3c) */
  transparencia: '<rect x="3.5" y="3.5" width="17" height="17" rx="2"/><path class="t" d="M3.5 8H8v4.5H3.5zM8 3.5h4.5V8H8zM12.5 8H17v4.5h-4.5zM8 12.5h4.5V17H8zM17 12.5h3.5V17H17zM12.5 17H17v3.5h-4.5zM3.5 17H8v3.5H5.5a2 2 0 0 1-2-2zM17 3.5h1.5a2 2 0 0 1 2 2V8H17z"/>', /* v0.6.133 (0.7.3c) */
  compactar: '<rect x="7" y="7" width="10" height="10" rx="1.5"/><path d="M9 14.5l2-2 1.5 1.5 1.5-1.5 1 1"/><path class="t" d="M3.5 3.5L7 7M3.5 7V3.5H7M20.5 3.5L17 7M17 3.5h3.5V7M3.5 20.5L7 17M3.5 17v3.5H7M20.5 20.5L17 17M17 20.5h3.5V17"/>', /* v0.6.133 (0.7.3c) */
  estiloImagem: '<rect x="3.5" y="3.5" width="14" height="14" rx="2"/><path class="t" d="M17.5 7.5h1.5a1.5 1.5 0 0 1 1.5 1.5v10a1.5 1.5 0 0 1-1.5 1.5H9A1.5 1.5 0 0 1 7.5 19v-1.5"/><path d="M6 14l3-3 2 2 2-2.5 2.5 3"/>', /* v0.6.133 (0.7.3c) */
  bordaImagem: '<rect x="3.5" y="3.5" width="17" height="17" rx="2"/><rect class="t" x="7" y="7" width="10" height="10" rx="1"/><path d="M8.5 15l2-2 1.5 1.5 1.5-1.5 1.5 1.5"/>', /* v0.6.133 (0.7.3c) */
  posicaoObj: '<rect x="4.5" y="3.5" width="15" height="17" rx="2"/><rect class="t" x="7" y="6" width="5" height="5" rx="1"/><path d="M14 7h3M14 9.5h3M7 13.5h10M7 16.5h10"/>', /* v0.6.133 (0.7.3c) */
  quebraTexto: '<rect class="t" x="8.5" y="8" width="7" height="8" rx="1"/><path d="M3.5 4.5h17M3.5 8h3M17.5 8h3M3.5 12h3M17.5 12h3M3.5 16h3M17.5 16h3M3.5 19.5h17"/>', /* v0.6.133 (0.7.3c) */
  avancar: '<path d="M9.5 9.5V5A1.5 1.5 0 0 1 11 3.5h8A1.5 1.5 0 0 1 20.5 5v8a1.5 1.5 0 0 1-1.5 1.5h-4.5"/><rect class="t" x="3.5" y="9.5" width="11" height="11" rx="1.5"/><path d="M9 17.5v-5M6.8 14.5L9 12.3l2.2 2.2"/>', /* v0.6.133 (crítico): a da frente cheia, com a seta para cima */
  recuar: '<path class="t" d="M9.5 9.5V5A1.5 1.5 0 0 1 11 3.5h8A1.5 1.5 0 0 1 20.5 5v8a1.5 1.5 0 0 1-1.5 1.5h-4.5V9.5z"/><rect x="3.5" y="9.5" width="11" height="11" rx="1.5"/><path d="M9 12.5v5M6.8 15.3L9 17.5l2.2-2.2"/>', /* v0.6.133 (crítico): a de trás cheia, com a seta para baixo */
  girarObj: '<path d="M5.2 13.5A7 7 0 1 0 7 7.1"/><path d="M7.5 3v4.3H3.2"/><rect class="t" x="9.5" y="9.5" width="5" height="5" rx="1"/>', /* v0.6.133 (0.7.3c) */
  cortar: '<rect class="t" x="7" y="7" width="10" height="10"/><path d="M7 3.5V17h13.5M3.5 7H17v13.5"/>', /* v0.6.133 (0.7.3c) */
  qbInline: '<path d="M3.5 6h17M3.5 18h17M3.5 12h4M16.5 12h4"/><rect class="t" x="9" y="9.5" width="6" height="5" rx="1"/>', /* v0.6.133 (0.7.3c) */
  qbQuadrado: '<rect class="t" x="8.5" y="8" width="7" height="8" rx="1"/><path d="M3.5 4.5h17M3.5 8h3M17.5 8h3M3.5 12h3M17.5 12h3M3.5 16h3M17.5 16h3M3.5 19.5h17"/>', /* v0.6.133 (0.7.3c) */
  qbComprimido: '<circle class="t" cx="12" cy="12" r="4"/><path d="M3.5 4.5h17M3.5 8h4.5M16 8h4.5M3.5 12h3.5M17 12h3.5M3.5 16h4.5M16 16h4.5M3.5 19.5h17"/>', /* v0.6.133 (0.7.3c) */
  qbAtraves: '<path class="t" d="M12 7l4.5 5-4.5 5-4.5-5z"/><path d="M3.5 4.5h17M3.5 8h6M14.5 8h6M3.5 12h3M17 12h3.5M3.5 16h6M14.5 16h6M3.5 19.5h17"/>', /* v0.6.133 (0.7.3c) */
  qbSuperior: '<rect class="t" x="8" y="8" width="8" height="8" rx="1"/><path d="M3.5 4.5h17M3.5 19.5h17"/>', /* v0.6.133 (0.7.3c) */
  qbAtras: '<rect class="t" x="7" y="5.5" width="10" height="13" rx="1"/><path d="M3.5 7.5h17M3.5 11h17M3.5 14.5h17M3.5 18h17"/>', /* v0.6.133 (0.7.3c) */
  qbFrente: '<path d="M3.5 7.5h3M17.5 7.5h3M3.5 11h3M17.5 11h3M3.5 14.5h3M17.5 14.5h3M3.5 18h3M17.5 18h3"/><rect class="t" x="7" y="5.5" width="10" height="13" rx="1"/>', /* v0.6.133 (0.7.3c) */
  gir90d: '<rect class="t" x="4.5" y="9.5" width="9" height="10" rx="1"/><path d="M11 5.5a7 7 0 0 1 8.5 5"/><path d="M17.3 9.3l2.2 1.7 1.7-2.2"/>', /* v0.6.133 (0.7.3c) */
  gir90e: '<rect class="t" x="10.5" y="9.5" width="9" height="10" rx="1"/><path d="M13 5.5a7 7 0 0 0-8.5 5"/><path d="M6.7 9.3l-2.2 1.7-1.7-2.2"/>', /* v0.6.133 (0.7.3c) */
  invV: '<path class="t" d="M5 10.5L12 4l7 6.5z"/><path d="M5 13.5L12 20l7-6.5z"/><path d="M3 12h18" stroke-dasharray="2 2"/>', /* v0.6.133 (0.7.3c) */
  invH: '<path class="t" d="M10.5 5L4 12l6.5 7z"/><path d="M13.5 5L20 12l-6.5 7z"/><path d="M12 3v18" stroke-dasharray="2 2"/>', /* v0.6.133 (0.7.3c) */
  cabecalho: '<rect x="4.5" y="3.5" width="15" height="17" rx="2"/><path class="t" d="M7.5 7h9M7.5 9.5h6"/><path d="M4.5 12h15" stroke-dasharray="2 2"/>', /* v0.6.126: a folha com o texto no alto */
  rodape: '<rect x="4.5" y="3.5" width="15" height="17" rx="2"/><path class="t" d="M7.5 15h9M7.5 17.5h6"/><path d="M4.5 12h15" stroke-dasharray="2 2"/>',
  numeroPagina: '<rect x="4.5" y="3.5" width="15" height="17" rx="2"/><path class="t" d="M11 14.5l1.5-1v5"/><path d="M10.5 18.5h3.5"/>',
  simbolo: '<path d="M7 19.5h3.5v-2.2a6 6 0 1 1 3 0v2.2H17"/>', /* v0.6.132: o ômega, como no Word */
  dataHora: '<rect x="3.5" y="5.5" width="13" height="13" rx="2"/><path d="M3.5 9.5h13M7 3.5v3M13 3.5v3"/><circle class="t" cx="17.5" cy="17" r="4"/><path class="t" d="M17.5 15v2l1.3 1"/>', /* v0.6.132: o calendário com o relógio */
  trocarImagem: '<rect x="3.5" y="5.5" width="13" height="11" rx="1.5"/><path d="M5.5 14.5l3-3 2 2 2-2.5 2 2.5"/><path class="t" d="M18 9.5a3.5 3.5 0 0 1 2.5 3.3v3.2M18.5 14l2 2 2-2"/>', /* v0.6.131: a figura com a seta de trocar */
  redefinirImagem: '<rect x="5.5" y="5.5" width="13" height="13" rx="1.5"/><path d="M7.5 16.5l3-3 2 2 2-2.5 2 2.5"/><path class="t" d="M3 8.5a6 6 0 0 1 6-5.5M3 3v5.5h5.5"/>', /* v0.6.131: a figura com a seta de voltar */
  textoAlt: '<rect x="3.5" y="5.5" width="17" height="13" rx="2"/><path class="t" d="M7 15l2.5-6 2.5 6M7.8 13h3.4M14.5 9.5h3M14.5 12h3M14.5 14.5h2"/>', /* v0.6.131: a moldura com texto */
  marcaDagua: '<rect x="4.5" y="2.5" width="15" height="19" rx="2"/><path class="t" d="M12 6.5s-3.8 4.2-3.8 6.9a3.8 3.8 0 0 0 7.6 0c0-2.7-3.8-6.9-3.8-6.9z"/>', /* v0.6.130 (crítico): a folha com uma gota d\'água no meio (a marca d\'água) */
  paresImpares: '<rect x="2.5" y="5.5" width="9" height="13" rx="1.2"/><rect x="12.5" y="5.5" width="9" height="13" rx="1.2"/><path class="t" d="M4.5 8.5h3M16.5 8.5h3"/>', /* v0.6.129: duas páginas lado a lado, o cabeçalho de cada lado */
  primeiraPagina: '<rect x="3.5" y="5.5" width="10" height="14" rx="1.5"/><path class="t" d="M6 8.5h5"/><path d="M16.5 3.5h3a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-3" stroke-dasharray="2 1.6"/>', /* v0.6.128: a primeira folha com cabeçalho próprio */
  fecharCabRod: '<rect x="4.5" y="3.5" width="15" height="17" rx="2"/><path class="t" d="M9.5 9.5l5 5M14.5 9.5l-5 5"/>',
  irCabecalho: '<rect x="4.5" y="3.5" width="15" height="17" rx="2"/><path class="t" d="M7.5 6.5h9"/><path d="M12 17v-7M9.5 12.5L12 10l2.5 2.5"/>',
  irRodape: '<rect x="4.5" y="3.5" width="15" height="17" rx="2"/><path class="t" d="M7.5 17.5h9"/><path d="M12 7v7M9.5 11.5L12 14l2.5-2.5"/>',
  lapisTabela: '<rect x="3.5" y="8.5" width="11" height="11" rx="1"/><path d="M3.5 14h11"/><path class="t" d="M14 10l5.5-5.5a1.4 1.4 0 0 1 2 2L16 12l-2.6.6z"/>', /* v0.6.125: tabela com o lápis */
  tabelaRapida: '<rect x="3.5" y="7.5" width="13" height="13" rx="1.5"/><path d="M3.5 11.5h13M8 11.5v9"/><path class="t" d="M7.5 7.5V5a1.5 1.5 0 0 1 1.5-1.5h10A1.5 1.5 0 0 1 20.5 5v10a1.5 1.5 0 0 1-1.5 1.5h-2.5"/>', /* v0.6.124 */
  /* v0.6.123: caneta das bordas, Pincel e linhas de grade */
  estiloCaneta: '<path class="cn-l" d="M3 12h18"/><path class="cn-d" d="M3 15h18"/>',
  espessura: '<path d="M3 6h18" stroke-width="0.8"/><path d="M3 11h18" stroke-width="1.6"/><path class="cn-w" d="M3 17h18"/>',
  corCaneta: '<path d="M14.5 4.5l5 5L10 19H5v-5z"/><path class="t" d="M3.5 21.5h17" stroke-width="2.4"/>',
  pincelBordas: '<rect x="3.5" y="11.5" width="9" height="9" rx="1" stroke-dasharray="2 1.6"/><path class="t" d="M3.5 11.5h9"/><path d="M13 11l6.5-6.5a1.6 1.6 0 0 1 2.2 2.2L15.2 13.2 12.5 14z"/>',
  linhasGrade: '<rect x="3.5" y="4.5" width="17" height="15" rx="1.5" stroke-dasharray="2.2 1.8"/><path d="M3.5 9.5h17M3.5 14.5h17M9.2 4.5v15M14.8 4.5v15" stroke-dasharray="2.2 1.8"/>',
  propriedadesTab: '<path d="M4 6.5h9M17 6.5h3M4 12h3M11 12h9M4 17.5h11M19 17.5h1"/><circle class="t" cx="15" cy="6.5" r="2"/><circle class="t" cx="9" cy="12" r="2"/><circle class="t" cx="17" cy="17.5" r="2"/>', /* v0.6.122: ajustes (diferente do Excluir) */
  /* v0.6.120: Layout da Tabela › Dados e Converter Texto em Tabela */
  converterTexto: '<rect x="3.5" y="3.5" width="9" height="8" rx="1"/><path d="M3.5 7.5h9M8 3.5v8"/><path class="t" d="M13.5 14h7M13.5 17h7M13.5 20h4.5"/><path d="M7 13.5v3.5a2 2 0 0 0 2 2h2.5M10.5 17.3l1.7 1.7-1.7 1.7"/>',
  textoEmTabela: '<path class="t" d="M3.5 5h7M3.5 8h7M3.5 11h4.5"/><rect x="12.5" y="12.5" width="8" height="8" rx="1"/><path d="M12.5 16.5h8M16.5 12.5v8"/><path d="M16 4.5h1.5a2 2 0 0 1 2 2V9M17.8 7.4 19.5 9l1.7-1.6"/>',
  /* v0.6.119: Layout da Tabela › Alinhamento e AutoAjuste */
  alinharCel: '<rect x="3.5" y="3.5" width="17" height="17" rx="2"/><path class="t" d="M8 10.5h8M9.5 13.5h5"/><path d="M8 10.5h8M9.5 13.5h5"/>',
  direcaoTexto: '<path d="M6 19V7.5l3.5-3.5L13 7.5V19M6 13h7"/><path d="M18 5v14M15.8 16.8 18 19l2.2-2.2"/>',
  margensCel: '<rect x="3.5" y="3.5" width="17" height="17" rx="2"/><rect x="7" y="7" width="10" height="10" rx="1" stroke-dasharray="1.6 1.6"/><path class="t" d="M9.2 10h5.6M9.2 12h5.6M9.2 14h3.6"/>',
  autoAjuste: '<rect x="3.5" y="5.5" width="17" height="13" rx="2"/><path d="M12 5.5v13"/><path d="M5.5 12h4.5M8.5 10.5 10 12l-1.5 1.5M18.5 12H14M15.5 10.5 14 12l1.5 1.5"/>',
  /* v0.6.118: as 6 Opções de Estilo de Tabela, cada uma com a parte pintada (no celular não há nome) */
  opCab: '<rect x="3.5" y="4.5" width="17" height="15" rx="2"/><rect class="f" x="3.5" y="4.5" width="17" height="4.5" rx="1"/><path d="M3.5 14h17M9.5 9v10.5M15 9v10.5"/>',
  opTot: '<rect x="3.5" y="4.5" width="17" height="15" rx="2"/><rect class="f" x="3.5" y="15" width="17" height="4.5" rx="1"/><path d="M3.5 10h17M9.5 4.5V15M15 4.5V15"/>',
  opTirasL: '<rect x="3.5" y="4.5" width="17" height="15" rx="2"/><rect class="t" x="3.5" y="8.25" width="17" height="3.75"/><rect class="t" x="3.5" y="15.75" width="17" height="3.75"/><path d="M3.5 8.25h17M3.5 12h17M3.5 15.75h17"/>',
  opCol1: '<rect x="3.5" y="4.5" width="17" height="15" rx="2"/><rect class="f" x="3.5" y="4.5" width="5" height="15" rx="1"/><path d="M8.5 9.5h12M8.5 14.5h12M14.5 4.5v15"/>',
  opColN: '<rect x="3.5" y="4.5" width="17" height="15" rx="2"/><rect class="f" x="15.5" y="4.5" width="5" height="15" rx="1"/><path d="M3.5 9.5h12M3.5 14.5h12M9.5 4.5v15"/>',
  opTirasC: '<rect x="3.5" y="4.5" width="17" height="15" rx="2"/><rect class="t" x="7.75" y="4.5" width="4.25" height="15"/><rect class="t" x="16.25" y="4.5" width="4.25" height="15"/><path d="M7.75 4.5v15M12 4.5v15M16.25 4.5v15"/>',
  /* v0.6.118: Layout da Tabela › Tamanho da Célula e Dados */
  distLinhas: '<rect x="3.5" y="3.5" width="17" height="17" rx="2"/><path d="M3.5 9.2h17M3.5 14.8h17"/><path class="t" d="M12 5v2.6M12 16.4V19"/>',
  distColunas: '<rect x="3.5" y="3.5" width="17" height="17" rx="2"/><path d="M9.2 3.5v17M14.8 3.5v17"/><path class="t" d="M5 12h2.6M16.4 12H19"/>',
  repetirCab: '<rect class="t" x="3.5" y="3.5" width="17" height="4.5" rx="1"/><rect x="3.5" y="3.5" width="17" height="7.5" rx="1.5"/><rect class="t" x="3.5" y="13" width="17" height="3" rx="1"/><rect x="3.5" y="13" width="17" height="7.5" rx="1.5"/>',
  /* v0.6.117: Design da Tabela › Bordas (o tracejado é a grade; a linha cheia é a borda que entra) */
  bdInf: '<path d="M4 4h16v16H4zM12 4v16M4 12h16" stroke-dasharray="1 2.2" opacity=".5"/><path d="M4 20h16" stroke-width="2.2"/>',
  bdSup: '<path d="M4 4h16v16H4zM12 4v16M4 12h16" stroke-dasharray="1 2.2" opacity=".5"/><path d="M4 4h16" stroke-width="2.2"/>',
  bdEsq: '<path d="M4 4h16v16H4zM12 4v16M4 12h16" stroke-dasharray="1 2.2" opacity=".5"/><path d="M4 4v16" stroke-width="2.2"/>',
  bdDir: '<path d="M4 4h16v16H4zM12 4v16M4 12h16" stroke-dasharray="1 2.2" opacity=".5"/><path d="M20 4v16" stroke-width="2.2"/>',
  bdTodas: '<path d="M4 4h16v16H4zM12 4v16M4 12h16" stroke-dasharray="1 2.2" opacity=".5"/><path d="M4 4h16v16H4zM12 4v16M4 12h16" stroke-width="2.2"/>',
  bdNenhuma: '<path d="M4 4h16v16H4zM12 4v16M4 12h16" stroke-dasharray="1 2.2" opacity=".5"/>',
  bdExternas: '<path d="M4 4h16v16H4zM12 4v16M4 12h16" stroke-dasharray="1 2.2" opacity=".5"/><path d="M4 4h16v16H4z" stroke-width="2.2"/>',
  bdInternas: '<path d="M4 4h16v16H4zM12 4v16M4 12h16" stroke-dasharray="1 2.2" opacity=".5"/><path d="M12 4v16M4 12h16" stroke-width="2.2"/>',
  bdHoriz: '<path d="M4 4h16v16H4zM12 4v16M4 12h16" stroke-dasharray="1 2.2" opacity=".5"/><path d="M4 12h16" stroke-width="2.2"/>',
  bdVert: '<path d="M4 4h16v16H4zM12 4v16M4 12h16" stroke-dasharray="1 2.2" opacity=".5"/><path d="M12 4v16" stroke-width="2.2"/>',
  /* v0.6.115 (0.7.1b): Layout da Tabela do Documento */
  linhaAcima: '<rect x="3.5" y="11" width="17" height="9.5" rx="2"/><path d="M3.5 15.75h17M9.5 11v9.5M15 11v9.5"/><rect class="t" x="3.5" y="3.5" width="17" height="5.5" rx="1.5"/><path d="M12 4.5v3.5M10.25 6.25h3.5"/>',
  linhaAbaixo: '<rect x="3.5" y="3.5" width="17" height="9.5" rx="2"/><path d="M3.5 8.25h17M9.5 3.5V13M15 3.5V13"/><rect class="t" x="3.5" y="15" width="17" height="5.5" rx="1.5"/><path d="M12 16v3.5M10.25 17.75h3.5"/>',
  colunaEsq: '<rect x="11" y="3.5" width="9.5" height="17" rx="2"/><path d="M15.75 3.5v17M11 9.5h9.5M11 15h9.5"/><rect class="t" x="3.5" y="3.5" width="5.5" height="17" rx="1.5"/><path d="M6.25 10.25v3.5M4.5 12h3.5"/>',
  colunaDir: '<rect x="3.5" y="3.5" width="9.5" height="17" rx="2"/><path d="M8.25 3.5v17M3.5 9.5H13M3.5 15H13"/><rect class="t" x="15" y="3.5" width="5.5" height="17" rx="1.5"/><path d="M17.75 10.25v3.5M16 12h3.5"/>',
  selCelula: '<rect x="3.5" y="4.5" width="17" height="15" rx="2"/><path d="M3.5 9.5h17M3.5 14.5h17M9.5 4.5v15M15 4.5v15"/><rect class="f" x="9.5" y="9.5" width="5.5" height="5"/>',
  selColuna: '<rect x="3.5" y="4.5" width="17" height="15" rx="2"/><path d="M3.5 9.5h17M3.5 14.5h17M9.5 4.5v15M15 4.5v15"/><rect class="f" x="9.5" y="4.5" width="5.5" height="15"/>',
  selLinha: '<rect x="3.5" y="4.5" width="17" height="15" rx="2"/><path d="M3.5 9.5h17M3.5 14.5h17M9.5 4.5v15M15 4.5v15"/><rect class="f" x="3.5" y="9.5" width="17" height="5"/>',
  excluirTab: '<rect x="3.5" y="3.5" width="13" height="12" rx="2"/><path d="M3.5 9.5h13M10 3.5v12"/><circle class="t" cx="17" cy="17" r="4"/><path d="M15.4 15.4l3.2 3.2M18.6 15.4l-3.2 3.2"/>',
  dividirCel: '<rect x="3.5" y="5.5" width="17" height="13" rx="2"/><path d="M12 5.5v13"/><path d="M9.5 12H6M7.5 10.5 6 12l1.5 1.5M14.5 12H18M16.5 10.5 18 12l-1.5 1.5"/>',
  dividirTab: '<rect x="3.5" y="3.5" width="17" height="7" rx="1.5"/><path d="M12 3.5v7"/><rect x="3.5" y="13.5" width="17" height="7" rx="1.5"/><path d="M12 13.5v7"/><path class="t" d="M3.5 12h17" stroke-dasharray="2 2"/>',
  /* v0.6.21 parte 3: Classificar de A a Z e de Z a A, Limpar filtro, papel, imprimir grade e letras, zoom 100% */
  az: '<path d="M7 4.5v15M4 16.5l3 3 3-3"/><path class="t" d="M13.5 10.5l2.5-6 2.5 6M14.3 8.6h3.4"/><path d="M13.5 13.5h5l-5 6h5"/>',
  za: '<path d="M7 4.5v15M4 16.5l3 3 3-3"/><path d="M13.5 4.5h5l-5 6h5"/><path class="t" d="M13.5 19.5l2.5-6 2.5 6M14.3 17.6h3.4"/>',
  limparFiltro: '<path class="t" d="M3.5 5h12.5l-4.8 5.8v4.2l-2.9 1.4v-5.6z"/><path d="M15.5 14.5l4.5 4.5M20 14.5l-4.5 4.5"/>',
  papel: `<path class="t" d="${FOLHA}"/><path d="${DOBRA}"/><path d="M8.5 13.5h7M10 12l-1.5 1.5L10 15M14 12l1.5 1.5L14 15"/>`,
  imprimirGrade: '<rect x="4.5" y="3.5" width="15" height="17" rx="2"/><path class="t" d="M4.5 9.2h15M4.5 14.8h15M9.5 3.5v17M14.5 3.5v17"/>',
  imprimirTitulos: '<rect x="4.5" y="3.5" width="15" height="17" rx="2"/><path class="t" d="M4.5 5.5a2 2 0 0 1 2-2h11a2 2 0 0 1 2 2V7.5h-15zM4.5 7.5H8.5v13h-2a2 2 0 0 1-2-2z"/><path d="M11.5 11.5h5M11.5 15h5"/>',
  zoom100: '<circle class="t" cx="10.5" cy="10.5" r="6.5"/><path d="M15.3 15.3L20 20M8.2 8.6l1.3-1v5.8M12.3 9v.01M12.3 12.3v.01"/>',
  /* v0.6.16 (Ponte 1): pasta com etiqueta (documento interno) e bandeja com seta para cima (vai para o Cwork) */
  interno: `<path class="t" d="M3.5 7.5V18a1.5 1.5 0 0 0 1.5 1.5h14a1.5 1.5 0 0 0 1.5-1.5V9.5A1.5 1.5 0 0 0 19 8h-7l-2-2.5H5A1.5 1.5 0 0 0 3.5 7z"/><path d="M9 14h6M9 16.5h3.5"/>`,
  camposCwork: `<rect class="t" x="3.5" y="4.5" width="17" height="15" rx="1.5"/><path d="M3.5 9.5h17M9.5 9.5v10"/><path d="M12.5 13h5M12.5 16h3"/>`,
  cwork: `<path class="t" d="M3.5 14.5h4.5l1.5 2.5h5l1.5-2.5h4.5v4.5a1.5 1.5 0 0 1-1.5 1.5H5a1.5 1.5 0 0 1-1.5-1.5z"/><path d="M12 3.5v9M8.5 7 12 3.5 15.5 7"/>`,
  /* Arquivo */
  novo: `<path class="t" d="${FOLHA}"/><path d="${DOBRA}"/><path d="M12 11.5v6M9 14.5h6"/>`,
  renomear: '<path class="t" d="M14.6 5.4l4 4L9 19H5v-4z"/><path d="M12.6 7.4l4 4"/><path d="M13.5 20.5h7"/>',
  abrir: '<path d="M3.5 17.5V6A1.5 1.5 0 0 1 5 4.5h3.8l2 2.2H17a1.5 1.5 0 0 1 1.5 1.5V10"/><path class="t" d="M3.6 18.4l2.5-7a1.5 1.5 0 0 1 1.4-1h12.4a.8.8 0 0 1 .8 1.1l-2.5 7a1.5 1.5 0 0 1-1.4 1H4.4a.8.8 0 0 1-.8-1.1z"/>',
  excel: `<path class="t" d="${FOLHA}"/><path d="${DOBRA}"/><path d="M8.5 12h7v5.5h-7zM8.5 14.75h7M12 12v5.5"/>`,
  baixar: `<path class="t" d="${FOLHA}"/><path d="${DOBRA}"/><path d="M12 10.5v6.5M9.3 14.4l2.7 2.7 2.7-2.7"/>`,
  relatorio: '<rect class="t" x="5" y="4.5" width="14" height="16" rx="2"/><path d="M9 4.5V3.5h6v1"/><path d="M8.3 10.2l1.3 1.3 2.3-2.4M8.3 15.2l1.3 1.3 2.3-2.4M14 10.5h2.2M14 15.5h2.2"/>',
  pdf: `<path class="t" d="${FOLHA}"/><path d="${DOBRA}"/><path d="M8.3 17.5v-4.3h1.2a1.15 1.15 0 0 1 0 2.3H8.3M11.9 17.5v-4.3h.7a2.15 2.15 0 0 1 0 4.3zM16.4 13.2h-1.8v4.3M14.6 15.4h1.4" stroke-width="1.3"/>`,
  imprimir: '<path d="M7 8.5v-4a1 1 0 0 1 1-1h8a1 1 0 0 1 1 1v4"/><path class="t" d="M7 17H5a1.5 1.5 0 0 1-1.5-1.5V10A1.5 1.5 0 0 1 5 8.5h14a1.5 1.5 0 0 1 1.5 1.5v5.5A1.5 1.5 0 0 1 19 17h-2"/><rect x="7" y="13.5" width="10" height="7" rx="1"/><path d="M16.8 11.3v.01"/>',
  versoes: '<path d="M4.6 12a7.4 7.4 0 1 0 2.2-5.2"/><path d="M4.2 4.4v3.8H8"/><path class="t" d="M12 8v4.4l3 1.8"/>',
  linhaTempo: '<path d="M3.5 12h17"/><circle class="t" cx="6.5" cy="12" r="2"/><circle class="t" cx="12" cy="12" r="2"/><circle class="t" cx="17.5" cy="12" r="2"/><path d="M6.5 10V6.5M17.5 10V6.5M12 14v3.5"/>',
  lancar: '<path class="t" d="M3.5 7A1.5 1.5 0 0 1 5 5.5h4l2 2h8A1.5 1.5 0 0 1 20.5 9v9a1.5 1.5 0 0 1-1.5 1.5H5A1.5 1.5 0 0 1 3.5 18z"/><path d="M12 10.5v6M9.5 14l2.5 2.5 2.5-2.5"/>',
  lixeira: '<path d="M4.5 7h15"/><path d="M9.5 7V5a1 1 0 0 1 1-1h3a1 1 0 0 1 1 1v2"/><path class="t" d="M6.5 7l.9 12a1.5 1.5 0 0 0 1.5 1.4h6.2a1.5 1.5 0 0 0 1.5-1.4L17.5 7"/><path d="M10 11v5.5M14 11v5.5"/>',
  /* Área de transferência */
  colar: '<path class="t" d="M8.5 5H7a1.5 1.5 0 0 0-1.5 1.5V19A1.5 1.5 0 0 0 7 20.5h10a1.5 1.5 0 0 0 1.5-1.5V6.5A1.5 1.5 0 0 0 17 5h-1.5"/><rect x="8.5" y="3.5" width="7" height="3.5" rx="1"/><path d="M9 11.5h6M9 15h4"/>',
  colarValores: '<path class="t" d="M8.5 5H7a1.5 1.5 0 0 0-1.5 1.5V19A1.5 1.5 0 0 0 7 20.5h10a1.5 1.5 0 0 0 1.5-1.5V6.5A1.5 1.5 0 0 0 17 5h-1.5"/><rect x="8.5" y="3.5" width="7" height="3.5" rx="1"/><path d="M9.5 11v6M8.5 12l1-1M13 11h2.5l-1.5 2.2a1.6 1.6 0 1 1-1.2 2.6"/>', /* v0.6.194: Colar Valores (123) */
  transpor: '<rect class="t" x="3.5" y="3.5" width="9" height="5" rx="1"/><rect x="15.5" y="11.5" width="5" height="9" rx="1"/><path d="M12.5 13.5a5 5 0 0 0-5-5M5.5 14.5l2-1.5 1.5 2M15 6h3.5v3.5"/>', /* v0.6.194: Transpor */
  orientacaoTexto: '<path d="M5 18.5l5.5-13 5.5 13M7.2 13.5h6.6"/><path class="t" d="M14.5 4.5l5 2.2-2.2 5M19.5 6.7A9 9 0 0 1 21 11"/>', /* v0.6.194: Orientação do texto (Excel) */
  diminuirRecuo: '<path d="M10 5.5h10M10 10h10M10 14h10M4 18.5h16"/><path class="t" d="M7 7.5L4 10l3 2.5z"/>', /* v0.6.194 */
  aumentarRecuo: '<path d="M10 5.5h10M10 10h10M10 14h10M4 18.5h16"/><path class="t" d="M4 7.5L7 10l-3 2.5z"/>', /* v0.6.194 */
  estilosCelula: '<rect class="t" x="3.5" y="4.5" width="7.5" height="6" rx="1"/><rect x="13" y="4.5" width="7.5" height="6" rx="1"/><rect x="3.5" y="13.5" width="7.5" height="6" rx="1"/><rect class="t" x="13" y="13.5" width="7.5" height="6" rx="1"/>', /* v0.6.194 */
  macros: '<rect x="4" y="5" width="16" height="14" rx="2"/><path d="M7.5 10l2.5 2-2.5 2M12 15h4"/>', macroGravar: '<rect x="4" y="5" width="16" height="14" rx="2"/><circle class="t" cx="12" cy="12" r="3.2"/>', macroPausar: '<rect x="4" y="5" width="16" height="14" rx="2"/><path class="t" d="M10 9.5v5M14 9.5v5"/>', macroParar: '<rect x="4" y="5" width="16" height="14" rx="2"/><rect class="t" x="9.5" y="9.5" width="5" height="5" rx=".6"/>', teclado: '<rect x="3" y="6.5" width="18" height="11" rx="2"/><path d="M6.5 10h1M10 10h1M13.5 10h1M17 10h.5M6.5 13.5h1M17 13.5h.5"/><path class="t" d="M9.5 13.5h5"/>', /* v0.6.208: Macros e Personalizar Teclado */ personalizarFaixa: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 9.5h18"/><path class="t" d="M7 13h4M7 16h7M15.5 13.5l1.5 1.5 2.5-3"/>', /* v0.6.209 */ caixaSim: '<rect x="5.5" y="5.5" width="13" height="13" rx="2"/><path class="t" d="M8.5 12.2l2.4 2.4 4.6-5"/>', caixaNao: '<rect x="5.5" y="5.5" width="13" height="13" rx="2"/>', /* v0.6.205: caixas de marcar do Exibir › Mostrar */ titulosPl: '<rect x="3.5" y="3.5" width="17" height="17" rx="1.5"/><path class="t" d="M3.5 8.5h17M8.5 3.5v17"/><path d="M12 6.3h4M5.2 12v4"/>', /* v0.6.195: Títulos (A B C e 1 2 3) */ rastrearPrec: '<rect x="3" y="4" width="6" height="5" rx="1"/><rect class="t" x="14" y="15" width="7" height="5" rx="1"/><circle cx="6" cy="6.5" r=".9"/><path class="t" d="M6.8 7.4l7 7.4"/><path class="t" d="M10.6 14.6h3.4v-3.4"/>', rastrearDep: '<rect class="t" x="3" y="4" width="6" height="5" rx="1"/><rect x="14" y="15" width="7" height="5" rx="1"/><circle cx="6" cy="6.5" r=".9"/><path class="t" d="M6.8 7.4l7 7.4"/><path class="t" d="M10.6 14.6h3.4v-3.4"/><path d="M14 8.5h5M16.5 6v5"/>', removerSetas: '<path class="t" d="M4 17L14 7"/><path class="t" d="M9.5 7H14v4.5"/><path d="M14 14l6 6M20 14l-6 6"/>', mostrarFormulas: '<rect x="3.5" y="4.5" width="17" height="15" rx="1.5"/><path d="M3.5 9h17M9 9v10.5"/><path class="t" d="M12 13.5h5M12 16h5"/><path d="M5.3 13.5h2M5.3 15.7h2"/>', estatPasta: '<rect x="3.5" y="3.5" width="17" height="17" rx="1.5"/><path class="t" d="M7.5 16.5v-4M11.5 16.5v-8M15.5 16.5v-6"/><path d="M6 7h3"/>', zoomSel: '<path d="M3.5 8V4.5a1 1 0 0 1 1-1H8M16 3.5h3.5a1 1 0 0 1 1 1V8M20.5 16v3.5a1 1 0 0 1-1 1H16M8 20.5H4.5a1 1 0 0 1-1-1V16"/><circle class="t" cx="11" cy="11" r="3.6"/><path d="M13.6 13.6l3 3"/>', galMais: '<path d="M6 7h12"/><path class="t" d="M7 11l5 5 5-5"/>', colarMesclar: '<rect x="5" y="4" width="11" height="15" rx="1.5"/><path d="M8.5 4V3h4v1"/><path class="t" d="M12 13l3 3 5-6"/>', colarTexto: '<rect x="5" y="4" width="11" height="15" rx="1.5"/><path d="M8.5 4V3h4v1"/><path class="t" d="M14 12h6M17 12v8"/>', /* v0.6.196: Auditoria de Fórmulas; v0.6.197: Estatísticas e Zoom na Seleção; v0.6.201: Opções de Colagem do Documento */ alternarModos: '<rect x="5" y="3.5" width="14" height="17" rx="1.5"/><path class="t" d="M12 3.5v17"/><path d="M12 7.5a4.5 4.5 0 0 1 0 9z" fill="currentColor"/>', comLista: '<rect x="3.5" y="4" width="17" height="16" rx="1.5"/><path class="t" d="M14 4v16"/><path d="M15.8 8h3M15.8 11h3M15.8 14h3"/>', /* v0.6.213 */ opcoesDoc: '<path d="M6 3.5h8l4 4v13H6z"/><path class="t" d="M14 3.5v4h4"/><circle cx="12" cy="14" r="2.2"/><path class="t" d="M12 10.3v1.5M12 16.2v1.5M8.3 14h1.5M14.2 14h1.5"/>', /* v0.6.214 */
  recortar: '<circle cx="6.5" cy="17.5" r="2.5"/><circle cx="17.5" cy="17.5" r="2.5"/><path d="M8.4 15.9L17 4.5M15.6 15.9L7 4.5"/>',
  copiar: '<rect class="t" x="8.5" y="8.5" width="12" height="12" rx="2"/><path d="M15.5 8.5v-3a2 2 0 0 0-2-2h-8a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h3"/>',
  pincel: '<rect class="t" x="4" y="3.5" width="13" height="5.5" rx="1.5"/><path d="M17 6.2h2a1 1 0 0 1 1 1V11a1 1 0 0 1-1 1h-7v2.5"/><rect x="10.5" y="14.5" width="3" height="6" rx="1"/>',
  /* Fonte */
  negrito: '<path d="M7.5 5h5.3a3.25 3.25 0 0 1 0 6.5H7.5zM7.5 11.5h6.2a3.5 3.5 0 0 1 0 7H7.5z" stroke-width="1.9"/>',
  italico: '<path d="M10.5 4.5H17M7 19.5h6.5M14.2 4.5L9.8 19.5"/>',
  sublinhado: '<path d="M7 4.5V11a5 5 0 0 0 10 0V4.5M5.5 20h13"/>',
  bordas: '<path d="M4 4h16M4 4v16M20 4v16M12 4v16M4 12h16" stroke-dasharray="0 3"/><path d="M4 20h16"/>',
  balde: '<path class="t" d="M11 3.8l6.7 6.7-6.2 6.2a1.5 1.5 0 0 1-2.1 0l-4.6-4.6a1.5 1.5 0 0 1 0-2.1z"/><path d="M4.6 10.5h12.6"/><path d="M19.6 13.2s1.6 2 1.6 3.1a1.6 1.6 0 0 1-3.2 0c0-1.1 1.6-3.1 1.6-3.1z"/><path class="barra b-fundo" d="M4 21h11" stroke-width="2.4"/>',
  corfonte: '<path d="M7 16.5L12 4.5l5 12M8.9 12.2h6.2"/><path class="barra b-letra" d="M4.5 20.6h15" stroke-width="2.4"/>',
  fonte: '<path d="M3.5 17.5L8 6.5l4.5 11M5.2 13.5h5.6"/><circle class="t" cx="16.5" cy="14.5" r="2.6"/><path d="M19.1 11v6.5"/>',
  /* Alinhamento */
  /* v0.6.21 (faixa igual ao Excel): alinhar em cima, no meio e embaixo; aumentar e diminuir a letra */
  acima: '<path d="M4 5h16"/><path d="M7.5 9h9M7.5 12.5h9M7.5 16h9"/>',
  ameio: '<path d="M4 12h16"/><path d="M7.5 7.5h9M7.5 16.5h9"/>',
  abaixo: '<path d="M4 19h16"/><path d="M7.5 8h9M7.5 11.5h9M7.5 15h9"/>',
  letraMais: '<path d="M3.5 19.5 9 6l5.5 13.5M5.5 14.5h7"/><path d="M18 11V4.5M15.5 7 18 4.5 20.5 7"/>',
  letraMenos: '<path d="M4.5 19.5 8.5 9.5l4 10M6 16h5"/><path d="M18 4.5V11M15.5 8.5 18 11l2.5-2.5"/>',
  aesq: '<path d="M4 6h16M4 10h10M4 14h16M4 18h10"/>',
  acen: '<path d="M4 6h16M7 10h10M4 14h16M7 18h10"/>',
  adir: '<path d="M4 6h16M10 10h10M4 14h16M10 18h10"/>',
  quebrar: '<path d="M4 6h16M4 12h12.5a3 3 0 0 1 0 6H13"/><path d="M15 16l-2 2 2 2"/><path d="M4 18h5"/>',
  mesclar: '<rect class="t" x="3.5" y="5.5" width="17" height="13" rx="2"/><path d="M12 5.5v2.5M12 16v2.5"/><path d="M8 12h8M10 10l-2 2 2 2M14 10l2 2-2 2"/>',
  /* Número */
  moeda: '<path d="M15.5 8c-.6-1.3-1.9-2-3.5-2-2 0-3.5 1.1-3.5 2.7 0 3.9 7 2.1 7 6 0 1.6-1.5 2.8-3.5 2.8-1.7 0-3.1-.8-3.7-2.1M12 4v16"/>',
  pct: '<path d="M18.5 5.5l-13 13"/><circle class="t" cx="7.5" cy="7.5" r="2.3"/><circle class="t" cx="16.5" cy="16.5" r="2.3"/>',
  milhar: '<ellipse cx="5.6" cy="12" rx="2" ry="3.5"/><ellipse cx="12.4" cy="12" rx="2" ry="3.5"/><ellipse cx="18.4" cy="12" rx="2" ry="3.5"/><path d="M8.9 16.4l-.5 1.6" stroke-width="1.8"/>',
  maisdec: '<path d="M3.8 16v.01" stroke-width="2.4"/><ellipse class="t" cx="8.6" cy="12.5" rx="2.2" ry="3.5"/><path d="M14 12.5h6.5M17.25 9.25v6.5"/>',
  menosdec: '<path d="M3.8 16v.01" stroke-width="2.4"/><ellipse class="t" cx="8.6" cy="12.5" rx="2.2" ry="3.5"/><path d="M14 12.5h6.5"/>',
  formatoNum: '<path d="M10 4.5l-2 15M16.5 4.5l-2 15M5 9h14.5M4.5 15h14.5"/>',
  /* Células */
  /* v0.6.2 (R02): a linha/coluna que entra ou sai é a faixa colorida no meio da tabela, com + ou x dentro; nada parecido com Nova aba */
  linhaMais: '<rect x="3.5" y="3.5" width="17" height="17" rx="2"/><rect class="t" x="3.5" y="9" width="17" height="6.5"/><path d="M9.5 3.5V9M9.5 15.5v5M15 3.5V9M15 15.5v5"/><path d="M12 10.6v3.3M10.35 12.25h3.3"/>',
  linhaMenos: '<rect x="3.5" y="3.5" width="17" height="17" rx="2"/><rect class="t" x="3.5" y="9" width="17" height="6.5"/><path d="M9.5 3.5V9M9.5 15.5v5M15 3.5V9M15 15.5v5"/><path d="M10.6 10.85l2.8 2.8M13.4 10.85l-2.8 2.8"/>',
  colunaMais: '<rect x="3.5" y="3.5" width="17" height="17" rx="2"/><rect class="t" x="8.75" y="3.5" width="6.5" height="17"/><path d="M3.5 9.5h5.25M15.25 9.5h5.25M3.5 15h5.25M15.25 15h5.25"/><path d="M12 10.6v3.3M10.35 12.25h3.3"/>',
  colunaMenos: '<rect x="3.5" y="3.5" width="17" height="17" rx="2"/><rect class="t" x="8.75" y="3.5" width="6.5" height="17"/><path d="M3.5 9.5h5.25M15.25 9.5h5.25M3.5 15h5.25M15.25 15h5.25"/><path d="M10.6 10.85l2.8 2.8M13.4 10.85l-2.8 2.8"/>',
  /* Estilos e edição */
  condicional: '<rect x="3.5" y="4" width="17" height="16" rx="2"/><rect class="t" x="10" y="9.5" width="10.5" height="5"/><path d="M3.5 9.5h17M3.5 14.5h17M10 4v16"/>',
  tabela: '<rect x="3.5" y="4.5" width="17" height="15" rx="2"/><path class="t" d="M3.5 6.5a2 2 0 0 1 2-2h13a2 2 0 0 1 2 2v3h-17z"/><path d="M3.5 14.5h17M9.5 9.5v10M15 9.5v10"/>',
  dinamica: '<rect x="3.5" y="3.5" width="17" height="17" rx="2"/><path class="t" d="M3.5 5.5a2 2 0 0 1 2-2h3v17h-3a2 2 0 0 1-2-2z"/><path d="M8.5 8.5h12"/><path d="M12 12.5h4.5a1.5 1.5 0 0 1 1.5 1.5v3"/><path d="M16.3 15.6l1.7 1.7 1.7-1.7"/>',
  soma: '<path d="M17 6V4.5H6.5l6 7.5-6 7.5H17V18"/>',
  borracha: '<path class="t" d="M13.4 4.9l5.7 5.7a1.5 1.5 0 0 1 0 2.1L12.8 19H8.6l-3.7-3.7a1.5 1.5 0 0 1 0-2.1l6.4-8.3a1.5 1.5 0 0 1 2.1 0z"/><path d="M8.7 9.5l6 6M12.8 19.5h7.4"/>',
  limparFormato: '<path d="M4.5 17L9 5.5 13.5 17M6.2 13h5.6"/><path d="M15.5 14.5l5 5M20.5 14.5l-5 5"/>',
  localizar: '<circle class="t" cx="10.5" cy="10.5" r="6.5"/><path d="M15.3 15.3L20 20"/>',
  filtro: '<path class="t" d="M4 5h16l-6.2 7.4V18l-3.6 1.8v-7.4z"/>',
  /* Inserir */
  novaAba: '<path d="M3.5 19.5h17"/><path class="t" d="M5.5 19.5V9A1.5 1.5 0 0 1 7 7.5h7A1.5 1.5 0 0 1 15.5 9v10.5"/><path d="M19 3.5v5M16.5 6h5"/>',
  status: '<rect class="t" x="3.5" y="7.5" width="17" height="9" rx="4.5"/><circle class="f" cx="8" cy="12" r="2.2"/><path d="M12.5 12h4.5"/>',
  foto: '<path class="t" d="M4 8.5A1.5 1.5 0 0 1 5.5 7h2L9 5h6l1.5 2h2A1.5 1.5 0 0 1 20 8.5v9a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 17.5z"/><circle cx="12" cy="12.8" r="3.2"/>',
  imagem: '<rect class="t" x="3.5" y="4.5" width="17" height="15" rx="2"/><circle cx="9" cy="9.5" r="1.6"/><path d="M20.5 15.5l-4.6-4.6a1.5 1.5 0 0 0-2.1 0L5 19.5"/>',
  grafico: '<path d="M4 4v16h16"/><rect class="t" x="7.5" y="12" width="3" height="5" rx=".8"/><rect class="t" x="12" y="7" width="3" height="10" rx=".8"/><rect class="t" x="16.5" y="10" width="3" height="7" rx=".8"/>',
  assinatura: '<path d="M3.5 16.5c2.5 0 3.6-8.5 5.8-8.5 1.8 0 .6 7 2.8 7 1.7 0 2-2.8 3.6-2.8 1.3 0 1.4 1.8 4.3 1.8"/><path d="M3.5 20h17"/>',
  abaGrafico: '<path d="M3.5 9h6l1.5-3.5h9.5V9"/><path d="M3.5 9v9.5h17V9"/><rect class="t" x="7" y="13" width="2.6" height="3.5" rx=".6"/><rect class="t" x="11" y="11" width="2.6" height="5.5" rx=".6"/><rect class="t" x="15" y="14" width="2.6" height="2.5" rx=".6"/>',
  linkTirar: '<path d="M10 14a4 4 0 0 0 5.7 0l1.3-1.3M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l.6-.6"/><path d="M14.5 5.5l-.6 1.6M18 9l-1.6.6M5 4l14 16"/>',
  link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
  botao: '<rect class="t" x="3.5" y="7" width="17" height="10" rx="3"/><path d="M9 12h5.5M12.5 10l2 2-2 2"/>',
  formas: '<circle class="t" cx="9" cy="9.5" r="5"/><rect x="10.5" y="11" width="9.5" height="9" rx="2"/>',
  comentar: '<path class="t" d="M5 5h14a1.5 1.5 0 0 1 1.5 1.5v8A1.5 1.5 0 0 1 19 16h-8l-4.5 3.5V16H5a1.5 1.5 0 0 1-1.5-1.5v-8A1.5 1.5 0 0 1 5 5z"/><path d="M12 8v5M9.5 10.5h5"/>',
  comentarios: '<path class="t" d="M5 5h14a1.5 1.5 0 0 1 1.5 1.5v8A1.5 1.5 0 0 1 19 16h-8l-4.5 3.5V16H5a1.5 1.5 0 0 1-1.5-1.5v-8A1.5 1.5 0 0 1 5 5z"/><path d="M7.5 9h9M7.5 12h5.5"/>',
  /* v0.6.7: Painel e aba Gráfico */
  painelNovo: '<rect class="t" x="3.5" y="4.5" width="8" height="6" rx="1.5"/><rect x="12.5" y="4.5" width="8" height="6" rx="1.5"/><rect x="3.5" y="11.5" width="8" height="8" rx="1.5"/><rect class="t" x="12.5" y="11.5" width="8" height="8" rx="1.5"/>',
  painelGrafico: '<rect x="3.5" y="4.5" width="17" height="15" rx="2"/><rect class="t" x="7" y="12" width="2.6" height="4.5" rx=".6"/><rect class="t" x="11" y="9" width="2.6" height="7.5" rx=".6"/><rect class="t" x="15" y="11" width="2.6" height="5.5" rx=".6"/>',
  painelNumero: '<rect class="t" x="3.5" y="5.5" width="17" height="13" rx="2"/><path d="M7 9.5l1.6-1v7M11.5 9a1.7 1.7 0 0 1 3.3.5c0 1.5-3.3 3.2-3.3 6h3.5"/><path d="M17 13l1.3-1.6L19.6 13"/>',
  painelTexto: '<rect x="3.5" y="4.5" width="17" height="15" rx="2"/><path d="M7.5 8.5h9M12 8.5v8"/><path class="t" d="M6 15.5h3"/>',
  painelTabela: '<rect class="t" x="3.5" y="4.5" width="17" height="4" rx="1.5"/><rect x="3.5" y="4.5" width="17" height="15" rx="2"/><path d="M3.5 13h17M10 8.5v11"/>',
  painelArrumar: '<rect class="t" x="3.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="3.5" y="13.5" width="17" height="7" rx="1.5"/><path d="M17 12v-1M7 12v-1"/>',
  painelPdf: '<path class="t" d="M13.5 3.5H7A1.5 1.5 0 0 0 5.5 5v14A1.5 1.5 0 0 0 7 20.5h10a1.5 1.5 0 0 0 1.5-1.5V8.5z"/><path d="M13.5 3.5v5h5"/><rect x="8" y="11.5" width="3.5" height="3" rx=".6"/><rect x="12.5" y="11.5" width="3.5" height="6" rx=".6"/><rect x="8" y="15.5" width="3.5" height="2" rx=".5"/>',
  painelMudar: '<rect x="3.5" y="4.5" width="10" height="8" rx="1.5"/><path class="t" d="M15.8 9.7l2.5 2.5-6.6 6.6-3.2.7.7-3.2z"/>',
  painelExcluir: '<rect x="3.5" y="4.5" width="10" height="8" rx="1.5"/><path class="t" d="M12.5 13.5h7l-.7 6.5h-5.6z"/><path d="M11.5 13.5h9M15 11.5h2"/>',
  graficoImagem: '<path d="M4 4v13h13"/><rect class="t" x="7" y="10" width="2.6" height="5" rx=".6"/><rect class="t" x="11" y="7" width="2.6" height="8" rx=".6"/><path d="M18.5 12v8M15.5 17l3 3 3-3"/>',
  graficoDuplicar: '<rect x="8.5" y="8.5" width="12" height="12" rx="2"/><path d="M5.5 15.5h-.5A1.5 1.5 0 0 1 3.5 14V5A1.5 1.5 0 0 1 5 3.5h9A1.5 1.5 0 0 1 15.5 5v.5"/><rect class="t" x="11" y="14" width="2" height="4" rx=".5"/><rect class="t" x="15" y="11.5" width="2" height="6.5" rx=".5"/>',
  graficoModelo: '<path class="t" d="M12 3.5l2.4 4.9 5.4.8-3.9 3.8.9 5.4-4.8-2.6-4.8 2.6.9-5.4-3.9-3.8 5.4-.8z"/><path d="M8 20.5h8"/>',
  graficoErro: '<path d="M4 4v16h16"/><rect class="t" x="7.5" y="11" width="3" height="6" rx=".8"/><rect class="t" x="13.5" y="8" width="3" height="9" rx=".8"/><path d="M9 7.5v6M7.8 7.5h2.4M15 4.5v6M13.8 4.5h2.4"/>',
  /* Layout da Página */
  margens: '<rect x="4.5" y="3.5" width="15" height="17" rx="2"/><rect class="t" x="7.5" y="7" width="9" height="10" rx=".6" stroke-dasharray="2 1.8"/>',
  orientacao: '<rect x="3.5" y="3.5" width="9.5" height="13" rx="1.5"/><rect class="t" x="8.5" y="11" width="12" height="9.5" rx="1.5"/><path d="M16 4.5h1.5a2 2 0 0 1 2 2V8"/>',
  area: `${CANTOS}<rect class="t" x="8" y="8" width="8" height="8" rx="1"/>`,
  quebraPag: '<path d="M6 3.5V8a1 1 0 0 0 1 1h10a1 1 0 0 0 1-1V3.5M6 20.5V16a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v4.5"/><path d="M3.5 12h17" stroke-dasharray="2.4 2.4"/>',
  semQuebras: '<path d="M6 3.5V8a1 1 0 0 0 1 1h10a1 1 0 0 0 1-1V3.5M6 20.5V16a1 1 0 0 1 1-1h3.5"/><path d="M3.5 12h8" stroke-dasharray="2.4 2.4"/><path d="M15 13l5 5M20 13l-5 5"/>',
  titulos: '<rect x="4.5" y="3.5" width="15" height="17" rx="2"/><path class="t" d="M4.5 5.5a2 2 0 0 1 2-2h11a2 2 0 0 1 2 2V8h-15z"/><path d="M7.5 12h9M7.5 15.5h9"/>',
  cabRod: '<rect x="4.5" y="3.5" width="15" height="17" rx="2"/><path class="t" d="M4.5 5.5a2 2 0 0 1 2-2h11a2 2 0 0 1 2 2V8h-15zM4.5 16h15v2.5a2 2 0 0 1-2 2h-11a2 2 0 0 1-2-2z"/><path d="M8 12h8"/>',
  limparArea: '<path d="M4 8.5V4h4.5M15.5 4H20v4.5M4 15.5V20h4.5"/><path d="M14.5 14.5l5 5M19.5 14.5l-5 5"/>',
  /* Fórmulas */
  funcao: '<path d="M12 4.5c-1.8 0-2.5 1-2.8 2.8L7.6 17c-.3 1.8-1 2.5-2.6 2.5M6.3 10H12"/><path d="M14.5 10.5l5.5 7M20 10.5l-5.5 7"/>',
  nome: '<path class="t" d="M4 5.5A1.5 1.5 0 0 1 5.5 4h6.4a1.5 1.5 0 0 1 1.06.44l6.6 6.6a1.5 1.5 0 0 1 0 2.12l-5.9 5.9a1.5 1.5 0 0 1-2.12 0l-6.6-6.6A1.5 1.5 0 0 1 4 10.4z"/><circle cx="8.3" cy="8.3" r="1.3"/>',
  nomes: '<path d="M10 6.5h10M10 12h10M10 17.5h10"/><circle class="f" cx="5.2" cy="6.5" r="1.3"/><circle class="f" cx="5.2" cy="12" r="1.3"/><circle class="f" cx="5.2" cy="17.5" r="1.3"/>',
  linhaTitulos: '<rect x="3.5" y="4.5" width="17" height="15" rx="2"/><path class="t" d="M3.5 6.5a2 2 0 0 1 2-2h13a2 2 0 0 1 2 2v3h-17z"/><path d="M3.5 14.5h17"/><path d="M7 7h5" stroke-width="2"/>',
  explicar: '<circle class="t" cx="12" cy="12" r="8.5"/><path d="M9.6 9.6a2.5 2.5 0 1 1 3.4 2.3c-.7.3-1 .8-1 1.5v.4"/><path d="M12 16.6v.01" stroke-width="2"/>',
  origem: '<circle class="t" cx="6" cy="6.5" r="2.5"/><circle class="t" cx="18" cy="17.5" r="2.5"/><path d="M8.5 6.5H15a3 3 0 0 1 3 3V15"/><path d="M16 13l2 2 2-2"/><path d="M6 9v8.5h9.5" stroke-dasharray="0 2.6"/>',
  fluxo: '<rect class="t" x="3" y="4" width="6" height="4.5" rx="1"/><rect class="t" x="3" y="15.5" width="6" height="4.5" rx="1"/><rect x="15" y="9.75" width="6" height="4.5" rx="1"/><path d="M9 6.25h2.5a1.5 1.5 0 0 1 1.5 1.5V12h2M9 17.75h2.5a1.5 1.5 0 0 0 1.5-1.5V12"/>',
  verificar: '<path class="t" d="M12 3.5l7 2.8v5.2c0 4.3-3 7.6-7 9-4-1.4-7-4.7-7-9V6.3z"/><path d="M8.8 12.2l2.2 2.2 4.2-4.4"/>',
  montar: '<path d="M4.5 19.5l10-10"/><path class="t" d="M13 8l3 3 1.6-1.6a1 1 0 0 0 0-1.4l-1.6-1.6a1 1 0 0 0-1.4 0z"/><path d="M18.5 3.5v3M17 5h3M19.5 13v2.6M18.2 14.3h2.6M9.5 4v2.6M8.2 5.3h2.6"/>',
  /* Dados */
  graficoEditar: '<path d="M4 4v16h16"/><rect class="t" x="7" y="13" width="2.6" height="4" rx=".7"/><rect class="t" x="11.2" y="9" width="2.6" height="8" rx=".7"/><path d="M15.4 11.2l3.2 3.2-3.8 3.8h-3.2v-3.2z"/>',
  graficoEstilo: '<path d="M4 4v16h16"/><rect class="t" x="7.5" y="12" width="3" height="5" rx=".8"/><rect class="t" x="12" y="7" width="3" height="10" rx=".8"/><path d="M17.2 4.2l.6 1.5 1.5.6-1.5.6-.6 1.5-.6-1.5-1.5-.6 1.5-.6z"/>',
  graficoCores: '<path d="M4 4v16h16"/><rect x="7.5" y="12" width="3" height="5" rx=".8"/><rect class="t" x="12" y="7" width="3" height="10" rx=".8"/><circle class="f" cx="18" cy="8.5" r="1.6"/><circle cx="18" cy="13" r="1.6"/>',
  graficoSemaforo: '<path d="M4 4v16h16"/><rect class="t" x="7" y="12" width="3" height="5" rx=".8"/><rect x="11.5" y="8" width="3" height="9" rx=".8"/><rect class="t" x="16" y="10.5" width="3" height="6.5" rx=".8"/><path d="M7 7.5h12" stroke-dasharray="2 2"/>',
  graficoExcluir: '<path d="M4 4v16h16"/><rect class="t" x="7.5" y="13" width="3" height="4" rx=".8"/><rect class="t" x="12" y="10" width="3" height="7" rx=".8"/><path d="M15.5 4.5l4 4M19.5 4.5l-4 4"/>',
  filtroRef: '<path class="t" d="M3.5 5h12.5l-4.8 5.8v4.2l-2.9 1.4v-5.6z"/><path d="M20 13.2a3.6 3.6 0 1 0-.9 3.2M20.2 10.4v2.9h-2.9"/>',
  classificar: '<path d="M7 4.5v15M4 16.5l3 3 3-3"/><path d="M13.5 6h7M13.5 11h5M13.5 16h3"/>',
  validacao: '<rect class="t" x="3.5" y="5" width="17" height="14" rx="2"/><path d="M8.3 12.2l2.5 2.5 5-5"/>',
  /* v0.6.36: uma coluna com texto se abre em três (Texto para colunas) */
  textoColunas: '<rect x="3.5" y="4" width="5" height="16" rx="1.5"/><path d="M10.5 12h3M12.2 10.3l1.8 1.7-1.8 1.7"/><path class="t" d="M16 4.5v15M19 4.5v15"/>',
  /* v0.6.231: Minigráficos, Preenchimento Relâmpago, Consolidar e Janela de Inspeção */
  iterativo: '<path d="M20 12a8 8 0 0 1-13.6 5.7M4 12a8 8 0 0 1 13.6-5.7"/><path d="M17.6 2.6v3.7h-3.7M6.4 21.4v-3.7h3.7"/><rect class="t" x="9.5" y="9.5" width="5" height="5" rx="1"/>',
  miniLinha: '<rect class="t" x="2.5" y="5" width="19" height="14" rx="2"/><path d="M5.5 15l4-5 3.5 3 5.5-5"/>',
  miniColuna: '<rect class="t" x="2.5" y="5" width="19" height="14" rx="2"/><path d="M6.5 16v-3M10.2 16V9M13.8 16v-5M17.5 16V8"/>',
  miniGanho: '<rect class="t" x="2.5" y="5" width="19" height="14" rx="2"/><path d="M6.5 11.5v-3M10.2 11.5v-3M17.5 11.5v-3"/><path class="t" d="M13.8 12.5v3"/>',
  salvarOds: '<path class="t" d="M6 3.5h8l4.5 4.5v12.5H6z"/><path class="t" d="M14 3.5V8h4.5"/><path d="M9 12h6.5v5.5H9zM9 14.75h6.5M12.25 12v5.5"/>',
  salvarCsv: '<path class="t" d="M6 3.5h8l4.5 4.5v12.5H6z"/><path class="t" d="M14 3.5V8h4.5"/><path d="M9 12.5h6M9 15.5h6M12 11v6"/>',
  obterDados: '<ellipse class="t" cx="9.500" cy="5.500" rx="6" ry="2.500"/><path d="M3.500 5.500v11c0 1.400 2.700 2.500 6 2.500M15.500 5.500v4.500M3.500 11c0 1.400 2.700 2.500 6 2.500"/><path d="M17 12.500v7.500M14 17.200l3 3 3-3"/>',
  painelSelecao: '<rect class="t" x="3.500" y="3.500" width="8" height="7" rx="1"/><rect x="3.500" y="13.500" width="8" height="7" rx="1"/><path d="M14.500 5.500h6M14.500 8.500h4M14.500 15.500h6M14.500 18.500h4"/>',
  solver: '<path class="t" d="M3.500 20.500h17"/><path d="M3.500 20.500C7 20.500 7.500 8 11 8s3 6.500 5 6.500 2.500-3 4.500-3"/><circle cx="11" cy="5" r="2"/><path d="M11 1.500v1.500M7.500 5H9M13 5h1.500"/>',
  dividirVista: '<rect x="3.5" y="3.5" width="17" height="17" rx="2"/><path class="t" d="M3.5 12h17"/><path d="M12 6.200v3.200M10.700 7.400 12 6.100l1.300 1.300M12 17.800v-3.200M10.700 16.600 12 17.900l1.300-1.300"/>',
  /* v0.6.333 */
  caixaCelula: '<rect x="3" y="4" width="18" height="16" rx="1.5"/><path class="t" d="M3 9.3h18M3 14.6h18"/><rect x="12.5" y="10.4" width="4" height="4" rx="1"/><path d="M13.3 17.3l1.1 1.1 2-2.2"/><path d="M5.5 6.7h4M5.5 12h4M5.5 17.3h4"/>',
  fnRec: '<circle cx="11" cy="11" r="7.5"/><path d="M11 6.8V11l2.8 1.8"/><path class="t" d="M16.2 21c1.6 0 1.5-1.4 1.9-3.6s.5-3.4 2.2-3.4M15.8 17h4.2"/>',
  opcoesCalculo: '<rect x="4" y="3" width="13" height="18" rx="2"/><path class="t" d="M6.8 6h7.4v3H6.8z"/><path d="M7.3 12.5h.01M10.5 12.5h.01M13.7 12.5h.01M7.3 16h.01M10.5 16h.01M7.3 19h.01"/><circle cx="17" cy="17" r="2.6"/><path d="M17 13.2v1.2M17 19.6v1.2M13.2 17h1.2M19.6 17h1.2"/>',
  calcularPlanilha: '<rect x="3.5" y="3.5" width="17" height="13" rx="1.5"/><path class="t" d="M3.5 8h17M9 3.5v13"/><path d="M12 21.2a4 4 0 0 0 6.6-1.5M18.8 22v-2.5h-2.4"/>',
  focoCelula: '<rect class="t" x="3" y="9.5" width="18" height="5"/><rect class="t" x="9.5" y="3" width="5" height="18"/><rect x="9.5" y="9.5" width="5" height="5"/>',
  copiarImagem: '<path d="M8 4.5A1.5 1.5 0 0 1 9.5 3h9A1.5 1.5 0 0 1 20 4.5v9a1.5 1.5 0 0 1-1.5 1.5"/><rect class="t" x="3.5" y="8" width="13" height="13" rx="1.5"/><path d="M3.5 18l3.6-3.8 3 3 1.9-1.8 4.5 4.2"/><circle cx="12.6" cy="11.8" r="1"/>',
  novoEstiloCel: '<rect class="t" x="3.5" y="4.5" width="7.5" height="6" rx="1"/><rect x="13" y="4.5" width="7.5" height="6" rx="1"/><rect x="3.5" y="13.5" width="7.5" height="6" rx="1"/><path d="M16.8 13.5v6M13.8 16.5h6"/>',
  larguraPadrao: '<rect x="3" y="8.5" width="6" height="11.5"/><rect x="9" y="8.5" width="6" height="11.5"/><rect x="15" y="8.5" width="6" height="11.5"/><path class="t" d="M4 5h16M5.8 3.2 4 5l1.8 1.8M18.2 3.2 20 5l-1.8 1.8"/>',
  limparTudo: '<path d="M8.5 19.5h11"/><path class="t" d="M4.2 14.6l8.6-8.9a1.6 1.6 0 0 1 2.3 0l3.7 3.7a1.6 1.6 0 0 1 0 2.3l-7.6 7.8H8.4l-4.2-4.2a.5.5 0 0 1 0-.7z"/><path d="M8.6 10l6.5 6.5"/>',
  limparComentario: '<path class="t" d="M4 4.5h13v9H10l-4 3.5v-3.5H4z"/><path d="M15 16l5 5M20 16l-5 5"/>',
  limparLink: '<path class="t" d="M9.5 13.5l4-4M8 10.5L5.8 12.700a3.400 3.400 0 0 0 4.800 4.800l1.200-1.200M11 6.800l1.700-1.700a3.400 3.400 0 0 1 4.800 4.800L15.800 11.600"/><path d="M15.5 16l5 5M20.500 16l-5 5"/>',
  filtroAvancado: '<path class="t" d="M3 4.5h12.5l-4.8 5.8v5.2l-2.9 1.6v-6.8z"/><path d="M14.5 14.5h7M14.5 17.5h7M14.5 20.5h4.5"/>',
  analiseDados: '<path class="t" d="M3.5 3.5v17h17"/><circle cx="8" cy="15.5" r="1.1"/><circle cx="11" cy="12" r="1.1"/><circle cx="14.2" cy="12.8" r="1.1"/><circle cx="17.5" cy="8" r="1.1"/><path d="M6 18L20 6"/>',
  relampago: '<path class="t" d="M3.5 5h8M3.5 10h5M3.5 15h4M3.5 20h6"/><path d="M17 3.5l-6 9h4.5l-2 8 7-10h-5l1.5-7z"/>',
  consolidar: '<rect x="3" y="3.5" width="7" height="6" rx="1"/><rect x="3" y="14.5" width="7" height="6" rx="1"/><rect class="t" x="15.5" y="8.5" width="6" height="7" rx="1"/><path class="t" d="M10.5 6.5h2.5v5h1M10.5 17.5h2.5v-5"/>',
  inspecao: '<rect class="t" x="2.5" y="4" width="19" height="16" rx="2"/><path class="t" d="M2.5 8h19"/><circle cx="8.6" cy="14" r="2.4"/><circle cx="15.4" cy="14" r="2.4"/><path d="M11 13.6q1-.7 2 0"/>',
  /* v0.6.240: Revisão › Proteger */
  planilhaNoDoc: '<path class="t" d="M6 20.5A1.5 1.5 0 0 1 4.5 19V5A1.5 1.5 0 0 1 6 3.5h8L19 8.5v2"/><path class="t" d="M14 3.5v5h5"/><rect x="8.5" y="12.5" width="13" height="8.5" rx="1.2"/><path d="M8.5 15.5h13M12.8 12.5V21M17.2 12.5V21"/>',
  ligacoes: '<rect class="t" x="3" y="4" width="9" height="8" rx="1.2"/><path class="t" d="M3 7h9M7 7v5"/><path class="t" d="M15 21h4.5a1.5 1.5 0 0 0 1.5-1.5V10l-3-3h-2"/><path d="M6.5 15v1.5A2.5 2.5 0 0 0 9 19h6M12.8 16.6L15.2 19l-2.4 2.4"/>',
  instantaneo: '<rect class="t" x="3" y="4" width="18" height="12.5" rx="1.6"/><path class="t" d="M9 20.5h6M12 16.5v4"/><path d="M7.5 9.5v-2h2M16.5 9.5v-2h-2M7.5 11v2h2M16.5 11v2h-2"/>',
  efeitoBrilho: '<path d="M8 16.5l4-10 4 10M9.4 13h5.2"/><path class="t" d="M12 1.8v1.7M4.6 4.6l1.3 1.3M19.4 4.6l-1.3 1.3M1.8 12h1.7M20.5 12h1.7M4.6 19.4l1.3-1.3M19.4 19.4l-1.3-1.3M12 20.5v1.7"/>',
  efeitoReflexo: '<path d="M7.5 11l4.5-8 4.5 8M9.2 8h5.6"/><path class="t" d="M3.5 12.5h17"/><path class="t" d="M7.5 14l4.5 7.5 4.5-7.5"/>',
  salvarSenha: '<path class="t" d="M12 20.5H6A1.5 1.5 0 0 1 4.5 19V5A1.5 1.5 0 0 1 6 3.5h8L19 8.5v3"/><path class="t" d="M14 3.5v5h5"/><rect x="14" y="15.5" width="7.5" height="5.5" rx="1.2"/><path d="M15.8 15.5v-1.3a1.95 1.95 0 0 1 3.9 0v1.3"/>',
  protegerPasta: '<path class="t" d="M12.5 19.5h-8a1.5 1.5 0 0 1-1.5-1.5V6a1.5 1.5 0 0 1 1.5-1.5h13A1.5 1.5 0 0 1 19 6v4"/><path class="t" d="M3 8.5h16M8 8.5v11"/><rect x="14" y="15" width="7.5" height="6" rx="1.2"/><path d="M15.8 15v-1.3a1.95 1.95 0 0 1 3.9 0V15"/>',
  intervalos: '<rect class="t" x="3" y="4" width="16" height="13" rx="1.5"/><path class="t" d="M3 8.3h16M3 12.6h9M8.3 4v13"/><rect x="8.3" y="8.3" width="6" height="4.3" rx=".6"/><path d="M14 20.6l.6-2.4 5-5a1.2 1.2 0 0 1 1.8 1.8l-5 5z"/>',
  /* v0.6.239: Teste de Hipóteses e Planilha de Previsão */
  hipoteses: '<rect class="t" x="2.5" y="4" width="13" height="11" rx="1.5"/><path class="t" d="M2.5 8h13M7 4v11"/><path d="M15.2 13.4a2.7 2.7 0 1 1 3.9 2.4c-.8.4-1.2.9-1.2 1.8"/><circle class="f" cx="17.9" cy="20.4" r="1"/>',
  cenarios: '<rect class="t" x="7" y="3" width="13.5" height="10" rx="1.5"/><rect x="3.5" y="8.5" width="13.5" height="12" rx="1.5"/><path d="M6.5 12.5h7.5M6.5 16.5h4.5"/>',
  atingirMeta: '<circle class="t" cx="11" cy="13" r="8"/><circle class="t" cx="11" cy="13" r="4.2"/><path d="M11 13l9-9M16.8 3.8v3.4h3.4"/>',
  tabelaDados: '<rect class="t" x="3" y="4" width="18" height="16" rx="1.5"/><path class="t" d="M3 9.3h18M3 14.6h18M9 4v16M15 4v16"/><path d="M4.8 6.6h2.6M6.1 5.3v2.6"/>',
  previsao: '<path class="t" d="M3.5 4v16h17"/><path d="M5.5 15l3.5-4 3 2.5 3-4"/><path d="M15 9.5l5-5" stroke-dasharray="2 1.8"/><path class="t" d="M15 9.5l5 1"/>',
  /* v0.6.37: Estrutura de tópicos (linhas com a chave do grupo e o botão de mais e menos) */
  agrupar: '<path d="M10 5h10M10 9.5h10M10 14h10M10 18.5h10"/><path class="t" d="M5.5 7v9.5h2"/><rect class="t" x="3.5" y="3.5" width="4" height="4" rx=".8"/><path class="t" d="M4.5 5.5h2"/>',
  desagrupar: '<path d="M10 5h10M10 9.5h10M10 14h10M10 18.5h10"/><path class="t" d="M5.5 10v6.5h2M4 4l3 3M7 4l-3 3"/>',
  linhaDeDatas: '<rect x="3" y="5" width="18" height="14" rx="2"/><path class="t" d="M3 9.5h18"/><path class="t" d="M6 13.5h12"/><rect x="9" y="11.7" width="6" height="3.6" rx="1"/>', /* v0.6.233 */
  segmentacao: '<rect x="4" y="3.5" width="16" height="17" rx="2"/><path class="t" d="M4 8h16"/><rect class="t" x="7" y="10.5" width="10" height="3" rx="1"/><rect x="7" y="15.5" width="10" height="2.5" rx="1"/>', /* v0.6.42 (S2) */
  subtotal: '<path d="M4 5h9M4 9h9"/><path class="t" d="M4 13h9"/><path d="M4 17h9"/><path class="t" d="M4 21h9"/><path class="t" d="M20 6h-4l2.5 3.5L16 13h4"/>',
  mostrarDetalhe: '<path d="M10 6h10M10 12h10M10 18h10"/><rect class="t" x="3.5" y="10" width="4" height="4" rx=".8"/><path class="t" d="M4.5 12h2M5.5 11v2"/>',
  ocultarDetalhe: '<path d="M10 6h10M10 12h10M10 18h10"/><rect class="t" x="3.5" y="10" width="4" height="4" rx=".8"/><path class="t" d="M4.5 12h2"/>',
  limparEstrutura: '<path d="M10 5h10M10 9.5h10M10 14h6"/><path class="t" d="M5.5 5v9.5h2"/><path class="t" d="M14.5 15.5l5 5M19.5 15.5l-5 5"/>',
  duplicados: '<rect x="3.5" y="3.5" width="11" height="11" rx="2"/><rect class="t" x="9.5" y="9.5" width="11" height="11" rx="2"/><path d="M12.5 15h5"/>',
  /* v0.6.25: círculo em volta da célula errada, borracha no círculo, barras com a média e linhas sorteadas */
  circular: '<rect x="8" y="9.5" width="8" height="5" rx="1"/><ellipse class="t" cx="12" cy="12" rx="8.5" ry="5.5"/>',
  limparCirculos: '<ellipse cx="10.5" cy="10.5" rx="7" ry="4.5"/><path d="M15 15.5l4.5 4.5M19.5 15.5L15 20"/>',
  estatistica: '<path d="M4 4v16h16"/><rect class="t" x="7" y="12" width="2.6" height="5" rx=".7"/><rect class="t" x="11.2" y="8" width="2.6" height="9" rx=".7"/><rect class="t" x="15.4" y="10" width="2.6" height="7" rx=".7"/><path d="M6 10.5h14" stroke-dasharray="1.6 1.8"/>',
  amostra: '<rect x="3.5" y="4" width="17" height="16" rx="2"/><path d="M3.5 9.3h17M3.5 14.6h17"/><circle class="f" cx="7" cy="6.7" r="1.2"/><circle class="f" cx="7" cy="17.3" r="1.2"/><path d="M10 6.7h7M10 17.3h7"/>',
  /* Revisão */
  ortografia: '<path d="M4 15l3.5-9 3.5 9M5.3 12h4.4"/><path d="M12.5 16.5l3 3 5.5-6"/>',
  cadeado: '<rect class="t" x="5.5" y="10.5" width="13" height="10" rx="2"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5"/><path d="M12 14.5v2"/>',
  /* Exibir */
  congelar: '<rect x="3.5" y="4" width="17" height="16" rx="2"/><path class="t" d="M3.5 6a2 2 0 0 1 2-2h13a2 2 0 0 1 2 2v3H9v11H5.5a2 2 0 0 1-2-2z"/><path d="M9 9h11.5M9 9v11"/>',
  grade: '<rect x="3.5" y="3.5" width="17" height="17" rx="2"/><path d="M3.5 9.2h17M3.5 14.8h17M9.2 3.5v17M14.8 3.5v17"/>',
  folhaClara: '<rect class="t" x="4.5" y="3.5" width="15" height="17" rx="2"/><circle cx="12" cy="12" r="2.4"/><path d="M12 6.8v1.2M12 16v1.2M6.8 12H8M16 12h1.2M8.4 8.4l.8.8M14.8 14.8l.8.8M15.6 8.4l-.8.8M9.2 14.8l-.8.8"/>',
  barraFx: '<rect class="t" x="3.5" y="5" width="17" height="6" rx="1.5"/><path d="M6.5 8h2.5"/><path d="M3.5 15h17M3.5 19h17"/>',
  zoom: '<circle class="t" cx="10.5" cy="10.5" r="6.5"/><path d="M15.3 15.3L20 20M8 10.5h5M10.5 8v5"/>',
  ocultarLinha: '<path d="M3.5 12h17" stroke-dasharray="2.4 2.4"/><path d="M12 3.5v5M9.5 6l2.5 2.5L14.5 6M12 20.5v-5M9.5 18l2.5-2.5 2.5 2.5"/>',
  ocultarColuna: '<path d="M12 3.5v17" stroke-dasharray="2.4 2.4"/><path d="M3.5 12h5M6 9.5l2.5 2.5L6 14.5M20.5 12h-5M18 9.5L15.5 12l2.5 2.5"/>',
  reexibirLinha: '<path d="M3.5 12h17" stroke-dasharray="2.4 2.4"/><path d="M12 9V3.5M9.5 6L12 3.5 14.5 6M12 15v5.5M9.5 18l2.5 2.5 2.5-2.5"/>',
  reexibirColuna: '<path d="M12 3.5v17" stroke-dasharray="2.4 2.4"/><path d="M9 12H3.5M6 9.5L3.5 12 6 14.5M15 12h5.5M18 9.5l2.5 2.5-2.5 2.5"/>',
  topoCompleto: `${JAN}<path class="t" d="M3.5 6.5a2 2 0 0 1 2-2h13a2 2 0 0 1 2 2V12h-17z"/><path d="M3.5 8.5h17"/>`,
  topoCompacto: `${JAN}<path class="t" d="M3.5 6.5a2 2 0 0 1 2-2h13a2 2 0 0 1 2 2v2h-17z"/>`,
  faixaTudo: `${JAN}<path d="M3.5 8.5h17M3.5 12.5h17"/><path class="t" d="M3.5 8.5h17v4h-17z"/>`,
  faixaAbas: `${JAN}<path d="M3.5 8.5h17M6.5 6.5h3M11.5 6.5h3"/>`,
  faixaOculta: `${CANTOS}`,
  menuCompleto: `${JAN}<path class="t" d="M5.5 4.5H10v15H5.5a2 2 0 0 1-2-2v-11a2 2 0 0 1 2-2z"/><path d="M10 4.5v15"/>`,
  menuIcones: `${JAN}<path class="t" d="M5.5 4.5h2v15h-2a2 2 0 0 1-2-2v-11a2 2 0 0 1 2-2z"/><path d="M7.5 4.5v15"/>`,
  menuOculto: `${JAN}<path d="M10 12h5.5M12.5 9.5L10 12l2.5 2.5"/>`,
  painel: `${JAN}<path class="t" d="M14.5 4.5h4a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2h-4z"/><path d="M14.5 4.5v15"/>`,
  layoutA: `${JAN}<path class="t" d="M3.5 6.5a2 2 0 0 1 2-2h13a2 2 0 0 1 2 2V10h-17z"/><path d="M3.5 10h17M6.5 7.25h2M10.5 7.25h2M14.5 7.25h2"/>`,
  layoutB: `${JAN}<path d="M3.5 8.5h17M15 8.5v11"/><path class="t" d="M15 8.5h5.5v9a2 2 0 0 1-2 2H15z"/>`,
  tema: '<circle cx="12" cy="12" r="8.5"/><path class="f" d="M12 3.5a8.5 8.5 0 0 0 0 17z"/>',
  relevo: '<rect class="t" x="4" y="5.5" width="16" height="12" rx="2.5"/><path d="M5.5 20.5h13"/>',
  mesa: '<rect class="t" x="6" y="4" width="12" height="11" rx="1.5"/><path d="M3 18.5h18M5.5 18.5v2M18.5 18.5v2"/>',
  telaCheia: '<path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5"/><path d="M4 4l5 5M20 4l-5 5M20 20l-5-5M4 20l5-5"/>',
  /* extra para o Painel e o gráfico */
  numero: '<rect class="t" x="3.5" y="5" width="17" height="14" rx="2"/><path d="M7 15.5V9l-1.3 1M10.5 9.6a1.6 1.6 0 1 1 2.6 1.3L10.5 15.5h3.2M16 9.2h2.8l-1.7 2.1a1.7 1.7 0 1 1-1.4 2.6"/>',
  texto: '<path d="M5 7V5h14v2M12 5v14M9.5 19h5"/>',
  arrumar: '<rect class="t" x="3.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.5"/><rect class="t" x="13.5" y="13.5" width="7" height="7" rx="1.5"/>',
  cores: '<path class="t" d="M12 3.5a8.5 8.5 0 0 0 0 17c1.2 0 1.8-.8 1.8-1.7 0-1.4-1.2-1.6-1.2-2.8 0-.9.7-1.5 1.6-1.5h2.3a4 4 0 0 0 4-4c0-3.9-3.8-7-8.5-7z"/><circle class="f" cx="7.8" cy="11.5" r="1.2"/><circle class="f" cx="10" cy="7.6" r="1.2"/><circle class="f" cx="14.5" cy="7.6" r="1.2"/>',
  trocar: '<path d="M4.5 9h13M14.5 6l3 3-3 3M19.5 15h-13M9.5 12l-3 3 3 3"/>',
  estilos: '<rect class="t" x="3.5" y="3.5" width="7.5" height="7.5" rx="1.5"/><rect x="13" y="3.5" width="7.5" height="7.5" rx="1.5"/><rect x="3.5" y="13" width="7.5" height="7.5" rx="1.5"/><rect x="13" y="13" width="7.5" height="7.5" rx="1.5"/>',
  x: '<path d="M6 6l12 12M18 6L6 18"/>',
  /* v0.6.110 (0.7.0f): Arquivo do Documento e Repetir */
  infoDoc: '<circle class="t" cx="12" cy="12" r="8.5"/><path d="M12 11v5.5M12 7.8v.4"/>',
  fecharDoc: `<path class="t" d="${FOLHA}"/><path d="${DOBRA}"/><path d="M9.5 12.5l5 5M14.5 12.5l-5 5"/>`,
  abrirWord: `<path class="t" d="${FOLHA}"/><path d="${DOBRA}"/><path d="M12 18v-6M9.5 14.5 12 12l2.5 2.5"/>`,
  repetir: '<path d="M17 4.5 20 7.5l-3 3"/><path d="M20 7.5H9a5 5 0 0 0 0 10h2"/><path class="t" d="M15 14.5h4M17 12.5v4"/>',
  /* Documento e Quadro de post-its (v0.6.2: mesmo traço e mesmo toque de cor) */
  word: `<path class="t" d="${FOLHA}"/><path d="${DOBRA}"/><path d="M8 12.2l1.2 5 1.8-4.1 1.8 4.1 1.2-5" stroke-width="1.4"/>`,
  imagemArq: `<path class="t" d="${FOLHA}"/><path d="${DOBRA}"/><circle cx="10.2" cy="12.6" r="1.1"/><path d="M7.8 18l3.2-3.2 2 2 1.4-1.4 2.6 2.6" stroke-width="1.4"/>`,
  lista: '<circle class="f" cx="5" cy="6.5" r="1.3"/><circle class="f" cx="5" cy="12" r="1.3"/><circle class="f" cx="5" cy="17.5" r="1.3"/><path d="M9.5 6.5h11M9.5 12h11M9.5 17.5h11"/>',
  numerada: '<path d="M10 6.5h10.5M10 12h10.5M10 17.5h10.5"/><path d="M4.4 5.3l1.2-.9v4.2M4.2 11.2a1.2 1.2 0 0 1 2.3.5c0 1-2.3 1.6-2.3 2.7h2.5M4.2 16.4h2.3l-1 1.4a1.2 1.2 0 1 1-1.3 1.5" stroke-width="1.3"/>',
  titulo: '<path d="M4.5 5.5v13M13.5 5.5v13M4.5 12h9"/><path class="t" d="M16.5 9.4l2.3-1.4v10.5" />',
  campo: '<rect class="t" x="3.5" y="7" width="17" height="10" rx="2"/><path d="M7 12h5.5M16.5 10v4"/>',
  checklist: '<rect class="t" x="4" y="4.5" width="5" height="5" rx="1.2"/><path d="M5.2 7l1.2 1.2 2-2.2"/><rect x="4" y="14" width="5" height="5" rx="1.2"/><path d="M12 7h8.5M12 16.5h8.5"/>',
  sumario: '<circle class="f" cx="4.8" cy="6.5" r="1.1"/><circle class="f" cx="4.8" cy="12" r="1.1"/><circle class="f" cx="4.8" cy="17.5" r="1.1"/><path d="M8.5 6.5h12M8.5 12h12M8.5 17.5h7.5"/>',
  controlar: '<path d="M4.5 7h8.5M4.5 11.5h5"/><path class="t" d="M11.5 19.5l.8-3.5 6-6a1.8 1.8 0 0 1 2.5 2.5l-6 6z"/>',
  concluir: '<circle class="t" cx="12" cy="12" r="8.5"/><path d="M8.2 12.3l2.6 2.6 5-5.4"/>',
  comparar: '<rect class="t" x="3.5" y="4.5" width="7.5" height="15" rx="1.8"/><rect x="13" y="4.5" width="7.5" height="15" rx="1.8"/><path d="M5.8 9h3M15.3 9h3M5.8 13h3M15.3 13h2"/>',
  leitura: '<path class="t" d="M12 6.8C10 5.2 7 4.8 3.8 5.3v12.9c3.2-.5 6.2 0 8.2 1.6z"/><path d="M12 6.8c2-1.6 5-2 8.2-1.5v12.9c-3.2-.5-6.2 0-8.2 1.6zM12 6.8v12.9"/>',
  duplicar: '<rect x="3.5" y="3.5" width="11" height="11" rx="2"/><rect class="t" x="9.5" y="9.5" width="11" height="11" rx="2"/>',
  selecionarTudo: '<path d="M4 8.5V5.5A1.5 1.5 0 0 1 5.5 4h3M15.5 4h3A1.5 1.5 0 0 1 20 5.5v3M20 15.5v3a1.5 1.5 0 0 1-1.5 1.5h-3M8.5 20h-3A1.5 1.5 0 0 1 4 18.5v-3"/><rect class="t" x="8" y="8" width="8" height="8" rx="1.5"/>',
  postit: '<path class="t" d="M4.5 6a1.5 1.5 0 0 1 1.5-1.5h12A1.5 1.5 0 0 1 19.5 6v9L14 20.5H6A1.5 1.5 0 0 1 4.5 19z"/><path d="M14 20.5V16.5A1.5 1.5 0 0 1 15.5 15h4"/>',
  seta: '<path d="M5 19L19 5M10 5h9v9"/>',
  proximo: '<rect class="t" x="3.5" y="4" width="6.5" height="5.5" rx="1.3"/><rect x="14" y="14.5" width="6.5" height="5.5" rx="1.3"/><path d="M10 6.8h3a2 2 0 0 1 2 2v3.4M13.2 10.3l1.8 2.2 1.8-2.2" stroke-width="1.5"/>',
  irmao: '<rect x="2.5" y="9.5" width="6" height="5" rx="1"/><rect class="t" x="15.5" y="3.5" width="6" height="5" rx="1"/><rect class="t" x="15.5" y="15.5" width="6" height="5" rx="1"/><path d="M8.5 12h3.5M12 6v12M12 6h3.5M12 18h3.5"/>', /* v0.6.71 (Q1) */
  paginaQ: '<rect class="t" x="4" y="3.5" width="16" height="17" rx="2"/><path d="M4 8.5h16M7.5 12h9M7.5 15.5h6"/>',
  legenda: '<rect x="3.5" y="4.5" width="17" height="15" rx="2"/><rect class="t" x="6.5" y="7.5" width="3" height="3" rx=".8"/><rect x="6.5" y="13.5" width="3" height="3" rx=".8"/><path d="M12.5 9h5M12.5 15h5"/>',
  forma: '<rect class="t" x="3.5" y="4.5" width="9" height="7" rx="1.6"/><path d="M17 11.5l3.5 3.5-3.5 3.5-3.5-3.5z"/>',
  processo: '<rect class="t" x="3.5" y="7" width="17" height="10" rx="1.6"/>',
  decisao: '<path class="t" d="M12 3.5l8.5 8.5-8.5 8.5L3.5 12z"/>',
  inicioFim: '<rect class="t" x="3" y="7.5" width="18" height="9" rx="4.5"/>',
  entradaSaida: '<path class="t" d="M7.5 6.5h13.5l-4.5 11H3z"/>',
  modeloQ: '<rect class="t" x="4" y="4" width="16" height="16" rx="2.5"/><path d="M4 9.5h16M9.5 9.5V20"/>',
  quadro: '<rect x="3.5" y="4.5" width="17" height="15" rx="2"/><rect class="t" x="6.5" y="7.5" width="5" height="4" rx="1"/><rect x="13" y="12.5" width="4.5" height="4" rx="1"/>',
  kanban: '<rect class="t" x="3.5" y="4" width="5" height="16" rx="1.5"/><rect x="9.5" y="4" width="5" height="11" rx="1.5"/><rect x="15.5" y="4" width="5" height="7" rx="1.5"/>',
  raias: '<rect x="3.5" y="4" width="17" height="16" rx="2"/><path d="M3.5 9.3h17M3.5 14.7h17"/><rect class="t" x="7" y="5.5" width="5" height="2.3" rx=".7"/><rect class="t" x="12" y="16.2" width="5" height="2.3" rx=".7"/>',
  frente: '<rect x="3.5" y="3.5" width="11" height="11" rx="2"/><rect class="t" x="9.5" y="9.5" width="11" height="11" rx="2"/>',
  tras: '<rect class="t" x="3.5" y="3.5" width="11" height="11" rx="2"/><rect x="9.5" y="9.5" width="11" height="11" rx="2"/>',
  temporizador: '<circle class="t" cx="12" cy="13.5" r="7"/><path d="M12 13.5V10M9.5 3.5h5M12 3.5v3"/>',
  ajustar: '<path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5"/><rect class="t" x="8.5" y="8.5" width="7" height="7" rx="1.3"/>',
  minimapa: '<rect x="3.5" y="4.5" width="17" height="15" rx="2"/><rect class="t" x="12" y="11.5" width="6.5" height="6" rx="1.2"/>',
  caixaQ: '<rect x="4.5" y="4.5" width="15" height="15" rx="3"/><path class="t" d="M8.5 12.2l2.4 2.4 4.8-5.2"/>',
  etiquetaQ: '<path d="M4.5 5.5v5.2l8.3 8.3 6.2-6.2-8.3-8.3z"/><circle class="t" cx="8.2" cy="8.2" r="1.4"/>', /* v0.6.66 (N1) */
  texturaQ: '<path d="M4.5 4.5h15v10l-5 5h-10z"/><path class="t" d="M19.5 14.5h-4a1 1 0 0 0-1 1v4"/><path d="M8 9.5c1.5-1 2.5.8 4 0M8 13c1-.6 2 .5 3 0"/>', /* v0.6.57 */
  alinharQ: '<path d="M4.5 3.5v17"/><rect class="t" x="7" y="6" width="11" height="4.5" rx="1"/><rect x="7" y="13.5" width="7" height="4.5" rx="1"/>', /* v0.6.59 */
  distribuirQ: '<path d="M3.5 4v16M20.5 4v16"/><rect class="t" x="9.5" y="7" width="5" height="10" rx="1"/>',
  igualarQ: '<rect class="t" x="3.5" y="5" width="7" height="14" rx="1"/><rect x="13.5" y="5" width="7" height="14" rx="1"/><path d="M3.5 2.5h17"/>', /* v0.6.71 */
  tituloQ: '<rect x="3.5" y="3.5" width="17" height="17" rx="2"/><path class="t" d="M7 8h10"/><path d="M7 10.6h10M7 14h7M7 17h5"/>',
  fundoQ: '<rect x="3.5" y="4.5" width="17" height="15" rx="2"/><path d="M8 9h.01M12 9h.01M16 9h.01M8 12h.01M12 12h.01M16 12h.01M8 15h.01M12 15h.01M16 15h.01"/>',
  codigos: '<rect class="t" x="4" y="4" width="6" height="6" rx="1.2"/><rect x="14" y="4" width="6" height="6" rx="1.2"/><rect x="4" y="14" width="6" height="6" rx="1.2"/><path d="M14 14h3v3h-3zM19.5 14.5V20M14 19.5h3"/>',
  ferramentas: '<rect x="3.5" y="4.5" width="17" height="15" rx="2"/><path class="t" d="M5.5 4.5H9v15H5.5a2 2 0 0 1-2-2v-11a2 2 0 0 1 2-2z"/><path d="M9 4.5v15"/><path d="M6.2 8.5h.01M6.2 12h.01M6.2 15.5h.01" stroke-width="1.8"/>',
  /* v0.6.19: Design da Tabela */
  tabRedim: '<rect x="3.5" y="4.5" width="13" height="11" rx="2"/><path class="t" d="M3.5 8.5h13"/><path d="M10 8.5v7"/><path d="M14 20.5h6.5V14M20.5 20.5l-4-4"/>',
  tabConverter: '<rect class="t" x="3.5" y="4.5" width="17" height="4" rx="1.5"/><path d="M3.5 12.5h17M3.5 16.5h17M3.5 20.5h17M9 8.5v12M15 8.5v12" stroke-dasharray="2 2"/>',
  tabTotais: '<rect x="3.5" y="4.5" width="17" height="15" rx="2"/><path class="t" d="M3.5 15h17v2.5a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2z"/><path d="M3.5 15h17M8 8.5h3.5L9.5 10.5l2 2H8"/>',
  tabTotalColuna: '<rect x="3.5" y="4.5" width="17" height="15" rx="2"/><path class="t" d="M9.5 4.5h5v15h-5z"/><path d="M10.7 13.5h2.6l-1.6 1.6 1.6 1.6h-2.6"/>',
  tabListras: '<rect x="3.5" y="4.5" width="17" height="15" rx="2"/><path class="t" d="M3.5 9h17v3.5h-17zM3.5 16h17v1.5a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2z"/>',
  tabListrasCol: '<rect x="3.5" y="4.5" width="17" height="15" rx="2"/><path class="t" d="M7.8 4.5h4v15h-4zM16 4.5h2.5a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H16z"/>',
  tabPrimeira: '<rect x="3.5" y="4.5" width="17" height="15" rx="2"/><path class="t" d="M5.5 4.5h3.5v15H5.5a2 2 0 0 1-2-2v-11a2 2 0 0 1 2-2z"/><path d="M9 4.5v15M9 9.5h11.5M9 14.5h11.5"/>',
  tabUltima: '<rect x="3.5" y="4.5" width="17" height="15" rx="2"/><path class="t" d="M15 4.5h3.5a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H15z"/><path d="M15 4.5v15M3.5 9.5H15M3.5 14.5H15"/>',
  tabFiltro: '<rect x="3.5" y="4.5" width="17" height="15" rx="2"/><path class="t" d="M3.5 6.5a2 2 0 0 1 2-2h13a2 2 0 0 1 2 2v3h-17z"/><path d="M13.5 13h5l-2 2.3V18l-1 .6v-3.3z"/>',
  tabEstilos: '<rect class="t" x="3.5" y="4.5" width="7.5" height="6.5" rx="1.5"/><rect x="13" y="4.5" width="7.5" height="6.5" rx="1.5"/><rect x="3.5" y="13" width="7.5" height="6.5" rx="1.5"/><rect class="t" x="13" y="13" width="7.5" height="6.5" rx="1.5"/><path d="M3.5 7h7.5M13 15.5h7.5"/>',
  tabNome: '<path class="t" d="M3.5 7.5A1.5 1.5 0 0 1 5 6h9l4.5 6-4.5 6H5a1.5 1.5 0 0 1-1.5-1.5z"/><circle class="f" cx="7.5" cy="12" r="1.2"/><path d="M10.5 12h3.5"/>',
  assistente: '<path d="M9.5 18.8h5M10.5 21h3"/><path class="t" d="M12 3.5a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2v.4h5v-.4c0-.8.4-1.5 1-2A6 6 0 0 0 12 3.5z"/>',
  /* v0.6.21 parte 2 (faixa igual ao Excel: Inserir e Fórmulas). Desenhos próprios, mesmas regras de cima. */
  alturaLinha: '<rect class="t" x="3.5" y="8" width="11" height="8" rx="1.5"/><path d="M3.5 4.5h11M3.5 19.5h11"/><path d="M18.5 5v14M16.3 7.2 18.5 5l2.2 2.2M16.3 16.8l2.2 2.2 2.2-2.2"/>',
  ajustarLinha: '<rect class="t" x="3.5" y="9.5" width="11" height="5" rx="1.5"/><path d="M3.5 4.5h11M3.5 19.5h11"/><path d="M18.5 4v5M16.3 6.8 18.5 9l2.2-2.2M18.5 20v-5M16.3 17.2l2.2-2.2 2.2 2.2"/>',
  larguraColuna: '<rect class="t" x="8" y="9.5" width="8" height="11" rx="1.5"/><path d="M4.5 9.5v11M19.5 9.5v11"/><path d="M5 5.5h14M7.2 3.3 5 5.5l2.2 2.2M16.8 3.3 19 5.5l-2.2 2.2"/>',
  ajustarColuna: '<rect class="t" x="9.5" y="9.5" width="5" height="11" rx="1.5"/><path d="M4.5 9.5v11M19.5 9.5v11"/><path d="M4 5.5h5M6.8 3.3 9 5.5 6.8 7.7M20 5.5h-5M17.2 3.3 15 5.5l2.2 2.2"/>',
  gColunas: '<path d="M3.5 20.5h17"/><rect class="t" x="5" y="11" width="3.6" height="7" rx=".8"/><rect class="t" x="10.2" y="5" width="3.6" height="13" rx=".8"/><rect class="t" x="15.4" y="8.5" width="3.6" height="9.5" rx=".8"/>',
  gBarras: '<path d="M3.5 3.5v17"/><rect class="t" x="6" y="5" width="8" height="3.6" rx=".8"/><rect class="t" x="6" y="10.2" width="14" height="3.6" rx=".8"/><rect class="t" x="6" y="15.4" width="10.5" height="3.6" rx=".8"/>',
  gLinha: '<path d="M3.5 3.5v17h17"/><path d="M6.5 15.5l4-5 3.5 3 5.5-7.5"/><circle class="f" cx="10.5" cy="10.5" r="1.3"/><circle class="f" cx="14" cy="13.5" r="1.3"/>',
  gArea: '<path d="M3.5 3.5v17h17"/><path class="t" d="M6.5 18v-4l4-4.5 3.5 2.5 5.5-6V18z"/>',
  gPizza: '<circle cx="12" cy="12" r="8.5"/><path class="t" d="M12 12V3.5a8.5 8.5 0 0 1 8.1 6z"/><path d="M12 12l5.5 6.4"/>',
  gRosca: '<circle class="t" cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="3.6"/><path d="M12 3.5v4.9M15.1 13.8l4.3 2.4"/>',
  gDispersao: '<path d="M3.5 3.5v17h17"/><circle class="f" cx="8" cy="15.5" r="1.4"/><circle class="f" cx="11.5" cy="11" r="1.4"/><circle class="f" cx="14.5" cy="13.5" r="1.4"/><circle class="f" cx="18" cy="7" r="1.4"/><circle class="f" cx="16.5" cy="17" r="1.4"/>',
  modosPl: '<rect x="3" y="4" width="12.5" height="12" rx="1.5"/><path d="M3 8h12.5M7.2 8v8"/><path class="c" d="M12 13.2h9l-3.4 3.9v3.9l-2.2-1.2v-2.7z"/>',
  gRadar: '<path d="M12 3.2l8.4 6.1-3.2 9.9H6.8L3.6 9.3z"/><path class="t" d="M12 7l4.6 3.6-2.2 5.6H9.2L7 10.4z"/><path d="M12 3.2V12M12 12l8.4-2.7M12 12l5.2 7.2M12 12l-5.2 7.2M12 12 3.6 9.3"/>',
  gMais: '<rect class="t" x="3.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.5"/><path d="M17 14.5v5M14.5 17h5"/>',
  fnSoma: '<path class="t" d="M4.5 4.5h15v15h-15z"/><path d="M15.5 9V8H8.5l3.5 4-3.5 4h7v-1"/>',
  fnLogica: '<path class="t" d="M12 3.5 20.5 12 12 20.5 3.5 12z"/><path d="M9 12.2l2.2 2.2 4-4.6"/>',
  fnTexto: '<rect class="t" x="3.5" y="5.5" width="17" height="13" rx="2"/><path d="M7 15.5 9.5 8.5l2.5 7M7.9 13.3h3.2M14.5 9.5v6M14.5 12.2c.5-.7 1.2-1 2-1 1.1 0 1.8.8 1.8 2.1s-.7 2.2-1.8 2.2c-.8 0-1.5-.4-2-1"/>',
  fnData: '<rect class="t" x="3.5" y="5" width="13" height="12.5" rx="2"/><path d="M3.5 9h13M7 3.5V6M13 3.5V6"/><circle cx="16.5" cy="16.5" r="4"/><path d="M16.5 14.6v2.1l1.4.9"/>',
  fnBusca: '<rect class="t" x="3.5" y="4.5" width="13" height="11" rx="1.5"/><path d="M3.5 8.5h13M8.5 8.5v7"/><circle cx="15.5" cy="15.5" r="3.5"/><path d="M18.1 18.1 20.5 20.5"/>',
  fnMat: '<rect class="t" x="4.5" y="3.5" width="15" height="17" rx="2"/><path d="M8 7.5h8"/><path d="M8 12h2M12 10.9v2.2M10.9 12h2.2M15 12h1.2M8 16.2h2M11 16.2h2M15 15.4l1.2 1.6M16.2 15.4 15 17"/>',
  fnEst: '<path d="M3.5 19.5h17"/><path class="t" d="M4 19.5c3.5 0 4.2-13 8-13s4.5 13 8 13z"/><path d="M12 6.5v13"/>',
  fnFin: '<circle class="t" cx="10" cy="10" r="6.5"/><path d="M12.2 7.8c-.4-.7-1.2-1-2.2-1-1.2 0-2.1.6-2.1 1.5 0 2.2 4.4 1 4.4 3.3 0 1-1 1.6-2.3 1.6-1.1 0-2-.4-2.4-1.2M10 5.6v1.2M10 13.2v1.2"/><path d="M16.8 11a5 5 0 1 1-5.4 7.6"/>',
  fnMais: '<path class="t" d="M5 5a1.5 1.5 0 0 1 1.5-1.5H18a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H6.5A1.5 1.5 0 0 1 5 18z"/><path d="M5 17.5A1.5 1.5 0 0 1 6.5 16H19"/><circle class="f" cx="9" cy="10" r="1"/><circle class="f" cx="12.3" cy="10" r="1"/><circle class="f" cx="15.6" cy="10" r="1"/>',
  /* v0.6.105: Documento (Página Inicial, Layout e Exibir do Word) */
  ajus: '<path d="M4 6h16M4 10h16M4 14h16M4 18h16"/>',
  tachado: '<path d="M16.5 7.2A4.3 3 0 0 0 12 5c-2.5 0-4.3 1.3-4.3 3 0 1.2.9 2 2.4 2.6M8 16.3A4.6 3 0 0 0 12.3 19c2.6 0 4.4-1.3 4.4-3.1 0-.7-.3-1.3-.8-1.8"/><path d="M4.5 12h15"/>',
  subscrito: '<path d="M4 6l8 10M12 6l-8 10"/><path class="t" d="M15.5 14.8a2 2 0 0 1 4 .2c0 1.6-4 2.6-4 4.5h4"/>',
  sobrescrito: '<path d="M4 9l8 10M12 9l-8 10"/><path class="t" d="M15.5 5.3a2 2 0 0 1 4 .2c0 1.6-4 2.6-4 4.5h4"/>',
  realce: '<path class="t" d="M14.5 4.5l5 5-6.6 6.6-5-5z"/><path d="M7.9 11.1l-1.9 5 1.9 1.9 5-1.9M6 16.1 4 18"/><path class="barra b-realce" d="M4 21h16" stroke-width="2.4"/>',
  listaNiveis: '<path d="M9 6h11M12 12h8M15 18h5"/><path class="t" d="M4 4.5h1.5v3M4 7.5h3"/><circle class="f" cx="8" cy="12" r="1"/><circle class="f" cx="11" cy="18" r="1"/>',
  recuoMais: '<path d="M4 5h16M11 10h9M11 14h9M4 19h16"/><path class="t" d="M4 9.5l3 2.5-3 2.5z"/>',
  recuoMenos: '<path d="M4 5h16M11 10h9M11 14h9M4 19h16"/><path class="t" d="M7 9.5l-3 2.5 3 2.5z"/>',
  espacamento: '<path d="M11 6h9M11 10h9M11 14h9M11 18h9"/><path d="M5.5 4.5v15M3.5 6.5l2-2 2 2M3.5 17.5l2 2 2-2"/>',
  estilosDoc: '<path class="t" d="M4.5 4.5h15v6h-15z"/><path d="M7.5 7.5h6M4.5 14h15M4.5 18h10"/>',
  paginaBranco: '<path d="M13.5 3.5H7A1.5 1.5 0 0 0 5.5 5v14A1.5 1.5 0 0 0 7 20.5h10a1.5 1.5 0 0 0 1.5-1.5V8.5z"/><path d="M13.5 3.5v5h5"/><path class="t" d="M12 11.5v6M9 14.5h6"/>',
  reiniciarNum: '<path d="M4 6.5h1.5v4M4 10.5h3"/><path d="M11 6h9M11 12h9M11 18h9"/><path class="t" d="M4.5 17a2.5 2.5 0 1 0 1-2"/><path d="M4 13.6v1.6h1.6"/>',
  zoomPagina: '<rect x="6" y="3.5" width="12" height="17" rx="2"/><path class="t" d="M9 8h6M9 11.5h6M9 15h4"/>',
  zoomLargura: '<rect x="3.5" y="5.5" width="17" height="13" rx="2"/><path d="M6.5 12h11M8.5 10l-2 2 2 2M15.5 10l2 2-2 2"/>',
  tamanhoPapel: '<path d="M13.5 3.5H7A1.5 1.5 0 0 0 5.5 5v14A1.5 1.5 0 0 0 7 20.5h10a1.5 1.5 0 0 0 1.5-1.5V8.5z"/><path d="M13.5 3.5v5h5"/><path class="t" d="M9 13h6M9 16.5h4"/>',
  /* v0.6.107: Documento (Edição, Maiúsculas e minúsculas, Mostrar tudo, Ampliar e Reduzir) */
  substituir: '<circle cx="9.5" cy="9.5" r="5"/><path d="M13.2 13.2l3 3"/><path class="t" d="M14 19.5h6.5M18 17l2.5 2.5L18 22"/>',
  caixaLetras: '<path d="M3.5 18l4-11 4 11M5 14h5"/><path class="t" d="M20.5 13.5v4.5M20.5 15.5a2.5 2.5 0 1 0 0 1"/>',
  marcas: '<path d="M14 4.5v15M17.5 4.5v15M17.5 4.5H11a4 4 0 0 0 0 8h3"/>',
  ampliar: '<circle cx="10.5" cy="10.5" r="6"/><path d="M15 15l5 5"/><path class="t" d="M8 10.5h5M10.5 8v5"/>',
  reduzir: '<circle cx="10.5" cy="10.5" r="6"/><path d="M15 15l5 5"/><path class="t" d="M8 10.5h5"/>',
  /* v0.6.181 (0.8.4c): Grupo e Mapa do Quadro */
  agruparQ: '<rect x="3.5" y="3.5" width="17" height="17" rx="2" stroke-dasharray="2.4 2"/><rect class="t" x="6.5" y="6.5" width="6" height="5" rx="1"/><rect class="t" x="11.5" y="12.5" width="6" height="5" rx="1"/>',
  desagruparQ: '<rect class="t" x="3.5" y="4.5" width="7" height="6" rx="1"/><rect class="t" x="13.5" y="13.5" width="7" height="6" rx="1"/><path d="M13 5.5h6.5V11M11 18.5H4.5V13" stroke-dasharray="2.2 1.8"/>',
  organizarArvore: '<rect class="t" x="3" y="10" width="5.5" height="4" rx="1"/><rect x="15.5" y="4" width="5.5" height="4" rx="1"/><rect x="15.5" y="16" width="5.5" height="4" rx="1"/><path d="M8.5 12h3.5M12 6v12M12 6h3.5M12 18h3.5"/>',
  organizarGrade: '<rect class="t" x="4" y="4" width="6.5" height="6.5" rx="1"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1"/>',
  recolherRamo: '<rect class="t" x="3" y="9" width="7" height="6" rx="1"/><path d="M10 12h3"/><circle cx="17" cy="12" r="4"/><path d="M15 12h4"/>',
  expandirRamo: '<rect class="t" x="3" y="9" width="7" height="6" rx="1"/><path d="M10 12h3"/><circle cx="17" cy="12" r="4"/><path d="M15 12h4M17 10v4"/>',
};

/* comando → ícone (um para cada) */
export const MAPA = {
  'organizar.agrupar': 'agruparQ', 'organizar.desagrupar': 'desagruparQ', 'organizar.arvore': 'organizarArvore', 'organizar.grade': 'organizarGrade', 'organizar.recolher': 'recolherRamo', 'organizar.expandir': 'expandirRamo', /* v0.6.181 */
  'editar.substituir': 'substituir', 'formatar.caixa': 'caixaLetras', 'exibir.marcas': 'marcas', 'exibir.ampliar': 'ampliar', 'exibir.reduzir': 'reduzir', 'inserir.removerLink': 'linkTirar',
  'formatar.justificar': 'ajus', 'formatar.tachado': 'tachado', 'formatar.subscrito': 'subscrito', 'formatar.sobrescrito': 'sobrescrito', 'formatar.realce': 'realce',
  'formatar.listaNiveis': 'listaNiveis', 'formatar.maisRecuo': 'recuoMais', 'formatar.menosRecuo': 'recuoMenos', 'formatar.espacamento': 'espacamento',
  'formatar.estilo': 'estilosDoc', 'inserir.paginaBranco': 'paginaBranco', 'formatar.reiniciarNumeracao': 'reiniciarNum', 'exibir.umaPagina': 'zoomPagina', 'exibir.larguraPagina': 'zoomLargura',
  'pagina.tamanho': 'tamanhoPapel',
  'arquivo.novo': 'novo', 'arquivo.renomear': 'renomear', 'arquivo.abrir': 'abrir', 'arquivo.exportarExcel': 'excel',
  'tabelaDoc.pincel': 'pincelBordas', 'tabelaDoc.linhasGrade': 'linhasGrade', /* v0.6.123 */
  'inserir.cabecalho': 'cabecalho', 'inserir.rodape': 'rodape', 'inserir.numeroPagina': 'numeroPagina', 'cabecalho.fechar': 'fecharCabRod', 'cabecalho.irCabecalho': 'irCabecalho', 'cabecalho.secaoAnterior': 'secaoAnterior', 'cabecalho.secaoProxima': 'secaoProxima', 'cabecalho.vincular': 'vincular', /* v0.6.139 */ 'cabecalho.irRodape': 'irRodape', 'cabecalho.primeira': 'primeiraPagina', 'cabecalho.paresImpares': 'paresImpares', 'design.marca': 'marcaDagua', 'imagemDoc.alterar': 'trocarImagem', 'imagemDoc.redefinir': 'redefinirImagem', 'imagemDoc.textoAlt': 'textoAlt', 'imagemDoc.correcoes': 'correcoes', 'imagemDoc.cor': 'corImagem', 'imagemDoc.transparencia': 'transparencia', 'imagemDoc.compactar': 'compactar', 'imagemDoc.estilo': 'estiloImagem', 'imagemDoc.borda': 'bordaImagem', 'imagemDoc.posicao': 'posicaoObj', 'imagemDoc.quebra': 'quebraTexto', 'imagemDoc.avancar': 'avancar', 'imagemDoc.recuar': 'recuar', 'imagemDoc.girar': 'girarObj', 'imagemDoc.cortar': 'cortar', 'imagemDoc.layout': 'posicaoObj', /* v0.6.133 */ 'inserir.formaDoc': 'formasDoc', 'inserir.caixaTexto': 'caixaTexto', 'formaDoc.trocar': 'alterarForma', 'formaDoc.estilo': 'estiloForma', 'formaDoc.contorno': 'contornoForma', 'formaDoc.traco': 'tracos', 'formaDoc.setas': 'setasLinha', 'formaDoc.editarTexto': 'editarTextoForma', 'formaDoc.painel': 'painelForma', 'formaDoc.preenchimento': 'balde', 'formaDoc.espessura': 'espessura', 'formaDoc.direcao': 'direcaoTexto', 'formaDoc.alinharTexto': 'alinharCel', /* v0.6.134 */ 'editar.selecionarObjetos': 'selecionarObj', 'objetos.painel': 'painelSel', 'objetos.alinhar': 'alinharObj', 'objetos.agrupar': 'agruparObj', /* v0.6.135 */ 'inserir.icone': 'iconesDoc', 'graficoDoc.editarDados': 'editarDados', 'grafQ.formatar': 'formatarGraf', 'grafQ.limpar': 'limparGraf', 'graficoDoc.tipo': 'alterarTipoGraf', 'graficoDoc.titulo': 'tituloGraf', 'graficoDoc.legenda': 'legendaGraf', 'graficoDoc.rotulos': 'rotulosGraf', /* v0.6.136 */ 'inserir.maisSimbolos': 'simbolo', 'inserir.dataHora': 'dataHora', 'design.marcaPersonalizada': 'marcaDagua', 'design.removerMarca': 'marcaDagua', /* v0.6.126; v0.6.128; v0.6.129 */
  'tabelaDoc.desenhar': 'lapisTabela', 'tabelaDoc.borracha': 'borracha', /* v0.6.125 */
  'tabelaDoc.propriedades': 'propriedadesTab', 'tabelaDoc.classificar': 'classificar', 'tabelaDoc.converterTexto': 'converterTexto', 'inserir.textoEmTabela': 'textoEmTabela', /* v0.6.120 */
  'tabelaDoc.direcao': 'direcaoTexto', 'tabelaDoc.margens': 'margensCel', /* v0.6.119 */
  'tabelaDoc.cabecalho': 'opCab', 'tabelaDoc.total': 'opTot', 'tabelaDoc.tirasLinhas': 'opTirasL', 'tabelaDoc.primeiraCol': 'opCol1', 'tabelaDoc.ultimaCol': 'opColN', 'tabelaDoc.tirasColunas': 'opTirasC', /* v0.6.118 */
  'tabelaDoc.distribuirLinhas': 'distLinhas', 'tabelaDoc.distribuirColunas': 'distColunas', 'tabelaDoc.repetirCabecalho': 'repetirCab', /* v0.6.118 */
  'tabelaDoc.inserirAcima': 'linhaAcima', 'tabelaDoc.inserirAbaixo': 'linhaAbaixo', 'tabelaDoc.inserirEsquerda': 'colunaEsq', 'tabelaDoc.inserirDireita': 'colunaDir', 'tabelaDoc.mesclar': 'mesclar', 'tabelaDoc.dividir': 'dividirCel', 'tabelaDoc.dividirTabela': 'dividirTab', /* v0.6.115 */
  'arquivo.abrirWord': 'abrirWord', 'arquivo.informacoes': 'infoDoc', 'arquivo.fechar': 'fecharDoc', 'editar.repetir': 'repetir', /* v0.6.110 */
  'arquivo.baixarOriginal': 'baixar', 'arquivo.relatorioExcel': 'relatorio', 'arquivo.exportarPDF': 'pdf', 'arquivo.imprimir': 'imprimir',
  'arquivo.versoes': 'versoes', 'arquivo.lancar': 'lancar', 'arquivo.lixeira': 'lixeira', 'arquivo.interno': 'interno', 'arquivo.camposCwork': 'camposCwork', 'arquivo.compartilharCwork': 'cwork',
  'editar.colar': 'colar', 'editar.recortar': 'recortar', 'editar.copiar': 'copiar', 'editar.pincel': 'pincel',
  'formatar.negrito': 'negrito', 'formatar.italico': 'italico', 'formatar.sublinhado': 'sublinhado', 'formatar.bordas': 'bordas',
  'formatar.preenchimento': 'balde', 'formatar.corFonte': 'corfonte', 'formatar.fonte': 'fonte',
  'formatar.cima': 'acima', 'formatar.meio': 'ameio', 'formatar.baixo': 'abaixo', 'formatar.aumentarFonte': 'letraMais', 'formatar.diminuirFonte': 'letraMenos',
  'formatar.esquerda': 'aesq', 'formatar.centro': 'acen', 'formatar.direita': 'adir', 'formatar.quebrar': 'quebrar', 'formatar.mesclar': 'mesclar',
  'formatar.moeda': 'moeda', 'formatar.porcentagem': 'pct', 'formatar.milhar': 'milhar', 'formatar.maisCasas': 'maisdec', 'formatar.menosCasas': 'menosdec', 'formatar.formatoNumero': 'formatoNum',
  'planilha.inserirLinha': 'linhaMais', 'planilha.inserirColuna': 'colunaMais', 'planilha.excluirLinha': 'linhaMenos', 'planilha.excluirColuna': 'colunaMenos',
  'formatar.condicional': 'condicional', 'inserir.tabela': 'tabela', 'formula.autosoma': 'soma', 'planilha.limparConteudo': 'borracha',
  'formatar.limpar': 'limparFormato', 'editar.historico': 'linhaTempo', 'dados.filtrar': 'filtro', 'editar.localizar': 'localizar',
  'planilha.novaAba': 'novaAba', 'inserir.status': 'status', 'inserir.foto': 'foto', 'inserir.imagem': 'imagem', 'inserir.grafico': 'grafico',
  'grafico.editar': 'graficoEditar', 'grafico.estilo': 'graficoEstilo', 'grafico.cores': 'graficoCores', 'grafico.semaforo': 'graficoSemaforo', 'grafico.excluir': 'graficoExcluir',
  'grafico.imagem': 'graficoImagem', 'grafico.duplicar': 'graficoDuplicar', 'grafico.modelo': 'graficoModelo', 'grafico.erro': 'graficoErro',
  'tabela.nome': 'tabNome', 'tabela.redimensionar': 'tabRedim', 'tabela.converter': 'tabConverter', 'tabela.totais': 'tabTotais', 'tabela.totalColuna': 'tabTotalColuna',
  'tabela.listras': 'tabListras', 'tabela.listrasCol': 'tabListrasCol', 'tabela.primeira': 'tabPrimeira', 'tabela.ultima': 'tabUltima', 'tabela.filtro': 'tabFiltro', 'tabela.estilos': 'tabEstilos',
  'inserir.painel': 'painelNovo', 'painel.grafico': 'painelGrafico', 'painel.numero': 'painelNumero', 'painel.texto': 'painelTexto', 'painel.tabela': 'painelTabela',
  'painel.arrumar': 'painelArrumar', 'painel.pdf': 'painelPdf', 'painel.mudar': 'painelMudar', 'painel.excluir': 'painelExcluir',
  'inserir.assinatura': 'assinatura', 'inserir.link': 'link', 'inserir.tirarLink': 'linkTirar', 'inserir.botao': 'botao', 'inserir.formas': 'formas', 'editar.comentar': 'comentar',
  'impressao.margens': 'margens', 'impressao.orientacao': 'orientacao', 'impressao.area': 'area', 'impressao.quebra': 'quebraPag',
  'impressao.fundo': 'imagem', 'impressao.titulos': 'titulos', 'impressao.limparArea': 'limparArea', 'impressao.semQuebras': 'semQuebras', 'impressao.cabecalho': 'cabRod',
  'impressao.ajustar': 'ajustar', 'impressao.configurar': 'imprimir',
  'formula.inserir': 'funcao', 'editar.irEspecial': 'irEspecial', 'editar.preencherSerie': 'preencherSerie', 'formula.nomesDaSelecao': 'nomesSel', 'formula.usarNome': 'usarNome', 'formula.nome': 'nome', 'formula.nomes': 'nomes', 'planilha.cabecalho': 'linhaTitulos',
  'formula.explicar': 'explicar', 'formula.origem': 'origem', 'formula.fluxo': 'fluxo', 'formula.problemas': 'verificar', 'formula.montar': 'montar',
  'exibir.modosPersonalizados': 'modosPl', 'exibir.modosAba': 'modosPl', 'exibir.modoNovo': 'modosPl', 'inserir.equacaoPl': 'equacao', 'inserir.smartArtPl': 'smartArt', 'dados.obter': 'obterDados', 'inserir.iconePl': 'iconesDoc', 'inserir.wordArtPl': 'wordArt', 'exibir.navegacaoPl': 'navegacao', 'revisao.acessibilidadePl': 'acessibilidade', 'revisao.sinonimosPl': 'sinonimos', 'planilha.painelSelecao': 'painelSelecao', 'planilha.objFrente': 'frente', 'planilha.objAvancar': 'frente', 'planilha.objRecuar': 'tras', 'planilha.objTras': 'tras', 'planilha.objAlinhar': 'alinharQ', 'planilha.objAgrupar': 'agruparQ', 'planilha.objDesagrupar': 'desagruparQ', 'planilha.tema': 'temasDoc', 'planilha.temaCores': 'coresTema', 'planilha.temaFontes': 'fontesTema', 'planilha.temaEfeitos': 'efeitosTema', 'dados.solver': 'solver', 'inserir.caixaSelecao': 'caixaCelula', 'formula.opcoesCalculo': 'opcoesCalculo', 'formula.calcularPlanilha': 'calcularPlanilha', 'exibir.focoCelula': 'focoCelula', 'exibir.dividirVista': 'dividirVista', 'editar.copiarImagem': 'copiarImagem', 'formatar.novoEstilo': 'novoEstiloCel', 'planilha.larguraPadrao': 'larguraPadrao', 'planilha.limparTudo': 'limparTudo', 'planilha.limparComentarios': 'limparComentario', 'planilha.limparLinks': 'limparLink', 'planilha.tirarLinks': 'limparLink',
  'dados.avancado': 'filtroAvancado', 'dados.analise': 'analiseDados', 'formula.iterativo': 'iterativo', 'arquivo.exportarOds': 'salvarOds', 'arquivo.exportarCsv': 'salvarCsv', 'arquivo.salvarSenha': 'salvarSenha', 'inserir.planilhaDoc': 'planilhaNoDoc', 'inserir.instantaneo': 'instantaneo', 'arquivo.ligacoes': 'ligacoes', 'formatar.brilho': 'efeitoBrilho', 'formatar.reflexo': 'efeitoReflexo', 'inserir.linhaTempo': 'linhaDeDatas', 'mini.linha': 'miniLinha', 'mini.coluna': 'miniColuna', 'mini.ganho': 'miniGanho', 'mini.editar': 'miniLinha', 'mini.limpar': 'limparFormato', 'dados.relampago': 'relampago', 'dados.consolidar': 'consolidar', 'dados.cenarios': 'cenarios', 'dados.atingirMeta': 'atingirMeta', 'dados.tabelaDados': 'tabelaDados', 'dados.previsao': 'previsao', 'formula.inspecao': 'inspecao', /* v0.6.231 */
  'dados.classificar': 'classificar', 'dados.reaplicar': 'filtroRef', 'dados.validacao': 'validacao', 'dados.duplicados': 'duplicados', 'dados.textoColunas': 'textoColunas', 'dados.agrupar': 'agrupar', 'dados.desagrupar': 'desagrupar', 'dados.subtotal': 'subtotal', 'inserir.segmentacao': 'segmentacao', 'dados.mostrarDetalhe': 'mostrarDetalhe', 'dados.ocultarDetalhe': 'ocultarDetalhe', 'dados.limparEstrutura': 'limparEstrutura', 'dados.dinamica': 'dinamica', 'dados.circular': 'circular', 'dados.limparCirculos': 'limparCirculos', 'dados.estatistica': 'estatistica', 'dados.amostra': 'amostra',
  'revisao.ortografia': 'ortografia', 'revisao.comentarios': 'comentarios', 'revisao.travar': 'cadeado', 'revisao.protegerPasta': 'protegerPasta', 'revisao.intervalos': 'intervalos',
  'exibir.congelar': 'congelar', 'exibir.grade': 'grade', 'exibir.folhaClara': 'folhaClara', 'exibir.abaGrafico': 'abaGrafico', 'exibir.barraFormula': 'barraFx', 'exibir.zoom': 'zoom',
  'dados.az': 'az', 'dados.za': 'za', 'dados.limparFiltro': 'limparFiltro', 'impressao.papel': 'papel', 'impressao.grade': 'imprimirGrade', 'impressao.titulosLC': 'imprimirTitulos', 'exibir.zoom100': 'zoom100',
  'planilha.alturaLinha': 'alturaLinha', 'planilha.ajustarLinha': 'ajustarLinha', 'planilha.larguraColuna': 'larguraColuna', 'planilha.ajustarColuna': 'ajustarColuna',
  'planilha.ocultarLinha': 'ocultarLinha', 'planilha.ocultarColuna': 'ocultarColuna', 'planilha.reexibir': 'reexibirLinha', 'planilha.reexibirColuna': 'reexibirColuna',
  'exibir.topoCompleto': 'topoCompleto', 'exibir.topoCompacto': 'topoCompacto', 'exibir.faixaTudo': 'faixaTudo', 'exibir.faixaAbas': 'faixaAbas', 'exibir.faixaOculta': 'faixaOculta',
  'exibir.menuCompleto': 'menuCompleto', 'exibir.menuIcones': 'menuIcones', 'exibir.menuOculto': 'menuOculto',
  'exibir.painel': 'painel', 'exibir.layoutA': 'layoutA', 'exibir.layoutB': 'layoutB',
  'exibir.tema': 'tema', 'exibir.relevo': 'relevo', 'exibir.mesa': 'mesa', 'exibir.areaEscura': 'tema', 'exibir.telaCheia': 'telaCheia',
  'arquivo.exportarWord': 'word', 'arquivo.exportarImagem': 'imagemArq', 'exibir.alternarModos': 'alternarModos', 'ferramentas.opcoesDoc': 'opcoesDoc', 'revisao.comentariosVista': 'mostrarCom', 'exibir.macros': 'macros', 'exibir.gravarMacro': 'macroGravar', 'exibir.pausarMacro': 'macroPausar', 'ferramentas.personalizarTeclado': 'teclado', 'ferramentas.personalizarFaixa': 'personalizarFaixa', 'arquivo.exportarImagemDoc': 'imagemArq', /* v0.6.208; v0.6.209 */
  'formatar.lista': 'lista', 'formatar.numerada': 'numerada', 'formatar.titulo': 'titulo', 'inserir.campo': 'campo', 'inserir.checklist': 'checklist',
  'exibir.desenvolvedor': 'desenvolvedor', 'dev.formatado': 'ccFormatado', 'dev.texto': 'ccTexto', 'dev.imagem': 'ccImagem', 'dev.galeria': 'ccGaleria', 'dev.caixa': 'ccCaixa', 'dev.combinacao': 'ccCombinacao', 'dev.lista': 'ccLista', 'dev.data': 'ccData', 'dev.repetida': 'ccRepetida', 'dev.design': 'modoDesign', 'dev.propriedades': 'propsControle', /* v0.6.140 */ 'dev.restringir': 'restringir', 'arquivo.proteger': 'restringir', /* v0.6.141 */ 'revisao.excluirComentario': 'excluirCom', 'revisao.excluirResolvidos': 'excluirCom', 'revisao.excluirTodos': 'excluirCom', 'revisao.comentarioAnterior': 'comAnterior', 'revisao.comentarioProximo': 'comProximo', 'revisao.mostrarComentarios': 'mostrarCom', /* v0.6.144 */ 'revisao.exibir': 'exibirRev', 'revisao.mostrarInsercoes': 'mostrarMarc', 'revisao.mostrarFormatacao': 'mostrarMarc', 'revisao.painel': 'painelRev', 'revisao.opcoes': 'opcoesRev', 'revisao.aceitar': 'aceitar', 'revisao.aceitarEsta': 'aceitar', 'revisao.aceitarMostradas': 'aceitar', 'revisao.aceitarTodas': 'aceitar', 'revisao.aceitarTodasParar': 'aceitar', 'revisao.rejeitar': 'rejeitar', 'revisao.rejeitarEsta': 'rejeitar', 'revisao.rejeitarMostradas': 'rejeitar', 'revisao.rejeitarTodas': 'rejeitar', 'revisao.rejeitarTodasParar': 'rejeitar', 'revisao.alteracaoAnterior': 'altAnterior', 'revisao.alteracaoProxima': 'altProxima', /* v0.6.145 */ 'revisao.editor': 'editorRev', 'revisao.sinonimos': 'sinonimos', 'revisao.contarPalavras': 'contarPalavras', 'revisao.autocorrecao': 'autocorrecao', 'revisao.idioma': 'idioma', /* v0.6.146 */ 'revisao.combinar': 'combinarDoc', 'arquivo.imprimirMarcacoes': 'imprimirMarc', /* v0.6.147 */
  'pagina.orientacao': 'orientacao', 'pagina.margens': 'margens', 'pagina.quebra': 'quebraPag', 'pagina.quebraColuna': 'quebraCol', 'pagina.quebraTexto': 'quebraTxtAuto', 'pagina.quebraSecao': 'quebraSecao', 'pagina.colunas': 'colunas', 'pagina.maisColunas': 'colunas', /* v0.6.138 */ 'pagina.cabecalho': 'cabRod', 'pagina.sumario': 'sumario',
  'estilos.rapido': 'estilosDoc', 'design.cores': 'coresTema', 'design.fontes': 'fontesTema', 'design.conjunto': 'conjuntoEstilos', 'design.espacamento': 'espacoPar', 'estilos.painel': 'estilosDoc', 'estilos.novo': 'novoEstilo', 'estilos.modificar': 'novoEstilo', 'estilos.atualizar': 'atualizarEstilo', 'estilos.gerenciar': 'gerenciarEstilos', 'estilos.aplicarJanela': 'estilosDoc', 'design.padrao': 'definirPadrao', 'design.bordasPagina': 'bordasPagina', 'design.tema': 'temasDoc', 'design.corPagina': 'corPagina', /* v0.6.156 */
  'mala.tipo': 'iniciarMala', 'mala.novaLista': 'novaListaMala', 'mala.usarLista': 'usarListaMala', 'mala.editarLista': 'editarListaMala', 'mala.realcar': 'realcarMala', 'mala.blocoEndereco': 'blocoEndereco', 'mala.saudacao': 'saudacaoMala', 'mala.campo': 'campoMala', 'mala.coincidir': 'coincidirMala', 'mala.regra': 'regrasMala', 'mala.visualizar': 'visualizarMala', 'mala.primeiro': 'primeiroMala', 'mala.anterior': 'anteriorMala', 'mala.proximo': 'proximoMala', 'mala.ultimo': 'ultimoMala', 'mala.localizar': 'localizarMala', 'mala.verificar': 'verificarMala', 'mala.concluir': 'concluirMala', 'mala.ir': 'destinatariosMala', 'mala.envelopes': 'envelopesMala', 'mala.etiquetas': 'etiquetasMala', 'mala.atualizarEtiquetas': 'atualizarEtiquetas', /* v0.6.162 a v0.6.164 */
  'equacao.nova': 'equacao', 'equacao.pronta': 'equacao', 'equacao.simbolo': 'simbolosEq', 'equacao.estrutura': 'fracaoEq', 'equacao.exibicao': 'exibicaoEq', 'equacao.justificar': 'justificarEq', 'equacao.comandos': 'comandosEq', 'equacao.acao': 'comandosEq', /* v0.6.165 */ 'equacao.unicode': 'unicodeEq', 'equacao.latex': 'latexEq', 'equacao.converter': 'converterEq', 'equacao.textoNormal': 'textoNormalEq', 'equacao.numero': 'numeroEq', /* v0.6.166 */ 'inserir.smartArt': 'smartArt', 'smartArt.inserir': 'smartArt', 'smartArt.adicionar': 'adicionarFormaSa', 'smartArt.promover': 'promoverSa', 'smartArt.rebaixar': 'rebaixarSa', 'smartArt.painelTexto': 'painelTextoSa', 'smartArt.layout': 'layoutsSa', 'smartArt.cores': 'coresSa', 'smartArt.redefinir': 'redefinirSa', 'inserir.wordArt': 'wordArt', 'wordArt.estilo': 'wordArt', 'wordArt.preenchimento': 'preenchimentoTexto', 'wordArt.contorno': 'contornoTexto', 'wordArt.espessura': 'contornoTexto', 'wordArt.transformar': 'transformarWa', /* v0.6.167 */ 'desenhar.selecionar': 'selecionarTinta', 'desenhar.laco': 'lacoTinta', 'desenhar.borracha': 'borrachaTinta', 'desenhar.caneta': 'canetaTinta', 'desenhar.adicionarCaneta': 'adicionarCaneta', 'desenhar.corCaneta': 'canetaTinta', 'desenhar.espessura': 'canetaTinta', 'desenhar.excluirCaneta': 'canetaTinta', 'desenhar.tintaParaForma': 'tintaParaForma', 'desenhar.tela': 'telaDesenho', 'desenhar.repeticao': 'repeticaoTinta', 'revisao.ocultarTinta': 'ocultarTinta', /* v0.6.168 */ 'pagina.reduzir': 'reduzirPagina', 'design.efeitos': 'efeitosTema', /* v0.6.169 */
  'exibir.novaJanela': 'novaJanela', 'exibir.organizarTudo': 'organizarTudo', 'exibir.alternarJanelas': 'alternarJanelas', 'exibir.leituraAvancada': 'leituraAvancada', 'leitura.largura': 'larguraColunaLeitura', 'leitura.foco': 'focoLinha', 'leitura.espaco': 'espacoTexto', 'leitura.silabas': 'silabas', 'leitura.fechar': 'fecharLeitura', 'arquivo.recuperarNaoSalvos': 'recuperarDoc', /* v0.6.170 */ 'imagemDoc.removerFundo': 'removerFundo', /* v0.6.171 */
  'exibir.dividir': 'dividir', 'exibir.verLadoALado': 'verLadoALado', 'exibir.rolagemSincronizada': 'rolagemSinc', 'exibir.redefinirPosicao': 'redefinirJanela', 'revisao.lerVoz': 'lerVoz', 'revisao.acessibilidade': 'acessibilidade', 'arquivo.inspecionar': 'inspecionar', 'arquivo.compatibilidade': 'compatibilidade', /* v0.6.161 (0.7.8c) */
  'exibir.topicos': 'topicos', 'topicos.titulo1': 'topTitulo1', 'topicos.promover': 'topPromover', 'topicos.rebaixar': 'topRebaixar', 'topicos.corpo': 'topCorpo', 'topicos.subir': 'topSubir', 'topicos.descer': 'topDescer', 'topicos.expandir': 'topExpandir', 'topicos.recolher': 'topRecolher', 'topicos.fechar': 'topFechar', 'topicos.nivel': 'nivelTopico', 'topicos.mostrarNivel': 'mostrarNivel', 'topicos.formatacao': 'topicos', 'topicos.primeiraLinha': 'topicos', 'editar.localizacaoAvancada': 'localizarMais', 'editar.irPara': 'irPara', 'editar.selecionarSemelhante': 'selSemelhante', 'editar.altX': 'unicode', 'editar.estender': 'estender', 'editar.encolher': 'estender', 'editar.voltarEdicao': 'irPara', /* v0.6.160 */
  'exibir.leitura': 'leitura', 'exibir.impressao': 'impressao', 'exibir.web': 'web', 'exibir.rascunho': 'rascunho', 'exibir.foco': 'foco', 'exibir.vertical': 'vertical', 'exibir.ladoALado': 'ladoALado', 'exibir.variasPaginas': 'variasPaginas', 'exibir.regua': 'regua', 'exibir.navegacao': 'navegacao', /* v0.6.159 */
  'imagemDoc.artistico': 'artisticos', 'formaDoc.gradiente': 'balde', 'formaDoc.sombra': 'efeitosForma', 'formaDoc.brilho': 'efeitosForma', 'formaDoc.bisel': 'efeitosForma', /* v0.6.158 */
  'arquivo.novoModelo': 'modelo', 'arquivo.salvarModelo': 'salvarModelo', 'arquivo.modelosPessoais': 'modelo', 'inserir.folhaRosto': 'folhaRosto', 'inserir.removerFolhaRosto': 'folhaRosto', 'pagina.numerosLinha': 'numerosLinha', 'pagina.opcoesNumerosLinha': 'numerosLinha', 'pagina.hifenizacao': 'hifenizacao', 'pagina.opcoesHifenizacao': 'hifenizacao', 'pagina.direcaoTexto': 'direcaoTexto', 'tabelaDoc.novoEstilo': 'estiloTabela', 'tabelaDoc.modificarEstilo': 'estiloTabela', 'tabelaDoc.excluirEstilo': 'estiloTabela', 'formaDoc.criarVinculo': 'vincular', 'formaDoc.quebrarVinculo': 'desvincular', /* v0.6.157 */
  'paragrafo.borda': 'bordaInfPar', 'paragrafo.linhaHorizontal': 'linhaHorizontal', 'paragrafo.sombreamento': 'sombreamentoPar', 'paragrafo.bordasSombreamento': 'bordasSombreamento', 'paragrafo.tabulacoes': 'tabulacoes', 'formatar.classificarTexto': 'classificarTexto', 'formatar.distribuido': 'distribuido', 'formatar.rtl': 'rtl', 'formatar.ltr': 'ltr', 'inserir.capitular': 'capitular', 'inserir.opcoesCapitular': 'capitular', /* v0.6.155 */
  'formatar.janelaFonte': 'janelaFonte', 'formatar.contorno': 'efeitoContorno', 'formatar.sombra': 'efeitoSombra', 'formatar.relevo': 'efeitoRelevo', 'formatar.baixoRelevo': 'efeitoBaixo', 'formatar.bordaCaractere': 'bordaCaractere', 'formatar.sombreamentoCaractere': 'sombreamentoCar', 'editar.painelTransferencia': 'areaTransf', /* v0.6.154 */
  'campos.alternarTodos': 'codigoCampo', 'campos.alternar': 'codigoCampo', 'campos.editar': 'campoWord', 'campos.desvincular': 'desvincularCampo', 'campos.travar': 'travarCampo', 'campos.destravar': 'destravarCampo', 'campos.proximo': 'proximoCampo', 'campos.anterior': 'campoAnterior', 'referencias.marcarCitacao': 'marcarCitacao', 'referencias.indiceAutoridades': 'indiceAutoridades', 'referencias.atualizarAutoridades': 'atualizarSumario', /* v0.6.153 */
  'inserir.campoWord': 'campoWord', 'tabelaDoc.formula': 'formulaTab', 'referencias.marcarEntrada': 'marcarEntrada', 'referencias.inserirIndice': 'indiceRem', 'referencias.atualizarIndiceRem': 'atualizarSumario', 'partes.galeria': 'partesRapidas', 'partes.autotexto': 'partesRapidas', 'partes.salvarSelecao': 'partesRapidas', 'inserir.textoArquivo': 'textoArquivo', /* v0.6.152 */
  'referencias.inserirCitacao': 'citacao', 'referencias.novaFonte': 'fonteBib', 'referencias.gerenciarFontes': 'gerenciarFontes', 'referencias.estiloABNT': 'estiloBib', 'referencias.estiloAPA': 'estiloBib', 'referencias.estiloVancouver': 'estiloBib', 'referencias.referenciasBib': 'bibliografiaDoc', 'referencias.bibliografia': 'bibliografiaDoc', 'referencias.inserirBibliografia': 'bibliografiaDoc', 'referencias.atualizarBibliografia': 'atualizarSumario', /* v0.6.151 */
  'referencias.legenda': 'legendaDoc', 'referencias.indiceIlustracoes': 'indiceIlustracoes', 'referencias.atualizarIndice': 'atualizarSumario', 'referencias.referenciaCruzada': 'referenciaCruzada', 'referencias.atualizarCampos': 'atualizarSumario', 'inserir.indicador': 'indicador', /* v0.6.150 */
  'referencias.nota': 'notaRodape', 'referencias.notaFim': 'notaFim', 'referencias.proximaNota': 'proximaNota', 'referencias.notaAnterior': 'notaAnterior', 'referencias.proximaNotaFim': 'proximaNota', 'referencias.notaFimAnterior': 'notaAnterior', 'referencias.mostrarNotas': 'mostrarNotas', 'referencias.opcoesNotas': 'opcoesNotas', 'referencias.sumario1': 'sumarioDoc', 'referencias.sumario2': 'sumarioDoc', 'referencias.sumarioManual': 'sumarioManual', 'referencias.sumarioPersonalizado': 'sumarioDoc', 'referencias.atualizarSumario': 'atualizarSumario', 'referencias.removerSumario': 'removerSumario', 'referencias.addTexto0': 'addTexto', 'referencias.addTexto1': 'addTexto', 'referencias.addTexto2': 'addTexto', 'referencias.addTexto3': 'addTexto', /* v0.6.148 (0.7.6a) */
  'revisao.controlar': 'controlar', 'revisao.concluir': 'concluir', 'revisao.comparar': 'comparar',
  'editar.duplicar': 'duplicar', 'editar.excluir': 'lixeira', 'editar.selecionarTudo': 'selecionarTudo',
  'inserir.postit': 'postit', 'inserir.seta': 'seta', 'inserir.proximo': 'proximo', 'inserir.irmao': 'irmao', 'inserir.texto': 'texto', 'inserir.pagina': 'paginaQ', 'inserir.legenda': 'legenda',
  'inserir.forma': 'forma', 'inserir.processo': 'processo', 'inserir.decisao': 'decisao', 'inserir.inicio': 'inicioFim', 'inserir.dados': 'entradaSaida', 'inserir.modelo': 'modeloQ',
  'organizar.quadro': 'quadro', 'organizar.kanban': 'kanban', 'organizar.raias': 'raias', 'organizar.frente': 'frente', 'organizar.alinhar': 'alinharQ', 'organizar.distribuir': 'distribuirQ', 'organizar.igualar': 'igualarQ', 'organizar.travar': 'cadeado', 'organizar.tras': 'tras',
  'organizar.ordenarGut': 'classificar', 'organizar.temporizador': 'temporizador',
  'exibir.ajustar': 'ajustar', 'exibir.minimapa': 'minimapa', 'exibir.codigos': 'codigos', 'exibir.fundo': 'fundoQ', 'exibir.caixas': 'caixaQ', 'exibir.quebras': 'quebraPag', 'formatar.tituloPostit': 'tituloQ', 'formatar.textura': 'texturaQ', 'formatar.fonteQ': 'fonte', 'exibir.ferramentas': 'ferramentas', 'exibir.assistente': 'assistente',
};

/** v0.6.21 parte 2: desenhos usados pelos botões com lista e pelos tipos de gráfico da faixa (não são comandos do catálogo) */
export const ICONES_DE_LISTA = ['recolherCampo', 'modosPl', 'gRadar', 'obterDados', 'painelSelecao', 'solver', 'dividirVista', 'caixaCelula', 'fnRec', 'opcoesCalculo', 'calcularPlanilha', 'focoCelula', 'copiarImagem', 'novoEstiloCel', 'larguraPadrao', 'limparTudo', 'limparComentario', 'limparLink', 'filtroAvancado', 'analiseDados', 'iterativo', 'salvarSenha', 'planilhaNoDoc', 'instantaneo', 'ligacoes', 'efeitoBrilho', 'efeitoReflexo', 'fnFin', 'salvarOds', 'salvarCsv', 'foto', 'miniLinha', 'miniColuna', 'miniGanho', 'relampago', 'consolidar', 'hipoteses', 'cenarios', 'atingirMeta', 'tabelaDados', 'previsao', 'inspecao', 'opcoesDoc', 'alternarModos', 'comLista', 'personalizarFaixa', 'macros', 'macroGravar', 'macroPausar', 'macroParar', 'teclado', 'caixaSim', 'caixaNao', 'galMais', 'colarMesclar', 'colarTexto', 'estatPasta', 'zoomSel', 'rastrearPrec', 'rastrearDep', 'removerSetas', 'mostrarFormulas', /* v0.6.196: comandos de comandos084.js */ 'titulosPl', 'colarValores', 'transpor', 'orientacaoTexto', 'diminuirRecuo', 'aumentarRecuo', 'estilosCelula', /* v0.6.194: Opções de Colagem do botão direito da Planilha */ 'gerenciarDoc', /* v0.6.170 */ 'marcarManter', 'marcarRemover', /* v0.6.171 */ 'lapisTinta', 'marcaTexto', /* v0.6.168 */ 'indiceEq', 'radicalEq', 'integralEq', 'operadorGrandeEq', 'colcheteEq', 'funcaoEq', 'acentoEq', 'limiteEq', 'operadorEq', 'matrizEq', /* v0.6.165 */ 'maisOpcoes', 'inspetorEstilo', 'conjuntoEstilos', 'coresTema', 'fontesTema', 'espacoPar', /* v0.6.156 */ 'bordaSupPar', 'bordaEsqPar', 'bordaDirPar', 'semBordaPar', 'todasBordasPar', 'bordasExtPar', 'bordasIntPar', 'capitularMargem', /* v0.6.155: os itens do menu Bordas e Letra Capitular */ 'efeitosTexto', /* v0.6.154: o botão Efeitos de Texto */ 'olho', 'olhoFechado', /* v0.6.135: usados no Painel de Seleção */ 'caixaTexto', 'tracos', 'qbInline', 'qbQuadrado', 'qbComprimido', 'qbAtraves', 'qbSuperior', 'qbAtras', 'qbFrente', 'gir90d', 'gir90e', 'invV', 'invH', 'avancar', 'recuar', 'posicaoObj', 'tabelaRapida', 'estiloCaneta', 'espessura', 'corCaneta', 'textoEmTabela', 'alinharCel', 'autoAjuste', 'bdInf', 'bdSup', 'bdEsq', 'bdDir', 'bdTodas', 'bdNenhuma', 'bdExternas', 'bdInternas', 'bdHoriz', 'bdVert', 'selCelula', 'selColuna', 'selLinha', 'excluirTab', 'gColunas', 'gBarras', 'gLinha', 'gArea', 'gPizza', 'gRosca', 'gDispersao', 'gMais', 'fnSoma', 'fnLogica', 'fnTexto', 'fnData', 'fnBusca', 'fnMat', 'fnEst', 'fnMais'];
