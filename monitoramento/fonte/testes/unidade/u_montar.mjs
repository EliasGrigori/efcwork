/* montar.py: a montagem junta todas as peças, não deixa marca de moldura e carimba a mesma versão no app e no sw.js. */
import { execFileSync } from 'node:child_process'; import fs from 'node:fs'; import path from 'node:path'; import os from 'node:os'; import { teste, confere } from '../_app.mjs';
const RAIZ = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../..');
export default [
  teste('monta sem marca de moldura e com a versão carimbada no sw.js', () => {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'mon-')); execFileSync('python3', ['-I', path.join(RAIZ, 'tools/montar.py'), tmp]);
    const h = fs.readFileSync(path.join(tmp, 'index.html'), 'utf8'), sw = fs.readFileSync(path.join(tmp, 'sw.js'), 'utf8');
    confere(!h.includes('/*@@'), 'sobrou marca de moldura');
    const v = h.match(/const VERSAO = '([0-9.]+)'/)[1]; confere(sw.includes("const VERSAO = 'monitoramento-" + v + "'"), 'sw.js sem a versão ' + v);
    const ordem = fs.readFileSync(path.join(RAIZ, 'ordem.txt'), 'utf8').trim().split('\n').map(l => l.split(' ')[1]);
    const todas = fs.readdirSync(path.join(RAIZ, 'src')).filter(f => f !== 'moldura.html').map(f => 'src/' + f).concat(fs.readdirSync(path.join(RAIZ, 'vendor')).map(f => 'vendor/' + f));
    confere(todas.every(f => ordem.includes(f)) && ordem.length === todas.length, 'peça fora da ordem.txt (revisor da v0.7.35, achado 3)');
    for (const f of ordem) { const pedaco = fs.readFileSync(path.join(RAIZ, f), 'utf8'); confere(h.includes(pedaco), 'a peça ' + f + ' não entrou inteira na montagem'); }
  }),
  teste('dist/ está igual ao que o montar.py gera agora', () => {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'mon-')); execFileSync('python3', ['-I', path.join(RAIZ, 'tools/montar.py'), tmp]);
    for (const f of ['index.html', 'sw.js']) confere(fs.readFileSync(path.join(tmp, f)).equals(fs.readFileSync(path.join(RAIZ, 'dist', f))), f + ' do dist/ está velho: rode o montar.py');
  }),
];
