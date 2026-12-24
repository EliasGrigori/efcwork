/* v0.6.240: o mesmo teste de testar-protecao-planilha, no celular (390 × 844, com toque).
   Uso: node scripts/_rodar.mjs testar-protecao-planilha-cel */
process.env.CEL = '1'; await import('./testar-protecao-planilha.mjs');
