/* Vértice Docs · Documento (v0.6.172, 0.8.2a): documento grande sem travar ao escrever.
   As folhas (paginação) eram refeitas a cada tecla, o documento inteiro; num Word de 100 páginas isso levava uns 60 ms por tecla.
   Agora, quando refazer as folhas custa mais que LIMITE e a mudança é só escrever ou apagar letras dentro de um parágrafo,
   a tela continua com as folhas de antes (andando junto com o texto) e elas são refeitas logo que a pessoa para de escrever
   (ESPERA), ou no máximo a cada MAXIMO enquanto escreve sem parar. Documento pequeno continua refazendo na hora. */
export const LIMITE = 12, ESPERA = 220, MAXIMO = 1200, PESADO = 48, TETO = 6000;

/** A transação só escreve ou apaga letras dentro de um mesmo parágrafo (sem quebrar, juntar ou mudar formato). */
export function ehDigitacao(tr) {
  if (!tr.docChanged || !tr.steps.length) return false;
  for (let i = 0; i < tr.steps.length; i++) {
    const s = tr.steps[i], j = s.toJSON();
    if (j.stepType !== 'replace' || !s.slice || s.slice.openStart || s.slice.openEnd) return false;
    let soTexto = true; s.slice.content.forEach((n) => { if (!n.isText) soTexto = false; });
    if (!soTexto) return false;
    const d = tr.docs[i];
    if (s.from < 0 || s.to > d.content.size) return false;
    const a = d.resolve(s.from), b = d.resolve(s.to);
    if (!a.parent.isTextblock || a.parent !== b.parent) return false;
  }
  return true;
}

/** refazer() pede as folhas de novo (um dispatch com a meta das folhas). */
export function criarAdiador(refazer, { limite = LIMITE, espera = ESPERA, maximo = MAXIMO, relogio = () => performance.now(), agendar = setTimeout, cancelar = clearTimeout } = {}) {
  let custo = 0, timer = null, desde = 0;
  const limpar = () => { if (timer) cancelar(timer); timer = null; };
  return {
    /** roda a conta das folhas e guarda quanto ela custou */
    medir(f) { limpar(); const t0 = relogio(); const r = f(); custo = relogio() - t0; return r; },
    /** true = pode ficar com as folhas de antes por enquanto (já agendou refazer) */
    adiar(tr) {
      if (custo < limite || !ehDigitacao(tr)) return false;
      const t = relogio();
      if (!timer) desde = t; else if (t - desde > (custo > PESADO ? Math.min(TETO, Math.max(maximo, custo * 25)) : maximo)) return false; /* v0.6.262: no documento de centenas de páginas, quem escreve sem parar espera menos vezes */
      if (timer) cancelar(timer);
      timer = agendar(() => { timer = null; refazer(); }, espera);
      return true;
    },
    limpar,
    pendente: () => !!timer,
    /** v0.6.262: documento pesado e só digitação: a barra e os botões podem esperar um instante */
    pesado: (tr) => custo > PESADO && ehDigitacao(tr),
    custo: () => custo,
  };
}
