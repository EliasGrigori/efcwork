/* Vértice Docs · Documento (v0.6.110, 0.7.0f): Arquivo › Informações e Propriedades, como a página Informações do Word.
   Três partes: o arquivo (onde está, quem criou e quem alterou), as estatísticas (como Revisão › Contar palavras do Word)
   e as propriedades do .docx (Título, Assunto, Autor, Palavras-chave, Categoria e Comentários), que vão no Salvar como Word. */
import { useState } from 'react';
import { Janela } from '../ui/comum.jsx';
import { EDITAVEIS } from './docx/propriedades.js';

const ROTULOS = { titulo: 'Título', assunto: 'Assunto', autor: 'Autor', palavrasChave: 'Palavras-chave', categoria: 'Categoria', comentarios: 'Comentários' };
const n = (x) => Number(x || 0).toLocaleString('pt-BR');
const dataIso = (iso) => { if (!iso) return ''; const d = new Date(iso); return Number.isNaN(d.getTime()) ? iso : d.toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' }); };

function Linha({ rotulo, valor, dado }) {
  return <div className="dc-info-l" data-info={dado}><span>{rotulo}</span><b>{valor || '—'}</b></div>;
}

export function JanelaInfo({ ficha, est, props, podeEditar, dataHora, aoOk, aoFechar }) {
  const [v, setV] = useState(() => Object.fromEntries(EDITAVEIS.map((k) => [k, props[k] || ''])));
  const mudou = EDITAVEIS.filter((k) => (v[k] || '') !== (props[k] || ''));
  const ok = () => (mudou.length ? aoOk(Object.fromEntries(mudou.map((k) => [k, v[k].trim()]))) : aoFechar());
  const onde = ficha.pastaNome ? `Documentos internos › ${ficha.pastaNome}` : 'Neste aparelho';
  return (
    <Janela titulo="Informações e Propriedades" icone="info" aoFechar={aoFechar} classe="rg-jan dc-jan dc-jan-info"
      rodape={<><span style={{ flex: 1 }} />
        <button type="button" className="btn sm" onClick={aoFechar}>{podeEditar ? 'Cancelar' : 'Fechar'}</button>
        {podeEditar && <button type="button" className="btn sm primary" data-janela-ok onClick={ok}>Salvar</button>}</>}>
      <div className="janela-c" data-janela-info>
        <section className="rg-cartao">
          <h3>Arquivo</h3>
          <Linha rotulo="Nome" valor={ficha.nome} dado="nome" />
          <Linha rotulo="Onde está" valor={onde} dado="onde" />
          <Linha rotulo="Criado" valor={[dataHora(ficha.criadoEm), ficha.criadoPor].filter(Boolean).join(' · ')} dado="criado" />
          <Linha rotulo="Alterado" valor={[dataHora(ficha.alteradoEm), ficha.alteradoPor].filter(Boolean).join(' · ')} dado="alterado" />
          {props.criado && <Linha rotulo="Criado no Word" valor={dataIso(props.criado)} dado="criadoWord" />}
        </section>
        <section className="rg-cartao">
          <h3>Estatísticas</h3>
          <div className="dc-info-grade">
            <Linha rotulo="Páginas" valor={n(est.paginas)} dado="paginas" />
            <Linha rotulo="Palavras" valor={n(est.palavras)} dado="palavras" />
            <Linha rotulo="Caracteres (sem espaços)" valor={n(est.semEspaco)} dado="semEspaco" />
            <Linha rotulo="Caracteres (com espaços)" valor={n(est.caracteres)} dado="caracteres" />
            <Linha rotulo="Parágrafos" valor={n(est.paragrafos)} dado="paragrafos" />
            <Linha rotulo="Linhas" valor={n(est.linhas)} dado="linhas" />
          </div>
        </section>
        <section className="rg-cartao">
          <h3>Propriedades</h3>
          {EDITAVEIS.map((k) => (
            <label key={k} className={'campo rg-campo' + (k === 'comentarios' ? ' col' : '')}>
              <span>{ROTULOS[k]}</span>
              {k === 'comentarios'
                ? <textarea rows={3} value={v[k]} data-campo={k} disabled={!podeEditar} maxLength={2000} onChange={(e) => setV({ ...v, [k]: e.target.value })} />
                : <input type="text" value={v[k]} data-campo={k} disabled={!podeEditar} maxLength={2000} onChange={(e) => setV({ ...v, [k]: e.target.value })} />}
            </label>
          ))}
          {props.ultimoAutor && <Linha rotulo="Última modificação por" valor={props.ultimoAutor} dado="ultimoAutor" />}
          <p className="dc-info-nota">As propriedades vão dentro do arquivo no Salvar como Word, como no Word.</p>
        </section>
      </div>
    </Janela>
  );
}
