Criado em 26/12/2026 06:39

# Resultado Pasta 4 - Planilha como no Excel (Melhorias)

- **Versão testada:** Vértice Docs v0.6.265 (cópia local sem login em http://127.0.0.1:8795/vertice/, página recarregada antes de cada roteiro).
- **Escopo:** itens que já tinham sido OK em 23/12 na v0.6.228 foram herdados sem refazer (conforme LEIA-PRIMEIRO.md); todos os itens que eram PARCIAL, FALHA ou NÃO TESTADO em 23/12 foram retestados na v0.6.265.
- **Aparelho e programas usados:** computador Linux, Google Chrome headless via Playwright (PC 1280x800 e celular 390x844), LibreOffice headless, pdftoppm e inspeção direta do XML interno (.xlsx/.docx). Não há Microsoft Word nem Microsoft Excel reais instalados neste computador.
- **Prints:** salvos em `prints-melhorias/` com prefixo `m4-`.

## Itens
189.1 OK · OK em 23/12 na v0.6.228, não refeito · herdado de 23/12 · sem print
189.2 OK · OK em 23/12 na v0.6.228, não refeito · herdado de 23/12 · sem print
189.3 OK · OK em 23/12 na v0.6.228, não refeito · herdado de 23/12 · sem print
190.1 NÃO TESTADO · Exige criar no Microsoft Excel real uma forma de engrenagem com texto colorido, abrir no Vértice, editar, salvar e reabrir no Excel real; não há Excel instalado neste computador · Sem Microsoft Excel real · sem print
190.2 OK · OK em 23/12 na v0.6.228, não refeito · herdado de 23/12 · sem print
190.3 OK · OK em 23/12 na v0.6.228, não refeito · herdado de 23/12 · sem print
191.1 OK · OK em 23/12 na v0.6.228, não refeito · herdado de 23/12 · sem print
191.2 OK · Retestado na v0.6.265: imagem inserida, girada 90° e com moldura Média aparece corretamente na grade e também no PDF gerado pelo próprio botão Arquivo > Imprimir e PDF > Baixar PDF (conferido convertendo o PDF em imagem com pdftoppm) · Inserir imagem > dois cliques > girar 90° + moldura Média > Arquivo > Imprimir e PDF > Baixar PDF · prints-melhorias/m4-191-2-pdf.png
191.3 OK · OK em 23/12 na v0.6.228, não refeito · herdado de 23/12 · sem print
192.1 OK · OK em 23/12 na v0.6.228, não refeito · herdado de 23/12 · sem print
192.2 OK · OK em 23/12 na v0.6.228, não refeito · herdado de 23/12 · sem print
193.1 OK · OK em 23/12 na v0.6.228, não refeito · herdado de 23/12 · sem print
193.2 OK · Retestado na v0.6.265: ao selecionar D5:F8, dar o nome "FaixaTeste" pela Caixa de Nome, voltar para A1 e clicar na setinha "Nomes e tabelas", "FaixaTeste" aparece na lista e clicar nele salta direto para a faixa nomeada · Selecionar D5:F8 > nomear FaixaTeste > ir para A1 > clicar setinha Nomes e tabelas > escolher FaixaTeste · prints-melhorias/m4-193-2-nomes-dropdown.png
193.3 OK · OK em 23/12 na v0.6.228, não refeito · herdado de 23/12 · sem print
193.4 OK · OK em 23/12 na v0.6.228, não refeito · herdado de 23/12 · sem print
194.1 OK · OK em 23/12 na v0.6.228, não refeito · herdado de 23/12 · sem print
194.2 OK · Retestado na v0.6.265: ao copiar A1:C1 (10, 20, 30), ir para A4, usar Opções de Colagem > Colar Vínculo e depois trocar A1 para 99, a célula A4 atualizou ao vivo para 99 (XML salvo: <c r="A4"><f>A1</f><v>99</v></c>, B4=20, C4=30) · Preencher A1:C1 > Ctrl+C > A4 > Opções de Colagem > Colar Vínculo > alterar A1 para 99 > Salvar como Excel · prints-melhorias/m4-194-2-vinculo.png
194.3 OK · OK em 23/12 na v0.6.228, não refeito · herdado de 23/12 · sem print
V195-01 OK · OK em 23/12 na v0.6.228, não refeito · herdado de 23/12 · sem print
V195-02 OK · OK em 23/12 na v0.6.228, não refeito · herdado de 23/12 · sem print
V195-03 OK · OK em 23/12 na v0.6.228, não refeito · herdado de 23/12 · sem print
V196-01 OK · OK em 23/12 na v0.6.228, não refeito · herdado de 23/12 · sem print
V196-02 OK · OK em 23/12 na v0.6.228, não refeito · herdado de 23/12 · sem print
V196-03 OK · OK em 23/12 na v0.6.228, não refeito · herdado de 23/12 · sem print
V196-04 OK · OK em 23/12 na v0.6.228, não refeito · herdado de 23/12 · sem print
V196-05 OK · OK em 23/12 na v0.6.228, não refeito · herdado de 23/12 · sem print
V196-06 OK · OK em 23/12 na v0.6.228, não refeito · herdado de 23/12 · sem print
V197-01 OK · OK em 23/12 na v0.6.228, não refeito · herdado de 23/12 · sem print
V197-02 OK · OK em 23/12 na v0.6.228, não refeito · herdado de 23/12 · sem print
V197-03 OK · OK em 23/12 na v0.6.228, não refeito · herdado de 23/12 · sem print
V197-04 OK · OK em 23/12 na v0.6.228, não refeito · herdado de 23/12 · sem print
V197-05 OK · OK em 23/12 na v0.6.228, não refeito · herdado de 23/12 · sem print
V198-01 OK · OK em 23/12 na v0.6.228, não refeito · herdado de 23/12 · sem print
V198-02 OK · OK em 23/12 na v0.6.228, não refeito · herdado de 23/12 · sem print
V198-03 OK · OK em 23/12 na v0.6.228, não refeito · herdado de 23/12 · sem print
V198-04 OK · OK em 23/12 na v0.6.228, não refeito · herdado de 23/12 · sem print
V199-01 OK · OK em 23/12 na v0.6.228, não refeito · herdado de 23/12 · sem print
V199-02 OK · OK em 23/12 na v0.6.228, não refeito · herdado de 23/12 · sem print
V199-03 OK · OK em 23/12 na v0.6.228, não refeito · herdado de 23/12 · sem print
V200-01 OK · OK em 23/12 na v0.6.228, não refeito · herdado de 23/12 · sem print
V200-02 OK · OK em 23/12 na v0.6.228, não refeito · herdado de 23/12 · sem print
V200-03 OK · OK em 23/12 na v0.6.228, não refeito · herdado de 23/12 · sem print
V200-04 NÃO TESTADO · Item de testes automáticos internos do desenvolvedor (incluindo gesto de pinça multitoque), não aplicável a navegador headless sem tela multitoque · Sem tela sensível multitoque · sem print

## Resumo da Pasta 4
- **Total de itens:** 43
- **OK:** 41
- **PARCIAL:** 0
- **FALHA:** 0
- **NÃO TESTADO:** 2

## Defeitos encontrados na v0.6.265 (do mais grave para o mais leve)
- Nenhum defeito funcional (FALHA ou PARCIAL) encontrado na Pasta 4 na v0.6.265. Os únicos 2 itens pendentes (190.1 e V200-04) são NÃO TESTADO por falta de Microsoft Excel real e tela multitoque.

## O que mudou de 23/12 (v0.6.228) para 26/12 (v0.6.265)
- FECHADOS COMO OK na v0.6.265 (eram PARCIAL por teste incompleto em 23/12): 191.2 (PDF baixado pelo próprio Imprimir e PDF conferido visualmente), 193.2 (salto pela setinha Nomes e tabelas testado até o fim), 194.2 (Colar Vínculo testado com atualização ao vivo de A1 para 99).
- CONTINUAM NÃO TESTADO: 190.1 (exige Excel real) e V200-04 (teste interno / pinça multitoque).

## Problemas nos roteiros
- Mesmas observações de 23/12: 190.1 precisa de um .xlsx pronto com forma de engrenagem em arquivos-de-teste; V196-06, V197-05 e V200-04 citam testes internos de desenvolvedor; v0.6.189 a 194 citam ramos antigos.
