/* Vértice Docs · Documento (v0.6.148, 0.7.6a): as janelas de Referências: Notas de Rodapé e Notas de Fim (formato, começo, converter),
   Sumário Personalizado e Atualizar Sumário. Carregam só quando abrem. */
import { useState } from 'react';
import { Icone, Janela } from '../ui/comum.jsx';
import { formatoDeNumero } from './notasXml.js';
import { ehInstituicao } from './bibliografiaXml.js';

const FORMATOS = [['decimal', '1, 2, 3, …'], ['lowerLetter', 'a, b, c, …'], ['upperLetter', 'A, B, C, …'], ['lowerRoman', 'i, ii, iii, …'], ['upperRoman', 'I, II, III, …'], ['chicago', '*, †, ‡, §, …']];
const LIDERES = [['dot', 'Pontinhos'], ['hyphen', 'Traços'], ['underscore', 'Linha'], ['none', 'Nenhum']];

export function JanelaOpcoesNotas({ dados, aoOk, aoFechar }) {
  const [f, setF] = useState({ ...dados.f }), [e, setE] = useState({ ...dados.e });
  const [conv, setConv] = useState('');
  const bloco = (nome, o, set, chave) => (
    <section className="rg-cartao" data-notas-bloco={chave}><h3>{nome}</h3>
      <label className="campo rg-campo"><span>Formato do número</span>
        <select value={o.fmt} data-campo={chave + 'Fmt'} onChange={(x) => set({ ...o, fmt: x.target.value })}>{FORMATOS.map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
      <label className="campo rg-campo"><span>Começar em</span>
        <input type="number" min={1} max={999} value={o.ini} data-campo={chave + 'Ini'} onChange={(x) => set({ ...o, ini: Math.max(1, Math.min(999, Number(x.target.value) || 1)) })} /></label>
      <p className="dc-dica">Fica assim: {formatoDeNumero(o.fmt, o.ini)}, {formatoDeNumero(o.fmt, o.ini + 1)}, {formatoDeNumero(o.fmt, o.ini + 2)}</p>
    </section>
  );
  const rodape = <><span style={{ flex: 1 }} /><button type="button" className="btn sm" onClick={aoFechar}>Cancelar</button><button type="button" className="btn sm primary" data-janela-ok onClick={() => aoOk({ f, e, converter: conv })}>Aplicar</button></>;
  return (
    <Janela titulo="Notas de Rodapé e Notas de Fim" icone="n:opcoesNotas" aoFechar={aoFechar} classe="rg-jan dc-jan" rodape={rodape}>
      <div className="janela-c" data-janela-opcoes-notas>
        {bloco('Notas de rodapé (no pé da página)', f, setF, 'f')}
        {bloco('Notas de fim (no fim do documento)', e, setE, 'e')}
        <section className="rg-cartao"><h3>Converter</h3>
          <label className="campo rg-campo"><span>Passar todas as notas de um tipo para o outro</span>
            <select value={conv} data-campo="converter" onChange={(x) => setConv(x.target.value)}>
              <option value="">Não converter</option>
              <option value="f" disabled={!dados.nf}>{`Notas de rodapé para notas de fim (${dados.nf})`}</option>
              <option value="e" disabled={!dados.ne}>{`Notas de fim para notas de rodapé (${dados.ne})`}</option>
            </select></label>
        </section>
      </div>
    </Janela>
  );
}

export function JanelaSumario({ dados, aoOk, aoFechar }) {
  const [o, setO] = useState({ titulo: dados.titulo ?? 'Sumário', niveis: dados.niveis || 3, hiperlinks: dados.hiperlinks !== false, numeros: dados.numeros !== false, alinhar: dados.alinhar !== false, lider: dados.lider || 'dot' });
  const marca = (k, nome, off) => <label className="dc-marca"><input type="checkbox" checked={!!o[k]} disabled={!!off} data-campo={k} onChange={(x) => setO({ ...o, [k]: x.target.checked })} /> {nome}</label>;
  const rodape = <><span style={{ flex: 1 }} /><button type="button" className="btn sm" onClick={aoFechar}>Cancelar</button><button type="button" className="btn sm primary" data-janela-ok onClick={() => aoOk({ ...o, existe: !!dados.existe })}>{dados.existe ? 'Substituir o sumário' : 'Inserir'}</button></>;
  return (
    <Janela titulo="Sumário" icone="n:sumarioDoc" aoFechar={aoFechar} classe="rg-jan dc-jan" rodape={rodape}>
      <div className="janela-c" data-janela-sumario>
        <section className="rg-cartao"><h3>Mostrar</h3>
          <label className="campo rg-campo"><span>Título do sumário (vazio: sem título)</span><input value={o.titulo} maxLength={60} data-campo="titulo" onChange={(x) => setO({ ...o, titulo: x.target.value })} /></label>
          <label className="campo rg-campo"><span>Níveis de título</span>
            <select value={o.niveis} data-campo="niveis" onChange={(x) => setO({ ...o, niveis: Number(x.target.value) })}>{[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => <option key={n} value={n}>{n}</option>)}</select></label>
        </section>
        <section className="rg-cartao"><h3>Páginas e links</h3>
          {marca('numeros', 'Mostrar números de página')}
          {marca('alinhar', 'Alinhar os números à direita', !o.numeros)}
          <label className="campo rg-campo"><span>Preenchimento até o número</span>
            <select value={o.lider} disabled={!o.numeros || !o.alinhar} data-campo="lider" onChange={(x) => setO({ ...o, lider: x.target.value })}>{LIDERES.map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
          {marca('hiperlinks', 'Usar links em vez de números de página (Ctrl+clique no computador, toque no celular)')}
        </section>
        <p className="dc-dica">Os níveis vêm dos estilos Título 1, 2, 3… Depois de mudar os títulos, use Atualizar Tabela.</p>
      </div>
    </Janela>
  );
}

export function JanelaAtualizarSumario({ aoOk, aoFechar }) {
  const [modo, setModo] = useState('numeros');
  const rodape = <><span style={{ flex: 1 }} /><button type="button" className="btn sm" onClick={aoFechar}>Cancelar</button><button type="button" className="btn sm primary" data-janela-ok onClick={() => aoOk(modo)}>OK</button></>;
  return (
    <Janela titulo="Atualizar Sumário" icone="n:atualizarSumario" aoFechar={aoFechar} classe="rg-jan dc-jan" rodape={rodape}>
      <div className="janela-c" data-janela-atualizar-sumario>
        <p className="dc-dica">O que atualizar:</p>
        <label className="dc-marca"><input type="radio" name="atsum" checked={modo === 'numeros'} data-campo="numeros" onChange={() => setModo('numeros')} /> Somente os números de página</label>
        <label className="dc-marca"><input type="radio" name="atsum" checked={modo === 'tudo'} data-campo="tudo" onChange={() => setModo('tudo')} /> Tabela inteira (títulos novos, mudados e apagados)</label>
      </div>
    </Janela>
  );
}

/* ---------- v0.6.150 (0.7.6b): Legenda, Índice de Ilustrações, Indicador e Referência Cruzada ---------- */
const parar = { onKeyDown: (e) => { if (e.key !== 'Escape' && e.key !== 'Enter') e.stopPropagation(); }, onKeyUp: (e) => e.stopPropagation() };
const okCancela = (ok, rotulo, aoFechar, off) => <><span style={{ flex: 1 }} /><button type="button" className="btn sm" onClick={aoFechar}>Cancelar</button><button type="button" className="btn sm primary" data-janela-ok disabled={!!off} onClick={ok}>{rotulo || 'OK'}</button></>;

export function JanelaLegenda({ dados, aoOk, aoFechar }) {
  const [rot, setRot] = useState(dados.rotulo || 'Figura'), [novo, setNovo] = useState('');
  const [texto, setTexto] = useState(''), [pos, setPos] = useState(dados.posicao || 'abaixo'), [sem, setSem] = useState(false);
  const rotulos = [...new Set([...(dados.rotulos || []), ...(novo.trim() ? [novo.trim()] : [])])];
  const ok = () => aoOk({ rotulo: novo.trim() || rot, texto, posicao: pos, semRotulo: sem });
  return (
    <Janela titulo="Legenda" icone="n:legenda" aoFechar={aoFechar} classe="rg-jan dc-jan" rodape={okCancela(ok, 'Inserir', aoFechar)}>
      <div className="janela-c" data-janela-legenda>
        <section className="rg-cartao"><h3>Legenda</h3>
          <p className="dc-dica" data-legenda-previa>{sem ? '' : (novo.trim() || rot) + ' '}1{texto.trim() ? ' – ' + texto.trim() : ''}</p>
          <label className="campo rg-campo"><span>Texto depois do número (opcional)</span><input value={texto} maxLength={200} data-campo="texto" autoFocus onChange={(e) => setTexto(e.target.value)} {...parar} /></label>
          <label className="campo rg-campo"><span>Rótulo</span><select value={rot} data-campo="rotulo" onChange={(e) => { setRot(e.target.value); setNovo(''); }}>{rotulos.map((r) => <option key={r} value={r}>{r}</option>)}</select></label>
          <label className="campo rg-campo"><span>Novo rótulo (opcional)</span><input value={novo} maxLength={30} data-campo="novo" placeholder="Ex.: Quadro, Gráfico, Mapa" onChange={(e) => setNovo(e.target.value)} {...parar} /></label>
          <label className="campo rg-campo"><span>Posição</span><select value={pos} data-campo="posicao" onChange={(e) => setPos(e.target.value)}><option value="abaixo">Abaixo do item escolhido</option><option value="acima">Acima do item escolhido</option></select></label>
          <label className="dc-marca"><input type="checkbox" checked={sem} data-campo="semRotulo" onChange={(e) => setSem(e.target.checked)} /> Excluir o rótulo da legenda (só o número)</label>
        </section>
        <p className="dc-dica">O número é automático (Figura 1, 2, 3…). Depois de mudar a ordem, use Atualizar Campos (F9).</p>
      </div>
    </Janela>
  );
}

export function JanelaIndiceIlustracoes({ dados, aoOk, aoFechar }) {
  const [o, setO] = useState({ rotulo: dados.rotulo || 'Figura', lider: dados.lider || 'dot', numeros: dados.numeros !== false, links: dados.links !== false });
  return (
    <Janela titulo="Índice de Ilustrações" icone="n:indiceIlustracoes" aoFechar={aoFechar} classe="rg-jan dc-jan" rodape={okCancela(() => aoOk(o), 'Inserir', aoFechar)}>
      <div className="janela-c" data-janela-indice>
        <section className="rg-cartao"><h3>Mostrar</h3>
          <label className="campo rg-campo"><span>Rótulo da legenda</span><select value={o.rotulo} data-campo="rotulo" onChange={(e) => setO({ ...o, rotulo: e.target.value })}>{(dados.rotulos || []).map((r) => <option key={r} value={r}>{r}</option>)}</select></label>
          <label className="dc-marca"><input type="checkbox" checked={o.numeros} data-campo="numeros" onChange={(e) => setO({ ...o, numeros: e.target.checked })} /> Mostrar números de página</label>
          <label className="campo rg-campo"><span>Preenchimento até o número</span><select value={o.lider} disabled={!o.numeros} data-campo="lider" onChange={(e) => setO({ ...o, lider: e.target.value })}>{LIDERES.map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
          <label className="dc-marca"><input type="checkbox" checked={o.links} data-campo="links" onChange={(e) => setO({ ...o, links: e.target.checked })} /> Usar links (Ctrl+clique no computador, toque no celular)</label>
        </section>
      </div>
    </Janela>
  );
}

export function JanelaIndicador({ dados, aoAdicionar, aoIr, aoExcluir, aoFechar }) {
  const [nome, setNome] = useState(dados.sugestao || ''), [lista, setLista] = useState(dados.lista || []), [ordem, setOrdem] = useState('nome');
  const ok = /^[A-Za-zÀ-ÿ][A-Za-zÀ-ÿ0-9_]{0,39}$/.test(nome.trim());
  const vistos = [...lista].sort((a, b) => (ordem === 'nome' ? a.nome.localeCompare(b.nome, 'pt-BR') : 0));
  return (
    <Janela titulo="Indicador" icone="n:indicador" aoFechar={aoFechar} classe="rg-jan dc-jan" rodape={okCancela(() => aoAdicionar(nome.trim()), 'Adicionar', aoFechar, !ok)}>
      <div className="janela-c" data-janela-indicador>
        <label className="campo rg-campo"><span>Nome do indicador (começa com letra, sem espaço)</span><input value={nome} maxLength={40} data-campo="nome" autoFocus onChange={(e) => setNome(e.target.value.replace(/\s/g, '_'))} {...parar} /></label>
        <section className="rg-cartao"><h3>No documento <small>({lista.length})</small></h3>
          {lista.length > 1 && <label className="campo rg-campo"><span>Classificar por</span><select value={ordem} data-campo="ordem" onChange={(e) => setOrdem(e.target.value)}><option value="nome">Nome</option><option value="local">Local</option></select></label>}
          {!lista.length ? <p className="dc-dica">Ainda não há indicadores neste documento.</p> : (
            <ul className="dc-ind-lista" data-indicadores>{vistos.map((x) => (
              <li key={x.nome} data-indicador={x.nome}><span><b>{x.nome}</b><small>{x.texto ? ' · ' + x.texto.slice(0, 40) : ''} · página {x.pagina}</small></span>
                <button type="button" className="btn sm" data-indicador-ir={x.nome} onClick={() => aoIr(x.nome)}>Ir para</button>
                <button type="button" className="btn sm ic" aria-label={`Excluir o indicador ${x.nome}`} title="Excluir" data-indicador-excluir={x.nome} onClick={() => { aoExcluir(x.nome); setLista(lista.filter((y) => y.nome !== x.nome)); }}><Icone n="lixeira" /></button></li>))}</ul>)}
        </section>
      </div>
    </Janela>
  );
}

const COMO_NOTA = [['texto', 'Número da nota'], ['sobrescrito', 'Número da nota (sobrescrito)'], ['pagina', 'Número da página'], ['posicao', 'Acima ou abaixo']]; /* v0.6.300 */
const COMO = { titulos: [['texto', 'Texto do título'], ['pagina', 'Número da página'], ['posicao', 'Acima ou abaixo']], indicadores: [['texto', 'Texto do indicador'], ['pagina', 'Número da página'], ['posicao', 'Acima ou abaixo']], notasRodape: COMO_NOTA, notasFim: COMO_NOTA, legendas: [['texto', 'Somente rótulo e número'], ['pagina', 'Número da página'], ['posicao', 'Acima ou abaixo']] };
export function JanelaReferenciaCruzada({ dados, aoOk, aoFechar }) {
  const tipos = [['titulos', 'Título'], ['indicadores', 'Indicador'], ['notasRodape', 'Nota de rodapé'], ['notasFim', 'Nota de fim'], ...(dados.rotulos || []).map((r) => ['l:' + r, r])];
  const [tipo, setTipo] = useState('titulos'), [como, setComo] = useState('texto'), [alvo, setAlvo] = useState(''), [link, setLink] = useState(true);
  const grupo = tipo.startsWith('l:') ? 'legendas' : tipo;
  const itens = grupo === 'legendas' ? (dados.legendas || []).filter((l) => l.rotulo.toLowerCase() === tipo.slice(2).toLowerCase()) : (dados[grupo] || []);
  return (
    <Janela titulo="Referência Cruzada" icone="n:referenciaCruzada" aoFechar={aoFechar} classe="rg-jan dc-jan" rodape={okCancela(() => aoOk({ alvo, como, link }), 'Inserir', aoFechar, !alvo)}>
      <div className="janela-c" data-janela-referencia>
        <label className="campo rg-campo"><span>Tipo de referência</span><select value={tipo} data-campo="tipo" onChange={(e) => { setTipo(e.target.value); setAlvo(''); setComo('texto'); }}>{tipos.map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
        <label className="campo rg-campo"><span>Inserir referência a</span><select value={como} data-campo="como" onChange={(e) => setComo(e.target.value)}>{COMO[grupo].map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
        <label className="dc-marca"><input type="checkbox" checked={link} data-campo="link" onChange={(e) => setLink(e.target.checked)} /> Inserir como link</label>
        <section className="rg-cartao"><h3>Para qual item</h3>
          {!itens.length ? <p className="dc-dica">Não há {grupo === 'titulos' ? 'títulos (use os estilos Título 1, 2 e 3)' : grupo === 'indicadores' ? 'indicadores (Inserir › Indicador)' : grupo === 'notasRodape' ? 'notas de rodapé (Referências › Inserir Nota de Rodapé)' : grupo === 'notasFim' ? 'notas de fim (Referências › Inserir Nota de Fim)' : 'legendas deste rótulo (Referências › Inserir Legenda)'} neste documento.</p> : (
            <ul className="dc-ind-lista" data-referencia-itens>{itens.map((x) => (
              <li key={x.chave}><label className="dc-marca"><input type="radio" name="refalvo" checked={alvo === x.chave} data-ref-alvo={x.chave} onChange={() => setAlvo(x.chave)} /> <span style={{ paddingLeft: x.nivel ? (x.nivel - 1) * 14 : 0 }}>{x.texto}</span></label></li>))}</ul>)}
        </section>
      </div>
    </Janela>
  );
}

/* ---------- v0.6.151 (0.7.6c): Citações e Bibliografia ---------- */
const CAMPOS_FONTE = { livro: ['autores', 'titulo', 'ano', 'edicao', 'local', 'editora'], artigo: ['autores', 'titulo', 'revista', 'ano', 'volume', 'numero', 'paginas'], site: ['autores', 'titulo', 'editora', 'ano', 'url', 'acesso'], relatorio: ['autores', 'titulo', 'ano', 'instituicao', 'local', 'url'], outro: ['autores', 'titulo', 'ano', 'editora', 'local', 'url'] };
const ROT_FONTE = { autores: 'Autores (um por linha: Sobrenome, Nome; ou o nome da instituição)', titulo: 'Título', ano: 'Ano', edicao: 'Edição', local: 'Cidade', editora: 'Editora', revista: 'Revista', volume: 'Volume', numero: 'Número', paginas: 'Páginas', url: 'Endereço (URL)', acesso: 'Data de acesso', instituicao: 'Instituição', editoraSite: 'Site' };
const autoresDe = (t) => String(t || '').split('\n').map((s) => s.trim()).filter(Boolean).map((s) => (s.includes(',') ? { sobrenome: s.split(',')[0].trim(), nome: s.split(',').slice(1).join(',').trim() } : s.split(/\s+/).length > 1 && !ehInstituicao(s) ? { sobrenome: s.split(/\s+/).pop(), nome: s.split(/\s+/).slice(0, -1).join(' ') } : { sobrenome: s, nome: '', entidade: true })).slice(0, 20);
const autoresTexto = (a) => (a || []).map((x) => x.sobrenome + (x.nome ? ', ' + x.nome : '')).join('\n');

export function JanelaFonte({ dados, aoOk, aoFechar }) {
  const f0 = dados.fonte || { tipo: 'livro', autores: [] };
  const [f, setF] = useState({ ...f0, autoresT: autoresTexto(f0.autores) }), [pg, setPg] = useState('');
  const campo = (k) => (k === 'autores'
    ? <label key={k} className="campo rg-campo"><span>{ROT_FONTE.autores}</span><textarea rows={2} value={f.autoresT} data-campo="autores" onChange={(e) => setF({ ...f, autoresT: e.target.value })} {...parar} /></label>
    : <label key={k} className="campo rg-campo"><span>{k === 'editora' && f.tipo === 'site' ? ROT_FONTE.editoraSite : ROT_FONTE[k]}</span><input type={k === 'acesso' ? 'date' : 'text'} value={f[k] || ''} maxLength={k === 'url' ? 300 : 200} data-campo={k} onChange={(e) => setF({ ...f, [k]: e.target.value })} {...parar} /></label>);
  const ok = () => { const { autoresT, ...r } = f; aoOk({ fonte: { ...r, autores: autoresDe(autoresT) }, editar: !!dados.fonte, citar: !!dados.citar, pagina: pg, lista: dados.lista || 'atual' }); };
  return (
    <Janela titulo={dados.fonte ? 'Editar Fonte' : 'Criar Fonte'} icone="n:fonteBib" aoFechar={aoFechar} classe="rg-jan dc-jan" rodape={okCancela(ok, dados.citar ? 'Inserir citação' : 'OK', aoFechar, !String(f.titulo || '').trim())}>
      <div className="janela-c" data-janela-fonte>
        <label className="campo rg-campo"><span>Tipo de fonte</span><select value={f.tipo} data-campo="tipo" onChange={(e) => setF({ ...f, tipo: e.target.value })}>{Object.entries(dados.ler().tipos).map(([k, t]) => <option key={k} value={k}>{t}</option>)}</select></label>
        {CAMPOS_FONTE[f.tipo].map(campo)}
        {dados.citar && <label className="campo rg-campo"><span>Página citada (opcional)</span><input value={pg} maxLength={20} data-campo="pagina" onChange={(e) => setPg(e.target.value)} {...parar} /></label>}
        <p className="dc-dica">A fonte fica no documento e também na Lista Mestra deste aparelho, para usar em outros documentos.</p>
      </div>
    </Janela>
  );
}

export function JanelaCitacao({ dados, cmd, aoNova, aoFechar }) {
  const d = dados.ler(), [tag, setTag] = useState(''), [pg, setPg] = useState('');
  return (
    <Janela titulo="Inserir Citação" icone="n:citacao" aoFechar={aoFechar} classe="rg-jan dc-jan" rodape={<><button type="button" className="btn sm" data-citacao-nova onClick={aoNova}><Icone n="mais" />Adicionar Nova Fonte…</button><span style={{ flex: 1 }} /><button type="button" className="btn sm" onClick={aoFechar}>Cancelar</button><button type="button" className="btn sm primary" data-janela-ok disabled={!tag} onClick={() => { cmd('referencias.aplicarCitacao|' + JSON.stringify({ tag, pagina: pg })); aoFechar(); }}>Inserir</button></>}>
      <div className="janela-c" data-janela-citacao>
        <p className="dc-dica">Estilo: <b>{d.estilos[d.estilo]}</b></p>
        {!d.atual.length ? <p className="dc-dica">Ainda não há fontes neste documento. Use <b>Adicionar Nova Fonte…</b> (ou copie da Lista Mestra em Gerenciar Fontes).</p> : (
          <ul className="dc-ind-lista" data-citacao-fontes>{d.atual.map((f) => (
            <li key={f.tag}><label className="dc-marca"><input type="radio" name="cit" checked={tag === f.tag} data-citar={f.tag} onChange={() => setTag(f.tag)} /> <span>{(f.autores[0] ? f.autores[0].sobrenome + (f.autores.length > 1 ? ' et al.' : '') + ' · ' : '') + f.titulo + (f.ano ? ' (' + f.ano + ')' : '')}</span></label></li>))}</ul>)}
        <label className="campo rg-campo"><span>Página citada (opcional)</span><input value={pg} maxLength={20} data-campo="pagina" onChange={(e) => setPg(e.target.value)} {...parar} /></label>
      </div>
    </Janela>
  );
}

export function JanelaFontes({ dados, cmd, aoEditar, aoFechar }) {
  const [d, setD] = useState(dados.ler()), [sel, setSel] = useState({ lista: '', tag: '' }), [q, setQ] = useState('');
  const fazer = (c) => { cmd(c); setTimeout(() => setD(dados.ler()), 80); };
  const filtra = (l) => l.filter((f) => !q || (f.titulo + ' ' + (f.autores || []).map((a) => a.sobrenome).join(' ')).toLowerCase().includes(q.toLowerCase()));
  const lista = (nome, l, rot) => (
    <section className="rg-cartao dc-fontes-col" data-fontes={nome}><h3>{rot} <small>({l.length})</small></h3>
      <ul className="dc-ind-lista">{filtra(l).map((f) => (
        <li key={f.tag} className={sel.lista === nome && sel.tag === f.tag ? 'on' : ''}><label className="dc-marca"><input type="radio" name="fte" checked={sel.lista === nome && sel.tag === f.tag} data-fonte={nome + ':' + f.tag} onChange={() => setSel({ lista: nome, tag: f.tag })} /> <span>{nome === 'atual' && d.citadas.includes(f.tag) ? '✓ ' : ''}{(f.autores[0] ? f.autores[0].sobrenome + ' · ' : '') + f.titulo + (f.ano ? ' (' + f.ano + ')' : '')}</span></label></li>))}</ul>
    </section>);
  const f = sel.tag ? (sel.lista === 'atual' ? d.atual : d.mestra).find((x) => x.tag === sel.tag) : null;
  return (
    <Janela titulo="Gerenciador de Fontes" icone="n:gerenciarFontes" aoFechar={aoFechar} classe="rg-jan dc-jan dc-jan-larga" rodape={<><span style={{ flex: 1 }} /><button type="button" className="btn sm primary" data-janela-ok onClick={aoFechar}>Fechar</button></>}>
      <div className="janela-c" data-janela-fontes>
        <input className="dc-cw-busca" value={q} placeholder="Procurar fonte" aria-label="Procurar fonte" data-campo="busca" onChange={(e) => setQ(e.target.value)} {...parar} />
        <div className="dc-fontes">
          {lista('mestra', d.mestra, 'Lista Mestra (este aparelho)')}
          <div className="dc-fontes-bt">
            <button type="button" className="btn sm" disabled={sel.lista !== 'mestra'} data-fonte-copiar="atual" onClick={() => fazer('referencias.copiarFonte|' + JSON.stringify({ tag: sel.tag, para: 'atual' }))}>Copiar →</button>
            <button type="button" className="btn sm" disabled={sel.lista !== 'atual'} data-fonte-copiar="mestra" onClick={() => fazer('referencias.copiarFonte|' + JSON.stringify({ tag: sel.tag, para: 'mestra' }))}>← Copiar</button>
            <button type="button" className="btn sm" disabled={!f} data-fonte-editar onClick={() => aoEditar(f, sel.lista)}>Editar…</button>
            <button type="button" className="btn sm ic" disabled={!f} aria-label="Excluir a fonte" title="Excluir" data-fonte-excluir onClick={() => { fazer('referencias.excluirFonte|' + JSON.stringify({ tag: sel.tag, de: sel.lista })); setSel({ lista: '', tag: '' }); }}><Icone n="lixeira" /></button>
          </div>
          {lista('atual', d.atual, 'Lista Atual (este documento)')}
        </div>
        <p className="dc-dica">✓ = citada no texto. Estilo: <b>{d.estilos[d.estilo]}</b>.</p>
      </div>
    </Janela>
  );
}

/* ---------- v0.6.152 (0.7.6d): Campo, Fórmula, Marcar Entrada e Partes Rápidas ---------- */
export function JanelaCampo({ dados, aoOk, aoFechar }) {
  const [cod, setCod] = useState('DATE'), [fmt, setFmt] = useState(dados.formatos[0]);
  const def = dados.campos.find((c) => c[0] === cod) || dados.campos[0], data = /DATE|TIME/.test(cod);
  const previa = cod === 'PAGE' ? '1 (o número da página onde ficar)' : dados.previa(cod, data ? fmt : '') || '(vazio)';
  let g = '';
  return (
    <Janela titulo="Campo" icone="n:campoWord" aoFechar={aoFechar} classe="rg-jan dc-jan" rodape={okCancela(() => aoOk({ codigo: cod, formato: data ? fmt : '' }), 'Inserir', aoFechar)}>
      <div className="janela-c" data-janela-campo>
        <select size={9} value={cod} data-campo="codigo" aria-label="Nome do campo" className="dc-idioma-lista" onChange={(e) => { const n = e.target.value; setCod(n); if (/DATE|TIME/.test(n)) setFmt((n === 'TIME' && dados.formatos.find((f) => /^H/i.test(f))) || dados.formatos[0]); }}>
          {dados.campos.map(([k, nome, grupo]) => { const cab = grupo !== g ? (g = grupo) : null; return [cab && <option key={'g' + grupo} disabled>— {grupo} —</option>, <option key={k} value={k}>{nome}</option>]; })}
        </select>
        <p className="dc-dica">{def[3]}</p>
        {data && <label className="campo rg-campo"><span>Formato</span><select value={fmt} data-campo="formato" onChange={(e) => setFmt(e.target.value)}>{dados.formatos.map((f) => <option key={f} value={f}>{dados.previa(cod, f) || f}</option>)}</select></label>}
        <section className="rg-cartao"><h3>Como vai ficar</h3><p className="dc-dica" data-campo-previa>{previa}</p><p className="dc-dica">Código do campo: <code>{data ? `${cod} \\@ "${fmt}"` : cod}</code></p></section>
        <p className="dc-dica">O campo se atualiza com F9 (Atualizar Campos).</p>
      </div>
    </Janela>
  );
}

export function JanelaFormula({ dados, aoOk, aoFechar }) {
  const [f, setF] = useState(dados.formula || '='), [fmt, setFmt] = useState('');
  return (
    <Janela titulo="Fórmula" icone="n:formulaTab" aoFechar={aoFechar} classe="rg-jan dc-jan" rodape={okCancela(() => aoOk({ formula: f, formato: fmt }), 'OK', aoFechar, f.trim().length < 2)}>
      <div className="janela-c" data-janela-formula>
        <label className="campo rg-campo"><span>Fórmula (ABOVE = acima, LEFT = à esquerda, ou células como B2:B5)</span><input value={f} data-campo="formula" autoFocus onChange={(e) => setF(e.target.value)} {...parar} /></label>
        <label className="campo rg-campo"><span>Formato do número</span><select value={fmt} data-campo="formato" onChange={(e) => setFmt(e.target.value)}>{dados.formatos.map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
        <label className="campo rg-campo"><span>Colar função</span><select value="" data-campo="funcao" onChange={(e) => { if (e.target.value) setF((x) => (x.trim() === '=' ? '=' : x) + e.target.value + '()'); }}><option value="">Escolher…</option>{dados.funcoes.map(([k, v]) => <option key={k} value={k}>{k} ({v})</option>)}</select></label>
        <p className="dc-dica">Como no Word: SUM soma, AVERAGE faz a média, COUNT conta, MAX e MIN, PRODUCT multiplica. A conta se refaz com F9.</p>
      </div>
    </Janela>
  );
}

export function JanelaEntrada({ dados, aoOk, aoFechar }) {
  const [e, setE] = useState(dados.entrada || ''), [s, setS] = useState('');
  return (
    <Janela titulo="Marcar Entrada de Índice" icone="n:marcarEntrada" aoFechar={aoFechar} classe="rg-jan dc-jan" rodape={<><span style={{ flex: 1 }} /><button type="button" className="btn sm" onClick={aoFechar}>Cancelar</button><button type="button" className="btn sm" disabled={!e.trim()} data-entrada-todas onClick={() => aoOk({ entrada: e, sub: s, todas: true })}>Marcar Todas</button><button type="button" className="btn sm primary" data-janela-ok disabled={!e.trim()} onClick={() => aoOk({ entrada: e, sub: s })}>Marcar</button></>}>
      <div className="janela-c" data-janela-entrada>
        <label className="campo rg-campo"><span>Entrada principal</span><input value={e} maxLength={80} data-campo="entrada" autoFocus onChange={(x) => setE(x.target.value)} {...parar} /></label>
        <label className="campo rg-campo"><span>Subentrada (opcional)</span><input value={s} maxLength={80} data-campo="sub" onChange={(x) => setS(x.target.value)} {...parar} /></label>
        <p className="dc-dica">A marca fica escondida no texto (aparece com Mostrar Tudo). Depois, Inserir Índice monta a lista com as páginas.</p>
      </div>
    </Janela>
  );
}

export function JanelaPartes({ dados, cmd, aoFechar }) {
  const [l, setL] = useState(dados.ler()), [q, setQ] = useState('');
  const vis = l.filter((x) => (!dados.galeria || x.galeria === dados.galeria) && (!q || (x.nome + ' ' + x.texto).toLowerCase().includes(q.toLowerCase())));
  return (
    <Janela titulo={dados.galeria === 'AutoTexto' ? 'AutoTexto' : 'Partes Rápidas'} icone="n:partesRapidas" aoFechar={aoFechar} classe="rg-jan dc-jan" rodape={<><span style={{ flex: 1 }} /><button type="button" className="btn sm primary" data-janela-ok onClick={aoFechar}>Fechar</button></>}>
      <div className="janela-c" data-janela-partes>
        <input className="dc-cw-busca" value={q} placeholder="Procurar" aria-label="Procurar" data-campo="busca" onChange={(e) => setQ(e.target.value)} {...parar} />
        {!vis.length ? <p className="dc-dica" data-partes-vazio>Ainda não há {dados.galeria === 'AutoTexto' ? 'AutoTexto' : 'Partes Rápidas'} neste aparelho. Escolha um trecho do texto e use <b>Salvar Seleção na Galeria</b>.</p> : (
          <ul className="dc-ind-lista" data-partes>{vis.map((x) => (
            <li key={x.id} data-parte={x.id}><span><b>{x.nome}</b><small> · {x.galeria} · {x.texto}</small></span>
              <button type="button" className="btn sm" data-parte-inserir={x.id} onClick={() => { aoFechar(); cmd('partes.inserir|' + x.id); }}>Inserir</button>
              <button type="button" className="btn sm ic" aria-label={`Excluir ${x.nome}`} title="Excluir" data-parte-excluir={x.id} onClick={() => { cmd('partes.excluir|' + x.id); setTimeout(() => setL(dados.ler()), 60); }}><Icone n="lixeira" /></button></li>))}</ul>)}
        <p className="dc-dica">Ficam guardadas neste aparelho.</p>
      </div>
    </Janela>
  );
}

export function JanelaSalvarParte({ dados, aoOk, aoFechar }) {
  const [nome, setNome] = useState(dados.nome || ''), [gal, setGal] = useState(dados.galeria || 'Partes Rápidas');
  return (
    <Janela titulo="Criar Bloco de Construção" icone="n:partesRapidas" aoFechar={aoFechar} classe="rg-jan dc-jan" rodape={okCancela(() => aoOk({ nome, galeria: gal }), 'OK', aoFechar, !nome.trim())}>
      <div className="janela-c" data-janela-salvar-parte>
        <label className="campo rg-campo"><span>Nome</span><input value={nome} maxLength={60} data-campo="nome" autoFocus onChange={(e) => setNome(e.target.value)} {...parar} /></label>
        <label className="campo rg-campo"><span>Galeria</span><select value={gal} data-campo="galeria" onChange={(e) => setGal(e.target.value)}><option>Partes Rápidas</option><option>AutoTexto</option></select></label>
      </div>
    </Janela>
  );
}

/* v0.6.153 (0.7.6e): Editar Campo (o código do campo) */
export function JanelaEditarCampo({ dados, aoOk, aoFechar }) {
  const [c, setC] = useState(dados.codigo || '');
  return (
    <Janela titulo="Editar Campo" icone="n:codigoCampo" subtitulo={dados.travado ? 'Campo travado: o F9 não muda o resultado' : 'O resultado se refaz ao confirmar'} aoFechar={aoFechar} classe="rg-jan dc-jan" rodape={okCancela(() => aoOk({ codigo: c, ini: dados.ini }), 'OK', aoFechar, !c.trim())}>
      <div className="janela-c" data-janela-editar-campo>
        <label className="campo rg-campo"><span>Código do campo</span><input value={c} data-campo="codigo" autoFocus spellCheck={false} onChange={(e) => setC(e.target.value)} {...parar} /></label>
        <p className="dc-dica">Exemplos: <code>DATE \@ "dd/MM/yyyy"</code>, <code>PAGE</code>, <code>NUMPAGES</code>, <code>AUTHOR</code>, <code>= SUM(ABOVE)</code>. Alt+F9 mostra o código de todos os campos no texto.</p>
      </div>
    </Janela>
  );
}

/* v0.6.153 (0.7.6e): Marcar Citação (Índice de Autoridades) */
export function JanelaMarcarCitacao({ dados, aoOk, aoFechar }) {
  const [o, setO] = useState({ longa: dados.longa || '', curta: dados.curta || '', categoria: dados.categoria || 1 });
  const vazio = !o.longa.trim() && !o.curta.trim();
  return (
    <Janela titulo="Marcar Citação" icone="n:marcarCitacao" subtitulo="Índice de Autoridades" aoFechar={aoFechar} classe="rg-jan dc-jan" rodape={<><span style={{ flex: 1 }} /><button type="button" className="btn sm" onClick={aoFechar}>Cancelar</button><button type="button" className="btn sm" disabled={vazio} data-citacao-todas onClick={() => aoOk({ ...o, todas: true })}>Marcar Todas</button><button type="button" className="btn sm primary" data-janela-ok disabled={vazio} onClick={() => aoOk(o)}>Marcar</button></>}>
      <div className="janela-c" data-janela-marcar-citacao>
        <label className="campo rg-campo"><span>Citação longa (como aparece no índice)</span><textarea rows={3} value={o.longa} maxLength={250} data-campo="longa" autoFocus onChange={(e) => setO({ ...o, longa: e.target.value })} {...parar} /></label>
        <label className="campo rg-campo"><span>Citação abreviada (como aparece no texto)</span><input value={o.curta} maxLength={120} data-campo="curta" onChange={(e) => setO({ ...o, curta: e.target.value })} {...parar} /></label>
        <label className="campo rg-campo"><span>Categoria</span><select value={o.categoria} data-campo="categoria" onChange={(e) => setO({ ...o, categoria: Number(e.target.value) })}>{dados.categorias.map((c, i) => <option key={c} value={i + 1}>{c}</option>)}</select></label>
        {!!(dados.curtas || []).length && <section className="rg-cartao"><h3>Já marcadas</h3><select size={Math.min(5, dados.curtas.length + 1)} data-campo="marcadas" aria-label="Citações já marcadas" className="dc-idioma-lista" value="" onChange={(e) => { const x = dados.curtas[Number(e.target.value)]; if (x) setO({ longa: x.longa, curta: x.curta, categoria: x.categoria }); }}>{dados.curtas.map((x, i) => <option key={i} value={i}>{x.curta}</option>)}</select></section>}
        <p className="dc-dica">Marcar põe a marca escondida depois do texto escolhido; Marcar Todas procura as outras vezes em que a citação aparece. As marcas aparecem com Mostrar Tudo.</p>
      </div>
    </Janela>
  );
}

/* v0.6.153 (0.7.6e): Inserir Índice de Autoridades */
export function JanelaIndiceAutoridades({ dados, aoOk, aoFechar }) {
  const [o, setO] = useState({ categoria: dados.categoria || 0, passim: dados.passim !== false, lider: dados.lider || 'dot' });
  return (
    <Janela titulo="Índice de Autoridades" icone="n:indiceAutoridades" aoFechar={aoFechar} classe="rg-jan dc-jan" rodape={okCancela(() => aoOk(o), 'Inserir', aoFechar)}>
      <div className="janela-c" data-janela-indice-autoridades>
        <section className="rg-cartao"><h3>Mostrar</h3>
          <label className="campo rg-campo"><span>Categoria</span><select value={o.categoria} data-campo="categoria" onChange={(e) => setO({ ...o, categoria: Number(e.target.value) })}><option value={0}>Todas</option>{dados.categorias.map((c, i) => <option key={c} value={i + 1}>{c}{(dados.usadas || []).includes(i + 1) ? '' : ' (sem citações)'}</option>)}</select></label>
          <label className="dc-marca"><input type="checkbox" checked={o.passim} data-campo="passim" onChange={(e) => setO({ ...o, passim: e.target.checked })} /> Usar passim (5 páginas ou mais)</label>
          <label className="campo rg-campo"><span>Preenchimento até o número</span><select value={o.lider} data-campo="lider" onChange={(e) => setO({ ...o, lider: e.target.value })}>{LIDERES.map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
        </section>
        <p className="dc-dica">As citações vêm das marcas feitas com Marcar Citação. Depois de mudar o texto, use Atualizar Tabela.</p>
      </div>
    </Janela>
  );
}
