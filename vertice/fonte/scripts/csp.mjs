/* Vértice Docs v0.6.101 — regra de segurança (CSP) da página, como o Cwork faz desde a v0.6.38 (pendência 7 do pacote de 01/12).
   O endereço eliasgrigori.github.io é comum aos apps da família: a regra corta script de fora, eval, <base> e formulário para fora.
   Script só do próprio site e os pequenos scripts escritos dentro da página, pelo resumo (sha256) de cada um, calculado na montagem:
   se alguém mudar o script de dentro, o resumo muda junto e nada quebra sem aviso. Sem 'unsafe-inline' e sem 'unsafe-eval' no script.
   O resto segue o que o Vértice usa: estilo escrito na página (React e a abertura), fontes do próprio site, imagens em data:, blob: e https: (IMAGEM),
   o trabalhador do Excel em blob:, o PDF dos Documentos externos numa moldura blob: e as molduras de imprimir (about:blank). */
import { createHash } from 'node:crypto';

/** Os scripts escritos dentro da página (sem src). */
export function scriptsDeDentro(html) {
  return [...html.matchAll(/<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/gi)].map((m) => m[1]);
}

export const resumo = (s) => "'sha256-" + createHash('sha256').update(s, 'utf8').digest('base64') + "'";

/** A regra inteira para a página (meta http-equiv). */
export function politicaCsp(html) {
  const scripts = ["'self'", ...scriptsDeDentro(html).map(resumo)];
  return [
    "default-src 'self'",
    'script-src ' + scripts.join(' '),
    "style-src 'self' 'unsafe-inline'",
    "font-src 'self' data:",
    "img-src 'self' data: blob: https:", /* v0.6.246 (V244-S1, aprovado pelo Elias em 24/12): a foto da função IMAGEM, só de endereço seguro */
    "connect-src 'self' data: blob:",
    "frame-src 'self' blob:",
    "worker-src 'self' blob:",
    "manifest-src 'self'",
    "media-src 'self' data: blob:",
    "object-src 'self' blob:",
    "base-uri 'none'",
    "form-action 'self'",
  ].join('; ');
}

/** Põe a regra no lugar de {{CSP}} (o modelo tem de ter o marcador). */
export function comCsp(html) {
  if (!html.includes('{{CSP}}')) throw new Error('index.modelo.html sem o marcador {{CSP}}');
  return html.replace('{{CSP}}', politicaCsp(html.replace('{{CSP}}', '')));
}
