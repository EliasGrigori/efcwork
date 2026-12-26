/* EFCdocs — lê o .xlsx num "trabalhador" (outra linha de execução): a tela não trava com arquivo grande. */
import { erroClaro } from '../../nucleo/erroClaro.js';
import { lerQualquer } from './lerQualquer.js'; /* v0.6.232: .xlsx, .xls e .ods */

self.onmessage = async (ev) => {
  const { bytes, nome } = ev.data || {};
  try {
    let ultimo = 0;
    const r = await lerQualquer(new Uint8Array(bytes), {
      nomeArquivo: nome,
      aoProgresso: (p) => { const t = Date.now(); if (p.fase !== 'aba' || t - ultimo > 120) { ultimo = t; self.postMessage({ tipo: 'progresso', p }); } },
    });
    /* v0.6.241: as células de uma aba grande vão em pedaços; de uma vez só, recebê-las parava a tela por segundos */
    for (const [id, aba] of Object.entries((r.conteudo && r.conteudo.abas) || {})) {
      const cel = aba.cel, ks = Object.keys(cel || {}); if (ks.length < 20000) continue;
      for (let i = 0; i < ks.length; i += 4000) { const p = ks.slice(i, i + 4000); self.postMessage({ tipo: 'celulas', id, ks: p, vs: p.map((k) => cel[k]) }); }
      aba.cel = {};
    }
    self.postMessage({ tipo: 'pronto', conteudo: r.conteudo, relatorio: r.relatorio });
  } catch (e) {
    self.postMessage({ tipo: 'erro', msg: erroClaro(e, 'O arquivo está quebrado ou não é do tipo que o nome dele diz.') });
  }
};
