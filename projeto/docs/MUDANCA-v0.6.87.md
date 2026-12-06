# Cwork v0.6.87 · Resumo do envio por cima do Vértice (ITENS 762 a 767, aprovados pelo Elias em 06/12 14:40, "pode publicar")

Decisão do Elias de 06/12: os papéis do laboratório são preenchidos À MÃO no Vértice. O preenchimento automático acabou.

1. **ITEM 762** (`kit.js` ktAbreNoVertice): no kit, a planilha ou o Word abre no Vértice sem dados. O do Vértice abre em `#/documento/`, ou `#/arq/` no caso do Word. O do Cwork vai por `ptAbrirNoVertice(d, null)`, que agora manda .docx também. A remessa anota "aberto".
2. **ITEM 763** (`resumo.js` e `resumo.css`, novos; prefixo `rv-`):
   - a janelinha "Resumo do envio" fica por cima da janela do Vértice;
   - uma página por análise, com setas, abas e passar o dedo;
   - arrasta (o lugar fica guardado no aparelho) e recolhe;
   - X, Esc e voltar fecham (é uma camada);
   - não sai na impressão, não tem O.S e não guarda nada.
3. **ITEM 764:** um botão de copiar em cada dado. O próprio valor também copia.
4. **ITEM 765** (`remdocs.js` drPreenche = false; `kit.js`):
   - sai a pergunta "Como preencher";
   - "Dados do rótulo" fica só com Amostras e Caixas;
   - entra o botão "Ver o resumo do envio".
5. **ITEM 766** (`agua.js`, `aguarem.js`): "Nº do frasco" na coleta de água. É opcional, numera em ordem e tem um lápis para corrigir. Firebase: campo novo `frasco`, sem regra a mudar.
6. **ITEM 767:** 7 testes do preenchimento automático foram para `tools/testes/aposentados/` (com LEIA.md). O `t_v0610` foi acertado.

**Depende do Vértice (outra conversa):** o "modo preencher" (escrever em qualquer célula, nada salvo) e tirar a tela Campos do Cwork.

**Provas:**
- `t_v0687`: 28 ok no PC e 28 no celular.
- Bateria: passa inteira, sem os 7 testes aposentados e o `t_v0686v`.
- Medidor `--estrito`: 0 defeitos.

**Voltar atrás:** `git revert` só deste commit. Código em `MUDANCA-v0.6.87-src.patch`; página em `tools/visual/v0762`.
