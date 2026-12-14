/* ===== nuvem.js ===== */
/* Monitoramento · nuvem.js — v0.7.2 · gravar na nuvem (Etapa 8 do PLANO-MONITORAMENTO-NO-CWORK). Prefixo: Nv.
   Decidido por questionário em 01/12/2026 19:5x:
   - quem tem o Monitoramento vê o que todos gravaram (visitas, anotações, pontos fixos);
   - pragas, configuração, histórico, pivôs e estruturas só o Líder ou o Administrador mudam (o Cwork e as regras barram;
     aqui as telas avisam antes, para ninguém preencher à toa);
   - o que já estava só neste celular (v0.7.0 e v0.7.1) sobe sozinho UMA vez; o banco antigo do celular não é apagado;
   - até a v0.7.5 as fotos iam dentro da visita (limite de 1 MB); na v0.7.6 cada foto vai num registro próprio (fotonv.js).
   Só vale dentro do Cwork novo (porta com o recurso 'nuvem'). Sem ele, tudo como na v0.7.0 (só neste celular). */
const NV_CAIXA = ['visitas', 'notas', 'fixos', 'aplicacoes', 'chuva', 'moscas']; /* v0.7.34: leituras das armadilhas, como a chuva */ /* v0.7.30: aplicações e chuva, como as anotações */
const NV_LIDER = ['pragas', 'config', 'historico', 'pivos', 'estruturas'];
const NV_SO_LIDER_TXT = 'Só o Líder ou o Administrador muda isso no Monitoramento';
/* o que muda a fazenda toda (pragas, Pragas do dia, estruturas, divisas do pivô) */
const NV_ACOES_LIDER = ['novaPraga', 'salvaPraga', 'prgEd', 'prgFoto', 'prgFotoTira', 'catAbre', 'catAdd', 'impAbre', 'impGrava', 'prgConf', 'prgSemLim', 'doDiaAbre', 'fzNova', 'fzEdita', 'fzApaga', 'fzApagaOk', 'fzContorno', 'pfDiv'];
const NV_TELAS_LIDER = ['faz', 'amos'];
const nvPodeFazenda = () => !Mon.nuvem || !!Mon.lider;
/* a porta do Cwork que grava na nuvem (Cwork v0.6.70 em diante) */
const nvDaPorta = pc => { try { return pc && pc.nuvem && pc.recursos && Array.prototype.indexOf.call(pc.recursos, 'nuvem') >= 0 ? pc.nuvem : null; } catch (e) { return null; } };
/* a nuvem recusou ler (regras mon_* ainda não coladas no Firebase): avisa uma vez; o que for gravado espera na caixa */
function nvRecusou(nome, cod) {
  if (cod !== 'permission-denied' || Mon.recusou) return;
  Mon.recusou = true; toast('A nuvem recusou o Monitoramento (falta liberar o acesso no Firebase). O que você gravar fica neste celular e sobe depois.');
  try { refFila(); } catch (e) {}
}
/* revisor 15: colaram as regras com o app aberto: a nuvem voltou a entregar */
function nvAceitou() { if (!Mon.recusou) return; Mon.recusou = false; try { refFila(); } catch (e) {} }
/* anotação e ponto fixo: na nuvem, pela caixa de saída (como a visita); fora dela, direto no banco do celular */
function nvGrava(col, doc, rot) {
  if (Mon.nuvem && SAIDA) { const id = DB.novoId(); return Fv.guardar(id, col, doc, rot).then(() => id); } /* v0.7.6: as fotos da anotação vão em registros próprios */
  return Promise.resolve(DB.col(col).add(doc, rot));
}
/* o que estava só neste celular (banco da pessoa, v0.7.0 e v0.7.1) sobe uma vez. Só vai o que a nuvem ainda não tem e o que
   não está na caixa; visitas, anotações e pontos fixos pela caixa (com o mesmo número: nada repete); o resto só se for Líder.
   Revisor 1: a leitura do banco antigo que FALHA (celular lento, outra aba) não conta como "vazio": para e tenta na próxima vez.
   Revisor 2: a marca é por coleção; o que a pessoa ainda não pode mandar (pragas de quem não é Líder) fica esperando.
   Sem conseguir ler a nuvem (recusou, sem sinal), tenta de novo na próxima vez que o app abrir. */
const nvMarca = col => 'monitoramento-subiu:' + col + SUF_LOCAL;
async function nvSobeCelular(banco) {
  if (!banco) return null; const g = Dados.guardaIDB(banco); if (!g) return null;
  const cols = NV_CAIXA.concat(Mon.lider ? NV_LIDER : []).filter(c => { try { return !localStorage.getItem(nvMarca(c)); } catch (e) { return false; } });
  if (!cols.length) return null;
  let caixa = []; try { caixa = await SAIDA.lista(); } catch (e) { return null; }
  const naCaixa = {}; caixa.forEach(x => { naCaixa[x.col + '/' + x.id] = 1; });
  let n = 0;
  for (const col of cols) {
    const cru = await g.ler(Dados.PREFIXO + col); /* undefined = nunca gravou; null = a leitura falhou (guardaIDB) */
    if (cru === null) break;
    const loc = Array.isArray(cru) ? cru : [];
    let tem = {}; if (loc.length) { try { (await DB.col(col).all()).forEach(x => { tem[x.id] = 1; }); } catch (e) { break; } }
    let falhou = 0;
    for (const x of loc) {
      if (!x || !x.id || tem[x.id] || naCaixa[col + '/' + x.id]) continue;
      const d = Object.assign({}, x); delete d.id;
      try {
        if (NV_CAIXA.indexOf(col) >= 0) { const a = col === 'visitas' && typeof area === 'function' ? area(x.areaId) : null; await Fv.guardar(x.id, col, d, col === 'visitas' ? 'Visita ' + (a ? a.nome : '') : col === 'notas' ? 'Anotação: ' + (x.assunto || '') : 'Ponto fixo ' + (x.nome || '')); }
        else await DB.col(col).set(x.id, d, 'Deste celular');
        n++;
      } catch (e) { falhou++; }
    }
    if (!falhou) try { localStorage.setItem(nvMarca(col), new Date().toISOString()); } catch (e) {}
  }
  if (n) toast(n + (n === 1 ? ' registro que estava só neste celular foi' : ' registros que estavam só neste celular foram') + ' para a nuvem');
  try { refFila(); } catch (e) {}
  return { n: n };
}
/* revisor 3 e 8: a configuração da fazenda é um documento só ("geral"). Na nuvem grava só o campo que mudou (dois Líderes mudando
   coisas diferentes não apagam um ao outro) e avisa se a nuvem recusar (a tela volta ao que está na nuvem). */
function nvCfg(g, campos, rot) {
  const falhou = e => { toast('A configuração não foi para a nuvem: ' + (MOTIVO[(e && e.code) || ''] || 'tente de novo')); };
  if (!Mon.nuvem || !D.cfgTem) return Promise.resolve(DB.col('config').set('geral', g, rot)).catch(falhou);
  return Promise.resolve(DB.col('config').update('geral', campos, rot)).catch(e => ((e && e.code) === 'not-found' ? DB.col('config').set('geral', g, rot) : Promise.reject(e))).catch(falhou);
}
/* o colaborador não vê os botões do que não pode usar (regra do dono de 09/11: o que não tem permissão some); o aviso do clique fica de reserva */
function nvMarcaTela() {
  try {
    document.documentElement.classList.toggle('nv-colab', !nvPodeFazenda());
    if (!document.getElementById('nv-css')) { const st = document.createElement('style'); st.id = 'nv-css'; st.textContent = NV_ACOES_LIDER.map(a => '.nv-colab [data-act="' + a + '"]').join(',') + '{display:none!important}'; document.head.appendChild(st); }
  } catch (e) {}
}

