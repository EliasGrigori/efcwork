/* Vértice Docs · faixa do Documento (separada do faixa.jsx, que chegou ao limite de 800 linhas). */
/* v0.6.110 (0.7.0f): o Arquivo do Documento na ordem do Word (Novo, Abrir, Informações, Salvar como, Imprimir, Fechar);
   Abrir é o do Word (o do Excel continua na busca e nas outras telas) */
export const ABA_ARQUIVO_DOC = {
  id: 'arquivo', nome: 'Arquivo', grupos: [
    { nome: 'Arquivo', itens: [['g', 'arquivo.novo'], ['g', 'arquivo.abrirWord'], ['g', 'arquivo.renomear'], ['g', 'arquivo.exportarWord'], ['g', 'arquivo.exportarPDF'], ['g', 'arquivo.imprimir'], ['g', 'arquivo.fechar']] },
    { nome: 'Informações', itens: [['g', 'arquivo.informacoes', 'Informações'], ['g', 'arquivo.versoes']] },
    { nome: 'Registro', itens: [['g', 'arquivo.lancar'], ['g', 'arquivo.lixeira']] },
    { nome: 'Cwork', itens: [['g', 'arquivo.interno'], ['g', 'arquivo.compartilharCwork']] },
  ],
};
