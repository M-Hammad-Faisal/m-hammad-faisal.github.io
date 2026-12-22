"""Builds index.html (English) and ur/index.html (Urdu). Edit text here, then run: python3 build.py"""
import json, html, pathlib

ROOT = pathlib.Path(__file__).parent
BASE = 'https://m-hammad-faisal.github.io/id-stamp/'
SOURCE = 'https://github.com/M-Hammad-Faisal/m-hammad-faisal.github.io/tree/master/id-stamp'

EN = dict(
  lang='en', dir='ltr', path='', locale='en-GB',
  title='ID Stamp: watermark your CNIC or ID copy before sharing',
  desc='Free tool to watermark a CNIC, passport or ID card copy and black out details before you share it. Runs on your phone. Your photo is never uploaded.',
  h1='Watermark your ID copy before you share it',
  intro='Your photo stays on this device. Nothing is uploaded.',
  front='1. Front of your ID', back='Back (optional)',
  who='2. Who is this copy for?', who_ph='XYZ Rentals',
  purposes=['Rent', 'SIM', 'Job', 'Bank'],
  strength='Stamp strength', size='Stamp size',
  redact='3. To hide details, tap the button and drag on the image. Drag a box to move it, or its white corner to resize.',
  adjust='Adjust the stamp', restart='Start over',
  addbox='Add black box', cancelbox='Done with boxes', zoomin='Zoom in to check', zoomout='Zoom out',
  undo='Remove last box', save='Download', share='Share',
  note='A stamp makes misuse harder. It cannot make it impossible. Check the image before you send it.',
  stamp='Only for {who}', err_open='Could not open this file. Use a JPG or PNG photo, or a screenshot of it.',
  err_who='Write who this copy is for first.', err_share='Sharing failed. Use Download.',
  why_h='Why use ID Stamp?',
  why=['A plain copy of your ID does not say who you gave it to or why. A stamped copy does.',
       'You can hide details the other person does not need.',
       'It is free, needs no account and works offline after your first visit.'],
  how_h='How to use it',
  how=['Choose a photo of the front of your ID, and the back if needed.', 'Write who it is for and pick a purpose.',
       'Black out anything they do not need.', 'Zoom in to check, then download or share.'],
  faq_h='Questions and answers',
  faq=[('Is my ID photo uploaded anywhere?', 'No. The image is processed in your browser and is not sent to any server by this tool.'),
       ('Can someone remove the black box?', 'Not from the file you download or share. The hidden pixels are replaced with black. Your original photo is unchanged, so send the stamped copy.'),
       ('Can someone remove the stamp?', 'A determined person can, with editing or AI tools. The stamp discourages casual reuse and shows who the copy was meant for.'),
       ('Will every office accept a stamped or blacked-out copy?', 'No promise. Ask the recipient what they need to see, and do not hide details they are required to check.'),
       ('Does it work without internet?', 'Yes, after you have opened it once online. You can also add it to your home screen.'),
       ('What files can I use?', 'JPG and PNG photos and screenshots. PDF files are not supported.')],
  source='Source code',
)

UR = dict(
  lang='ur', dir='rtl', path='ur/', locale='ur-PK',
  title='آئی ڈی سٹیمپ: شناختی کارڈ کی کاپی بھیجنے سے پہلے مہر لگائیں',
  desc='شناختی کارڈ یا پاسپورٹ کی کاپی پر مہر لگانے اور تفصیلات چھپانے کا مفت ٹول۔ آپ کی تصویر کہیں اپلوڈ نہیں ہوتی۔',
  h1='شناختی کارڈ کی کاپی دینے سے پہلے اس پر مہر لگائیں',
  intro='آپ کی تصویر اسی فون پر رہتی ہے، کہیں اپلوڈ نہیں ہوتی۔',
  front='۱۔ شناختی کارڈ کا سامنے والا حصہ', back='پچھلا حصہ (اختیاری)',
  who='۲۔ یہ کاپی کس کے لیے ہے؟', who_ph='مثلاً مالک مکان کا نام',
  purposes=['کرایہ', 'سم', 'نوکری', 'بینک'],
  strength='مہر کتنی گہری ہو', size='مہر کا سائز',
  redact='۳۔ تفصیل چھپانے کے لیے بٹن دبائیں اور تصویر پر انگلی گھسیٹیں۔ خانہ ہلانے کے لیے اسے گھسیٹیں، سائز بدلنے کے لیے اس کا سفید کونا۔',
  adjust='مہر کی ترتیب', restart='دوبارہ شروع کریں',
  addbox='کالا خانہ لگائیں', cancelbox='خانے مکمل', zoomin='بڑا کر کے دیکھیں', zoomout='چھوٹا کریں',
  undo='آخری خانہ ہٹائیں', save='ڈاؤن لوڈ کریں', share='بھیجیں',
  note='مہر غلط استعمال کو مشکل بناتی ہے، ناممکن نہیں۔ بھیجنے سے پہلے تصویر دیکھ لیں۔',
  stamp='صرف {who} کے لیے', err_open='یہ فائل نہیں کھل سکی۔ JPG یا PNG تصویر یا اسکرین شاٹ استعمال کریں۔',
  err_who='پہلے لکھیں کہ یہ کاپی کس کے لیے ہے۔', err_share='بھیجا نہیں جا سکا۔ ڈاؤن لوڈ کریں۔',
  why_h='آئی ڈی سٹیمپ کیوں استعمال کریں؟',
  why=['سادہ کاپی سے پتا نہیں چلتا کہ آپ نے وہ کس کو اور کیوں دی تھی۔ مہر والی کاپی سے پتا چلتا ہے۔',
       'جو تفصیل سامنے والے کو نہیں چاہیے، آپ اسے چھپا سکتے ہیں۔',
       'یہ مفت ہے، اکاؤنٹ کی ضرورت نہیں، اور پہلی بار کھولنے کے بعد انٹرنیٹ کے بغیر بھی چلتا ہے۔'],
  how_h='استعمال کا طریقہ',
  how=['شناختی کارڈ کے سامنے والے حصے کی تصویر چنیں، اور ضرورت ہو تو پچھلے حصے کی بھی۔', 'لکھیں کہ کاپی کس کے لیے ہے اور مقصد چنیں۔',
       'غیر ضروری تفصیل پر کالا خانہ لگائیں۔', 'بڑا کر کے دیکھیں، پھر ڈاؤن لوڈ کریں یا بھیجیں۔'],
  faq_h='سوال و جواب',
  faq=[('کیا میری تصویر کہیں اپلوڈ ہوتی ہے؟', 'نہیں۔ تصویر آپ کے براؤزر میں ہی تیار ہوتی ہے۔ یہ ٹول اسے کسی سرور پر نہیں بھیجتا۔'),
       ('کیا کوئی کالا خانہ ہٹا سکتا ہے؟', 'ڈاؤن لوڈ کی ہوئی یا بھیجی ہوئی فائل سے نہیں۔ چھپے ہوئے حصے کی جگہ کالا رنگ آ جاتا ہے۔ آپ کی اصل تصویر ویسی ہی رہتی ہے، اس لیے مہر والی کاپی بھیجیں۔'),
       ('کیا کوئی مہر مٹا سکتا ہے؟', 'اگر کوئی ٹھان لے تو ایڈیٹنگ یا AI ٹولز سے مٹا سکتا ہے۔ مہر عام غلط استعمال کو روکتی ہے اور بتاتی ہے کہ کاپی کس کے لیے تھی۔'),
       ('کیا ہر دفتر ایسی کاپی قبول کرے گا؟', 'اس کی ضمانت نہیں۔ پہلے پوچھ لیں کہ انہیں کیا دیکھنا ہے، اور ضروری تفصیل مت چھپائیں۔'),
       ('کیا یہ انٹرنیٹ کے بغیر چلتا ہے؟', 'جی ہاں، ایک بار انٹرنیٹ کے ساتھ کھولنے کے بعد۔ آپ اسے ہوم اسکرین پر بھی لگا سکتے ہیں۔'),
       ('کون سی فائلیں چلتی ہیں؟', 'JPG اور PNG تصاویر اور اسکرین شاٹ۔ PDF فائل نہیں چلتی۔')],
  source='سورس کوڈ',
)

def page(t):
    e = html.escape
    up = '../' if t['path'] else ''
    url = BASE + t['path']
    ld = json.dumps({'@context': 'https://schema.org', '@graph': [
        {'@type': 'WebApplication', 'name': 'ID Stamp', 'url': url, 'description': t['desc'], 'inLanguage': t['lang'],
         'applicationCategory': 'UtilitiesApplication', 'operatingSystem': 'Any', 'offers': {'@type': 'Offer', 'price': '0', 'priceCurrency': 'PKR'}},
        {'@type': 'FAQPage', 'inLanguage': t['lang'], 'mainEntity': [
            {'@type': 'Question', 'name': q, 'acceptedAnswer': {'@type': 'Answer', 'text': a}} for q, a in t['faq']]}]},
        ensure_ascii=False).replace('<', '\\u003c')
    strings = json.dumps({k: t[k] for k in ('locale', 'dir', 'stamp', 'addbox', 'cancelbox', 'zoomin', 'zoomout', 'err_open', 'err_who', 'err_share')}, ensure_ascii=False).replace('<', '\\u003c')
    li = lambda items: ''.join(f'<li>{e(i)}</li>' for i in items)
    chips = ''.join(f'<button type="button" aria-pressed="false">{e(p)}</button>' for p in t['purposes'])
    faq = ''.join(f'<details><summary>{e(q)}</summary><p>{e(a)}</p></details>' for q, a in t['faq'])
    switch = ''.join(
        f'<a href="{href}" lang="{code}" hreflang="{code}"' + (' aria-current="page"' if code == t['lang'] else '') + f'>{label}</a>'
        for code, label, href in (('en', 'English', up or './'), ('ur', 'اردو', 'index.html' if t['path'] else 'ur/')))
    return f'''<!doctype html>
<html lang="{t['lang']}" dir="{t['dir']}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self' blob: data:; worker-src 'self'; manifest-src 'self'; connect-src 'none'; form-action 'none'; base-uri 'none'">
<title>{e(t['title'])}</title>
<meta name="description" content="{e(t['desc'])}">
<link rel="canonical" href="{url}">
<link rel="alternate" hreflang="en" href="{BASE}">
<link rel="alternate" hreflang="ur" href="{BASE}ur/">
<link rel="alternate" hreflang="x-default" href="{BASE}">
<meta property="og:type" content="website">
<meta property="og:title" content="{e(t['title'])}">
<meta property="og:description" content="{e(t['desc'])}">
<meta property="og:url" content="{url}">
<meta property="og:image" content="{BASE}icon-512.png">
<link rel="manifest" href="{up}manifest.webmanifest">
<link rel="icon" href="{up}icon-192.png">
<link rel="apple-touch-icon" href="{up}icon-192.png">
<meta name="theme-color" content="#b00020">
<link rel="stylesheet" href="{up}style.css">
<script type="application/ld+json">{ld}</script>
</head>
<body>
<nav><strong>ID Stamp</strong><span>{switch}</span></nav>
<h1>{e(t['h1'])}</h1>
<p class="note">{e(t['intro'])}</p>
<label for="file">{e(t['front'])}</label>
<input id="file" type="file" accept="image/*">
<label for="back">{e(t['back'])}</label>
<input id="back" type="file" accept="image/*">
<p id="error" role="alert"></p>
<label for="who">{e(t['who'])}</label>
<input id="who" type="text" dir="auto" maxlength="80" placeholder="{e(t['who_ph'])}">
<div id="purposes">{chips}</div>
<details><summary>{e(t['adjust'])}</summary>
<label for="strength">{e(t['strength'])}</label>
<input id="strength" type="range" min="20" max="80" value="45">
<label for="size">{e(t['size'])}</label>
<input id="size" type="range" min="20" max="50" value="32">
</details>
<div id="editor" hidden>
<p><strong>{e(t['redact'])}</strong></p>
<button id="box" type="button" aria-pressed="false">{e(t['addbox'])}</button>
<button id="zoom" type="button" aria-pressed="false">{e(t['zoomin'])}</button>
<div id="view" dir="ltr"><canvas id="canvas"></canvas></div>
<button id="undo" type="button">{e(t['undo'])}</button>
<button id="save" type="button">{e(t['save'])}</button>
<button id="share" type="button" hidden>{e(t['share'])}</button>
<button id="restart" type="button">{e(t['restart'])}</button>
</div>
<p class="note">{e(t['note'])}</p>
<h2>{e(t['why_h'])}</h2><ul>{li(t['why'])}</ul>
<h2>{e(t['how_h'])}</h2><ol>{li(t['how'])}</ol>
<h2>{e(t['faq_h'])}</h2>{faq}
<footer><a href="{SOURCE}">{e(t['source'])}</a></footer>
<script type="application/json" id="strings">{strings}</script>
<script src="{up}app.js"></script>
</body>
</html>
'''

(ROOT / 'ur').mkdir(exist_ok=True)
(ROOT / 'index.html').write_text(page(EN), encoding='utf-8')
(ROOT / 'ur' / 'index.html').write_text(page(UR), encoding='utf-8')
(ROOT / 'sitemap.xml').write_text('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
    + ''.join(f'  <url><loc>{BASE}{p}</loc></url>\n' for p in ('', 'ur/')) + '</urlset>\n', encoding='utf-8')
