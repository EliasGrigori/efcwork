/* v0.6.265: a mensagem de erro que a pessoa lê. As do próprio app já vêm em português; as do navegador ("Offset is outside the bounds
   of the DataView", "Cannot read properties of undefined") viram a frase clara de quem chamou. */
const NOMES = /^(?:Type|Range|Reference|Syntax|URI)Error$|^(?:Data|InvalidState|Encoding|NotReadable|NotSupported|Operation|Unknown)Error$/, INGLES = /\b(?:is not|cannot|can't|could not|undefined|unexpected|invalid|outside|bounds|failed|exceeded|call stack|out of memory|not found|the )\b/i;
export function erroClaro(e, frase) { const m = String((e && e.message) || (typeof e === 'string' ? e : '') || '').trim(); return !m || (e && NOMES.test(e.name || '')) || INGLES.test(m) ? frase : m; }
/** v0.6.276: o navegador recusou gravar por falta de espaço */
export const semEspaco = (e) => !!e && (/^(QuotaExceeded|NS_ERROR_DOM_QUOTA_REACHED|FILE_ERROR_NO_SPACE)/.test(e.name || '') || /quota|full disk|disk (?:is )?full|no space/i.test(e.message || ''));
export const SEM_ESPACO = 'O aparelho está sem espaço para guardar o arquivo. Libere espaço (apague arquivos que não usa ou esvazie a lixeira do Vértice) e tente de novo.';
