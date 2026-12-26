/* Vértice Docs · Planilha (v0.6.281): a frase que o leitor de tela fala de cada célula (separada do gancho para dar para testar) */
export function falaDaCelula({ endereco, texto, formula, comentario, faixa, ate }) {
  if (faixa) return `De ${endereco} até ${ate}, ${faixa.lins} ${faixa.lins === 1 ? 'linha' : 'linhas'} por ${faixa.cols} ${faixa.cols === 1 ? 'coluna' : 'colunas'}`;
  return [endereco, String(texto ?? '').trim() ? String(texto).replace(/\s+/g, ' ').slice(0, 300) : 'vazia', formula ? 'tem fórmula' : '', comentario ? 'tem comentário' : ''].filter(Boolean).join(', ');
}
