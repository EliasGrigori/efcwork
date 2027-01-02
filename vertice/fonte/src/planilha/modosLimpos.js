/* Vértice Docs · Planilha (v0.6.340): os Modos de Exibição Personalizados que vieram de arquivo ou do aparelho: só o que se entende. */
export const nomeLimpo = (t) => String(t || '').replace(/\s+/g, ' ').trim().slice(0, 60);
export const novoGuid = () => { const h = Array.from({ length: 32 }, () => Math.floor(Math.random() * 16).toString(16)).join('').toUpperCase(); return `{${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}}`; };
/** o que veio de arquivo ou de colar: só o que se entende */
export function limparModos(c) { if (!Array.isArray(c.modos)) return undefined; const l = c.modos.filter((m) => m && /^m\d+$/.test(m.id) && typeof m.nome === 'string' && m.nome.trim()).slice(0, 40).map((m) => ({ id: m.id, nome: nomeLimpo(m.nome), guid: /^\{[0-9A-Fa-f-]{36}\}$/.test(m.guid) ? m.guid : novoGuid(), aba: m.aba, ...(m.imp ? { imp: 1 } : {}), ...(m.oc ? { oc: 1 } : {}) })); return l.length ? l : undefined; }
