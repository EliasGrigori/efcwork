/* Vértice Docs · Documento (v0.6.132, 0.7.3b): os formatos da janela Data e Hora (os do Word em português) e o código do campo DATE */
const MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
const DIAS = ['domingo', 'segunda-feira', 'terça-feira', 'quarta-feira', 'quinta-feira', 'sexta-feira', 'sábado'];
export const FORMATOS_DATA = ['dd/MM/yyyy', "dddd, d 'de' MMMM 'de' yyyy", "d 'de' MMMM 'de' yyyy", 'dd/MM/yy', 'yyyy-MM-dd', 'd-MMM-yy', 'dd.MM.yyyy', 'd MMM. yyyy', "MMMM 'de' yy", 'MMM-yy', 'dd/MM/yyyy HH:mm', 'dd/MM/yyyy HH:mm:ss', 'HH:mm', 'HH:mm:ss'];
const dois = (n) => String(n).padStart(2, '0');
/** a data no código do Word (o mesmo do \@ do campo DATE): d, dd, ddd, dddd, M a MMMM, yy, yyyy, H, HH, h, hh, m, mm, s, ss e 'texto' */
export function formatarData(d, fmt) {
  const T = {
    dddd: () => DIAS[d.getDay()], ddd: () => DIAS[d.getDay()].slice(0, 3), dd: () => dois(d.getDate()), d: () => String(d.getDate()),
    MMMM: () => MESES[d.getMonth()], MMM: () => MESES[d.getMonth()].slice(0, 3), MM: () => dois(d.getMonth() + 1), M: () => String(d.getMonth() + 1),
    yyyy: () => String(d.getFullYear()), yy: () => dois(d.getFullYear() % 100),
    HH: () => dois(d.getHours()), H: () => String(d.getHours()), hh: () => dois(d.getHours() % 12 || 12), h: () => String(d.getHours() % 12 || 12),
    mm: () => dois(d.getMinutes()), m: () => String(d.getMinutes()), ss: () => dois(d.getSeconds()), s: () => String(d.getSeconds()),
  };
  return String(fmt).replace(/'([^']*)'|dddd|ddd|dd|d|MMMM|MMM|MM|M|yyyy|yy|HH|H|hh|h|mm|m|ss|s/g, (x, lit) => (lit !== undefined ? lit : T[x]()));
}
