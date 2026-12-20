/* Vértice Docs · Documento (v0.6.214, 0.8.15b): Arquivo › Opções, como a janela Opções do Word: as categorias à esquerda e,
   à direita, as opções que o Vértice já tem (nada inventado). As caixas valem no OK; os botões abrem a janela daquela opção.
   Carrega só quando abre. */
import { useState } from 'react';
import { Janela } from '../ui/comum.jsx';
import { iniciaisDe } from './comentariosXml.js';

const parar = { onKeyDown: (e) => { if (e.key !== 'Escape' && e.key !== 'Enter') e.stopPropagation(); }, onKeyUp: (e) => e.stopPropagation() };
export const CATEGORIAS_OPCOES = [['geral', 'Geral'], ['exibir', 'Exibir'], ['revisao', 'Revisão de Texto'], ['salvar', 'Salvar'], ['idioma', 'Idioma'], ['acessibilidade', 'Acessibilidade'], ['avancado', 'Avançado'], ['faixa', 'Personalizar Faixa de Opções']];
const CAIXAS = { regua: 'exibir.regua', grade: 'exibir.grade', marcas: 'exibir.marcas', areaEscura: 'exibir.areaEscura', ortografia: 'ortografia.aoDigitar' };

export function JanelaOpcoesDoc({ dados, aoOk, aoAbrir, aoFechar }) {
  const [cat, setCat] = useState(dados.cat || 'geral');
  const [v, setV] = useState({ nome: dados.nome || '', ...dados.lig });
  const set = (k, x) => setV((o) => ({ ...o, [k]: x }));
  const marca = (k, rotulo, dica) => <label className="dc-marca"><input type="checkbox" checked={!!v[k]} data-op={k} onChange={(e) => set(k, e.target.checked)} /> {rotulo}{dica && <small className="dc-op-dica"> {dica}</small>}</label>;
  const botao = (cmd, rotulo) => <button type="button" className="btn sm" data-op-abrir={cmd} onClick={() => aoAbrir(cmd)}>{rotulo}</button>;
  const ok = () => {
    const alternar = Object.keys(CAIXAS).filter((k) => !!v[k] !== !!dados.lig[k]).map((k) => CAIXAS[k]);
    aoOk({ nome: !dados.login && v.nome.trim() !== (dados.nome || '') ? v.nome.trim() : null, alternar });
  };
  const rodape = <><span style={{ flex: 1 }} /><button type="button" className="btn sm" onClick={aoFechar}>Cancelar</button><button type="button" className="btn sm primary" data-janela-ok onClick={ok}>OK</button></>;
  const corpo = {
    geral: <>
      <section className="rg-cartao"><span className="rg-cab">PERSONALIZAR SUA CÓPIA DO VÉRTICE</span>
        <label className="campo rg-campo"><span>Nome de usuário</span><input type="text" value={dados.login || v.nome} maxLength={60} disabled={!!dados.login} data-op="nome" placeholder="Aparece nos comentários e nas alterações" onChange={(e) => set('nome', e.target.value)} {...parar} /></label>
        <label className="campo rg-campo"><span>Iniciais</span><input type="text" value={(dados.login || v.nome).trim() ? iniciaisDe(dados.login || v.nome) : ''} disabled data-op="iniciais" /></label>
        {dados.login && <p className="dc-dica">Dentro do Cwork, o nome vem da sua conta.</p>}
      </section>
      <section className="rg-cartao"><span className="rg-cab">TEMA</span><p className="dc-dica">O tema do Vértice (claro ou escuro) vale para tudo: Planilha, Documento e Quadro.</p>{botao('exibir.tema', 'Escolher o tema…')}</section>
    </>,
    exibir: <section className="rg-cartao"><span className="rg-cab">MOSTRAR NA TELA</span>
      {marca('regua', 'Régua')}{marca('grade', 'Linhas de grade')}{marca('marcas', 'Marcas de formatação', '(¶, espaços e tabulações)')}{marca('areaEscura', 'Área de trabalho escura no tema escuro')}
    </section>,
    revisao: <>
      <section className="rg-cartao"><span className="rg-cab">AO CORRIGIR A ORTOGRAFIA</span>{marca('ortografia', 'Verificar ortografia ao digitar')}
        <span className="dc-op-botoes">{botao('revisao.ortografia', 'Verificar o documento agora')}</span></section>
      <section className="rg-cartao"><span className="rg-cab">AUTOCORREÇÃO</span><p className="dc-dica">O que o Vértice troca enquanto você digita.</p>{botao('revisao.autocorrecao', 'Opções de AutoCorreção…')}</section>
    </>,
    salvar: <section className="rg-cartao"><span className="rg-cab">SALVAR DOCUMENTOS</span>
      <p className="dc-dica">O Vértice salva sozinho neste aparelho a cada mudança. Para levar o arquivo, use Arquivo › Salvar como Word.</p>
      <span className="dc-op-botoes">{botao('arquivo.recuperarNaoSalvos', 'Recuperar Documentos Não Salvos…')}{botao('arquivo.historicoVersoes', 'Histórico de Versões')}</span></section>,
    idioma: <section className="rg-cartao"><span className="rg-cab">IDIOMA DE REVISÃO</span><p className="dc-dica">O idioma do texto escolhido (para a ortografia e a hifenização).</p>{botao('revisao.idioma', 'Definir Idioma de Revisão…')}</section>,
    acessibilidade: <section className="rg-cartao"><span className="rg-cab">ACESSIBILIDADE</span><p className="dc-dica">Procura o que atrapalha quem usa leitor de tela: imagem sem texto alternativo, tabela sem cabeçalho, pouco contraste.</p>{botao('revisao.acessibilidade', 'Verificar Acessibilidade')}</section>,
    avancado: <section className="rg-cartao"><span className="rg-cab">AVANÇADO</span>
      <span className="dc-op-botoes">{botao('pagina.opcoesHifenizacao', 'Opções de Hifenização…')}{botao('arquivo.compatibilidade', 'Verificar Compatibilidade…')}</span></section>,
    faixa: <section className="rg-cartao"><span className="rg-cab">PERSONALIZAR</span>
      <p className="dc-dica">Esconda guias e grupos ou crie a sua guia; escolha as suas teclas de atalho (ficam neste aparelho).</p>
      <span className="dc-op-botoes">{botao('ferramentas.personalizarFaixa', 'Personalizar a Faixa de Opções…')}{botao('ferramentas.personalizarTeclado', 'Atalhos de teclado: Personalizar…')}</span></section>,
  };
  return (
    <Janela titulo="Opções do Vértice Docs" icone="n:opcoesDoc" subtitulo="Do Documento, neste aparelho" aoFechar={aoFechar} classe="rg-jan dc-jan dc-jan-opcoes" rodape={rodape}>
      <div className="janela-c dc-op" data-janela-opcoes-doc>
        <nav className="dc-op-cats" role="tablist" aria-label="Categorias">{CATEGORIAS_OPCOES.map(([k, n]) => <button key={k} type="button" role="tab" aria-selected={cat === k} className={cat === k ? 'on' : undefined} data-op-cat={k} onClick={() => setCat(k)}>{n}</button>)}</nav>
        <div className="dc-op-corpo" role="tabpanel" data-op-corpo={cat}>{corpo[cat]}</div>
      </div>
    </Janela>
  );
}
