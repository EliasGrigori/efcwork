/* Vértice Docs · Documento (v0.6.141, 0.7.4b): a janela Restringir Edição, com os passos do painel do Word:
   2. Restrições de edição (só este tipo de edição) e 3. Aplicar proteção (senha opcional, digitada duas vezes);
   com o documento protegido, "Parar Proteção" (pede a senha, se tiver). A senha não fica guardada em lugar nenhum. */
import { useState } from 'react';
import { Janela } from '../ui/comum.jsx';

export function JanelaRestringir({ dados, aoAplicar, aoParar, aoFechar }) {
  const d = dados;
  const [so, setSo] = useState(true);
  const [edit, setEdit] = useState(d.ligada ? d.edit : 'forms');
  const [s1, setS1] = useState(''), [s2, setS2] = useState('');
  const [erro, setErro] = useState(d.erro || '');
  const aplicar = () => {
    if (!so) { setErro('Marque "Permitir apenas este tipo de edição" para proteger.'); return; }
    if (s1 !== s2) { setErro('As duas senhas não são iguais.'); return; }
    if (s1.length > 15) { setErro('A senha do Word vai até 15 letras.'); return; }
    aoAplicar({ edit, senha: s1 });
  };
  const rodape = d.ligada
    ? <><span style={{ flex: 1 }} /><button type="button" className="btn sm" onClick={aoFechar}>Fechar</button><button type="button" className="btn sm primary" data-parar onClick={() => aoParar(s1)}>Parar Proteção</button></>
    : <><span style={{ flex: 1 }} /><button type="button" className="btn sm" onClick={aoFechar}>Cancelar</button><button type="button" className="btn sm primary" data-janela-ok onClick={aplicar}>Sim, Aplicar Proteção</button></>;
  return (
    <Janela titulo="Restringir Edição" icone="n:restringir" aoFechar={aoFechar} classe="rg-jan dc-jan" rodape={rodape}>
      <div className="janela-c" data-janela-restringir>
        {d.ligada ? (
          <section className="rg-cartao"><h3>Documento protegido</h3>
            <p className="dc-dica" data-estado>Este documento está protegido: {d.edit === 'forms' ? 'só dá para preencher os campos (controles de conteúdo).' : d.edit === 'comments' ? 'só comentários (o texto não muda; Revisão › Novo Comentário funciona).' : 'só leitura, sem alterações.'}</p>
            {d.temSenha && <label className="campo rg-campo"><span>Senha</span><input type="password" value={s1} data-campo="senha" autoComplete="off" onChange={(e) => setS1(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') aoParar(s1); }} /></label>}
            {erro && <p className="dc-ccp-erro" role="alert">{erro}</p>}
          </section>
        ) : (<>
          <section className="rg-cartao"><h3>Restrições de edição</h3>
            <label className="dc-marca"><input type="checkbox" checked={so} data-campo="so" onChange={(e) => setSo(e.target.checked)} /> Permitir apenas este tipo de edição no documento:</label>
            <select value={edit} disabled={!so} data-campo="edit" onChange={(e) => setEdit(e.target.value)} aria-label="Tipo de edição">
              {Object.entries(d.opcoes).map(([k, n]) => <option key={k} value={k}>{n}</option>)}
            </select>
          </section>
          <section className="rg-cartao"><h3>Aplicar proteção</h3>
            <p className="dc-dica">A senha é opcional. Ela vai embaralhada dentro do arquivo, do jeito do Word, e não fica guardada no Vértice. Sem senha, qualquer pessoa pode parar a proteção.</p>
            <label className="campo rg-campo"><span>Senha (opcional)</span><input type="password" value={s1} data-campo="senha1" autoComplete="new-password" onChange={(e) => setS1(e.target.value)} /></label>
            <label className="campo rg-campo"><span>Confirmar senha</span><input type="password" value={s2} data-campo="senha2" autoComplete="new-password" onChange={(e) => setS2(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') aplicar(); }} /></label>
            {erro && <p className="dc-ccp-erro" role="alert">{erro}</p>}
          </section>
        </>)}
      </div>
    </Janela>
  );
}
