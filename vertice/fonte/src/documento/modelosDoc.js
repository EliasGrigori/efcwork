/* Vértice Docs · Documento (v0.6.157, 0.7.7d): Arquivo › Novo a partir de modelo, Salvar como modelo e Modelos pessoais (neste aparelho)
   e Inserir › Folha de Rosto (as capas do Word e as de controle de qualidade: POP, relatório e laudo). */
import { escapar } from './docx/xmlBruto.js';

export const CHAVE_MODELOS = 'vertice-modelos-docx';
export function modelosPessoais() { try { const l = JSON.parse(localStorage.getItem(CHAVE_MODELOS) || '[]'); return Array.isArray(l) ? l : []; } catch { return []; } }
/** guarda (ou troca, pelo nome) um modelo pessoal; devolve '' ou a mensagem de erro */
export function guardarModelo(nome, conteudo) {
  const n = String(nome || '').trim().slice(0, 80); if (!n) return 'Dê um nome ao modelo.';
  const l = modelosPessoais().filter((m) => m.nome.toLowerCase() !== n.toLowerCase());
  let id = Date.now(); while (l.some((m) => m.id === id)) id++; /* um id para cada modelo, mesmo guardando dois no mesmo milésimo */
  l.unshift({ id, nome: n, quando: Date.now(), conteudo: { v: 1, partes: conteudo.partes, corpo: conteudo.corpo } });
  try { localStorage.setItem(CHAVE_MODELOS, JSON.stringify(l.slice(0, 30))); return ''; } catch { return 'O aparelho não tem espaço para guardar este modelo (documento grande, com muitas imagens?).'; }
}
export function tirarModelo(id) { const l = modelosPessoais().filter((m) => String(m.id) !== String(id)); try { localStorage.setItem(CHAVE_MODELOS, JSON.stringify(l)); } catch { /* */ } return l; }

/* ---------- o XML dos parágrafos ---------- */
const t = (x, r = '') => `<w:r>${r ? `<w:rPr>${r}</w:rPr>` : ''}<w:t xml:space="preserve">${escapar(x)}</w:t></w:r>`;
const p = (x, pPr = '', r = '') => `<w:p>${pPr ? `<w:pPr>${pPr}</w:pPr>` : ''}${x ? t(x, r) : ''}</w:p>`;
const cinza = '<w:color w:val="7F7F7F"/>';
export const QUEBRA_PAG = '<w:r><w:br w:type="page"/></w:r>';

/** os modelos prontos (o corpo; as partes são as do documento em branco) */
export const MODELOS_PRONTOS = [
  { k: 'pop', nome: 'POP (Procedimento Operacional Padrão)', dica: 'Objetivo, escopo, responsabilidades, procedimento, registros e histórico de revisões.',
    corpo: () => [p('PROCEDIMENTO OPERACIONAL PADRÃO', '<w:pStyle w:val="Ttulo1"/><w:jc w:val="center"/>'), p('Código: POP-000    Revisão: 00    Data: __/__/____', '<w:jc w:val="center"/>', cinza),
      ...['1. Objetivo', '2. Escopo', '3. Responsabilidades', '4. Definições', '5. Materiais e equipamentos', '6. Procedimento', '7. Registros', '8. Referências', '9. Histórico de revisões'].flatMap((h) => [p(h, '<w:pStyle w:val="Ttulo2"/>'), p('[Escreva aqui]', '', cinza)])] },
  { k: 'relatorio', nome: 'Relatório técnico', dica: 'Identificação, introdução, metodologia, resultados e conclusão.',
    corpo: () => [p('RELATÓRIO TÉCNICO', '<w:pStyle w:val="Ttulo1"/>'), p('Área: [área]    Responsável: [nome]    Data: __/__/____', '', cinza),
      ...['Introdução', 'Metodologia', 'Resultados', 'Discussão', 'Conclusão'].flatMap((h) => [p(h, '<w:pStyle w:val="Ttulo2"/>'), p('[Escreva aqui]', '', cinza)])] },
  { k: 'ata', nome: 'Ata de reunião', dica: 'Data, local, participantes, pauta, discussão e encaminhamentos.',
    corpo: () => [p('ATA DE REUNIÃO', '<w:pStyle w:val="Ttulo1"/>'), p('Data: __/__/____    Hora: __:__    Local: [local]', '', cinza),
      ...['Participantes', 'Pauta', 'Discussão', 'Encaminhamentos (o que, quem, quando)', 'Próxima reunião'].flatMap((h) => [p(h, '<w:pStyle w:val="Ttulo2"/>'), p('[Escreva aqui]', '', cinza)])] },
];

/* ---------- Folha de Rosto ---------- */
const MARCA = '_FolhaDeRosto';
const ini = (id) => `<w:bookmarkStart w:id="${id}" w:name="${MARCA}"/>`, fim = (id) => `<w:bookmarkEnd w:id="${id}"/>`;
const vao = (pt) => `<w:spacing w:before="0" w:after="0" w:line="${Math.round(pt * 20)}" w:lineRule="exact"/>`;
const grande = (cor = '000000', sz = 56) => `<w:b/><w:color w:val="${cor}"/><w:sz w:val="${sz}"/><w:szCs w:val="${sz}"/>`;
const caixa = (cor) => `<w:pBdr><w:top w:val="single" w:sz="12" w:space="8" w:color="${cor}"/><w:left w:val="single" w:sz="12" w:space="8" w:color="${cor}"/><w:bottom w:val="single" w:sz="12" w:space="8" w:color="${cor}"/><w:right w:val="single" w:sz="12" w:space="8" w:color="${cor}"/></w:pBdr>`;
const faixa = (cor) => `<w:shd w:val="clear" w:color="auto" w:fill="${cor}"/>`;
const linhaBaixo = (cor) => `<w:pBdr><w:bottom w:val="single" w:sz="18" w:space="6" w:color="${cor}"/></w:pBdr>`;
/** as capas: cada uma é uma lista de parágrafos; o primeiro abre a marca e o último fecha e quebra a página */
export const CAPAS = [
  { k: 'simples', nome: 'Simples', grupo: 'Word', dica: 'Título grande, subtítulo e autor, centralizados.',
    ps: () => [['', vao(180)], ['[Título do documento]', '<w:jc w:val="center"/>', grande('1F3864', 64)], ['[Subtítulo]', '<w:jc w:val="center"/>', '<w:color w:val="595959"/><w:sz w:val="32"/>'], ['', vao(200)], ['[Autor]', '<w:jc w:val="center"/>', '<w:sz w:val="24"/>'], ['[Data]', '<w:jc w:val="center"/>', cinza]] },
  { k: 'faixa', nome: 'Faixa', grupo: 'Word', dica: 'Uma faixa de cor com o título, como as capas coloridas do Word.',
    ps: () => [['', vao(140)], ['[Título do documento]', faixa('2F5496') + '<w:spacing w:before="240" w:after="0"/><w:ind w:left="0"/>', grande('FFFFFF', 60)], ['[Subtítulo]', faixa('2F5496') + '<w:spacing w:after="240"/>', '<w:color w:val="D9E2F3"/><w:sz w:val="30"/>'], ['', vao(260)], ['[Nome da empresa]', '<w:jc w:val="right"/>', '<w:b/><w:sz w:val="24"/>'], ['[Data]', '<w:jc w:val="right"/>', cinza]] },
  { k: 'linhas', nome: 'Linhas', grupo: 'Word', dica: 'Título com uma linha embaixo, à esquerda.',
    ps: () => [['', vao(220)], ['[Título do documento]', linhaBaixo('2F5496'), grande('262626', 60)], ['[Subtítulo]', '', '<w:color w:val="2F5496"/><w:sz w:val="30"/>'], ['', vao(240)], ['[Autor] · [Data]', '', cinza]] },
  { k: 'moldura', nome: 'Moldura', grupo: 'Word', dica: 'O título dentro de uma moldura no meio da folha.',
    ps: () => [['', vao(200)], ['[Título do documento]', caixa('404040') + '<w:jc w:val="center"/><w:ind w:left="720" w:right="720"/>', grande('262626', 52)], ['', vao(30)], ['[Subtítulo]', '<w:jc w:val="center"/>', '<w:sz w:val="28"/>'], ['', vao(240)], ['[Data]', '<w:jc w:val="center"/>', cinza]] },
  { k: 'pop', nome: 'POP', grupo: 'Qualidade', dica: 'Procedimento Operacional Padrão: título, código, revisão, data, elaborado, revisado e aprovado.',
    ps: () => [['[NOME DA EMPRESA]', '<w:jc w:val="center"/>', '<w:b/><w:sz w:val="28"/>'], ['', vao(150)], ['PROCEDIMENTO OPERACIONAL PADRÃO', '<w:jc w:val="center"/>', '<w:color w:val="595959"/><w:sz w:val="26"/>'], ['[Título do procedimento]', caixa('1F3864') + '<w:jc w:val="center"/><w:ind w:left="567" w:right="567"/>', grande('1F3864', 48)], ['', vao(40)],
      ['Código: [POP-000]    Revisão: [00]    Data: [__/__/____]', '<w:jc w:val="center"/>', '<w:sz w:val="24"/>'], ['', vao(200)], ['Elaborado por: [nome]', '', '<w:sz w:val="22"/>'], ['Revisado por: [nome]', '', '<w:sz w:val="22"/>'], ['Aprovado por: [nome]', '', '<w:sz w:val="22"/>']] },
  { k: 'relatorio', nome: 'Relatório técnico', grupo: 'Qualidade', dica: 'Relatório com área, responsável, período e versão.',
    ps: () => [['[NOME DA EMPRESA]', linhaBaixo('2F5496'), '<w:b/><w:color w:val="2F5496"/><w:sz w:val="26"/>'], ['', vao(180)], ['RELATÓRIO TÉCNICO', '', '<w:color w:val="595959"/><w:sz w:val="26"/>'], ['[Título do relatório]', '', grande('262626', 56)], ['', vao(60)],
      ['Área: [área]', '', '<w:sz w:val="24"/>'], ['Responsável: [nome]', '', '<w:sz w:val="24"/>'], ['Período: [__/__/____ a __/__/____]', '', '<w:sz w:val="24"/>'], ['Versão: [01]', '', '<w:sz w:val="24"/>'], ['', vao(160)], ['[Cidade], [data]', '<w:jc w:val="right"/>', cinza]] },
  { k: 'laudo', nome: 'Laudo de análise', grupo: 'Qualidade', dica: 'Laudo com amostra, matriz, laboratório, coleta e número do laudo.',
    ps: () => [['[NOME DA EMPRESA]', '<w:jc w:val="center"/>', '<w:b/><w:sz w:val="28"/>'], ['', vao(140)], ['LAUDO DE ANÁLISE', faixa('E2EFD9') + '<w:jc w:val="center"/><w:spacing w:before="120" w:after="120"/>', grande('385623', 52)], ['', vao(50)],
      ['Laudo nº: [000/2026]', '', '<w:sz w:val="24"/>'], ['Amostra: [identificação]    Matriz: [folha, solo, água]', '', '<w:sz w:val="24"/>'], ['Laboratório: [nome]', '', '<w:sz w:val="24"/>'], ['Data da coleta: [__/__/____]    Data do laudo: [__/__/____]', '', '<w:sz w:val="24"/>'], ['', vao(180)], ['Responsável técnico: [nome e registro]', '<w:jc w:val="center"/>', '<w:sz w:val="22"/>']] },
];
/** o XML da capa (parágrafos com a marca _FolhaDeRosto e a quebra de página no último) */
export function capaXml(k, id) {
  const c = CAPAS.find((x) => x.k === k) || CAPAS[0], ps = c.ps(), n = ps.length;
  return ps.map(([texto, pPr, rPr], i) => `<w:p>${pPr ? `<w:pPr>${pPr}</w:pPr>` : ''}${i === 0 ? ini(id) : ''}${texto ? t(texto, rPr) : ''}${i === n - 1 ? fim(id) + QUEBRA_PAG : ''}</w:p>`).join('');
}
export const ehMarcaCapa = (bruto) => (bruto || '').includes(`w:name="${MARCA}"`);
