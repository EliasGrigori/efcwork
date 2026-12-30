/* EFCdocs — tela principal: menu, topo com faixa, área de trabalho, painel, rodapé e janelas.
   Os comandos passam todos por executar(id): o catálogo diz se já chegou, o perfil diz se pode,
   e o editor aberto (hoje, o quadro de post-its) trata os comandos dele. */
import { guardarOriginal, apagarOriginal } from './nucleo/originais.js';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ehDemo, ler, gravar } from './nucleo/armazem.js';
import { usarLista } from './nucleo/usarLista.js';
import { semEspaco, SEM_ESPACO } from './nucleo/erroClaro.js'; /* v0.6.276 */
import { pwa, atualizarAgora, pedirInstalacao } from './nucleo/pwa.js';
import { TIPOS, VERSAO, criarArquivo, validarNome, carimbar, ativos } from './nucleo/modelo.js';
import { esperaDeGravar } from './nucleo/ritmo.js'; import { emJanelasDoMesmo, tomada } from './nucleo/janelas.js'; import { usarJanelas, comandoDeJanela, herdarEdicao, anotarRival } from './ui/usarJanelas.js'; /* v0.6.288 */
import { anotarSoltas, novoDiarioSeguro, anotar as anotarPendencia, gravou as pendenciaGravada, lerPendencia, apagarPendencia, recuperar } from './nucleo/pendencias.js';
import { criarDiff, novoHistorico, fazer, desfazer, refazer, podeDesfazer, podeRefazer, rotuloDesfazer, juntarUltimas } from './nucleo/diff.js';
import { tamanhoLegivel } from './nucleo/compacta.js';
import { criarBanco } from './nucleo/banco.js';
import { PorId, chegaNa, textoChega } from './nucleo/comandos.js';
import { pode, SEM_PERMISSAO, PERFIS } from './nucleo/perfis.js';
import { quemSou, nomeGravado, ehDono, definirLogin } from './nucleo/quem.js'; /* v0.6.72 (P1): um lugar só para "quem sou" */
import { lerLogin, ponteDoCwork, aoMudarLogin, situacaoDoAcesso } from './nucleo/loginCwork.js'; /* v0.6.73 (P2): login do Cwork */
import { usarNuvem } from './ponte/usarNuvem.js'; /* v0.6.75 (P4): nuvem do Cwork */
import { TelaAcesso } from './ui/acessoCwork.jsx';
import { docDaRota } from './nucleo/rotaDoc.js'; import { sobDemanda, adiantarTelas } from './ui/sobDemanda.jsx'; /* v0.6.279 */
import { molduraDoCwork } from './nucleo/emCwork.js'; import { usarTemaCwork } from './nucleo/temaCwork.js'; /* v0.6.81: tema do Cwork */
import { avisarCwork } from './nucleo/emCwork.js'; /* v0.6.72 (P1): a aba do Cwork mostra o arquivo aberto */
import { normalizarPrefs } from './nucleo/prefs.js';
import { useMedia, useRota, usarVoltar, irPara, dataHora, hora } from './ui/comum.jsx';
import { usarPonte, podeSalvarNoCwork, marcarPedido } from './ponte/usarPonte.js'; import { bloqueioLixeira } from './nucleo/separar.js'; /* v0.6.87 */
import { verPdfDepois } from './ui/externos.jsx'; /* v0.6.82: PDF no Vértice */
import { usarLancamentos } from './pastas/usarLancamentos.jsx'; import { ehRegistro } from './pastas/lancamento.js'; /* v0.6.183 (0.8.5b) */
import { usePwa, abrirConteudo } from './ui/appPartes.jsx'; import { usarTecladoDoCelular } from './ui/tecladoCelular.js'; import { conteudoDaRota } from './ui/conteudoApp.jsx'; import { telaDoApp } from './ui/telaApp.jsx'; /* v0.6.103 */

/* v0.6.103: TRILHA, TITULOS, usePwa, abrirConteudo e AlcaMenu moram em ui/appPartes.jsx */
const TelaSemMenus = sobDemanda(() => import('./ui/modoDocumento.jsx'), 'TelaSemMenus');
const NOVO_POR_CMD = { 'arquivo.novaPlanilha': 'planilha', 'arquivo.novoDocumento': 'docx', 'arquivo.novoQuadro': 'postits' };
const DO_MODULO = { planilha: 'da planilha', docx: 'do documento', postits: 'do quadro' };


export function App() {
  usarTecladoDoCelular(); /* v0.6.103: teclado do celular (visualViewport) em ui/tecladoCelular.js */

  const demo = ehDemo();
  const estadoPwa = usePwa();
  const escuro = typeof matchMedia !== 'undefined' && matchMedia('(prefers-color-scheme: dark)').matches;
  const [prefs, setPrefs] = useState(() => normalizarPrefs(ler('prefs', null, { demo }), escuro));
  const [login, setLogin] = useState(() => { const l = lerLogin(); definirLogin(l); return l; }); /* v0.6.73 (P2): quem entrou no Cwork */
  const [, setAvisoLogin] = useState(0); /* redesenha mesmo quando o login continua null (a interface do Cwork pode ter chegado agora) */
  useEffect(() => aoMudarLogin(() => { const l = lerLogin(); definirLogin(l); setLogin(l); setAvisoLogin((n) => n + 1); }), []);
  const acesso = situacaoDoAcesso({ dentro: molduraDoCwork(), ponte: ponteDoCwork(), login }); /* a trava olha a moldura de verdade, não o ?em=cwork */
  const perfilEf = login ? login.perfil : prefs.perfil; /* logado: o perfil vem do cadastro do Cwork */
  const acessoRef = useRef(acesso); acessoRef.current = acesso;
  const contaRef = useRef(login ? login.uid : null);
  const perfilRef = useRef(perfilEf); perfilRef.current = perfilEf;
  const eu = useCallback(() => quemSou({ perfil: perfilRef.current }), []); /* v0.6.72 (P1): na ficha, o nome digitado neste aparelho ou "neste aparelho" (o perfil de teste não vira nome de pessoa); na P2 entra o login do Cwork */
  const setPref = useCallback((k, v) => setPrefs((p) => ({ ...p, [k]: v })), []); const temaCwork = usarTemaCwork();
  const cel = useMedia('(max-width: 899px), (orientation: landscape) and (max-height: 500px) and (pointer: coarse)'); /* v0.6.35 (S1): celular grande deitado também é celular */
  const media = useMedia('(min-width: 900px) and (max-width: 1499px)') && !cel; /* v0.6.22 (D3): tela média */
  const [menuNaPlanilha, setMenuNaPlanilha] = useState(false); /* a pessoa abriu o menu com a planilha aberta */
  const rota = useRota();
  const lugarRef = useRef(null); /* v0.6.282 */
  const banco = useMemo(() => criarBanco({ demo }), [demo]);
  /* v0.6.20 (R10): enquanto a primeira leitura não chega, as listas mostram o esqueleto em vez de "nada ainda" */

  /* arquivo aberto: { arquivo, h (histórico), tamanho, sujo, salvoEm } — também num ref para os atalhos */
  const [aberto, setAbertoEstado] = useState(null);
  useEffect(() => { avisarCwork({ tipo: 'pronto', versao: VERSAO }); }, []);
  const nomeAberto = aberto ? aberto.arquivo.ficha.nome : null, tipoAberto = aberto ? aberto.arquivo.ficha.tipo : null;
  useEffect(() => { avisarCwork({ tipo: 'arquivo', nome: nomeAberto, tipoArquivo: tipoAberto }); }, [nomeAberto, tipoAberto]);
  const abertoRef = useRef(null);
  const setAberto = useCallback((x) => {
    const v = typeof x === 'function' ? x(abertoRef.current) : x;
    abertoRef.current = v;
    setAbertoEstado(v);
  }, []);

  const [aba, setAba] = useState('inicio');
  const [faixaTemp, setFaixaTemp] = useState(false);
  const [gaveta, setGaveta] = useState(false); usarVoltar(() => setGaveta(false), gaveta); /* v0.6.229 */ const [painelAgora, setPainelAgora] = useState(false), painelAntes = useRef(null); useEffect(() => { if (painelAntes.current === false && prefs.painel) setPainelAgora(true); if (!prefs.painel) setPainelAgora(false); painelAntes.current = !!prefs.painel; }, [prefs.painel]); usarVoltar(() => setPref('painel', false), painelAgora && !!prefs.painel && /^#\/arq\//.test(location.hash)); /* v0.6.285 (Grok 229.3): o painel do lado, aberto nesta visita, também fecha com o Voltar */
  const [paleta, setPaleta] = useState(false);
  const [opcoes, setOpcoes] = useState(false);
  const [pergunta, setPergunta] = useState(null);
  const perguntaAntes = useRef(null); useEffect(() => { setPergunta((q) => (q && q === perguntaAntes.current ? null : q)); }, [rota]); useEffect(() => { perguntaAntes.current = pergunta; }); /* v0.6.277: a janela que era do arquivo não fica aberta por cima da tela seguinte */
  const [avisos, setAvisos] = useState([]);
  /* a faixa "só para ver" pisca quando a pessoa tenta mexer (o aviso embaixo some em segundos) */
  const [piscando, setPiscando] = useState(false);
  const chamarFaixa = useCallback(() => { setPiscando(true); clearTimeout(chamarFaixa.t); chamarFaixa.t = setTimeout(() => setPiscando(false), 1400); }, []);
  const [espaco, setEspaco] = useState('');
  const [statusEd, setStatusEd] = useState(null);
  const [contextoEd, setContextoEd] = useState({}); // v0.6.3: o que o editor tem selecionado (ex.: um gráfico) e muda a faixa
  const setContexto = useCallback((c) => setContextoEd((a) => (JSON.stringify(a) === JSON.stringify(c) ? a : c)), []);
  const [alvoPainel, setAlvoPainel] = useState(null);
  const [alvoRodape, setAlvoRodape] = useState(null); /* v0.4.8 (L11): a Verificação mora no rodapé, igual em todos os arquivos */
  const [linhaTempo, setLinhaTempo] = useState(false);
  const [abrirExcel, setAbrirExcel] = useState(false);
  const [camposAbertos, setCamposAbertos] = useState(false); // v0.6.17 (Ponte 2): painel Campos do Cwork
  const editorRef = useRef(null);

  /* tema, relevo e cor da barra do celular */
  useEffect(() => {
    const b = document.body;
    b.dataset.theme = temaCwork || prefs.tema; b.classList.toggle('area-escura', !!prefs.areaEscura); /* v0.6.81: dentro do Cwork, o tema dele; área de preencher escura só se ele escolher */
    b.classList.toggle('relevo', prefs.relevo);
    b.classList.toggle('mesa', !!prefs.mesa);
    const st = getComputedStyle(b);
    const fundo = st.getPropertyValue('--bg').trim();
    if (fundo) document.documentElement.style.background = fundo;
    const meta = document.querySelector('meta[name="theme-color"]');
    const sup = st.getPropertyValue('--surface').trim();
    if (meta && sup) meta.setAttribute('content', sup);
    gravar('prefs', prefs, { demo });
  }, [prefs, demo, temaCwork]);
  /* v0.6.285 (Grok 229.5): o tema trocado numa aba do navegador vale nas outras abas do Vértice */
  useEffect(() => { const ao = (ev) => { if (!ev.key || !/^efcdocs(-demo)?:prefs$/.test(ev.key)) return; const n = ler('prefs', null, { demo }); if (n && n.tema) setPrefs((p) => (p.tema === n.tema ? p : { ...p, tema: n.tema })); }; addEventListener('storage', ao); return () => removeEventListener('storage', ao); }, [demo]);

  const avisar = useCallback((texto, extra = {}) => {
    const id = Date.now() + Math.random();
    setAvisos([{ id, texto, ...extra }]); /* v0.4.8: um aviso de cada vez; o novo toma o lugar do anterior */
    setTimeout(() => setAvisos((l) => l.filter((a) => a.id !== id)), extra.acao ? 8000 : extra.longo ? 6000 : 3400);
  }, []);
  /* o aviso com Desfazer não acompanha a troca de página (só some o que já estava na tela há um tempo) */
  useEffect(() => { setAvisos((l) => (l.some((a) => a.acao && Date.now() - a.id > 1500) ? l.filter((a) => !a.acao || Date.now() - a.id <= 1500) : l)); }, [rota]);
  const tirarAviso = useCallback((id) => setAvisos((l) => l.filter((a) => a.id !== id)), []);
  /* o aviso com Desfazer também sai quando a pessoa segue em frente (clica ou digita em outro lugar), sem depender só do temporizador */
  useEffect(() => {
    const seguir = (ev) => {
      if (ev.target && ev.target.closest && ev.target.closest('.toasts')) return;
      if (ev.type === 'keydown' && (ev.ctrlKey || ev.metaKey || ['Control', 'Shift', 'Alt', 'Meta'].includes(ev.key))) return;
      setAvisos((l) => (l.some((a) => a.acao && Date.now() - a.id > 2500) ? l.filter((a) => !a.acao || Date.now() - a.id <= 2500) : l));
    };
    addEventListener('pointerdown', seguir, true);
    addEventListener('keydown', seguir, true);
    return () => { removeEventListener('pointerdown', seguir, true); removeEventListener('keydown', seguir, true); };
  }, []);

  useEffect(() => { adiantarTelas(); }, []); /* v0.6.279 */
  const { fichas, lendo, recarregar, trocarFicha } = usarLista(banco, avisar); /* v0.6.276 */

  /* ---------- o mesmo arquivo em duas abas do navegador (nada pode se perder em silêncio) ----------
     Cada gravação leva uma "marca"; a aba só grava se a marca guardada é a que ela conhece.
     Além disso as abas conversam: a segunda que abre o arquivo fica só para ver, com "Editar aqui". */
  const abaApp = useMemo(() => Date.now().toString(36) + Math.random().toString(36).slice(2, 7), []);
  const canal = useMemo(() => (typeof BroadcastChannel !== 'undefined' ? new BroadcastChannel('efcdocs-abas' + (demo ? '-demo' : '')) : null), [demo]);
  const marcas = useRef(new Map());
  const fila = useRef({ pendente: null, rodando: false, custo: 0, custoDe: null, desde: 0, relogio: null, seq: 0, gravado: new Map(), seguro: novoDiarioSeguro(), soltas: [], falhas: 0 });
  const [semGravar, setSemGravar] = useState(null); /* v0.6.276: { id, nome, cheio } enquanto a última mudança não consegue ser gravada */
  const [travado, setTravadoEstado] = useState(null);
  const travadoRef = useRef(null);
  const setTravado = useCallback((v) => { travadoRef.current = v; setTravadoEstado(v); }, []);
  const avisarRef = useRef(avisar);
  const vivoEm = useRef(0), segue = useRef({ de: '', n: -1 }); /* v0.6.288: até que mudança da outra janela esta já mostra */

  /** Lê de novo o arquivo aberto do aparelho (o que a outra aba gravou). */
  const recarregarAberto = useCallback(async () => {
    const atual = abertoRef.current;
    if (!atual) return null;
    const r = await banco.abrir(atual.arquivo.ficha.id);
    if (!r) return null;
    marcas.current.set(r.ficha.id, r.marca);
    setAberto((a) => (a && a.arquivo.ficha.id === r.ficha.id
      ? { arquivo: { ficha: r.ficha, conteudo: abrirConteudo(r.ficha, r.conteudo) }, h: novoHistorico(), tamanho: r.tamanho, sujo: false, salvoEm: r.ficha.alteradoEm }
      : a));
    return r;
  }, [banco, setAberto]);

  const nuvem = usarNuvem({ banco, login, demo, recarregar, abertoRef, recarregarAberto, avisarRef }); /* v0.6.75 (P4): a nuvem do Cwork (ponte/usarNuvem.js) */
  const postar = useCallback((m) => { try { if (canal) canal.postMessage({ ...m, de: abaApp }); return !!canal; } catch { return false; /* sem canal */ } }, [canal, abaApp]);
  const herdar = useCallback((texto) => herdarEdicao({ texto, abaApp, postar, abertoRef, travadoRef, vivoEm, recarregarAberto, setTravado, avisarRef }), [abaApp, postar, recarregarAberto, setTravado]); /* v0.6.288 */

  useEffect(() => {
    if (!canal) return undefined; let foi = false, soltando = false; /* foi: esta janela já está fechando */
    const tratar = (ev) => {
      const m = ev.data || {};
      const meu = abertoRef.current && abertoRef.current.arquivo.ficha.id;
      if (!meu || m.arq !== meu || m.de === abaApp) return;
      if (m.t === 'vivo') { if (travadoRef.current && travadoRef.current.motivo === 'outraAba') vivoEm.current = Date.now(); }
      else if (m.t === 'quero') { anotarRival(m); if (!travadoRef.current && !foi) postar({ t: 'vivo', arq: meu }); }
      else if (m.t === 'abri' && !travadoRef.current) postar({ t: 'tenho', arq: meu, para: m.de });
      else if (m.t === 'tenho' && m.para === abaApp && !travadoRef.current) {
        vivoEm.current = Date.now(); segue.current = { de: m.de, n: -1 };
        setTravado({ motivo: 'outraAba' });
      } else if (m.t === 'mudou') { /* v0.6.288: a mudança da outra janela aparece aqui na hora, sem ler o arquivo de novo */
        const s = segue.current, a = abertoRef.current; if (!travadoRef.current || travadoRef.current.motivo !== 'outraAba' || s.de !== m.de) return; if (s.n < 0 || m.n !== s.n + 1) { s.n = -1; return; } s.n = m.n; setAberto({ ...a, arquivo: fazer(novoHistorico(), a.arquivo, { ops: m.ops }).estado, salvoEm: new Date().toISOString() });
      } else if (m.t === 'salvou' && travadoRef.current && travadoRef.current.motivo === 'outraAba') {
        const s = segue.current; if (m.n != null && s.de === m.de && s.n >= m.n) return; /* o que foi gravado já está na tela */
        s.de = m.de; s.n = -1; recarregarAberto().then(() => { if (s.de === m.de && m.n != null) s.n = m.n; });
      } else if (m.t === 'segura' && m.para === abaApp) { if (soltouRef.current) soltouRef.current.mais(); }
      else if (m.t === 'assumir' && (tomada.indo || !travadoRef.current)) {
        if (tomada.indo) { /* v0.6.288: ainda recebendo a edição: termina de escrever o que foi digitado aqui e passa adiante */ postar({ t: 'segura', arq: meu, para: m.de }); tomada.indo.then(() => { if (!travadoRef.current && !foi) tratar(ev); }); return; } if (soltando) return; soltando = true; /* com três janelas, quem está recebendo passa adiante */
        const guarda = () => { const ed = editorRef.current; if (ed && ed.trata) ed.trata('arquivo.salvar'); gravarJaRef.current(); }; guarda(); /* v0.6.174 (0.8.2c): antes de soltar, grava o que ainda estava esperando e avisa a outra janela (soltei), para ela abrir já com tudo */
        if (fila.current.pendente || fila.current.rodando) postar({ t: 'segura', arq: meu, para: m.de }); /* v0.6.288: arquivo grande leva mais de 2,5 s para gravar; a outra janela espera */
        const ate = Date.now() + 30000, solta = () => { const f = fila.current; if (!f.rodando) guarda(); /* o que foi digitado aqui enquanto gravava também vai */ if ((f.pendente || f.rodando) && Date.now() < ate) { setTimeout(solta, 50); return; } soltando = false; vivoEm.current = Date.now(); /* v0.6.276: sem isto, esta aba achava que a outra não respondia e voltava a editar junto */ segue.current = { de: m.de, n: -1 }; setTravado({ motivo: 'outraAba' }); const s = { t: 'soltei', arq: meu, para: m.de }; const eh = editorRef.current && editorRef.current.historico; if (!postar({ ...s, h: abertoRef.current.h, hd: eh && eh.levar() })) postar(s); }; /* v0.6.291: hd = o Desfazer do Documento */
        solta();
      } else if (m.t === 'soltei' && m.para === abaApp && soltouRef.current) { soltouRef.current.ok([m.h, m.hd]); soltouRef.current = null; } else if (m.t === 'fechei' && travadoRef.current && travadoRef.current.motivo === 'outraAba') {
        herdar('A outra aba fechou este arquivo. Agora dá para editar aqui.');
      }
    };
    canal.addEventListener('message', tratar);
    const sair = () => { foi = true; const a = abertoRef.current; if (a && !travadoRef.current) postar({ t: 'fechei', arq: a.arquivo.ficha.id }); };
    const volta = () => { foi = false; }; addEventListener('pagehide', sair); addEventListener('pageshow', volta);
    return () => { canal.removeEventListener('message', tratar); removeEventListener('pagehide', sair); removeEventListener('pageshow', volta); };
  }, [canal, abaApp, postar, recarregarAberto, setTravado, herdar]);

  /* Batida: quem edita o arquivo avisa a cada poucos segundos que continua aí. Se a aba que "segura" o arquivo
     fechou à força (celular que mata o app, navegador que cai) e deixou de avisar, a marca velha é solta. */
  useEffect(() => {
    if (!canal) return undefined;
    const bat = (typeof globalThis !== 'undefined' && globalThis.EFC_BATIDA) || { a: 15000, b: 90000 };
    let bateu = Date.now(); const id = setInterval(() => {
      const dormiu = Date.now() - bateu > bat.b; bateu = Date.now(); if (dormiu) vivoEm.current = Date.now(); /* v0.6.276: o computador acabou de acordar: a outra aba também dormiu, espera ela dar sinal */
      const a = abertoRef.current;
      if (!a) return;
      const t = travadoRef.current;
      if (!t) postar({ t: 'vivo', arq: a.arquivo.ficha.id });
      else if (t.motivo === 'outraAba' && Date.now() - vivoEm.current > bat.b) {
        herdar('A outra aba não responde mais. Agora dá para editar aqui.');
      }
    }, bat.a);
    return () => clearInterval(id);
  }, [canal, postar, herdar]);

  const soltouRef = useRef(null), jaDisse = useRef(false), gravarJaRef = useRef(() => {});
  const editarAqui = useCallback(async (auto = false) => {
    const a = abertoRef.current;
    if (!a) return;
    /* v0.6.174: espera a outra janela gravar e soltar (soltei); se ela não responder, segue em 2,5 s como antes */
    const soltou = new Promise((ok) => { let t = setTimeout(ok, 2500); soltouRef.current = { ok, mais: () => { clearTimeout(t); t = setTimeout(ok, 32000); } }; });
    postar({ t: 'assumir', arq: a.arquivo.ficha.id });
    const [h, hd] = (await soltou) || []; soltouRef.current = null; if (hd && editorRef.current && editorRef.current.historico) editorRef.current.historico.trazer(hd);
    await recarregarAberto(); if (h && h.feitos && emJanelasDoMesmo()) setAberto((x) => x && { ...x, h }); /* v0.6.288: o desfazer é um só para as duas janelas, como no Excel */
    setTravado(null);
    if (auto !== true || !jaDisse.current) avisar(auto === true ? 'Agora você edita nesta janela. A outra ficou só para ver e acompanha.' : 'Agora você edita nesta aba. A outra ficou só para ver.', { ic: 'check' }); if (auto === true) jaDisse.current = true;
  }, [postar, recarregarAberto, setTravado, avisar, setAberto]);
  const tomar = usarJanelas({ ficha: aberto && aberto.arquivo.ficha, travadoRef, editarAqui }); /* v0.6.288 */

  /* abrir arquivo pela rota #/arq/<id> */
  const docMd = docDaRota(rota, login), idRota = rota.startsWith('arq/') && !docMd ? rota.slice(4) : null; /* v0.6.76: modo documento */ const [abrindo, setAbrindo] = useState(''); const [faltou, setFaltou] = useState({ id: '', n: 0 }); /* v0.6.85: aberto pelo aviso do Cwork, o arquivo pode ainda estar vindo da nuvem */
  useEffect(() => {
    let vivo = true;
    setGaveta(false);
    const anterior = abertoRef.current;
    if (anterior && anterior.arquivo.ficha.id !== idRota && !travadoRef.current) postar({ t: 'fechei', arq: anterior.arquivo.ficha.id });
    if (!idRota) { setAberto(null); setStatusEd(null); setContextoEd({}); setTravado(null); return undefined; }
    if (abertoRef.current && abertoRef.current.arquivo.ficha.id === idRota) return undefined;
    setTravado(null);
    const aviso = setTimeout(() => { if (vivo) setAbrindo(idRota); }, 350), chega = () => { clearTimeout(aviso); if (vivo) setAbrindo(''); };
    banco.abrir(idRota).then(async (r) => {
      if (!vivo) return; if (!r || r.ficha.tipo !== 'planilha' || r.ficha.status === 'lixeira') chega();
      if (r && r.ficha.tipo === 'pdf' && r.ficha.status !== 'lixeira') { const lg = lugarRef.current; lugarRef.current = null; verPdfDepois(r.ficha.id, lg && lg.id === r.ficha.id ? lg.ir.pagina : 0); irPara('externos'); return; } /* v0.6.82: o PDF abre na página Documentos externos */ if (!r || r.ficha.status === 'lixeira') { const n = faltou.id === idRota ? faltou.n : 0; if (!r && login && n < 5) { setTimeout(() => { if (vivo) setFaltou({ id: idRota, n: n + 1 }); }, 2000); return; } /* v0.6.85: espera a nuvem (até 10 s) */
        avisar('Esse arquivo não está mais neste aparelho.', { ic: 'aviso' });
        irPara('');
        return;
      }
      marcas.current.set(r.ficha.id, r.marca);
      fila.current.gravado.set(r.ficha.id, r.ficha.alteradoEm);
      const lido = { arquivo: { ficha: r.ficha, conteudo: abrirConteudo(r.ficha, r.conteudo) }, h: novoHistorico(), tamanho: r.tamanho, sujo: false, salvoEm: r.ficha.alteradoEm };
      if (r.ficha.tipo === 'planilha' && r.tamanho.bytesOriginal > 1500000) { try { await (await import('./planilha/motorPronto.js')).prepararMotor(lido.arquivo.conteudo, () => vivo); } catch { /* monta ao aparecer, como sempre */ } if (!vivo) return; } chega(); /* v0.6.261 */
      /* v0.6.12: mudanças que a página fechou sem gravar (arquivo grande grava com atraso) são refeitas a partir do diário de segurança */
      const pend = lerPendencia(r.ficha.id);
      const refeitas = pend ? recuperar(lido.arquivo, pend) : 0;
      if (pend && !refeitas) apagarPendencia(r.ficha.id);
      if (refeitas) recuperarRef.current({ ...lido, arquivo: carimbar(lido.arquivo, eu()) }, refeitas); else setAberto(lido);
      if (ehRegistro(r.ficha)) setTravado({ motivo: 'lancado' }); /* v0.6.183: registro lançado (ou cancelado, obsoleto) abre só para ler */
      setAba(r.ficha.tipo === 'postits' ? 'inserir' : 'inicio');
      setFaixaTemp(false);
      postar({ t: 'abri', arq: r.ficha.id });
    });
    return () => { vivo = false; clearTimeout(aviso); setAbrindo(''); };
  }, [idRota, banco, avisar, setAberto, postar, setTravado, faltou]); // eslint-disable-line react-hooks/exhaustive-deps

  const recuperarRef = useRef(() => {});
  /* gravação: só depois da tela já mostrar a mudança; uma de cada vez, sempre a mais nova */
  const rodarFila = useCallback(async () => {
    const f = fila.current;
    if (f.rodando) return;
    f.rodando = true;
    /* v0.6.12: enquanto o relógio da espera está armado, a gravação seguinte fica para ele (senão gravaria no meio da digitação) */
    while (f.pendente && !f.relogio) {
      const { arquivo, acao, forcar, seq } = f.pendente;
      f.pendente = null;
      try {
        const id = arquivo.ficha.id;
        /* v0.6.12 (D-16): mede quanto a gravação prende a tela (montar o texto do arquivo inteiro), para saber se dá para gravar a cada tecla */
        const t0 = performance.now();
        const gravando = banco.salvar(arquivo, acao, forcar ? undefined : (marcas.current.has(id) ? marcas.current.get(id) : undefined));
        f.custo = performance.now() - t0; f.custoDe = id; f.desde = 0;
        const t = await gravando;
        if (t.conflito) {
          f.pendente = null;
          if (!t.lixeira && abertoRef.current && abertoRef.current.arquivo.ficha.id === id) setTravado({ motivo: 'conflito' }); /* v0.6.87: o que foi para a lixeira não trava (a tela já está saindo) */ /* v0.6.86: a gravação que chegou depois de trocar de arquivo não trava o novo */
          setAberto((a) => (a && a.arquivo.ficha.id === id ? { ...a, sujo: true } : a));
          break;
        }
        marcas.current.set(id, t.marca);
        f.gravado.set(id, arquivo.ficha.alteradoEm); pendenciaGravada(f.seguro, id, seq, arquivo.ficha.alteradoEm);
        f.soltas = f.soltas.filter((x) => x.id !== id || x.seq > seq); if (f.falhas) { f.falhas = 0; setSemGravar(null); avisar('Gravado: nenhuma mudança se perdeu.', { ic: 'check' }); }
        setAberto((atual) => (atual && atual.arquivo === arquivo ? { ...atual, tamanho: t, sujo: false, salvoEm: new Date().toISOString() } : atual));
        postar({ t: 'salvou', arq: id, n: seq });
        trocarFicha(t.ficha);
      } catch (e) {
        /* v0.6.276: sem espaço (ou com o banco do navegador fora do ar), a mudança não se perde: fica no diário de segurança, a tela avisa enquanto durar e o app tenta de novo sozinho */
        const id = arquivo.ficha.id; f.falhas++; if (!f.pendente) f.pendente = { arquivo, acao, forcar, seq };
        anotarSoltas(f.seguro, id, f.gravado.get(id) || null, f.soltas);
        setSemGravar({ id, nome: arquivo.ficha.nome, cheio: semEspaco(e) }); clearTimeout(f.relogio); f.relogio = setTimeout(() => { f.relogio = null; rodarRef.current(); }, Math.min(60000, 4000 * f.falhas));
      }
    }
    f.rodando = false;
  }, [banco, trocarFicha, avisar, setAberto, postar, setTravado]);
  const rodarRef = useRef(null); rodarRef.current = rodarFila;

  const salvar = useCallback((novo, acao, forcar = false, ops = null) => {
    setAberto({ ...novo, sujo: true });
    const f = fila.current;
    f.pendente = { arquivo: novo.arquivo, acao, forcar, seq: ++f.seq };
    if (Array.isArray(ops) && ops.length < 20000 && novo.arquivo.ficha.tipo !== 'docx' && emJanelasDoMesmo()) postar({ t: 'mudou', arq: novo.arquivo.ficha.id, n: f.seq, ops: ops.map((o) => ({ c: o.c, d: o.d })) }); /* v0.6.288 */
    /* v0.6.12 (D-16): arquivo pequeno grava na hora, como sempre. Arquivo grande (gravar prende a tela) espera a pessoa parar
       de digitar; no máximo 20 s sem gravar. Sair da página, trocar de aba do navegador ou fechar o arquivo grava na hora. */
    clearTimeout(f.relogio); f.relogio = null;
    /* arquivo que ainda não foi gravado nesta sessão: o custo é estimado pelo tamanho dele (uns 40 MB de texto por segundo) */
    const idArq = novo.arquivo.ficha.id, jaNoDiario = ops === 'recuperado';
    if (!jaNoDiario) { f.soltas.push({ id: idArq, seq: f.seq, t: novo.arquivo.ficha.alteradoEm, ops }); if (f.soltas.length > 500) f.soltas.shift(); } /* as mudanças ainda não gravadas, para o caso de a gravação falhar */
    if (f.custoDe !== idArq) { f.custoDe = idArq; f.custo = novo.tamanho && novo.tamanho.bytesOriginal ? novo.tamanho.bytesOriginal / 40000 : 0; }
    if (!f.desde) f.desde = Date.now();
    let espera = forcar || Date.now() - f.desde > 20000 ? 0 : esperaDeGravar(f.custo);
    /* diário de segurança (nucleo/pendencias.js): a mudança que vai esperar fica anotada na hora; se não der para anotar, grava já */
    /* v0.6.26 (PL03): mudança feita enquanto a página sai ou fica escondida também vai para o diário (a gravação no banco pode não terminar) */
    if (!jaNoDiario && (espera || f.falhas || f.seguro.lotes.length || f.seguro.furo || f.saindo) && !anotarPendencia(f.seguro, idArq, f.gravado.get(idArq) || null, f.seq, novo.arquivo.ficha.alteradoEm, ops)) espera = 0;
    if (!espera) rodarFila(); else f.relogio = setTimeout(() => { f.relogio = null; rodarFila(); }, espera);
  }, [setAberto, rodarFila, postar]);

  recuperarRef.current = (novo, n) => {
    const pend = lerPendencia(novo.arquivo.ficha.id); if (pend) fila.current.seguro = { id: novo.arquivo.ficha.id, de: pend.de, lotes: pend.lotes.map((l) => ({ ...l, seq: 0 })), furo: 0 }; /* v0.6.276: se ainda não der para gravar, o diário continua inteiro */
    salvar(novo, 'alterou', false, 'recuperado');
    avisar(n === 1 ? 'Recuperei 1 mudança que ainda não tinha sido gravada neste aparelho.' : `Recuperei ${n} mudanças que ainda não tinham sido gravadas neste aparelho.`, { ic: 'check' });
  };

  /** Grava agora o que estiver esperando (sair da página, esconder a aba do navegador, fechar o arquivo). */
  const gravarJa = useCallback(() => { const f = fila.current; if (f.relogio) { clearTimeout(f.relogio); f.relogio = null; } if (f.pendente) rodarFila(); }, [rodarFila]); gravarJaRef.current = gravarJa;
  useEffect(() => {
    const oculto = () => { fila.current.saindo = document.visibilityState === 'hidden'; if (fila.current.saindo) gravarJa(); };
    const sai = () => { fila.current.saindo = true; gravarJa(); };
    addEventListener('pagehide', sai); document.addEventListener('visibilitychange', oculto);
    return () => { removeEventListener('pagehide', sai); document.removeEventListener('visibilitychange', oculto); };
  }, [gravarJa]);
  useEffect(() => gravarJa, [idRota, gravarJa]); useEffect(() => () => setAbrirExcel(false), [rota]); /* v0.6.289: ir para outra tela fecha a janela Abrir arquivo */

  const MSG_TRAVADO = 'Este arquivo está aberto em outra aba. Toque em "Editar aqui" para editar nesta.';
  const MSG_CONFLITO = 'Antes de continuar, escolha no aviso do topo: ver a versão gravada ou gravar a sua por cima.';
  const MSG_LANCADO = 'Este arquivo é um registro lançado: fica só para ler. Para mudar, use Nova revisão; para tirar, Cancelar com motivo.'; /* v0.6.183 */
  const msgTravado = () => (travadoRef.current && travadoRef.current.motivo === 'conflito' ? MSG_CONFLITO : travadoRef.current && travadoRef.current.motivo === 'lancado' ? MSG_LANCADO : MSG_TRAVADO);

  /** Aplica um diff no arquivo aberto (entra no desfazer e grava). */
  const aplicarDiff = useCallback((diff, acao = 'alterou') => {
    const atual = abertoRef.current;
    if (!atual) return false;
    if (travadoRef.current) { avisar(msgTravado(), { ic: 'aviso' }); return false; }
    const r = fazer(atual.h, atual.arquivo, diff);
    if (r.estado === atual.arquivo) return false;
    salvar({ ...atual, h: r.h, arquivo: carimbar(r.estado, eu()) }, acao, false, diff.ops);
    return true;
  }, [salvar]);

  /** Atalho do editor: mudanças { caminho: valor } + rótulo do desfazer. */
  const aplicar = useCallback((mudancas, rotulo, acao, opcoes = {}) => {
    const atual = abertoRef.current;
    if (!atual) return false;
    /* opcoes.juntar: só junta se a ação anterior foi uma criação ("Novo ...") */
    const anterior = atual.h.feitos[atual.h.feitos.length - 1];
    const juntar = !!anterior && (!!opcoes.juntarSempre || (!!opcoes.juntar && /^Novo/.test(anterior.rotulo || ''))); /* v0.6.226: juntarSempre = o resumo que se atualizou sozinho vai com a ação anterior */
    const r = criarDiff(atual.arquivo, mudancas, rotulo);
    const ok = aplicarDiff(r, acao);
    /* v0.6.4: travar e destravar a aba limpam o desfazer (como no Excel): o Ctrl+Z não pode soltar a trava nem desfazer o que ela protege */
    if (ok && opcoes.limparHistorico) {
      const depois = abertoRef.current;
      if (depois) setAberto({ ...depois, h: novoHistorico() });
    }
    if (ok && opcoes.semHistorico) { const depois = abertoRef.current; if (depois) setAberto({ ...depois, h: atual.h }); return ok; } /* v0.6.285 (Grok 187.O4): o que o app atualiza sozinho não entra no Desfazer */
    if (ok && juntar) {
      const depois = abertoRef.current;
      if (depois) setAberto({ ...depois, h: juntarUltimas(depois.h) });
    }
    return ok;
  }, [aplicarDiff, setAberto]);

  const desfazerOuRefazer = useCallback((re) => {
    const atual = abertoRef.current;
    if (!atual) return;
    if (travadoRef.current) { avisar(msgTravado(), { ic: 'aviso' }); return; }
    const r = re ? refazer(atual.h, atual.arquivo) : desfazer(atual.h, atual.arquivo);
    if (!r.diff) return;
    salvar({ ...atual, h: r.h, arquivo: carimbar(r.estado, eu()) }, re ? 'refez' : 'desfez', false, re ? r.diff.ops : [...r.diff.ops].reverse().map((o) => ({ c: o.c, d: o.a })));
    avisar((re ? 'Refeito: ' : 'Desfeito: ') + (r.diff.rotulo || 'última ação'), { ic: re ? 'refazer' : 'desfazer' });
  }, [salvar, avisar]);

  /** Linha do tempo (PL17): volta ou avança até o passo escolhido, numa gravação só. */
  const irParaPasso = useCallback((feitosAlvo) => {
    const atual = abertoRef.current;
    if (!atual) return;
    if (travadoRef.current) { avisar(msgTravado(), { ic: 'aviso' }); return; }
    let h = atual.h, estado = atual.arquivo, n = 0;
    while (h.feitos.length > feitosAlvo && h.feitos.length) { const r = desfazer(h, estado); h = r.h; estado = r.estado; n++; }
    while (h.feitos.length < feitosAlvo && h.desfeitos.length) { const r = refazer(h, estado); h = r.h; estado = r.estado; n--; }
    if (!n) return;
    salvar({ ...atual, h, arquivo: carimbar(estado, eu()) }, n > 0 ? 'desfez' : 'refez');
    avisar(n > 0 ? `Voltou ${n} ${n === 1 ? 'passo' : 'passos'}.` : `Avançou ${-n} ${n === -1 ? 'passo' : 'passos'}.`, { ic: n > 0 ? 'desfazer' : 'refazer' });
  }, [salvar, avisar]);

  const criarNovo = useCallback(async (tipo) => {
    try {
      const a = criarArquivo({ tipo, autor: eu() });
      await banco.criar(a);
      await recarregar();
      irPara('arq/' + a.ficha.id);
    } catch (e) {
      avisar(semEspaco(e) ? SEM_ESPACO : e.message, { ic: 'aviso', longo: semEspaco(e) });
    }
  }, [banco, recarregar, avisar]);

  /** Cria um arquivo já com conteúdo (ex.: a conta desenhada vira um quadro) e abre. */
  const criarCom = useCallback(async (tipo, nome, conteudo, aviso, original, acao) => { /* v0.6.93: acao = botão no aviso ("Ver o que veio") */
    if (semPermissaoRef.current && semPermissaoRef.current('arquivo.criar')) { avisar(SEM_PERMISSAO, { ic: 'cadeado' }); return null; } /* v0.6.73: o Visitante não cria nem importando */
    try {
      const a = criarArquivo({ tipo, nome, autor: eu() });
      a.conteudo = conteudo;
      await banco.criar(a);
      /* v0.6.0: guarda o arquivo do Excel como veio, para "Baixar original" */
      if (original) await guardarOriginal(a.ficha.id, { nome: original.name, tipo: original.type, blob: original });
      await recarregar();
      irPara('arq/' + a.ficha.id);
      avisar(aviso ? aviso.replace('{nome}', a.ficha.nome) : `"${a.ficha.nome}" foi criado. A planilha continua igual.`, acao ? { ic: 'check', acao } : { ic: 'check', longo: !!aviso && aviso.length > 60 }); /* v0.6.121 (S3): aviso curto some no tempo normal */
      return true;
    } catch (e) {
      avisar(semEspaco(e) ? SEM_ESPACO : e.message, { ic: 'aviso', longo: semEspaco(e) });
      return false;
    }
  }, [banco, recarregar, avisar]);

  /* v0.6.225: a mesma criação para o botão e para o arquivo solto */
  const executarRef = useRef(null);
  const criarExcel = useCallback((conteudo, nome, original) => criarCom('planilha', nome, conteudo, /\.ods$/i.test((conteudo && conteudo.importado && conteudo.importado.arquivo) || '') ? '"{nome}" veio do arquivo .ods.' : '"{nome}" veio do Excel.', original, { rotulo: 'Ver o que veio', fazer: () => executarRef.current('arquivo.relatorioExcel') }), [criarCom]);
  const fecharExcel = useCallback(() => setAbrirExcel(false), []);

  const restaurar = useCallback(async (f) => {
    await banco.restaurar(f.id);
    await recarregar();
    avisar(`"${f.nome}" voltou da lixeira.`, { ic: 'restaurar' });
  }, [banco, recarregar, avisar]);

  const mandarLixeira = useCallback(async (f) => {
    if (ehRegistro(f)) { avisar('Registro lançado não vai para a lixeira. Use Cancelar com motivo.', { ic: 'aviso' }); return; } /* v0.6.183 (R08) */
    { const bl = bloqueioLixeira(f, !!ponteDoCwork(), !ponteDoCwork() || podeSalvarNoCwork()); if (bl) { avisar(bl, { ic: 'aviso', longo: true }); return; } } await banco.mandarParaLixeira(f.id); /* v0.6.87: documento da rede, fora do Cwork, não vai para a lixeira */
    await recarregar();
    if (abertoRef.current && abertoRef.current.arquivo.ficha.id === f.id) irPara('');
    avisar(`"${f.nome}" foi para a lixeira.`, { ic: 'lixeira', acao: { rotulo: 'Desfazer', fazer: () => restaurar(f) } });
  }, [banco, recarregar, avisar, restaurar]);

  const renomearArquivo = useCallback(async (f, nome) => {
    const atual = abertoRef.current;
    if (atual && atual.arquivo.ficha.id === f.id) {
      aplicarDiff(criarDiff(atual.arquivo, { 'ficha.nome': nome, ...(atual.arquivo.ficha.conflitoDe ? { 'ficha.conflitoDe': undefined } : {}) }, 'Renomear'), 'renomeou'); /* v0.6.87: renomear a cópia em conflito a torna um documento comum (o Cwork volta a mostrar) */
      return;
    }
    await banco.mudarFicha(f.id, { nome, ...(f.conflitoDe ? { conflitoDe: undefined } : {}), alteradoEm: new Date().toISOString(), alteradoPor: nomeGravado(eu()), alteradoPorId: eu().id }, 'renomeou');
    recarregar();
  }, [banco, aplicarDiff, recarregar]);

  /* v0.6.16 (Ponte 1): sub-aba e código do documento interno (com o arquivo aberto, entra no desfazer como o Renomear) */
  const mudarFichaArquivo = useCallback(async (f, mud) => {
    const atual = abertoRef.current;
    if (atual && atual.arquivo.ficha.id === f.id) { aplicarDiff(criarDiff(atual.arquivo, { 'ficha.pastaNome': mud.pastaNome || undefined, 'ficha.codigo': mud.codigo || undefined }, 'Documento interno'), 'documento interno'); return; }
    await banco.mudarFicha(f.id, { pastaNome: mud.pastaNome || undefined, codigo: mud.codigo || undefined, alteradoEm: new Date().toISOString(), alteradoPor: nomeGravado(eu()), alteradoPorId: eu().id }, 'documento interno');
    recarregar();
  }, [banco, aplicarDiff, recarregar]);
  const autorPonte = useMemo(() => quemSou({ perfil: perfilEf }), [login && login.uid, login && login.nome]); // eslint-disable-line react-hooks/exhaustive-deps
  const ponte = usarPonte({ banco, fichas, recarregar, avisar, aberto, autor: autorPonte, mudarFichaArquivo, idDocumento: docMd && docMd.id, perguntar: setPergunta }); /* v0.6.86: tirar da rede pergunta antes */ /* v0.6.73: o arquivo que vem de um pedido do Cwork leva a conta */
  const ponteRef = useRef(ponte); ponteRef.current = ponte;
  const lanc = usarLancamentos({ banco, fichas, nuvem, recarregar, avisar, abertoRef, salvar, setTravado, eu, login, recarregarAberto }); const lancRef = useRef(lanc); lancRef.current = lanc; /* v0.6.183 (0.8.5b): Lançar na pasta, Cancelar com motivo, Nova revisão */
  const pidRota = rota.startsWith('abrir/') ? rota.slice(6) : null;
  useEffect(() => { if (pidRota) ponteRef.current.abrirDaCaixa(pidRota); }, [pidRota]);
  useEffect(() => { if (rota === 'internos') ponteRef.current.atualizarEstado(); }, [rota]);
  const pidPedido = rota.startsWith('pedido/') ? rota.slice(7) : null; /* v0.6.17 (Ponte 2): pedido de impressão do Cwork (ou "local": do resumo do envio) */
  useEffect(() => { if (pidPedido && pidPedido !== 'local') marcarPedido(pidPedido); }, [pidPedido]); /* v0.6.185: pedido aberto na tela conta como avisado (o aviso não volta) */
  useEffect(() => { if (pidPedido === 'local' && !ponteRef.current.pedidoLocal) irPara(''); }, [pidPedido]);

  const perguntarNome = useCallback((f) => setPergunta({
    titulo: 'Renomear', campo: 'Nome do arquivo', valor: f.nome, confirmar: 'Salvar nome', validar: validarNome,
    /* v0.6.20 (fluidez, item e): confirma com um aviso de sucesso, que traz o visto que se desenha */
    aoConfirmar: (nome) => { if (nome !== f.nome) Promise.resolve(renomearArquivo(f, nome)).then(() => avisar(`Nome salvo: "${nome}".`, { ic: 'check' })); },
  }), [renomearArquivo, avisar]);

  const excluirDeVez = useCallback((f) => setPergunta({
    titulo: `Apagar ${f.nome} para sempre?`, texto: 'Não dá para desfazer. O arquivo some deste aparelho e fica só anotado no histórico.',
    confirmar: 'Apagar para sempre', perigo: true,
    aoConfirmar: async () => { await banco.excluirDeVez(f.id); apagarOriginal(f.id); await recarregar(); avisar(`"${f.nome}" foi apagado para sempre.`, { ic: 'x' }); },
  }), [banco, recarregar, avisar]);

  const mod = aberto ? aberto.arquivo.ficha.tipo : Object.hasOwn(TIPOS, rota) ? rota : null;
  /* v0.6.22 (D3): em tela média, com a planilha aberta, o menu lateral se esconde sozinho (a escolha guardada não muda) */
  /* v0.6.63 (relatório de 25/11): vale para os três editores (o Documento em branco ficava com o menu aberto, diferente da Planilha e do Quadro) */
  const planilhaAberta = !!aberto; /* só com o arquivo aberto (a lista de arquivos não conta) */
  useEffect(() => { if (!planilhaAberta) setMenuNaPlanilha(false); }, [planilhaAberta]);
  const menuAuto = !globalThis.EFC_MENU_FIXO && media && !cel && planilhaAberta && prefs.menu !== 'oculto' && !menuNaPlanilha;
  const menuEf = menuAuto ? 'oculto' : prefs.menu;

  const semPermissaoRef = useRef(null);
  const semPermissao = useCallback((acao, ficha) => {
    const f = ficha || (abertoRef.current && abertoRef.current.arquivo.ficha);
    const doAberto = !ficha || (abertoRef.current && abertoRef.current.arquivo.ficha.id === ficha.id);
    if (travado && doAberto && acao !== 'ver' && acao !== 'exportar' && !(travado.motivo === 'lancado' && (acao === 'lancamento.cancelar' || acao === 'arquivo.criar'))) return travado.motivo === 'conflito' ? MSG_CONFLITO : travado.motivo === 'lancado' ? MSG_LANCADO : MSG_TRAVADO; /* v0.6.183: no registro, só ver, exportar, cancelar e Nova revisão */
    const q = eu(); return pode(perfilEf, acao, { usuario: q.id, criadoPor: f && !ehDono(f, q) ? 'outra conta' : q.id }) ? '' : SEM_PERMISSAO; /* v0.6.73: dono pelo código; "neste aparelho" é de quem usa o aparelho */
  }, [perfilEf, travado]);
  semPermissaoRef.current = semPermissao;
  /* v0.6.73 (P2): saiu da conta, a trava apareceu ou entrou outra conta: fecha o arquivo aberto (e o desfazer da conta anterior vai junto) */
  useEffect(() => {
    const uid = login ? login.uid : null, trocou = contaRef.current !== uid; contaRef.current = uid;
    if ((acesso === 'sair' || acesso === 'trava' || trocou) && abertoRef.current) irPara('');
  }, [acesso, login && login.uid]); // eslint-disable-line react-hooks/exhaustive-deps

  const bloqueado = useCallback((id, ficha) => {
    const cmd = PorId[id];
    if (!cmd) return semPermissao(id, ficha);
    const semPermissao2 = (acao) => { const r = semPermissao(acao, ficha); return r === MSG_TRAVADO && emJanelasDoMesmo() ? '' : r; }; /* v0.6.288: nas janelas do mesmo arquivo o botão fica aceso e passa a edição para cá (executar) */
    if (id === 'editar.historico') return aberto && (podeDesfazer(aberto.h) || podeRefazer(aberto.h)) ? '' : 'Nada no histórico ainda';
    if ((mod === 'planilha' || mod === 'docx') && cmd.acao === 'quadro.editar') return semPermissao2('planilha.editar');
    if (id === 'editar.desfazer') return aberto && podeDesfazer(aberto.h) ? '' : 'Nada para desfazer';
    if (id === 'editar.refazer') return aberto && podeRefazer(aberto.h) ? '' : 'Nada para refazer';
    if (id === 'arquivo.novo' && !mod) return '';
    if (id === 'arquivo.novaRevisao' || id === 'arquivo.cancelar') { const fa = ficha || (aberto && aberto.arquivo.ficha); if (!fa || !fa.lanc || fa.lanc.cancelado || fa.lanc.obsoleto) return 'Só para um registro lançado (vigente)'; } /* v0.6.183 */
    if (cmd.soImagem && !(statusEd && statusEd.documento && statusEd.documento.imagem)) return statusEd && statusEd.documento && statusEd.documento.protegido ? 'O documento está protegido (Restringir Edição): as imagens não mudam' : 'Escolha uma imagem primeiro'; /* v0.6.178 (Grok 171.11) */ /* v0.6.133: Organizar da aba Layout */
    if (cmd.soForma && !(statusEd && statusEd.documento && statusEd.documento.forma)) return 'Escolha uma forma primeiro'; /* v0.6.134 */
    return cmd.acao && cmd.acao !== 'exportar' ? semPermissao2(cmd.acao) : '';
  }, [aberto, semPermissao, mod, statusEd]);
  /* v0.6.26: o "Desfazer" de um aviso guarda o executar daquela hora; ele pergunta ao bloqueado de agora (senão a 1ª exclusão dizia "Nada para desfazer") */
  const bloqueadoRef = useRef(bloqueado); bloqueadoRef.current = bloqueado;

  const ligado = useCallback((id) => {
    const geral = {
      'exibir.faixaTudo': prefs.faixa === 'tudo', 'exibir.faixaAbas': prefs.faixa === 'abas', 'exibir.faixaOculta': prefs.faixa === 'oculta',
      'exibir.topoCompleto': prefs.topo !== 'compacto', 'exibir.topoCompacto': prefs.topo === 'compacto',
      'exibir.menuCompleto': prefs.menu === 'completo', 'exibir.menuIcones': prefs.menu === 'icones', 'exibir.menuOculto': prefs.menu === 'oculto',
      'exibir.layoutA': prefs.layout === 'A', 'exibir.layoutB': prefs.layout === 'B', 'exibir.painel': prefs.painel, 'exibir.relevo': prefs.relevo, 'exibir.mesa': !!prefs.mesa, 'exibir.areaEscura': !!prefs.areaEscura,
    };
    if (id in geral) return geral[id];
    const ed = editorRef.current;
    /* v0.6.6 (Grok): botão que liga/desliga diz true/false; o que não é de ligar devolve undefined (sem aria-pressed) */
    const v = ed && ed.ligado ? ed.ligado(id) : undefined;
    return v === undefined ? undefined : !!v;
  }, [prefs, statusEd]); // statusEd: o editor muda o que está ligado

  /* v0.6.21 (faixa igual ao Excel): o valor que uma caixa da faixa mostra (fonte, tamanho, formato da célula ativa) */
  const valorDe = useCallback((id) => { const ed = editorRef.current; return ed && ed.ligado ? ed.ligado(id) : undefined; }, [statusEd]); // eslint-disable-line react-hooks/exhaustive-deps

  const executar = useCallback((idCheio) => {
    /* "comando|valor": a escolha feita numa caixa da faixa; as regras (permissão, versão) são as do comando */
    const id = idCheio.includes('|') ? idCheio.slice(0, idCheio.indexOf('|')) : idCheio;
    const cmd = PorId[id];
    if (!cmd) return;
    const chega = chegaNa(cmd, mod);
    if (chega) {
      avisar(`"${cmd.nome}"${mod && DO_MODULO[mod] ? ' ' + DO_MODULO[mod] : ''} ${textoChega(chega)}.`, { ic: 'info' });
      return;
    }
    const bloq = bloqueadoRef.current(id);
    if (bloq) { avisar(bloq, { ic: 'aviso' }); return; }
    if (travadoRef.current && travadoRef.current.motivo === 'outraAba' && cmd.acao && !['ver', 'exportar', 'arquivo.criar'].includes(cmd.acao) && emJanelasDoMesmo()) { tomar().then(() => { if (!travadoRef.current) executarRef.current(idCheio); }); return; } /* v0.6.288 */
    if (faixaTemp && !id.startsWith('exibir.faixa')) setFaixaTemp(false);
    const atual = abertoRef.current;
    if (mod !== 'docx' && comandoDeJanela(idCheio, avisar)) return; /* v0.6.288 */
    switch (id) {
      case 'app.inicio': irPara(''); return;
      case 'app.buscar': setPaleta(true); return;
      case 'app.opcoes': setOpcoes(true); return;
      case 'exibir.tema': setOpcoes('tema'); return; case 'app.copia': setOpcoes('copia'); return; case 'app.atalhos': setOpcoes('atalhos'); return; case 'app.procurar': setOpcoes({ procurar: idCheio.slice(id.length + 1) }); return; /* v0.6.282 */ /* v0.6.278 */
      case 'arquivo.novo': if (mod === 'docx' && atual && editorRef.current && editorRef.current.trata && editorRef.current.trata('arquivo.novoPagina')) return; criarNovo(mod || 'planilha'); return; /* v0.6.214: no Documento, a página Novo do Word */
      case 'arquivo.novaPlanilha': case 'arquivo.novoDocumento': case 'arquivo.novoQuadro': criarNovo(NOVO_POR_CMD[id]); return;
      case 'arquivo.abrir': setAbrirExcel(true); return;
      /* v0.6.23: Ctrl+B do Excel em português; o Vértice já salva sozinho, aqui grava na hora e confirma */
      case 'arquivo.salvar': if (atual) { if (atual.sujo) salvar(atual, 'salvou', true, 'recuperado'); /* nada mudou: não mexe no diário */ avisar(`Salvo: ${atual.arquivo.ficha.nome}. O Vértice também salva sozinho a cada mudança.`, { ic: 'check' }); } return;
      case 'arquivo.renomear': if (atual) perguntarNome(atual.arquivo.ficha); return;
      case 'arquivo.lixeira': if (atual) mandarLixeira(atual.arquivo.ficha); return;
      case 'arquivo.interno': if (atual) ponteRef.current.setJanela({ ficha: atual.arquivo.ficha }); return;
      case 'arquivo.lancar': lancRef.current.lancar(); return; case 'arquivo.cancelar': lancRef.current.cancelar(); return; case 'arquivo.novaRevisao': lancRef.current.novaRevisao(); return; /* v0.6.183 */
      case 'arquivo.camposCwork': if (atual && atual.arquivo.ficha.tipo === 'planilha') setCamposAbertos((v) => !v); else if (editorRef.current && editorRef.current.trata) editorRef.current.trata(id); return; /* v0.6.149: no Word, o painel do Documento */
      case 'editar.desfazer': desfazerOuRefazer(false); return;
      case 'editar.refazer': desfazerOuRefazer(true); return;
      case 'editar.historico': case 'arquivo.versoes': setLinhaTempo(true); return;
      case 'arquivo.fechar': { const ed = editorRef.current; if (ed && ed.trata) ed.trata('arquivo.salvar'); if (atual) irPara(atual.arquivo.ficha.tipo); return; } /* v0.6.110: grava o que falta e volta para a lista */
      case 'exibir.faixaTudo': setPref('faixa', 'tudo'); setFaixaTemp(false); return;
      case 'exibir.faixaAbas': setPref('faixa', 'abas'); setFaixaTemp(false); return;
      case 'exibir.faixaOculta':
        setPref('faixa', 'oculta'); setFaixaTemp(false);
        avisar('Faixa escondida. Para trazer de volta: botão de faixa no topo, Opções ou Ctrl+F1.', { ic: 'info' });
        return;
      case 'exibir.topoCompleto': setPref('topo', 'completo'); return;
      case 'exibir.topoCompacto': setPref('topo', 'compacto'); return;
      case 'exibir.menuCompleto': setPref('menu', 'completo'); setMenuNaPlanilha(true); return;
      case 'exibir.menuIcones': setPref('menu', 'icones'); setMenuNaPlanilha(true); return;
      case 'exibir.menuOculto': setPref('menu', 'oculto'); return;
      case 'exibir.painel': setPref('painel', !prefs.painel); return;
      case 'exibir.layoutA': setPref('layout', 'A'); return;
      case 'exibir.layoutB': setPref('layout', 'B'); return;
      case 'exibir.areaEscura': setPref('areaEscura', !prefs.areaEscura); avisar(prefs.areaEscura ? 'Área de trabalho clara no tema escuro (como no Excel).' : 'Área de trabalho escura no tema escuro.', { ic: 'tema' }); return; case 'exibir.mesa': setPref('mesa', !prefs.mesa); avisar(prefs.mesa ? 'Papel sobre a mesa desligado.' : 'Papel sobre a mesa ligado: sombra nas barras e contorno nas laterais.', { ic: 'relevo' }); return;
      case 'exibir.relevo': setPref('relevo', !prefs.relevo); avisar(prefs.relevo ? 'Relevo desligado.' : 'Relevo ligado.', { ic: 'relevo' }); return;
      case 'exibir.telaCheia': {
        const el = document.documentElement;
        if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
        else if (el.requestFullscreen) el.requestFullscreen().catch(() => setPref('faixa', 'oculta'));
        else setPref('faixa', 'oculta');
        return;
      }
      default: {
        /* v0.6.16: imprimir com o resumo do envio na tela tira o resumo da caixa (o painel fica até fechar) */
        if ((id === 'arquivo.imprimir' || id === 'arquivo.exportarPDF') && ponteRef.current.resumo) ponteRef.current.resumoUsado();
        const ed = editorRef.current;
        if (ed && ed.trata && ed.trata(idCheio)) return;
        avisar(`"${cmd.nome}" ainda não faz nada aqui.`, { ic: 'info' });
      }
    }
  }, [mod, bloqueado, avisar, faixaTemp, criarNovo, perguntarNome, mandarLixeira, desfazerOuRefazer, setPref, prefs]);

  executarRef.current = executar;

  /* atalhos do teclado que valem em qualquer tela */
  useEffect(() => {
    const tecla = (ev) => {
      if (paleta || opcoes || pergunta || linhaTempo || abrirExcel || document.querySelector('[data-solta-janela]')) return;
      if (acessoRef.current === 'sair' || acessoRef.current === 'trava') return; /* v0.6.73: com a tela de acesso na frente, nenhum atalho mexe no arquivo */
      const k = ev.key.toLowerCase();
      const ctrl = ev.ctrlKey || ev.metaKey;
      const digitando = /^(input|textarea|select)$/i.test(ev.target.tagName) || ev.target.isContentEditable;
      /* v0.6.23: na planilha, Ctrl+K é Inserir link (como no Excel); a busca continua em Alt+Q */
      if ((ctrl && k === 'k' && !(abertoRef.current && abertoRef.current.arquivo.ficha.tipo === 'planilha')) || (ev.altKey && k === 'q')) { ev.preventDefault(); setPaleta(true); return; }
      if (ctrl && !ev.shiftKey && !ev.altKey && k === 'p' && abertoRef.current) { ev.preventDefault(); executar('arquivo.imprimir'); return; }
      if (ctrl && ev.key === 'F1') { ev.preventDefault(); executar(prefs.faixa === 'tudo' ? 'exibir.faixaAbas' : 'exibir.faixaTudo'); return; }
      if (ev.key === 'Escape') { setFaixaTemp(false); setGaveta(false); return; }
      if (digitando || !abertoRef.current) return;
      if (ev.defaultPrevented) return; // v0.6.8 (Grok): quem já tratou (o Painel) não desfaz de novo
      if (ctrl && k === 'z' && !ev.shiftKey) { ev.preventDefault(); desfazerOuRefazer(false); }
      if (ctrl && (k === 'y' || (k === 'z' && ev.shiftKey))) { ev.preventDefault(); desfazerOuRefazer(true); }
    };
    addEventListener('keydown', tecla);
    return () => removeEventListener('keydown', tecla);
  }, [paleta, opcoes, pergunta, linhaTempo, abrirExcel, executar, desfazerOuRefazer, prefs.faixa]);

  /* faixa mostrada "por um momento": some ao tocar fora do topo */
  useEffect(() => {
    if (!faixaTemp) return undefined;
    const fora = (ev) => { if (!ev.target.closest('.topbar')) setFaixaTemp(false); };
    addEventListener('mousedown', fora);
    return () => removeEventListener('mousedown', fora);
  }, [faixaTemp]);

  useEffect(() => {
    if (!opcoes || !navigator.storage || !navigator.storage.estimate) return;
    navigator.storage.estimate().then((e) => setEspaco(tamanhoLegivel(e.usage || 0))).catch(() => {});
  }, [opcoes]);

  const cx = {
    mod, executar, bloqueado, ligado, valorDe, demo, setPref, banco, recarregar, eu, salvouFora: (id) => postar({ t: 'salvou', arq: id }), /* v0.6.270 */ /* v0.6.82: Documentos externos importa e troca o PDF */
    abrir: (id) => irPara('arq/' + id),
    perguntarNome, lixeira: mandarLixeira, restaurar, excluirDeVez, criarCom,
    renomear: (nome) => { const a = abertoRef.current; if (a && nome !== a.arquivo.ficha.nome) renomearArquivo(a.arquivo.ficha, nome); },
    dataHora, tamanho: tamanhoLegivel,
    instalar: estadoPwa.instalar ? pedirInstalacao : null,
    nuvem, gravarTudo: async () => { gravarJa(); const f = fila.current, ate = Date.now() + 4000; while ((f.pendente || f.rodando) && Date.now() < ate) await new Promise((ok) => setTimeout(ok, 60)); }, /* v0.6.278: a cópia leva o que acabou de ser escrito */
    /* para o editor */
    aplicar, avisar, chamarFaixa, perguntar: setPergunta, temJanela: !!(paleta || opcoes || pergunta || gaveta || linhaTempo),
    pode: (acao) => !semPermissao(acao), travado, editarAqui, tomar, /* v0.6.174 */ buscarNoEditor: (q) => { const ed = editorRef.current; return ed && ed.buscar ? ed.buscar(q) : []; },
    /* v0.6.282: abrir um arquivo já no lugar do achado; o editor que chega recebe o pedido guardado */
    irAoLugar: (id, ir, q) => { const a = abertoRef.current, ed = editorRef.current; if (a && a.arquivo.ficha.id === id && ed && ed.irA) { ed.irA({ ...ir, q }); return; } lugarRef.current = { id, ir: { ...ir, q } }; irPara('arq/' + id); },
    registrarEditor: (ed) => { editorRef.current = ed; const l = lugarRef.current, a = abertoRef.current; if (ed && ed.irA && l && a && a.arquivo.ficha.id === l.id) { lugarRef.current = null; setTimeout(() => { if (editorRef.current === ed) ed.irA(l.ir); }, 350); } }, setStatus: setStatusEd, setContexto, contexto: contextoEd,
    alvoPainel, alvoRodape, abrirPainel: () => setPref('painel', true), painelAberto: prefs.painel, cel, numerais: prefs.numerais, /* v0.6.169 */
    compartilharCwork: (gerar) => { const a = abertoRef.current; if (a) ponte.compartilhar(a.arquivo.ficha, gerar); },
    /* v0.6.20 (R9): o envio ao Cwork guardado no aparelho, para o histórico da gaveta e do painel */
    envioDe: (id) => (ponte.estado || {})[id] || null,
    perfilNome: (PERFIS[perfilEf] || {}).nome || '', /* v0.6.68 (R44): o "quem" do Kanban antes do login */
    login, /* v0.6.73 (P2): quem entrou no Cwork (ou null) */
    lanc, /* v0.6.183 */
  };

  const contagem = useMemo(() => {
    const a = ativos(fichas);
    const c = { lixeira: fichas.length - a.length };
    for (const t of Object.keys(TIPOS)) c[t] = a.filter((f) => f.tipo === t && !f.pastaNome && !f.lanc).length; /* v0.6.86: só o das abas de edição */
    c.internos = a.filter((f) => f.pastaNome && f.tipo !== 'pdf').length; c.externos = a.filter((f) => f.tipo === 'pdf').length;
    return c;
  }, [fichas]);

  const conteudo = conteudoDaRota({ abrindo: abrindo && abrindo === idRota, aberto, avisar, banco, cx, demo, fichas, idRota, lendo, nuvem, pidPedido, pidRota, ponte, rota }); /* v0.6.103: em ui/conteudoApp.jsx */

  const salvo = aberto ? { sujo: aberto.sujo, falhou: !!(aberto.sujo && semGravar && semGravar.id === aberto.arquivo.ficha.id), texto: aberto.sujo && semGravar && semGravar.id === aberto.arquivo.ficha.id ? 'Não salvo' : aberto.sujo ? 'Salvando…' : 'Salvo ' + hora(aberto.salvoEm) } : null;
  const ultimo = aberto && podeDesfazer(aberto.h) ? rotuloDesfazer(aberto.h) : '';
  const ficha = aberto ? aberto.arquivo.ficha : null;
  const st = statusEd || {};

  if (acesso === 'trava' || acesso === 'sair') return <TelaAcesso tipo={acesso} />; /* v0.6.73 (P2): só dentro do Cwork, e com alguém logado */
  if (docMd || pidRota || (login && login.soDocumento) || (pidPedido && (pidPedido !== 'local' || (ponte.pedidoLocal && ponte.pedidoLocal.semMenus)))) { /* v0.6.76: modo documento (e o pedido do Cwork) */
    return <TelaSemMenus doc={docMd} pidRota={pidRota} login={login} pergunta={pergunta} fecharPergunta={() => setPergunta(null)} avisos={avisos} tirarAviso={tirarAviso} pedido={pidPedido ? conteudo : null}
      banco={banco} fichas={fichas} lendo={lendo} avisar={avisar} perguntar={setPergunta} canal={canal} resumo={ponte.resumo} fecharResumo={ponte.fecharResumo} preencherDoResumo={ponte.preencherDoResumo} />; }
  return telaDoApp({ semGravar, gravarJa, aba, aberto, abertoRef, abrirExcel, aplicarDiff, avisar, avisos, bloqueado, camposAbertos, cel, contagem, conteudo, criarExcel, cx, demo, editarAqui, espaco, estadoPwa, executar, faixaTemp, fecharExcel, ficha, fichas, gaveta, irParaPasso, linhaTempo, menuAuto, menuEf, mod, nuvem, opcoes, paleta, pergunta, piscando, ponte, postar, prefs, recarregarAberto, rota, salvar, salvo, setAba, setAbrirExcel, setAlvoPainel, setAlvoRodape, setCamposAbertos, setFaixaTemp, setGaveta, setLinhaTempo, setMenuNaPlanilha, setOpcoes, setPaleta, setPergunta, setPref, setTravado, st, tirarAviso, travado, ultimo }); /* v0.6.103: a tela em ui/telaApp.jsx */
}
