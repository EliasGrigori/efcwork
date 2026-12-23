# Roteiro do Grok · Cwork v0.6.103 (faixa das abas e o Vértice)

Use só dados inventados. Ramo local `cwork-ajustes-vertice`, ainda não publicada. No ar: Cwork v0.6.102 e Vértice v0.6.229.

## O que foi feito
1. **ITEM 1039** Janela aberta no Vértice escurece a faixa das abas do Cwork. Tocar na faixa escura fecha só a janela.
2. **ITEM 1040** Esc com o foco na faixa volta para o EFCwork, e o arquivo continua aberto. Com janela aberta, o Esc fecha só a janela.
3. **ITEM 1041** A pergunta ao fechar a aba do Vértice diz que o texto fica guardado.
4. **ITEM 1042** O Voltar do celular fecha a janela do Vértice em vez de sair dele.

## Como conferir (na demonstração: `efcwork/?demo=1`, abrindo o Vértice pelo menu)
- Abra uma planilha e a janela Formatar Células (Ctrl+1). A faixa escurece igual ao resto? Teste no claro, no escuro e no celular.
- Toque em "EFCwork" na faixa escura: fecha só a janela? No toque seguinte, troca de aba?
- Duas janelas, uma por cima da outra: cada toque fecha uma, e a faixa só clareia no fim?
- Duas abas do Vértice, só uma com janela aberta: ao trocar de aba com Ctrl ou pelo menu, a faixa fica certa em cada uma?
- Clique na aba do arquivo e aperte Esc: vai para o EFCwork? Volte ao Vértice: o arquivo ainda está aberto?
- Digite numa célula e, sem Enter, feche a aba pelo X. Leia a pergunta, feche e abra de novo: o texto está lá? Repita no Documento e no Quadro.
- Feche a aba do Monitoramento: a pergunta continua "pode se perder"?
- Num celular de verdade: abra e feche uma janela no Vértice, vá ao EFCwork, volte, abra outra janela e use o Voltar. A janela fecha e a planilha fica na tela?

## Outros erros para procurar
- Faixa escura sem janela aberta, ou faixa clara com janela aberta.
- Painel ao lado (Formatar gráfico, Formatar forma): a planilha e a faixa escurecem juntas?
- Voltar do celular nas gavetas e formulários do próprio Cwork: continua fechando uma coisa por vez?
- Sabiá e Monitoramento abertos na faixa: Esc e Voltar continuam funcionando?

## Revisão total (R39)
Além do que mudou, passe pelo resto do sistema procurando o que pode ter quebrado.

## Precisamos de você
Mande o resultado item por item (OK, PARCIAL ou FALHA, com print e os passos).
