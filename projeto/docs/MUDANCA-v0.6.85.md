# Cwork v0.6.85 · código do talhão livre (05/12/2026)

Decisão do Elias (05/12 09:13 e 09:16, "tudo livre"): o código do talhão é livre, com uma regra só, não repetir.

## O que mudou
- Cadastro e troca de código aceitam qualquer código: sem prefixo de fazenda, com espaço, ponto, parênteses, barra, |, :, ~.
- Guardado em maiúsculas (como sempre), sem espaço nas pontas nem dobrado. Antes tirava todos os espaços.
- Repetido é recusado sem ligar para maiúscula ou espaço a mais, também contra códigos antigos de outro talhão.
- Único nome recusado: começar e terminar com dois sublinhados (o Firebase não guarda). Vazio pede o código.
- Rastreio da fruta: com o prefixo de uma fazenda, sugerido como hoje; sem, em branco.
- Plano de coleta: os caminhos de gravação com o código (progs, liberadas) vão em pedaços (FieldPath), então ponto, barra ou ~ no código não partem o caminho. Chaves guardadas iguais (o código inteiro).
- Ids da tela que juntam o código com | ou ~ ou : continuam achando o registro certo (programação do plano, nova coleta, recoletas esperando, pontos marcados).

## Para quem mexe no código
- Gravar campo cujo nome tem um código: `up[dbCampo('progs', período, código)] = valor` (base.js). Nunca `'progs.' + período + '.' + código`.
- `Data.update` e `Data.lote` aceitam as chaves de `dbCampo` (FieldPath); sem elas, nada muda.

## Provas
- t_v0685: 30 ok (celular e PC); na 0.6.84, 24 falhas.
- prova_sdk_v0685.js: SDK do Firebase 13.4.0 sem internet, 6 ok.
- Bateria: só as falhas antigas. Medidor: 0 defeitos, 89 ajustes.
- NÃO provado: Firebase de verdade com internet e regras; celular real. Revisor novo: depois de 10/12.

## Limites
- Código livre que começa com letras + 2 números sem ser de uma fazenda é encurtado na etiqueta completa (como antes).
- O Monitoramento ainda mostra o aviso vermelho codigoNoPadrao para código livre (a decidir na v0.7.24).
