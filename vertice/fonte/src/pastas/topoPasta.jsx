/* Vértice Docs v0.6.223 (0.8.20) · a barra de cima numa pasta aberta: o caminho "Organizar / Pastas / <nome>" no PC e o nome da pasta
   no celular (antes ficava só "Vértice Docs", e no celular não dava para saber em que pasta se estava). O nome muda junto com o Renomear. */
import { Topo } from '../ui/faixa.jsx';
import { usarRegistro } from './usarPastas.js';
import { pastasEmVigor } from './pastas.js';

export function nomeDaPastaNaRota(rota, reg, login) {
  if (!String(rota).startsWith('pastas/')) return null;
  let id; try { id = decodeURIComponent(rota.slice(7)); } catch { return ''; } /* endereço quebrado: como pasta que não existe */
  const v = pastasEmVigor(reg, login), p = [...v.lista, ...v.arquivadas].find((x) => x.id === id);
  return p ? p.nome : '';
}

export function TopoDaRota({ rota, ...resto }) {
  const reg = usarRegistro(), nome = nomeDaPastaNaRota(rota, reg, resto.cx.login);
  const pasta = nome === null ? {} : nome ? { titulo: nome, trilha: 'Organizar / Pastas' } : { titulo: 'Pastas', trilha: 'Organizar' };
  return <Topo {...resto} {...pasta} />;
}
