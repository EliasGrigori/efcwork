/* v0.6.265: a mensagem de erro que a pessoa lê. As do próprio app já vêm em português; as do navegador ("Offset is outside the bounds
   of the DataView", "Cannot read properties of undefined") viram a frase clara de quem chamou. */
const NOMES = /^(?:Type|Range|Reference|Syntax|URI)Error$|^(?:Data|InvalidState|Encoding|NotReadable|NotSupported|Operation|Unknown)Error$/, INGLES = /\b(?:is not|cannot|can't|could not|undefined|unexpected|invalid|outside|bounds|failed|exceeded|call stack|out of memory|not found|the )\b/i;
export function erroClaro(e, frase) { const m = String((e && e.message) || (typeof e === 'string' ? e : '') || '').trim(); return !m || (e && NOMES.test(e.name || '')) || INGLES.test(m) ? frase : m; }
