const $ = id => document.getElementById(id);
const T = JSON.parse($('strings').textContent);
const canvas = $('canvas'), ctx = canvas.getContext('2d');
let front = null, back = null, boxes = [], start = null, draft = null, purpose = '';

function stampText() {
  const who = $('who').value.trim();
  const date = new Date().toLocaleDateString(T.locale, {day:'numeric', month:'short', year:'numeric'});
  return who ? [T.stamp.replace('{who}', () => who), purpose, date].filter(Boolean).join(' · ') : '';
}

function render() {
  if (!front) return;
  const w = canvas.width, h = canvas.height;
  ctx.fillStyle = '#fff';
  ctx.fillRect(0, 0, w, h);
  let top = 0;
  for (const img of [front, back]) {
    if (!img) continue;
    const ih = Math.round(img.height * w / img.width);
    ctx.drawImage(img, 0, top, w, ih);
    top += ih + GAP;
  }
  const text = stampText();
  if (text) {
    const size = Math.max(14, Math.round(w / (62 - $('size').value)));
    ctx.save();
    ctx.font = `bold ${size}px system-ui, sans-serif`;
    ctx.textAlign = 'center';
    ctx.direction = T.dir;
    ctx.globalAlpha = $('strength').value / 100;
    ctx.lineWidth = size / 8;
    ctx.strokeStyle = '#fff';
    ctx.fillStyle = '#b00020';
    ctx.translate(w / 2, h / 2);
    ctx.rotate(-Math.PI / 7);
    const stepX = ctx.measureText(text).width + size * 2, stepY = size * 3.5;
    const reach = Math.hypot(w, h) / 2;
    for (let y = -reach, row = 0; y <= reach; y += stepY, row++) {
      for (let x = -reach - (row % 2) * stepX / 2; x <= reach + stepX; x += stepX) {
        ctx.strokeText(text, x, y);
        ctx.fillText(text, x, y);
      }
    }
    ctx.restore();
  }
  ctx.fillStyle = '#000';
  for (const b of draft ? [...boxes, draft] : boxes) ctx.fillRect(b.x, b.y, b.w, b.h);
  if (canvas.classList.contains('drawing')) {
    const n = Math.round(handleSize() / 2);
    ctx.fillStyle = '#fff';
    for (const b of boxes) ctx.fillRect(b.x + b.w - n, b.y + b.h - n, n, n);
  }
}

const GAP = 24;

function layout() {
  boxes = []; setDrawing(false);
  if (!front) { $('editor').hidden = true; return; }
  const list = [front, back].filter(Boolean);
  const width = Math.min(1600, Math.max(...list.map(i => i.width)));
  const height = list.reduce((sum, i) => sum + Math.round(i.height * width / i.width), 0) + GAP * (list.length - 1);
  canvas.width = width;
  canvas.height = height;
  $('editor').hidden = false;
  render();
}

function load(input, set) {
  input.addEventListener('change', () => {
    const file = input.files[0];
    $('error').textContent = '';
    if (!file) { set(null); layout(); return; }
    const url = URL.createObjectURL(file), img = new Image();
    img.onload = () => { set(img); layout(); URL.revokeObjectURL(url); };
    img.onerror = () => {
      set(null); input.value = ''; layout();
      $('error').textContent = T.err_open;
      URL.revokeObjectURL(url);
    };
    img.src = url;
  });
}
load($('file'), img => front = img);
load($('back'), img => back = img);

function point(e) {
  const r = canvas.getBoundingClientRect();
  const clamp = (v, max) => Math.min(max, Math.max(0, v));
  return {x: clamp((e.clientX - r.left) * canvas.width / r.width, canvas.width),
          y: clamp((e.clientY - r.top) * canvas.height / r.height, canvas.height)};
}
// Whole pixels only, rounded outward, so no edge pixel is left see-through.
function rect(a, b) {
  const x = Math.floor(Math.min(a.x, b.x)), y = Math.floor(Math.min(a.y, b.y));
  return {x, y, w: Math.ceil(Math.max(a.x, b.x)) - x, h: Math.ceil(Math.max(a.y, b.y)) - y};
}

function setDrawing(on) {
  canvas.classList.toggle('drawing', on);
  $('box').setAttribute('aria-pressed', on);
  $('box').textContent = on ? T.cancelbox : T.addbox;
  if (!on) action = start = draft = null;
  render();
}
// About 22 screen pixels, in image pixels.
function handleSize() { return Math.round(22 * canvas.width / (canvas.getBoundingClientRect().width || canvas.width)); }
$('box').addEventListener('click', () => { setDrawing(!canvas.classList.contains('drawing')); });

// In box mode a drag draws a new box, moves one, or resizes it from its corner.
let action = null;

canvas.addEventListener('pointerdown', e => {
  if (!canvas.classList.contains('drawing') || action) return;
  const p = point(e), reach = handleSize();
  const corner = boxes.findLastIndex(b => Math.abs(p.x - b.x - b.w) <= reach && Math.abs(p.y - b.y - b.h) <= reach);
  const inside = boxes.findLastIndex(b => p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h);
  if (corner >= 0) action = {type: 'resize', i: corner, old: boxes[corner]};
  else if (inside >= 0) action = {type: 'move', i: inside, old: boxes[inside]};
  else action = {type: 'draw'};
  start = p;
  canvas.setPointerCapture(e.pointerId);
});
canvas.addEventListener('pointermove', e => {
  if (!action) return;
  const p = point(e), old = action.old;
  if (action.type === 'draw') draft = rect(start, p);
  if (action.type === 'resize') boxes[action.i] = rect(old, p);
  if (action.type === 'move') {
    const x = Math.round(Math.min(canvas.width - old.w, Math.max(0, old.x + p.x - start.x)));
    const y = Math.round(Math.min(canvas.height - old.h, Math.max(0, old.y + p.y - start.y)));
    boxes[action.i] = {x, y, w: old.w, h: old.h};
  }
  render();
});
function endDrag(cancelled) {
  if (!action) return;
  if (cancelled && action.old) boxes[action.i] = action.old;
  if (!cancelled && draft && draft.w > 4 && draft.h > 4) boxes.push(draft);
  action = start = draft = null;
  render();
}
canvas.addEventListener('pointerup', () => endDrag(false));
canvas.addEventListener('pointercancel', () => endDrag(true));

$('who').addEventListener('input', render);
$('strength').addEventListener('input', render);
$('size').addEventListener('input', render);
$('zoom').addEventListener('click', () => {
  const on = canvas.classList.toggle('zoom');
  $('zoom').setAttribute('aria-pressed', on);
  $('zoom').textContent = on ? T.zoomout : T.zoomin;
});
for (const button of $('purposes').children) {
  button.addEventListener('click', () => {
    purpose = purpose === button.textContent ? '' : button.textContent;
    for (const b of $('purposes').children) b.setAttribute('aria-pressed', b.textContent === purpose);
    render();
  });
}
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register(new URL('sw.js', document.currentScript.src));
$('undo').addEventListener('click', () => { boxes.pop(); render(); });

function ready() {
  setDrawing(false);
  if (stampText()) { $('error').textContent = ''; return true; }
  $('error').textContent = T.err_who;
  $('who').focus();
  return false;
}
const toFile = () => new Promise(res => canvas.toBlob(b => res(new File([b], 'stamped-id.jpg', {type: 'image/jpeg'})), 'image/jpeg', 0.9));

$('save').addEventListener('click', async () => {
  if (!ready()) return;
  const url = URL.createObjectURL(await toFile());
  const a = Object.assign(document.createElement('a'), {href: url, download: 'stamped-id.jpg'});
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 10000);
});

if (navigator.canShare && navigator.canShare({files: [new File([''], 'a.jpg', {type: 'image/jpeg'})]})) {
  $('share').hidden = false;
  $('share').addEventListener('click', async () => {
    if (!ready()) return;
    try { await navigator.share({files: [await toFile()]}); }
    catch (err) { if (err.name !== 'AbortError') $('error').textContent = T.err_share; }
  });
}
$('restart').addEventListener('click', () => location.reload());
