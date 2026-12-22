const $ = id => document.getElementById(id);
const ALL = JSON.parse($('strings').textContent);
const pageLang = document.documentElement.lang;
let lang = pageLang, T = ALL[lang];
const canvas = $('canvas'), ctx = canvas.getContext('2d');
const HANDLES = [[0, 0], [1, 0], [0, 1], [1, 1]];

let mode = 'id', front = null, back = null, W = 0, H = 0;
let pages = [], page = null;
let items = [], stamp = null, selected = null, tool = 'select', purpose = '';
let view = {s: 1, x: 0, y: 0}, action = null, history = [], future = [];
const pointers = new Map();

/* ---------- drawing ---------- */
const unit = () => Math.max(W, 600) / 1000;

function stampText() {
  const own = $('wording').value === 'own';
  const main = $(own ? 'owntext' : 'who').value.trim().replace(/\s+/g, ' ');
  if (!main) return '';
  const day = $('adddate').checked && $('date').valueAsDate;
  const date = day ? day.toLocaleDateString(T.locale, {day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC'}) : '';
  const first = own || mode === 'img' ? main : T.stamp.replace('{who}', () => main);
  return [first, own ? '' : $('category').value.trim() || purpose, date].filter(Boolean).join(' · ');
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
// Each page keeps its own marks, stamp position and undo history.
function keep() { if (page) Object.assign(page, {items, stamp, history, future, saved, back}); }
function commit() {
  const now = snapshot();
  if (now === saved) return;
  history.push(saved);
  if (history.length > 100) history.shift();
  future = [];
  saved = now;
  buttons();
  requestAnimationFrame(() => thumb(page));
}
function restore(state) {
  ({items, stamp} = JSON.parse(state));
  saved = state;
  select(null);
  buttons();
  thumb(page);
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
  $('del').hidden = $('applyall').hidden = !(it && it !== stamp);
  if (pages.length < 2) $('applyall').hidden = true;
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
function wording() {
  $('ownwrap').hidden = $('wording').value !== 'own';
  $('guidedwrap').hidden = $('wording').value === 'own';
  $('datewrap').hidden = !$('adddate').checked;
}
for (const id of ['who', 'owntext', 'category', 'date', 'adddate', 'wording', 'style', 'stampc', 'strength', 'size', 'angle'])
  $(id).addEventListener('input', () => { $('msg').textContent = ''; wording(); render(); });
for (const id of ['who', 'owntext', 'category', 'date', 'adddate', 'wording', 'style', 'stampc', 'strength', 'size', 'angle'])
  $(id).addEventListener('change', () => pages.forEach(thumb));
for (const button of $('purposes').children) button.addEventListener('click', () => {
  purpose = purpose === button.textContent ? '' : button.textContent;
  $('category').value = '';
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

const loadImage = file => new Promise(done => {
  const url = URL.createObjectURL(file), img = new Image();
  img.onload = () => done(img);
  img.onerror = () => { URL.revokeObjectURL(url); done(null); };
  img.src = url;
});
const dropImage = img => img && URL.revokeObjectURL(img.src);
function size() {
  const list = [front, back].filter(Boolean);
  W = Math.min(2000, Math.max(...list.map(i => i.width)));
  H = list.reduce((sum, i) => sum + Math.round(i.height * W / i.width), 0) + 24 * (list.length - 1);
}
// Runs fn with another page loaded, then returns to the one being edited.
function withPage(p, fn) {
  keep();
  const now = page;
  use(p);
  const out = fn();
  use(now);
  return out;
}
function use(p) {
  page = p;
  ({front, back, items, stamp, history, future, saved} = p);
  size();
}
function show(p) {
  keep();
  use(p);
  buttons();
  for (const q of pages) q.button.setAttribute('aria-current', q === p);
  p.button.scrollIntoView({block: 'nearest', inline: 'nearest'});
  arrows();
  select(null);
  fit();
}
function thumb(p) {
  if (!pages.includes(p)) return;
  withPage(p, () => {
    const full = document.createElement('canvas'), small = p.button.firstChild;
    full.width = W;
    full.height = H;
    paint(full.getContext('2d'));
    small.height = 56;
    small.width = Math.max(20, Math.round(56 * W / H));
    small.getContext('2d').drawImage(full, 0, 0, small.width, small.height);
  });
}
function addPage(img) {
  const button = document.createElement('button');
  button.type = 'button';
  button.append(document.createElement('canvas'));
  const width = Math.min(2000, img.width);
  const p = {front: img, back: null, items: [], stamp: {x: Math.round(width / 2), y: Math.round(img.height * width / img.width / 2)},
    history: [], future: [], button};
  p.saved = JSON.stringify({items: p.items, stamp: p.stamp});
  button.addEventListener('click', () => show(p));
  $('thumbs').append(button);
  pages.push(p);
  button.setAttribute('aria-label', String(pages.length));
  return p;
}
function start() {
  const id = mode === 'id';
  $('stamp-title').textContent = id ? T.stamp_h : T.wm_h;
  $('purposes').hidden = $('backwrap').hidden = !id;
  $('wording').value = id ? 'guided' : 'own';
  $('wording').parentElement.hidden = !id;
  $('style').value = 'repeat';
  $('who').value = $('owntext').value = $('category').value = '';
  $('adddate').checked = id;
  const now = new Date();
  $('date').value = new Date(now - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  purpose = '';
  for (const b of $('purposes').children) b.setAttribute('aria-pressed', false);
  wording();
  document.body.classList.add('editing');
  $('editor').hidden = false;
  setTool('select');
}
async function addFiles(files) {
  let failed = false;
  for (const file of [...files]) {
    const img = await loadImage(file);
    if (!img) { failed = true; continue; }
    const first = !pages.length;
    const p = addPage(img);
    if (first) { start(); show(p); thumb(p); }
    else thumb(p);
  }
  if (page) { select(selected); arrows(); }
  $('error').textContent = $('msg').textContent = failed ? T.err_open : '';
}
function closeAll() {
  for (const p of pages) { dropImage(p.front); dropImage(p.back); }
  pages = [];
  page = front = back = null;
  $('thumbs').textContent = '';
  document.body.classList.remove('editing');
  $('editor').hidden = true;
  // The page text around the tool is in the page's own language.
  if (lang !== pageLang) location.href = document.querySelector(`nav a[hreflang="${lang}"]`).href;
}
const edited = () => { keep(); return pages.some(p => p.history.length); };
$('file').addEventListener('change', async () => { await addFiles($('file').files); $('file').value = ''; });
$('more').addEventListener('change', async () => { await addFiles($('more').files); $('more').value = ''; });
$('back').addEventListener('change', async () => {
  const file = $('back').files[0];
  $('back').value = '';
  if (!file) return;
  const img = await loadImage(file);
  if (!img) { $('msg').textContent = T.err_open; return; }
  dropImage(back);
  back = img;
  keep();
  size();
  fit();
  thumb(page);
});
$('removepage').addEventListener('click', () => {
  if (history.length && !confirm(T.confirm_close)) return;
  const i = pages.indexOf(page);
  dropImage(front);
  dropImage(back);
  page.button.remove();
  pages.splice(i, 1);
  page = null;
  if (pages.length) show(pages[Math.min(i, pages.length - 1)]);
  else closeAll();
});
$('applyall').addEventListener('click', () => {
  const mark = selected;
  if (!mark || mark === stamp) return;
  for (const p of pages.filter(q => q !== page)) {
    withPage(p, () => {
      items.push({...mark});
      history.push(saved);
      future = [];
      saved = snapshot();
      keep();
    });
    thumb(p);
  }
});
$('close').addEventListener('click', () => {
  if (edited() && !confirm(T.confirm_close)) return;
  closeAll();
});
const drop = $('drop');
for (const type of ['dragover', 'drop']) document.addEventListener(type, e => e.preventDefault());
drop.addEventListener('dragover', () => drop.classList.add('over'));
drop.addEventListener('dragleave', () => drop.classList.remove('over'));
drop.addEventListener('drop', e => { drop.classList.remove('over'); addFiles(e.dataTransfer.files); });
document.addEventListener('paste', e => { if (e.clipboardData.files[0]) addFiles(e.clipboardData.files); });
new ResizeObserver(() => { if (front) fit(); }).observe($('stage'));
addEventListener('beforeunload', e => { if (front && edited()) e.preventDefault(); });

/* ---------- export ---------- */
function ready() {
  if (mode !== 'id' || $('style').value === 'off' || stampText()) return true;
  setTool('select');
  $('msg').textContent = T.err_who;
  $($('wording').value === 'own' ? 'owntext' : 'who').focus();
  return false;
}
function jpeg() {
  const out = document.createElement('canvas');
  out.width = W;
  out.height = H;
  paint(out.getContext('2d'));
  return new Promise(res => out.toBlob(res, 'image/jpeg', 0.9));
}
const imageFile = async () => new File([await jpeg()], 'stamped-image.jpg', {type: 'image/jpeg'});

// A small PDF writer: one A4 page per image, the JPEG embedded as it is.
async function pdfFile() {
  const parts = [], offsets = [];
  let length = 0;
  const add = x => { parts.push(x); length += typeof x === 'string' ? x.length : x.size; };
  const object = (n, body, stream) => {
    offsets[n] = length;
    add(`${n} 0 obj\n${body}\n`);
    if (stream) { add('stream\n'); add(stream); add('\nendstream\n'); }
    add('endobj\n');
  };
  keep();
  const list = [...pages];
  add('%PDF-1.4\n');
  object(1, '<< /Type /Catalog /Pages 2 0 R >>');
  object(2, `<< /Type /Pages /Count ${list.length} /Kids [${list.map((_, i) => `${3 + i * 3} 0 R`).join(' ')}] >>`);
  for (const [i, p] of list.entries()) {
    let w, h;
    const blob = await withPage(p, () => { w = W; h = H; return jpeg(); });
    const [pw, ph] = w > h ? [842, 595] : [595, 842];
    const scale = Math.min((pw - 40) / w, (ph - 40) / h), dw = w * scale, dh = h * scale;
    const draw = `q ${dw.toFixed(2)} 0 0 ${dh.toFixed(2)} ${((pw - dw) / 2).toFixed(2)} ${((ph - dh) / 2).toFixed(2)} cm /Im0 Do Q`;
    const n = 3 + i * 3;
    object(n, `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pw} ${ph}] /Resources << /XObject << /Im0 ${n + 2} 0 R >> >> /Contents ${n + 1} 0 R >>`);
    object(n + 1, `<< /Length ${draw.length} >>`, draw);
    object(n + 2, `<< /Type /XObject /Subtype /Image /Width ${w} /Height ${h} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${blob.size} >>`, blob);
  }
  const xref = length, count = offsets.length;
  add(`xref\n0 ${count}\n0000000000 65535 f \n` + offsets.slice(1).map(o => `${String(o).padStart(10, '0')} 00000 n \n`).join(''));
  add(`trailer\n<< /Size ${count} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`);
  return new File(parts, 'stamped-documents.pdf', {type: 'application/pdf'});
}

function download(file) {
  const url = URL.createObjectURL(file);
  Object.assign(document.createElement('a'), {href: url, download: file.name}).click();
  setTimeout(() => URL.revokeObjectURL(url), 10000);
}
async function busy(button, job) {
  if (!ready()) return;
  button.disabled = true;
  try { await job(); }
  catch (err) { if (err.name !== 'AbortError') $('msg').textContent = T.err_share; }
  button.disabled = false;
}
$('save').addEventListener('click', () => busy($('save'), async () => download(await imageFile())));
$('pdf').addEventListener('click', () => busy($('pdf'), async () => download(await pdfFile())));
if (navigator.canShare && navigator.canShare({files: [new File([''], 'a.jpg', {type: 'image/jpeg'})]})) {
  $('share').hidden = false;
  $('share').addEventListener('click', () => busy($('share'), async () =>
    navigator.share({files: [pages.length > 1 ? await pdfFile() : await imageFile()]})));
}
/* ---------- page arrows and language ---------- */
function arrows() {
  const i = pages.indexOf(page);
  $('prev').disabled = i <= 0;
  $('next').disabled = i < 0 || i >= pages.length - 1;
}
$('prev').addEventListener('click', () => show(pages[pages.indexOf(page) - 1]));
$('next').addEventListener('click', () => show(pages[pages.indexOf(page) + 1]));

// Sets an element's own text, leaving any input or icon inside it alone.
function label(el, value) {
  const node = [...el.childNodes].find(n => n.nodeType === 3 && n.nodeValue.trim());
  if (node) node.nodeValue = value;
}
function markLang() {
  for (const b of document.querySelectorAll('[data-lang]')) b.setAttribute('aria-pressed', b.dataset.lang === lang);
  for (const a of document.querySelectorAll('nav a')) a.toggleAttribute('aria-current', a.hreflang === lang);
  for (const a of document.querySelectorAll('nav a[aria-current]')) a.setAttribute('aria-current', 'page');
}
// Switches language in place, so open images and edits stay.
function setLang(code) {
  const chosen = T.purposes.indexOf(purpose);
  lang = code;
  T = ALL[code];
  document.documentElement.lang = code;
  document.documentElement.dir = T.dir;
  for (const [id, key] of [['close', 'back_btn'], ['undo', 'undo'], ['redo', 'redo']]) $(id).querySelector('span').textContent = T[key];
  for (const id of ['fit', 'share', 'save', 'pdf', 'removepage', 'applyall']) label($(id), T[id]);
  label($('del'), T.delete);
  for (const id of ['zin', 'zout', 'prev', 'next']) $(id).setAttribute('aria-label', T[id]);
  for (const b of document.querySelectorAll('.tool')) {
    const key = b.dataset.tool === 'redact' ? 'redact_t' : b.dataset.tool;
    b.querySelector('span').textContent = T[key];
    b.title = T[key];
  }
  for (const [id, key] of [['wording', 'wording'], ['owntext', 'owntext'], ['category', 'category'], ['adddate', 'adddate'], ['date', 'date'],
    ['style', 'style'], ['stampc', 'color'], ['strength', 'strength'], ['size', 'size'], ['angle', 'angle'], ['back', 'addback'], ['more', 'addpages'],
    ['dofill', 'fill'], ['fillc', 'fill'], ['fillo', 'opacity'], ['doborder', 'border'], ['strokec', 'border'], ['strokew', 'thickness'],
    ['hic', 'color'], ['words', 'words'], ['textc', 'color'], ['texts', 'size']]) label($(id).parentElement, T[key]);
  for (const option of $('wording').options) option.textContent = T[option.value];
  for (const option of $('style').options) option.textContent = T[option.value];
  $('stamp-title').textContent = mode === 'id' ? T.stamp_h : T.wm_h;
  $('who-label').textContent = mode === 'id' ? T.who : T.wm_who;
  $('who').placeholder = T.who_ph;
  [...$('purposes').children].forEach((b, i) => b.textContent = T.purposes[i]);
  if (chosen >= 0) purpose = T.purposes[chosen];
  $('tip').textContent = T['tip_' + tool];
  document.querySelector('.panel .small').textContent = T.note;
  $('thumbs').setAttribute('aria-label', T.pages);
  $('msg').textContent = '';
  markLang();
  if (page) { pages.forEach(thumb); fit(); }
}
for (const b of document.querySelectorAll('[data-lang]')) b.addEventListener('click', () => setLang(b.dataset.lang));
for (const a of document.querySelectorAll('nav a')) a.addEventListener('click', e => {
  if (!pages.length) return;
  e.preventDefault();
  setLang(a.hreflang);
});
markLang();

if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register(new URL('sw.js', document.currentScript.src));
