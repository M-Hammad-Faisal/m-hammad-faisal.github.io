const $ = id => document.getElementById(id);
const T = JSON.parse($('strings').textContent);
const canvas = $('canvas'), ctx = canvas.getContext('2d');
const HANDLES = [[0, 0], [1, 0], [0, 1], [1, 1]];

let mode = 'id', front = null, back = null, W = 0, H = 0;
let items = [], stamp = null, selected = null, tool = 'select', purpose = '';
let view = {s: 1, x: 0, y: 0}, action = null, history = [], future = [];
const pointers = new Map();

/* ---------- drawing ---------- */
const unit = () => Math.max(W, 600) / 1000;

function stampText() {
  const who = $('who').value.trim();
  if (!who) return '';
  if (mode === 'img') return who;
  const date = new Date().toLocaleDateString(T.locale, {day: 'numeric', month: 'short', year: 'numeric'});
  return [T.stamp.replace('{who}', () => who), purpose, date].filter(Boolean).join(' · ');
}
const stampSize = () => Math.max(12, Math.round(W * $('size').value / 1000));

function stampBox(c) {
  c.font = `bold ${stampSize()}px system-ui, sans-serif`;
  const w = c.measureText(stampText()).width + stampSize(), h = stampSize() * 1.8;
  return {w, h};
}

function drawStamp(c) {
  const text = stampText(), style = $('style').value;
  if (!text || style === 'off') return;
  const size = stampSize(), color = $('stampc').value;
  c.save();
  const box = stampBox(c);
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.direction = T.dir;
  c.globalAlpha = $('strength').value / 100;
  c.fillStyle = color;
  c.strokeStyle = color === '#ffffff' ? '#000' : '#fff';
  c.lineWidth = size / 8;
  c.translate(stamp.x, stamp.y);
  c.rotate($('angle').value * Math.PI / 180);
  const word = (x, y) => { c.strokeText(text, x, y); c.fillText(text, x, y); };
  if (style === 'single') {
    word(0, 0);
    c.strokeStyle = color;
    c.lineWidth = size / 7;
    c.strokeRect(-box.w / 2, -box.h / 2, box.w, box.h);
  } else {
    const stepX = box.w + size, stepY = size * 3.5, reach = Math.hypot(W, H) * 1.5;
    for (let y = -Math.ceil(reach / stepY) * stepY, row = 0; y <= reach; y += stepY, row++)
      for (let x = -Math.ceil(reach / stepX) * stepX + (row % 2) * stepX / 2; x <= reach; x += stepX) word(x, y);
  }
  c.restore();
}

function textBounds(c, it) {
  c.font = `bold ${it.size}px system-ui, sans-serif`;
  const w = c.measureText(it.text || ' ').width;
  return {x: it.x, y: it.y, w, h: it.size * 1.3};
}

function drawItem(c, it) {
  c.save();
  if (it.type === 'redact') { c.fillStyle = '#000'; c.fillRect(it.x, it.y, it.w, it.h); }
  if (it.type === 'highlight') { c.globalCompositeOperation = 'multiply'; c.fillStyle = it.color; c.fillRect(it.x, it.y, it.w, it.h); }
  if (it.type === 'rect') {
    if (it.fill) { c.globalAlpha = it.fillAlpha; c.fillStyle = it.fillColor; c.fillRect(it.x, it.y, it.w, it.h); c.globalAlpha = 1; }
    if (it.border) { c.strokeStyle = it.stroke; c.lineWidth = it.width; c.strokeRect(it.x, it.y, it.w, it.h); }
  }
  if (it.type === 'text') {
    c.font = `bold ${it.size}px system-ui, sans-serif`;
    c.textBaseline = 'top';
    c.textAlign = 'left';
    c.fillStyle = it.color;
    c.fillText(it.text, it.x, it.y);
  }
  c.restore();
}

// Draws the finished picture. Order: image, marks, stamp, black boxes, text.
function paint(c) {
  c.fillStyle = '#fff';
  c.fillRect(0, 0, W, H);
  let top = 0;
  for (const img of [front, back]) {
    if (!img) continue;
    const h = Math.round(img.height * W / img.width);
    c.drawImage(img, 0, top, W, h);
    top += h + 24;
  }
  items.filter(i => i.type === 'rect' || i.type === 'highlight').forEach(i => drawItem(c, i));
  drawStamp(c);
  items.filter(i => i.type === 'redact').forEach(i => drawItem(c, i));
  items.filter(i => i.type === 'text').forEach(i => drawItem(c, i));
}

let base = document.createElement('canvas');
function render() {
  if (!front) return;
  const dpr = window.devicePixelRatio || 1, cw = canvas.clientWidth, ch = canvas.clientHeight;
  if (canvas.width !== Math.round(cw * dpr) || canvas.height !== Math.round(ch * dpr)) {
    canvas.width = Math.round(cw * dpr);
    canvas.height = Math.round(ch * dpr);
  }
  // Paint at image size first, so zooming never changes what gets exported.
  if (base.width !== W || base.height !== H) { base.width = W; base.height = H; }
  paint(base.getContext('2d'));
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.setTransform(dpr * view.s, 0, 0, dpr * view.s, dpr * view.x, dpr * view.y);
  ctx.drawImage(base, 0, 0);
  const b = selected && bounds(selected);
  if (b) {
    ctx.strokeStyle = '#35267e';
    ctx.lineWidth = 2 / view.s;
    ctx.setLineDash([6 / view.s, 4 / view.s]);
    ctx.strokeRect(b.x, b.y, b.w, b.h);
    ctx.setLineDash([]);
    if (selected.w !== undefined) {
      ctx.fillStyle = '#fff';
      const n = 12 / view.s;
      for (const [i, j] of HANDLES) {
        ctx.fillRect(b.x + i * b.w - n / 2, b.y + j * b.h - n / 2, n, n);
        ctx.strokeRect(b.x + i * b.w - n / 2, b.y + j * b.h - n / 2, n, n);
      }
    }
  }
  $('zoomval').value = Math.round(view.s * 100) + '%';
}

/* ---------- view: zoom and pan ---------- */
function fit() {
  const cw = canvas.clientWidth, ch = canvas.clientHeight;
  view.s = Math.min((cw - 24) / W, (ch - 24) / H);
  view.x = (cw - W * view.s) / 2;
  view.y = (ch - H * view.s) / 2;
  render();
}
function zoomAt(factor, px = canvas.clientWidth / 2, py = canvas.clientHeight / 2) {
  const s = Math.min(12, Math.max(0.05, view.s * factor));
  view.x = px - (px - view.x) * s / view.s;
  view.y = py - (py - view.y) * s / view.s;
  view.s = s;
  render();
}
const screenPoint = e => { const r = canvas.getBoundingClientRect(); return {x: e.clientX - r.left, y: e.clientY - r.top}; };
const toImage = p => ({x: (p.x - view.x) / view.s, y: (p.y - view.y) / view.s});

canvas.addEventListener('wheel', e => {
  e.preventDefault();
  const p = screenPoint(e);
  zoomAt(Math.exp(-e.deltaY * (e.deltaMode ? 0.05 : 0.0015)), p.x, p.y);
}, {passive: false});

/* ---------- objects ---------- */
function bounds(it) {
  if (it === stamp) {
    if ($('style').value !== 'single' || !stampText()) return null;
    ctx.save();
    const {w, h} = stampBox(ctx);
    ctx.restore();
    const a = $('angle').value * Math.PI / 180;
    const bw = Math.abs(w * Math.cos(a)) + Math.abs(h * Math.sin(a)), bh = Math.abs(w * Math.sin(a)) + Math.abs(h * Math.cos(a));
    return {x: it.x - bw / 2, y: it.y - bh / 2, w: bw, h: bh};
  }
  if (it.type === 'text') { ctx.save(); const b = textBounds(ctx, it); ctx.restore(); return b; }
  return it;
}
function hit(p) {
  const inside = b => b && p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h;
  const layer = {text: 3, redact: 2, rect: 0, highlight: 0};
  const sorted = [...items].sort((a, b) => layer[a.type] - layer[b.type]).reverse();
  const top = sorted.find(i => layer[i.type] > 0 && inside(bounds(i)));
  if (top) return top;
  if (inside(bounds(stamp))) return stamp;
  return sorted.find(i => inside(i)) || null;
}
// Whole pixels, rounded outward, so black boxes have no see-through edge.
function box(a, b) {
  const x = Math.floor(Math.min(a.x, b.x)), y = Math.floor(Math.min(a.y, b.y));
  return {x, y, w: Math.ceil(Math.max(a.x, b.x)) - x, h: Math.ceil(Math.max(a.y, b.y)) - y};
}
function newItem(type, p) {
  const u = unit();
  const it = {type, x: p.x, y: p.y, w: 0, h: 0};
  if (type === 'highlight') it.color = $('hic').value;
  if (type === 'rect') Object.assign(it, {fill: $('dofill').checked, fillColor: $('fillc').value, fillAlpha: $('fillo').value / 100,
    border: $('doborder').checked, stroke: $('strokec').value, width: $('strokew').value * u});
  return it;
}

const snapshot = () => JSON.stringify({items, stamp});
let saved = '';
function commit() {
  const now = snapshot();
  if (now === saved) return;
  history.push(saved);
  if (history.length > 100) history.shift();
  future = [];
  saved = now;
  buttons();
}
function restore(state) {
  ({items, stamp} = JSON.parse(state));
  saved = state;
  select(null);
  buttons();
}
function undo() { if (history.length) { future.push(saved); restore(history.pop()); } }
function redo() { if (future.length) { history.push(saved); restore(future.pop()); } }
function buttons() { $('undo').disabled = !history.length; $('redo').disabled = !future.length; }

function select(it) {
  selected = it;
  const type = it && it !== stamp ? it.type : ['rect', 'highlight', 'text'].includes(tool) ? tool : null;
  $('p-shape').hidden = !(it && it !== stamp) && !type;
  $('p-rect').hidden = type !== 'rect';
  $('p-highlight').hidden = type !== 'highlight';
  $('p-text').hidden = !(it && it.type === 'text');
  $('del').hidden = !(it && it !== stamp);
  $('p-stamp').hidden = !$('p-shape').hidden;
  if (it && it.type === 'rect') {
    $('dofill').checked = it.fill; $('fillc').value = it.fillColor; $('fillo').value = it.fillAlpha * 100;
    $('doborder').checked = it.border; $('strokec').value = it.stroke; $('strokew').value = it.width / unit();
  }
  if (it && it.type === 'highlight') $('hic').value = it.color;
  if (it && it.type === 'text') { $('words').value = it.text; $('textc').value = it.color; $('texts').value = it.size / unit(); }
  render();
}
function setTool(name) {
  tool = name;
  for (const b of document.querySelectorAll('.tool')) b.setAttribute('aria-pressed', b.dataset.tool === name);
  $('tip').textContent = T['tip_' + name];
  canvas.setAttribute('data-tool', name);
  select(null);
}

/* ---------- pointer ---------- */
canvas.addEventListener('pointerdown', e => {
  const sp = screenPoint(e);
  pointers.set(e.pointerId, sp);
  canvas.setPointerCapture(e.pointerId);
  if (pointers.size === 2) {
    // A second finger turns the gesture into pinch zoom.
    if (action && action.before) ({items, stamp} = JSON.parse(action.before));
    const [a, b] = [...pointers.values()];
    action = {type: 'pinch', d: Math.hypot(a.x - b.x, a.y - b.y), mx: (a.x + b.x) / 2, my: (a.y + b.y) / 2};
    select(null);
    return;
  }
  if (pointers.size > 2) return;
  const p = toImage(sp), before = snapshot();
  if (tool === 'hand' || e.button === 1) { action = {type: 'pan', from: sp, x: view.x, y: view.y}; return; }
  if (e.button !== 0) return;
  if (tool === 'select') {
    const reach = 18 / view.s;
    if (selected && selected !== stamp && selected.w !== undefined) {
      const h = HANDLES.find(([i, j]) => Math.abs(p.x - selected.x - i * selected.w) < reach && Math.abs(p.y - selected.y - j * selected.h) < reach);
      if (h) { action = {type: 'resize', before, anchor: {x: selected.x + (1 - h[0]) * selected.w, y: selected.y + (1 - h[1]) * selected.h}}; return; }
    }
    const it = hit(p);
    select(it);
    if (it) action = {type: 'move', before, dx: p.x - it.x, dy: p.y - it.y};
    else if ($('style').value === 'repeat' && stampText()) action = {type: 'shift', before, dx: p.x - stamp.x, dy: p.y - stamp.y};
    else action = {type: 'pan', from: sp, x: view.x, y: view.y};
  } else if (tool === 'text') {
    const it = {type: 'text', x: p.x, y: p.y, text: T.newtext, color: $('textc').value, size: Math.round($('texts').value * unit())};
    items.push(it);
    commit();
    setTool('select');
    select(it);
    setTimeout(() => $('words').select(), 0);
  } else {
    const it = newItem(tool, p);
    items.push(it);
    action = {type: 'draw', before, from: p, it};
    render();
  }
});

canvas.addEventListener('pointermove', e => {
  if (!pointers.has(e.pointerId)) return;
  const sp = screenPoint(e);
  pointers.set(e.pointerId, sp);
  if (!action) return;
  if (action.type === 'pinch') {
    if (pointers.size < 2) return;
    const [a, b] = [...pointers.values()];
    const d = Math.hypot(a.x - b.x, a.y - b.y), mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
    view.x += mx - action.mx;
    view.y += my - action.my;
    zoomAt(d / action.d, mx, my);
    Object.assign(action, {d, mx, my});
    return;
  }
  const p = toImage(sp);
  if (action.type === 'pan') { view.x = action.x + sp.x - action.from.x; view.y = action.y + sp.y - action.from.y; }
  if (action.type === 'draw') Object.assign(action.it, box(action.from, p));
  if (action.type === 'resize') Object.assign(selected, box(action.anchor, p));
  if (action.type === 'move') { selected.x = Math.round(p.x - action.dx); selected.y = Math.round(p.y - action.dy); }
  if (action.type === 'shift') { stamp.x = p.x - action.dx; stamp.y = p.y - action.dy; }
  render();
});

function release(e) {
  pointers.delete(e.pointerId);
  if (!action) return;
  if (action.type === 'pinch') { if (!pointers.size) action = null; return; }
  if (action.type === 'draw' && (action.it.w * view.s < 6 || action.it.h * view.s < 6)) items.splice(items.indexOf(action.it), 1);
  action = null;
  commit();
  render();
}
canvas.addEventListener('pointerup', release);
canvas.addEventListener('pointercancel', release);

/* ---------- panel ---------- */
function update(change) {
  if (selected && selected !== stamp) change(selected);
  render();
}
const u = () => unit();
for (const [id, type, apply] of [
  ['dofill', 'rect', (i, el) => i.fill = el.checked], ['fillc', 'rect', (i, el) => { i.fillColor = el.value; i.fill = $('dofill').checked = true; }],
  ['fillo', 'rect', (i, el) => i.fillAlpha = el.value / 100], ['doborder', 'rect', (i, el) => i.border = el.checked],
  ['strokec', 'rect', (i, el) => i.stroke = el.value], ['strokew', 'rect', (i, el) => i.width = el.value * u()],
  ['hic', 'highlight', (i, el) => i.color = el.value], ['words', 'text', (i, el) => i.text = el.value],
  ['textc', 'text', (i, el) => i.color = el.value], ['texts', 'text', (i, el) => i.size = Math.round(el.value * u())],
]) {
  $(id).addEventListener('input', () => update(i => { if (i.type === type) apply(i, $(id)); }));
  $(id).addEventListener('change', commit);
}
$('fillc').addEventListener('input', () => $('dofill').checked = true);
for (const id of ['who', 'style', 'stampc', 'strength', 'size', 'angle']) $(id).addEventListener('input', () => { $('msg').textContent = ''; render(); });
for (const button of $('purposes').children) button.addEventListener('click', () => {
  purpose = purpose === button.textContent ? '' : button.textContent;
  for (const b of $('purposes').children) b.setAttribute('aria-pressed', b.textContent === purpose);
  render();
});
function remove() {
  if (!selected || selected === stamp) return;
  items.splice(items.indexOf(selected), 1);
  select(null);
  commit();
}
$('del').addEventListener('click', remove);
$('undo').addEventListener('click', undo);
$('redo').addEventListener('click', redo);
$('zin').addEventListener('click', () => zoomAt(1.25));
$('zout').addEventListener('click', () => zoomAt(0.8));
$('fit').addEventListener('click', fit);
for (const b of document.querySelectorAll('.tool')) b.addEventListener('click', () => setTool(b.dataset.tool));

document.addEventListener('keydown', e => {
  if ($('editor').hidden || /INPUT|SELECT/.test(e.target.tagName)) return;
  const k = e.key.toLowerCase();
  if (e.ctrlKey || e.metaKey) {
    if (k === 'z') { e.preventDefault(); e.shiftKey ? redo() : undo(); }
    if (k === 'y') { e.preventDefault(); redo(); }
    return;
  }
  const name = {v: 'select', h: 'hand', b: 'redact', r: 'rect', l: 'highlight', t: 'text'}[k];
  if (name) setTool(name);
  if (k === 'delete' || k === 'backspace') remove();
  if (k === '+' || k === '=') zoomAt(1.25);
  if (k === '-') zoomAt(0.8);
  if (k === '0') fit();
  const step = {arrowleft: [-1, 0], arrowright: [1, 0], arrowup: [0, -1], arrowdown: [0, 1]}[k];
  if (step) {
    const target = selected || stamp, n = (e.shiftKey ? 20 : 4) * unit();
    e.preventDefault();
    target.x += step[0] * n;
    target.y += step[1] * n;
    commit();
    render();
  }
});

/* ---------- opening and closing ---------- */
function setMode(name) {
  mode = name;
  for (const b of document.querySelectorAll('[data-mode]')) b.setAttribute('aria-pressed', b.dataset.mode === name);
  $('drop-title').textContent = name === 'id' ? T.drop_id : T.drop_img;
}
for (const b of document.querySelectorAll('[data-mode]')) b.addEventListener('click', () => setMode(b.dataset.mode));

function readImage(file, done) {
  if (!file) return;
  const url = URL.createObjectURL(file), img = new Image();
  img.onload = () => { URL.revokeObjectURL(url); $('error').textContent = $('msg').textContent = ''; done(img); };
  img.onerror = () => { URL.revokeObjectURL(url); $('error').textContent = $('msg').textContent = T.err_open; };
  img.src = url;
}
function size() {
  const list = [front, back].filter(Boolean);
  W = Math.min(2000, Math.max(...list.map(i => i.width)));
  H = list.reduce((sum, i) => sum + Math.round(i.height * W / i.width), 0) + 24 * (list.length - 1);
}
function open(img) {
  front = img;
  back = null;
  size();
  items = [];
  stamp = {x: Math.round(W / 2), y: Math.round(H / 2)};
  history = [];
  future = [];
  saved = snapshot();
  buttons();
  const id = mode === 'id';
  $('stamp-title').textContent = id ? T.stamp_h : T.wm_h;
  $('who-label').textContent = id ? T.who : T.wm_who;
  $('purposes').hidden = $('backwrap').hidden = !id;
  $('style').value = 'repeat';
  $('who').value = '';
  purpose = '';
  for (const b of $('purposes').children) b.setAttribute('aria-pressed', false);
  $('landing').hidden = true;
  $('editor').hidden = false;
  setTool('select');
  fit();
}
$('file').addEventListener('change', () => { readImage($('file').files[0], open); $('file').value = ''; });
$('back').addEventListener('change', () => readImage($('back').files[0], img => { back = img; size(); fit(); }));
$('close').addEventListener('click', () => {
  if (history.length && !confirm(T.confirm_close)) return;
  front = back = null;
  $('editor').hidden = true;
  $('landing').hidden = false;
});
const drop = $('drop');
for (const type of ['dragover', 'drop']) document.addEventListener(type, e => e.preventDefault());
drop.addEventListener('dragover', () => drop.classList.add('over'));
drop.addEventListener('dragleave', () => drop.classList.remove('over'));
drop.addEventListener('drop', e => { drop.classList.remove('over'); readImage(e.dataTransfer.files[0], open); });
document.addEventListener('paste', e => { if (!$('landing').hidden && e.clipboardData.files[0]) readImage(e.clipboardData.files[0], open); });
new ResizeObserver(() => { if (front) fit(); }).observe($('stage'));
addEventListener('beforeunload', e => { if (front && history.length) e.preventDefault(); });

/* ---------- export ---------- */
function ready() {
  if (mode !== 'id' || $('style').value === 'off' || stampText()) return true;
  setTool('select');
  $('msg').textContent = T.err_who;
  $('who').focus();
  return false;
}
function toFile() {
  const out = document.createElement('canvas');
  out.width = W;
  out.height = H;
  paint(out.getContext('2d'));
  return new Promise(res => out.toBlob(b => res(new File([b], 'stamped-image.jpg', {type: 'image/jpeg'})), 'image/jpeg', 0.92));
}
$('save').addEventListener('click', async () => {
  if (!ready()) return;
  const url = URL.createObjectURL(await toFile());
  Object.assign(document.createElement('a'), {href: url, download: 'stamped-image.jpg'}).click();
  setTimeout(() => URL.revokeObjectURL(url), 10000);
});
if (navigator.canShare && navigator.canShare({files: [new File([''], 'a.jpg', {type: 'image/jpeg'})]})) {
  $('share').hidden = false;
  $('share').addEventListener('click', async () => {
    if (!ready()) return;
    try { await navigator.share({files: [await toFile()]}); }
    catch (err) { if (err.name !== 'AbortError') $('msg').textContent = T.err_share; }
  });
}
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register(new URL('sw.js', document.currentScript.src));
