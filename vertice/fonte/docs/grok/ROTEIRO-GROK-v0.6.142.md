# Roteiro do Grok · Vértice Docs v0.6.142 (S1, S2 e a pergunta V141-04)

Use só dados inventados. Teste na v0.6.228 (a versão está incluída nela).

> Roteiro refeito em 23/12/2026 pelos itens da página de aprovação desta versão (o original não estava à mão). O conteúdo de cada item é o que foi entregue e aprovado.

## Conferir item por item

### V142-01 · S1: o que só alguns documentos usam carrega no uso
- O motor de seções e colunas, os Controles de Conteúdo e a senha da proteção saíram do que baixa ao abrir um Documento. Eles vêm no primeiro uso (Colunas ou Quebras, um controle da aba Desenvolvedor, Restringir Edição) e funcionam igual. Documento que já tem seção ou coluna (como um Word com duas colunas) abre já com o motor, desenhado em colunas.
- Ficou na abertura o pouco que a tela precisa já: desenhar um controle que veio no arquivo, a trava de "não pode ser excluído", ler se o documento está protegido e o Backspace que tira a quebra de seção.

### V142-02 · S2: os campos do Configurar Página no celular
- No celular, os campos de número ficam um por linha e mostram o número (182 px de largura; antes 23). Vale também para a janela Parágrafo, que usa a mesma grade.

### V142-03 · V141-04 (opção A): o teste antigo do cabeçalho usa uma cópia sem proteção
- A ficha da Cadeia continua abrindo protegida (como o Word). O teste "abrir e fechar o cabeçalho de um .docx do Word sem escrever" agora usa uma cópia dela sem a proteção, feita na hora (fora do projeto). As conferências do teste não mudaram. Resultado: 13 de 13.

### V142-04 · Números: meta, antes e medido
- O que | Meta | Antes | Medido | Parte do Documento (compactado) | menor | 154,7 KB (v0.6.141, no ar) | 144,0 KB (−10,7 KB, −6,9%); eu tinha estimado 12 a 15 KB | O que baixa ao abrir o app | +2% | 756,6 KB | 757,2 KB (+0,08%) | Estilos CSS | +2% | 59,5 KB | 59,6 KB (+0,1%) | Testes | todos passam | 937 regras | 937 regras · testar-carga-secoes-doc 7/7 (3/7 na v0.6.141) · todas as suítes do Documento (cabeçalho 13/13) · navegador 276/276 · paginação 6/6 · ida e volta 55 · Word de fora 5/5 · auditorias: nenhuma lente piorou |

### V142-05 · Crítico (o que sobrou) e o que não deu para provar
- Crítico (detalhes): no celular a janela Configurar Página ficou mais comprida e rola (o Rodapé fica embaixo, rolando); a caixa do Tamanho do papel vai mais longe que os campos; "Tamanho do papel" quebra em duas linhas (já era assim).
- Não testado: internet lenta de verdade (no primeiro uso de Colunas, de um controle e de Restringir Edição há uma espera curta para baixar).

## Outros erros para procurar
- O mesmo item no celular (390×844) e deitado (844×390), e no tema escuro.
- Ctrl+Z logo depois de cada ação volta tudo?
- Salve no formato do Office (Word ou Excel), abra de novo no Vértice e, se tiver, no Office de verdade: ficou igual?

## Revisão total (R39)
Além do que mudou, passe pelo resto do sistema procurando o que pode ter quebrado.

## Precisamos de você
Mande o resultado item por item (OK, PARCIAL ou FALHA, com print e os passos).
