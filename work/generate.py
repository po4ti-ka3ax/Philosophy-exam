import json,re,difflib,collections
B=json.load(open('work/built.json',encoding='utf-8'))
items,out,dupof=B['items'],B['out'],B['dupof']
exec(open('work/dups.py',encoding='utf-8').read())
D=json.load(open('work/raw.json',encoding='utf-8'))
def ref(s): return f"{'Блок 1' if s[0]=='A' else 'Блок 2'} №{s[1:]} (стр. {items[s]['line']})"
src2id={r['_src']:r['id'] for r in out}
final=[]
for r in out:
    rec={k:r[k] for k in ('id','question','options','correctIndex','topic')}
    if r.get('note'): rec['note']=r['note']
    if r.get('flag'): rec['flag']=r['flag']
    rec['source']=ref(r['_src'])
    if r.get('mergedFrom'): rec['mergedFrom']=[ref(x) for x in r['mergedFrom']]+([f"Блок 3 №{r['_src'][1:]}"] if r['_src'][0]=='B' else [])
    elif r['_src'][0]=='B': rec['mergedFrom']=[f"Блок 3 №{r['_src'][1:]}"]
    final.append(rec)
# Block-3 copies of block-2 items that were themselves merged into a block-1 canonical
for c,l in DUPS.items():
    for d in l:
        if d[0]=='B':
            rec=final[src2id[c]-1]; rec.setdefault('mergedFrom',[]).append(f"Блок 3 №{d[1:]}")
json.dump(final,open('philosophy_questions.json','w',encoding='utf-8'),ensure_ascii=False,indent=2)
topics=list(dict.fromkeys(r['topic'] for r in sorted(final,key=lambda r:r['topic'])))
ts='''// Банк тестовых вопросов по философии — очищенный и дедуплицированный (шаг 1).
// Источник: «БАЗА ТЕСТОВТ для аодготовки на экзамен по Философии рус.pdf.md».
// correctIndex — индекс верного ответа в options (с нуля). Варианты в исходном порядке (верный чаще всего первый) —
// перемешивайте их при показе в приложении.

export type QuestionFlag =
  | 'key_fixed'          // ключ источника исправлен
  | 'key_disputed'       // ключ спорный, принят исторически корректный вариант
  | 'conflict_resolved'  // дубли в источнике имели разные ключи
  | 'ambiguous'          // несколько вариантов можно счесть верными; оставлен ключ источника
  | 'dubious'            // вопрос сомнителен по содержанию
  | 'garbled'            // формулировка в источнике искажена
  | 'truncated'          // текст в источнике обрезан
  | 'corrupted'          // варианты повреждены (фрагменты чужого вопроса)
  | 'reconstructed'      // текст восстановлен по разорванным фрагментам
  | 'cleaned';           // удалён мусор вёрстки

export interface Question {
  id: number;
  question: string;
  options: string[];
  correctIndex: number;
  topic: Topic;
  note?: string;
  flag?: QuestionFlag;
  source: string;        // где канонический вариант находится в исходном файле
  mergedFrom?: string[]; // удалённые дубли, слитые в этот вопрос
}

export const TOPICS = %s as const;
export type Topic = typeof TOPICS[number];

export const QUESTIONS: Question[] = %s;
''' % (json.dumps(topics,ensure_ascii=False,indent=2), json.dumps(final,ensure_ascii=False,indent=2))
open('philosophy_questions.ts','w',encoding='utf-8').write(ts)
print(len(final),len(topics))
