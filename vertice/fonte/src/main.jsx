/* EFCdocs — ponto de entrada. */
import { createRoot } from 'react-dom/client';
import { App } from './App.jsx';
import { ProtecaoGeral } from './ui/protecao.jsx'; /* v0.6.277 */
import { iniciarPwa } from './nucleo/pwa.js';
import './estilo-base.css';
import './quadro/quadro.css';
import './planilha/planilha.css';
import './ui/assinatura.css';
import './ui/avisos.css'; /* v0.6.111 */
import './camadas.css';
import './cwork.css';
import './layout/efc-movimento.css';
import './movimento.css';
import './layout/efc-layout.css';
import './layout/efc-layout.js';
import './ui/listas.css';
import './ui/gaveta.css';
import './ui/fluidez.css';
import './quadro/kanban.css';
import './ui/parte4.css';
import './ui/faixa-excel.css';
import './ui/soltar.css'; /* v0.6.22 (D-62) */
import './ui/deitado.css'; /* v0.6.34 (S1 e D1 da v0.6.33) */
import './alvos.css'; /* v0.6.189 (0.8.7a): tamanho do que se toca (R50) */
import './toque.css'; /* v0.6.275: o dedo no computador com tela de toque */
import { ligarDedo } from './nucleo/dedo.js';
import { ligarTeclado } from './ui/acessivel.js';
import './ui/acessivel.css';
import { instalarFluidez } from './ui/fluidez.js';
import { ligarModoAba } from './nucleo/emCwork.js'; /* v0.6.72 (P1): modo aba dentro do Cwork */
ligarDedo();
ligarTeclado(); /* v0.6.281 */

ligarModoAba();
createRoot(document.getElementById('raiz')).render(<ProtecaoGeral><App /></ProtecaoGeral>);
iniciarPwa();
instalarFluidez();

/* v0.6.96: tira a abertura da família assim que a primeira tela monta (a nota do Cwork: "se o app ficar pronto antes, ela sai na hora") */
const abertura = document.getElementById('ab');
if (abertura) requestAnimationFrame(() => { abertura.classList.add('sai'); setTimeout(() => abertura.remove(), 250); });
