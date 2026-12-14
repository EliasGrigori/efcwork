"""Lê a saída da varredura sensível e devolve cada achado sem o número da linha e com o texto trocado por um resumo (sha1),
para comparar versões sem guardar no projeto o texto achado (que pode ser o nome do dono)."""
import re, hashlib, sys
def achados(texto):
    out = []
    for m in re.finditer(r'^\s+\[([^\]]+)\]\s+(\S+?):\d+\s+(.*)$', texto, re.M):
        out.append(m.group(1) + '|' + m.group(2) + '|' + hashlib.sha1(m.group(3).strip().encode()).hexdigest()[:12])
    return sorted(out)
if __name__ == '__main__':
    print('\n'.join(achados(open(sys.argv[1], encoding='utf-8').read())))
