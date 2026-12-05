import json,re
exec(open('work/dups.py',encoding='utf-8').read())
exec(open('work/overrides.py',encoding='utf-8').read())
exec(open('work/topics.py',encoding='utf-8').read())
D=json.load(open('work/raw.json',encoding='utf-8'))
LAT2CYR=str.maketrans('AaBCcEeHKMOoPpTXxy','АаВСсЕеНКМОоРрТХху')
def fixmixed(s):
    def f(m):
        w=m.group(0)
        if re.search('[а-яёА-ЯЁ]',w) and re.search('[A-Za-z]',w): return w.translate(LAT2CYR)
        return w
    s=re.sub(r'[A-Za-zА-Яа-яЁё]+',f,s)
    s=re.sub(r'\bX\.(?= ?А\.)','Х.',s)  # X. А. Яссауи
    return s
def norm(s,opt=False):
    s=re.sub(r'\s+',' ',s).strip()
    s=fixmixed(s)
    s=s.replace('–','–')
    s=re.sub(r'\b([Аа]ль|[Ии]бн)\s*[–-]\s*',lambda m:m.group(1)+'-',s)
    s=re.sub(r'\s+([,;:?!.])',r'\1',s)
    s=re.sub(r'[“"]\s*([^"“”]*?)\s*[”"]',r'«\1»',s); s=re.sub(r'«\s+','«',s); s=re.sub(r'\s+»','»',s); s=re.sub(r'(\w)«',r'\1 «',s); s=re.sub(r'»(\w)',r'» \1',s)
    s=re.sub(r'(\w+[ео])- ([а-яё])',r'\1-\2',s)
    s=re.sub(r'(\w)- (\w)',r'\1 — \2',s); s=re.sub(r'(\w) -(\w)',r'\1 — \2',s)
    s=re.sub(r'(\d)(тыс|книг|в\b)',r'\1 \2',s)
    s=re.sub(r'Ж\.\s*-\s*П\.','Ж.-П.',s)
    s=re.sub(r'([А-ЯЁ])\.([А-ЯЁ][а-яё])',r'\1. \2',s)  # К.Маркс -> К. Маркс
    s=re.sub(r'([А-ЯЁ])\.([А-ЯЁ])\.([А-ЯЁ][а-яё])',r'\1. \2. \3',s)
    s=re.sub(r'\b([А-ЯЁ]) ([А-ЯЁ][а-яё]{2,})',lambda m:m.group(0) if not opt else m.group(0),s)
    if opt:
        s=re.sub(r'[;,:]+$','',s).strip()
        if s.endswith('.') and not re.search(r'([А-ЯЁA-Z]|н\.\s?э|вв?|г|др|т\.\s?[дп])\.$',s): s=s[:-1].strip()
        s=re.sub(r'^\s*[-–—]\s*','',s)
    return s
GLOBAL={'настройкой':'надстройкой','пароцесс':'процесс','перекционизм':'перфекционизм','Аксеологическая':'Аксиологическая',
 'малекулярный':'молекулярный','че6ловеческого':'человеческого','кахдый':'каждый','соединнить':'соединить','Пифгора':'Пифагора',
 'религиозой':'религиозной','оцтов':'отцов','вражденные':'врожденные','Отталкование':'Отталкивание','абсолютого':'абсолютного',
 'истинны в прагматизме':'истины в прагматизме','Шопенгауера':'Шопенгауэра','Хайдегер':'Хайдеггер','космоценризм':'космоцентризм',
 'Декоративнок':'Декоративное','Дунс Скотт':'Дунс Скот','Кентеберийский':'Кентерберийский','Лаоцзы':'Лао-цзы','Лао-Цзи':'Лао-цзы',
 'ГуаньЧжун':'Гуань Чжун','МаркАврелий':'Марк Аврелий','АльБируни':'Аль-Бируни','Р Декарт':'Р. Декарт','Ф Бэкон':'Ф. Бэкон','Т Гоббс':'Т. Гоббс','Г Лейбниц':'Г. Лейбниц','Дж Локк':'Дж. Локк',
 'Ыбраю':'Ыбыраю','Шакариму Кудайбердиеву':'Шакариму Кудайбердиеву','ввс философских':'вв. с философских','введеные':'введённые','использованные И. Кантом':'использованное И. Кантом',
 'Основные представитель':'Основной представитель','находиться воображение':'находится воображение','высшей ценность является':'высшей ценностью является',
 'Исторический тип мировоззрение':'Исторический тип мировоззрения','утверждавщий':'утверждавший','провляется':'проявляется','Метод теоретического познание':'Метод теоретического познания',
 'Ж. П. Сартр':'Ж.-П. Сартр','Ж.П.Сартр':'Ж.-П. Сартр','Ж.П. Сартр':'Ж.-П. Сартр','С-П. Сартр':'Ж.-П. Сартр','Ж-П. Сартр':'Ж.-П. Сартр','Сартр Ж..-П.':'Ж.-П. Сартр','Ж. -П. Сартр':'Ж.-П. Сартр',
 'Ч.Г.Спенсер':'Г. Спенсер','Ч. Г. Спенсер':'Г. Спенсер','Ибн -Халдун':'Ибн-Халдун','Ибн –Халдун':'Ибн-Халдун','ХVIII':'XVIII','ХIХ':'XIX','ХХ':'XX','ХХІ':'XXI','ХУШ':'XVIII','XXвек':'XX века','сверх - я':'сверх-Я','Асан — Кайгы':'Асан-Кайгы','Тейяра — де-Шардена':'Тейяра де Шардена','сверх я»':'«сверх-я»','«до вещей':'«до вещей»','«Мысли':'«Мысли»','17 в':'XVII в.','14 в':'XIV в.','20 в':'XX в.','1 тыс.до':'1 тыс. до','тыс.н.э.':'тыс. н.э.','-:':':',
 'Зенон Китийского':'Зенон Китийский','Фома Аквинский,':'Фома Аквинский','Шан цзю ньшу':'Шан цзюнь шу','Лунь-уй':'Лунь-юй','Ф. Шопенгауэр':'А. Шопенгауэр',
}
def gfix(s):
    for a,b in GLOBAL.items(): s=s.replace(a,b)
    return s
items={}
for p in 'AB':
    for i,x in enumerate(D[p]):
        id_=f'{p}{i+1}'
        items[id_]=dict(src=id_,line=x['line'],q=x['q'],opts=list(x['opts']),key=0,raw_q=x['q'],raw_opts=list(x['opts']))
for id_,it in items.items():
    o=O.get(id_,{})
    if 'q' in o: it['q']=o['q']
    if 'opts' in o: it['opts']=list(o['opts'])
    for k,v in o.get('opt',{}).items(): it['opts'][k]=v
    if 'key' in o: it['key']=o['key']
    it['q']=gfix(norm(it['q'])); it['opts']=[gfix(norm(x,True)) for x in it['opts']]
    it['note']=o.get('note'); it['flag']=o.get('flag')
    assert len(it['opts'])==5,(id_,it['opts'])
dupof={d:c for c,l in DUPS.items() for d in l}
canon=[k for k in items if k not in dupof]
# order: A then B by source order
out=[]
for n,id_ in enumerate(canon,1):
    it=items[id_]
    rec=dict(id=n,question=it['q'],options=it['opts'],correctIndex=it['key'],topic=topic_of(id_,it),source=f"{'Блок 1' if id_[0]=='A' else 'Блок 2'}, №{id_[1:]}, строка {it['line']}")
    if DUPS.get(id_): rec['mergedFrom']=DUPS[id_]
    if it['note']: rec['note']=it['note']
    if it['flag']: rec['flag']=it['flag']
    rec['_src']=id_
    out.append(rec)
json.dump(dict(items=items,out=out,dupof=dupof),open('work/built.json','w',encoding='utf-8'),ensure_ascii=False,indent=1)
print(len(out))
