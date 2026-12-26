/* Vértice Docs · v0.6.75 (P4): a nuvem do Cwork na tela.
   Dentro do Cwork, com quem entrou e com a porta da nuvem: traz o que mudou (ao abrir, de tempos em tempos e quando a internet
   volta) e, para quem salva (Administrador e Líder ★), sobe o que está nas 5 pastas de Documentos internos (nucleo/sincroniza.js).
   Devolve { ligada, pode } para a coluna "Nuvem" de Documentos internos. */
import { useEffect, useState } from 'react';
import { ponteDoCwork } from '../nucleo/loginCwork.js';
import { remotoDoCwork, filaNoAparelho, criarSincronia } from '../nucleo/sincroniza.js';
import { comRegistros, maiorUsado, reservarNumero, preverNumero } from '../nucleo/registrosNuvem.js'; /* v0.6.266 */
import { ehDeRede, motivoDaNuvem } from '../nucleo/nuvem.js';
import { numerarPendentes, aguardando } from '../pastas/numerar.js'; /* v0.6.267 */
import { acertarAjuste } from '../nucleo/ajustesNuvem.js'; /* v0.6.268 */
import { juntarPastas, emOrdem, reabrirComLancamento } from '../pastas/juntarPastas.js'; import { registroInicial } from '../pastas/pastas.js'; import { registroAtual, mudarRegistro, ouvirRegistro } from '../pastas/usarPastas.js';
import { usarConta, vistosAtuais, gravarVistos, ouvirVistos } from '../pastas/vistos.js'; import { juntarVistos, vistosEmOrdem } from '../pastas/validade.js'; /* v0.6.269 */

const PRESSA = 15000; /* quem lança não espera mais que isto: passou, o registro fica aguardando o número */
const comPressa = (p) => { let r; return Promise.race([p, new Promise((_, falha) => { r = setTimeout(() => falha(new Error('a nuvem não respondeu')), PRESSA); })]).finally(() => clearTimeout(r)); };
/* duas abas do Vértice abertas: só uma numera por vez */
const umPorVez = (nome, fazer) => (typeof navigator !== 'undefined' && navigator.locks ? navigator.locks.request('efcdocs-' + nome, fazer) : fazer());

export function usarNuvem({ banco, login, demo, recarregar, abertoRef, recarregarAberto, avisarRef }) {
  const [nuvem, setNuvem] = useState({ ligada: false, pode: false });
  const [, setVez] = useState(0); /* v0.6.77: redesenha quando muda um erro */
  const chave = login ? login.uid + '|' + login.perfil : '';
  useEffect(() => {
    const ponte = ponteDoCwork(), porta = remotoDoCwork(ponte);
    if (!login || !porta || demo) { setNuvem({ ligada: false, pode: false }); return undefined; }
    let u = null; try { u = ponte.usuario(); } catch { u = null; }
    const pode = !!(u && u.salvar), remoto = comRegistros(porta, { podeSalvar: pode });
    let s0 = null, espera = false, atualizar = () => {};
    const minimo = async (sigla, ano) => { if (!remoto.ultimaLista().length) await remoto.listar(); return maiorUsado(await banco.fichas(), remoto.ultimaLista(), sigla, ano); }; /* a lista tem no máximo 2 minutos; quem garante o número único é a sequência */
    const reservar = (sigla, ano) => umPorVez('numero', async () => reservarNumero({ remoto: porta, sigla, ano, minimo: await minimo(sigla, ano), quem: login.nome }));
    const semRede = () => typeof navigator !== 'undefined' && navigator.onLine === false;
    setNuvem({ ligada: true, pode, atualizar: () => atualizar(), erro: (id) => (s0 ? s0.erro(id) : null), erroReceber: () => (s0 ? s0.erroReceber() : null),
      tentar: (id) => { if (s0) { s0.tentar(id).catch(() => {}); setVez((n) => n + 1); } },
      /* v0.6.266: o número do lançamento sai da nuvem. { numero } | { rede: true } (sem internet: aguarda) | { erro } */
      reservar: async (sigla, ano) => { if (semRede()) { espera = true; return { rede: true }; } try { return { numero: (await comPressa(reservar(sigla, ano))).numero }; } catch (e) { const m = String((e && e.message) || e); if (ehDeRede(m)) { espera = true; return { rede: true }; } return { erro: 'A nuvem não deu o número: ' + motivoDaNuvem(m) + '.' }; } },
      prever: async (sigla, ano) => { if (semRede()) return null; try { return await comPressa((async () => preverNumero({ remoto: porta, sigla, ano, minimo: await minimo(sigla, ano) }))()); } catch { return null; } } });
    let guarda = null; try { guarda = window.localStorage; } catch { guarda = null; }
    /* v0.6.268: a lista de pastas próprias, igual em todos os aparelhos (só quem salva a vê) */
    const acertarPastas = async () => {
      if (!pode) return; const r0 = registroAtual(), r1 = reabrirComLancamento(r0, await banco.fichas()); if (r1 !== r0) mudarRegistro(r1);
      await acertarAjuste({ remoto: porta, lista: remoto.ultimaLista(), id: 'cfg-pastas', nome: 'Pastas do Vértice', local: { ler: registroAtual, gravar: mudarRegistro }, junta: juntarPastas, ordem: emOrdem, comeco: registroInicial(), podeSalvar: pode, guarda });
    };
    /* v0.6.269: os avisos de validade já vistos, por conta (o Cwork só deixa gravar quem salva) */
    usarConta(login.uid); const idVistos = 'cfg-vistos-' + String(login.uid).replace(/[^A-Za-z0-9-]/g, '-').slice(0, 60);
    const acertarVistos = async () => { if (pode) await acertarAjuste({ remoto: porta, lista: remoto.ultimaLista(), id: idVistos, nome: 'Avisos de validade vistos', local: { ler: vistosAtuais, gravar: gravarVistos }, junta: juntarVistos, ordem: vistosEmOrdem, comeco: {}, podeSalvar: pode, guarda }); };
    const acertarTudo = () => umPorVez('ajustes', async () => { await acertarPastas(); await acertarVistos(); });
    let relPasta = null; const mudou = () => { clearTimeout(relPasta); relPasta = setTimeout(() => { acertarTudo().catch(() => { /* sem internet: vai na próxima */ }); }, 1500); }, pararPastas = ouvirRegistro(mudou), pararVistos = ouvirVistos(mudou);
    const s = criarSincronia({ banco, remoto, fila: filaNoAparelho(guarda, login.uid), podeSalvar: pode, quem: login.nome || 'outra pessoa',
      antesDeEnviar: async () => { /* v0.6.267: os que esperavam o número */
        espera = (await banco.fichas()).some(aguardando); if (!espera || semRede()) return;
        const { feitos, parou } = await umPorVez('numerar', () => numerarPendentes({ banco, reservar })); espera = !!parou; if (!feitos.length) return;
        recarregar(); const a = abertoRef.current; if (a && feitos.some((x) => x.id === a.arquivo.ficha.id)) recarregarAberto();
        avisarRef.current(feitos.length === 1 ? `O lançamento que esperava recebeu o número ${feitos[0].numero}.` : `${feitos.length} lançamentos que esperavam receberam o número.`, { ic: 'check', longo: true });
      },
      depoisDeTrazer: () => acertarTudo(),
      aoMudar: (r) => {
        setVez((n) => n + 1);
        recarregar();
        const a = abertoRef.current, id = a && a.arquivo.ficha.id;
        if (id && [...(r.baixados || []), ...(r.juntados || [])].includes(id) && !a.sujo) recarregarAberto();
        (r.conflitos || []).forEach(() => avisarRef.current('Alguém salvou este documento na nuvem antes de você. O seu ficou numa cópia em conflito; o original agora é o da nuvem.', { ic: 'aviso', longo: true }));
      } });
    s0 = s;
    s.iniciar().catch(() => { /* sem internet: tenta de novo depois */ });
    /* v0.6.266: a lista inteira é lida a cada conferida, e com os lançamentos ela cresce: o intervalo cresce junto (2 minutos até 40 itens, 30 minutos no máximo)
       e a aba escondida não confere, para não gastar as leituras do Firebase. Ao voltar para a aba e ao abrir Pastas, confere na hora. */
    let vista = Date.now(); const passo = () => Math.min(1800000, Math.max(120000, remoto.ultimaLista().length * 3000)), conferir = (idade) => { if (document.hidden || Date.now() - vista < idade) return; vista = Date.now(); s.puxar().catch(() => {}); };
    atualizar = () => conferir(60000); const naFrente = () => conferir(passo()); document.addEventListener('visibilitychange', naFrente);
    const relogio = setInterval(() => { conferir(passo() - 5000); if (s.pendentes() || espera) s.enviar(); }, 120000); /* v0.6.77: o que não subiu tenta de novo a cada 2 minutos */
    const voltou = () => { vista = Date.now(); s.puxar().catch(() => {}); s.enviar(); };
    window.addEventListener('online', voltou);
    return () => { clearTimeout(relPasta); pararPastas(); pararVistos(); usarConta(''); s.parar(); clearInterval(relogio); window.removeEventListener('online', voltou); document.removeEventListener('visibilitychange', naFrente); };
  }, [banco, chave, demo]); // eslint-disable-line react-hooks/exhaustive-deps
  return nuvem;
}
