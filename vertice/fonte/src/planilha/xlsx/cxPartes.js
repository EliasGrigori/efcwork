/* Vértice Docs v0.6.247 — o que acompanha um gráfico novo do Excel (chartEx) no arquivo:
   - o estilo e as cores: sem essas duas partes o Office pode acusar o arquivo; as de quem veio do Excel voltam iguais;
   - os endereços das células: o Excel não escreve Aba!$A$2:$A$9 no gráfico, e sim um nome escondido do livro (_xlchart.v1.0) que aponta
     para lá (o Funil usa _xlchart.v2). Ler: o nome vira o endereço. Gravar: cada endereço ganha o seu nome, como o Excel faz. */
const CS = 'xmlns:cs="http://schemas.microsoft.com/office/drawing/2012/chartStyle" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"', CAB = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n';
const cor = (c, m, o) => `<a:schemeClr val="${c}"${m ? `><a:lumMod val="${m}000"/>${o ? `<a:lumOff val="${o}000"/>` : ''}</a:schemeClr>` : '/>'}`, cheio = (c) => `<a:solidFill>${c}</a:solidFill>`, traco = (w, c, at = ' cap="flat" cmpd="sng" algn="ctr"', fim = '<a:round/>') => `<a:ln w="${w}"${at}>${cheio(c)}${fim}</a:ln>`;
const CINZA = cor('tx1', 65, 35), FINA = traco(9525, cor('tx1', 15, 85)), PH = cor('phClr'), AUTO = '<cs:styleClr val="auto"/>';
const peca = (n, { f = cor('tx1'), sp = '', sz = 0, l = '', p = '', mods = '', mais = '' } = {}) => `<cs:${n}${mods}><cs:lnRef idx="0"${l ? `>${l}</cs:lnRef>` : '/>'}<cs:fillRef idx="0"${p ? `>${p}</cs:fillRef>` : '/>'}<cs:effectRef idx="0"/><cs:fontRef idx="minor">${f}</cs:fontRef>${sp ? `<cs:spPr>${sp}</cs:spPr>` : ''}${sz ? `<cs:defRPr sz="${sz}"/>` : ''}${mais}</cs:${n}>`;
const ID = { treemap: 410, sunburst: 381, waterfall: 395, funnel: 419, boxWhisker: 406, clusteredColumn: 366, pareto: 366 };
/** A parte de estilo (style1.xml) do tipo. */
export function estiloCx(tipo) {
  const hier = tipo === 'treemap' || tipo === 'sunburst', mods = ' mods="allowNoFillOverride allowNoLineOverride"', txt = { f: CINZA, sz: 900 }, linha = (m, o) => traco(9525, cor('tx1', m, o));
  return `${CAB}<cs:chartStyle ${CS} id="${ID[tipo] || 395}">` + [
    ['axisTitle', txt], ['categoryAxis', { ...txt, sp: FINA }], ['chartArea', { mods, sp: cheio(cor('bg1')) + FINA, sz: 1000 }], ['dataLabel', { f: hier ? cor('lt1') : CINZA, sz: 900 }],
    ['dataLabelCallout', { f: cor('dk1', 65, 35), sp: cheio(cor('lt1')) + `<a:ln>${cheio(cor('dk1', 25, 75))}</a:ln>`, sz: 900, mais: '<cs:bodyPr rot="0" spcFirstLastPara="1" vertOverflow="clip" horzOverflow="clip" vert="horz" wrap="square" lIns="36576" tIns="18288" rIns="36576" bIns="18288" anchor="ctr" anchorCtr="1"><a:spAutoFit/></cs:bodyPr>' }],
    ['dataPoint', { p: AUTO, sp: cheio(PH) + (hier ? traco(19050, cor('lt1'), '', '') : '') }], ['dataPoint3D', { p: AUTO, sp: cheio(PH) }], ['dataPointLine', { l: AUTO, sp: traco(28575, PH, ' cap="rnd"') }], ['dataPointMarker', { p: AUTO, sp: cheio(PH) + traco(9525, cor('lt1'), '', '') }], ['dataPointWireframe', { l: AUTO, sp: traco(28575, PH, ' cap="rnd"') }],
    ['dataTable', { ...txt, sp: traco(9525, cor('tx1', 15, 85), '', '') }], ['downBar', { f: cor('dk1'), sp: cheio(cor('dk1', 65, 35)) + traco(9525, CINZA, '', '') }], ['dropLine', { sp: linha(35, 65) }], ['errorBar', { sp: linha(65, 35) }], ['floor'], ['gridlineMajor', { sp: FINA }], ['gridlineMinor', { sp: FINA }], ['hiLoLine', { sp: linha(75, 25) }], ['leaderLine', { sp: linha(35, 65) }],
    ['legend', txt], ['plotArea', { mods }], ['plotArea3D', { mods }], ['seriesAxis', { ...txt, sp: FINA }], ['seriesLine', { sp: linha(15, 85) }], ['title', { f: CINZA, sz: 1400 }], ['trendline', { l: AUTO, sp: traco(19050, PH, ' cap="rnd"', '<a:prstDash val="sysDash"/>') }], ['trendlineLabel', txt], ['upBar', { f: cor('dk1'), sp: cheio(cor('lt1')) + traco(9525, cor('tx1', 15, 85), '', '') }], ['valueAxis', txt], ['wall'],
  ].map(([n, o]) => peca(n, o)).join('') + '</cs:chartStyle>';
}
/** A parte de cores (colors1.xml): as seis do tema, em volta. */
export const coresCx = () => `${CAB}<cs:colorStyle ${CS} meth="cycle" id="10">${[1, 2, 3, 4, 5, 6].map((i) => cor('accent' + i)).join('')}<cs:variation/>${[[60], [80, 20], [80], [60, 40], [50], [70, 30], [70], [50, 50]].map(([m, o]) => `<cs:variation><a:lumMod val="${m}000"/>${o ? `<a:lumOff val="${o}000"/>` : ''}</cs:variation>`).join('')}</cs:colorStyle>`;

/** Ler: troca os nomes escondidos pelos endereços. nomes: Map('_xlchart.v1.0' → 'Aba!$A$2:$C$9', já no jeito do XML). */
export const comEnderecos = (xml, nomes) => (nomes && nomes.size ? xml.replace(/(<cx:f\b[^>]*>)\s*(_xlchart\.[\w.]+)\s*(<\/cx:f>)/gi, (q, a, n, b) => { const e = nomes.get(n.toLowerCase()); return e ? a + e + b : q; }) : xml);
/** Gravar: guarda = [] recebe { n, ref }; devolve a função que troca o endereço pelo nome. */
export const nomeador = (guarda) => (ref, tipo) => { const n = `_xlchart.v${tipo === 'funnel' || tipo === 'regionMap' ? 2 : 1}.${guarda.length}`; guarda.push({ n, ref }); return n; };
