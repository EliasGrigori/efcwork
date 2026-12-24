/* v0.6.239: o mesmo teste de testar-hipoteses, no celular (390 × 844, com toque).
   Uso: node scripts/_rodar.mjs testar-hipoteses-cel */
process.env.CEL = '1'; await import('./testar-hipoteses.mjs');
