# Roteiro do Grok · Vértice Docs v0.6.252 (Senha nos formatos que faltam)

Use só dados inventados. Ramo `lote08460`, não publicada (as quatro, v0.6.250 a v0.6.253, vão juntas). No ar: v0.6.249.

## O que foi feito
Abre com senha .xls, .doc e .ods; pede a senha também no Comparar, no Combinar, no Ver Lado a Lado, no Texto de Arquivo e na Mala Direta. O Word antigo (.doc) passou a abrir.

## Como conferir
- 252.1 No Excel e no Word de verdade, salve arquivos inventados como .xls e .doc com senha. Solte no Início: pede a senha; errada avisa; certa abre com tudo.
- 252.2 No LibreOffice, salve um .ods com senha (versão nova e, se tiver, uma antiga). O novo leva 1 a 4 segundos para abrir.
- 252.3 Abra arquivos .doc sem senha feitos no **Word de verdade**: letra, listas, tabelas, imagens, cabeçalho e rodapé. Compare com o Word.
- 252.4 Se o .doc tiver notas, comentários ou caixas de texto, o aviso diz o que não veio.
- 252.5 Documento › Revisão › Comparar com dois arquivos com senha: pergunta uma de cada vez, com o nome do arquivo. Correspondências › Selecionar Destinatários › Usar uma Lista Existente com Excel com senha.
- 252.6 Cancele a pergunta da senha em cada lugar: nada quebra.

## Limites conhecidos
Ver L-165 e L-166 na memória.

## Outros erros para procurar
- senha com acento, com espaço e bem longa; .xls só protegido (sem senha para abrir) deve abrir direto; .doc com tabela grande ou deitada; .doc de mais de 5 MB; arquivo .doc que na verdade é RTF ou página da web.

## Revisão total (R39)
Além do que mudou, passe pelo resto do sistema procurando o que pode ter quebrado.

## Precisamos de você
Mande o resultado item por item (OK, PARCIAL ou FALHA, com print e os passos). O que não der para testar, diga por quê.
