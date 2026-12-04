# Monitoramento v0.7.10 + Cwork v0.6.74 · limpeza dos dados de teste (03/12/2026; trilho completo, revisor novo)

## Decisões (questionários de 03/12 20:3x e 21:0x, todas as recomendadas)
1. Limpa a nuvem e o celular. Tela em Mais › Sincronização › Dados de teste, só para o Administrador (perfil principal ou
   principal_temp); para os outros ela some.
2. Uma lista para conferir: já vem marcado o que tem a marca de conta de teste (`testeConta`, que o Cwork põe em toda gravação de uma
   conta marcada como teste em Pessoas). Nada se apaga sem o Elias ver; o apagado vai para a Auditoria do Cwork.
3. Achado ao mapear: as regras do Firebase não deixavam ninguém apagar `mon_visitas`, `mon_notas`, `mon_fotos`, `mon_fixos`,
   `mon_pragas`, `mon_config`, `mon_pivos` e `mon_historico`. Escolha: regra nova [R12] só para o que é de teste: o Administrador
   apaga o registro que tem `testeConta == true`. O resto continua protegido.
4. Os registros sem a marca aparecem numa lista à parte, recolhida, sem caixinha (não se apagam pelo app).
5. Talhão é do Cwork: a lista mostra os talhões ativos dos pivôs marcados e leva ao Cwork (Coletas › Cadastros › Talhões) para
   desativar lá. O Monitoramento não apaga talhão.
6. No celular: os desenhos que ficaram só neste celular (marcados um a um) e a demonstração (o banco do modo sem login,
   `monitoramento-demo-v6`), que não se esvazia se tiver RU01, RU02 ou RU03. RU01 a RU03 e os pivôs encostados neles nunca vêm marcados.

## Como funciona
- Cwork v0.6.74 (`src/monitora.js`): porta versão 5, recurso `limpeza`; `nuvem.apagaTeste(nome, ids, uid)` só para o Administrador
  (`isPrincipal`), confere `uid`, lê cada registro de novo e só apaga o que tem `testeConta === true`, em lotes de 10
  (`Data.apagarLote`), uma linha na Auditoria (`monitoramento_limpeza`). Devolve `{ apagados, semMarca, falhou }`. `usuario()` ganha
  `adm`. `irPara('cadastros', { lista: true })` abre só a lista dos talhões (sem o Novo talhão).
- Regras v0.6.74 (`REGRAS-FIRESTORE-EFCwork-v0.6.74-PROPOSTA.txt`, substitui a v0.6.72): função `monTesteAdm()` e `allow delete`
  nas 8 coleções; `mon_estruturas` continua apagável pelo Líder como antes, e também pelo Administrador com a marca.
- Monitoramento v0.7.10: `src/limpeza.js` (prefixo lp): `lpPode` (Cwork com a porta nova e `adm`), `lpLe` (lê pela porta as 8
  coleções e a demonstração), a tela `limpa`, `lpApaga`/`lpApagaOk` (pergunta antes; manda por coleção; as fotos das visitas e
  anotações vão junto pelos `fotoIds`), `lpDemo`/`lpDemoOk` (apaga o banco da demonstração e a caixa dele), `lpCwork`.
  `dados.js`: `talhoes.esquece(id)` tira deste celular o desenho que ficou só aqui (nunca o que espera subir).
  `app.js`: `adm` vindo da porta; ações lp. `telas3.js`: a linha em Sincronização.

## Provas
- `tools/testes/t_v0710.js` (Monitoramento, dado inventado): 34 verificações; na v0.7.8, 7 falhas (os blocos param).
- Suíte do Monitoramento: 61 arquivos, só a `t_v0616` (antiga). t_v072 a t_v076 ajustados: aceitavam só versões de um dígito (0.7.9); a v0.7.10 tem dois.
- Cwork com o Monitoramento novo: `t_v0666` 27, `t_v0671` 24, `t_v0673` 20, `t_v0674` 12 ok.
- `projeto/tools/testes/t_v0674.js` (Cwork, demonstração): 12 verificações; na v0.6.73, falha.

## Revisor novo (Sonnet, sem a conversa): 0 bloqueante, 5 importantes, 6 detalhes
- 1 (fotos apagadas mesmo com a visita recusada): corrigido; as fotos saem só das visitas e anotações apagadas; foto que fica entra no aviso. Teste.
- 2 (dois toques em Apagar tiravam da tela): corrigido. Teste.
- 3 (o motivo da recusa não chegava): corrigido; a porta devolve `erro` (ex.: permission-denied) e o aviso diz "falta colar as regras". Teste.
- 4 (sem resposta da nuvem, o botão ficava em "Apagando"): corrigido com prazo de 20 s. Teste.
- 5 (a pergunta prometia o backup do Cwork, que não cobre mon_*): corrigido; diz "não voltam".
- 6 (lote de 10 tudo ou nada): corrigido; numa recusa, tenta um por um.
- 7 (mais de 500 de uma vez): o Monitoramento manda em pedaços de 200; o que passa de 500 volta como não foi.
- 8 (demonstração presa em outra aba; marca errada): corrigido; aviso "feche a outra aba"; a marca certa ("monitoramento-como-novo"). Anotado: os bancos de fotos da demonstração não são apagados.
- 9 (proteção do RU01 a RU03 dependia dos talhões já terem chegado; visitas no RU): corrigido; espera os talhões; visitas e anotações no RU01 a RU03 vêm desmarcadas. Teste.
- 10 (ler de novo marcava o que foi desmarcado): corrigido. Teste.
- 11 (detalhes): o aviso quando o Cwork não abre os Cadastros; o comentário do topo das regras. Anotados: mon_estruturas continua apagável pelo Líder (já era assim); o botão conta registros e desenhos juntos.

## NÃO provado
- A regra [R12] no Firebase de verdade (GUIA-SIMULADOR-v0.6.74).
- Celular real; a demonstração esvaziada num celular que usou o endereço antigo /Monitoramento/.
- Fotos soltas (que subiram antes de a visita ser descartada): a porta não lista fotos, então elas não aparecem na limpeza.
