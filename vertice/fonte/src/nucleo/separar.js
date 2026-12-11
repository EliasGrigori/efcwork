/* Vértice Docs · v0.6.86 · cada arquivo mora num lugar só (pedido do Elias em 28/11/2026 12:51).
   - Planilhas, Documentos e Quadros (as abas de edição) mostram só o que está neste aparelho, fora da rede.
   - Mover para Documentos internos, Documentos externos ou uma pasta tira o arquivo das abas de edição: ele fica só lá.
   - Por isso a lixeira das abas de edição nunca mexe na rede, e a lixeira da rede nunca mexe nas abas de edição.
   - Tirar da rede (resposta de 28/11): sai da rede para todos e volta para as abas como arquivo novo, só deste aparelho.
     O da rede vai para a lixeira (some da rede de todo mundo; "Restaurar" devolve à rede). O arquivo novo tem outro id,
     então nada do que acontecer com o da rede depois (outra pessoa gravar, apagar para sempre) chega nele.
   Parte sem tela (testada no node). */
import { criarArquivo } from './modelo.js';
import { PASTAS_NUVEM } from './sincroniza.js';

/** O arquivo aparece nas abas de edição? Só o que não está em pasta nenhuma (nem é PDF, que mora em Documentos externos). */
export const deEdicao = (f) => !!f && !f.pastaNome && !f.lanc && f.tipo !== 'pdf'; /* v0.6.183: o registro lançado mora na pasta */

/**
 * Como tirar o arquivo da pasta (correções do revisor): { como: 'copia' | 'mover' | 'bloqueado', motivo }.
 * - Já subiu: só dentro do Cwork e só quem salva (fora do Cwork a lixeira não chegaria à rede e o documento voltaria sozinho).
 * - Nunca subiu, numa das 5 pastas, dentro do Cwork, com quem salva: vai subir; tira como da rede (cópia).
 * - Nunca subiu e não vai subir (Recebidos do Cwork, quem não salva, fora do Cwork): só muda de lugar, mesmo id.
 */
export function comoTirar(f, dentroDoCwork, podeSalvar) {
  if (!f) return { como: 'bloqueado', motivo: 'O documento não está mais neste aparelho.' };
  if (f.nuvem && f.nuvem.versao) {
    if (!dentroDoCwork) return { como: 'bloqueado', motivo: 'Para tirar da rede, abra o Vértice pelo Cwork.' };
    if (!podeSalvar) return { como: 'bloqueado', motivo: 'Só o Administrador ou o Líder ★ tira um documento da rede.' };
    return { como: 'copia' };
  }
  if (dentroDoCwork && podeSalvar && PASTAS_NUVEM.includes(f.pastaNome)) return { como: 'copia' };
  return { como: 'mover' };
}

/**
 * Tira um documento da rede: cria o arquivo novo nas abas de edição (mesmo nome e conteúdo, sem pasta, sem código e sem
 * ligação com a nuvem) e manda o da rede para a lixeira. conteudo = o que está na tela, se o arquivo está aberto.
 * Devolve a ficha do arquivo novo.
 */
export async function tirarDaRede({ banco, id, conteudo, autor, agora = new Date().toISOString() }) {
  const a = await banco.abrir(id);
  if (!a) throw new Error('O documento não está mais neste aparelho.');
  const novo = criarArquivo({ tipo: a.ficha.tipo, nome: a.ficha.nome, autor, agora });
  novo.conteudo = conteudo !== undefined ? structuredClone(conteudo) : a.conteudo;
  await banco.criar(novo); /* criar antes de mandar o da rede para a lixeira: se der erro, nada some */
  await banco.mandarParaLixeira(id);
  return novo.ficha;
}

/**
 * v0.6.87 (sobra do revisor da v0.6.86): mandar para a lixeira um documento que já subiu, fora do Cwork, não chega à rede
 * (a sincronia só liga dentro do Cwork) e ele voltaria sozinho. Devolve o motivo para barrar, ou '' quando pode.
 */
export function bloqueioLixeira(f, dentroDoCwork, podeSalvar = true) {
  if (f && f.nuvem && f.nuvem.versao && !dentroDoCwork) return 'Este documento está na rede: para mandar para a lixeira, abra o Vértice pelo Cwork.';
  if (f && f.nuvem && f.nuvem.versao && !podeSalvar) return 'Só o Administrador ou o Líder ★ manda um documento da rede para a lixeira.'; /* revisor: como o comoTirar */
  return '';
}

/** O nome da aba de edição de cada tipo, para os avisos. */
export const ABA_DE_EDICAO = { planilha: 'Planilhas', docx: 'Documentos', postits: 'Quadros' };
