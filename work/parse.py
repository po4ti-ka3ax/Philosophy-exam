import re, json
L=open('src.md',encoding='utf-8').read().split('\n')
def ws(s): return re.sub(r'\s+',' ',s).strip()
def parse(lines, start, qre, ore, block):
    items=[]; cur=None; last=None
    for i,l in enumerate(lines):
        ln=start+i+1
        s=l.rstrip()
        if not s.strip(): continue
        m=re.match(qre,s)
        if m:
            cur={'block':block,'line':ln,'q':m.groupdict().get('q',m.group(1)),'opts':[], 'num':m.groupdict().get('n')}
            items.append(cur); last='q'; continue
        m=re.match(ore,s)
        if m and cur is not None:
            cur['opts'].append(m.group(1)); last='o'; continue
        if cur is None: continue
        # continuation
        if last=='q': cur['q']+=' '+s.strip()
        else: cur['opts'][-1]+=' '+s.strip()
    for it in items:
        new=[]
        for o in it['opts']: new+=re.split(r'\s*(?:вариант ответа|ВАРИАНТЫ ОТВЕТА)\s*',o)
        it['opts']=[x for x in new if x.strip()]
        it['q']=ws(it['q']); it['opts']=[ws(o) for o in it['opts']]
    return items
CB=next(i for i,l in enumerate(L) if l.startswith('1. Академическая'))
A1=parse(L[5:3741],5,r'^\s*Вопрос\s*(.*)$',r'^\s*вариант ответа\s*(.*)$','A')
A2=parse(L[3741:CB],3741,r'^\s*ВОПРОС\s*(.*)$',r'^\s*ВАРИАНТЫ ОТВЕТА\s*(.*)$','B')
B=parse(L[CB:],CB,r'^\s*(?P<n>\d+)\.\s*(?P<q>.*)$',r'^\s*[a-eа-д]\)\s*(.*)$','C')
# fix group for B (two groups)
for it in B: pass
json.dump({'A':A1,'B':A2,'C':B},open('work/raw.json','w',encoding='utf-8'),ensure_ascii=False,indent=0)
for name,X in (('A',A1),('B',A2),('C',B)):
    bad=[(x['line'],len(x['opts'])) for x in X if len(x['opts'])!=5 or any(not o for o in x['opts']) or not x['q']]
    print(name,len(X),'bad:',bad)
