# Aviso para a conversa do Cwork · Vértice v0.6.182 a v0.6.184 (11/12/2026)

- **Nada do Cwork mudou.** Estas três versões só mexem em `vertice/` (ramo `lote0850`). Nenhum arquivo de `projeto/` foi tocado.
- **Ainda não publicadas.** Quando o Elias disser "pode publicar", a publicação manda só `vertice/` para a `main`. Pause a conversa do Cwork na hora de publicar, para as versões não ficarem diferentes.
- **No ar continua a v0.6.181** (commit `da5a360`).
- **O que pode interessar ao Cwork:**
  - A tela Pastas do Vértice, dentro do Cwork, usa a lista `pastas()` que o Cwork já entrega (lê, salva). Lançar na pasta só aparece onde `salvar = true`. Nada novo foi pedido à porta.
  - Lançamentos (registros) não sobem para a nuvem nesta etapa (não têm `pastaNome`); a nuvem dos registros fica para a v0.9.0.
  - Documento externo renovado: o Vértice cria um PDF novo (outro id, mesma pasta, campo `renovaDe`) e marca o anterior com `substituido: { em, por, novo }`. Os dois continuam na nuvem. **O Cwork, em Impressos, vai mostrar os dois** até ele aprender a esconder o que tem `substituido`. Isso é uma sugestão para a conversa do Cwork, só com o aprovado do Elias.
  - A ficha do PDF ganhou o campo `validade: { ate, naoVence, emissor, numero }` (sobe junto, como os outros campos da ficha).
