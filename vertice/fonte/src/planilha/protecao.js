/* Vértice Docs · Planilha (v0.6.240): Revisão › Proteger, como no Excel: Proteger Pasta de Trabalho (a estrutura das abas) e Permitir
   Edição de Intervalos (áreas que continuam livres, ou que pedem senha, quando a aba está protegida).
   A senha nunca é guardada: fica só o resultado embaralhado como o Excel faz (SHA-512, sal aleatório, 100.000 voltas).
   Modelo: conteudo.protPasta = { a: { algorithmName, hashValue, saltValue, spinCount } | { password } | {} , j?: 1 (janelas) }
           aba.inter = [{ n: 'Nome', fx: 'B2:C5 E1', a?: {senha embaralhada}, sd?: 'descritor do Windows' }] */
import { lerChave, lerEnderecoCaixa, normalFaixa, textoFaixa, dentro, MAX_COL, MAX_LIN } from './ref.js';
import { bloqueioDaProtecao, conferirSenha } from './dados.js';
import { moverFaixa } from './regras.js';
import { atributos, escapar, tags } from './xlsx/xml.js';

export const VOLTAS = 100000;
export const temSenha = (a) => !!(a && (a.hashValue || a.password));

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
/** a proteção da aba, contando os intervalos. → null | { motivo, intervalo? } (intervalo: abre com a senha dele) */
export function bloqueioDaAba(c, mud) {
  const motivo = bloqueioDaProtecao(c, mud, (id, k) => cobre(c, id, k)); if (!motivo) return null; if (!Object.values(c.abas).some((a) => a.prot && a.inter) || bloqueioDaProtecao(c, mud, (id, k) => cobre(c, id, k, true))) return { motivo };
  for (const [cam, v] of Object.entries(mud)) { const m = /^conteudo\.abas\.([^.]+)\.cel(?:\.(.+))?$/.exec(cam), a = m && c.abas[m[1]]; if (!a || !a.prot || !a.inter) continue; const ks = m[2] ? [m[2]] : Object.keys({ ...a.cel, ...v }).filter((k) => a.cel[k] !== (v || {})[k]);
    for (const k of ks) if (bloqueioDaProtecao(c, { [`conteudo.abas.${m[1]}.cel.${k}`]: 1 }, (id, q) => cobre(c, id, q))) { const p = lerChave(k), iv = a.inter.find((q) => temSenha(q.a) && areasDe(q).some((f) => dentro(f, p.l, p.c))); if (iv) return { motivo, intervalo: iv, abaId: m[1] }; } }
  return { motivo };
}
/** as áreas andam com as linhas e colunas (inserir e excluir) */
export function moverIntervalos(lista, eixo, i, n) { const l = lista.map((iv) => { const fx = areasDe(iv).map((f) => moverFaixa(f, eixo, i, n)).filter(Boolean).map(textoFaixa).join(' '); return fx === iv.fx ? iv : fx ? { ...iv, fx } : null; }).filter(Boolean); return l.length ? l : undefined; }

/* ---------- .xlsx ---------- */
const CAMPOS = ['algorithmName', 'hashValue', 'saltValue', 'spinCount', 'password'], at = (k, v) => ` ${k}="${escapar(String(v), true)}"`;
export function xmlDosIntervalos(aba) { const l = (aba.inter || []).filter((iv) => iv && iv.n && iv.fx); return l.length ? `<protectedRanges>${l.map((iv) => `<protectedRange${CAMPOS.filter((k) => iv.a && iv.a[k]).map((k) => at(k, iv.a[k])).join('')}${at('sqref', iv.fx)}${at('name', iv.n)}${iv.sd ? at('securityDescriptor', iv.sd) : ''}/>`).join('')}</protectedRanges>` : ''; }
export function lerIntervalos(xml) { const m = /<protectedRanges\b[^>]*>([\s\S]*?)<\/protectedRanges>/.exec(xml); if (!m) return []; return tags(m[1], 'protectedRange').map(({ a }) => { const s = Object.fromEntries(CAMPOS.filter((k) => a[k]).map((k) => [k, String(a[k])])), r = lerAreas(a.sqref); return r.fx && a.name ? { n: String(a.name), fx: r.fx, ...(temSenha(s) ? { a: s } : {}), ...(a.securityDescriptor ? { sd: String(a.securityDescriptor) } : {}) } : null; }).filter(Boolean); }
const PASTA = { workbookAlgorithmName: 'algorithmName', workbookHashValue: 'hashValue', workbookSaltValue: 'saltValue', workbookSpinCount: 'spinCount', workbookPassword: 'password' };
export function xmlDaPasta(c) { const p = c.protPasta; if (!p) return ''; const a = p.a || {}; return `<workbookProtection${Object.entries(PASTA).filter(([, k]) => a[k]).map(([x, k]) => at(x, a[k])).join('')} lockStructure="1"${p.j ? ' lockWindows="1"' : ''}/>`; }
export function lerPasta(wb) { const m = /<workbookProtection\b([^>]*?)\/?>/.exec(wb); if (!m) return null; const a = atributos(m[1]), sim = (v) => v === '1' || v === 'true'; if (!sim(a.lockStructure)) return null; const s = {}; for (const [x, k] of Object.entries(PASTA)) if (a[x]) s[k] = String(a[x]); return { ...(temSenha(s) ? { a: s } : {}), ...(sim(a.lockWindows) ? { j: 1 } : {}) }; }
