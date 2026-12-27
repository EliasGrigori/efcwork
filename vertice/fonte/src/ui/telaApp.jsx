/* Vértice Docs v0.6.103 (item 10 do pacote de 01/12): a tela principal (menu, topo com a faixa, área, painel, rodapé e janelas).
   Tirado do App.jsx sem mudar o código; é uma função comum (não um componente), então nada é montado de novo.
   q: o que o App passa a cada desenho. */
import { irParaConteudo } from './acessivel.js';
import { Avisos, Icone, Pergunta, hora } from './comum.jsx';
import { BarraCelular, Menu } from './menu.jsx';
import { DicasComandos } from './dica.jsx';
import { JanelaInterno, ResumoEnvio } from './internos.jsx'; import { FaixaRegistro } from '../pastas/usarLancamentos.jsx';
import { LinhaDoTempo } from './historico.jsx';
import { Opcoes, Painel, Paleta } from './janelas.jsx';
import { SoltarArquivo } from './soltar.jsx';
import { sobDemanda } from './sobDemanda.jsx'; /* v0.6.279 */
import { TIPOS, VERSAO } from '../nucleo/modelo.js';
import { TopoDaRota } from '../pastas/topoPasta.jsx'; /* v0.6.223 */
import { atualizarAgora } from '../nucleo/pwa.js';
import { criarDiff } from '../nucleo/diff.js';
import { emJanelasDoMesmo } from '../nucleo/janelas.js';
import { tamanhoLegivel } from '../nucleo/compacta.js';
import { AlcaMenu, TITULOS, TRILHA } from './appPartes.jsx';
import { InfoDocumento, VistasDocumento } from './statusDoc.jsx'; /* v0.6.203 (R52) */

const JanelaProcurar = sobDemanda(() => import('../procurar/procurarUi.jsx'), 'JanelaProcurar', { janela: true }), JanelaAtalhos = sobDemanda(() => import('./atalhosUi.jsx'), 'JanelaAtalhos', { janela: true }), JanelaAbrirExcel = sobDemanda(() => import('./excel.jsx'), 'JanelaAbrirExcel', { antes: true, janela: true }), StatusPlanilha = sobDemanda(() => import('../planilha/partes.jsx'), 'StatusPlanilha', { nada: true }), PainelCampos = sobDemanda(() => import('../ponte/camposUi.jsx'), 'PainelCampos', { nada: true });
export function telaDoApp(q) {
  const { semGravar, gravarJa, aba, aberto, abertoRef, abrirExcel, aplicarDiff, avisar, avisos, bloqueado, camposAbertos, cel, contagem, conteudo, criarExcel, cx, demo, editarAqui, espaco, estadoPwa, executar, faixaTemp, fecharExcel, ficha, fichas, gaveta, irParaPasso, linhaTempo, menuAuto, menuEf, mod, nuvem, opcoes, paleta, pergunta, piscando, ponte, postar, prefs, recarregarAberto, rota, salvar, salvo, setAba, setAbrirExcel, setAlvoPainel, setAlvoRodape, setCamposAbertos, setFaixaTemp, setGaveta, setLinhaTempo, setMenuNaPlanilha, setOpcoes, setPaleta, setPergunta, setPref, setTravado, st, tirarAviso, travado, ultimo } = q;
  return (
    <div className={'app' + (cel ? ' cel' : '')} data-menu={menuEf} data-menu-auto={menuAuto ? '' : undefined} data-layout={prefs.layout} data-faixa={prefs.faixa}>
      <button type="button" className="pular" data-pular onClick={irParaConteudo}>Ir para o conteúdo</button>{/* v0.6.281 */}
      {!cel && menuEf !== 'oculto' && <Menu rota={rota} modAtual={mod} cont={contagem} prefs={prefs} cx={cx} />}
      {!cel && menuEf === 'oculto' && (
        <AlcaMenu aoAbrir={() => (menuAuto ? setMenuNaPlanilha(true) : cx.executar('exibir.menuCompleto'))} />
      )}
      <div className="col">
        {estadoPwa.aviso && (
          <button type="button" className="faixa-aviso nova" onClick={atualizarAgora}><Icone n="atualizar" />Versão nova pronta. Toque para atualizar.</button>
        )}
        {semGravar && (
          <div className="faixa-aviso trava" role="alert" data-sem-gravar>{/* v0.6.276 */}
            <Icone n="aviso" /><span>{semGravar.cheio ? 'O aparelho está sem espaço' : 'O navegador não deixou gravar'}: as últimas mudanças de <b>{semGravar.nome}</b> ainda não foram gravadas. {semGravar.cheio ? 'Libere espaço; o' : 'O'} Vértice tenta de novo sozinho.</span>
            <button type="button" className="btn sm" onClick={gravarJa}>Tentar agora</button>
          </div>
        )}
        {aberto && travado && travado.motivo === 'outraAba' && (
          <div className={'faixa-aviso trava' + (emJanelasDoMesmo() ? ' em-janela' : '') + (piscando ? ' piscar' : '')} role={emJanelasDoMesmo() ? 'status' : 'alert'}>
            <Icone n={emJanelasDoMesmo() ? 'ver' : 'aviso'} /><span>{emJanelasDoMesmo() ? `Editando na outra janela. Clique ${ficha.tipo === 'docx' ? 'no texto' : ficha.tipo === 'planilha' ? 'numa célula' : 'no quadro'} para editar aqui.` : 'Aberto em outra aba. Aqui fica só para ver.'}</span>{/* v0.6.174: na janela do Nova Janela, clicar no texto passa a edição */}
            <button type="button" className="btn sm" onClick={editarAqui}>Editar aqui</button>
          </div>
        )}
        {aberto && travado && travado.motivo === 'lancado' && aberto.arquivo.ficha.lanc && <FaixaRegistro f={aberto.arquivo.ficha} cx={cx} />}{/* v0.6.183 */}
        {aberto && travado && travado.motivo === 'conflito' && (
          <div className="faixa-aviso trava" role="alert">
            <Icone n="aviso" /><span>Outra aba gravou este arquivo enquanto você editava aqui. Sua última mudança <b>ainda não foi gravada</b>. Escolha:</span>
            <button type="button" className="btn sm" onClick={async () => { await recarregarAberto(); setTravado(null); avisar('Carregada a versão gravada pela outra aba.', { ic: 'check' }); }}>Ver a versão gravada</button>
            <button type="button" className="btn sm" onClick={() => { const a = abertoRef.current; setTravado(null); if (a) salvar(a, 'gravou por cima', true); postar({ t: 'assumir', arq: a && a.arquivo.ficha.id }); avisar('Gravada a sua versão. A outra aba passou a só ver.', { ic: 'check' }); }}>Gravar a minha por cima</button>
          </div>
        )}
        <DicasComandos mod={mod} />
        <TopoDaRota rota={rota} titulo={TITULOS[rota] || 'Vértice Docs'} trilha={TRILHA[rota]} ficha={ficha} salvo={salvo} prefs={prefs} cx={cx} cel={cel}
          aba={aba} setAba={setAba} faixaTemp={faixaTemp} setFaixaTemp={setFaixaTemp} abrirGaveta={() => (!cel && menuEf === 'oculto' ? (menuAuto ? setMenuNaPlanilha(true) : cx.executar('exibir.menuCompleto')) : setGaveta(true))} />
        <div className="work">
          <main className="wk-main" id="conteudo">{aberto && <h1 className="so-leitor">{ficha.nome}</h1>}{conteudo}</main>
          {aberto && prefs.painel && (
            <Painel aberto={aberto} cx={cx} fechar={() => setPref('painel', false)}
              extra={ficha.tipo === 'postits' || ficha.tipo === 'planilha' ? <div className="painel-extra" ref={setAlvoPainel} /> : null} />
          )}
          {aberto && ponte.resumo && ponte.resumo.docId === ficha.id && <ResumoEnvio resumo={ponte.resumo} conteudo={aberto.arquivo.conteudo} avisar={avisar} aoFechar={ponte.fecharResumo} aoPreencher={() => ponte.preencherDoResumo(aberto.arquivo.conteudo)} />}
          {aberto && camposAbertos && ficha.tipo === 'planilha' && <PainelCampos etiqueta={ficha.pastaNome === 'Etiquetas'} conteudo={aberto.arquivo.conteudo} sel={st.planilha ? { abaId: st.planilha.abaId, faixa: st.planilha.faixa } : null} travado={!!travado || !!(st.planilha && st.planilha.somenteLeitura)}
            aoMudar={(mud, rotulo) => aplicarDiff(criarDiff(aberto.arquivo, mud, rotulo), 'campo do Cwork')} aoFechar={() => setCamposAbertos(false)} />}
        </div>
        {cel && !aberto ? (
          <BarraCelular rota={rota} cont={contagem} abrirGaveta={() => setGaveta(true)} />
        ) : !aberto ? null : (
          <footer className={'foot' + (aberto && ficha.tipo === 'planilha' && !(st.planilha && st.planilha.calc) ? ' sem-conta' : '')} aria-label="Barra de status">
            {aberto ? (
              <>
                <span className="some-cel"><b>{TIPOS[ficha.tipo].nome}</b></span>
                {ficha.tipo === 'planilha' && st.planilha && st.planilha.modo && <span className="some-cel pl-st-modo" data-modo={st.planilha.modo}>{st.planilha.modo}</span>}
                <span className="some-cel foot-salvo">{salvo && salvo.falhou ? 'Não salvo' : aberto.sujo ? 'Salvando…' : <>{/* v0.6.15 (F05 aprovado): o certo se desenha a cada gravação */}<svg key={aberto.salvoEm || 0} className="foot-certo" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>{'Salvo neste aparelho às ' + hora(aberto.salvoEm)}</>}</span>
                {ultimo && <button type="button" className="some-cel foot-desfazer" title="Ver a linha do tempo do desfazer" onClick={() => setLinhaTempo(true)}>Desfazer: {ultimo}</button>}
                <span className="sts">
                  {ficha.tipo === 'planilha' && <StatusPlanilha st={st.planilha} />}
                  {ficha.tipo === 'docx' && st.documento && <InfoDocumento d={st.documento} cx={cx} />} {/* v0.6.104; v0.6.203 (R52): como no Word */}
                  {ficha.tipo === 'postits' && (
                    <>
                      {st.sel ? <span className="some-cel"><b>{st.sel}</b> {st.sel === 1 ? 'selecionado' : 'selecionados'}</span> : null}
                      <span data-status="contagem"><b>{st.postits || 0}</b> {st.postits === 1 ? 'post-it' : 'post-its'} · <b>{st.formas || 0}</b> {st.formas === 1 ? 'forma' : 'formas'} · <b>{st.setas || 0}</b> {st.setas === 1 ? 'seta' : 'setas'}{st.paginas > 0 && <> · <b>{st.paginas}</b> {st.paginas === 1 ? 'página' : 'páginas'}</>}</span>
                      {st.zoom ? <span className="some-cel">Zoom <b>{Math.round(st.zoom * 100)}%</b></span> : null}
                    </>
                  )}
                  {aberto.tamanho && <span className="some-cel">Tamanho: <b>{tamanhoLegivel(aberto.tamanho.bytesFinal)}</b></span>}
                  {!cel && (ficha.tipo === 'planilha' || ficha.tipo === 'postits') && <span className="foot-verif" ref={setAlvoRodape} />}
                  {ficha.tipo === 'docx' && st.documento && !cel && <VistasDocumento d={st.documento} cx={cx} />}
                </span>
              </>
            ) : null}
          </footer>
        )}
      </div>
      {gaveta && (
        <>
          <div className="gav-fundo" onClick={() => setGaveta(false)} />
          <Menu rota={rota} modAtual={mod} cont={contagem} prefs={prefs} cx={cx} gaveta fechar={() => setGaveta(false)} />
        </>
      )}
      {paleta && <Paleta mod={mod} cx={cx} aoFechar={() => setPaleta(false)} />}
      {opcoes && opcoes.procurar != null ? <JanelaProcurar banco={cx.banco} texto={opcoes.procurar} aoAbrir={cx.irAoLugar} aoFechar={() => setOpcoes(false)} /> : opcoes === 'atalhos' ? <JanelaAtalhos mod={aberto ? mod : null} aoFechar={() => setOpcoes(false)} /> : opcoes && <Opcoes prefs={prefs} setPref={setPref} cx={cx} aoFechar={() => setOpcoes(false)} demo={demo} versao={VERSAO} espaco={espaco} abrir={opcoes} />}
      {pergunta && <Pergunta p={pergunta} aoFechar={() => setPergunta(null)} />}
      {cx.lanc && cx.lanc.janela}{/* v0.6.183: Lançar na pasta e Cancelar com motivo */}
      {ponte.janela && <JanelaInterno ficha={ponte.janela.ficha} fichas={fichas} depois={!!ponte.janela.depois} aoSalvar={ponte.salvarInterno} aoFechar={() => ponte.setJanela(null)} />}
      <SoltarArquivo cx={cx} avisar={avisar} nuvem={nuvem} criarExcel={criarExcel} fecharExcel={fecharExcel} />{/* v0.6.225: Excel, CSV, Word, PDF e foto, um ou vários */}
      {abrirExcel && <JanelaAbrirExcel aoFechar={fecharExcel} aoAbrir={(conteudo, nome, original) => { fecharExcel(); criarExcel(conteudo, nome, original); }} />}
      {linhaTempo && aberto && <LinhaDoTempo h={aberto.h} aoIr={irParaPasso} aoFechar={() => setLinhaTempo(false)} />}
      <Avisos lista={avisos} tirar={tirarAviso} menu={cel ? 'cel' : menuEf} />
    </div>
  );
}
