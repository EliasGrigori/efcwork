/* Vértice Docs · Documento (v0.6.124, 0.7.1h): Inserir › Tabela › Tabelas Rápidas, como no Word: tabelas prontas para começar.
   Os textos são de exemplo (inventados, para trocar). Cada modelo diz o estilo de tabela (dos 8 prontos da v0.6.117), as colunas
   (proporção da largura do texto da folha) e as linhas; a linha de cabeçalho repete no alto de cada folha. Sem o ProseMirror aqui
   (a janela usa a lista para as miniaturas). */
const MESES = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];

/** o calendário do mês (semanas de domingo a sábado) */
function semanas(ano, mes) {
  const ini = new Date(ano, mes, 1).getDay(), dias = new Date(ano, mes + 1, 0).getDate(), o = [];
  let s = Array(7).fill('');
  for (let d = 1; d <= dias; d++) { s[(ini + d - 1) % 7] = String(d); if ((ini + d - 1) % 7 === 6 || d === dias) { o.push(s); s = Array(7).fill(''); } }
  return o;
}

/** os modelos: { k, nome, desc, estilo, cols (pesos), cab (linhas de cabeçalho), titulo (1ª linha mesclada), linhas: [[texto...]], secoes (índices de linha mesclada) } */
export function modelos(hoje = new Date()) {
  const ano = hoje.getFullYear(), mes = hoje.getMonth();
  return [
    { k: 'registro', nome: 'Registro com data', desc: 'Data, hora, responsável e observação; o cabeçalho repete em cada folha.', estilo: 'grade4azul', cols: [2, 1.4, 3, 5], cab: 1,
      linhas: [['Data', 'Hora', 'Responsável', 'Observação'], ['03/12', '08:00', 'Nome', 'Exemplo de anotação'], ...Array.from({ length: 6 }, () => ['', '', '', ''])] },
    { k: 'checklist', nome: 'Lista de verificação', desc: 'Item a conferir e as colunas Sim, Não e N/A.', estilo: 'grade4azul', cols: [7, 1.2, 1.2, 1.2], cab: 1,
      linhas: [['Item a conferir', 'Sim', 'Não', 'N/A'], ['Local limpo e organizado', '', '', ''], ['Equipamento calibrado', '', '', ''], ['Registro preenchido', '', '', ''], ['Identificação visível', '', '', ''], ...Array.from({ length: 3 }, () => ['', '', '', ''])] },
    { k: 'matriz', nome: 'Matriz', desc: 'Critérios nas linhas e opções nas colunas, com a 1ª coluna em destaque.', estilo: 'grade5azul', cols: [3, 2, 2, 2], cab: 1,
      linhas: [['Critério', 'Opção A', 'Opção B', 'Opção C'], ['Custo', '', '', ''], ['Prazo', '', '', ''], ['Qualidade', '', '', ''], ['Risco', '', '', '']] },
    { k: 'secoes', nome: 'Tabela com subtítulos', desc: 'Linhas de seção mescladas separando os grupos.', estilo: 'grade1', cols: [4, 2, 2], cab: 1, secoes: [1, 4],
      linhas: [['Descrição', 'Quantidade', 'Unidade'], ['Grupo 1'], ['Item', '', ''], ['Item', '', ''], ['Grupo 2'], ['Item', '', ''], ['Item', '', '']] },
    { k: 'calendario', nome: `Calendário de ${MESES[mes].toLowerCase()}`, desc: `O mês de ${MESES[mes].toLowerCase()} de ${ano}, de domingo a sábado.`, estilo: 'grade4verde', cols: [1, 1, 1, 1, 1, 1, 1], cab: 2, titulo: `${MESES[mes]} de ${ano}`,
      linhas: [[`${MESES[mes]} de ${ano}`], ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'], ...semanas(ano, mes)] },
  ];
}

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const LOOK = (c1) => `<w:tblLook w:val="04A0" w:firstRow="1" w:lastRow="0" w:firstColumn="${c1 ? 1 : 0}" w:lastColumn="0" w:noHBand="0" w:noVBand="1"/>`;

/** o XML do Word da tabela do modelo (estiloId: o id do estilo no styles.xml do arquivo) */
export function xmlDoModelo(m, larguraPt, estiloId) {
  const total = Math.round(larguraPt * 20), soma = m.cols.reduce((a, b) => a + b, 0);
  const W = m.cols.map((c) => Math.floor((total * c) / soma)); W[W.length - 1] += total - W.reduce((a, b) => a + b, 0);
  const n = W.length, centro = (k) => (m.k === 'calendario' || (m.k === 'checklist' && k > 0) ? '<w:pPr><w:jc w:val="center"/></w:pPr>' : '');
  const par = (t, k, extra = '', neg = false) => `<w:p>${extra || centro(k)}${t ? `<w:r>${neg ? '<w:rPr><w:b/></w:rPr>' : ''}<w:t xml:space="preserve">${esc(t)}</w:t></w:r>` : ''}</w:p>`; /* neg: a 2ª linha de cabeçalho (dias da semana) em negrito */
  const linhas = m.linhas.map((l, r) => {
    const trPr = r < (m.cab || 0) ? '<w:trPr><w:tblHeader/></w:trPr>' : '';
    if (l.length === 1) { /* linha mesclada: título do calendário ou seção */
      const sombra = m.secoes && m.secoes.includes(r) ? '<w:shd w:val="clear" w:color="auto" w:fill="F2F2F2"/>' : '';
      return `<w:tr>${trPr}<w:tc><w:tcPr><w:tcW w:w="${total}" w:type="dxa"/><w:gridSpan w:val="${n}"/>${sombra}</w:tcPr>${par(l[0], 0, m.titulo ? '<w:pPr><w:jc w:val="center"/></w:pPr>' : '')}</w:tc></w:tr>`;
    }
    const neg = r > 0 && r < (m.cab || 0);
    return `<w:tr>${trPr}${l.map((t, k) => `<w:tc><w:tcPr><w:tcW w:w="${W[k]}" w:type="dxa"/></w:tcPr>${par(t, k, '', neg)}</w:tc>`).join('')}</w:tr>`;
  });
  return `<w:tbl><w:tblPr>${estiloId ? `<w:tblStyle w:val="${estiloId}"/>` : ''}<w:tblW w:w="${total}" w:type="dxa"/>${LOOK(m.k === 'matriz')}</w:tblPr>`
    + `<w:tblGrid>${W.map((w) => `<w:gridCol w:w="${w}"/>`).join('')}</w:tblGrid>${linhas.join('')}</w:tbl>`;
}
