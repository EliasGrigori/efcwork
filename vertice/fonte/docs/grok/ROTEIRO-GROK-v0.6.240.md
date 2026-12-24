# Roteiro do Grok · Vértice Docs v0.6.240 (Proteção da planilha)

Use só dados inventados. Ramo `lote08340`, não publicada (as quatro, v0.6.238 a v0.6.241, vão juntas). No ar: v0.6.237. Arquivo de apoio: `Teste-excel-v0.6.241.xlsx` (senha de tudo: **teste**).

## O que foi feito
Revisão › Proteger: **Proteger Pasta de Trabalho** (as abas) e **Permitir Edição de Intervalos** (áreas livres ou com senha na aba protegida). Senha opcional, embaralhada como o Excel (SHA-512), nunca guardada.

## Como conferir
- 240.1 Arquivo de apoio: tente criar, renomear, mover, ocultar e excluir aba: não deixa e explica. Desproteja com a senha teste.
- 240.2 Aba Protegida: B2 deixa escrever; B6 pede a senha e, com a certa, o que foi digitado entra; B10 não deixa.
- 240.3 Feche e abra: B6 volta a pedir.
- 240.4 Proteja no Vértice, salve e abra no **Excel de verdade**: a mesma senha abre. E o contrário: proteja no Excel e abra aqui.
- 240.5 Ctrl+Z logo depois de proteger não tira a proteção.

## Limites conhecidos
Proteger Planilha continua sem senha própria (a que veio do Excel vale): está como sugestão V240-S1. Intervalo liberado no Excel só para pessoas do Windows: aqui não dá para conferir a pessoa, fica travado e volta igual. Do .xls e do .ods a proteção não vem.

## Outros erros para procurar
- Colar uma faixa que pega área livre e área travada; preencher para baixo entrando num intervalo com senha; duplicar aba com intervalos; senha com acento e espaço; dois intervalos com senhas diferentes na mesma colagem.

## Revisão total (R39)
Além do que mudou, passe pelo resto do sistema procurando o que pode ter quebrado.

## Precisamos de você
Mande o resultado item por item (OK, PARCIAL ou FALHA, com print e os passos). O que não der para testar, diga por quê.
