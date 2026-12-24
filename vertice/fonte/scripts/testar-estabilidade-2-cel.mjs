/* v0.6.245: o mesmo teste de testar-estabilidade-2, no celular (390 × 844, com toque), sem a parte do Kanban com mouse.
   Uso: node scripts/_rodar.mjs testar-estabilidade-2-cel */
process.env.CEL = '1'; await import('./testar-estabilidade-2.mjs');
