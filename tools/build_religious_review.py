"""Builds docs/religious-review.html, the sheet a qualified reviewer fills in.

Input: a JSON dump of the lessons, taken from the running site (browser console):
  copy(JSON.stringify(JameaReview()))   ->  save it as review.json
Usage: python -X utf8 tools/build_religious_review.py review.json
"""
import html, json, os, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
# Where each story comes from, for the reviewer to check against.
SOURCES = {
    'p1': 'البقرة 31–37، العنكبوت 14–15، هود 37–48', 'p2': 'الأنبياء 57–69، البقرة 127؛ زمزم: صحيح البخاري',
    'p3': 'سورة يوسف، الأنبياء 87–88', 'p4': 'الشعراء 61–67، آل عمران 45–49، مريم 29–30',
    's1': 'كتب السيرة (ابن هشام)', 's2': 'رعي الغنم: صحيح البخاري؛ الحجر الأسود: مسند أحمد وكتب السيرة',
    's3': 'صحيح البخاري، كتاب بدء الوحي', 's4': 'صحيح البخاري، باب هجرة النبي ﷺ؛ التوبة 40', 's5': 'صحيح البخاري، كتاب المغازي؛ كتب السيرة',
}
esc = html.escape


def main(path):
    data = json.load(open(path, encoding='utf-8'))
    out, n = [], 0
    for part in data:
        out.append(f'<h2>{esc(part["title"])}</h2>')
        for lesson in part['lessons']:
            src = SOURCES.get(lesson['id'], '')
            out.append(f'<h3>{esc(lesson["title"])}</h3>' + (f'<p class="src">للمقارنة: {esc(src)}</p>' if src else ''))
            out.append('<table><thead><tr><th>م</th><th>النص كما يظهر للطفل</th><th>صحيح</th><th>يُعدَّل</th><th>التعديل المقترح</th></tr></thead><tbody>')
            for row in lesson['rows']:
                n += 1
                out.append(f'<tr><td>{n}</td><td>{esc(row)}</td><td class="b">☐</td><td class="b">☐</td><td></td></tr>')
            out.append('</tbody></table>')
    page = f'''<!DOCTYPE html>
<html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>كشف المراجعة الشرعية · جامع</title>
<style>
body{{max-width:1000px;margin:0 auto;padding:24px;font:17px/1.9 Tajawal,"Segoe UI",Arial,sans-serif;color:#1b2a24;background:#fff}}
h1{{font-size:28px;margin:0 0 8px}} h2{{margin:36px 0 8px;padding-bottom:6px;border-bottom:3px solid #047857;font-size:23px}} h3{{margin:22px 0 4px;font-size:19px}}
.src{{margin:0 0 6px;color:#4b5f57}} table{{width:100%;border-collapse:collapse}} th,td{{border:1px solid #b9c8c1;padding:7px 10px;text-align:right;vertical-align:top}}
th{{background:#e9f5f0;font-size:15px}} td:first-child{{width:36px;text-align:center}} .b{{width:52px;text-align:center;font-size:21px;line-height:1.4}} td:last-child{{width:27%}}
tr{{break-inside:avoid}} h2,h3{{break-after:avoid}} .sign{{margin-top:40px}} @media print{{body{{padding:0;font-size:12pt}} thead{{display:table-header-group}}}}
</style></head><body>
<h1>كشف المراجعة الشرعية لمحتوى «جامع»</h1>
<p>محتوى للأطفال من 4 إلى 12 سنة. نرجو وضع علامة أمام كل بند، وكتابة التعديل إن وُجد. عدد البنود: {n}.</p>
<p>نص السور منقول آليًا من مصحف تنزيل بالرسم العثماني، فلا يحتاج إلى مراجعة هنا. المطلوب مراجعة المعاني المبسّطة، والأذكار والأحاديث وتخريجها، والسيرة، وصيغة الأسئلة. في بنود الأسئلة، الجواب المعتمد في الموقع هو المكتوب بعد «الجواب».</p>
{''.join(out)}
<p class="sign">اسم المراجع: ........................................ &nbsp; التاريخ: .................... &nbsp; التوقيع: ....................</p>
</body></html>'''
    with open(os.path.join(ROOT, 'docs', 'religious-review.html'), 'w', encoding='utf-8') as f:
        f.write(page)
    print(n, 'items')


main(sys.argv[1])
