/* Vértice Docs v0.6.219 (0.8.17b, revisão geral da Planilha: celular): as mesmas janelas do teste do PC com 44 px no celular
   (painel de cores com as amostras de 44 × 44 e sem o botãozinho de copiar de 18 px, Link, Inserir forma com os desenhos,
   Imprimir e PDF, Nova assinatura). Dados inventados. Falha na v0.6.217. Uso: node scripts/testar-revisao-geral-cel-planilha.mjs <endereço ou pasta> */
process.env.CEL = '1';
await import('./testar-revisao-geral-pc-planilha.mjs');
