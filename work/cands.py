import json,re,difflib,itertools
D=json.load(open('work/raw.json',encoding='utf-8'))
def n(s): return re.sub(r'[^а-яёa-z0-9 ]','',re.sub(r'\s+',' ',s.lower().replace('ё','е'))).strip()
items=[('A%d'%(i+1),x) for i,x in enumerate(D['A'])]+[('B%d'%(i+1),x) for i,x in enumerate(D['B'])]
out=[]
for (ia,a),(ib,b) in itertools.combinations(items,2):
    qa,qb=n(a['q']),n(b['q'])
    qr=difflib.SequenceMatcher(None,qa,qb).ratio()
    ka,kb=n(a['opts'][0]),n(b['opts'][0])
    oa,ob=set(map(n,a['opts'])),set(map(n,b['opts']))
    ov=len(oa&ob)
    if qr>=0.6 or (ka==kb and len(ka)>3 and qr>=0.35) or ov>=3:
        out.append((round(qr,2),ov,ka==kb,ia,ib))
out.sort(key=lambda x:(-x[0],-x[1]))
print(len(out))
with open('work/cands.txt','w',encoding='utf-8') as f:
    for qr,ov,kk,ia,ib in out:
        a=dict(items)[ia]; b=dict(items)[ib]
        f.write(f"## {ia}~{ib} q={qr} ov={ov} keySame={kk}\n  {ia}: {a['q']} | {' / '.join(a['opts'])}\n  {ib}: {b['q']} | {' / '.join(b['opts'])}\n")
