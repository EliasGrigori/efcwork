/* Vértice Docs v0.6.225 (0.8.22) · Abrir CSV como planilha nova: mostra a prévia, com o separador e a vírgula dos números já achados. */
import { useEffect, useMemo, useState } from 'react';
import { Janela } from './comum.jsx';
import { textoDoCsv, lerLinhasCsv, acharSeparador, acharDecimal, planilhaDoCsv, valorDoCsv, nomeSemCsv, SEPARADORES_CSV, CSV_MAX } from '../planilha/csv.js';
import { formatar } from '../planilha/formato.js';
import './soltar.css';

const LINHAS = 7, COLUNAS = 6, n = (x) => x.toLocaleString('pt-BR');
const mostra = (campo, decimal) => { const r = valorDoCsv(campo, decimal); if (r.vazio) return { t: '' }; const num = typeof r.v === 'number'; return { t: num || typeof r.v === 'boolean' ? formatar(r.v, r.nf || 'General').t : String(r.v), num }; };

export default function JanelaAbrirCsv({ arquivo, aoFechar, aoAbrir }) {
  const [texto, setTexto] = useState(null), [sep, setSep] = useState(';'), [decimal, setDecimal] = useState(','), [erro, setErro] = useState(''), [indo, setIndo] = useState(false);
  useEffect(() => {
    let vivo = true;
    (async () => {
      if (arquivo.size > CSV_MAX) throw new Error(`O arquivo tem ${(arquivo.size / 1048576).toFixed(0)} MB; o limite aqui é ${CSV_MAX / 1048576} MB.`);
      const t = textoDoCsv(new Uint8Array(await arquivo.arrayBuffer())); if (!vivo) return;
      if (t.includes('\u0000')) throw new Error('Este arquivo não é um CSV de texto.');
      if (!t.trim()) throw new Error('O arquivo está vazio.');
      const s = acharSeparador(t); setSep(s); setDecimal(acharDecimal(lerLinhasCsv(t, s, 200), s)); setTexto(t);
    })().catch((e) => { if (vivo) setErro(String((e && e.message) || e)); });
    return () => { vivo = false; };
  }, [arquivo]);
  const grade = useMemo(() => (texto == null ? [] : lerLinhasCsv(texto, sep, LINHAS)), [texto, sep]);
  const cols = grade.reduce((m, l) => Math.max(m, l.length), 0), vis = Math.min(cols, COLUNAS);
  const abrir = () => {
    setIndo(true); setErro('');
    setTimeout(() => { /* deixa o botão mostrar "Abrindo" antes da conta */
      try { const r = planilhaDoCsv(texto, { sep, decimal, nome: nomeSemCsv(arquivo.name) }); aoAbrir(r, nomeSemCsv(arquivo.name)); } catch (e) { setErro(String((e && e.message) || e)); setIndo(false); }
    }, 30);
  };
  return (
    <Janela titulo="Abrir CSV" icone="planilha" subtitulo={arquivo.name} aoFechar={aoFechar} classe="csv-janela"
      rodape={<><button type="button" className="btn sm" onClick={aoFechar}>Cancelar</button><button type="button" className="btn sm primary" data-csv-abrir data-foco disabled={texto == null || indo} onClick={abrir}>{indo ? 'Abrindo…' : 'Abrir planilha'}</button></>}>
      <div className="janela-c csv-corpo">
        {texto != null && (
          <>
            <div className="csv-op">
              <label className="campo"><span>Colunas separadas por</span><select value={sep} data-csv-sep onChange={(ev) => { const s = ev.target.value; setSep(s); setDecimal(acharDecimal(lerLinhasCsv(texto, s, 200), s)); }}>{SEPARADORES_CSV.map(([v, r]) => <option key={v} value={v}>{r}</option>)}</select></label>
              <label className="campo"><span>Números escritos como</span><select value={decimal} data-csv-decimal onChange={(ev) => setDecimal(ev.target.value)}><option value=",">1.234,56</option><option value=".">1,234.56</option></select></label>
            </div>
            <div className="csv-previa" role="region" aria-label="Prévia"><table data-csv-previa><tbody>
              {grade.map((l, i) => <tr key={i}>{Array.from({ length: vis }, (_, j) => { const m = mostra(l[j], decimal); return <td key={j} className={m.num ? 'num' : ''} title={m.t}>{m.t}</td>; })}</tr>)}
            </tbody></table></div>
            <small className="op-dica" data-csv-nota>{cols > vis ? `Prévia das ${vis} primeiras de ${n(cols)} colunas. ` : ''}Códigos com zero na frente (001) e números com mais de 15 dígitos ficam como texto, sem perder nada. O original não muda.</small>
          </>
        )}
        {texto == null && !erro && <p className="op-dica" role="status">Lendo {arquivo.name}…</p>}
        {erro && <p className="rg-alerta nivel-warning" role="alert" data-csv-erro>{erro}</p>}
      </div>
    </Janela>
  );
}
