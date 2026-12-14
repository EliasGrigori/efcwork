# Monitoramento · v0.7.42

Monitoramento de pragas no campo pelo celular, com GPS. App de arquivo único (PWA), com Leaflet 1.9.4 (licença BSD-2, em `LICENSE-leaflet.txt`) e polygon-clipping 0.15.7 (licença MIT, em `LICENSE-polygon-clipping.txt`) embutidos.

- Abre no modo de demonstração, com dados inventados (Fazenda Demonstração).
- Imagens de satélite: Esri World Imagery (atribuição no mapa).
- Código-fonte: `fonte/` (desde a v0.7.35). As peças ficam em `fonte/src/` e `fonte/vendor/`, a ordem em `fonte/ordem.txt`. `python3 -I fonte/tools/montar.py ..` monta o `index.html` e o `sw.js` desta pasta. Testes: `node fonte/testes/rodar.mjs`. Auditorias com a trava contra a linha de base: `sh fonte/tools/auditoria/auditar.sh`. O kit do método (`fonte/scripts/sabia/`) não vem junto: está no repositório EFC-Claude-Base, que é privado (veja `fonte/scripts/LEIA-ME.txt`).
- Novidades da v0.7.42: "Buscar praga" e a estrela das favoritas no Ponto (a favorita é de cada pessoa, guardada no celular).
- Novidades da v0.7.41: sair no meio de um zoom da rodinha do mouse não dá mais erro do mapa.
- Novidades da v0.7.40: o estádio da área na planilha de Atividades (e em Colunas na Semana) e no KML e GeoJSON do contorno do talhão.
- Novidades da v0.7.39: as etiquetas das áreas no mapa não são mais "botão" para o teclado e o leitor de tela.
- Novidades da v0.7.38: "Plantas olhadas" no Resumo; o prazo no ícone de informação da Semana; "Na borda do" na faixa da visita; "Onde a cor muda" na ficha da praga; letra maior no Ponto.
- Novidades da v0.7.37: o nome do dono saiu do código; a montagem para se achar uma palavra da lista do dono.
- Novidades da v0.7.36: o estádio é da área, um por visita (pedido no primeiro ponto, com Trocar).
- Novidades da v0.7.35 (rede de segurança): nada muda na tela. O código-fonte foi separado do arquivo montado e agora fica junto (`fonte/`), com testes próprios, a ida e volta da cópia de segurança e a trava das auditorias.
- Da v0.7.3 à v0.7.34 (feitas na outra conta): nuvem do Cwork, pontos de coleta, Atividades, pintar o mapa por, roleta da cor, evolução no Resumo, aplicações, chuva e armadilhas da mosca (ver `projeto/docs/MAPEAMENTO-MONITORAMENTO.md`).
- Novidades da v0.7.2 (gravar na nuvem): dentro do Cwork, visitas, anotações e pontos fixos vão para a nuvem do Cwork e quem tem o Monitoramento vê o de todos; pragas, configuração, pivôs e estruturas só o Líder ou o Administrador mudam; o que estava só no celular sobe uma vez.
- Novidades da v0.7.1: a abertura da família (ícone novo com o pino, tela do Android azul-noite e a fusão dos símbolos ao abrir).
- Novidades da v0.7.0 (a Ligação): dentro do Cwork, entra com o login do Cwork e mostra os talhões do cadastro (só leitura); o desenho do talhão e as visitas ficam no celular, num banco de cada pessoa; aberto sozinho, continua a demonstração.
- Novidades da v0.6.31: só textos e ajustes do PC: "Avisar a equipe" diz que só vale com a nuvem; frases mais claras (Semana, cor do mapa, hectares informados e medidos no mapa); o Salvar da Nova praga diz o que falta; no PC, "Atividades" na barra lateral e a Semana com no máximo 720 px.
- Novidades da v0.6.30: pragas do dia por cultura (o Ponto abre só elas, com "Mais pragas"); "ponto" em todos os números; dias por extenso e a situação escrita na Semana; triângulo no talhão em Dano; letras e cinza mais fortes para o sol; fechar o Ponto com números pergunta antes.
- Novidades da v0.6.29: no Monitorar, o talhão onde você está aparece no alto; o primeiro ponto pede o estádio; vibração no campo (chave em Mais); a conferência da visita foi para Mais › Sobre; a anotação começa onde você está.
- Novidades da v0.6.28: consertos pequenos (lista única "Esperando" na Sincronização; a faixa Dentro/Fora segue a mesma regra que deixa marcar; aviso de buracos na importação; o aviso de ponto salvo não cobre a distância; "name" no GeoJSON).
- Novidades da v0.6.27: o desenho em andamento (talhão e pivô) fica guardado no celular e o app pergunta "Continuar o desenho?" ao abrir; as listas e o mapa mostram os hectares digitados.
- Novidades da v0.6.26: dividir uma parte de um pivô que já existe em 2 ou 3 (código, cultura ou Em pousio, hectares); a parte antiga fica desativada com o motivo e as visitas dela continuam guardadas.
- Novidades da v0.6.25: o cadastro do pivô em 2 etapas (pôr no lugar e Fixar; depois o mapa mexe sem levar o pivô); cada parte com o código digitado, a sua cultura ou "Em pousio" e os hectares digitados; até 12 partes; o "contrato" e o "Ajustar as divisas" saíram.
- Novidades da v0.6.24: dados seguros. Sem login, a tela diz "Salvo só neste celular"; a cópia de segurança leva tudo o que está no celular e, ao abrir, mostra o que falta e o que está diferente; aviso quando o navegador não garante guardar de vez; nome do banco do aparelho fixo e mensagens certas para cópias de outro banco ou de formato antigo.
- Novidades da v0.6.23: aberto pelo EFCwork (efcwork/monitoramento), segue o tema Claro ou Escuro do Cwork e troca junto.
- Novidades da v0.6.22: tocar de novo numa área já aberta não faz o mapa tremer.
- Novidades da v0.6.21: girar o mapa também na área, no pivô, na visita, em Talhões, no editor do pivô, nos pontos fixos, na Fazenda e nas ruas.
- Novidades da v0.6.20: consertos (avisos do pivô e do lado em curva, ícone da aba, Nova rua no Sem cultivo) e nenhum nome de pessoa real no código.
- Novidades da v0.6.19: girar o mapa no editor do desenho e no mapa geral (dois dedos; no PC, Shift + arrastar e botões de 15°; botão do norte), com motor próprio escrito do zero sobre o Leaflet.
- Novidades da v0.6.18: editar as áreas depois de cadastradas (canto no meio de cada lado, apagar um canto, mover e girar a área, aviso de lados cruzados), editar o pivô inteiro (centro, raio e divisas) e o histórico do desenho (as visitas antigas aparecem com o desenho do dia delas).
- Traz também a v0.6.15 (Nada encontrado, Não olhei, distância e mínimo de pontos) e a v0.6.14 (histórico dos parâmetros das pragas).
