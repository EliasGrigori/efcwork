# Roteiro do Grok · Vértice Docs v0.6.183 (Lançar na pasta, Cancelar com motivo, Nova revisão)

Use só dados inventados. Ramo `lote0850`, não publicada.

## O que foi feito
1. Arquivo › Registro › Lançar na pasta (Planilha, Documento e Quadro): escolhe a pasta; o número sai SIGLA-ANO-NNNN (ex.: TRE-2026-0001), em sequência por pasta e ano.
2. Lançado, o arquivo vira registro só para ler: faixa no topo com número, pasta, quem e quando; sai das abas Planilhas, Documentos e Quadros e fica na pasta.
3. Registro nunca vai para a lixeira (o botão fica apagado e explica). Só sai por "Cancelar com motivo": fica nos Arquivados da pasta como Cancelado, com o motivo.
4. "Nova revisão": cria uma cópia para editar (Rev. 01). O lançado continua igual; quando a revisão é lançada, ela fica com o mesmo número e "Rev. 01", e o anterior vira Obsoleto (Arquivados).
5. Documento interno (modelo do Cwork): lançar faz uma cópia; o modelo continua em Documentos internos.
6. Dentro da pasta: abas Lançamentos e Arquivados; colunas Número, Nome, Tipo, Ano e mês (com filtro), Situação, Lançado em; gaveta com o histórico e as ações.
7. Quem pode: Principal, Estrela e Secundário lançam; cancelar só Principal (e Estrela no que ele criou); Visitante não lança. Pasta arquivada não aparece para lançar. Dentro do Cwork, só nas pastas em que a pessoa salva.

## Como conferir
- Abra uma planilha inventada, Arquivo › Lançar na pasta › Treinamentos: número TRE-2026-0001; tente digitar numa célula (aviso "Registro lançado").
- Planilhas: ela sumiu; Pastas › Treinamentos: ela está lá.
- Na faixa do topo: Nova revisão; mude algo na cópia; Lançar na pasta: "TRE-2026-0001 Rev. 01" e o aviso de que a anterior vira Obsoleta.
- Abra a Rev. 01, Cancelar com motivo (motivo curto não deixa); veja em Arquivados.
- Faça o mesmo num Documento e num Quadro.

## Outros erros para procurar
- Lançar com a planilha ainda salvando (digite e lance em seguida): o registro tem o que estava na tela?
- Ctrl+Z depois de lançar (não pode desfazer o lançamento).
- Duas abas do navegador com o mesmo arquivo: lançar numa.
- Dois lançamentos seguidos na mesma pasta: números 0001 e 0002, sem repetir.
- Nova revisão duas vezes do mesmo registro (a segunda deve avisar que já existe uma em andamento).
- Exportar PDF e imprimir um registro (deve funcionar).

## Revisão total (R39)
Além do que mudou, passe pelo resto do sistema procurando o que pode ter quebrado.

## Precisamos de você
Mande o resultado item por item (OK, PARCIAL ou FALHA, com print e os passos).
