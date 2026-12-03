# Monitoramento v0.7.6 + Cwork v0.6.72 · fotos em registro próprio (03/12/2026)

## O que é cada coisa
- **Monitoramento**: app (PWA) que roda num quadro (iframe) do Cwork e fala com ele por uma **porta** (`window.parent.CworkPonteMonitoramento`). Pela porta (`nuvem`) lê e grava as coleções `mon_*` do Firebase (Firestore). Fora do Cwork, ou na demonstração, guarda tudo só no celular.
- **Visita**: registro de um monitoramento numa área; tem **pontos** (plantas avaliadas), e cada ponto pode ter fotos. **Anotação** (`notas`): recado com fotos.
- **Caixa** (`SAIDA`): fila do celular com o que ainda não chegou à nuvem; reenvia sozinha, com o mesmo número.
- Limite do Firestore: 1 MB por documento. Uma visita com muitas fotos dentro passava disso e ficava presa ("Fotos demais").

## Decisões do dono (questionário 02/12 03:2x, todas as recomendadas)
- Visitas e anotações: cada foto vira um registro próprio (`mon_fotos`); a visita e a anotação levam só os números das fotos (`fotoIds`) e quantas são (`nf`).
- A foto só vem da nuvem quando alguém toca o ponto (abrir o app não baixa foto nenhuma).
- O celular guarda as últimas 300 fotos vistas (abrem sem internet); as mais antigas saem sozinhas.
- A foto da praga continua dentro do cadastro da praga.

## Como ficou
### Monitoramento (`src/fotonv.js` novo, `dados.js`, `saida.js`, `nuvem.js`, `telas1.js`, `telas2.js`, `telas3.js`, `telas4.js`, `copia.js`, `app.js`)
- `Fv.separa(id, col, doc)`: tira as fotos (texto `data:image/...`) da visita/anotação e cria um registro por foto com id fixo `<visita>-p<ponto>-f<n>` (ou `<nota>-f<n>`): `{ de, donoId, n, img, areaId, dia, ponto }`. Mandar de novo sobrescreve, não duplica.
- `Fv.guardar`: na nuvem, põe na caixa primeiro as fotos e depois a visita (sem fotos). Fora da nuvem, a caixa de sempre (fotos dentro).
- `Fv.migraCaixa`: ao abrir, a visita/anotação que ficou presa na caixa com fotos dentro (versão anterior) é separada e reenviada.
- `Fv.foto(id)`: memória › caixa do celular (ainda não subiu) › fotos guardadas no celular (IndexedDB `monitoramento-fotos-vistas`) › nuvem (`get`). Guarda as últimas `Fv.MAX = 300` (lista `ordem`).
- Tela do ponto (`abrirPonto`): com `fotoIds`, mostra "Abrindo a foto" e troca pela foto quando ela chega, ou pelo motivo ("Sem internet: a foto abre quando houver sinal", "A nuvem recusou...", "A foto ainda não chegou à nuvem").
- Sincronização: as fotos esperando aparecem numa linha só por visita ("3 fotos · de: Visita X").
- Cópia de segurança: leva a visita e as fotos; conta as fotos à parte.
- `dados.js`: a coleção `fotos` só existe na nuvem: não se escuta (`watch` recusa) nem se lê toda (`all` recusa); só `get`/`set`.
### Cwork v0.6.72 (`src/monitora.js`, `src/base.js`, `docs/REGRAS-FIRESTORE-EFCwork-v0.6.72-PROPOSTA.txt`, `docs/GUIA-SIMULADOR-v0.6.72.md`)
- A porta aceita a coleção `fotos` (= `mon_fotos`), gravada por quem tem o Monitoramento (não só o Líder), com `porUid` de quem entrou. `watch('fotos')` responde "fora-da-lista"; `all('fotos')` recusa.
- Regra nova [R11]: `mon_fotos` lê quem tem o Monitoramento; cria o seu (porUid = ele mesmo); muda o seu (ou o Líder muda qualquer); `img` texto com menos de 900 mil caracteres; não se apaga.

## Provas
- Monitoramento `t_v076`: 38 conferências; na v0.7.5, 27 falhas. Suíte: 57 arquivos, só `t_v0616` (já falhava).
- Cwork `t_v0672`: 14 conferências (porta e regra; ponta a ponta com o Monitoramento de verdade no quadro: visita leve em `mon_visitas`, foto em `mon_fotos`, a foto volta pela porta); na v0.6.71, 8 falhas.

## Limites conhecidos
- Regras não provadas no Firebase de verdade (o Elias cola pelo PC).
- Uma foto grande demais para o limite da regra (900 mil caracteres): o app já reduz as fotos ao tirar (`Fotos.reduzir`), não provado com foto real.
- Fotos de visitas antigas (com as fotos dentro) continuam dentro; não são migradas na nuvem.

## Revisor novo (agente sem a conversa, 03/12): 0 bloqueante, 4 importantes, 7 detalhes
- A (a visita chegava antes das fotos): CORRIGIDO. `SAIDA.guardar(..., fotos)` só manda a visita depois do envio das fotos e só se nenhuma ficou na caixa (`esperando-fotos`, sem marcar erro). `reenviar` manda primeiro as fotos. "Tentar de novo" na visita espera as fotos; o da foto puxa o resto.
- B (a Sincronização escondia o erro das fotos): CORRIGIDO. A linha "N fotos" mostra o motivo e o "Tentar de novo"; sem a visita na caixa, diz "de uma visita já enviada".
- C (tudo virava "Sem internet"): CORRIGIDO. Cada motivo tem o seu texto (sem-nuvem, sem-acesso, unavailable/demorou, permission-denied, nao-chegou, outros com o código).
- D (o reenvio é update na regra): CONTESTADO, com prova na regra. `marcaIntacta()` só confere `restauradoPor/restauradoEm`; `testeMuda()` só confere a conta de teste; o dono (`monMeuAntes() && monMeuNovo()`) pode atualizar, e a porta sempre põe o `porUid` de quem entrou. É o mesmo desenho do `mon_visitas`, que já reenvia. Também entrou o teste 5 no GUIA-SIMULADOR-v0.6.72 (update da mesma foto: permitido).
- E (sem prazo): CORRIGIDO (15 s; depois mostra "Sem internet").
- F (numeração recomeçava em 0): CORRIGIDO. A foto nova continua depois das que já existiam.
- G (alguém pode ocupar a foto de outra pessoa): DISPENSADO e ANOTADO. Exige má-fé de quem tem o Monitoramento, e a visita ainda não existe na hora da foto (por causa de A), então a regra não pode conferir o dono.
- H (memória das vistas): CORRIGIDO EM PARTE. A memória da sessão também guarda só as últimas 300. ANOTADO: duas abas ao mesmo tempo podem perder entradas da lista.
- I (limites 900 mil × 1 MB): CORRIGIDO. Foto acima de 890 mil caracteres não entra; a visita continua aberta e o aviso pede para tirar de novo. Foto que subiu antes de a visita ser descartada fica solta (anotado).
- J (testes): CORRIGIDO. Entraram ordem fotos → visita, recusa, Tentar, textos, numeração e tamanho; `g0 === 1`. O ponta a ponta roda no modo demonstração (sem Firestore): anotado como NÃO provado.
- K: CORRIGIDO (o `app.js.orig` saiu, as versões e os comentários foram acertados).
- Achado ao tirar os prints: o ícone da câmera do quadro "Sem foto neste ponto" ocupava o quadro todo e escondia o texto (já vinha de antes). CORRIGIDO.
- Já existia antes: em `saida.js`, um envio em andamento com o mesmo número é reaproveitado e, ao terminar, pode tirar da caixa uma versão mais nova guardada no meio. ANOTADO.
