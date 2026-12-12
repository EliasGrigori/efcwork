/* Vértice Docs v0.6.184 (defeito achado na regressão): as listas, as escolhas e os comandos da Leitura Avançada ficam aqui, sem o ProseMirror,
   para a faixa (faixaMenus.js) não puxar o editor do Documento para a abertura do app. leituraAvancada.js repassa. */
export const LARGURAS = { muitoEstreita: ['Muito Estreita', 340], estreita: ['Estreita', 460], moderada: ['Moderada', 600], larga: ['Larga', 760] };
export const CORES_LEITURA = [['', 'Nenhuma'], ['sepia', 'Sépia', '#F4ECD8', '#3B2F20'], ['inverter', 'Inverter', '#1F1F1F', '#F2F2F2'],
  ['azul', 'Azul claro', '#DEEAF6'], ['verde', 'Verde claro', '#E2EFD9'], ['amarelo', 'Amarelo claro', '#FFF2CC'], ['rosa', 'Rosa claro', '#FBE4E9'], ['cinza', 'Cinza claro', '#EDEDED']];
export const FOCOS = [[0, 'Nenhum'], [1, 'Uma Linha'], [3, 'Três Linhas'], [5, 'Cinco Linhas']];

export const IA_PADRAO = { largura: 'moderada', cor: '', foco: 0, espaco: false, silabas: false };
export const IA_IDS = new Set(['exibir.leituraAvancada', 'leitura.largura', 'leitura.cor', 'leitura.foco', 'leitura.espaco', 'leitura.silabas', 'leitura.fechar']);

const CHAVE = 'vertice-leitura-avancada';
/** As escolhas ficam guardadas para a próxima vez, como no Word. */
export function lerEscolhas(armazem) {
  try { const a = armazem || localStorage; const o = JSON.parse(a.getItem(CHAVE) || '{}'); return { ...IA_PADRAO, ...o }; } catch { return { ...IA_PADRAO }; }
}
export function guardarEscolhas(ia, armazem) { try { (armazem || localStorage).setItem(CHAVE, JSON.stringify(ia)); } catch { /* sem espaço */ } }

/** O que cada comando faz com o estado (null = Leitura Avançada fechada). */
export function acaoLeitura(id, ia, escolhas = IA_PADRAO) {
  const [base, v] = String(id).split('|');
  if (base === 'exibir.leituraAvancada') return ia ? null : { ...IA_PADRAO, ...escolhas };
  if (base === 'leitura.fechar') return null;
  const o = ia || { ...IA_PADRAO, ...escolhas };
  if (base === 'leitura.largura') return LARGURAS[v] ? { ...o, largura: v } : o;
  if (base === 'leitura.cor') return CORES_LEITURA.some(([k]) => k === (v || '')) ? { ...o, cor: v || '' } : o;
  if (base === 'leitura.foco') return FOCOS.some(([n]) => n === Number(v)) ? { ...o, foco: Number(v) } : o;
  if (base === 'leitura.espaco') return { ...o, espaco: !o.espaco };
  if (base === 'leitura.silabas') return { ...o, silabas: !o.silabas };
  return o;
}
/** O que a faixa mostra marcado. */
export function ligadoLeitura(id, ia) {
  if (id === 'exibir.leituraAvancada') return !!ia;
  if (!ia) return false;
  if (id === 'leitura.espaco') return ia.espaco;
  if (id === 'leitura.silabas') return ia.silabas;
  if (id === 'valor.larguraLeitura') return ia.largura;
  if (id === 'valor.corLeitura') return ia.cor;
  if (id === 'valor.focoLeitura') return String(ia.foco);
  return false;
}

