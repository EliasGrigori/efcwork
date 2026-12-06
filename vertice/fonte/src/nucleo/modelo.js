/* EFCdocs — modelo de dados comum (ficha + conteúdo).
   A ficha fica sem compactar (busca e filtros precisam dela); o conteúdo vai compactado. */

import { conteudoQuadroVazio } from '../quadro/modelo.js';
import { planilhaVazia } from '../planilha/modelo.js'; import { autorDaFicha } from './quem.js'; /* v0.6.72 (P1) */

export const VERSAO = 'v0.6.152'; /* v0.6.152 (0.7.6d): Índice remissivo, Campos do Word, Fórmula na tabela, Partes Rápidas, AutoTexto e Texto de Arquivo */ /* v0.6.151 (0.7.6c): Citações e Bibliografia em ABNT, APA e Vancouver (fontes no documento e na Lista Mestra do aparelho) */ /* v0.6.150 (0.7.6b): Legendas numeradas, Índice de Ilustrações, Indicador, Referência Cruzada e Atualizar Campos (F9); a janela do Vértice escurece a faixa das abas do Cwork */ /* v0.6.149: Campos do Cwork no Word (Controles de Conteúdo com a marca efc_) e o pedido do Cwork preenchendo o Word (uma ficha por análise ou tudo numa só; imprimir, PDF e .docx); aviso do Cwork uma vez só e com X; Esc solta Pincel, Lápis e Borracha */ /* v0.6.148 (0.7.6a): Referências › Notas de Rodapé e de Fim (no pé da folha e no fim, editáveis, formato e começo, converter) e Sumário (automático pelos Títulos, pontinhos, Atualizar, links) */ /* v0.6.147 (0.7.5d): Revisão › Comparar e Combinar (documento novo com as diferenças em alterações controladas; o Combinar junta os comentários dos dois), Arquivo › Histórico de Versões (versões guardadas no documento: automática ao abrir e Salvar Versão Agora; comparar, abrir cópia, restaurar) e Imprimir Marcações (com as alterações e uma folha de comentários, ou o texto final); v0.6.146 (0.7.5c): Revisão › Revisão de Texto e Idioma como no Word: Ortografia e Gramática (o corretor do navegador, ligar e desligar ao digitar) com o painel Editor (espaço a mais, palavra repetida, pontuação, maiúscula, frase longa), Dicionário de Sinônimos (lista do VERO do LibreOffice pt_BR, LGPL/MPL, com crédito), Contar Palavras, Definir Idioma de Revisão (w:lang, w:noProof) e Opções de AutoCorreção (DUas INiciais, primeira letra da frase, cAPS LOCK e a lista de trocas); Editor na Página Inicial; v0.6.145 (0.7.5b): aba Revisão › Controle e Alterações como no Word: Controlar Alterações (o que se digita e apaga fica marcado com o nome e a hora; fica no arquivo), Exibir para Revisão (Marcação Simples com a barra na margem, Todas as Marcações, Sem Marcação, Original), Mostrar Marcação, Painel de Revisão, Opções; Aceitar e Rejeitar (esta, e avançar, as mostradas, todas, todas e parar), Anterior e Próxima; o w:ins e o w:del do Word viram texto editável; v0.6.144 (0.7.5a): aba Revisão › Comentários como no Word: Novo Comentário (também em Inserir), balões na margem direita (no celular, painel embaixo), Responder, Resolver e Reabrir, Editar, Excluir (o escolhido, os resolvidos ou todos), Anterior, Próximo e Mostrar Comentários; o comments.xml e o commentsExtended.xml do Word; a proteção "Comentários" deixa comentar; v0.6.143 (Correções do Grok, S1 aprovada em 05/12): os defeitos do relatório do Grok das v0.6.110 a v0.6.141 (ícone no lugar do gráfico, digitar no controle, Colunas depois de Selecionar Tudo, renomear no Painel de Seleção, giro ao desagrupar, Selecionar aceso, a Cadeia em 1 folha sem Arial no aparelho, nível 2 da lista, borda e estilos da imagem, Cortar girada, foto do controle, alças pequenas, caixa pronta, setinhas, Ctrl+Z das Propriedades, nomes dos botões, vão da quebra, + Item da seção repetida); v0.6.142 (S1 das v0.6.138 a v0.6.141, S2 da v0.6.139 e V141-04): o motor de seções e colunas, os Controles de Conteúdo e a senha da proteção carregam só no uso (parte do Documento 154,7 para 144,0 KB); no celular, os campos do Configurar Página um por linha; v0.6.141 (0.7.4b): Restringir Edição (Desenvolvedor › Proteger) e Proteger Documento (Arquivo): só leitura, só comentários ou só preencher os campos, com senha opcional embaralhada do jeito do Word (no settings.xml); v0.6.140 (0.7.4a): aba Desenvolvedor (ligada em Exibir) com os Controles de Conteúdo do Word: Texto Formatado, Texto Simples, Imagem, Galeria de Blocos, Caixa de Seleção, Caixa de Combinação, Lista Suspensa, Seletor de Data e Seção Repetida, preenchidos no clique; Modo de Design e Propriedades (título, marca, bloqueio, itens, jeito da data); v0.6.139 (0.7.2f): seções diferentes: papel, orientação, margens, colunas, cabeçalho e rodapé por seção (Aplicar a: Esta seção), folhas de tamanhos diferentes na tela e na impressão, Vincular ao Anterior, Anterior e Próxima na aba Cabeçalho e Rodapé; v0.6.138 (0.7.2e): Layout › Quebras (Página, Coluna, Quebra Automática de Texto e as 4 de Seção) e Layout › Colunas (Uma, Duas, Três, Esquerda, Direita e a janela Mais Colunas), com o texto nas colunas da folha e as quebras pontilhadas com o ¶; v0.6.137 (S1 e S2 da 0.7.3c e da 0.7.3e): o modo Cortar (imagemCorte.js) e o laço, Alinhar, Agrupar e o Painel (objetosAcoes.js) carregam só no primeiro uso; a parte do Documento fica 2,3 KB menor; v0.6.136 (0.7.3f): Inserir › Gráfico (mini planilha do Vértice, com a pasta do Excel dentro) e Ícones (312 Tabler Icons, MIT), aba Design do Gráfico (Editar Dados, Alterar Tipo, Título, Legenda e Rótulos de Dados); v0.6.135 (0.7.3e): Selecionar Objetos (clique e laço), Ctrl/Shift + clique escolhe várias, Alinhar e Distribuir, Agrupar e Desagrupar (grupo do Word) e o Painel de Seleção (nome, ocultar, ordem); v0.6.134 (0.7.3d): Inserir › Formas (154 formas do Word, desenhadas na folha) e Caixa de Texto (desenhada ou pronta), aba Formato da Forma (Alterar Forma, Estilos, Preenchimento, Contorno, Setas, Direção e Alinhar Texto, Formatar Forma) e escrever dentro da forma; v0.6.133 (0.7.3c): imagem flutuante (Quebra de Texto, Posição, Avançar e Recuar), Girar, Cortar, Correções, Cor, Transparência, Borda, Estilos de Imagem e Compactar Imagens; v0.6.132 (0.7.3b): Inserir › Símbolo, Data e Hora, espaço e hífen não separáveis, hífen opcional e Linha de Assinatura; v0.6.131 (0.7.3a): Inserir › Imagens e Formato da Imagem (tamanho, alças, Texto Alternativo, Alterar e Redefinir); v0.6.130 (0.7.2d): Marca d'água (textos de controle de qualidade, os do Word e imagem); v0.6.129 (0.7.2c): Páginas Pares e Ímpares Diferentes; v0.6.128 (0.7.2b): Primeira Página Diferente e Formatar Números de Página; v0.6.127 (S1 da v0.6.126): o código da edição do cabeçalho carrega só quando ele abre; v0.6.126 (0.7.2a): Cabeçalho, Rodapé e Número de Página; v0.6.125 (0.7.1i): Desenhar Tabela e Borracha; v0.6.124 (0.7.1h): Tabelas Rápidas; v0.6.123 (0.7.1g): Pincel de Bordas com estilo, espessura e cor da caneta; Exibir Linhas de Grade; v0.6.122 (0.7.1f): Propriedades da Tabela e Excluir Células com deslocar; v0.6.121 (S1 a S3 da v0.6.120): caixas de texto e linhas flutuantes do Word, a aba ativa à vista no celular, aviso de abrir do Word curto; v0.6.120 (0.7.1e): Layout da Tabela › Dados: Classificar e Converter em Texto, e Inserir › Tabela › Converter Texto em Tabela; v0.6.119 (0.7.1d): Layout da Tabela › Alinhamento (as 9 posições), Direção do Texto, Margens da Célula e AutoAjuste; v0.6.118 (0.7.1c): Tamanho da Célula (altura, largura, distribuir) e Repetir Linhas de Cabeçalho, que repete no alto de cada folha; v0.6.117 (0.7.1c): Design da Tabela no Documento (estilos de tabela com cabeçalho e tiras, opções de estilo, sombreamento e bordas); v0.6.116: no celular, setinha nos botões que abrem menu, no app inteiro (S1 da v0.6.115); v0.6.115 (0.7.1b): Layout da Tabela no Documento (selecionar, inserir e excluir linhas e colunas, mesclar, dividir células e tabela); v0.6.114: no celular, o Inserir do Documento sem botão principal preenchido (S1 da v0.6.113); v0.6.113 (0.7.1a): a tabela do Documento fica editável (Tab anda pelas células) e Inserir › Tabela, como no Word; v0.6.112 (fecha a v0.7.0): janelas Definir Novo Marcador, Novo Formato de Número e Nova Lista de Vários Níveis; v0.6.111: botão do aviso (Ver o que veio, Desfazer) com 28 px no PC e 44 px no toque (S1 da v0.6.110); v0.6.110 (0.7.0f): Arquivo do Documento como no Word (Abrir do Word, Informações e Propriedades, Versões, Fechar) e Repetir (F4); v0.6.109: os documentos do Word com tabelas, caixinhas e desenhos abrem como no Word (pausa na 0.7.0f); v0.6.108 (5ª parte da v0.7.0): Layout › Parágrafo em números, janelas Parágrafo e Configurar Página, bibliotecas de listas e Definir valor da numeração, Colar só o texto; v0.6.107 (4ª parte da v0.7.0): edição do Documento (localizar e substituir, link, maiúsculas e minúsculas, teclado do Word, mostrar tudo); v0.6.106 (3ª parte da v0.7.0): imprimir e PDF do Documento com as folhas da tela; v0.6.105 (2ª parte da v0.7.0): formatação do Documento (fonte, parágrafo, listas, estilos, página, zoom); v0.6.104: o Documento abre de verdade, em folhas, e abre e salva Word */
/** v0.6.10.1: nome do app (antes EFCdocs). O repositório, o endereço e as chaves de dados continuam com efcdocs, para nada se perder. */
export const NOME_APP = 'Vértice Docs';

export const TIPOS = {
  planilha: { nome: 'Planilha', novo: 'Nova planilha', padrao: 'Planilha sem título', chega: null },
  docx: { nome: 'Documento', novo: 'Novo documento', padrao: 'Documento sem título', chega: null }, /* v0.6.104: o editor chegou (1ª parte da v0.7.0) */
  postits: { nome: 'Quadro', novo: 'Novo quadro', padrao: 'Quadro sem título', chega: null },
  /* v0.6.82: PDF importado (Documentos externos); não se cria em branco, só se importa (nucleo/pdf.js) */
  pdf: { nome: 'PDF', novo: 'Importar PDF', padrao: 'PDF sem título', chega: null, soImporta: true },
};

let contadorId = 0;
export function novoId(agora = Date.now(), aleatorio = Math.random) {
  contadorId = (contadorId + 1) % 1296;
  return 'd' + agora.toString(36) + contadorId.toString(36).padStart(2, '0') +
    Math.floor(aleatorio() * 1679616).toString(36).padStart(4, '0');
}

export function conteudoVazio(tipo) {
  if (tipo === 'planilha') return planilhaVazia();
  if (tipo === 'docx') return { blocos: [] };
  if (tipo === 'pdf') return { pdf: '', bytes: 0, sha256: '', paginas: 0, orient: 'retrato', origem: 'pdf', arquivo: '' };
  return conteudoQuadroVazio();
}

/** autor: texto (jeito antigo) ou { id, nome } (v0.6.72, P1: quemSou em nucleo/quem.js). A ficha guarda o nome e o id, como o contrato EFD. */
export function criarArquivo({ tipo, nome, autor = 'neste aparelho', agora = new Date().toISOString(), id } = {}) {
  const a = autorDaFicha(autor);
  if (!TIPOS[tipo]) throw new Error('tipo desconhecido: ' + tipo);
  const n = String(nome || '').trim() || TIPOS[tipo].padrao;
  return {
    ficha: {
      id: id || novoId(), tipo, nome: n.slice(0, 120), status: 'rascunho', rev: 0,
      criadoPor: a.nome, criadoPorId: a.id, criadoEm: agora, alteradoPor: a.nome, alteradoPorId: a.id, alteradoEm: agora, gravacao: 0,
      cancelado: false, motivo: '', lixeiraEm: null,
    },
    conteudo: conteudoVazio(tipo),
  };
}

export function validarNome(nome) {
  const t = String(nome ?? '').trim();
  if (!t) return 'Digite um nome.';
  if (t.length > 120) return 'Use no máximo 120 letras.';
  if (/[\\/:*?"<>|]/.test(t)) return 'Não use \\ / : * ? " < > | no nome (o Windows não aceita no arquivo exportado).';
  return '';
}

export function carimbar(arquivo, autor = 'neste aparelho', agora = new Date().toISOString()) {
  const a = autorDaFicha(autor);
  return { ...arquivo, ficha: { ...arquivo.ficha, alteradoPor: a.nome, alteradoPorId: a.id, alteradoEm: agora } };
}

export const ativos = (fichas) => fichas.filter((f) => f.status !== 'lixeira');
export const naLixeira = (fichas) => fichas.filter((f) => f.status === 'lixeira');
export const maisRecentes = (fichas) =>
  [...fichas].sort((a, b) => (b.alteradoEm || '').localeCompare(a.alteradoEm || ''));
