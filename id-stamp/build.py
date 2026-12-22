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


EN.update(
  h1='Stamp, hide and mark up your images, privately', 
  intro='Put a “who it is for” stamp on an ID copy, black out numbers, or highlight anything on any picture. Your image never leaves your device.',
  tab_id='Protect an ID', tab_img='Edit any image',
  drop_id='Choose the front of your ID', drop_img='Choose any image', drop_sub='or drag it here, or paste it',
  sample='SAMPLE CARD', sample_stamp='Only for XYZ Rentals',
  select='Move', hand='Pan', redact_t='Black box', rect='Rectangle', highlight='Highlight', text='Text',
  undo='Undo', redo='Redo', delete='Delete', back_btn='Close', addback='Add back side', fit='Fit', zin='Zoom in', zout='Zoom out',
  who='Who is this copy for?', stamp_h='Stamp', wm_h='Watermark', wm_who='Watermark text',
  style='Placement', repeat='Repeated', single='One, movable', off='Off', color='Colour', strength='Strength', size='Size', angle='Angle',
  fill='Fill', border='Border', thickness='Border thickness', opacity='Fill strength', words='Your text',
  tip_select='Drag a shape or the single stamp to move it. Drag a corner to resize. With a repeated stamp, drag empty space to shift it.',
  tip_hand='Drag to move around. Scroll or pinch to zoom.', tip_redact='Drag over what must be hidden. This is the only tool that hides.',
  tip_rect='Drag to draw a frame or filled box. It does not safely hide details.', tip_highlight='Drag over what you want people to notice.', tip_text='Tap the image to place text.',
  newtext='Your text', confirm_close='Close this image? Your edits will be lost.',
  note='A stamp makes misuse harder. It cannot make it impossible. Check the image before you send it.',
  how=['Pick “Protect an ID” or “Edit any image”, then choose a picture.', 'Use the tools to hide, frame, highlight or write.', 'Move the stamp so it does not cover what must stay readable.', 'Download or share the finished picture.'],
  why=['A stamped ID copy says who you gave it to and why.', 'Black boxes hide what the other person does not need.', 'It is free, needs no account and works offline after your first visit.'],
)
UR.update(
  h1='اپنی تصویروں پر مہر لگائیں، تفصیل چھپائیں اور نشان لگائیں',
  intro='شناختی کارڈ کی کاپی پر لکھیں کہ وہ کس کے لیے ہے، نمبر چھپائیں، یا کسی بھی تصویر پر ہائی لائٹ کریں۔ آپ کی تصویر آپ کے فون سے باہر نہیں جاتی۔',
  tab_id='شناختی کارڈ محفوظ کریں', tab_img='کوئی بھی تصویر ایڈٹ کریں',
  drop_id='کارڈ کے سامنے والے حصے کی تصویر چنیں', drop_img='کوئی بھی تصویر چنیں', drop_sub='یا یہاں گھسیٹ کر چھوڑیں، یا پیسٹ کریں',
  sample='نمونہ کارڈ', sample_stamp='صرف XYZ کے لیے',
  select='ہلائیں', hand='سرکائیں', redact_t='کالا خانہ', rect='مستطیل', highlight='ہائی لائٹ', text='تحریر',
  undo='واپس', redo='دوبارہ', delete='مٹائیں', back_btn='بند کریں', addback='پچھلا حصہ شامل کریں', fit='پوری تصویر', zin='بڑا کریں', zout='چھوٹا کریں',
  who='یہ کاپی کس کے لیے ہے؟', stamp_h='مہر', wm_h='واٹر مارک', wm_who='واٹر مارک کی تحریر',
  style='مہر کی جگہ', repeat='بار بار', single='ایک، ہلنے والی', off='بند', color='رنگ', strength='گہرائی', size='سائز', angle='زاویہ',
  fill='اندرونی رنگ', border='حاشیہ', thickness='حاشیے کی موٹائی', opacity='رنگ کی گہرائی', words='آپ کی تحریر',
  tip_select='خانے یا اکیلی مہر کو گھسیٹ کر ہلائیں۔ کونے سے سائز بدلیں۔ بار بار والی مہر کو خالی جگہ سے گھسیٹ کر سرکائیں۔',
  tip_hand='تصویر سرکانے کے لیے گھسیٹیں۔ زوم کے لیے اسکرول یا دو انگلیاں استعمال کریں۔', tip_redact='جو چھپانا ہو اس پر گھسیٹیں۔ صرف یہی ٹول تفصیل چھپاتا ہے۔',
  tip_rect='حاشیہ یا بھرا ہوا خانہ بنائیں۔ اس سے تفصیل محفوظ طریقے سے نہیں چھپتی۔', tip_highlight='جس چیز پر توجہ دلانی ہو اس پر گھسیٹیں۔', tip_text='تحریر رکھنے کے لیے تصویر پر ٹیپ کریں۔',
  newtext='آپ کی تحریر', confirm_close='یہ تصویر بند کریں؟ آپ کی تبدیلیاں ختم ہو جائیں گی۔',
  how=['شناختی کارڈ یا کسی بھی تصویر کا انتخاب کریں۔', 'ٹولز سے تفصیل چھپائیں، خانہ بنائیں، ہائی لائٹ کریں یا لکھیں۔', 'مہر کو ایسی جگہ رکھیں کہ ضروری تحریر پڑھی جا سکے۔', 'تصویر ڈاؤن لوڈ کریں یا بھیجیں۔'],
  why=['مہر والی کاپی بتاتی ہے کہ آپ نے وہ کس کو اور کیوں دی تھی۔', 'کالے خانے وہ تفصیل چھپاتے ہیں جس کی سامنے والے کو ضرورت نہیں۔', 'یہ مفت ہے، اکاؤنٹ کی ضرورت نہیں، اور پہلی بار کھولنے کے بعد انٹرنیٹ کے بغیر بھی چلتا ہے۔'],
)
UR['faq'][5] = ('کون سی فائلیں چلتی ہیں؟', 'JPG، PNG، WebP، GIF اور BMP تصاویر۔ PDF فائل نہیں چلتی۔')
EN['faq'][5] = ('What files can I use?', 'JPG, PNG, WebP, GIF and BMP images. PDF files are not supported.')
for t in (EN, UR):
    t['faq'].insert(1, (('Is it only for ID cards?', 'No. Choose “Edit any image” to black out, frame, highlight or write on any picture.') if t['lang'] == 'en'
        else ('کیا یہ صرف شناختی کارڈ کے لیے ہے؟', 'نہیں۔ کسی بھی تصویر کے لیے “کوئی بھی تصویر ایڈٹ کریں” چنیں۔')))


EN.update(wording='Stamp wording', guided='Build it for me', own='Write my own', owntext='Your complete stamp text',
  category='Or type your own category', adddate='Add a date', date='Date', pages='Pages', addpages='Add images', removepage='Remove this page',
  applyall='Copy to all pages', pdf='Download PDF', save='Download image', drop_id='Choose your ID images', drop_img='Choose one or more images',
  intro='Stamp ID copies, black out details, highlight anything and save several images as one PDF. Your files never leave your device.')
UR.update(wording='مہر کی تحریر', guided='خود بخود بنائیں', own='اپنی تحریر لکھیں', owntext='مہر کی پوری تحریر',
  category='یا اپنا مقصد لکھیں', adddate='تاریخ شامل کریں', date='تاریخ', pages='صفحات', addpages='تصاویر شامل کریں', removepage='یہ صفحہ ہٹائیں',
  applyall='تمام صفحات پر لگائیں', pdf='PDF ڈاؤن لوڈ کریں', save='تصویر ڈاؤن لوڈ کریں', drop_id='شناختی کارڈ کی تصاویر چنیں', drop_img='ایک یا زیادہ تصاویر چنیں',
  intro='شناختی کارڈ کی کاپی پر مہر لگائیں، تفصیل چھپائیں، ہائی لائٹ کریں اور کئی تصاویر کو ایک PDF میں محفوظ کریں۔ آپ کی فائلیں آپ کے فون سے باہر نہیں جاتیں۔')
for t, q in ((EN, ('Can I make one PDF from several images?', 'Yes. Add the images, edit each page and choose Download PDF. How many you can add depends on your device’s memory.')),
             (UR, ('کیا کئی تصاویر سے ایک PDF بن سکتی ہے؟', 'جی ہاں۔ تصاویر شامل کریں، ہر صفحہ ایڈٹ کریں اور PDF ڈاؤن لوڈ کریں۔ تعداد آپ کے فون کی میموری پر منحصر ہے۔'))):
    t['faq'].insert(2, q)

EN.update(prev='Previous page', next='Next page')
UR.update(prev='پچھلا صفحہ', next='اگلا صفحہ')

def ico(path, flip=True):
    return f'<svg class="ico{" flip" if flip else ""}" viewBox="0 0 24 24" aria-hidden="true"><path d="{path}"/></svg>'

ICONS = dict(
  select='<path d="M5 3l14 8-6 2-3 6z"/>', hand='<path d="M12 2v20M2 12h20M9 5l3-3 3 3M9 19l3 3 3-3M5 9l-3 3 3 3M19 9l3 3-3 3"/>',
  redact_t='<rect x="3" y="8" width="18" height="8" fill="currentColor"/>', rect='<rect x="4" y="5" width="16" height="14" rx="1"/>',
  highlight='<path d="M4 20h16M7 15l8-11 4 3-8 11H7z"/>', text='<path d="M5 6V4h14v2M12 4v16M9 20h6"/>',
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
    keys = ('locale', 'dir', 'stamp', 'err_open', 'err_who', 'err_share', 'newtext', 'confirm_close', 'drop_id', 'drop_img',
            'stamp_h', 'wm_h', 'who', 'wm_who', 'who_ph', 'purposes', 'tip_select', 'tip_hand', 'tip_redact', 'tip_rect', 'tip_highlight', 'tip_text',
            'back_btn', 'undo', 'redo', 'fit', 'zin', 'zout', 'share', 'save', 'pdf', 'select', 'hand', 'redact_t', 'rect', 'highlight', 'text',
            'wording', 'guided', 'own', 'owntext', 'category', 'adddate', 'date', 'style', 'repeat', 'single', 'off', 'color', 'strength', 'size',
            'angle', 'addback', 'delete', 'applyall', 'fill', 'opacity', 'border', 'thickness', 'words', 'note', 'addpages', 'removepage', 'pages', 'prev', 'next')
    strings = json.dumps({x['lang']: {k: x[k] for k in keys} for x in (EN, UR)}, ensure_ascii=False).replace('<', '\\u003c')
    li = lambda items: ''.join(f'<li>{e(i)}</li>' for i in items)
    chips = ''.join(f'<button type="button" class="chip" aria-pressed="false">{e(p)}</button>' for p in t['purposes'])
    faq = ''.join(f'<details><summary>{e(q)}</summary><p>{e(a)}</p></details>' for q, a in t['faq'])
    switch = ''.join(
        f'<a href="{href}" lang="{code}" hreflang="{code}"' + (' aria-current="page"' if code == t['lang'] else '') + f'>{label}</a>'
        for code, label, href in (('en', 'English', up or './'), ('ur', 'اردو', 'index.html' if t['path'] else 'ur/')))
    icon = lambda k: f'<svg viewBox="0 0 24 24" aria-hidden="true">{ICONS[k]}</svg>'
    tools = ''.join(f'<button type="button" class="tool" data-tool="{tool}" aria-pressed="false" title="{e(t[key])} ({k})">{icon(key)}<span>{e(t[key])}</span></button>'
        for tool, key, k in (('select', 'select', 'V'), ('hand', 'hand', 'H'), ('redact', 'redact_t', 'B'), ('rect', 'rect', 'R'), ('highlight', 'highlight', 'L'), ('text', 'text', 'T')))
    rng = lambda i, label, lo, hi, val: f'<label>{e(label)}<input id="{i}" type="range" min="{lo}" max="{hi}" value="{val}"></label>'
    col = lambda i, label, val: f'<label class="row">{e(label)}<input id="{i}" type="color" value="{val}"></label>'
    chk = lambda i, label, on: f'<label class="row">{e(label)}<input id="{i}" type="checkbox"{" checked" if on else ""}></label>'
    return f"""<!doctype html>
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
<link rel="icon" href="{up}favicon.ico?v=2" sizes="48x48">
<link rel="icon" type="image/png" href="{up}icon-192.png?v=2" sizes="192x192">
<link rel="apple-touch-icon" href="{up}icon-180.png?v=2">
<meta name="theme-color" content="#35267e">
<link rel="stylesheet" href="{up}style.css">
<script type="application/ld+json">{ld}</script>
</head>
<body>
<div id="landing">
<header class="top"><strong class="logo">ID Stamp</strong><nav>{switch}</nav></header>
</div>
<div id="editor" hidden>
<header class="bar">
<button id="close" type="button">{ico("M6 6l12 12M18 6L6 18", False)}<span>{e(t['back_btn'])}</span></button>
<span class="group"><button id="undo" type="button">{ico("M9 7L4 12l5 5M4 12h10a6 6 0 0 1 6 6")}<span>{e(t['undo'])}</span></button><button id="redo" type="button">{ico("M15 7l5 5-5 5M20 12H10a6 6 0 0 0-6 6")}<span>{e(t['redo'])}</span></button></span>
<span class="group" dir="ltr"><button id="zout" type="button" aria-label="{e(t['zout'])}">−</button><button id="fit" type="button">{e(t['fit'])}</button><button id="zin" type="button" aria-label="{e(t['zin'])}">+</button><output id="zoomval"></output></span>
<span class="group langs"><button type="button" data-lang="en" lang="en">English</button><button type="button" data-lang="ur" lang="ur">اردو</button></span>
<span class="group end"><button id="share" type="button" hidden>{e(t['share'])}</button><button id="save" type="button">{e(t['save'])}</button><button id="pdf" type="button" class="primary">{e(t['pdf'])}</button></span>
</header>
<div class="tools">{tools}</div>
<div id="stage" dir="ltr"><canvas id="canvas"></canvas></div>
<div class="pages"><button id="prev" type="button" aria-label="{e(t['prev'])}">{ico("M15 5l-7 7 7 7")}</button><button id="next" type="button" aria-label="{e(t['next'])}">{ico("M9 5l7 7-7 7")}</button><div id="thumbs" aria-label="{e(t['pages'])}"></div><label class="filebtn">{e(t['addpages'])}<input id="more" type="file" accept="image/*" multiple></label><button id="removepage" type="button">{e(t['removepage'])}</button></div>
<aside class="panel">
<p id="tip"></p>
<p id="msg" role="alert"></p>
<div id="p-shape" hidden>
<div id="p-rect">{chk('dofill', t['fill'], False)}{col('fillc', t['fill'], '#ffe14d')}{rng('fillo', t['opacity'], 10, 100, 40)}{chk('doborder', t['border'], True)}{col('strokec', t['border'], '#c0193c')}{rng('strokew', t['thickness'], 1, 30, 6)}</div>
<div id="p-highlight">{col('hic', t['color'], '#ffe14d')}</div>
<div id="p-text"><label>{e(t['words'])}<input id="words" type="text" dir="auto" maxlength="120"></label>{col('textc', t['color'], '#17162b')}{rng('texts', t['size'], 15, 150, 45)}</div>
<button id="del" type="button">{e(t['delete'])}</button>
<button id="applyall" type="button">{e(t['applyall'])}</button>
</div>
<div id="p-stamp">
<h2 id="stamp-title">{e(t['stamp_h'])}</h2>
<label>{e(t['wording'])}<select id="wording"><option value="guided">{e(t['guided'])}</option><option value="own">{e(t['own'])}</option></select></label>
<label id="ownwrap">{e(t['owntext'])}<textarea id="owntext" dir="auto" rows="2" maxlength="160"></textarea></label>
<div id="guidedwrap">
<label><span id="who-label">{e(t['who'])}</span><input id="who" type="text" dir="auto" maxlength="80" placeholder="{e(t['who_ph'])}"></label>
<div id="purposes">{chips}</div>
<label>{e(t['category'])}<input id="category" type="text" dir="auto" maxlength="40"></label>
</div>
{chk('adddate', t['adddate'], True)}<label id="datewrap">{e(t['date'])}<input id="date" type="date"></label>
<label>{e(t['style'])}<select id="style"><option value="repeat">{e(t['repeat'])}</option><option value="single">{e(t['single'])}</option><option value="off">{e(t['off'])}</option></select></label>
{col('stampc', t['color'], '#c0193c')}{rng('strength', t['strength'], 15, 100, 45)}{rng('size', t['size'], 15, 90, 32)}{rng('angle', t['angle'], -90, 90, -25)}
<label id="backwrap" class="filebtn">{e(t['addback'])}<input id="back" type="file" accept="image/*"></label>
</div>
<p class="small">{e(t['note'])}</p>
</aside>
</div>
<div id="content">
<main>
<section class="hero">
<div>
<h1>{e(t['h1'])}</h1>
<p class="lead">{e(t['intro'])}</p>
<div class="tabs" role="group"><button type="button" data-mode="id" aria-pressed="true">{e(t['tab_id'])}</button><button type="button" data-mode="img" aria-pressed="false">{e(t['tab_img'])}</button></div>
<label id="drop"><input id="file" type="file" accept="image/*" multiple><b id="drop-title">{e(t['drop_id'])}</b><span>{e(t['drop_sub'])}</span></label>
<p id="error" role="alert"></p>
</div>
<svg class="sample" viewBox="0 0 360 250" role="img" aria-label="{e(t['sample'])}">
<g transform="rotate(-4 180 125)"><rect x="25" y="35" width="310" height="190" rx="14" fill="#fff" stroke="#17162b" stroke-width="2"/>
<rect x="45" y="80" width="80" height="100" rx="6" fill="#dde1ec"/><circle cx="85" cy="112" r="18" fill="#9aa0bb"/><path d="M55 178c4-48 56-48 60 0z" fill="#9aa0bb"/>
<text x="180" y="65" text-anchor="middle" font-weight="700" fill="#17162b">{e(t['sample'])}</text>
<path d="M145 95h160M145 118h120" stroke="#c3c8da" stroke-width="10"/><rect x="145" y="138" width="160" height="18" fill="#17162b"/>
<rect x="141" y="166" width="130" height="20" fill="#ffe14d" opacity=".8"/><path d="M145 176h120" stroke="#8289a6" stroke-width="8"/></g>
<g transform="rotate(-14 180 135)"><rect x="55" y="112" width="250" height="46" rx="8" fill="none" stroke="#c0193c" stroke-width="4"/>
<text x="180" y="142" text-anchor="middle" font-size="20" font-weight="800" fill="#c0193c">{e(t['sample_stamp'])}</text></g>
</svg>
</section>
<section class="band"><h2>{e(t['how_h'])}</h2><ol class="steps">{li(t['how'])}</ol></section>
<section><h2>{e(t['why_h'])}</h2><ul class="why">{li(t['why'])}</ul></section>
<section><h2>{e(t['faq_h'])}</h2>{faq}</section>
</main>
<footer><a href="{SOURCE}">{e(t['source'])}</a></footer>
</div>

<script type="application/json" id="strings">{strings}</script>
<script src="{up}app.js"></script>
</body>
</html>
"""

(ROOT / 'ur').mkdir(exist_ok=True)
(ROOT / 'index.html').write_text(page(EN), encoding='utf-8')
(ROOT / 'ur' / 'index.html').write_text(page(UR), encoding='utf-8')
(ROOT / 'sitemap.xml').write_text('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
    + ''.join(f'  <url><loc>{BASE}{p}</loc></url>\n' for p in ('', 'ur/')) + '</urlset>\n', encoding='utf-8')
