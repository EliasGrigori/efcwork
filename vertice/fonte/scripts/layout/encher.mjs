/* Vértice Docs v0.6.223 (0.8.20) — completa a semente (semente.mjs) para as telas de lista: PDFs com validade, registros lançados,
   um registro cancelado, uma pasta arquivada e uma excluída. Tudo inventado. Usado na varredura, nos testes e nas fotos.
   cel = true: prepara na largura do PC (os mesmos cliques) e depois passa para 390 x 844 com toque. */
import { abrirSemeado, espera } from './semente.mjs';
const PDF = Buffer.from('%PDF-1.4\n1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj\n2 0 obj<</Type/Pages/Kids[3 0 R]/Count 1>>endobj\n3 0 obj<</Type/Page/Parent 2 0 R/MediaBox[0 0 595 842]>>endobj\ntrailer<</Root 1 0 R>>\n%%EOF\n');
export const daqui = (n) => { const d = new Date(); d.setDate(d.getDate() + n); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };

export async function abrirCheio(nav, url, { tema = 'claro', cel = false, w = 1366, h = 768, escala = 1 } = {}) {
  const a = await abrirSemeado(nav, url, { w: 1366, h: 768, tema, toque: cel, reduzido: true, escala });
  const p = a.page; p.setDefaultTimeout(12000);
  const ir = async (r) => { await p.evaluate((r) => { location.hash = '#/' + r; }, r); await espera(600); };
  const importar = async (nome, ate) => {
    await ir('externos'); await p.click('[data-ext-importar]'); await p.setInputFiles('[data-ext-arq]', { name: 'a.pdf', mimeType: 'application/pdf', buffer: PDF });
    await p.fill('[data-ext-nome]', nome); await p.selectOption('[data-ext-pasta]', 'Formulários');
    if (ate === 'nao') await p.check('[data-ext-nao-vence]'); else await p.fill('[data-ext-ate]', ate);
    await p.click('[data-ext-ok]'); await p.waitForSelector('.ext-janela', { state: 'detached' }); await espera(300);
  };
  const lancar = async (id, pasta) => {
    await ir('arq/' + id); await p.locator('.tabs .tab:has-text("Arquivo")').first().click(); await espera(400);
    await p.click('[data-cmd="arquivo.lancar"]'); await p.selectOption('[data-lc-pasta]', pasta); await p.click('[data-lc-confirmar]'); await espera(900);
  };
  await importar('Certificado da balança 01', daqui(20)); await importar('Alvará de funcionamento', daqui(-3)); await importar('Licença ambiental', daqui(200)); await importar('Contrato sem prazo', 'nao');
  await lancar('dsem0008', 'p-tre'); await lancar('dsem0009', 'p-tre'); await lancar('dsem0017', 'p-tre');
  await p.click('[data-lc-cancelar]'); await p.fill('[data-lc-motivo]', 'Lançado antes de todos assinarem'); await p.click('[data-lc-confirmar-cancelar]'); await espera(700);
  const nova = async (n) => { await ir('pastas'); await p.click('[data-pst-nova]'); await p.fill('[data-pst-nome]', n); await p.click('[data-pst-salvar]'); await espera(400); await p.locator(`tr.pst-linha:has-text("${n}") [data-pst-abrir]`).click(); await p.waitForSelector('[data-pst-aberta]'); await espera(200); };
  await nova('Calibração'); await p.click('[data-pst-arquivar]'); await p.click('[data-pst-confirmar-arquivar]'); await espera(400);
  await nova('Pasta de teste'); await p.click('[data-pst-excluir]'); await p.fill('[data-pst-motivo]', 'Criada só para o teste'); await p.click('[data-pst-confirmar-excluir]'); await espera(400);
  await ir('');
  if (cel) { w = 390; h = 844; } /* o app relê a largura ao recarregar */
  await p.setViewportSize({ width: w, height: h }); await p.reload(); await p.waitForSelector('.wk-main'); await espera(700);
  return { ...a, ir };
}
