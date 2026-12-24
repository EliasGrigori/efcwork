# Roteiro do Grok · Vértice Docs v0.6.242 (Proteção completa)

Use só dados inventados. Ramo `lote08380`, não publicada (as quatro, v0.6.242 a v0.6.245, vão juntas). No ar: v0.6.241. Arquivo de apoio: `Teste-excel-v0.6.245.xlsx` (senha: **teste**).

## O que foi feito
Revisão › Proteger Planilha ganhou senha opcional e a lista do Excel com 15 coisas que continuam permitidas. A proteção também vem do .xls e do .ods.

## Como conferir
- 242.1 Aba Protegida do arquivo de apoio: escrever em B3 deixa; escrever em B4 não deixa e explica.
- 242.2 Mudar a cor de uma célula, inserir linha e usar o filtro: deixa. Excluir linha, inserir coluna e classificar: não deixa e diz o motivo.
- 242.3 Desproteger pede a senha: errada recusa, certa abre.
- 242.4 Aba livre: Proteger Planilha com senha e a repetição diferente: o botão avisa e não protege.
- 242.5 Proteja no Vértice, salve como Excel e abra no **Excel de verdade**: mesma senha e mesma lista. E o contrário.
- 242.6 Copie de um bloco de notas um texto com fórmula (exemplo: `10`, tab, `=A1+1`) e cole numa célula: entra. Na versão no ar não colava nada.

## Limites conhecidos
Ver L-155 na memória. A senha do Excel não vai para o .ods nem a do .ods para o Excel.

## Outros erros para procurar
- Proteger, desfazer e refazer; duplicar aba protegida; colar em cima de área travada; excluir linha que tem célula bloqueada; a lista de permissões no celular.

## Revisão total (R39)
Além do que mudou, passe pelo resto do sistema procurando o que pode ter quebrado.

## Precisamos de você
Mande o resultado item por item (OK, PARCIAL ou FALHA, com print e os passos). O que não der para testar, diga por quê.
