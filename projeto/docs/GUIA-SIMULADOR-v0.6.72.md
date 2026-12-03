# Guia do Simulador de Regras · v0.6.72 (mon_fotos)

Antes: cole `REGRAS-FIRESTORE-EFCwork-v0.6.72-PROPOSTA.txt` no Firebase (Firestore › Regras) e publique. Ele já leva tudo da v0.6.70.
Faça primeiro os 7 testes do `GUIA-SIMULADOR-v0.6.70.md`. Depois estes 5, no Simulador (Firestore › Regras › Simulador), com o uid de um usuário de TESTE que tem a atribuição "Monitoramento":

1. **create** em `mon_fotos/teste-f0`, com os dados `{ "porUid": "<o uid dele>", "img": "data:image/jpeg;base64,AAAA", "de": "visita", "donoId": "teste" }`: **permitido**.
2. O mesmo, mas com `"porUid": "outra-pessoa"`: **negado**.
3. **delete** em `mon_fotos/teste-f0`: **negado**.
4. **get** em `mon_fotos/teste-f0` com o uid de um usuário SEM a atribuição "Monitoramento" (e que não é Líder): **negado**.

5. **update** em `mon_fotos/teste-f0` (o documento do teste 1 já existe), com os mesmos dados do teste 1 e o mesmo uid (é o reenvio da mesma foto): **permitido**.

Responda OK/FALHOU em cada um.
