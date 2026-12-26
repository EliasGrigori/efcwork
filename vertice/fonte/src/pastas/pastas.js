/* Vértice Docs v0.6.182 (etapa 0.8.5a) · Pastas: o lugar dos lançamentos (registros).
   Decisões do Elias (25/10 e 11/12/2026):
   - Pastas iniciais: Treinamentos, Avaliação de Eficácia, Documentos Internos, Formulários, Fluxogramas; cada uma com Arquivados.
   - Principal (Admin) e Estrela (Editor) criam e renomeiam.
   - Pasta vazia: exclui com motivo (o motivo fica guardado). Com lançamentos: só arquivar (e reabrir depois).
   - Dentro do Cwork (com a lista pastas() dele): valem as pastas e as permissões do Cwork; criar e mudar pasta é no Cwork.
   A lista mora no aparelho (chave efcdocs:pastas). Dentro do Cwork, com a nuvem, quem salva (Administrador e Líder ★) vê também estas
   pastas próprias, iguais em todos os aparelhos (v0.6.268, juntarPastas.js).
   Parte sem tela (testada no node). */

export const CHAVE = 'efcdocs:pastas';
export const INICIAIS = [
  { id: 'p-tre', nome: 'Treinamentos', sigla: 'TRE' },
  { id: 'p-ave', nome: 'Avaliação de Eficácia', sigla: 'AVE' },
  { id: 'p-doc', nome: 'Documentos Internos', sigla: 'DOC' },
  { id: 'p-for', nome: 'Formulários', sigla: 'FOR' },
  { id: 'p-flu', nome: 'Fluxogramas', sigla: 'FLU' },
];
const QUEM_INICIAL = 'Vértice (pasta inicial)';
export const MOTIVO_MINIMO = 5;

const semAcento = (t) => String(t || '').normalize('NFD').replace(/[̀-ͯ]/g, '');
const chaveNome = (t) => semAcento(t).trim().toLowerCase().replace(/\s+/g, ' ');

/** A lista de começo (as 5 pastas iniciais). */
export function registroInicial(agora = '2026-10-25T12:00:00.000Z') { /* 25/10 (decisão das pastas iniciais), meio-dia: a mesma data em qualquer fuso */
  return { v: 1, pastas: INICIAIS.map((p) => ({ ...p, criadaEm: agora, criadaPor: QUEM_INICIAL, arquivada: null, excluida: null, eventos: [{ o: 'criada', em: agora, por: QUEM_INICIAL }] })) };
}

/** Confere o que veio do armazenamento: o que estiver estragado volta para o começo, sem quebrar a tela. */
export function normalizar(r) {
  if (!r || typeof r !== 'object' || !Array.isArray(r.pastas)) return registroInicial();
  const vistos = new Set();
  const pastas = r.pastas.filter((p) => p && typeof p.id === 'string' && p.id && typeof p.nome === 'string' && p.nome.trim() && !vistos.has(p.id) && vistos.add(p.id)).map((p) => ({
    id: p.id.slice(0, 40), nome: p.nome.trim().slice(0, 60), sigla: String(p.sigla || siglaSugerida(p.nome)).toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 5) || 'PST',
    criadaEm: String(p.criadaEm || ''), criadaPor: String(p.criadaPor || '').slice(0, 80),
    arquivada: p.arquivada && p.arquivada.em ? { em: String(p.arquivada.em), por: String(p.arquivada.por || '').slice(0, 80) } : null,
    excluida: p.excluida && p.excluida.em ? { em: String(p.excluida.em), por: String(p.excluida.por || '').slice(0, 80), motivo: String(p.excluida.motivo || '').slice(0, 300) } : null,
    eventos: Array.isArray(p.eventos) ? p.eventos.filter((e) => e && e.o && e.em).slice(-200) : [],
  }));
  return { v: 1, pastas };
}

export function lerRegistro(guarda = typeof localStorage !== 'undefined' ? localStorage : null) {
  try { const t = guarda && guarda.getItem(CHAVE); return t ? normalizar(JSON.parse(t)) : registroInicial(); } catch { return registroInicial(); }
}
export function gravarRegistro(r, guarda = typeof localStorage !== 'undefined' ? localStorage : null) {
  try { if (guarda) guarda.setItem(CHAVE, JSON.stringify(r)); return true; } catch { return false; }
}

/** Sigla sugerida para o número do lançamento (ex.: TRE-2026-0001): 3 letras da primeira palavra que conta. */
export function siglaSugerida(nome, usadas = []) {
  const pal = semAcento(nome).toUpperCase().replace(/[^A-Z0-9 ]/g, ' ').split(/\s+/).filter((w) => w && !['DE', 'DA', 'DO', 'DAS', 'DOS', 'E'].includes(w));
  const tem = new Set(usadas.map((s) => String(s).toUpperCase()));
  const base = (pal[0] || 'PST').slice(0, 3).padEnd(3, 'X');
  if (!tem.has(base)) return base;
  if (pal[1]) { const b2 = (pal[0][0] + pal[1].slice(0, 2)).padEnd(3, 'X'); if (!tem.has(b2)) return b2; }
  for (let i = 2; i < 100; i++) { const b = base + i; if (!tem.has(b)) return b; }
  return base;
}

export const vivas = (r) => r.pastas.filter((p) => !p.excluida);
export const abertas = (r) => vivas(r).filter((p) => !p.arquivada);
export const arquivadas = (r) => vivas(r).filter((p) => p.arquivada);
export const excluidas = (r) => r.pastas.filter((p) => p.excluida);

/** Os lançamentos de uma pasta (o id ou a pasta; a do Cwork mostra também os da pasta própria de mesmo nome: p.tambem). */
export const lancamentosDa = (fichas, qual) => { const ids = qual && typeof qual === 'object' ? [qual.id, ...(qual.tambem || [])] : [qual]; return (fichas || []).filter((f) => f && f.lanc && ids.includes(f.lanc.pasta)); };

/** Confere nome e sigla de uma pasta nova ou renomeada. Devolve o texto do erro ou ''. */
export function conferirPasta(r, { nome, sigla }, id = null, outras = []) { /* outras: as pastas do Cwork (v0.6.268) */
  const n = String(nome || '').trim();
  if (!n) return 'Digite o nome da pasta.';
  if (n.length > 60) return 'Use no máximo 60 letras no nome.';
  if (/[\\/:*?"<>|]/.test(n)) return 'Não use \\ / : * ? " < > | no nome.';
  if (vivas(r).some((p) => p.id !== id && chaveNome(p.nome) === chaveNome(n))) return 'Já existe uma pasta com esse nome.';
  if (outras.some((p) => chaveNome(p.nome) === chaveNome(n))) return 'O Cwork já tem uma pasta com esse nome.';
  const s = String(sigla || '').trim().toUpperCase();
  if (!/^[A-Z][A-Z0-9]{1,4}$/.test(s)) return 'A sigla tem de 2 a 5 letras ou números, começando por letra (ex.: TRE).';
  if (vivas(r).some((p) => p.id !== id && p.sigla === s)) return 'Essa sigla já é de outra pasta.';
  if (outras.some((p) => p.sigla === s)) return 'Essa sigla já é de uma pasta do Cwork.';
  return '';
}

const quemTx = (q) => String((q && q.nome) || (q && q.id) || 'neste aparelho').slice(0, 80);
const trocar = (r, id, fazer) => ({ ...r, pastas: r.pastas.map((p) => (p.id === id ? fazer(p) : p)) });
const achar = (r, id) => r.pastas.find((p) => p.id === id && !p.excluida);
const novoIdPasta = (r, agora) => { let id; let i = 0; do { id = 'p' + Date.parse(agora).toString(36) + (i ? i.toString(36) : ''); i++; } while (r.pastas.some((p) => p.id === id)); return id; };

/** Cria uma pasta. Devolve { r, erro, id }. */
export function criarPasta(r, dados, quem, agora = new Date().toISOString(), outras = []) {
  const erro = conferirPasta(r, dados, null, outras);
  if (erro) return { r, erro };
  const id = novoIdPasta(r, agora), por = quemTx(quem);
  const p = { id, nome: String(dados.nome).trim(), sigla: String(dados.sigla).trim().toUpperCase(), criadaEm: agora, criadaPor: por, arquivada: null, excluida: null, eventos: [{ o: 'criada', em: agora, por }] };
  return { r: { ...r, pastas: [...r.pastas, p] }, erro: '', id };
}

/** Renomeia (nome e sigla). A sigla dos lançamentos já feitos não muda: o número fica como foi dado. */
export function renomearPasta(r, id, dados, quem, agora = new Date().toISOString(), outras = []) {
  const p = achar(r, id);
  if (!p) return { r, erro: 'Essa pasta não existe mais.' };
  const erro = conferirPasta(r, dados, id, outras);
  if (erro) return { r, erro };
  const nome = String(dados.nome).trim(), sigla = String(dados.sigla).trim().toUpperCase();
  if (nome === p.nome && sigla === p.sigla) return { r, erro: '' };
  const ev = { o: 'renomeada', em: agora, por: quemTx(quem), de: p.nome + ' (' + p.sigla + ')', para: nome + ' (' + sigla + ')' };
  return { r: trocar(r, id, (x) => ({ ...x, nome, sigla, eventos: [...x.eventos, ev] })), erro: '' };
}

/** Arquiva: a pasta sai da lista principal e não recebe lançamento novo; o que tem dentro fica guardado, só para ler. */
export function arquivarPasta(r, id, quem, agora = new Date().toISOString()) {
  const p = achar(r, id);
  if (!p) return { r, erro: 'Essa pasta não existe mais.' };
  if (p.arquivada) return { r, erro: 'Essa pasta já está arquivada.' };
  const por = quemTx(quem);
  return { r: trocar(r, id, (x) => ({ ...x, arquivada: { em: agora, por }, eventos: [...x.eventos, { o: 'arquivada', em: agora, por }] })), erro: '' };
}

export function reabrirPasta(r, id, quem, agora = new Date().toISOString()) {
  const p = achar(r, id);
  if (!p) return { r, erro: 'Essa pasta não existe mais.' };
  if (!p.arquivada) return { r, erro: '' };
  const por = quemTx(quem);
  return { r: trocar(r, id, (x) => ({ ...x, arquivada: null, eventos: [...x.eventos, { o: 'reaberta', em: agora, por }] })), erro: '' };
}

/** Exclui só pasta vazia (nenhum lançamento, nem cancelado), com motivo. A pasta some das listas, mas fica guardada com o motivo. */
export function excluirPasta(r, id, motivo, quem, nLancamentos, agora = new Date().toISOString()) {
  const p = achar(r, id);
  if (!p) return { r, erro: 'Essa pasta não existe mais.' };
  if (nLancamentos > 0) return { r, erro: 'Esta pasta tem lançamentos: ela não pode ser excluída, só arquivada.' };
  const m = String(motivo || '').trim();
  if (m.length < MOTIVO_MINIMO) return { r, erro: `Escreva o motivo (pelo menos ${MOTIVO_MINIMO} letras).` };
  const por = quemTx(quem);
  return { r: trocar(r, id, (x) => ({ ...x, excluida: { em: agora, por, motivo: m.slice(0, 300) }, eventos: [...x.eventos, { o: 'excluida', em: agora, por, motivo: m.slice(0, 300) }] })), erro: '' };
}

/* ---------- Dentro do Cwork ----------
   login.pastas = [{ nome, ler, editar, salvar }] (Administração › Pastas do Vértice). Sem a lista, valem as do aparelho. */
export const idDoCwork = (nome) => 'cw:' + nome;
export function pastasDoCwork(login) {
  if (!login || !Array.isArray(login.pastas) || !login.pastas.length) return null;
  const usadas = [];
  return login.pastas.filter((x) => x && x.nome && x.ler).map((x) => {
    const sigla = siglaSugerida(x.nome, usadas); usadas.push(sigla);
    return { id: idDoCwork(x.nome), nome: x.nome, sigla, doCwork: true, salvar: !!x.salvar, editar: !!x.editar, criadaEm: '', criadaPor: 'Cwork', arquivada: null, excluida: null, eventos: [] };
  });
}

/** As pastas que esta pessoa vê agora: { lista, doCwork }. */
export function pastasEmVigor(r, login) {
  const cw = pastasDoCwork(login);
  if (cw && login.proprias) { /* v0.6.268: as 5 do Cwork e as próprias; a própria com o nome de uma do Cwork (Formulários, Fluxogramas) aparece dentro dela */
    const donas = new Map(cw.map((p) => [chaveNome(p.nome), p])), minhas = (l) => l.filter((p) => !donas.has(chaveNome(p.nome))).map((p) => ({ ...p, propria: true }));
    for (const p of vivas(r)) { const c = donas.get(chaveNome(p.nome)); if (c) c.tambem = [...(c.tambem || []), p.id]; }
    return { lista: [...cw, ...minhas(abertas(r))], arquivadas: minhas(arquivadas(r)), excluidas: minhas(excluidas(r)), doCwork: true, proprias: true };
  }
  return cw ? { lista: cw, arquivadas: [], excluidas: [], doCwork: true } : { lista: abertas(r), arquivadas: arquivadas(r), excluidas: excluidas(r), doCwork: false };
}

const NOME_EVENTO = { criada: 'Criada', renomeada: 'Renomeada', arquivada: 'Arquivada', reaberta: 'Reaberta', excluida: 'Excluída' };
/** O histórico da pasta para a gaveta (a linha do tempo da família). */
export const etapasDaPasta = (p, data = (t) => t) => p.eventos.map((e) => ({ nome: NOME_EVENTO[e.o] || e.o, data: data(e.em), quem: e.por, txt: e.o === 'renomeada' ? `${e.de} para ${e.para}` : e.motivo ? 'Motivo: ' + e.motivo : '', feito: true }));
