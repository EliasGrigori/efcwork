/* Vértice Docs · Documento (v0.6.142, S1): o pouco da proteção que o editor usa já ao abrir (ler o w:documentProtection e saber o que
   pode); embaralhar e conferir a senha fica em protecaoDoc.js e carrega no uso. */
export const EDICOES = { readOnly: 'Sem alterações (Somente leitura)', comments: 'Comentários', forms: 'Preenchendo formulários' };
export const RE_PROT = /<w:documentProtection\b[^>]*\/>|<w:documentProtection\b[^>]*>[\s\S]*?<\/w:documentProtection>/;
const at = (t, a) => (new RegExp(`\\b${a}="([^"]*)"`).exec(t) || [])[1] || '';
/** a proteção do documento: { edit, ligada, temSenha, hash, salt, spin, sid } */
export function lerProtecao(settings) {
  const m = RE_PROT.exec(settings || '');
  if (!m) return { edit: 'none', ligada: false, temSenha: false };
  const t = m[0], edit = at(t, 'w:edit') || 'none', ligada = /^(1|true|on)$/.test(at(t, 'w:enforcement'));
  const hash = at(t, 'w:hash') || at(t, 'w:hashValue'), salt = at(t, 'w:salt') || at(t, 'w:saltValue');
  return { edit, ligada: ligada && edit !== 'none', temSenha: !!hash, hash, salt, spin: Number(at(t, 'w:cryptSpinCount') || at(t, 'w:spinCount') || 100000), sid: at(t, 'w:cryptAlgorithmSid') || (/SHA-512/i.test(at(t, 'w:algorithmName')) ? '14' : ''), moderno: !!at(t, 'w:hashValue') };
}
/** o que se pode fazer: 'tudo' (sem proteção), 'campos' (só preencher os controles), 'comentarios' (só comentar; v0.6.144), 'nada' (só leitura) */
export const modoDe = (prot) => (!prot || !prot.ligada ? 'tudo' : prot.edit === 'forms' ? 'campos' : prot.edit === 'comments' ? 'comentarios' : 'nada');
export const modoProtecao = (parte) => modoDe(lerProtecao(parte('word/settings.xml')));
/** os comandos que valem com o documento protegido (abrir a janela, parar a proteção e, no modo de campos, preencher) */
export const PROTEGIDO_PODE = new Set(['dev.restringir', 'arquivo.proteger', 'protecao.parar']);
export const CAMPOS_PODE = new Set(['controle.preencher', 'controle.imagem']);
/** v0.6.144 (0.7.5a): os comandos dos comentários valem também no documento protegido "Comentários"; ir e mostrar valem até no só leitura */
export const COMENTAR_PODE = new Set(['editar.comentar', 'revisao.novoComentario', 'revisao.excluirComentario', 'revisao.excluirResolvidos', 'revisao.excluirTodos', 'comentario.publicar', 'comentario.cancelar', 'comentario.responder', 'comentario.editar', 'comentario.resolver', 'comentario.reabrir', 'comentario.excluir']);
export const VER_PODE = new Set(['revisao.comentarioAnterior', 'indicador.ir', 'campos.ir', 'referencias.proximaNota', 'referencias.notaAnterior', 'referencias.proximaNotaFim', 'referencias.notaFimAnterior', 'referencias.mostrarNotas', 'revisao.comentarioProximo', 'revisao.mostrarComentarios', /* v0.6.145: ver as alterações vale até no só leitura */ 'revisao.exibir', 'revisao.mostrarInsercoes', 'revisao.mostrarFormatacao', 'revisao.painel', 'revisao.opcoes', 'revisao.aplicarOpcoes', 'revisao.alteracaoAnterior', 'revisao.alteracaoProxima', 'revisao.irItem', /* v0.6.146 */ 'revisao.ortografia', 'revisao.editor', 'revisao.sinonimos', 'revisao.contarPalavras', 'revisao.autocorrecao', 'ortografia.aoDigitar', 'editor.ir', 'autocorrecao.salvar']);
/** v0.6.145 (0.7.5b): os comandos de Controlar Alterações */
/** v0.6.146 (0.7.5c): Revisão de Texto e Idioma (ver e contar valem até no só leitura) */
export const ORTOGRAFIA = ['revisao.ortografia', 'revisao.editor', 'revisao.sinonimos', 'revisao.contarPalavras', 'revisao.idioma', 'revisao.autocorrecao', 'ortografia.aoDigitar', 'editor.corrigir', 'editor.ir', 'sinonimos.inserir', 'idioma.aplicar', 'autocorrecao.salvar'];
export const ALTERACOES = ['revisao.controlar', 'revisao.exibir', 'revisao.mostrarInsercoes', 'revisao.mostrarFormatacao', 'revisao.painel', 'revisao.opcoes', 'revisao.aplicarOpcoes', 'revisao.aceitar', 'revisao.aceitarEsta', 'revisao.aceitarMostradas', 'revisao.aceitarTodas', 'revisao.aceitarTodasParar', 'revisao.rejeitar', 'revisao.rejeitarEsta', 'revisao.rejeitarMostradas', 'revisao.rejeitarTodas', 'revisao.rejeitarTodasParar', 'revisao.alteracaoAnterior', 'revisao.alteracaoProxima', 'revisao.decidirItem', 'revisao.irItem'];
/** v0.6.148 (0.7.6a): Referências › Notas de Rodapé e Sumário (ir de nota em nota e mostrar valem até no só leitura) */
export const REFERENCIAS = ['referencias.nota', 'referencias.notaFim', 'referencias.proximaNota', 'referencias.notaAnterior', 'referencias.proximaNotaFim', 'referencias.notaFimAnterior', 'referencias.mostrarNotas', 'referencias.opcoesNotas', 'referencias.aplicarOpcoesNotas', 'referencias.converterNotas', 'referencias.sumario1', 'referencias.sumario2', 'referencias.sumarioManual', 'referencias.sumarioPersonalizado', 'referencias.aplicarSumario', 'referencias.atualizarSumario', 'referencias.atualizarSumarioTudo', 'referencias.atualizarSumarioNumeros', 'referencias.removerSumario', 'referencias.addTexto0', 'referencias.addTexto1', 'referencias.addTexto2', 'referencias.addTexto3'];
/** v0.6.149: Arquivo › Campos do Cwork no Word (ir ao campo vale até no só leitura) */
export const CAMPOS_DOC = ['campos.marcar', 'campos.ir', 'campos.tirar'];
/** v0.6.150 (0.7.6b): Legendas, Índice de Ilustrações, Indicador, Referência Cruzada e Atualizar Campos */
export const LEGENDAS = ['referencias.legenda', 'referencias.aplicarLegenda', 'referencias.indiceIlustracoes', 'referencias.aplicarIndice', 'referencias.atualizarIndice', 'referencias.atualizarCampos', 'referencias.referenciaCruzada', 'referencias.aplicarReferencia', 'inserir.indicador', 'indicador.adicionar', 'indicador.ir', 'indicador.excluir'];
/** v0.6.151 (0.7.6c): Citações e Bibliografia */
export const BIBLIOGRAFIA = ['referencias.inserirCitacao', 'referencias.aplicarCitacao', 'referencias.novaFonte', 'referencias.salvarFonte', 'referencias.gerenciarFontes', 'referencias.copiarFonte', 'referencias.excluirFonte', 'referencias.estiloABNT', 'referencias.estiloAPA', 'referencias.estiloVancouver', 'referencias.bibliografia', 'referencias.referenciasBib', 'referencias.inserirBibliografia', 'referencias.atualizarBibliografia'];
/** v0.6.152 (0.7.6d): Campos, Fórmula, Índice remissivo, Partes Rápidas e Texto de Arquivo */
export const PARTES = ['inserir.campoWord', 'campo.inserir', 'tabelaDoc.formula', 'formula.inserir', 'referencias.marcarEntrada', 'entrada.marcar', 'referencias.inserirIndice', 'referencias.atualizarIndiceRem', 'partes.galeria', 'partes.autotexto', 'partes.salvarSelecao', 'partes.salvar', 'partes.inserir', 'partes.excluir', 'inserir.textoArquivo'];
