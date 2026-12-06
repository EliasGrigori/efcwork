/* Vértice Docs · Documento (v0.6.157, 0.7.7d): Inserir › Folha de Rosto; Layout › Números de Linha, Hifenização, Direção do Texto;
   Design da Tabela › Novo, Modificar e Excluir Estilo de Tabela; Formato da Forma › Criar Vínculo e Quebrar Vínculo (caixas de texto
   ligadas). Carrega no primeiro uso. */
import { TextSelection, NodeSelection } from 'prosemirror-state';
import { esquema, paraPm } from './esquema.js';
import { lerCorpo } from './docx/lerDocx.js';
import { porSect, filhoXml } from './docx/propsXml.js';
import { emTodasAsSecoes } from './secoes.js';
import { tabelaDaSelecao } from './comandosTabela.js';
import { comEstilo as tabelaComEstilo, estiloDaTabela } from './estilosTabela.js';
import * as F from './formatar.js';
import { capaXml, ehMarcaCapa } from './modelosDoc.js';
import { escapar } from './docx/xmlBruto.js';

const hex = (c) => String(c || '').replace('#', '').toUpperCase() || 'auto';
export function acoesModelos({ ctx, pars, fazer, comando }) {
  const v = () => ctx.view;
  const aviso = (m) => { if (ctx.aoAviso) ctx.aoAviso(m); return true; };
  const pode = () => v().editable || aviso('Este documento não aceita mudanças (está protegido ou só para ver).');
  const json = (s) => { try { return JSON.parse(s); } catch { return null; } };
  const nos = (xml) => paraPm(lerCorpo(`<w:document><w:body>${xml}</w:body></w:document>`), esquema, ctx.E()).content;

  /* ---------- Folha de Rosto ---------- */
  function capaAtual() {
    const s = v().state; let de = -1, ate = -1, id = null;
    s.doc.forEach((n, pos) => {
      if (n.type.name !== 'paragrafo') return;
      n.forEach((x) => { if (x.type.name !== 'ilhaInline') return; if (de < 0 && ehMarcaCapa(x.attrs.bruto)) { de = pos; id = (/w:id="(\d+)"/.exec(x.attrs.bruto) || [])[1]; } else if (de >= 0 && ate < 0 && id && new RegExp(`<w:bookmarkEnd\\b[^>]*w:id="${id}"`).test(x.attrs.bruto)) ate = pos + n.nodeSize; });
      if (de >= 0 && ate < 0 && id && new RegExp(`<w:bookmarkEnd\\b[^>]*w:id="${id}"`).test(n.attrs.bruto || '')) ate = pos + n.nodeSize;
    });
    return de >= 0 && ate > de ? { de, ate } : null;
  }
  const maiorId = () => { let m = 0; v().state.doc.descendants((n) => { if (n.attrs && n.attrs.bruto) for (const x of n.attrs.bruto.matchAll(/w:id="(\d+)"/g)) m = Math.max(m, +x[1]); return true; }); return m; };
  function folhaRosto(k) {
    if (!pode()) return true;
    const c = capaAtual(); let tr = v().state.tr;
    if (c) tr = tr.delete(c.de, c.ate);
    const conteudo = nos(capaXml(k, maiorId() + 1));
    tr = tr.insert(0, conteudo);
    tr.setSelection(TextSelection.near(tr.doc.resolve(1)));
    v().dispatch(tr.scrollIntoView()); v().focus();
    return aviso(c ? 'A Folha de Rosto foi trocada.' : 'Folha de Rosto no começo do documento: clique nos textos entre colchetes para escrever.');
  }
  function removerRosto() {
    if (!pode()) return true;
    const c = capaAtual(); if (!c) return aviso('Este documento não tem Folha de Rosto.');
    return fazer(v().state.tr.delete(c.de, c.ate));
  }

  /* ---------- Números de Linha ---------- */
  const sects = (f) => fazer(emTodasAsSecoes(v().state.tr, v().state.doc, f));
  const corpoSect = () => { let b = ''; v().state.doc.forEach((n) => { if (n.type.name === 'ilhaBloco' && n.attrs.nome === 'w:sectPr') b = n.attrs.bruto; }); return b; };
  function numerosLinha(modo) {
    if (!pode()) return true;
    if (modo === 'suprimir') { const e = F.estadoDoc(v().state, ctx.E(), ctx.parte); return pars(F.PARAGRAFO(ctx.E(), { semNumLinha: !(e.par && e.par.semNumLinha) })); }
    const x = modo === 'nenhum' ? null : `<w:lnNumType w:countBy="1"${modo === 'continuo' ? ' w:restart="continuous"' : modo === 'pagina' ? '' : ' w:restart="newSection"'}/>`;
    return sects((b) => porSect(b, 'w:lnNumType', x));
  }
  function janelaNumeros() {
    const ln = filhoXml(corpoSect(), 'w:sectPr', 'w:lnNumType') || '', at = (k) => (new RegExp(`w:${k}="([^"]*)"`).exec(ln) || [])[1];
    if (ctx.aoJanela) ctx.aoJanela('numerosLinha', { ligado: !!ln, inicio: Number(at('start') || 0) + 1, contar: Number(at('countBy') || 1), distancia: at('distance') ? Number(at('distance')) / 20 / (72 / 2.54) : 0, modo: at('restart') === 'continuous' ? 'continuo' : at('restart') === 'newSection' ? 'secao' : 'pagina' });
    return true;
  }
  function aplicarNumeros(o) {
    if (!pode() || !o) return true;
    const x = !o.ligado ? null : `<w:lnNumType w:countBy="${Math.max(1, Number(o.contar) || 1)}"${Number(o.inicio) > 1 ? ` w:start="${Number(o.inicio) - 1}"` : ''}${Number(o.distancia) > 0 ? ` w:distance="${Math.round(Number(o.distancia) * 72 / 2.54 * 20)}"` : ''}${o.modo === 'continuo' ? ' w:restart="continuous"' : o.modo === 'secao' ? ' w:restart="newSection"' : ''}/>`;
    return sects((b) => porSect(b, 'w:lnNumType', x));
  }

  /* ---------- Hifenização (settings.xml, na ordem do Word) ---------- */
  const settings = () => ctx.parte('word/settings.xml') || '';
  function lerHifen() { const s = settings(), at = (k) => (new RegExp(`<w:${k} w:val="([^"]*)"`).exec(s) || [])[1]; return { auto: /<w:autoHyphenation\/>|<w:autoHyphenation w:val="(1|true|on)"/.test(s), maiusculas: !/<w:doNotHyphenateCaps\/>|<w:doNotHyphenateCaps w:val="(1|true|on)"/.test(s), zona: at('hyphenationZone') ? Number(at('hyphenationZone')) / 20 / (72 / 2.54) : 0.63, limite: Number(at('consecutiveHyphenLimit') || 0) }; }
  function gravarHifen(o) {
    let s = settings(); if (!s) return aviso('Este documento não tem as configurações do Word.');
    s = s.replace(/<w:(autoHyphenation|consecutiveHyphenLimit|hyphenationZone|doNotHyphenateCaps)\b[^>]*\/>/g, '');
    const novo = (o.auto ? '<w:autoHyphenation/>' : '') + (o.limite > 0 ? `<w:consecutiveHyphenLimit w:val="${Math.round(o.limite)}"/>` : '') + `<w:hyphenationZone w:val="${Math.round((Number(o.zona) || 0.63) * 72 / 2.54 * 20)}"/>` + (o.maiusculas === false ? '<w:doNotHyphenateCaps/>' : '');
    s = /<w:defaultTabStop\b[^>]*\/>/.test(s) ? s.replace(/(<w:defaultTabStop\b[^>]*\/>)/, `$1${novo}`) : /<w:characterSpacingControl\b/.test(s) ? s.replace(/(<w:characterSpacingControl\b)/, `${novo}$1`) : s.replace(/(<w:settings\b[^>]*>)/, `$1${novo}`);
    ctx.mudarParte('word/settings.xml', s); if (ctx.refazer) ctx.refazer(); if (ctx.gravarAgora) ctx.gravarAgora('Hifenização');
    return aviso(o.auto ? 'Hifenização automática ligada: as palavras longas se dividem no fim da linha.' : 'Hifenização desligada.');
  }

  /* ---------- Direção do Texto (na célula da tabela ou na forma; o corpo do documento fica deitado) ---------- */
  function direcao(k) {
    if (!pode()) return true;
    const s = v().state;
    if (s.selection instanceof NodeSelection && /<wps:wsp\b/.test(s.selection.node.attrs.bruto || '')) return comando('formaDoc.direcao|' + k), true;
    const i = tabelaDaSelecao(s);
    if (i) {
      const quer = { horz: 'lrTb', vert: 'tbRl', vert270: 'btLr' }[k] || 'lrTb', ciclo = ['lrTb', 'tbRl', 'btLr'];
      const atual = (/<w:textDirection w:val="(\w+)"/.exec(i.q.celAtual.tcPr || '') || [])[1] || 'lrTb';
      const passos = (ciclo.indexOf(quer) - Math.max(0, ciclo.indexOf(atual)) + 3) % 3;
      for (let n = 0; n < passos; n++) comando('tabelaDoc.direcao');
      return true;
    }
    return aviso('A Direção do Texto vale para a célula da tabela ou para a caixa de texto escolhida; o texto do corpo fica deitado (limite L-72).');
  }

  /* ---------- Estilos de Tabela ---------- */
  const estilos = () => ctx.parte('word/styles.xml') || '';
  const estiloXml = (id) => (new RegExp(`<w:style\\b[^>]*w:type="table"[^>]*w:styleId="${id}"[^>]*>[\\s\\S]*?</w:style>`).exec(estilos()) || [''])[0];
  function lerEstiloTabela(id) {
    const x = estiloXml(id), parte = (tp) => (new RegExp(`<w:tblStylePr w:type="${tp}">([\\s\\S]*?)</w:tblStylePr>`).exec(x) || ['', ''])[1];
    const b = /<w:tblBorders>[\s\S]*?<w:insideH\b([^>]*)\/>/.exec(x) || /<w:tblBorders>[\s\S]*?<w:top\b([^>]*)\/>/.exec(x);
    const fill = (t) => ((/w:fill="([0-9A-Fa-f]{6})"/.exec(t) || [])[1] || '');
    const cab = parte('firstRow');
    return { id, nome: (/<w:name w:val="([^"]*)"/.exec(x) || [])[1] || '', proprio: /w:customStyle="(1|true)"/.test(x), bordaCor: b ? ((/w:color="(\w+)"/.exec(b[1]) || [])[1] || '').replace('auto', '') : '', bordaPt: b ? Number((/w:sz="(\d+)"/.exec(b[1]) || [])[1] || 4) / 8 : 0.5, semBorda: !b,
      cabFundo: fill(cab), cabCor: ((/<w:color w:val="(\w+)"/.exec(cab) || [])[1] || '').replace('auto', ''), cabNegrito: /<w:b\/>/.test(cab), tiras: fill(parte('band1Horz')), colNegrito: /<w:b\/>/.test(parte('firstCol')) };
  }
  function janelaEstilo(modo) {
    const i = tabelaDaSelecao(v().state); if (!i) return aviso('Ponha o cursor numa tabela.');
    const id = estiloDaTabela(i.t.attrs.cabeca);
    const dados = modo === 'modificar' && id && estiloXml(id) ? lerEstiloTabela(id) : { nome: 'Estilo de Tabela ' + ((estilos().match(/w:type="table"[^>]*w:customStyle="1"/g) || []).length + 1), bordaCor: '808080', bordaPt: 0.5, cabFundo: '2F5496', cabCor: 'FFFFFF', cabNegrito: true, tiras: 'DEEAF6', colNegrito: false };
    if (ctx.aoJanela) ctx.aoJanela('estiloTabela', { ...dados, modo: modo === 'modificar' && id && estiloXml(id) ? 'modificar' : 'novo' });
    return true;
  }
  function montarEstilo(o, id) {
    const bd = o.semBorda ? '' : `<w:tblBorders>${['top', 'left', 'bottom', 'right', 'insideH', 'insideV'].map((l) => `<w:${l} w:val="single" w:sz="${Math.round((Number(o.bordaPt) || 0.5) * 8)}" w:space="0" w:color="${hex(o.bordaCor)}"/>`).join('')}</w:tblBorders>`;
    const parte = (tp, r, tc) => (r || tc ? `<w:tblStylePr w:type="${tp}">${r ? `<w:rPr>${r}</w:rPr>` : ''}${tc ? `<w:tcPr>${tc}</w:tcPr>` : ''}</w:tblStylePr>` : '');
    const shd = (c) => (c ? `<w:shd w:val="clear" w:color="auto" w:fill="${hex(c)}"/>` : '');
    return `<w:style w:type="table"${o.proprio === false ? '' : ' w:customStyle="1"'} w:styleId="${id}"><w:name w:val="${escapar(String(o.nome || 'Estilo de Tabela').slice(0, 60))}"/><w:basedOn w:val="Tabelanormal"/><w:uiPriority w:val="99"/><w:pPr><w:spacing w:after="0" w:line="240" w:lineRule="auto"/></w:pPr><w:tblPr><w:tblStyleRowBandSize w:val="1"/><w:tblStyleColBandSize w:val="1"/>${bd}<w:tblCellMar><w:left w:w="108" w:type="dxa"/><w:right w:w="108" w:type="dxa"/></w:tblCellMar></w:tblPr>`
      + parte('firstRow', (o.cabNegrito ? '<w:b/><w:bCs/>' : '') + (o.cabCor ? `<w:color w:val="${hex(o.cabCor)}"/>` : ''), shd(o.cabFundo)) + parte('firstCol', o.colNegrito ? '<w:b/><w:bCs/>' : '', '') + parte('band1Horz', '', shd(o.tiras)) + '</w:style>';
  }
  function salvarEstilo(o) {
    if (!pode() || !o) return true;
    const i = tabelaDaSelecao(v().state); if (!i) return aviso('Ponha o cursor numa tabela.');
    let x = estilos(); if (!x) return aviso('Este documento não tem estilos.');
    let id = o.modo === 'modificar' ? estiloDaTabela(i.t.attrs.cabeca) : null;
    if (!id) { const ids = new Set([...x.matchAll(/w:styleId="([^"]*)"/g)].map((m) => m[1])); id = 'EstiloTabela'; for (let k = 1; ids.has(id); k++) id = 'EstiloTabela' + k; }
    const el = montarEstilo({ ...o, proprio: o.modo === 'modificar' ? lerEstiloTabela(id).proprio : true }, id), atual = estiloXml(id);
    x = atual ? x.replace(atual, el) : x.replace(/<\/w:styles>\s*$/, el + '</w:styles>');
    ctx.mudarParte('word/styles.xml', x);
    const t = v().state.doc.nodeAt(i.tabPos ?? i.pos);
    const pos = i.tabPos ?? i.pos;
    v().dispatch(v().state.tr.setNodeMarkup(pos, null, { ...t.attrs, cabeca: tabelaComEstilo(t.attrs.cabeca, id) }));
    if (ctx.refazer) ctx.refazer();
    return aviso(o.modo === 'modificar' ? 'Estilo de tabela modificado: as tabelas com ele mudaram junto.' : `Estilo "${o.nome}" criado e aplicado na tabela.`);
  }
  function excluirEstilo() {
    if (!pode()) return true;
    const i = tabelaDaSelecao(v().state); if (!i) return aviso('Ponha o cursor numa tabela.');
    const id = estiloDaTabela(i.t.attrs.cabeca), el = id && estiloXml(id);
    if (!el || !/w:customStyle="(1|true)"/.test(el)) return aviso('Só os estilos de tabela criados neste documento podem ser excluídos.');
    ctx.mudarParte('word/styles.xml', estilos().replace(el, ''));
    const tr = v().state.tr;
    v().state.doc.descendants((n, pos) => { if (n.type.name === 'tabela' && estiloDaTabela(n.attrs.cabeca) === id) tr.setNodeMarkup(pos, null, { ...n.attrs, cabeca: tabelaComEstilo(n.attrs.cabeca, 'Tabelacomgrade') }); return n.type.name !== 'tabela'; });
    v().dispatch(tr); if (ctx.refazer) ctx.refazer();
    return aviso('Estilo de tabela excluído; as tabelas com ele voltaram à Tabela com Grade.');
  }

  /* ---------- Caixas de texto ligadas ---------- */
  let esperando = null;
  const forma = () => { const s = v().state.selection; return s instanceof NodeSelection && /<wps:wsp\b/.test(s.node.attrs.bruto || '') ? { pos: s.from, n: s.node } : null; };
  const idDaCaixa = (b) => (/<wps:txbx\b[^>]*\bid="(\d+)"/.exec(b) || /<wps:linkedTxbx\b[^>]*\bid="(\d+)"/.exec(b) || [])[1];
  function cadeia(id) { const l = []; v().state.doc.descendants((n, pos) => { if (n.type.name === 'ilhaInline' && n.attrs.bruto && idDaCaixa(n.attrs.bruto) === id) l.push({ pos, n, seq: Number((/<wps:linkedTxbx\b[^>]*\bseq="(\d+)"/.exec(n.attrs.bruto) || [])[1] || 0) }); return true; }); return l.sort((a, b) => a.seq - b.seq); }
  function criarVinculo() {
    if (!pode()) return true;
    const a = forma(); if (!a || !/<wps:txbx\b/.test(a.n.attrs.bruto) && !/<wps:linkedTxbx\b/.test(a.n.attrs.bruto)) return aviso('Escolha a caixa de texto de onde o texto vai continuar.');
    esperando = a.pos;
    const ouvir = () => {
      const b = forma(); if (!b || b.pos === esperando) return;
      v().dom.removeEventListener('pointerup', depois, true); ctx.vinculoOuvindo = null;
      const de = v().state.doc.nodeAt(esperando); esperando = null; if (!de) return;
      const txt = (/<w:txbxContent>([\s\S]*?)<\/w:txbxContent>/.exec(b.n.attrs.bruto) || ['', ''])[1];
      if ([...txt.matchAll(/<w:t(?:\s[^>]*)?>([^<]*)<\/w:t>/g)].map((m) => m[1]).join('').trim() || /<wps:linkedTxbx\b/.test(b.n.attrs.bruto)) { aviso('A caixa escolhida precisa estar vazia para receber o texto (como no Word).'); return; }
      let id = idDaCaixa(de.attrs.bruto), tr = v().state.tr, bruA = de.attrs.bruto;
      if (!id) { id = String(Date.now() % 100000); bruA = bruA.replace(/<wps:txbx\b/, `<wps:txbx id="${id}"`); tr = tr.setNodeMarkup(esperandoPos, null, { ...de.attrs, bruto: bruA }); }
      const seq = cadeia(id).length || 1;
      const bruB = b.n.attrs.bruto.replace(/<wps:txbx\b[\s\S]*?<\/wps:txbx>|<wps:txbx\/>/, `<wps:linkedTxbx id="${id}" seq="${seq}"/>`);
      tr = tr.setNodeMarkup(b.pos, null, { ...b.n.attrs, bruto: bruB });
      v().dispatch(tr);
      aviso('Caixas ligadas: o texto que não cabe na primeira continua nesta.');
    };
    const esperandoPos = a.pos;
    const depois = () => setTimeout(ouvir, 30);
    v().dom.addEventListener('pointerup', depois, true); ctx.vinculoOuvindo = depois;
    return aviso('Agora clique na caixa de texto vazia que vai receber a continuação.');
  }
  function quebrarVinculo() {
    if (!pode()) return true;
    const a = forma(); const id = a && idDaCaixa(a.n.attrs.bruto); if (!id) return aviso('Escolha uma caixa de texto ligada.');
    const l = cadeia(id), meu = (l.find((x) => x.pos === a.pos) || {}).seq ?? 0, tr = v().state.tr;
    for (const x of l.filter((c) => c.seq > meu)) tr.setNodeMarkup(x.pos, null, { ...x.n.attrs, bruto: x.n.attrs.bruto.replace(/<wps:linkedTxbx\b[^>]*\/>/, '<wps:txbx><w:txbxContent><w:p/></w:txbxContent></wps:txbx>') });
    if (!tr.docChanged) return aviso('Esta caixa não passa o texto para outra.');
    v().dispatch(tr);
    return aviso('Vínculo quebrado: o texto todo fica nas caixas de antes.');
  }

  return {
    'inserir.folhaRosto': (k) => folhaRosto(k || 'simples'),
    'inserir.removerFolhaRosto': () => removerRosto(),
    'pagina.numerosLinha': (m) => numerosLinha(m || 'continuo'),
    'pagina.opcoesNumerosLinha': () => janelaNumeros(),
    'pagina.aplicarNumerosLinha': (a) => aplicarNumeros(json(a)),
    'pagina.hifenizacao': (m) => (pode() ? gravarHifen({ ...lerHifen(), auto: m !== 'nenhuma' }) : true),
    'pagina.opcoesHifenizacao': () => { if (ctx.aoJanela) ctx.aoJanela('hifenizacao', lerHifen()); return true; },
    'pagina.aplicarHifenizacao': (a) => { const o = json(a); return o && pode() ? gravarHifen(o) : true; },
    'pagina.direcaoTexto': (k) => direcao(k || 'horz'),
    'tabelaDoc.novoEstilo': () => janelaEstilo('novo'),
    'tabelaDoc.modificarEstilo': () => janelaEstilo('modificar'),
    'tabelaDoc.salvarEstilo': (a) => salvarEstilo(json(a)),
    'tabelaDoc.excluirEstilo': () => excluirEstilo(),
    'formaDoc.criarVinculo': () => criarVinculo(),
    'formaDoc.quebrarVinculo': () => quebrarVinculo(),
  };
}
