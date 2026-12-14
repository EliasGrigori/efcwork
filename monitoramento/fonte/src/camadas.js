/* ===== camadas.js ===== */
/* Monitoramento · camadas.js — v0.7.31 · pintar o mapa por: situação, dias sem visita, variedade ou estádio. Prefixo: cam.
   Aprovado em 08/12 (página dos ITENS 937 a 939; questionário de 19:4x):
   - ITEM 937 (888), OPÇÃO 1: o campo "Pintar por" no topo do filtro de cima do mapa; o resumo do filtro mostra a escolha. Com outra
     camada que não a Situação, o Indicador some (volta ao escolher Situação); Cultura, Só atrasados e os outros continuam valendo.
     A legenda fica nos dois lugares: dentro do filtro ela troca com a camada, e o cartão embaixo, à esquerda, só aparece nas camadas novas;
   - ITEM 938: dias sem visita em azul do claro ao escuro (cinza: nunca visitado), para não confundir com a situação; variedade com uma
     cor para cada (na ordem do nome); estádio verde, rosa, laranja e marrom (cinza: sem estádio);
   - ITEM 939: dias = a última visita (a conta da Semana); variedade = o campo Variedade do cadastro do talhão na Cwork (vazio: "Sem
     variedade", cinza); estádio = o mais marcado nos pontos da última visita. A escolha fica guardada no aparelho. */
const CAM_K = 'monitoramento-camada' + SUF_LOCAL;
const CAM_OPS = [['sit', 'Situação da praga'], ['dias', 'Dias sem visita'], ['vari', 'Variedade'], ['est', 'Estádio']];
const CAM_CINZA = '#8a8f98';
const CAM_DIAS = [['0 a 7 dias', '#9cc3e6'], ['8 a 14 dias', '#4f86c6'], ['Mais de 14 dias', '#1f4a8a'], ['Nunca visitado', CAM_CINZA]];
const CAM_EST = [['Vegetativo', '#7fb24a'], ['Floração', '#d987b4'], ['Frutificação', '#e09a3a'], ['Colheita', '#9a5b34'], ['Sem estádio', CAM_CINZA]];
const CAM_VAR = ['#2a9d8f', '#8e6cc1', '#e07a5f', '#3d7ec9', '#c9a227', '#d16ba5'];
S.camPor = (() => { try { const v = localStorage.getItem(CAM_K); return CAM_OPS.some(o => o[0] === v) ? v : 'sit'; } catch (e) { return 'sit'; } })();
function camGuarda(v) { if (!CAM_OPS.some(o => o[0] === v)) return; S.camPor = v; try { localStorage.setItem(CAM_K, v); } catch (e) {} }
const camNovo = () => S.camPor !== 'sit';
const camVar = a => String((a && a.variedade) || '').trim();
/* a faixa de cada talhão: o índice na legenda (dias e estádio) ou o nome (variedade) */
function camGrupo(a) {
  const v = Sev.ultimaVisita(D.visitas, a.id);
  if (S.camPor === 'dias') { if (!v) return 3; const d = Sev.diasDesde(v.data, hojeStr()); return d <= 7 ? 0 : d <= 14 ? 1 : 2; }
  if (S.camPor === 'est') { if (!v) return 4; const e = estVisita(v, null); return e == null ? 4 : e; } /* v0.7.36 · ITEM 965: o estádio da área (visita antiga: o mais anotado nos pontos) */
  return camVar(a);
}
/* a legenda da camada: { tit, itens: [[nome, cor]] } (variedade: só as que existem nos talhões do mapa) */
function camLegenda() {
  if (S.camPor === 'dias') return { tit: 'Dias sem visita', itens: CAM_DIAS };
  if (S.camPor === 'est') return { tit: 'Estádio da área na última visita', itens: CAM_EST };
  const vs = [...new Set(D.areas.map(camVar).filter(Boolean))].sort((x, y) => x.localeCompare(y, 'pt-BR'));
  return { tit: 'Variedade', itens: vs.map((v, i) => [v, CAM_VAR[i % CAM_VAR.length]]).concat(D.areas.some(a => !camVar(a)) ? [['Sem variedade', CAM_CINZA]] : []) };
}
function camCor(a, lg) {
  const g = camGrupo(a);
  if (S.camPor === 'vari') { const x = (lg || camLegenda()).itens.find(i => i[0] === g); return x ? x[1] : CAM_CINZA; }
  return (S.camPor === 'dias' ? CAM_DIAS : CAM_EST)[g][1];
}
const camLi = (cor, t) => '<div class="cam-li"><i style="background:' + cor + '"></i>' + esc(t) + '</div>';
/* o cartão embaixo, à esquerda (só nas camadas novas) */
function camCartao() {
  /* o .mapa do mapa que está vivo (na troca de tela as duas telas convivem por 250 ms) */
  const mc = S.mapa && S.mapa.map && S.mapa.map.getContainer(), m = mc && mc.closest('.tela[data-s=mapa] .mapa'); if (!m) return; let el = m.querySelector('.cam-leg');
  if (!camNovo()) { if (el) el.classList.remove('on'); return; }
  const lg = camLegenda(); if (!el) { el = document.createElement('div'); el.id = 'cam-leg'; el.className = 'sobre leg cam-leg'; el.setAttribute('role', 'note'); m.appendChild(el); }
  el.innerHTML = '<b>' + esc(lg.tit) + '</b>' + lg.itens.map(x => camLi(x[1], x[0])).join(''); el.classList.add('on');
}

