import sys, json, re
import xml.etree.ElementTree as ET
A='{http://schemas.openxmlformats.org/drawingml/2006/main}'
raiz=ET.parse(sys.argv[1]).getroot()
out={}
def num_or(s):
    try: return int(s)
    except: return s
for sh in raiz:
    nome=sh.tag
    d={}
    av=sh.find(A+'avLst'); gd=sh.find(A+'gdLst'); pl=sh.find(A+'pathLst'); rc=sh.find(A+'rect')
    if av is not None and len(av): d['a']=[[g.get('name'), g.get('fmla')] for g in av]
    if gd is not None and len(gd): d['g']=[[g.get('name'), g.get('fmla')] for g in gd]
    ps=[]
    for p in (pl if pl is not None else []):
        q={}
        if p.get('w'): q['w']=int(p.get('w'))
        if p.get('h'): q['h']=int(p.get('h'))
        if p.get('fill'): q['f']=p.get('fill')
        if p.get('stroke')=='false': q['s']=0
        c=[]
        for e in p:
            t=e.tag.replace(A,'')
            pts=[[num_or(pt.get('x')),num_or(pt.get('y'))] for pt in e.findall(A+'pt')]
            if t=='moveTo': c.append(['M']+pts[0])
            elif t=='lnTo': c.append(['L']+pts[0])
            elif t=='arcTo': c.append(['A',num_or(e.get('wR')),num_or(e.get('hR')),num_or(e.get('stAng')),num_or(e.get('swAng'))])
            elif t=='quadBezTo': c.append(['Q']+pts[0]+pts[1])
            elif t=='cubicBezTo': c.append(['C']+pts[0]+pts[1]+pts[2])
            elif t=='close': c.append(['Z'])
        q['c']=c; ps.append(q)
    d['p']=ps
    if rc is not None: d['r']=[num_or(rc.get(k)) for k in ('l','t','r','b')]
    out[nome]=d
s=json.dumps(out,separators=(',',':'),ensure_ascii=False)
open(sys.argv[2],'w').write(s)
print(len(out), len(s))
