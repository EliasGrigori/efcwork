/* Vértice Docs · Planilha (v0.6.240): Revisão › Proteger, como no Excel: Proteger Pasta de Trabalho (a estrutura das abas) e Permitir
   Edição de Intervalos (áreas que continuam livres, ou que pedem senha, quando a aba está protegida).
   A senha nunca é guardada: fica só o resultado embaralhado como o Excel faz (SHA-512, sal aleatório, 100.000 voltas).
   Modelo: conteudo.protPasta = { a: { algorithmName, hashValue, saltValue, spinCount } | { password } | {} , j?: 1 (janelas) }
           aba.inter = [{ n: 'Nome', fx: 'B2:C5 E1', a?: {senha embaralhada}, sd?: 'descritor do Windows' }] */
import { chave, lerChave, lerEnderecoCaixa, normalFaixa, textoFaixa, dentro, MAX_COL, MAX_LIN } from './ref.js';
import { bloqueioDaProtecao, celulaLivre, conferirSenha } from './dados.js';
import { moverFaixa } from './regras.js';
import { atributos, escapar, tags } from './xlsx/xml.js';

export const VOLTAS = 100000;
export const temSenha = (a) => !!(a && (a.hashValue || a.password));
/** os campos da senha da pasta (do Excel ou do .ods), ou null */
export const senhaDaPasta = (c) => { const p = c.protPasta; return !p ? null : temSenha(p.a) ? p.a : p.ods || null; };

/** a senha embaralhada como o Excel 2013 em diante guarda (vazia: sem senha) */
export async function embaralharSenha(senha, voltas = VOLTAS) {
  if (!senha) return {}; const sub = globalThis.crypto && globalThis.crypto.subtle; if (!sub) throw new Error('Este navegador não tem como embaralhar a senha.');
  const sal = globalThis.crypto.getRandomValues(new Uint8Array(16)), pw = new Uint8Array(senha.length * 2); for (let i = 0; i < senha.length; i++) { const n = senha.charCodeAt(i); pw[2 * i] = n & 255; pw[2 * i + 1] = n >> 8; }
  const ini = new Uint8Array(16 + pw.length); ini.set(sal); ini.set(pw, 16); let h = new Uint8Array(await sub.digest('SHA-512', ini)); const b = new Uint8Array(68);
  for (let i = 0; i < voltas; i++) { b.set(h); b[64] = i & 255; b[65] = (i >> 8) & 255; b[66] = (i >> 16) & 255; b[67] = i >>> 24; h = new Uint8Array(await sub.digest('SHA-512', b)); }
  const b64 = (u) => btoa(String.fromCharCode(...u)); return { algorithmName: 'SHA-512', hashValue: b64(h), saltValue: b64(sal), spinCount: String(voltas) };
}
export { conferirSenha };

/* ---------- pasta de trabalho ---------- */
export const pastaProtegida = (c) => !!(c && c.protPasta);
export const AVISO_PASTA = 'A pasta de trabalho está protegida: não dá para criar, excluir, renomear, mover, copiar nem esconder abas. Para mexer: Revisão › Proteger Pasta de Trabalho.';
/** as mudanças mexem na estrutura das abas? null (pode) ou o motivo */
export function bloqueioDaPasta(c, mud) {
  if (!pastaProtegida(c)) return null;
  for (const [k, v] of Object.entries(mud)) {
    if (k === 'conteudo.ordem' && (v.length !== c.ordem.length || v.some((x, i) => x !== c.ordem[i]))) return AVISO_PASTA;
    const m = /^conteudo\.abas\.([^.]+)(?:\.(nome|oculta|cor))?$/.exec(k); if (!m) continue; const a = c.abas[m[1]];
    if (m[2] ? !a || a[m[2]] !== v : !a || !v || a.nome !== v.nome || a.oculta !== v.oculta || a.cor !== v.cor) return AVISO_PASTA;
  }
  return null;
}

/* ---------- intervalos ---------- */
const guardadas = new WeakMap();
/** as áreas de um intervalo ("B2:C5 E1") */
export function areasDe(iv) { let r = guardadas.get(iv); if (!r) { r = String(iv.fx || '').split(/[\s;,]+/).filter(Boolean).map((t) => lerEnderecoCaixa(t.replace(/\$/g, ''))).filter(Boolean).map((e) => normalFaixa(e)); guardadas.set(iv, r); } return r; }
/** lê o que foi digitado em "Células": → { fx } ou { erro } */
export function lerAreas(t) {
  const out = []; for (const p of String(t || '').replace(/^=/, '').split(/[\s;,]+/).filter(Boolean)) { const e = lerEnderecoCaixa(p.replace(/\$/g, '')); if (!e || e.aba) return { erro: `"${p}" não é uma área desta aba.` }; const f = normalFaixa(e); if (f.l2 >= MAX_LIN || f.c2 >= MAX_COL) return { erro: `"${p}" sai da planilha.` }; out.push(textoFaixa(f)); }
  return out.length ? { fx: out.join(' ') } : { erro: 'Diga as células, por exemplo B2:B20.' };
}
/* intervalos que a pessoa já abriu com a senha: valem até fechar o arquivo ou proteger a aba de novo (nada disso é gravado) */
const ABERTOS = new Set(); const idDe = (abaId, iv) => `${abaId}|${iv.n}|${(iv.a && (iv.a.hashValue || iv.a.password)) || ''}`;
export const abrirIntervalo = (abaId, iv) => ABERTOS.add(idDe(abaId, iv));
export const fecharIntervalos = (abaId) => { for (const k of [...ABERTOS]) if (!abaId || k.startsWith(abaId + '|')) ABERTOS.delete(k); };
/** o intervalo do Windows (só alguns usuários) não dá para conferir aqui: só a senha abre */
const livreJa = (abaId, iv) => (!temSenha(iv.a) && !iv.sd) || ABERTOS.has(idDe(abaId, iv));
const cobre = (c, abaId, k, todos) => { const a = c.abas[abaId]; if (!a || !a.inter) return false; const p = lerChave(k); return !!p && a.inter.some((iv) => (todos ? temSenha(iv.a) || livreJa(abaId, iv) : livreJa(abaId, iv)) && areasDe(iv).some((f) => dentro(f, p.l, p.c))); };
/* ---------- o que continua permitido com a aba protegida (v0.6.242; os 15 itens do Excel) ---------- */
/** [atributo do arquivo, nome na janela, true = já vem marcado]. No arquivo "0" é permitido, menos nos dois de selecionar e nos dois últimos ("1" = proibido). */
export const PERMISSOES = [
  ['selectLockedCells', 'Selecionar células bloqueadas', true], ['selectUnlockedCells', 'Selecionar células desbloqueadas', true], ['formatCells', 'Formatar células'], ['formatColumns', 'Formatar colunas'], ['formatRows', 'Formatar linhas'],
  ['insertColumns', 'Inserir colunas'], ['insertRows', 'Inserir linhas'], ['insertHyperlinks', 'Inserir links'], ['deleteColumns', 'Excluir colunas'], ['deleteRows', 'Excluir linhas'], ['sort', 'Classificar'],
  ['autoFilter', 'Usar o filtro', true], ['pivotTables', 'Usar tabela dinâmica'], ['objects', 'Editar objetos'], ['scenarios', 'Editar cenários'],
];
const PROIBE = new Set(['selectLockedCells', 'selectUnlockedCells', 'objects', 'scenarios']), sim = (v) => v === '1' || v === 'true';
/** a aba protegida deixa fazer isto? (prot = 1 é a proteção antiga do Vértice: só as células liberadas, o filtro e a seleção) */
export function pode(aba, qual) { const p = aba && aba.prot; if (!p) return true; const a = p.a; if (!a) return qual === 'autoFilter' || qual.startsWith('select'); return PROIBE.has(qual) ? !sim(a[qual]) : a[qual] != null && !sim(a[qual]); }
/** a lista marcada na janela → atributos do arquivo (só o que foge do padrão do Excel) */
export const atributosDe = (marcados) => Object.fromEntries(PERMISSOES.map(([k]) => (PROIBE.has(k) ? (marcados.has(k) ? null : [k, '1']) : marcados.has(k) ? [k, '0'] : null)).filter(Boolean));
export const permitidas = (aba) => PERMISSOES.filter(([k]) => pode(aba, k));

/* inserir e excluir linhas ou colunas: operacoes.js marca as mudanças dele aqui */
export const ESTRUTURAS = new WeakMap();
const semX = (x, campos) => { const o = { ...(x || {}) }; for (const k of campos) delete o[k]; return JSON.stringify(o, Object.keys(o).sort()); };
/** tira das mudanças o que a proteção permite; { motivo } quando a operação inteira não pode */
function peneirar(c, mud, opc) {
  const est = ESTRUTURAS.get(mud);
  if (est) {
    const aba = c.abas[est.abaId]; if (!aba || !aba.prot) return { mud: {} }; /* as fórmulas das outras abas só acompanham, mesmo protegidas (como no Excel) */
    const l = est.eixo === 'l', ex = est.n < 0; if (!pode(aba, (ex ? 'delete' : 'insert') + (l ? 'Rows' : 'Columns'))) return { motivo: `Esta aba está protegida e não deixa ${ex ? 'excluir' : 'inserir'} ${l ? 'linhas' : 'colunas'}.` };
    if (ex) for (const k in aba.cel) { const p = lerChave(k), q = p && (l ? p.l : p.c), x = aba.cel[k]; if (q >= est.i && q < est.i - est.n && (x.v != null || x.f != null) && !celulaLivre(c, x) && !cobre(c, est.abaId, k)) return { motivo: `Não dá para excluir: ${k} está bloqueada. Com a aba protegida, só saem ${l ? 'linhas' : 'colunas'} com todas as células liberadas.` }; }
    return { mud: {} };
  }
  if (!Object.values(c.abas).some((a) => a.prot && a.prot.a)) return { mud };
  const out = {}, est2 = mud['conteudo.estilos'] || c.estilos, lib = (x) => !!(x && x.s && est2[x.s] && est2[x.s].lib);
  for (const [cam, v] of Object.entries(mud)) {
    const m = /^conteudo\.abas\.([^.]+)\.([^.]+)(?:\.(.+))?$/.exec(cam), aba = m && c.abas[m[1]]; if (!aba || !aba.prot || !aba.prot.a) { out[cam] = v; continue; }
    const campo = m[2], p = (q) => pode(aba, q);
    if ((campo === 'fil' || campo === 'ocF') && !p('autoFilter')) return { motivo: 'Esta aba está protegida e não deixa usar o filtro.' };
    if (((campo === 'larg' || campo === 'ocC') && p('formatColumns')) || ((campo === 'alt' || campo === 'ocL') && p('formatRows')) || (campo === 'cf' && p('formatCells')) || ((campo === 'objs' || campo === 'com') && p('objects')) || (campo === 'cen' && p('scenarios'))) continue;
    if (opc && opc.din && p('pivotTables')) continue;
    if (campo !== 'cel' || (!p('formatCells') && !p('insertHyperlinks'))) { out[cam] = v; continue; }
    const soIsso = (a, b) => { const muda = []; if (p('formatCells')) muda.push('s'); if (p('insertHyperlinks')) muda.push('lk', ...(p('formatCells') ? [] : ['s'])); return lib(b) === !!celulaLivre(c, a) && semX(a, muda) === semX(b, muda); };
    if (m[3]) { if (!soIsso(aba.cel[m[3]], v)) out[cam] = v; continue; }
    const novo = { ...(v || {}) }; for (const k of new Set([...Object.keys(aba.cel), ...Object.keys(novo)])) if (aba.cel[k] !== novo[k] && soIsso(aba.cel[k], novo[k])) { if (aba.cel[k] === undefined) delete novo[k]; else novo[k] = aba.cel[k]; } out[cam] = novo;
  }
  return { mud: out };
}
/** a proteção da aba, contando o que ela permite e os intervalos. opc: { rotulo, din }. → null | { motivo, intervalo? } (intervalo: abre com a senha dele) */
export function bloqueioDaAba(c, mud0, opc) {
  if (opc && opc.rotulo === 'Classificar') for (const cam of Object.keys(mud0)) { const m = /^conteudo\.abas\.([^.]+)\.cel/.exec(cam), a = m && c.abas[m[1]]; if (a && a.prot && a.prot.a && !pode(a, 'sort')) return { motivo: 'Esta aba está protegida e não deixa classificar.' }; }
  const r = peneirar(c, mud0, opc); if (r.motivo) return r; const mud = r.mud;
  const motivo = bloqueioDaProtecao(c, mud, (id, k) => cobre(c, id, k)); if (!motivo) return null; if (!Object.values(c.abas).some((a) => a.prot && a.inter) || bloqueioDaProtecao(c, mud, (id, k) => cobre(c, id, k, true))) return { motivo };
  for (const [cam, v] of Object.entries(mud)) { const m = /^conteudo\.abas\.([^.]+)\.cel(?:\.(.+))?$/.exec(cam), a = m && c.abas[m[1]]; if (!a || !a.prot || !a.inter) continue; const ks = m[2] ? [m[2]] : Object.keys({ ...a.cel, ...v }).filter((k) => a.cel[k] !== (v || {})[k]);
    for (const k of ks) if (bloqueioDaProtecao(c, { [`conteudo.abas.${m[1]}.cel.${k}`]: 1 }, (id, q) => cobre(c, id, q))) { const p = lerChave(k), iv = a.inter.find((q) => temSenha(q.a) && areasDe(q).some((f) => dentro(f, p.l, p.c))); if (iv) return { motivo, intervalo: iv, abaId: m[1] }; } }
  return { motivo };
}
/** as áreas andam com as linhas e colunas (inserir e excluir) */
export function moverIntervalos(lista, eixo, i, n) { const l = lista.map((iv) => { const fx = areasDe(iv).map((f) => moverFaixa(f, eixo, i, n)).filter(Boolean).map(textoFaixa).join(' '); return fx === iv.fx ? iv : fx ? { ...iv, fx } : null; }).filter(Boolean); return l.length ? l : undefined; }

/* ---------- .xls e .ods (v0.6.242) ---------- */
const BITS = ['objects', 'scenarios', 'formatCells', 'formatColumns', 'formatRows', 'insertColumns', 'insertRows', 'insertHyperlinks', 'deleteColumns', 'deleteRows', 'selectLockedCells', 'sort', 'autoFilter', 'pivotTables', 'selectUnlockedCells'];
/** os bits do .xls (1 = permitido), ou os dois registros antigos (objetos e cenários), e a senha de 16 bits → atributos do .xlsx */
export const protDoXls = ({ bits, obj, cen, senha }) => ({ a: { ...(senha ? { password: senha.toString(16).toUpperCase().padStart(4, '0') } : {}), ...(bits != null ? atributosDe(new Set(BITS.filter((_, i) => bits & (1 << i)))) : { ...(obj ? { objects: '1' } : {}), ...(cen ? { scenarios: '1' } : {}) }) } });
/** a senha do .ods: { d, k } (null se não tem) */
export const senhaDoOds = (k, d) => (k ? { k, d: /legacy-hash-excel/.test(d) ? 'excel' : /sha256/i.test(d) ? 'sha256' : /sha1/i.test(d) || !d ? 'sha1' : 'outra' } : null);

/* ---------- .xlsx ---------- */
const CAMPOS = ['algorithmName', 'hashValue', 'saltValue', 'spinCount', 'password'], at = (k, v) => ` ${k}="${escapar(String(v), true)}"`;
export function xmlDosIntervalos(aba) { const l = (aba.inter || []).filter((iv) => iv && iv.n && iv.fx); return l.length ? `<protectedRanges>${l.map((iv) => `<protectedRange${CAMPOS.filter((k) => iv.a && iv.a[k]).map((k) => at(k, iv.a[k])).join('')}${at('sqref', iv.fx)}${at('name', iv.n)}${iv.sd ? at('securityDescriptor', iv.sd) : ''}/>`).join('')}</protectedRanges>` : ''; }
export function lerIntervalos(xml) { const m = /<protectedRanges\b[^>]*>([\s\S]*?)<\/protectedRanges>/.exec(xml); if (!m) return []; return tags(m[1], 'protectedRange').map(({ a }) => { const s = Object.fromEntries(CAMPOS.filter((k) => a[k]).map((k) => [k, String(a[k])])), r = lerAreas(a.sqref); return r.fx && a.name ? { n: String(a.name), fx: r.fx, ...(temSenha(s) ? { a: s } : {}), ...(a.securityDescriptor ? { sd: String(a.securityDescriptor) } : {}) } : null; }).filter(Boolean); }
const PASTA = { workbookAlgorithmName: 'algorithmName', workbookHashValue: 'hashValue', workbookSaltValue: 'saltValue', workbookSpinCount: 'spinCount', workbookPassword: 'password' };
export function xmlDaPasta(c) { const p = c.protPasta; if (!p) return ''; const a = p.a || {}; return `<workbookProtection${Object.entries(PASTA).filter(([, k]) => a[k]).map(([x, k]) => at(x, a[k])).join('')} lockStructure="1"${p.j ? ' lockWindows="1"' : ''}/>`; }
export function lerPasta(wb) { const m = /<workbookProtection\b([^>]*?)\/?>/.exec(wb); if (!m) return null; const a = atributos(m[1]), sim = (v) => v === '1' || v === 'true'; if (!sim(a.lockStructure)) return null; const s = {}; for (const [x, k] of Object.entries(PASTA)) if (a[x]) s[k] = String(a[x]); return { ...(temSenha(s) ? { a: s } : {}), ...(sim(a.lockWindows) ? { j: 1 } : {}) }; }
/** selecionar com a aba protegida: a célula pedida, a próxima livre na mesma direção, ou null (fica onde está). usado = { l, c } últimos com algo */
export function celulaQuePode(c, abaId, de, l, col, usado) {
  const aba = c.abas[abaId]; if (!aba.prot || !aba.prot.a) return { l, c: col }; const tr = pode(aba, 'selectLockedCells'), li = pode(aba, 'selectUnlockedCells'); if (tr && li) return { l, c: col };
  if (!tr && !li) return null; const livre = (a, b) => { const k = chave(a, b); return celulaLivre(c, aba.cel[k]) || cobre(c, abaId, k, true); }, ok = (a, b) => (livre(a, b) ? li : tr); if (ok(l, col)) return { l, c: col };
  const dl = Math.sign(l - de.l), dc = Math.sign(col - de.c); if (Math.abs(l - de.l) + Math.abs(col - de.c) !== 1) return null;
  for (let a = l, b = col; a >= 0 && b >= 0 && a <= usado.l && b <= usado.c; a += dl, b += dc) if (ok(a, b)) return { l: a, c: b };
  /* acabou a linha ou a coluna: segue na próxima, como o Tab do formulário */
  for (let a = de.l; dc > 0 && a <= usado.l; a++) for (let b = a === de.l ? de.c + 1 : 0; b <= usado.c; b++) if (ok(a, b)) return { l: a, c: b };
  return null;
}
