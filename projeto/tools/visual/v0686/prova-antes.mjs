const R = process.argv[2];
const { criarBanco, bancoNaMemoria } = await import(R + '/src/nucleo/banco.js');
const { criarSincronia, filaNoAparelho, PASTAS_NUVEM } = await import(R + '/src/nucleo/sincroniza.js');
const { ativos } = await import(R + '/src/nucleo/modelo.js');
const docs = new Map();
const remoto = { listar: async () => [...docs.values()].map(d => ({ id: d.ficha.id, versao: d.versao, status: d.ficha.status })),
  ler: async id => structuredClone(docs.get(id) || null),
  gravar: async ({ ficha, pacote }, esp) => { const a = docs.get(ficha.id), c = a ? a.versao : 0; if (c !== esp) return { conflito: true }; docs.set(ficha.id, structuredClone({ ficha, pacote, versao: c + 1 })); return { ok: true, versao: c + 1 }; } };
const g = () => { const m = new Map(); return { getItem: k => m.get(k) ?? null, setItem: (k, v) => m.set(k, v) }; };
const eu = criarBanco({ backend: bancoNaMemoria() }), outro = criarBanco({ backend: bancoNaMemoria() });
await eu.salvar({ ficha: { id: 'f1', nome: 'Planilha de teste (exemplo)', tipo: 'planilha', status: 'rascunho', pastaNome: 'Fichas e custódias' }, conteudo: { abas: [] } }, 'criou');
const s1 = criarSincronia({ banco: eu, remoto, fila: filaNoAparelho(g(), 'a'), podeSalvar: true, espera: 5 });
const s2 = criarSincronia({ banco: outro, remoto, fila: filaNoAparelho(g(), 'b'), podeSalvar: true, espera: 5 });
await s1.iniciar(); await s2.iniciar();
const fichas = await eu.fichas();
console.log('1) Na lista Planilhas (abas de edição):', ativos(fichas).filter(f => f.tipo === 'planilha').map(f => f.nome));
console.log('   Em Documentos internos:', ativos(fichas).filter(f => f.pastaNome).map(f => f.nome), '(o mesmo arquivo, id f1)');
await eu.mandarParaLixeira('f1'); await new Promise(r => setTimeout(r, 40)); await s1.enviar();
console.log('2) Mandei para a lixeira pela lista Planilhas. Na nuvem ficou:', docs.get('f1').ficha.status);
await s2.puxar();
console.log('3) No aparelho da outra pessoa, o documento interno ficou:', (await outro.backend.um('f1')).ficha.status);
