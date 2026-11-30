VERSÃO 0.6.63 · EFCwork · ASSUNTO ÚNICO: o restaurador lê o backup de verdade do EFClaudian

PEDIDO: o Elias mandou um backup real do EFClaudian (30/11, 27,7 MB, com fotos). O restaurador da v0.6.62 recusava o arquivo: o EFClaudian guarda os registros em "colecoes" e o restaurador só procurava "cols" (nome do EFCwork).

RESULTADO ESPERADO: o arquivo real do EFClaudian abre na prévia e dá para restaurar o que falta.

CRITÉRIOS (teste antes do código: t_v0663, 11 verificações, 4 falhavam na v0.6.62)
- F1 Backup no formato do EFClaudian ("colecoes", sem assinatura) é aceito e a prévia lista as áreas e de onde veio.
- F2 Restaurar grava só o que faltava (1 registro novo de teste entrou).
- F3 O aviso "semAcesso" do backup aparece na prévia ("não conseguiu guardar: appdata").
- F4 Sem "cols" nem "colecoes": recusa e diz o nome da parte que falta.
- F5 Backup do EFCwork continua só com "cols" assinado.
- F6 "colecoes" com assinatura ou em formato errado: recusado.
Não muda: regras do Firebase, senhas, lista de áreas restauráveis (sv2_audit, sv2_login e sv2_recup seguem ignoradas).
MEDIDO com o arquivo real, só prévia, modo demonstração: 1,5 s, 40 áreas restauráveis, 3 ignoradas, 0 erros. NÃO PROVADO: restaurar o arquivo inteiro na nuvem (as regras [R9]/[R9b] só se provam no Simulador pelo Elias).
