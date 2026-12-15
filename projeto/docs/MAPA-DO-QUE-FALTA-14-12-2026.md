# Mapa do que falta · EFCwork, Monitoramento e Vértice (14/12/2026, 09h)

Feito a partir do GitHub (efcwork, main em ffbdd36, 14/12 07:01): os commits da semana, `PENDENCIAS-EFCwork-ATUAL.md` (última gravação no GitHub: 08/12), `MAPEAMENTO-MONITORAMENTO.md` (10/12), os `MUDANCA` das versões novas e a memória do Vértice (14/12).

## 1. A versão de 07/12 ainda vale?

Não. A v0.6.93 e o pacote `EFCwork-LEVES-07-12-v0693` ficaram velhos. **No ar hoje:**

| App | Versão no ar | Publicada |
|---|---|---|
| Cwork | **v0.6.97** (armadilha da mosca-das-frutas e a leitura) | 10/12 |
| Monitoramento | **v0.7.42** (etiquetas do mapa, estádio na planilha e no GeoJSON, erro do zoom consertado, busca e favoritas no Ponto) | 14/12 |
| Vértice | **v0.6.200** (etapa 0.8.10, PC igual ao Excel, parte 3) | 14/12 |

O que saiu depois da v0.6.93:

- **Cwork v0.6.94 e v0.6.95** (08/12): Monitoramento v0.7.25 a v0.7.31, com o modelo da versão 3 (ITENS 876 a 881) aplicado. Também chegaram a evolução da praga, as aplicações, a chuva e as camadas do mapa.
- **Cwork v0.6.96** (10/12): Relatórios › Monitoramento, com o resumo do dia (ITENS 957 a 959).
- **Cwork v0.6.97** (10/12): a armadilha e a leitura das moscas (ITENS 960 a 962).
- **Monitoramento v0.7.32 a v0.7.42** (09 a 14/12): a roleta deitada, a planilha e a impressão, a armadilha e a rede de segurança com o código-fonte. Também o estádio por visita, as etiquetas do mapa e a busca e as favoritas no Ponto (até o ITEM 1005).

**Atenção:**

- Os 3 arquivos ATUAL no GitHub pararam em 08/12. Ainda dizem "no ar v0.6.93" e "próximo ITEM livre 896". As notas certas da semana devem estar no pacote da outra conta.
- O GitHub teve uma "atualização forçada" na main. A v0.6.93 (fe5b198) continua na história, então nada se perdeu.
- Próximo ITEM livre: **1006** (o último usado foi o 1005).

## 2. Para você fazer (só você consegue)

1. **Colar as regras no Firebase:**
   - O que colar: `REGRAS-FIRESTORE-EFCwork-v0.6.97-PROPOSTA.txt`, que substitui a v0.6.95.
   - Por que é o mais urgente: sem ela, a nuvem não recebe as aplicações, a chuva e as leituras das armadilhas.
   - Se você já colou, risque este item.
2. **Conferir no celular de verdade:**
   - A armadilha: ponto fixo › Armadilha › Leitura.
   - O resumo do dia em Relatórios › Monitoramento, com o Compartilhar.
   - A janelinha do ícone de informação dentro da tela.
   - As partes na aba em Análise de problemas e em Bugs.
3. **As 4 provas de uso real que nunca foram feitas:**
   - O Firebase de verdade, inclusive o limite de lote.
   - Um Android de verdade: o dedo, o GPS, a vibração e instalar na tela inicial.
   - Duas pessoas ao mesmo tempo.
   - A impressão pelo Vértice.
4. **Tirar do ar o site velho /Monitoramento/:** ele ainda abre a v0.6.21. Fica no repositório EliasGrigori/Monitoramento, em Settings › Pages, e dá para fazer pelo celular. Eu guio passo a passo.
5. **No celular onde estão RU01, RU02 e RU03:**
   - Em Sincronização › "Desenhos só neste celular", mandar os desenhos de verdade.
   - Acertar o PIVO 05 e dividir o PIVÔ 02C.
6. **ITEM 185:** mandar o print do ícone do Vértice que você quer no menu.

## 3. Cwork (esta conversa ou a outra conta)

### Já aprovado, esperando fazer
- **Impressos com documento renovado:** o pedido V184-SUG foi aprovado por você em 12/12. Quando o Vértice renova um PDF externo, o Cwork mostra os dois. A proposta é esconder o antigo ou marcar "Substituído" (campo `substituido`).
- **Monitoramento dentro da Cwork** (combinado na v0.6.96): vêm para a Cwork a planilha e a impressão do resumo do dia, os limites do MAD por cultura e o relatório da mosca.
- **ITEM 953:** o MAD da armadilha entra na situação do talhão.
- **Ideia 893, tarefas:** uma aba de Atividades na Cwork por grupo, como o monitoramento de pragas e a coleta de solo.

### Para decidir com você (questionário)
- **Varredura versão 2:** já foram Almoxarifado, Documentos e Qualidade. A próxima é **Inspeções**; depois vêm Início, Rateios, Pessoas/Administração e Relatórios.
- **Assinatura e letra:** em espera desde 09/12. Falta você dizer o que entra.
- **Revisor novo:** já pode, porque passou de 10/12.
  - Versões a revisar: Cwork v0.6.85 a v0.6.97, Monitoramento v0.7.23 a v0.7.42 e a v0.6.50, que ficou sem revisor.
  - Também os limites anotados nas versões 0.6.75 e 0.7.2 a 0.7.10.
- **Limpeza dos dados de teste.**
- **Ideia 655:** telas que não enchem a tela inteira podem virar janela lateral.

### Defeitos abertos
- **ITEM 801:** o contador "3 coletas" da Água.
- Arrastar coluna não funciona no título preso.
- O teste t_v0686v passa do tempo. Depende do Vértice.
- `confere-ponte.js` não roda mais: refazer ou aposentar.
- Segurança: o Vértice, o Sabiá e o EFClaudian estão no mesmo endereço e sem regra de proteção (CSP).
- No celular, o voltar com várias abas do Vértice abertas ainda não foi testado.

### Para depois (sem pressa)
- O estudo de rapidez.
- A matriz: conferir as 169 linhas "Janela …".
- O espaço da nuvem do Vértice: as versões antigas ficam para sempre, então um dia vai precisar de limpeza.
- Um roteiro único do Grok com as 4 provas de uso real, só quando você pedir.

## 4. Monitoramento

- **A mosca-das-frutas:** ficaram para depois os limites do MAD por cultura, o relatório na Cwork e o MAD na situação do talhão (ITEM 953).
- **A planilha do Monitoramento ligada ao Vértice:** fica para a conversa do Vértice.
- **A trava da rapidez:** anotado na v0.7.41 que, com 2 rodadas, ela pode dar alarme falso. A proposta é fazer 3 rodadas quando a primeira barrar.
- **Ainda não provado:** visitas de verdade vindas da nuvem e o Compartilhar num celular de verdade.

## 5. Vértice (a outra conversa)

- No ar a v0.6.200, com a etapa 0.8.10 (PC igual ao Excel, parte 3) aprovada inteira em 14/12. A próxima etapa sai do plano da memória do Vértice.
- **Diferenças do Excel aceitas por enquanto (L-127):**
  - O Colar Especial só cola o que foi copiado no próprio Vértice.
  - Inserir/Excluir células não anda com os objetos.
  - O Avaliar Fórmula calcula a função SE inteira num passo só.
  - O controle do zoom é reto.
  - O Layout da Página na tela é só para ver.
- **Para a v0.9.0:** os lançamentos ainda não sobem para a nuvem.
- **Notas do Cwork ainda abertas para o Vértice:**
  - Todos os documentos só no Vértice.
  - ITEM 195: pedir para editar e salvar.
  - A alça dourada em cima dos números das linhas.
  - As pastas (ler e salvar).
  - As ligações futuras: formulário, procedimento e Kanban.
- **Esperam o Vértice (não mexer até você liberar):**
  - Os rótulos por laboratório.
  - Os papéis do kit (Envio › Laboratórios).
  - A etiqueta de verdade ligada por laboratório.
  - A cadeia da água.
- **Cadeias em Word (BIOAGRI, H2O):** em espera. Você vai refazer em planilha no Vértice.

## 6. Conferências antigas (confirmar se ainda valem)

Ficaram na lista desde o fim de novembro e o começo de dezembro. Muitas já devem ter sido vistas no uso:

- Os roteiros "no ar" das versões v0.6.36 a v0.6.56: o aviso de versão nova, as abas antigas, o SDK do Firebase, o rodízio dos bebedouros, as remessas de água e a tarefa "Para conferir".
- As respostas da página da v0.6.24: os ITENS 493, 494 e 496 seguem como propostas.
- As 3 dúvidas da partição do pivô (ITEM 479).

Sugestão: passar essa lista por um questionário e riscar o que já está bom.

## 7. Próximo passo

1. Na conta que vai continuar, me mande o pacote mais novo que saiu de lá (os 3 ATUAL de 14/12). Aí eu completo este mapa com as notas que não chegaram ao GitHub.
2. Depois, escolher por questionário a primeira tarefa. Sugestões:
   - Os Impressos com documento renovado (já aprovado).
   - A varredura de Inspeções.
   - O revisor novo.

**Modelo e esforço sugeridos para a próxima tarefa: Opus 5.5 · alto** (para a conferência por questionário, Sonnet 5.5 · médio basta).
