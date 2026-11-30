VERSÃO 0.6.65 · EFCwork · ASSUNTO ÚNICO: entrar na demonstração (modo de teste) sem digitar ?demo=1

PEDIDO (decisão de 26/11 10:12, escolhida em 30/11 pelo questionário, opção A): um botão na tela de entrar que abre a demonstração que já existe. Nada vai para o Firebase, tudo fica só no aparelho.

CRITÉRIOS (teste antes do código: t_v0665)
- H1 A tela de entrar (fora da demonstração) tem o botão "Testar sem entrar (demonstração)", com a mesma largura e altura do "Entrar" e toque de 44 px no celular.
- H2 Tocar nele abre o app em demonstração (faixa "Demonstração"), sem nenhuma chamada ao Firebase depois do toque (nenhum pedido a firestore/identitytoolkit).
- H3 Dentro da demonstração, a faixa "Demonstração" vira botão "Demonstração · sair"; confirmando, o app volta ao real (sem ?demo=1, sem a marca guardada).
- H4 Já em demonstração, a tela de entrar não mostra o botão de entrar na demonstração (mostra o de sair).
- H5 Sair da demonstração não apaga os dados de exemplo; entrar de novo os mostra.
- H6 (pedido do Elias, 30/11 11:52, no ITEM 421) Tocar no botão pergunta antes a senha padrão da demonstração; senha errada ou vazia avisa e não entra; Esc e Cancelar fecham e ficam no real. A conferência é feita no aparelho (guarda só a impressão digital SHA-256), sem Firebase.
Segurança: o botão só liga o modo demonstração (dados no aparelho); não dá permissão nova no Firebase.
Não muda: regras do Firebase, o jeito de criar a conta de teste (o primeiro acesso da demonstração continua pedindo para criar o Principal de teste).
