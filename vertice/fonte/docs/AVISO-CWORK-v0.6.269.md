# Aviso para a conversa do Cwork · Vértice v0.6.266 a v0.6.269 (26/12/2026)

- **Nada do Cwork mudou.** Só `vertice/`. **Já publicadas** na `main`. Antes de o Cwork publicar, puxe a `main`.
- **No ar: Vértice v0.6.269 e Cwork v0.6.103.** O contrato (`contrato/`) e as regras do Firebase não mudaram.
- **Importante:** a coleção `vtd_arquivos` agora tem itens que são do Vértice e **não podem ser apagados nem mostrados**:
  - `reg-...` e `rgp-...`: registros lançados nas pastas;
  - `seq-SIGLA-ANO`: o contador dos números (apagar faz o número recomeçar);
  - `cfg-...`: as pastas próprias e os avisos já vistos.
- Todos têm `status: 'lixeira'` de propósito, para não aparecerem em Impressos nem no kit. **Uma limpeza de lixeira que alguém crie no Cwork precisa pular esses quatro começos de nome.**
- A lista de `vtd_arquivos` lê até 2.000 itens, e os registros contam nesse total.
