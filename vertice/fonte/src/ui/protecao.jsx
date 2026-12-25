/* Vértice Docs (v0.6.257, D-136): se um arquivo der erro ao desenhar, só o meio da tela mostra o aviso. Antes o app inteiro ficava em
   branco e só voltava recarregando a página. O arquivo guardado não é mexido. */
import { Component, Fragment } from 'react';
import { Icone, irPara } from './comum.jsx';
export class Protecao extends Component {
  constructor(p) { super(p); this.state = { erro: null, vez: 0 }; }

  static getDerivedStateFromError(erro) { return { erro }; }

  componentDidCatch(erro) { try { console.warn('Vértice Docs: a tela deste arquivo parou.', erro); } catch { /* sem console */ } }

  render() {
    const { erro, vez } = this.state; if (!erro) return <Fragment key={vez}>{this.props.children}</Fragment>;
    return (
      <div className="pagina protecao" role="alert" data-protecao>
        <section className="rg-cartao protecao-c">
          <Icone n="aviso" />
          <div><b>Não deu para mostrar {this.props.nome ? `“${this.props.nome}”` : 'este arquivo'}.</b>
            <p>Ele continua guardado como estava. Tente de novo; se repetir, mande o arquivo para conferência.</p></div>
          <div className="protecao-b">
            <button type="button" className="btn sm" onClick={() => irPara('#/inicio')} data-protecao-inicio>Voltar ao Início</button>
            <button type="button" className="btn sm primary" onClick={() => this.setState({ erro: null, vez: vez + 1 })} data-protecao-de-novo>Tentar de novo</button>
          </div>
        </section>
      </div>
    );
  }
}
