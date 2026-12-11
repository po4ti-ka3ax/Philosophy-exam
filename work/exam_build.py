"""Build exam_questions.json from «Тесты_на экзамен.pdf.md» (130 questions, options А–Е).

Usage: python -X utf8 work/exam_build.py <path-to-md> [out.json]
"""
import json
import re
import sys

SRC = sys.argv[1]
OUT = sys.argv[2] if len(sys.argv) > 2 else 'exam_questions.json'

LETTERS = 'АБСДЕ'  # the source uses Latin-looking "С" for the 3rd option
LETTER_RE = re.compile(r'^([АБСДЕCА-Я])\)\s*(.*)$')

# Correct answers by question number (letter as printed in the source).
KEY = dict(enumerate((
    'А Б Б С Б А С Б С Е Е Б Д А Д С А С А Б '   # 1–20
    'Д Б Д Е Е Д А С Е С Б Е Б Е Д Е А Б Б С '   # 21–40
    'С А С Б Б Б Д А Д Д Б Е А Б А А С Е А Е '   # 41–60
    'С Е С С Д А Б Д Е Б А Б А Б Е Е Д А С Б '   # 61–80
    'Б Д Д Д С Д Д Е А Д С А С С Д Д Б Е С С '   # 81–100
    'С А Е Б А Б Е Д С А Д А С Б А А Б Д А А '   # 101–120
    'Е Б А С Д Д Д А С С'                       # 121–130
).split(), start=1))

TOPIC_RANGES = {
    'Введение в философию и мировоззрение': [1, 2, 3, 4, 5, 6, 23, 24, 25, 26, 27, 28, 29, 30, 31, 124, 125, 126, 127, 130],
    'Казахская и тюркская философия': [7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 22, 48, 49, 50, 51,
                                        76, 77, 79, 80, 81, 82, 83, 84, 85, 86, 101, 103, 104],
    'Философия Древнего Востока (Индия, Китай)': list(range(32, 41)),
    'Античная философия': [41, 42, 43, 44, 45, 46, 47, 52, 53, 54, 55, 56, 57, 117, 118],
    'Средневековая философия (европейская и арабо-мусульманская)': [58, 59, 60, 61, 62, 63, 64, 65, 66, 67, 68,
                                                                    108, 109, 110, 120],
    'Философия Возрождения и Нового времени': [69, 70, 71, 72, 73, 74, 75, 89, 111, 113, 114, 119, 121, 122],
    'Немецкая классическая философия и марксизм': [90, 91, 92, 93, 94, 95, 97, 98, 99, 100, 112, 116, 123],
    'Современная философия': [78, 87, 88, 96, 102, 105, 106, 115],
    'Философия науки, общества и техники': [21, 107, 128, 129],
}
TOPIC = {n: t for t, ns in TOPIC_RANGES.items() for n in ns}

NOTES = {
    6: 'Слово «философ» (любящий мудрость) традиционно приписывают Пифагору.',
    9: 'Бухар жырау — идеолог укрепления единого казахского государства при Абылай хане.',
    11: 'Совесть (ар-ождан) — центральное понятие этики Шакарима.',
    20: 'Учение о совести как основе человечности — главная идея Шакарима («Үш анық»).',
    22: 'В «Үш анық» Шакарим выводит из движения и упорядоченности мира существование Творца.',
    23: 'Аристотель, «Метафизика»: «…и теперь и прежде удивление побуждает людей философствовать».',
    60: 'Слова апостола Павла (Кол. 2:8), на которые опирался Тертуллиан в критике философии.',
    63: 'Аль-Кинди — «философ арабов», первый представитель арабоязычного перипатетизма.',
    67: 'Ф. Энгельс, «Диалектика природы».',
    77: '«Адасқан өмір» — поэма Султанмахмута Торайгырова.',
    79: 'Ответ дан по ключу курса; в других источниках первым знакомство с буддизмом связывают с Шакаримом.',
    104: '«Жеті жарғы» — свод обычного права, принятый при Тауке хане (рубеж XVII–XVIII вв.).',
    113: 'Формула восходит к Спинозе; в этом виде её сформулировали Гегель и Энгельс.',
}

# Text fixes for OCR/typing glitches: (question number, wrong, right).
FIXES = [
    (14, 'невежестве, лени', 'в невежестве, лени'),
    (16, 'Произведение«Китаб', 'Произведение «Китаб'),
    (20, ' <variant>', ''),
    (20, 'Абаю кунанбаеву', 'Абаю Кунанбаеву'),
    (108, 'идеи, существующие «до вещей', 'идеи, существующие «до вещей»'),
    (110, 'Бируни.', 'Бируни'),
    (114, 'Спиноза.', 'Спиноза'),
    (113, 'Р.Декарт.', 'Р. Декарт'),
    (109, 'ибн-Баджа.', 'ибн-Баджа'),
    (30, 'специальный научные', 'специальные научные'),
    (125, 'находиться', 'находится'),
    (97, 'немецкой классический', 'немецкой классической'),
    (11, 'Глубокий философских вывод', 'Глубокий философский вывод'),
    (24, '6 веке', 'VI веке'),
]


def clean(s: str) -> str:
    s = re.sub(r'\s+', ' ', s).strip()
    s = re.sub(r'\s+([:?.,])$', r'\1', s)
    s = s.replace('Aль', 'Аль').replace('X. А.', 'Х. А.')  # Latin look-alikes
    return s


lines = open(SRC, encoding='utf-8').read().splitlines()
qs, cur, target = [], None, None
for raw in lines:
    line = raw.strip()
    if not line or re.fullmatch(r'\d{1,3}', line):  # blank or page number
        continue
    m = re.match(r'^(\d{1,3})\.\s*(.*)$', line)
    if m and (cur is None or int(m.group(1)) == cur['n'] + 1):
        cur = {'n': int(m.group(1)), 'q': m.group(2), 'opts': []}
        qs.append(cur)
        target = 'q'
        continue
    m = re.match(r'^([АБСДЕC])\)\s*(.*)$', line)
    if m and cur is not None:
        cur['opts'].append(m.group(2))
        target = 'o'
        continue
    # continuation line
    if target == 'q':
        cur['q'] += ' ' + line
    else:
        cur['opts'][-1] += ' ' + line

assert len(qs) == 130, len(qs)
out = []
for q in qs:
    n = q['n']
    text, opts = clean(q['q']), [clean(o) for o in q['opts']]
    for fn, a, b in FIXES:
        if fn == n:
            hit = a in text or any(a in o for o in opts)
            assert hit, (n, a)
            text = text.replace(a, b)
            opts = [o.replace(a, b) for o in opts]
    assert len(opts) == 5, (n, opts)
    item = {
        'id': n,
        'question': text,
        'options': opts,
        'correctIndex': LETTERS.index(KEY[n]),
        'topic': TOPIC[n],
    }
    if n in NOTES:
        item['note'] = NOTES[n]
    out.append(item)

json.dump(out, open(OUT, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
from collections import Counter
print('questions:', len(out))
for t, c in Counter(q['topic'] for q in out).most_common():
    print(f'  {c:3d}  {t}')
