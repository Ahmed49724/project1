"""Checks the teaching content against facts, not opinions.

    python -X utf8 tools/check_content.py

1. Every ayah in the lessons is letter for letter the reference text (Tanzil "simple",
   read from api.alquran.cloud and kept in memory only), and its vowels agree with it.
2. quran-data.js has every ayah of al-Fatiha and Juz 'Amma.
3. Every practice word of a letter holds that letter and uses only letters already learned.
"""
import json, os, re, sys, unicodedata, urllib.request

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
read = lambda p: open(os.path.join(ROOT, p), encoding='utf-8').read()
bad = []

letters = lambda s: re.sub('[^ء-ي ]', '', s.replace('ٱ', 'ا').replace('ـ', '')).strip()
def vowels(word):
    """Letters with their vowels; sukun, dagger alif, joining shadda and mushaf signs left out."""
    word = unicodedata.normalize('NFC', word.replace('ٱ', 'ا').replace('ـ', ''))
    pairs = re.findall('([ء-ي])([ً-ٰٟ]*)', word)
    out = []
    for i, (l, marks) in enumerate(pairs):
        marks = set(marks) - {'ْ', 'ٰ', 'ٓ'}
        if i == 0: marks -= {'ّ'}
        if l in 'اى' and out and out[-1][1] == '': marks -= {'ً'}
        out.append((l, ''.join(sorted(marks))))
    return out

data = json.load(urllib.request.urlopen('https://api.alquran.cloud/v1/quran/quran-simple', timeout=60))['data']['surahs']
ref, words_ref = {}, []
for s in data:
    for a in s['ayahs']:
        t = a['text'].replace('\ufeff', '').split()
        if a['numberInSurah'] == 1 and s['number'] not in (1, 9): t = t[4:]
        ref[s['number'], a['numberInSurah']] = t
order = sorted(ref)
flat, where = [], []
for k in order:
    for w in filter(letters, ref[k]): flat.append(letters(w)); words_ref.append(w); where.append(k)
index = {}
for i, w in enumerate(flat): index.setdefault(w, []).append(i)

def check(text, label):
    ws = [w for w in re.sub('[﴿﴾۝۞ۖ-ۜ]|[٠-٩0-9]+|\\.\\.\\.|…', ' ', text).split() if letters(w)]
    if not ws: return
    want = [letters(w) for w in ws]
    hits = [i for i in index.get(want[0], []) if flat[i:i + len(want)] == want]
    if not hits:
        def run(i): return next((j for j, w in enumerate(want) if flat[i + j:i + j + 1] != [w]), len(want))
        i = max(index.get(want[0], [0]), key=run); j = run(i)
        bad.append(f'{label}: not found in the Quran: {text}\n    stops at «{ws[j]}», reference {where[i + j]} has «{words_ref[i + j]}»'); return
    def diff(i): return [(w, words_ref[i + j]) for j, w in enumerate(ws) if vowels(w) != vowels(words_ref[i + j])]
    best = min(hits, key=lambda i: len(diff(i)))
    for mine, theirs in diff(best): bad.append(f'{label}: vowels {mine} / reference {theirs}  {where[best]}')
    return where[best]

main = read('src/scripts/main.js')
found = [check(m, 'main.js') for m in re.findall('﴿[^﴾]*﴾', main)]
print('ayahs in lessons:', len(found))
i = main.find('PUZZLE_AYAHS')
if i >= 0:
    block = main[i:main.index('];', i)]
    texts = [x for x in re.findall(r"""['"`]([^'"`]{12,})['"`]""", block) if re.search('[َُِ]', x)]
    for x in texts: check(x, 'puzzle')
    print('puzzle ayahs:', len(texts))

q = json.loads(re.search(r'JAMEA_QURAN = (\{.*\});', read('src/scripts/quran-data.js'), re.S)[1])
for s, ayahs in q['text'].items():
    total = sum(1 for k in order if k[0] == int(s))
    if len(ayahs) != total: bad.append(f'surah {s}: {len(ayahs)} of {total} ayahs')
for name, rows in q['tajweed'].items():
    for text, s, a in rows:
        if letters(text) not in letters(' '.join(ref[s, a])): bad.append(f'tajweed {name}: {text} is not in {s}:{a}')
print('surahs:', len(q['text']))

bank = read('src/scripts/arabic-content.js')
abc = 'أبتثجحخدذرزسشصضطظعغفقكلمنهوي'
same = str.maketrans('إآاؤئءةى', 'أأأأأأتي')
n = 0
for i, l in enumerate(abc):
    w = re.search(r"^    '%sـ?': \['([^']*)'" % l, bank, re.M)
    if not w: bad.append(f'letter {l}: words not found'); continue
    for word in re.findall('[ء-ٰي]+', w[1]):
        plain = letters(word).translate(same); n += 1
        if l not in plain: bad.append(f'letter {l}: {word} does not hold it')
        extra = set(plain) - set(abc[:i + 1]) - {'أ', 'و'}
        if extra: bad.append(f'letter {l}: {word} uses {extra}')
print('practice words:', n)
print('\n'.join(dict.fromkeys(bad)) or 'ALL OK')
sys.exit(bool(bad))
