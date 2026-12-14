# v0.7.42 · busca e favoritas no Ponto (13/12/2026)

Assunto único: achar a praga mais rápido no Ponto (escolha do dono, 13/12; G08 da Cropwise). Feito com escolhas padrão, enquanto o dono dormia. Cada escolha é um item da página.

## O que muda
- **"Buscar praga"** no alto da lista "Nesta planta", quando a área tem 5 pragas ou mais.
  - Procura em todas as pragas da área, também nas de "Mais pragas", e ignora acentos ("acaro" acha "Ácaro-rajado").
  - O que é contado com a busca vale no ponto. Limpar o campo volta à lista de sempre.
  - Cada ponto começa sem busca.
  - O campo não perde o foco enquanto se digita: só a lista é redesenhada, com o movimento de 150 ms do app.
- **Estrela (favorita)** ao lado do nome de cada praga, com 44 px de toque.
  - A favorita sobe para o alto da lista aberta, mesmo se estava em "Mais pragas".
  - É de cada pessoa e fica guardada no celular dela (dentro do Cwork, separada por pessoa, como o resto do que o app guarda no aparelho).
  - As "Pragas do dia" continuam valendo para a fazenda toda.
- Ícone novo da estrela, desenhado em SVG como os outros. O "×" azul que o navegador põe no campo de busca foi tirado.

## Provas
- Teste novo `a_favoritas.mjs` (2 testes), escrito antes: falha na v0.7.41 e passa na v0.7.42.
- Medida do Ponto: 4 tamanhos de letra (os mesmos de antes), nenhum botão abaixo de 44 px, nenhum contraste fraco, nos dois temas.

## O que não foi feito
- As favoritas não vão para a nuvem: ficam só no celular. Se trocar de celular, marca de novo.
- A busca não procura pelo nome do indicador (ex.: "folhas"), só pelo nome da praga.
