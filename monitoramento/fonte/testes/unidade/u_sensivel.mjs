/* v0.7.37 · ITEM 971: o nome do dono não aparece no código, e a montagem para se aparecer (varredura sensível antes de montar).
   A lista de palavras do dono fica FORA do projeto: PALAVRAS=<arquivo>. Sem ela, só a trava é conferida (com uma palavra inventada).
   Escrito ANTES da mudança: na v0.7.36 tem de falhar. */
import { execFileSync, spawnSync } from 'node:child_process'; import fs from 'node:fs'; import path from 'node:path'; import os from 'node:os'; import { teste, confere } from '../_app.mjs';
const RAIZ = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../..');
export default [
  teste('a montagem para quando acha uma palavra do dono', () => {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'mon-')), lista = path.join(tmp, 'palavras.txt'); fs.writeFileSync(lista, 'Leaflet\n'); /* palavra que existe no arquivo */
    const r = spawnSync('python3', ['-I', path.join(RAIZ, 'tools/montar.py'), path.join(tmp, 'saida')], { env: Object.assign({}, process.env, { PALAVRAS: lista }), encoding: 'utf8' });
    confere(r.status !== 0 && /do dono/.test(r.stdout + r.stderr), 'a montagem não parou com a palavra na lista (saída ' + r.status + ')');
    confere(!fs.existsSync(path.join(tmp, 'saida', 'index.html')), 'a montagem parou mas deixou o arquivo montado');
  }),
  teste('nenhuma palavra da lista do dono no código' + (process.env.PALAVRAS && fs.existsSync(process.env.PALAVRAS) ? '' : ' (sem a lista do dono aqui: conferido só com a lista vazia)'), () => {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'mon-')), lista = process.env.PALAVRAS && fs.existsSync(process.env.PALAVRAS) ? process.env.PALAVRAS : path.join(tmp, 'vazia.txt');
    if (!fs.existsSync(lista)) fs.writeFileSync(lista, '');
    const r = spawnSync('python3', ['-I', path.join(RAIZ, 'tools/montar.py'), path.join(tmp, 'saida')], { env: Object.assign({}, process.env, { PALAVRAS: lista }), encoding: 'utf8' });
    confere(r.status === 0, 'a montagem achou palavra do dono: ' + (r.stdout + r.stderr).split('\n').filter(l => /dono/.test(l)).length + ' linha(s)');
  }),
  teste('sem o kit na pasta, a montagem com a lista do dono para com erro (v0.7.39, resposta do dono)', () => {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'mon-')), proj = path.join(tmp, 'proj'), lista = path.join(tmp, 'p.txt'); fs.writeFileSync(lista, 'xyzw\n');
    for (const x of ['src', 'vendor', 'estatico', 'tools', 'ordem.txt']) fs.cpSync(path.join(RAIZ, x), path.join(proj, x), { recursive: true });
    const r = spawnSync('python3', ['-I', path.join(proj, 'tools/montar.py'), path.join(tmp, 'saida')], { env: Object.assign({}, process.env, { PALAVRAS: lista }), encoding: 'utf8' });
    confere(r.status !== 0 && /falta o kit/.test(r.stdout + r.stderr), 'montou sem o kit (saída ' + r.status + ')');
  }),
];
