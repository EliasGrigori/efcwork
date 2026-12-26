/* Vértice Docs v0.6.224 (0.8.21, V223-S2) · Abrir do Word: a mesma leitura em Documentos, no Início e no botão Novo.
   Traz uma cópia de um .docx como documento novo; o original não muda. (Até a v0.6.223 morava em paginas.jsx, só em Documentos.) */
import { erroClaro } from '../nucleo/erroClaro.js';
import { useRef } from 'react';
import { Icone } from './comum.jsx';
import { ACEITA_DOC as ACEITA, semExtensaoDoc } from '../nucleo/formatosDoc.js'; /* v0.6.274 */


export async function lerWordNovo(f, cx) {
  if (!f) return;
  try {
    f = await (await import('./senhaArquivo.jsx')).destravar(f, cx); if (!f) return; /* v0.6.248: com senha, pergunta */
    const { conteudoDoDocx, avisoDoWord } = await import('../documento/conteudo.js');
    const op = { nome: f.name }, c = await conteudoDoDocx(new Uint8Array(await f.arrayBuffer()), op); if (f.vtSenha) c.comSenha = true;
    await cx.criarCom('docx', semExtensaoDoc(f.name), c, avisoDoWord(op)); /* v0.6.121 (S3) */
  } catch (e) { cx.avisar('Não deu para abrir: ' + erroClaro(e, 'o arquivo está quebrado ou não é do Word.'), { ic: 'aviso' }); }
}

/** Para o menu do Novo: ele fecha no clique, então o campo de arquivo nasce fora dele e some depois da escolha (ou do Cancelar). */
export function escolherWord(cx) {
  const campo = document.createElement('input');
  campo.type = 'file'; campo.accept = ACEITA; campo.hidden = true; campo.setAttribute('data-word-arquivo-novo', '');
  campo.addEventListener('change', () => { const f = campo.files && campo.files[0]; campo.remove(); lerWordNovo(f, cx); });
  campo.addEventListener('cancel', () => campo.remove());
  document.querySelectorAll('[data-word-arquivo-novo]').forEach((x) => x.remove()); /* navegador sem o aviso de cancelar */
  document.body.appendChild(campo); campo.click();
}

export function AbrirWord({ cx }) {
  const campo = useRef(null), bloq = cx.bloqueado('arquivo.novoDocumento');
  return (
    <>
      <input ref={campo} type="file" accept={ACEITA} hidden data-word-arquivo onChange={(ev) => { const f = ev.target.files && ev.target.files[0]; ev.target.value = ''; lerWordNovo(f, cx); }} />
      <button type="button" className="btn" data-abrir-word disabled={!!bloq} data-dica="Abrir do Word|Traz uma cópia de um arquivo do Word (.docx, .doc ou .rtf), do LibreOffice (.odt), página da web ou .txt como documento novo. O original não muda." onClick={() => campo.current && campo.current.click()}><Icone n="docx" />Abrir do Word</button>
    </>
  );
}
