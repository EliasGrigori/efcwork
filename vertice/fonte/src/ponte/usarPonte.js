/* Vértice Docs — Ponte 1 na tela (v0.6.16): compartilhar com o Cwork, receber o que ele mandou para abrir e o resumo do envio.
   Tudo passa pela caixa de troca do aparelho (contrato/efd-ponte.js). Nada vai para a nuvem daqui. */
import { useCallback, useEffect, useRef, useState } from 'react';
import { criarArquivo } from '../nucleo/modelo.js';
import { guardarOriginal, lerOriginal } from '../nucleo/originais.js';
import { tirarDaRede, comoTirar, ABA_DE_EDICAO } from '../nucleo/separar.js';
import { irPara } from '../ui/comum.jsx';
import { ponteDoCwork } from '../nucleo/loginCwork.js'; import { molduraDoCwork } from '../nucleo/emCwork.js';
import { EFD, montarEnvio, PODE_COMPARTILHAR, SUBABAS } from './ponte.js';
import { camposDoLivro, camposParaPub } from './campos.js';
import { pedidoDoResumo } from './resumo.js';
import { temCaixa, lerEstado, marcarEstado, porNaCaixa, conferirRecebidos, esperandoAqui, pegar, apagar, ouvir } from './caixa.js';

const AVISADOS = new Set();
/** v0.6.149: true quando o pedido (pid) já foi avisado nesta abertura do app; marca na primeira vez */
const jaAvisou = (pid) => { if (!pid) return false; if (AVISADOS.has(pid)) return true; AVISADOS.add(pid); return false; };
/* v0.6.185 (defeito mostrado pelo Elias em 12/12): o aviso "O Cwork pediu para imprimir" voltava a cada vez que o app abria,
   porque o pedido fica na caixa até 30 dias (o de várias folhas nunca sai, e o aberto direto pelo Cwork não marcava como avisado)
   e a lista de avisados só valia até fechar o app. Agora cada pedido avisa uma vez só NESTE APARELHO, guardado; e o pedido
   que já abriu na tela (pedido ou modo documento) conta como avisado. */
const CHAVE_PEDIDOS = 'efcdocs:pedidos-avisados';
const PEDIDOS = (() => { try { const l = JSON.parse(localStorage.getItem(CHAVE_PEDIDOS) || '[]'); return new Set(Array.isArray(l) ? l.filter((x) => typeof x === 'string') : []); } catch { return new Set(); } })();
export const marcarPedido = (pid) => { if (!pid || PEDIDOS.has(pid)) return; PEDIDOS.add(pid); try { localStorage.setItem(CHAVE_PEDIDOS, JSON.stringify([...PEDIDOS].slice(-300))); } catch { /* aparelho cheio: vale até fechar o app */ } };
/** true quando o pedido já foi avisado (ou aberto) neste aparelho; marca na primeira vez */
const jaAvisouPedido = (pid) => { if (!pid) return false; if (PEDIDOS.has(pid)) return true; marcarPedido(pid); return false; };
export const SUBABA_RECEBIDOS = 'Recebidos do Cwork';

/* quem leva para o Vértice precisa salvar no Cwork (o mesmo que a nuvem usa) */
export function podeSalvarNoCwork() { try { const p = ponteDoCwork(), u = p && p.usuario ? p.usuario() : null; return !!(u && u.salvar); } catch { return false; } }

export function usarPonte({ banco, fichas, recarregar, avisar, aberto, autor, mudarFichaArquivo, idDocumento, perguntar }) {
  const [estado, setEstado] = useState(() => lerEstado());
  const [resumo, setResumo] = useState(null);
  const [janela, setJanela] = useState(null); // { ficha?, depois?: gerar }
  const [pedidoLocal, setPedidoLocal] = useState(null); // "Preencher e imprimir" a partir do resumo
  const fichasRef = useRef(fichas); fichasRef.current = fichas;
  const idAberto = aberto ? aberto.arquivo.ficha.id : idDocumento || null; /* v0.6.76: o resumo também vale no modo documento */

  const atualizarEstado = useCallback(async () => { if (temCaixa()) setEstado(await conferirRecebidos()); }, []);

  /* o resumo do envio que está na caixa para o documento aberto (o mais novo) */
  const lerResumo = useCallback(async (docId) => {
    if (!docId || !temCaixa()) { setResumo(null); return; }
    try {
      const itens = (await esperandoAqui()).filter((i) => i.tipo === 'resumo' && i.docId === docId);
      const i = itens[itens.length - 1];
      setResumo(i ? { pid: i.pid, docId, titulo: i.titulo || '', dados: i.dados || {} } : null);
    } catch { setResumo(null); }
  }, []);
  useEffect(() => { lerResumo(idAberto); }, [idAberto, lerResumo]);

  /* ao abrir o app: avisa o que o Cwork deixou para abrir; enquanto aberto: avisa na hora */
  useEffect(() => {
    if (!temCaixa()) return undefined;
    /* v0.6.76: no modo documento não há "Abrir" por cima da folha: o Cwork mesmo leva o endereço */
    /* v0.6.149: cada pedido avisa uma vez só (antes o aviso voltava a cada troca de tela e parecia preso embaixo) */
    const depois = (f) => setTimeout(f, 600); /* v0.6.149: o Cwork troca a tela logo depois de avisar; só avisa se a tela não foi para o pedido */
    const avisarAbrir = (pid, nome) => depois(() => /^#\/(abrir|documento)\//.test(location.hash) || jaAvisou(pid) || avisar(`Chegou do Cwork para abrir: ${nome || 'um arquivo'}.`, { ic: 'abrir', acao: { rotulo: 'Abrir', fazer: () => irPara('abrir/' + pid) } }));
    /* v0.6.17 (Ponte 2): pedido de impressão com os dados do Cwork */
    const avisarPedido = (i) => depois(() => { if (/^#\/(abrir|documento|pedido)\//.test(location.hash)) { marcarPedido(i.pid); return; } if (jaAvisouPedido(i.pid)) return; /* v0.6.185: uma vez só neste aparelho */ const f = fichasRef.current.find((x) => x.id === i.docId); avisar(`O Cwork pediu para imprimir ${f ? '"' + f.nome + '"' : 'um documento'}.`, { ic: 'imprimir', longo: true, acao: { rotulo: 'Ver e imprimir', fazer: () => irPara('pedido/' + i.pid) } }); });
    /* v0.6.285 (Grok 185.O1): olha a caixa também ao voltar para o Vértice e ao trocar de tela (o recado podia ter chegado sem o aviso na hora) */
    const olhar = () => esperandoAqui().then((l) => { const i = l.filter((x) => x.tipo === 'abrir').pop(); if (i) avisarAbrir(i.pid, i.nomeArquivo); const p = l.filter((x) => x.tipo === 'pedido').pop(); if (p) avisarPedido(p); }).catch(() => {});
    olhar(); atualizarEstado();
    const parar = ouvir(async (m) => {
      if (m.oQue === 'abrir') { const i = await pegar(m.pid); if (i) avisarAbrir(m.pid, i.nomeArquivo); }
      if (m.oQue === 'resumo') lerResumo(idAberto);
      if (m.oQue === 'pedido') { const i = await pegar(m.pid); if (i) avisarPedido(i); }
    });
    const foco = () => { atualizarEstado(); olhar(); }, tela = () => { if (/^#\/?(inicio|planilhas|documentos|quadros)?$/.test(location.hash)) olhar(); }, relogio = setInterval(() => { if (document.visibilityState === 'visible') olhar(); }, 15000);
    addEventListener('focus', foco); addEventListener('hashchange', tela);
    return () => { parar(); clearInterval(relogio); removeEventListener('focus', foco); removeEventListener('hashchange', tela); };
  }, [avisar, atualizarEstado, lerResumo, idAberto]);

  /** #/abrir/<pid>: abre o arquivo que o Cwork mandou (o daqui, se já existe; senão, o que veio junto) e mostra o resumo. */
  const abrirDaCaixa = useCallback(async (pid) => {
    try {
      const i = await pegar(pid);
      if (!i || i.tipo !== 'abrir') { avisar('Este pedido do Cwork não está mais na caixa deste aparelho.', { ic: 'aviso', longo: true }); irPara(''); return; }
      /* v0.6.76: pergunta ao banco (a lista da tela pode ainda não ter chegado e o modelo daqui seria trocado pelo do Cwork) */
      const r0 = await banco.backend.um(i.docId), ja = r0 && r0.ficha.status !== 'lixeira' ? r0.ficha : null;
      /* v0.6.82 (2ª parte): "Levar para o Vértice" do Cwork: a planilha entra (ou muda) direto numa das 5 pastas, sobe para a nuvem
         e abre inteira (quem leva é o Administrador ou o Líder ★), para marcar os campos do Cwork */
      const lv = i.levar && SUBABAS.includes(i.levar.pasta) && podeSalvarNoCwork() ? i.levar : null;
      if (lv && ja) {
        await mudarFichaArquivo(ja, { pastaNome: lv.pasta, codigo: ja.codigo || String(lv.codigo || '').slice(0, 20) }); /* o código daqui vale; sem ele, o do Cwork */
        await recarregar(); await apagar(pid);
        avisar(`"${ja.nome}" está em ${lv.pasta}. Marque os campos em Arquivo › Campos do Cwork.`, { ic: 'check', longo: true });
        location.replace('#/arq/' + ja.id); return;
      }
      if (!ja) {
        const word = /\.docx$/i.test(i.nomeArquivo || ''); /* v0.6.149: o Word também chega pelo Cwork, como documento */
        if (!word && !/\.(xlsx|xlsm)$/i.test(i.nomeArquivo || '')) { avisar(`"${i.nomeArquivo}" é um arquivo que o Vértice não edita (ele abre planilhas do Excel e documentos do Word). Ele continua na caixa.`, { ic: 'aviso', longo: true }); irPara(''); return; }
        const tipoMime = word ? 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' : 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
        const arq = new File([i.original], i.nomeArquivo, { type: tipoMime });
        const r = word ? { conteudo: await (await import('../documento/conteudo.js')).conteudoDoDocx(new Uint8Array(i.original)) } : await (await import('../planilha/xlsx/abrir.js')).lerArquivoExcel(arq);
        const a = criarArquivo({ tipo: word ? 'docx' : 'planilha', nome: i.nomeArquivo.replace(/\.[^.]+$/, '').replace(/[\\/:*?"<>|]/g, '_').slice(0, 120), autor, id: i.docId });
        a.ficha.pastaNome = lv ? lv.pasta : SUBABA_RECEBIDOS;
        if (lv) { a.ficha.nome = String(lv.nome || a.ficha.nome).replace(/[\\/:*?"<>|]/g, '_').slice(0, 120); if (lv.codigo) a.ficha.codigo = String(lv.codigo).slice(0, 20); }
        a.conteudo = r.conteudo;
        await banco.criar(a);
        await guardarOriginal(a.ficha.id, { nome: arq.name, tipo: arq.type, blob: arq });
        await recarregar();
        if (lv) { await apagar(pid); avisar(`"${a.ficha.nome}" entrou em ${lv.pasta}. Marque os campos em Arquivo › Campos do Cwork.`, { ic: 'check', longo: true }); location.replace('#/arq/' + a.ficha.id); return; }
      }
      await apagar(pid); /* só depois de guardar */
      /* v0.6.76: aberto pelo Cwork = modo documento (só a folha, ninguém salva); troca o endereço sem criar passo no voltar.
         v0.6.149: o Word abre no Documento (o modo documento é o da planilha) */
      const ficha = ja || ((await banco.backend.um(i.docId)) || {}).ficha;
      location.replace((ficha && ficha.tipo === 'docx' ? '#/arq/' : '#/documento/') + i.docId);
    } catch (e) {
      avisar('Não deu para abrir o que veio do Cwork: ' + (e.message || e), { ic: 'aviso', longo: true });
      irPara('');
    }
  }, [banco, recarregar, avisar, autor]);

  /** Fecha o resumo e tira da caixa (ao fechar ou ao imprimir). Nada do resumo fica no documento. */
  const fecharResumo = useCallback(async () => {
    const r = resumo; setResumo(null);
    if (r && !r.fora) { try { await apagar(r.pid); } catch { /* sem caixa */ } }
  }, [resumo]);

  /** Imprimiu com o resumo na tela: tira da caixa, o painel fica até a pessoa fechar. */
  const resumoUsado = useCallback(async () => {
    const r = resumo; if (!r || r.fora) return;
    setResumo({ ...r, fora: true });
    try { await apagar(r.pid); } catch { /* sem caixa */ }
  }, [resumo]);

  /** v0.6.17: "Preencher e imprimir" do resumo do envio (os mesmos passos do pedido, sem resposta ao Cwork). */
  const preencherDoResumo = useCallback((conteudo) => { if (!resumo) return; setPedidoLocal({ ...pedidoDoResumo(resumo, conteudo), semMenus: !!idDocumento }); irPara('pedido/local'); }, [resumo, idDocumento]);

  /** Compartilhar com o Cwork. gerar() devolve { pdf, paginas, papel, orient, original? }. Sem sub-aba, pergunta antes. */
  const compartilhar = useCallback(async (ficha, gerar) => {
    if (!PODE_COMPARTILHAR[ficha.tipo]) { avisar('Compartilhar o Documento chega junto com o editor, na v0.7.0.', { ic: 'info' }); return; }
    if (!temCaixa()) { avisar('Este navegador não tem a caixa de troca do aparelho: baixe o PDF e importe no Cwork.', { ic: 'aviso', longo: true }); return; }
    if (!ficha.pastaNome) { setJanela({ ficha, depois: gerar }); return; }
    try {
      avisar('Montando o PDF para o Cwork…', { ic: 'pdf' });
      const { conteudo, ...g } = await gerar();
      const rev = ((lerEstado()[ficha.id] || {}).rev || 0) + 1;
      /* v0.6.17 (Ponte 2): os campos marcados por nome de célula vão na ficha, para o Cwork saber o que mandar */
      const cp = conteudo ? camposDoLivro(conteudo) : { campos: [], fora: [], excesso: 0 };
      const envio = await montarEnvio({ ficha, ...g, rev, campos: camposParaPub(cp.campos) });
      if (cp.campos.length) envio.avisos.unshift(`Vai com ${cp.campos.length} ${cp.campos.length === 1 ? 'campo' : 'campos'} para o Cwork preencher.`);
      if (cp.fora.length) envio.avisos.push(`${cp.fora.length === 1 ? 'O nome' : 'Os nomes'} ${cp.fora.join(', ')} ${cp.fora.length === 1 ? 'começa' : 'começam'} com efc_ mas não ${cp.fora.length === 1 ? 'é campo' : 'são campos'} do Cwork: ${cp.fora.length === 1 ? 'ficou' : 'ficaram'} de fora.`);
      if (cp.excesso) envio.avisos.push(`O Cwork aceita até ${EFD.CAMPOS_MAX} campos por documento: ${cp.excesso} ${cp.excesso === 1 ? 'ficou' : 'ficaram'} de fora.`);
      const pid = await porNaCaixa(envio);
      setEstado(marcarEstado(ficha.id, { rev, pid, em: envio.ficha.alteradoEm, estado: 'caixa' }));
      avisar(`"${ficha.nome}" (versão ${rev}) ${molduraDoCwork() ? 'foi para o Cwork.' : 'está na caixa do Cwork. Abra o EFCwork neste aparelho para ele receber.'}${envio.avisos.length ? ' ' + envio.avisos.join(' ') : ''}`, { ic: 'check', longo: true });
    } catch (e) {
      avisar('Não deu para compartilhar: ' + (e.message || e), { ic: 'aviso', longo: true });
    }
  }, [avisar]);

  /** Salvar a sub-aba e o código (e, se veio do Compartilhar, seguir com o envio). */
  /* v0.6.86 (pedido de 28/11): cada arquivo mora num lugar só. Entrar na rede tira das abas de edição; tirar da rede tira
     para todos e volta como arquivo novo, só deste aparelho (separar.js). */
  const abertoRef = useRef(aberto); abertoRef.current = aberto;
  const tirar = useCallback(async (f) => {
    const aba = ABA_DE_EDICAO[f.tipo] || 'Meus arquivos';
    try {
      const ab = abertoRef.current, eraAberto = !!(ab && ab.arquivo.ficha.id === f.id);
      const novo = await tirarDaRede({ banco, id: f.id, conteudo: eraAberto ? ab.arquivo.conteudo : undefined, autor });
      const orig = await lerOriginal(f.id); if (orig) await guardarOriginal(novo.id, orig); /* o .xlsx de origem vai junto (Arquivo › Baixar o original) */
      await recarregar();
      if (eraAberto) location.replace('#/arq/' + novo.id);
      avisar(`"${f.nome}" saiu da rede e voltou para ${aba}, só neste aparelho.`, { ic: 'check', longo: true });
    } catch (e) { avisar('Não deu para tirar da rede: ' + (e.message || e), { ic: 'aviso', longo: true }); }
  }, [banco, autor, recarregar, avisar]);

  const salvarInterno = useCallback(async (f, mud) => {
    const depois = janela && janela.depois;
    setJanela(null);
    const aba = ABA_DE_EDICAO[f.tipo] || 'Meus arquivos';
    if (f.pastaNome && !mud.pastaNome) {
      const c = comoTirar(f, !!ponteDoCwork(), podeSalvarNoCwork());
      if (c.como === 'bloqueado') { avisar(c.motivo, { ic: 'aviso', longo: true }); return; }
      if (c.como === 'mover') { await mudarFichaArquivo(f, mud); avisar(`"${f.nome}" voltou para ${aba}.`, { ic: 'check' }); return; }
      const p = { titulo: `Tirar "${f.nome}" da rede?`, texto: `Ele volta para ${aba} como arquivo só deste aparelho. Na rede, vai para a lixeira e some para todos (o Cwork deixa de achar este documento). Na Lixeira, Restaurar devolve à rede.`, confirmar: 'Tirar da rede', perigo: true, aoConfirmar: () => tirar(f) };
      if (perguntar) perguntar(p); else tirar(f);
      return;
    }
    await mudarFichaArquivo(f, mud);
    if (!f.pastaNome && mud.pastaNome && !depois) avisar(`"${f.nome}" foi para Documentos internos › ${mud.pastaNome}. Saiu de ${aba}.`, { ic: 'check', longo: true });
    if (depois && mud.pastaNome) compartilhar({ ...f, ...mud }, depois);
  }, [janela, mudarFichaArquivo, compartilhar, avisar, perguntar, tirar]);

  return { estado, resumo, janela, setJanela, abrirDaCaixa, fecharResumo, resumoUsado, compartilhar, salvarInterno, atualizarEstado, pedidoLocal, preencherDoResumo };
}
