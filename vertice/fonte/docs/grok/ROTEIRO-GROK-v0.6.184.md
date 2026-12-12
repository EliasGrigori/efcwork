# Roteiro do Grok · Vértice Docs v0.6.184 (Documentos externos com validade)

Use só dados inventados. Ramo `lote0850`, não publicada.

## O que foi feito
1. Importar PDF pede a validade ("Vale até" ou "Não vence"); emissor e número são opcionais.
2. Coluna Validade na lista: mais de 60 dias em verde ("Válido até"), até 60, 30 e 7 dias em amarelo ("Vence em N dias", "Vence amanhã", "Vence hoje"), vencido em vermelho ("Vencido há N dias"). PDF antigo: "Validade não informada".
3. Aviso no Início: vencidos sempre; os que vão vencer aparecem ao entrar nos 60, 30 e 7 dias. "Entendi" esconde até o próximo estágio; vencido só sai renovando. "Ver" abre o PDF.
4. Renovar (gaveta ou janela do PDF): arquivo e validade novos; o anterior vira Substituído, sai da lista e fica guardado (gaveta do novo: "Substituído em..." e "Ver a versão anterior"). Nada se apaga sozinho.
5. "Validade e dados": muda a validade, o emissor e o número sem trocar o arquivo.
6. Defeito corrigido: o editor do Documento voltou a baixar só ao abrir um Documento (o app abre mais leve).

## Como conferir
- Importe 4 PDFs inventados: validade daqui a 20 dias, há 3 dias, daqui a 200 dias e "Não vence"; veja as cores.
- Início: aviso com o vencido e o de 20 dias; "Entendi"; recarregue.
- Renove o vencido; veja a gaveta do novo.
- Num PDF antigo: Validade e dados › Não vence.

## Outros erros para procurar
- Data 30/02 ou ano 1999 (não deve aceitar).
- Renovar duas vezes seguidas (a gaveta mostra as duas versões anteriores).
- "Trocar pela versão nova" continua funcionando (troca o arquivo sem mudar a validade).
- Celular (390 px): Início e Documentos externos sem rolar para o lado; gaveta com as ações em duas colunas.
- Tema escuro: o vermelho e o amarelo legíveis.

## Revisão total (R39)
Além do que mudou, passe pelo resto do sistema procurando o que pode ter quebrado.

## Precisamos de você
Mande o resultado item por item (OK, PARCIAL ou FALHA, com print e os passos).
