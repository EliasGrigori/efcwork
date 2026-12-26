/* Vértice Docs v0.6.183 (etapa 0.8.5b) · Lançar na pasta, Cancelar com motivo e Nova revisão (F044 a F049).
   Decisões do Elias (25/10 e 11/12/2026):
   - Lançado, o arquivo vira registro só para ler, com selo (pasta, número, quem e quando). Nunca vai para a lixeira:
     só sai por Cancelar com motivo, e o motivo fica guardado (R08).
   - Revisar um lançado só com "Nova revisão": cria uma cópia para editar; o lançado continua igual até a revisão nova
     ser lançada, e aí vira Obsoleto (fica guardado, só para ler).
   - Número de cada lançamento: SIGLA-ANO-NNNN (ex.: TRE-2026-0001), em sequência por pasta e ano; a revisão mantém o número
     e sobe a Rev. (00, 01...). Dentro do Cwork a sequência é da nuvem (v0.6.266, nucleo/registrosNuvem.js); fora, é do aparelho.
   - O documento interno (modelo que vai para o Cwork) não vira registro: lançar faz uma cópia, e o modelo continua onde está.
   Parte sem tela (testada no node). */
import { novoId } from '../nucleo/modelo.js';

export const MOTIVO_MINIMO = 5;
const quemNome = (q) => String((q && q.nome) || (q && q.id) || 'neste aparelho').slice(0, 80);
const quemId = (q) => String((q && q.id) || 'neste aparelho').slice(0, 128);

/** É registro (lançado, cancelado ou obsoleto)? */
export const ehRegistro = (f) => !!(f && f.lanc);
/** A situação do registro: 'lancado' | 'cancelado' | 'obsoleto' | '' */
export const situacaoLanc = (f) => (!ehRegistro(f) ? '' : f.lanc.cancelado ? 'cancelado' : f.lanc.obsoleto ? 'obsoleto' : 'lancado');
export const revTexto = (n) => 'Rev. ' + String(n || 0).padStart(2, '0');
/** O texto do número com a revisão (a Rev. 00 não aparece). */
export const numeroComRev = (l) => (l ? (l.aguarda ? `${l.aguarda.sigla}-${l.aguarda.ano} (aguardando número)` : l.numero + (l.rev ? ' · ' + revTexto(l.rev) : '')) : '');

/** O próximo número da pasta no ano: SIGLA-ANO-NNNN. Conta todos os registros do aparelho com a mesma sigla e ano (até cancelados). */
export function proximoNumero(fichas, sigla, ano) {
  const pre = `${sigla}-${ano}-`;
  let maior = 0;
  for (const f of fichas || []) {
    const n = f && f.lanc && String(f.lanc.numero || '');
    if (n && n.startsWith(pre)) { const k = parseInt(n.slice(pre.length), 10); if (k > maior) maior = k; }
  }
  return pre + String(maior + 1).padStart(4, '0');
}

/**
 * O que a janela "Lançar na pasta" precisa saber antes: pode lançar? qual número? é revisão?
 * ficha = a do arquivo aberto; pasta = { id, nome, sigla, arquivada, salvar? }.
 */
export function planoDoLancamento(fichas, ficha, pasta, agora = new Date()) {
  if (!ficha) return { erro: 'Abra o arquivo que vai ser lançado.' };
  if (ehRegistro(ficha)) return { erro: 'Este arquivo já é um registro lançado. Para mudar, use Nova revisão.' };
  if (ficha.status === 'lixeira') return { erro: 'Arquivo na lixeira não se lança.' };
  if (ficha.tipo === 'pdf') return { erro: 'PDF fica em Documentos externos; ele não se lança.' };
  if (!pasta) return { erro: 'Escolha a pasta.' };
  if (pasta.arquivada) return { erro: 'Essa pasta está arquivada: ela não recebe lançamento novo.' };
  if (pasta.doCwork && !pasta.salvar) return { erro: 'No Cwork você só lê essa pasta: não pode lançar nela.' };
  const r = ficha.revisaoDe; /* veio de "Nova revisão" */
  const anterior = r ? (fichas || []).find((f) => f.id === r.id) : null;
  if (r && anterior && situacaoLanc(anterior) === 'lancado' && (anterior.lanc.pasta === pasta.id || (pasta.tambem || []).includes(anterior.lanc.pasta))) {
    return { erro: '', numero: anterior.lanc.numero, rev: (anterior.lanc.rev || 0) + 1, substitui: anterior.id, copia: !!ficha.pastaNome };
  }
  return { erro: '', numero: proximoNumero(fichas, pasta.sigla, agora.getFullYear()), rev: 0, substitui: null, copia: !!ficha.pastaNome, revisaoPerdida: !!r };
}

/** Os dados do lançamento que ficam na ficha (o selo). */
export function dadosDoLancamento({ pasta, plano, quem, agora = new Date().toISOString(), modelo = null }) {
  return {
    pasta: pasta.id, pastaNome: pasta.nome, numero: plano.numero, rev: plano.rev || 0,
    em: agora, por: quemNome(quem), porId: quemId(quem),
    ...(plano.substitui ? { substitui: plano.substitui } : {}), ...(modelo ? { modelo } : {}),
    arquivado: null, cancelado: null, obsoleto: null, ...(plano.aguarda ? { aguarda: plano.aguarda } : {}), /* v0.6.267 */
  };
}

/** A ficha do registro. Do documento interno (modelo) sai uma cópia nova, sem pasta de rede, sem código e sem nuvem. */
export function fichaDoRegistro(ficha, lanc, { copia = false, id = null } = {}) {
  const base = { ...ficha };
  delete base.revisaoDe;
  if (copia) { for (const k of ['pastaNome', 'codigo', 'nuvem', 'conflitoDe']) delete base[k]; base.id = id || novoId(); base.criadoEm = lanc.em; base.criadoPor = lanc.por; base.criadoPorId = lanc.porId; base.gravacao = 0; }
  return { ...base, status: 'lancado', rev: lanc.rev, lanc, alteradoEm: lanc.em, alteradoPor: lanc.por, alteradoPorId: lanc.porId };
}

/** Mudanças na ficha do lançado anterior quando a revisão nova é lançada: vira Obsoleto. */
export const mudancasObsoleto = (anterior, novo, quem, agora = new Date().toISOString()) =>
  ({ status: 'obsoleto', lanc: { ...anterior.lanc, obsoleto: { em: agora, por: quemNome(quem), novo: novo.id, rev: novo.lanc.rev } } });

/** Confere e monta o cancelamento. Devolve { erro } ou { mudancas }. */
export function cancelamento(f, motivo, quem, agora = new Date().toISOString()) {
  if (!ehRegistro(f)) return { erro: 'Só um registro lançado se cancela.' };
  if (f.lanc.cancelado) return { erro: 'Este registro já está cancelado.' };
  if (f.lanc.obsoleto) return { erro: 'Este registro já foi substituído por uma revisão nova: ele fica guardado como Obsoleto.' };
  const m = String(motivo || '').trim();
  if (m.length < MOTIVO_MINIMO) return { erro: `Escreva o motivo (pelo menos ${MOTIVO_MINIMO} letras).` };
  const c = { em: agora, por: quemNome(quem), porId: quemId(quem), motivo: m.slice(0, 300) };
  return { erro: '', mudancas: { status: 'cancelado', cancelado: true, motivo: c.motivo, lanc: { ...f.lanc, cancelado: c } } };
}

/** Arquivar e tirar do arquivado (o registro continua igual; só muda de aba na pasta). */
export const mudancasArquivar = (f, arquivar, quem, agora = new Date().toISOString()) =>
  ({ lanc: { ...f.lanc, arquivado: arquivar ? { em: agora, por: quemNome(quem) } : null } });

/** A ficha da cópia de "Nova revisão": rascunho comum nas abas de edição, lembrando de qual registro veio. */
export function fichaDaRevisao(f, quem, agora = new Date().toISOString(), id = novoId()) {
  const base = { ...f };
  for (const k of ['lanc', 'pastaNome', 'codigo', 'nuvem', 'conflitoDe', 'revisaoDe']) delete base[k];
  return { ...base, id, status: 'rascunho', cancelado: false, motivo: '', lixeiraEm: null, gravacao: 0, rev: (f.lanc.rev || 0) + 1,
    criadoEm: agora, criadoPor: quemNome(quem), criadoPorId: quemId(quem), alteradoEm: agora, alteradoPor: quemNome(quem), alteradoPorId: quemId(quem),
    revisaoDe: { id: f.id, numero: f.lanc.numero, pasta: f.lanc.pasta, pastaNome: f.lanc.pastaNome, rev: f.lanc.rev || 0 } };
}

/** Pode fazer "Nova revisão" deste registro? '' ou o motivo. Só do vigente, e uma revisão aberta por vez. */
export function bloqueioRevisao(fichas, f) {
  if (situacaoLanc(f) !== 'lancado') return f && f.lanc && f.lanc.cancelado ? 'Registro cancelado não ganha revisão.' : 'Só o registro vigente ganha revisão.';
  if (f.lanc.aguarda) return 'Este registro ainda espera o número: faça a revisão depois que ele chegar.'; /* v0.6.267 */
  const aberta = (fichas || []).find((x) => x.revisaoDe && x.revisaoDe.id === f.id && !x.lanc && x.status !== 'lixeira');
  return aberta ? `Já existe uma revisão em andamento: "${aberta.nome}".` : '';
}

/** O texto do selo do registro (faixa do topo e gaveta). */
export function textoDoSelo(f, dataHora = (t) => t) {
  const l = f.lanc, s = situacaoLanc(f);
  const base = `${numeroComRev(l)} · ${l.pastaNome} · lançado por ${l.por} em ${dataHora(l.em)}`;
  if (s === 'cancelado') return `Cancelado: ${base}. Motivo: ${l.cancelado.motivo}`;
  if (s === 'obsoleto') return `Obsoleto: ${base}. Substituído pela ${revTexto(l.obsoleto.rev)} em ${dataHora(l.obsoleto.em)}`;
  return `Registro lançado: ${base}`;
}

/** O histórico do registro para a gaveta. */
export function etapasDoRegistro(f, dataHora = (t) => t) {
  const l = f.lanc, e = [{ nome: 'Lançado', data: dataHora(l.em), quem: l.por, txt: numeroComRev(l) + ' em ' + l.pastaNome, feito: true }];
  for (const x of l.antigos || []) e.push({ nome: 'Número trocado', data: dataHora(x.em), quem: x.por, txt: 'Era ' + x.numero, feito: true }); /* v0.6.267 */
  if (l.aguarda) e.push({ nome: 'Aguardando número', data: '', quem: '', txt: 'Sai quando a internet voltar', feito: false }); else if (l.numeradoEm && !(l.antigos || []).length) e.push({ nome: 'Número recebido', data: dataHora(l.numeradoEm), quem: '', txt: l.numero, feito: true });
  if (l.arquivado) e.push({ nome: 'Arquivado', data: dataHora(l.arquivado.em), quem: l.arquivado.por, txt: '', feito: true });
  if (l.obsoleto) e.push({ nome: 'Obsoleto', data: dataHora(l.obsoleto.em), quem: l.obsoleto.por, txt: 'Substituído pela ' + revTexto(l.obsoleto.rev), feito: true });
  if (l.cancelado) e.push({ nome: 'Cancelado', data: dataHora(l.cancelado.em), quem: l.cancelado.por, txt: 'Motivo: ' + l.cancelado.motivo, feito: true });
  return e;
}
