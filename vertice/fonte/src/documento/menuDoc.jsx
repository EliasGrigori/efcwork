/* Vértice Docs v0.6.201 (etapa 0.8.11, R52): o botão direito do Documento, como no Word 365.
   Texto: Recortar, Copiar, Opções de Colagem (Manter Formatação Original, Mesclar Formatação, Manter Somente Texto), Fonte…,
   Parágrafo…, Marcadores, Numeração, Estilos, Sinônimos, Link e Novo Comentário; as correções do Editor do Vértice no alto.
   Tabela: Inserir, Excluir, Mesclar Células, Bordas e Propriedades da Tabela. Imagem: Alterar Imagem, Texto Alternativo,
   Quebra de Texto Automática, Inserir Legenda, Tamanho e Posição, Formatar. Em cima, a minibarra de formatação do Word.
   Shift + botão direito abre o menu do navegador (com as sugestões da ortografia, que vêm do corretor do navegador). */
import { MenuFlutuante } from '../ui/menuFlutuante.jsx';
import { Icone } from '../ui/comum.jsx';
import { MENUS_FAIXA, CAIXAS_FAIXA } from '../ui/faixaMenus.js';
import { MAPA } from '../ui/iconesFaixa.js';
import { PorId } from '../nucleo/comandos.js';

/** o ícone do comando, o mesmo da faixa */
const icDe = (id) => { const b = String(id).split('|')[0]; return MAPA[id] ? 'n:' + MAPA[id] : MAPA[b] ? 'n:' + MAPA[b] : PorId[b] ? PorId[b].ic : undefined; };

/** os itens de um menu da faixa como submenu do botão direito */
function doMenu(chave, exec) {
  const m = MENUS_FAIXA[chave];
  if (!m) return [];
  return m.itens.filter((x) => x && !x.cab).map((x) => (x === '-' ? '-' : typeof x === 'string' ? { nome: x, ic: icDe(x), fazer: () => exec(x), _id: x } : { nome: x.nome.replace(/\s{2,}/g, ' '), ic: x.ic || icDe(x.id), fazer: () => exec(x.id) }))
    .map((x) => (x._id ? { ...x, nome: nomeDoComando(x._id) } : x));
}
const nomeDoComando = (id) => (PorId[id] ? PorId[id].nome : id);

/** itens do menu: tipo 'texto' | 'tabela' | 'imagem'; achados = correções do Editor na palavra do clique */
export function itensMenuDoc({ tipo, exec, comando, achados = [], palavra = '', podeEditar = true, temSelecao = false, assinatura = false, titulo = null }) {
  const colar = { nome: 'Opções de Colagem:', icones: [
    { nome: 'Manter Formatação Original (K)', ic: 'colar', id: 'colarOrig', fazer: () => exec('editar.colar'), desligado: !podeEditar },
    { nome: 'Mesclar Formatação (M)', ic: 'n:colarMesclar', id: 'colarMesclar', fazer: () => exec('editar.colarMesclar'), desligado: !podeEditar },
    { nome: 'Manter Somente Texto (T)', ic: 'n:colarTexto', id: 'colarTexto', fazer: () => exec('editar.colarTexto'), desligado: !podeEditar }] };
  const correcoes = achados.filter((a) => a.troca != null).slice(0, 3).map((a) => ({ nome: a.troca || '(apagar)', ic: 'check', dica: a.nome, fazer: () => comando('editor.corrigir|' + JSON.stringify({ de: a.de, ate: a.ate, troca: a.troca })) }));
  const base = [
    ...(correcoes.length ? [...correcoes, '-'] : []),
    { nome: 'Recortar', ic: icDe('editar.recortar'), atalho: 'Ctrl+X', fazer: () => exec('editar.recortar'), desligado: !temSelecao || !podeEditar ? 'Escolha um trecho antes' : '' },
    { nome: 'Copiar', ic: icDe('editar.copiar'), atalho: 'Ctrl+C', fazer: () => exec('editar.copiar'), desligado: !temSelecao ? 'Escolha um trecho antes' : '' },
    colar,
  ];
  if (tipo === 'imagem') {
    const assin = assinatura ? [{ nome: 'Assinar…', ic: 'assinatura', fazer: () => exec('inserir.assinar'), desligado: !podeEditar }, { nome: 'Configuração da Assinatura…', ic: 'assinatura', fazer: () => exec('inserir.configurarAssinatura'), desligado: !podeEditar }, '-'] : []; /* v0.6.215 */
    return [...assin, ...base, '-',
      { nome: 'Alterar Imagem', ic: icDe('imagemDoc.alterar'), fazer: () => exec('imagemDoc.alterar') },
      { nome: 'Texto Alternativo…', ic: icDe('imagemDoc.textoAlt'), fazer: () => exec('imagemDoc.textoAlt') },
      { nome: 'Quebra de Texto Automática', ic: 'n:quebraTexto', sub: doMenu('quebraImgDoc', exec) },
      { nome: 'Inserir Legenda…', ic: icDe('referencias.legenda'), fazer: () => exec('referencias.legenda') },
      { nome: 'Tamanho e Posição…', ic: icDe('imagemDoc.layout'), fazer: () => exec('imagemDoc.layout') },
      { nome: 'Formatar Imagem…', ic: icDe('formaDoc.painel'), fazer: () => exec('formaDoc.painel') },
      '-', { nome: 'Link', ic: icDe('inserir.link'), fazer: () => exec('inserir.link') }, { nome: 'Novo Comentário', ic: icDe('editar.comentar'), fazer: () => exec('editar.comentar') }];
  }
  const texto = [
    '-', { nome: 'Fonte…', ic: icDe('formatar.janelaFonte'), fazer: () => exec('formatar.janelaFonte') }, { nome: 'Parágrafo…', ic: icDe('formatar.paragrafo'), fazer: () => exec('formatar.paragrafo') },
    { nome: 'Marcadores', ic: 'lista', sub: doMenu('marcadoresDoc', exec) }, { nome: 'Numeração', ic: 'numerada', sub: doMenu('numeradaDoc', exec) }, { nome: 'Estilos', ic: 'n:estilosDoc', sub: doMenu('estilosDoc', exec) },
    '-', { nome: 'Sinônimos…', ic: 'n:sinonimos', fazer: () => exec('revisao.sinonimos') },
    { nome: 'Link', ic: icDe('inserir.link'), fazer: () => exec('inserir.link') }, { nome: 'Novo Comentário', ic: icDe('editar.comentar'), fazer: () => exec('editar.comentar') },
  ];
  if (tipo === 'tabela') {
    return [...base, '-',
      { nome: 'Inserir', ic: 'inserir', sub: [{ nome: 'Inserir Colunas à Esquerda', ic: icDe('tabelaDoc.inserirEsquerda'), fazer: () => exec('tabelaDoc.inserirEsquerda') }, { nome: 'Inserir Colunas à Direita', ic: icDe('tabelaDoc.inserirDireita'), fazer: () => exec('tabelaDoc.inserirDireita') }, { nome: 'Inserir Linhas Acima', ic: icDe('tabelaDoc.inserirAcima'), fazer: () => exec('tabelaDoc.inserirAcima') }, { nome: 'Inserir Linhas Abaixo', ic: icDe('tabelaDoc.inserirAbaixo'), fazer: () => exec('tabelaDoc.inserirAbaixo') }] },
      { nome: 'Excluir', ic: 'n:excluirTab', sub: doMenu('excluirTabDoc', exec) },
      { nome: 'Mesclar Células', ic: icDe('tabelaDoc.mesclar'), fazer: () => exec('tabelaDoc.mesclar') }, { nome: 'Dividir Células…', ic: icDe('tabelaDoc.dividir'), fazer: () => exec('tabelaDoc.dividir') },
      { nome: 'Bordas', ic: 'n:bordas', sub: doMenu('bordasTabDoc', exec) },
      { nome: 'Propriedades da Tabela…', ic: icDe('tabelaDoc.propriedades'), fazer: () => exec('tabelaDoc.propriedades') },
      ...texto];
  }
  /* v0.6.236: num Título, recolher e expandir, como no Word */
  const rec = titulo && titulo.noTitulo ? ['-', { nome: 'Expandir/Recolher', ic: 'chevron', sub: [
    { nome: 'Expandir Título', fazer: () => comando('titulos.expandir'), desligado: titulo.recolhido ? '' : 'Ele já está aberto' }, { nome: 'Recolher Título', fazer: () => comando('titulos.recolher'), desligado: titulo.recolhido ? 'Ele já está recolhido' : '' }, '-',
    { nome: 'Expandir Todos os Títulos', fazer: () => comando('titulos.expandirTodos'), desligado: titulo.algum ? '' : 'Todos já estão abertos' }, { nome: 'Recolher Todos os Títulos', fazer: () => comando('titulos.recolherTodos'), desligado: titulo.todos ? 'Todos já estão recolhidos' : '' }] }] : [];
  return [...base, ...rec, ...texto];
}

/** a minibarra de formatação do Word, em cima do menu */
export function MiniBarraDoc({ exec, valor, fechar }) {
  const b = (cmd, ic, nome) => <button type="button" title={nome} aria-label={nome} data-mini={cmd} onClick={() => { fechar(); exec(cmd); }}><Icone n={icDe(cmd) || ic} /></button>;
  const fontes = CAIXAS_FAIXA.fonteDoc.opcoes(), tams = CAIXAS_FAIXA.tamanhoDoc.opcoes();
  const fonte = valor('valor.fonteDoc') || 'Calibri', tam = String(valor('valor.tamanhoDoc') || 11);
  return (
    <div role="toolbar" aria-label="Minibarra de formatação" data-minibarra-doc>
      <div className="mb-l">
        <select className="mb-fonte" aria-label="Fonte" value={fonte} onChange={(ev) => { fechar(); exec('formatar.fonteDoc|' + ev.target.value); }}>
          {!fontes.some((f) => f.v === fonte) && <option value={fonte}>{fonte}</option>}
          {fontes.map((f) => <option key={f.v} value={f.v}>{f.nome}</option>)}
        </select>
        <select className="mb-tam" aria-label="Tamanho da fonte" value={tam} onChange={(ev) => { fechar(); exec('formatar.tamanhoDoc|' + ev.target.value); }}>
          {!tams.some((t) => String(t.v) === tam) && <option value={tam}>{tam.replace('.', ',')}</option>}
          {tams.map((t) => <option key={t.v} value={String(t.v)}>{t.nome}</option>)}
        </select>
        {b('formatar.aumentarFonte', 'letraMais', 'Aumentar Tamanho da Fonte')}{b('formatar.diminuirFonte', 'letraMenos', 'Diminuir Tamanho da Fonte')}
        <span className="mb-sep" />
        {b('editar.pincel', 'pincel', 'Pincel de Formatação')}{b('estilos.painel', 'n:estilosDoc', 'Estilos')}
      </div>
      <div className="mb-l">
        {b('formatar.negrito', 'negrito', 'Negrito')}{b('formatar.italico', 'italico', 'Itálico')}{b('formatar.sublinhado', 'sublinhado', 'Sublinhado')}
        <span className="mb-sep" />
        {b('formatar.realce', 'realce', 'Cor do Realce do Texto')}{b('formatar.corFonte', 'corfonte', 'Cor da Fonte')}
        <span className="mb-sep" />
        {b('formatar.lista', 'lista', 'Marcadores')}{b('formatar.numerada', 'numerada', 'Numeração')}
      </div>
    </div>
  );
}

export function MenuDoc({ x, y, itens, exec, valor, aoFechar }) {
  return <MenuFlutuante x={x} y={y} itens={itens} aoFechar={aoFechar} topo={<MiniBarraDoc exec={exec} valor={valor} fechar={aoFechar} />} />;
}
