/* Vértice Docs · Documento (v0.6.157, 0.7.7d): as janelas Novo a partir de Modelo, Salvar como Modelo, Números de Linha,
   Hifenização e Estilo de Tabela (novo e modificar). Carregam só quando abrem. */
import { useState } from 'react';
import { Icone, Janela } from '../ui/comum.jsx';
import { tirarModelo } from './modelosDoc.js';

const fmt = (n, casas = 2) => (Math.round(n * 10 ** casas) / 10 ** casas).toString().replace('.', ',');
const num = (t) => { const n = Number(String(t ?? '').replace(',', '.').replace(/[^\d.-]/g, '')); return String(t ?? '').trim() !== '' && Number.isFinite(n) ? n : null; };
const parar = { onKeyDown: (e) => { if (e.key !== 'Escape' && e.key !== 'Enter') e.stopPropagation(); }, onKeyUp: (e) => e.stopPropagation() };
const okCancela = (ok, rotulo, aoFechar, off) => <><span style={{ flex: 1 }} /><button type="button" className="btn sm" onClick={aoFechar}>Cancelar</button><button type="button" className="btn sm primary" data-janela-ok disabled={!!off} onClick={ok}>{rotulo || 'OK'}</button></>;
const Seg = ({ valor, setValor, opcoes, dado, rotulo }) => (
  <div className="rg-seg" role="radiogroup" aria-label={rotulo}>{opcoes.map(([k, n]) => <button key={k} type="button" role="radio" aria-checked={valor === k} aria-pressed={valor === k} className={'btn sm' + (valor === k ? ' on' : '')} data-campo={dado} data-valor={k} onClick={() => setValor(k)}>{n}</button>)}</div>
);
const Marca = ({ rotulo, valor, setValor, dado, off }) => <label className="dc-marca"><input type="checkbox" checked={!!valor} disabled={!!off} data-campo={dado} onChange={(e) => setValor(e.target.checked)} /> {rotulo}</label>;
const Campo = ({ rotulo, valor, setValor, dado, off, modo = 'decimal' }) => <label className="campo rg-campo"><span>{rotulo}</span><input inputMode={modo} value={valor} disabled={!!off} data-campo={dado} onChange={(e) => setValor(e.target.value)} {...parar} /></label>;
const Cor = ({ rotulo, valor, setValor, dado, nenhuma }) => (
  <label className="campo rg-campo"><span>{rotulo}</span><span className="dc-cor-linha"><input type="color" value={'#' + (valor || 'FFFFFF')} data-campo={dado} onChange={(e) => setValor(e.target.value.replace('#', '').toUpperCase())} />{nenhuma && <button type="button" className="btn sm" data-sem={dado} aria-pressed={!valor} onClick={() => setValor('')}>Nenhuma</button>}</span></label>
);
const quando = (t) => { try { return new Date(t).toLocaleDateString('pt-BR'); } catch { return ''; } };

/** Arquivo › Novo a partir de Modelo (e Modelos Pessoais): em branco, os prontos de qualidade e os guardados neste aparelho */
export function JanelaModelos({ dados, aoCriar, aoFechar }) {
  const [aba, setAba] = useState(dados.aba || 'todos'), [pessoais, setPessoais] = useState(dados.pessoais || []), [esc, setEsc] = useState(dados.aba === 'pessoais' && dados.pessoais[0] ? { tipo: 'pessoal', id: dados.pessoais[0].id } : { tipo: 'branco' });
  const igual = (o) => esc.tipo === o.tipo && (o.tipo === 'branco' || esc.k === o.k) && (o.tipo !== 'pessoal' || String(esc.id) === String(o.id));
  const cartao = (o, nome, dica, ic, extra = null) => (
    <li key={o.tipo + (o.k || o.id || '')} className={'dc-modelo' + (igual(o) ? ' on' : '')}>
      <button type="button" className="dc-modelo-bt" aria-pressed={igual(o)} data-modelo={o.k || o.id || 'branco'} onClick={() => setEsc(o)} onDoubleClick={() => aoCriar(o)}>
        <span className="dc-modelo-folha" aria-hidden="true"><Icone n={ic} /></span><b>{nome}</b><small>{dica}</small>
      </button>{extra}
    </li>
  );
  const tirar = (id) => { tirarModelo(id); const r = pessoais.filter((m) => String(m.id) !== String(id)); setPessoais(r); if (esc.tipo === 'pessoal' && String(esc.id) === String(id)) setEsc({ tipo: 'branco' }); };
  return (
    <Janela titulo="Novo a partir de Modelo" icone="n:modelo" subtitulo="O documento novo abre como cópia do modelo" aoFechar={aoFechar} classe="rg-jan dc-jan dc-jan-lst" rodape={okCancela(() => aoCriar(esc), 'Criar', aoFechar, aba === 'pessoais' && esc.tipo !== 'pessoal')}>
      <div className="janela-c" data-janela-modelos>
        <Seg valor={aba} setValor={setAba} dado="aba" rotulo="Que modelos mostrar" opcoes={[['todos', 'Prontos'], ['pessoais', `Pessoais (${pessoais.length})`]]} />
        {aba === 'todos' ? (
          <ul className="dc-modelos">
            {cartao({ tipo: 'branco' }, 'Documento em branco', 'Com o seu padrão de fonte e espaçamento', 'n:paginaBranco')}
            {(dados.prontos || []).map((p) => cartao({ tipo: 'pronto', k: p.k }, p.nome, p.dica, 'n:modelo'))}
          </ul>
        ) : pessoais.length ? (
          <ul className="dc-modelos">
            {pessoais.map((m) => cartao({ tipo: 'pessoal', id: m.id }, m.nome, 'Guardado em ' + quando(m.quando), 'n:modelo',
              <button type="button" className="dc-modelo-lixo" aria-label={'Excluir o modelo ' + m.nome} title="Excluir este modelo" data-tirar={m.id} onClick={() => tirar(m.id)}><Icone n="lixeira" /></button>))}
          </ul>
        ) : <p className="dc-vazio" data-sem-modelos>Nenhum modelo pessoal ainda. Abra um documento e use Arquivo › Salvar como Modelo. Os modelos ficam guardados só neste aparelho.</p>}
      </div>
    </Janela>
  );
}

/** Arquivo › Salvar como Modelo: guarda o documento aberto (texto, estilos, cabeçalhos) neste aparelho */
export function JanelaSalvarModelo({ dados, aoOk, aoFechar }) {
  const [nome, setNome] = useState(dados.nome || 'Modelo');
  const ok = () => nome.trim() && aoOk(nome.trim().slice(0, 80));
  return (
    <Janela titulo="Salvar como Modelo" icone="n:modelo" subtitulo="Fica guardado só neste aparelho" aoFechar={aoFechar} classe="rg-jan dc-jan" rodape={okCancela(ok, 'Salvar', aoFechar, !nome.trim())}>
      <div className="janela-c" data-janela-salvar-modelo>
        <label className="campo rg-campo"><span>Nome do modelo</span><input data-foco value={nome} data-campo="nome" maxLength={80} onChange={(e) => setNome(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') ok(); else if (e.key !== 'Escape') e.stopPropagation(); }} /></label>
        <p className="dc-nota">O modelo leva o texto, os estilos, os cabeçalhos e a configuração da página. Use em Arquivo › Novo a partir de Modelo.</p>
      </div>
    </Janela>
  );
}

/** Layout › Números de Linha › Opções de Numeração de Linha (Configurar Página › Layout › Números de Linha no Word) */
export function JanelaNumerosLinha({ dados, aoOk, aoFechar }) {
  const [ligado, setLigado] = useState(dados.ligado !== false), [inicio, setInicio] = useState(String(dados.inicio || 1)), [dist, setDist] = useState(dados.distancia ? fmt(dados.distancia) : ''), [contar, setContar] = useState(String(dados.contar || 1)), [modo, setModo] = useState(dados.modo || 'pagina');
  return (
    <Janela titulo="Números de Linha" icone="n:numerosLinha" subtitulo="Na seção do cursor" aoFechar={aoFechar} classe="rg-jan dc-jan" rodape={okCancela(() => aoOk({ ligado, inicio: Math.max(1, num(inicio) || 1), distancia: num(dist) || 0, contar: Math.max(1, num(contar) || 1), modo }), 'OK', aoFechar)}>
      <div className="janela-c" data-janela-numeros-linha>
        <section className="rg-cartao"><Marca rotulo="Adicionar numeração de linha" valor={ligado} setValor={setLigado} dado="ligado" /></section>
        <section className="rg-cartao"><h3>Contagem</h3>
          <div className="dc-grade">
            <Campo rotulo="Iniciar em" valor={inicio} setValor={setInicio} dado="inicio" off={!ligado} modo="numeric" />
            <Campo rotulo="Do texto (cm)" valor={dist} setValor={setDist} dado="distancia" off={!ligado} />
            <Campo rotulo="Intervalo de numeração" valor={contar} setValor={setContar} dado="contar" off={!ligado} modo="numeric" />
          </div>
        </section>
        <section className="rg-cartao"><h3>Numeração</h3><Seg valor={modo} setValor={setModo} dado="modo" rotulo="Quando recomeçar" opcoes={[['pagina', 'Reiniciar cada página'], ['secao', 'Reiniciar cada seção'], ['continuo', 'Contínua']]} /></section>
      </div>
    </Janela>
  );
}

/** Layout › Hifenização › Opções de Hifenização */
export function JanelaHifenizacao({ dados, aoOk, aoFechar }) {
  const [auto, setAuto] = useState(!!dados.auto), [maius, setMaius] = useState(dados.maiusculas !== false), [zona, setZona] = useState(fmt(dados.zona || 0.63)), [limite, setLimite] = useState(dados.limite ? String(dados.limite) : '');
  return (
    <Janela titulo="Hifenização" icone="n:hifenizacao" subtitulo="Vale para o documento todo" aoFechar={aoFechar} classe="rg-jan dc-jan" rodape={okCancela(() => aoOk({ auto, maiusculas: maius, zona: num(zona) || 0.63, limite: num(limite) || 0 }), 'OK', aoFechar)}>
      <div className="janela-c" data-janela-hifenizacao>
        <section className="rg-cartao">
          <Marca rotulo="Hifenizar automaticamente o documento" valor={auto} setValor={setAuto} dado="auto" />
          <Marca rotulo="Hifenizar palavras em MAIÚSCULAS" valor={maius} setValor={setMaius} dado="maiusculas" />
        </section>
        <section className="rg-cartao"><div className="dc-grade">
          <Campo rotulo="Zona de hifenização (cm)" valor={zona} setValor={setZona} dado="zona" />
          <label className="campo rg-campo"><span>Limitar hifens consecutivos</span><input inputMode="numeric" value={limite} placeholder="Sem limite" data-campo="limite" onChange={(e) => setLimite(e.target.value)} {...parar} /></label>
        </div></section>
        <p className="dc-nota">Parágrafos com "Não hifenizar" (Parágrafo › Quebras de linha e de página) ficam sem hifens.</p>
      </div>
    </Janela>
  );
}

/** Design da Tabela › Estilos › Novo Estilo de Tabela / Modificar Estilo de Tabela */
export function JanelaEstiloTabela({ dados, aoOk, aoFechar }) {
  const [v, setV] = useState({ nome: dados.nome || '', bordaCor: dados.bordaCor || '808080', bordaPt: fmt(dados.bordaPt || 0.5), semBorda: !!dados.semBorda, cabFundo: dados.cabFundo || '', cabCor: dados.cabCor || '', cabNegrito: !!dados.cabNegrito, tiras: dados.tiras || '', colNegrito: !!dados.colNegrito });
  const set = (k) => (x) => setV((o) => ({ ...o, [k]: x }));
  const borda = v.semBorda ? 'none' : `${Math.max(0.5, num(v.bordaPt) || 0.5)}px solid #${v.bordaCor || '000000'}`;
  const celula = (i, j) => ({ border: borda, padding: '3px 6px', background: i === 0 ? (v.cabFundo ? '#' + v.cabFundo : '') : (i % 2 === 1 && v.tiras ? '#' + v.tiras : ''), color: i === 0 && v.cabCor ? '#' + v.cabCor : '', fontWeight: (i === 0 && v.cabNegrito) || (j === 0 && i > 0 && v.colNegrito) ? 700 : 400 });
  return (
    <Janela titulo={dados.modo === 'modificar' ? 'Modificar Estilo de Tabela' : 'Novo Estilo de Tabela'} icone="n:estiloTabela" subtitulo="Aplicado à tabela do cursor" aoFechar={aoFechar} classe="rg-jan dc-jan dc-jan-lst" rodape={okCancela(() => aoOk({ ...v, bordaPt: num(v.bordaPt) || 0.5, modo: dados.modo }), 'OK', aoFechar, !v.nome.trim())}>
      <div className="janela-c" data-janela-estilo-tabela>
        <Campo rotulo="Nome" valor={v.nome} setValor={set('nome')} dado="nome" modo="text" />
        <section className="rg-cartao"><h3>Bordas</h3><div className="dc-grade">
          <Cor rotulo="Cor da borda" valor={v.bordaCor} setValor={set('bordaCor')} dado="bordaCor" />
          <Campo rotulo="Largura (pt)" valor={v.bordaPt} setValor={set('bordaPt')} dado="bordaPt" off={v.semBorda} />
        </div><Marca rotulo="Sem bordas" valor={v.semBorda} setValor={set('semBorda')} dado="semBorda" /></section>
        <section className="rg-cartao"><h3>Linha de cabeçalho</h3><div className="dc-grade">
          <Cor rotulo="Sombreamento" valor={v.cabFundo} setValor={set('cabFundo')} dado="cabFundo" nenhuma />
          <Cor rotulo="Cor do texto" valor={v.cabCor} setValor={set('cabCor')} dado="cabCor" nenhuma />
        </div><Marca rotulo="Negrito no cabeçalho" valor={v.cabNegrito} setValor={set('cabNegrito')} dado="cabNegrito" /></section>
        <section className="rg-cartao"><h3>Corpo</h3><div className="dc-grade">
          <Cor rotulo="Linhas em tiras" valor={v.tiras} setValor={set('tiras')} dado="tiras" nenhuma />
        </div><Marca rotulo="Negrito na primeira coluna" valor={v.colNegrito} setValor={set('colNegrito')} dado="colNegrito" /></section>
        <section className="rg-cartao"><h3>Prévia</h3>
          <table className="dc-previa-tab" data-previa-tabela style={{ borderCollapse: 'collapse', fontSize: 12 }}><tbody>
            {[['Item', 'Jan', 'Fev'], ['Leste', '7', '7'], ['Oeste', '6', '4'], ['Sul', '8', '7']].map((l, i) => <tr key={i}>{l.map((c, j) => <td key={j} style={celula(i, j)}>{c}</td>)}</tr>)}
          </tbody></table>
        </section>
      </div>
    </Janela>
  );
}

/** v0.6.214 (0.8.15b): Arquivo › Novo, como a página Novo do Word: Documento em branco em destaque, a busca e os modelos
    (Em Destaque são os prontos do Vértice; Pessoal são os guardados neste aparelho). Clique escolhe; Criar ou dois cliques abre. */
export function JanelaNovoDoc({ dados, aoCriar, aoFechar }) {
  const [q, setQ] = useState(''), [aba, setAba] = useState('destaque'), [esc, setEsc] = useState({ tipo: 'branco' });
  const pessoais = dados.pessoais || [], prontos = dados.prontos || [];
  const tem = (t) => !q.trim() || String(t || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').includes(q.trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''));
  const igual = (o) => esc.tipo === o.tipo && (o.tipo === 'branco' || (o.tipo === 'pronto' && esc.k === o.k) || (o.tipo === 'pessoal' && String(esc.id) === String(o.id)));
  const folha = (grande) => <span className={'dc-novo-folha' + (grande ? ' grande' : '')} aria-hidden="true"><i /><i /><i /><i /></span>;
  const cartao = (o, nome, dica, grande) => (
    <li key={o.tipo + (o.k || o.id || '')} className={'dc-novo-it' + (igual(o) ? ' on' : '') + (grande ? ' grande' : '')}>
      <button type="button" aria-pressed={igual(o)} data-novo-modelo={o.k || o.id || 'branco'} title={dica} onClick={() => setEsc(o)} onDoubleClick={() => aoCriar(o)}>{folha(grande)}<b>{nome}</b>{dica && <small>{dica}</small>}</button>
    </li>
  );
  const lista = aba === 'pessoal' ? pessoais.filter((m) => tem(m.nome)).map((m) => cartao({ tipo: 'pessoal', id: m.id }, m.nome, 'Guardado em ' + quando(m.quando)))
    : prontos.filter((p) => tem(p.nome + ' ' + p.dica)).map((p) => cartao({ tipo: 'pronto', k: p.k }, p.nome, p.dica));
  return (
    <Janela titulo="Novo" icone="n:paginaBranco" subtitulo="Um documento em branco ou a partir de um modelo" aoFechar={aoFechar} classe="rg-jan dc-jan dc-jan-novo" rodape={okCancela(() => aoCriar(esc), 'Criar', aoFechar)}>
      <div className="janela-c" data-janela-novo>
        <ul className="dc-novo-lista dc-novo-topo">{cartao({ tipo: 'branco' }, 'Documento em branco', 'Com o seu padrão de fonte e espaçamento', true)}</ul>
        <label className="dc-novo-busca"><Icone n="busca" /><input type="search" value={q} placeholder="Pesquisar modelos" aria-label="Pesquisar modelos" data-novo-busca onChange={(e) => setQ(e.target.value)} {...parar} /></label>
        <Seg valor={aba} setValor={setAba} dado="abaNovo" rotulo="Que modelos mostrar" opcoes={[['destaque', 'Em Destaque'], ['pessoal', `Pessoal (${pessoais.length})`]]} />
        {lista.length ? <ul className="dc-novo-lista">{lista}</ul>
          : <p className="dc-vazio" data-novo-vazio>{q.trim() ? 'Nenhum modelo com esse nome.' : 'Nenhum modelo pessoal ainda. Abra um documento e use Arquivo › Salvar como Modelo (fica só neste aparelho).'}</p>}
      </div>
    </Janela>
  );
}
