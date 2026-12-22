# Aviso para a conversa do Cwork · Vértice v0.6.223 (22/12/2026)

- **Nada do Cwork mudou.** Esta versão só mexe em `vertice/` (ramo `lote08200`). Nenhum arquivo de `projeto/` foi tocado.
- **Ainda não publicada.** Quando o Elias disser "pode publicar", a publicação manda só `vertice/` para a `main`. Pause a conversa do Cwork na hora de publicar.
- **No ar continua a v0.6.222** (commit `8196929`).
- **O que pode interessar ao Cwork:**
  - A barra de cima do Vértice agora mostra o caminho da pasta aberta ("Organizar / Pastas / nome"), também nas pastas que vêm do Cwork (`src/pastas/topoPasta.jsx`).
  - Um endereço `#/pastas/...` malformado não derruba mais o app: cai na mensagem "Essa pasta não existe mais ou você não tem acesso a ela".
  - O botão dourado continua dourado com o mouse em cima (`src/cwork.css`). Vale conferir se o Cwork tem o mesmo defeito no tema claro.
  - Nenhuma dependência nova; nada mudou na porta `CworkPonteVertice` nem no contrato.
