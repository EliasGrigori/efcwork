# Auditoria de rapidez (Método Sabiá 2.1 · kit 2.1.0)

Mediana de 5 medidas por ação. Metas: ação comum até 100 ms, ação pesada até 1000 ms; com o processador mais lento, até 3 vezes isso.

| Ação | Processador | Tempo | Meta | Resultado |
|---|---|---|---|---|
| Mapa > Semana > Mapa | normal | 224 ms | 200 ms | FORA |
| Mapa > Mais > Mapa | normal | 174 ms | 200 ms | dentro |
| Mapa > Notas > Mapa | normal | 164 ms | 200 ms | dentro |
| Mais > Talhoes > Mais | normal | 308 ms | 200 ms | FORA |
| Mais > Pragas > Mais | normal | 311 ms | 200 ms | FORA |
| Semana > area TD03 > Semana | normal | 374 ms | 2000 ms | dentro |
| Mapa > Semana > Mapa | 4× mais lento | 443 ms | 600 ms | dentro |
| Mapa > Mais > Mapa | 4× mais lento | 293 ms | 600 ms | dentro |
| Mapa > Notas > Mapa | 4× mais lento | 335 ms | 600 ms | dentro |
| Mais > Talhoes > Mais | 4× mais lento | 419 ms | 600 ms | dentro |
| Mais > Pragas > Mais | 4× mais lento | 417 ms | 600 ms | dentro |
| Semana > area TD03 > Semana | 4× mais lento | 746 ms | 6000 ms | dentro |
