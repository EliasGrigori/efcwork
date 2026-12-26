/* v0.6.279: a rota do documento ligado do Cwork ("#/documento/<id>/<aba>"), à parte para o App não carregar a tela dela sem precisar. */
export function rotaDoDocumento(rota) {
  const m = /^documento\/([^/]+)(?:\/(.+))?$/.exec(String(rota || ''));
  if (!m) return null;
  let aba = m[2] || '';
  try { aba = decodeURIComponent(aba); } catch { /* endereço torto: vale como veio */ }
  return { id: m[1], aba };
}
/** O documento que a rota pede. Quem só entra pelo documento ligado (ITEM 195) também vê "#/arq/<id>" assim. */
export function docDaRota(rota, login) {
  const d = rotaDoDocumento(rota);
  if (d) return d;
  return login && login.soDocumento && rota.startsWith('arq/') ? { id: rota.slice(4), aba: '' } : null;
}
