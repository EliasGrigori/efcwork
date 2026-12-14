# v0.7.37 · nome do dono fora do código (13/12/2026) · ITEM 971

Assunto único: o primeiro nome do dono aparecia 44 vezes nos comentários do arquivo publicado (regra: "o nome do dono não aparece no código"). Nada muda na tela.

- As 44 menções viraram "o dono" (resposta do dono, 13/12): "Pedido do dono (03/12 17:17)", "(dono, 05/12 09:14: ...)", "o dono cadastrou o talhão...". O comentário continua explicando o porquê e a data.
- **Trava nova antes de montar:** o `tools/montar.py` roda a varredura sensível do kit no arquivo montado com a lista do dono (`PALAVRAS=<arquivo fora do projeto>`). Achou palavra do dono, **não monta** e diz as linhas. Sem a lista, monta e avisa que não conferiu.
- Prova de que só os comentários mudaram: aplicando a mesma troca de nome ao arquivo da v0.7.36 e trocando a versão, sai o arquivo da v0.7.37 igual (comparação de texto inteiro).
- Teste novo `testes/unidade/u_sensivel.mjs` (2 testes), escrito antes: falha na v0.7.36 (a montagem não parava) e passa na v0.7.37.
- Varredura sensível: de 47 achados para 3 (os 3 e-mails das licenças, conhecidos).

O que não muda: o nome continua no código do Cwork (fora desta pasta, 124 vezes no `index.html` do Cwork, contado na Fase 0). Isso é da outra conta.
