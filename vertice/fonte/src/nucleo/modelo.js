/* EFCdocs — modelo de dados comum (ficha + conteúdo).
   A ficha fica sem compactar (busca e filtros precisam dela); o conteúdo vai compactado. */

import { conteudoQuadroVazio } from '../quadro/modelo.js';
import { planilhaVazia } from '../planilha/modelo.js'; import { autorDaFicha } from './quem.js'; /* v0.6.72 (P1) */

export const VERSAO = 'v0.6.173'; /* v0.6.173 (0.8.2b): ida e volta com o Word de tudo junto e o Página X de Y do Word vivo. v0.6.172 (0.8.2a): documento grande (abrir, escrever sem travar) e a quebra no meio do parágrafo. v0.6.171 (0.8.1c): Remover Plano de Fundo e o acumulador (Ctrl+F3 e Ctrl+Shift+F3). v0.6.170 (0.8.1b): Nova Janela, Organizar Tudo, Alternar Janelas, Leitura Avançada e Recuperar Documentos Não Salvos. v0.6.169 (0.8.1a): página e direção do Word: Design › Efeitos, Reduzir uma Página, Grade do documento, Direção da seção e da tabela, Opções › Numerais; o Guia Fonético, Circundar Caracteres e a Tipografia Asiática de um Word aparecem e voltam iguais. */
/** v0.6.10.1: nome do app (antes EFCdocs). O repositório, o endereço e as chaves de dados continuam com efcdocs, para nada se perder. */
export const NOME_APP = 'Vértice Docs';

export const TIPOS = {
  planilha: { nome: 'Planilha', novo: 'Nova planilha', padrao: 'Planilha sem título', chega: null },
  docx: { nome: 'Documento', novo: 'Novo documento', padrao: 'Documento sem título', chega: null }, /* v0.6.104: o editor chegou (1ª parte da v0.7.0) */
  postits: { nome: 'Quadro', novo: 'Novo quadro', padrao: 'Quadro sem título', chega: null },
  /* v0.6.82: PDF importado (Documentos externos); não se cria em branco, só se importa (nucleo/pdf.js) */
  pdf: { nome: 'PDF', novo: 'Importar PDF', padrao: 'PDF sem título', chega: null, soImporta: true },
};

let contadorId = 0;
export function novoId(agora = Date.now(), aleatorio = Math.random) {
  contadorId = (contadorId + 1) % 1296;
  return 'd' + agora.toString(36) + contadorId.toString(36).padStart(2, '0') +
    Math.floor(aleatorio() * 1679616).toString(36).padStart(4, '0');
}

export function conteudoVazio(tipo) {
  if (tipo === 'planilha') return planilhaVazia();
  if (tipo === 'docx') return { blocos: [] };
  if (tipo === 'pdf') return { pdf: '', bytes: 0, sha256: '', paginas: 0, orient: 'retrato', origem: 'pdf', arquivo: '' };
  return conteudoQuadroVazio();
}

/** autor: texto (jeito antigo) ou { id, nome } (v0.6.72, P1: quemSou em nucleo/quem.js). A ficha guarda o nome e o id, como o contrato EFD. */
export function criarArquivo({ tipo, nome, autor = 'neste aparelho', agora = new Date().toISOString(), id } = {}) {
  const a = autorDaFicha(autor);
  if (!TIPOS[tipo]) throw new Error('tipo desconhecido: ' + tipo);
  const n = String(nome || '').trim() || TIPOS[tipo].padrao;
  return {
    ficha: {
      id: id || novoId(), tipo, nome: n.slice(0, 120), status: 'rascunho', rev: 0,
      criadoPor: a.nome, criadoPorId: a.id, criadoEm: agora, alteradoPor: a.nome, alteradoPorId: a.id, alteradoEm: agora, gravacao: 0,
      cancelado: false, motivo: '', lixeiraEm: null,
    },
    conteudo: conteudoVazio(tipo),
  };
}

export function validarNome(nome) {
  const t = String(nome ?? '').trim();
  if (!t) return 'Digite um nome.';
  if (t.length > 120) return 'Use no máximo 120 letras.';
  if (/[\\/:*?"<>|]/.test(t)) return 'Não use \\ / : * ? " < > | no nome (o Windows não aceita no arquivo exportado).';
  return '';
}

export function carimbar(arquivo, autor = 'neste aparelho', agora = new Date().toISOString()) {
  const a = autorDaFicha(autor);
  return { ...arquivo, ficha: { ...arquivo.ficha, alteradoPor: a.nome, alteradoPorId: a.id, alteradoEm: agora } };
}

export const ativos = (fichas) => fichas.filter((f) => f.status !== 'lixeira');
export const naLixeira = (fichas) => fichas.filter((f) => f.status === 'lixeira');
export const maisRecentes = (fichas) =>
  [...fichas].sort((a, b) => (b.alteradoEm || '').localeCompare(a.alteradoEm || ''));
