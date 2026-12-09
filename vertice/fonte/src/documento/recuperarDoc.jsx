/* Vértice Docs · Documento (v0.6.170, 0.8.1b): a janela Recuperar Documentos Não Salvos, como a do Word.
   Lista as cópias guardadas no aparelho (como cada documento estava ao abrir, antes das mudanças) dos últimos 4 dias.
   Abrir cria um documento novo com a cópia ("... (recuperado 09-12 14h30)"); a lixeira no canto apaga a cópia. */
import { useEffect, useState } from 'react';
import { Janela, Icone } from '../ui/comum.jsx';
import { listarCopias, lerCopia, apagarCopia, prazoDe, nomeRecuperado, PRAZO_DIAS } from '../nucleo/recuperar.js';

const quando = (em) => { const d = new Date(em); return d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' }) + ' às ' + d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }); };
const tamanho = (n) => (n > 1048576 ? (n / 1048576).toFixed(1).replace('.', ',') + ' MB' : Math.max(1, Math.round(n / 1024)) + ' KB');

export function JanelaRecuperar({ aoFechar, aoAbrir }) {
  const [lista, setLista] = useState(null);
  useEffect(() => { let vivo = true; listarCopias().then((l) => { if (vivo) setLista(l); }); return () => { vivo = false; }; }, []);
  const abrir = async (c) => { const x = await lerCopia(c.id); if (x && x.conteudo) aoAbrir(nomeRecuperado(c.nome, c.em), x.conteudo); };
  const apagar = async (c) => { await apagarCopia(c.id); setLista((l) => (l || []).filter((y) => y.id !== c.id)); };
  return (
    <Janela titulo="Recuperar Documentos Não Salvos" icone="n:recuperarDoc" subtitulo={`Ficam ${PRAZO_DIAS} dias neste aparelho`} aoFechar={aoFechar} classe="rg-jan dc-jan dc-jan-recuperar"
      rodape={<><span style={{ flex: 1 }} /><button type="button" className="btn sm primary" data-janela-ok onClick={aoFechar}>Fechar</button></>}>
      <div className="janela-c" data-janela-recuperar>
        <p className="dc-dica">O Vértice grava sozinho. Por isso, quando você mexe num documento, ele guarda aqui como o documento estava ao abrir, antes das mudanças. Abrir cria um documento novo com essa cópia; o original não muda.</p>
        {lista && !lista.length && <div className="dc-rec-vazio" data-recuperar-vazio><Icone n="historico" /><span>Nenhuma cópia nos últimos {PRAZO_DIAS} dias.</span></div>}
        {lista && lista.length > 0 && (
          <ul className="dc-rec-lista">
            {lista.map((c) => (
              <li key={c.id} className="dc-rec-it rg-cartao" data-copia={c.id}>
                <div className="dc-rec-txt"><b>{c.nome}</b><span>Como estava ao abrir · {quando(c.em)} · {tamanho(c.tamanho || 0)} · {prazoDe(c.em)}</span></div>
                <button type="button" className="btn sm primary" data-copia-abrir={c.id} onClick={() => abrir(c)}>Abrir</button>
                <button type="button" className="dc-rec-lixo" aria-label={'Apagar a cópia de ' + c.nome} title="Apagar esta cópia" data-copia-apagar={c.id} onClick={() => apagar(c)}><Icone n="lixeira" /></button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </Janela>
  );
}
