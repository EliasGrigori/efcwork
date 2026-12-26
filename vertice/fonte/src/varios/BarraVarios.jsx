/* Vértice Docs · Vários arquivos de uma vez (v0.6.284): a barra que aparece embaixo da lista enquanto se escolhe. */
import { useEffect, useRef, useState } from 'react';
import { Icone } from '../ui/comum.jsx';
import { anunciar } from '../ui/acessivel.js';
import { bloqueioLixeira } from '../nucleo/separar.js';
import { ponteDoCwork } from '../nucleo/loginCwork.js';
import { podeSalvarNoCwork } from '../ponte/usarPonte.js';
import { ehRegistro } from '../pastas/lancamento.js';
import { apagarOriginal } from '../nucleo/originais.js';

const plural = (n, um, varios) => `${n} ${n === 1 ? um : varios}`;
/** por que este arquivo não vai para a lixeira ('' = vai) */
export const naoVaiParaLixeira = (f, cx) => (ehRegistro(f) ? 'registro lançado' : cx.bloqueado('arquivo.lixeira', f) || bloqueioLixeira(f, !!ponteDoCwork(), !ponteDoCwork() || podeSalvarNoCwork()));

export function BarraVarios({ lista, escolhidos, mudar, cx, lixeira, aoSair }) {
  const [anda, setAnda] = useState(''), pare = useRef(false), fs = lista.filter((f) => escolhidos.has(f.id)), n = fs.length, todos = n > 0 && n === lista.length;
  useEffect(() => () => { pare.current = true; }, []);
  useEffect(() => { anunciar(plural(n, 'arquivo escolhido', 'arquivos escolhidos'), 250); }, [n]);
  useEffect(() => { const k = (ev) => { if (ev.key === 'Escape' && !ev.defaultPrevented && !document.querySelector('.janela, .paleta, [data-gaveta], .col-menu')) aoSair(); }; addEventListener('keydown', k); return () => removeEventListener('keydown', k); }, [aoSair]);
  const faz = async (texto, fn) => { if (anda || !n) return; setAnda(texto); pare.current = false; try { await fn(); } catch (e) { cx.avisar('Não deu certo: ' + ((e && e.message) || e), { ic: 'aviso', longo: true }); } finally { setAnda(''); } };
  const baixar = () => faz('Preparando…', async () => {
    const { baixarVarios } = await import('./prontos.js'), r = await baixarVarios(cx.banco, fs, { aoAndar: (i, t) => setAnda(t > 1 ? `Preparando ${i} de ${t}…` : 'Preparando…'), parou: () => pare.current }); if (!r) return;
    if (r.blob) { const u = URL.createObjectURL(r.blob), a = document.createElement('a'); a.href = u; a.download = r.nome; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 60000); }
    const q = r.falhas.length ? ` Não saíram: ${r.falhas.slice(0, 3).map((x) => `${x.nome} (${x.motivo})`).join('; ')}${r.falhas.length > 3 ? ` e mais ${r.falhas.length - 3}` : ''}.` : '';
    cx.avisar(r.feitos ? `${plural(r.feitos, 'arquivo baixado', 'arquivos baixados')}${r.feitos > 1 ? ' num .zip' : ''}.${q}` : 'Nenhum arquivo saiu.' + q, { ic: r.falhas.length ? 'aviso' : 'baixar', longo: !!r.falhas.length }); if (r.feitos && !r.falhas.length) aoSair();
  });
  const paraLixeira = () => faz('Mandando para a lixeira…', async () => {
    const vao = fs.filter((f) => !naoVaiParaLixeira(f, cx)), ficam = fs.length - vao.length; for (const f of vao) await cx.banco.mandarParaLixeira(f.id); await cx.recarregar();
    if (!vao.length) { cx.avisar(`${n === 1 ? 'Este arquivo não pode' : 'Estes arquivos não podem'} ir para a lixeira: ${naoVaiParaLixeira(fs[0], cx)}.`, { ic: 'aviso', longo: true }); return; }
    cx.avisar(`${vao.length === 1 ? `"${vao[0].nome}" foi` : vao.length + ' arquivos foram'} para a lixeira.${ficam ? ` ${ficam === 1 ? '1 ficou' : ficam + ' ficaram'} (registro lançado ou documento da rede).` : ''}`, { ic: 'lixeira', longo: !!ficam, acao: { rotulo: 'Desfazer', fazer: async () => { for (const f of vao) await cx.banco.restaurar(f.id); await cx.recarregar(); cx.avisar(plural(vao.length, 'arquivo voltou', 'arquivos voltaram') + ' da lixeira.', { ic: 'restaurar' }); } } }); aoSair();
  });
  const restaurar = () => faz('Restaurando…', async () => { for (const f of fs) if (!cx.bloqueado('arquivo.restaurar', f)) await cx.banco.restaurar(f.id); await cx.recarregar(); cx.avisar(plural(n, 'arquivo voltou', 'arquivos voltaram') + ' da lixeira.', { ic: 'restaurar' }); aoSair(); });
  const apagar = () => cx.perguntar({ titulo: `Apagar ${plural(n, 'arquivo', 'arquivos')} para sempre?`, texto: 'Não dá para desfazer. Somem deste aparelho e ficam só anotados no histórico.', confirmar: 'Apagar para sempre', perigo: true, aoConfirmar: () => faz('Apagando…', async () => { let q = 0; for (const f of fs) { if (cx.bloqueado('arquivo.excluirDeVez', f)) continue; await cx.banco.excluirDeVez(f.id); apagarOriginal(f.id); q++; } await cx.recarregar(); cx.avisar(plural(q, 'arquivo apagado', 'arquivos apagados') + ' para sempre.', { ic: 'x' }); aoSair(); }) });
  return (
    <div className="vr-barra" role="toolbar" aria-label="Arquivos escolhidos" data-varios-barra>
      <label className="vr-todos"><input type="checkbox" checked={todos} ref={(e) => { if (e) e.indeterminate = n > 0 && !todos; }} data-varios-todos onChange={() => mudar(todos ? new Set() : new Set(lista.map((f) => f.id)))} /><b>{n}</b><span>{n === 1 ? 'escolhido' : 'escolhidos'}</span></label>
      <span className="vr-anda" role="status">{anda}</span>
      {lixeira ? <button type="button" className="btn sm" data-varios-restaurar disabled={!n || !!anda} onClick={restaurar}><Icone n="restaurar" />Restaurar</button> : <button type="button" className="btn sm primary" data-varios-baixar disabled={!n || !!anda} onClick={baixar}><Icone n="baixar" />Baixar</button>}
      <button type="button" className="iconbtn vr-lixo" data-varios-lixeira aria-label={lixeira ? 'Apagar os escolhidos para sempre' : 'Mandar os escolhidos para a lixeira'} title={lixeira ? 'Apagar para sempre' : 'Mandar para a lixeira'} disabled={!n || !!anda} onClick={lixeira ? apagar : paraLixeira}><Icone n="lixeira" /></button>
      <button type="button" className="iconbtn" data-varios-sair aria-label="Parar de escolher" title="Parar de escolher (Esc)" onClick={aoSair}><Icone n="x" /></button>
    </div>
  );
}
