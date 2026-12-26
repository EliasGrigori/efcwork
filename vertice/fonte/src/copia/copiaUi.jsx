/* Vértice Docs v0.6.278 (0.8.74) — Opções › Cópia de segurança: guardar tudo num arquivo, a pasta das cópias e restaurar. */
import { useEffect, useRef, useState } from 'react';
import { Icone, Janela, dataHora } from '../ui/comum.jsx';
import { baixar } from '../quadro/exportar.js';
import { guardarOriginal } from '../nucleo/originais.js';
import { semEspaco, SEM_ESPACO, erroClaro } from '../nucleo/erroClaro.js';
import { vaiParaNuvem } from '../nucleo/sincroniza.js';
import { registroAtual, mudarRegistro } from '../pastas/usarPastas.js';
import { normalizar } from '../pastas/pastas.js';
import { estadoCopia, marcarCopia } from './quando.js';
import { daParaEscolher, escolherPasta, esquecerPasta } from './pastaCopia.js';
import { criarCopia, copiaNaPasta } from './fazerCopia.js';
import { abrirCopia, situar, restaurarCopia, restaurarAjustes, pastasDaCopia, juntarPastasDaCopia, VOLTA, EXT } from './copia.js';
import './copia.css';

const n1 = (n, um, mais) => `${n} ${n === 1 ? um : mais}`, NOME_TIPO = { planilha: 'Planilha', docx: 'Documento', postits: 'Quadro', pdf: 'PDF' };
const faltaram = (l) => (l && l.length ? ` ${n1(l.length, 'arquivo não pôde', 'arquivos não puderam')} ser ${l.length === 1 ? 'lido' : 'lidos'}: ${l.slice(0, 3).join(', ')}.` : '');

export function SecaoCopia({ cx }) {
  const [e, setE] = useState(estadoCopia), [anda, setAnda] = useState(null), parou = useRef(false), arq = useRef(null), [volta, setVolta] = useState(null);
  useEffect(() => { const f = () => setE(estadoCopia()); addEventListener('vt-copia', f); return () => removeEventListener('vt-copia', f); }, []);
  const op = () => { parou.current = false; setAnda([0, 1]); return { aoAndar: (i, n) => setAnda([i, n]), parou: () => parou.current }; };
  const tentar = async (fazer) => { try { if (cx.gravarTudo) await cx.gravarTudo(); await fazer(); } catch (x) { if (x && x.name === 'AbortError') return; cx.avisar(semEspaco(x) ? 'Sem espaço para guardar a cópia. Libere espaço e tente de novo.' : erroClaro(x, 'Não deu para fazer a cópia. Tente de novo.'), { ic: 'aviso', longo: true }); } finally { setAnda(null); } };
  const guardar = () => tentar(async () => { const r = await criarCopia(cx.banco, op()); if (!r) return; if (!r.quantos) { cx.avisar('Ainda não há arquivos para guardar.', { ic: 'info' }); return; } baixar(r.blob, r.nome); marcarCopia({ em: new Date().toISOString(), quantos: r.quantos, bytes: r.blob.size, onde: 'arquivo' }); cx.avisar(`Cópia feita com ${n1(r.quantos, 'arquivo', 'arquivos')}. Está em Downloads: guarde fora deste aparelho.` + faltaram(r.faltou), { ic: 'check', longo: true }); });
  const naPasta = () => tentar(async () => { const r = await copiaNaPasta(cx.banco, { pedir: true, ...op() }); if (r.ok) { marcarCopia({ pedePermissao: false }); cx.avisar(`Cópia guardada na pasta "${r.nome}" com ${n1(r.quantos, 'arquivo', 'arquivos')}.` + faltaram(r.faltou), { ic: 'check', longo: !!(r.faltou && r.faltou.length) }); } else if (r.falta === 'permissao') cx.avisar('O navegador não deixou gravar na pasta. Clique em Guardar agora e escolha Permitir.', { ic: 'aviso', longo: true }); });
  const escolher = () => tentar(async () => { const p = await escolherPasta(); marcarCopia({ pasta: p.name, pastaEm: null, erro: null }); await naPasta(); });
  const parar = async () => { await esquecerPasta(); marcarCopia({ pasta: null, pastaEm: null, pedePermissao: false, erro: null }); };
  const demo = cx.demo, podeVoltar = !demo && cx.pode('arquivo.criar');
  return (
    <>
      <p>Guarda todos os arquivos deste aparelho num arquivo só. Se o navegador for limpo ou o aparelho quebrar, é ele que traz tudo de volta.</p>
      <div className="op-linha copia-bts">
        <button type="button" className="btn sm primary" data-copia-guardar disabled={demo || !!anda} title={demo ? 'Na demonstração não tem cópia de segurança' : undefined} onClick={guardar}><Icone n="baixar" />Baixar a cópia</button>
        <button type="button" className="btn sm" data-copia-restaurar disabled={!podeVoltar || !!anda} title={!podeVoltar ? (demo ? 'Na demonstração não tem cópia de segurança' : 'Seu perfil não cria arquivos') : undefined} onClick={() => arq.current.click()}><Icone n="restaurar" />Restaurar de uma cópia</button>
        <input ref={arq} type="file" accept={EXT} hidden data-copia-arq onChange={(ev) => { const f = ev.target.files[0]; ev.target.value = ''; if (f) setVolta(f); }} />
      </div>
      {anda && <div className="copia-anda" role="status"><progress max={Math.max(1, anda[1])} value={anda[0]} /><span>{anda[0]} de {anda[1]}</span><button type="button" className="btn sm" onClick={() => { parou.current = true; }}>Parar</button></div>}
      {daParaEscolher() && !demo && (
        <div className="copia-pasta" data-copia-pasta>
          <b>{e.pasta ? <>Uma por dia, sozinha, na pasta “{e.pasta}”</> : 'Uma por dia, sozinha, numa pasta sua'}</b>
          <small className="op-dica">{e.pasta ? 'Ficam as 10 últimas. É feita com o Vértice aberto, se algum arquivo mudou.' : 'Escolha uma pasta do OneDrive ou do Google Drive: a cópia sobe para lá com o programa deles.'}</small>
          {e.pasta && (e.pedePermissao || e.erro) && <p className="copia-alerta" role="alert">{e.pedePermissao ? 'O navegador pede a sua permissão de novo. Clique em Guardar agora.' : 'A última cópia nesta pasta não deu certo. A pasta ainda existe?'}</p>}
          <div className="op-linha copia-bts">{e.pasta ? <><button type="button" className="btn sm" data-copia-agora disabled={!!anda} onClick={naPasta}>Guardar agora</button><button type="button" className="btn sm" disabled={!!anda} onClick={escolher}>Trocar a pasta</button><button type="button" className="btn sm" onClick={parar}>Não guardar mais</button></> : <button type="button" className="btn sm" data-copia-escolher disabled={!!anda} onClick={escolher}><Icone n="pasta" />Escolher a pasta</button>}</div>
        </div>
      )}
      <small className="op-dica" data-copia-ultima>{e.em ? `Última cópia: ${dataHora(e.em)}, com ${n1(e.quantos || 0, 'arquivo', 'arquivos')} (${cx.tamanho(e.bytes || 0)}).` : 'Nenhuma cópia feita neste aparelho.'} O arquivo não tem senha: guarde num lugar seu.</small>
      {volta && <JanelaRestaurar arquivo={volta} cx={cx} aoFechar={() => setVolta(null)} />}
    </>
  );
}

const DIZ = { novo: 'Volta', lixeira: 'Volta da lixeira', diferente: 'Entra ao lado, com outro nome', igual: 'Já está igual', registro: 'Registro lançado: fica o do aparelho', nuvem: 'Chega pela nuvem do Cwork' };
export function JanelaRestaurar({ arquivo, cx, aoFechar }) {
  const [c, setC] = useState(null), [erro, setErro] = useState(''), [marcas, setMarcas] = useState(new Set()), [ajustes, setAjustes] = useState(false), [anda, setAnda] = useState(null), [fim, setFim] = useState(null);
  useEffect(() => { let vivo = true; (async () => { try { const copia = await abrirCopia(arquivo), ligada = !!(cx.nuvem && cx.nuvem.ligada), itens = situar(copia.itens, await cx.banco.fichas(), (f) => ligada && (vaiParaNuvem(f) || !!f.lanc)).sort((a, b) => (VOLTA.has(b.s) ? 1 : 0) - (VOLTA.has(a.s) ? 1 : 0) || a.ficha.nome.localeCompare(b.ficha.nome, 'pt-BR')); if (vivo) { setC({ copia, itens }); setMarcas(new Set(itens.filter((x) => VOLTA.has(x.s) && x.ficha.status !== 'lixeira').map((x) => x.ficha.id))); } } catch (x) { if (vivo) setErro(erroClaro(x, 'Este arquivo não é uma cópia de segurança do Vértice, ou está incompleto.')); } })(); return () => { vivo = false; }; }, [arquivo]); // eslint-disable-line react-hooks/exhaustive-deps
  const podem = c ? c.itens.filter((x) => VOLTA.has(x.s)) : [], escolhidos = podem.filter((x) => marcas.has(x.ficha.id)), todos = podem.length > 0 && escolhidos.length === podem.length;
  const alternar = (id) => setMarcas((m) => { const n = new Set(m); if (n.has(id)) n.delete(id); else n.add(id); return n; });
  const ir = async () => {
    setAnda([0, escolhidos.length]); let r = { voltaram: [], falharam: [] };
    try {
      r = await restaurarCopia({ copia: c.copia, escolhidos, semEspaco, aoAndar: (i, n) => setAnda([i, n]), por: (x) => cx.banco.backend.por(x), porOriginal: guardarOriginal });
      if (escolhidos.some((x) => x.ficha.lanc) || ajustes) { const p = await pastasDaCopia(c.copia); if (p) mudarRegistro(juntarPastasDaCopia(registroAtual(), normalizar(p))); }
      if (ajustes) await restaurarAjustes(c.copia, localStorage);
    } catch (x) { r.falharam.push({ nome: 'As preferências', motivo: semEspaco(x) ? SEM_ESPACO : 'não vieram' }); }
    await cx.recarregar(); setAnda(null); setFim(r);
  };
  return (
    <Janela titulo="Restaurar de uma cópia" icone="restaurar" subtitulo={c ? `Cópia de ${dataHora(c.copia.em)}` : arquivo.name} aoFechar={() => { if (!anda) { aoFechar(); if (fim && ajustes) location.reload(); } }} classe="jan-restaurar"
      rodape={fim || erro ? <button type="button" className="btn primary" data-restaurar-fechar onClick={() => { aoFechar(); if (fim && ajustes) location.reload(); }}>Fechar</button> : <><button type="button" className="btn" disabled={!!anda} onClick={aoFechar}>Cancelar</button><button type="button" className="btn primary" data-restaurar-ir disabled={!c || !!anda || (!escolhidos.length && !ajustes)} onClick={ir}>{escolhidos.length ? `Restaurar ${n1(escolhidos.length, 'arquivo', 'arquivos')}` : 'Restaurar'}</button></>}>
      <div className="janela-c">
        {erro && <p className="copia-alerta" role="alert">{erro}</p>}
        {!c && !erro && <p role="status">Lendo a cópia…</p>}
        {fim && <div role="status" data-restaurar-fim><p><b>{fim.voltaram.length ? `${n1(fim.voltaram.length, 'arquivo voltou', 'arquivos voltaram')}.` : 'Nenhum arquivo voltou.'}</b>{ajustes ? ' As preferências valem ao fechar esta janela.' : ''}</p>{fim.falharam.length > 0 && <><p className="copia-alerta">Não {fim.falharam.length === 1 ? 'voltou' : 'voltaram'}:</p><ul className="copia-lista">{fim.falharam.slice(0, 50).map((x, i) => <li key={i}><span>{x.nome}</span><small>{x.motivo}</small></li>)}</ul></>}</div>}
        {c && !fim && <>
          <p>Nada do que está no aparelho é apagado nem trocado.</p>
          {anda ? <div className="copia-anda" role="status"><progress max={Math.max(1, anda[1])} value={anda[0]} /><span>{anda[0]} de {anda[1]}</span></div> : <>
            {podem.length > 1 && <label className="copia-marca"><input type="checkbox" checked={todos} onChange={() => setMarcas(todos ? new Set() : new Set(podem.map((x) => x.ficha.id)))} />Todos ({podem.length})</label>}
            <ul className="copia-lista" data-restaurar-lista>
              {c.itens.map((x) => { const v = VOLTA.has(x.s); return (
                <li key={x.ficha.id} className={v ? '' : 'parado'}><label><input type="checkbox" disabled={!v} checked={v && marcas.has(x.ficha.id)} onChange={() => alternar(x.ficha.id)} /><span><b>{x.ficha.nome}</b><small>{NOME_TIPO[x.ficha.tipo]} · {dataHora(x.ficha.alteradoEm)}{x.ficha.status === 'lixeira' ? ' · estava na lixeira' : ''}</small></span></label><em data-s={x.s}>{DIZ[x.s]}</em></li>); })}
              {!c.itens.length && <li>Esta cópia está vazia.</li>}
            </ul>
            {c.copia.temAjustes && <label className="copia-marca"><input type="checkbox" data-restaurar-ajustes checked={ajustes} onChange={(ev) => setAjustes(ev.target.checked)} />Trazer também as preferências, os modelos e as macros (troca as deste aparelho)</label>}
          </>}
        </>}
      </div>
    </Janela>
  );
}
