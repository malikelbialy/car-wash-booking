const $ = id => document.getElementById(id), all = (s, r = document) => [...r.querySelectorAll(s)];
const book = { car: 1, services: new Set(['out', 'in']), extras: new Set(), day: 0, time: null, area: '', map: '', touched: false };

/* ---------- prices ---------- */
const listOf = b => [...b.services].map(id => SERVICES[id]);
const extrasOf = b => [...b.extras].map(id => EXTRAS[id]);
function sum(b) {
  const extra = extrasOf(b).reduce((s, e) => s + e.price, 0), both = b.services.has('out') && b.services.has('in');
  const add = key => listOf(b).reduce((s, x) => s + x[key][b.car], 0);
  return { now: add('price') + extra - (both ? TOGETHER[b.car] : 0), was: add('was') + extra };
}
const NAMES = { out: 'غسيل خارجي', in: 'تنظيف داخلي', 'in,out': 'غسيل خارجي وداخلي', polish: 'تلميع خارجي', 'in,polish': 'تلميع وتنظيف داخلي' };
const keyOf = set => [...set].sort().join();
function lasting(m) {
  const h = Math.floor(m / 60), part = { 0: '', 15: ' وربع', 30: ' ونص', 45: ' و45 دقيقة' }[m % 60];
  return h ? (h === 1 ? 'ساعة' : h === 2 ? 'ساعتين' : `${h} ساعات`) + part : `${m} دقيقة`;
}

/* ---------- time, always Riyadh ---------- */
const riyadh = (plus = 0) => new Date(Date.now() + (3 + plus * 24) * 36e5); // read with getUTC*
const clock = h => `${h % 12 || 12} ${h < 12 ? 'الصبح' : h < 15 ? 'الظهر' : h < 18 ? 'العصر' : 'المساء'}`;
const dayName = i => ['اليوم', 'بكرة'][i] || 'يوم ' + riyadh(i).toLocaleDateString('ar', { weekday: 'long', timeZone: 'UTC' });
function times(day) {
  const n = riyadh(), from = n.getUTCHours() + n.getUTCMinutes() / 60 + SHOP.lead, out = [];
  for (let h = SHOP.opens; h + SHOP.every <= SHOP.closes; h += SHOP.every) if (day || h >= from) out.push(h);
  return out;
}

/* ---------- words that open a list ---------- */
function fill(slot, options, value, text) {
  const s = slot.querySelector('select');
  s.innerHTML = options.map(([v, t]) => `<option value="${v}">${t}</option>`).join(''); s.value = value;
  slot.querySelector('b').textContent = text;
}
const roll = new WeakMap();
function number(el, to) { // prices count to their new value instead of jumping
  const from = roll.get(el) ?? to; roll.set(el, to);
  if (from === to || matchMedia('(prefers-reduced-motion: reduce)').matches) { el.textContent = to; return; }
  const t0 = performance.now();
  (function step(now) { const t = Math.min(1, (now - t0) / 380); el.textContent = Math.round(from + (to - from) * (1 - (1 - t) ** 3)); if (t < 1 && roll.get(el) === to) requestAnimationFrame(step); })(t0);
}

const priceLine = `<p class="price"><span class="slot js-car" data-form="of"><b></b><select aria-label="حجم السيارة"></select></span><s></s><strong><span></span> ريال</strong></p>`;
all('.buy').forEach(b => { b.innerHTML = `${priceLine}<button type="button" class="btn"></button>`; });
all('.more').forEach(m => { m.innerHTML = m.dataset.extras.split(' ').map(id => `<label><input type="checkbox" value="${id}"><span>${EXTRAS[id].name}</span><b>${EXTRAS[id].price} ريال</b></label>`).join(''); });
$('districts').innerHTML = SHOP.districts.map(d => `<button type="button" value="${d}">${d}</button>`).join(' ');
$('askArea').href = `https://wa.me/${SHOP.whatsapp}?text=${encodeURIComponent('السلام عليكم، توصلون لحي ')}`;

function draw() {
  all('.js-car').forEach(s => fill(s, CARS.map((c, i) => [i, c.name]), book.car, CARS[book.car][s.dataset.form]));
  all('.buy').forEach(b => {
    const pack = PACKS[b.dataset.pack], id = b.dataset.service, btn = b.querySelector('.btn');
    const cost = sum({ car: book.car, services: new Set(pack ? pack.services : [id]), extras: new Set(pack ? pack.extras : []) });
    b.querySelector('s').textContent = cost.was; number(b.querySelector('strong span'), cost.now);
    if (pack) { btn.textContent = pack.label; return; }
    const on = book.touched && book.services.has(id), inside = id === 'out' && book.touched && book.services.has('polish');
    btn.textContent = inside ? 'داخل مع التلميع' : on ? 'انضاف. تشيله؟' : 'ضيفه للموعد';
    btn.setAttribute('aria-pressed', on); btn.disabled = inside;
  });
  all('.more input').forEach(i => { i.checked = book.extras.has(i.value); });
  all('#districts button').forEach(b => b.setAttribute('aria-pressed', b.value === book.area));

  const packs = Object.entries(NAMES), key = keyOf(book.services);
  fill($('s-pack'), key ? packs : [['', 'اختر الخدمة'], ...packs], key, NAMES[key] || 'اختر الخدمة');
  fill($('s-day'), [0, 1, 2, 3, 4, 5, 6].filter(i => times(i).length).map(i => [i, dayName(i)]), book.day, dayName(book.day));
  fill($('s-time'), times(book.day).map(h => [h, clock(h)]), book.time, `الساعة ${clock(book.time)}`);
  const other = book.area === '*';
  fill($('s-area'), [['', 'اختر الحي'], ...SHOP.districts.map(d => [d, d]), ['*', 'حي ثاني']], book.area, other ? 'حي' : book.area ? `حي ${book.area}` : 'أي حي؟');
  $('s-area').classList.toggle('empty', !book.area); $('s-pack').classList.toggle('empty', !key);
  $('areaOther').hidden = !other;

  const cost = sum(book), saved = cost.was - cost.now, mins = listOf(book).reduce((s, x) => s + x.mins, 0);
  $('was').textContent = key ? cost.was : ''; number($('now'), cost.now); number($('dockNow'), cost.now);
  $('save').textContent = key ? `توفر ${saved} ريال، وتاخذ حوالي ${lasting(mins)}${book.extras.size ? `. معها ${extrasOf(book).map(e => e.name).join(' و')}` : ''}` : '';
  $('dockName').textContent = NAMES[key] || '';
  dock();
}

/* ---------- choosing ---------- */
function toggle(id) {
  if (!book.touched) { book.services = new Set(); book.touched = true; }
  if (book.services.has(id)) book.services.delete(id); else { book.services.add(id); if (id === 'polish') book.services.delete('out'); }
  draw();
}
document.addEventListener('change', e => {
  const t = e.target;
  if (t.closest('.js-car')) { book.car = +t.value; draw(); }
  else if (t.closest('.more')) { if (!book.touched) { book.services = new Set([t.closest('.txt').querySelector('.buy').dataset.service]); book.touched = true; } book.extras[t.checked ? 'add' : 'delete'](t.value); draw(); }
  else if (t.id === 'pack') { book.services = new Set(t.value.split(',')); book.touched = true; draw(); clear('pack'); }
  else if (t.id === 'day') { book.day = +t.value; const list = times(book.day); if (!list.includes(book.time)) book.time = list[0]; draw(); }
  else if (t.id === 'time') { book.time = +t.value; draw(); }
  else if (t.id === 'area') { book.area = t.value; draw(); clear('area'); if (t.value === '*') $('areaOther').focus(); }
});
all('.buy').forEach(b => b.querySelector('.btn').addEventListener('click', () => {
  const pack = PACKS[b.dataset.pack]; if (!pack) { toggle(b.dataset.service); return; }
  book.services = new Set(pack.services); pack.extras.forEach(x => book.extras.add(x)); book.touched = true; draw(); $('book').scrollIntoView();
}));
$('districts').addEventListener('click', e => { if (e.target.value) { book.area = e.target.value; draw(); clear('area'); $('book').scrollIntoView(); } });

/* ---------- the plate: 17 letters, each with its fixed Latin pair ---------- */
const LETTERS = { ا: 'A', ب: 'B', ح: 'J', د: 'D', ر: 'R', س: 'S', ص: 'X', ط: 'T', ع: 'E', ق: 'G', ك: 'K', ل: 'L', م: 'Z', ن: 'N', ه: 'H', و: 'U', ى: 'V' };
let plateDigits = '';
const tidy = c => ({ أ: 'ا', إ: 'ا', آ: 'ا', ي: 'ى', ة: 'ه' }[c] || c);
const latin = (el, text, sample) => { el.innerHTML = [...(text || sample)].map(c => `<span>${c}</span>`).join(''); el.classList.toggle('blank', !text); };
$('pl').addEventListener('input', () => {
  const typed = [...$('pl').value].map(tidy).filter(c => /[\u0621-\u064A]/.test(c)), bad = typed.find(c => !LETTERS[c]), good = typed.filter(c => LETTERS[c]).slice(0, 3);
  $('pl').value = good.join(' '); latin($('plEn'), good.map(c => LETTERS[c]).join(''), 'ABJ');
  $('plNote').textContent = bad ? `حرف "${bad}" ما ينكتب على لوحات السعودية.` : '';
});
$('pn').addEventListener('input', () => {
  const digits = $('pn').value.replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/\D/g, '').slice(0, 4);
  $('pn').value = digits.replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[d]); latin($('pnEn'), digits, '1234'); plateDigits = digits;
});
latin($('plEn'), '', 'ABJ'); latin($('pnEn'), '', '1234');
const plate = () => [$('pl').value, plateDigits].filter(Boolean).join('  ');

/* ---------- words you type ---------- */
all('.fill').forEach(i => { const fit = () => { i.style.width = `${Math.max(i.value.length, i.placeholder.length * .8) * .52 + .6}em`; }; i.addEventListener('input', () => { fit(); clear(i.id === 'name' ? 'name' : 'area'); }); fit(); });

$('locate').addEventListener('click', () => {
  const btn = $('locate'), say = t => { $('loc').textContent = t; };
  if (!navigator.geolocation) { say('متصفحك ما يدعم تحديد الموقع. الحي يكفي.'); return; }
  btn.disabled = true; btn.textContent = 'نحدد موقعك…';
  navigator.geolocation.getCurrentPosition(p => {
    book.map = `https://maps.google.com/?q=${p.coords.latitude.toFixed(5)},${p.coords.longitude.toFixed(5)}`;
    btn.disabled = false; btn.textContent = 'حدّث موقعي'; say('موقعك بيوصل مع الحجز.');
  }, () => { btn.disabled = false; btn.textContent = 'أرفق موقعي على الخريطة'; say('ما وصلنا لموقعك. اسمح للمتصفح بالموقع وجرّب، أو كمّل بالحي.'); }, { timeout: 10000 });
});

/* ---------- sending ---------- */
const place = () => book.area === '*' ? $('areaOther').value.trim() : book.area;
const RULES = {
  pack: ['اختر خدمة وحدة على الأقل.', () => book.services.size, () => $('pack')],
  area: ['اختر الحي عشان نعرف نوصلك.', () => place(), () => book.area === '*' ? $('areaOther') : $('area')],
  name: ['اكتب اسمك عشان الفني يناديك فيه.', () => $('name').value.trim(), () => $('name')]
};
const wrong = new Set();
function errors() {
  $('errs').innerHTML = Object.keys(RULES).filter(k => wrong.has(k)).map(k => `<li>${RULES[k][0]}</li>`).join('');
  $('s-pack').classList.toggle('bad', wrong.has('pack')); $('s-area').classList.toggle('bad', wrong.has('area'));
  $('areaOther').toggleAttribute('aria-invalid', wrong.has('area')); $('name').toggleAttribute('aria-invalid', wrong.has('name'));
}
function clear(k) { if (wrong.delete(k)) errors(); }
function message() {
  const c = sum(book);
  return [`حجز جديد من موقع ${SHOP.name}`, '', `الاسم: ${$('name').value.trim()}`, `السيارة: ${CARS[book.car].name}${plate() ? `، لوحة ${plate()}` : ''}`, `الخدمة: ${NAMES[keyOf(book.services)]}`,
    ...extrasOf(book).map(e => `معها: ${e.name}`), `الموعد: ${dayName(book.day)}، ${clock(book.time)}`, `الحي: ${place()}`, ...(book.map ? [`الموقع: ${book.map}`] : []), '', `المجموع: ${c.now} ريال بدل ${c.was}`].join('\n');
}
$('form').addEventListener('submit', e => {
  e.preventDefault(); wrong.clear(); Object.keys(RULES).forEach(k => { if (!RULES[k][1]()) wrong.add(k); }); errors();
  const first = Object.keys(RULES).find(k => wrong.has(k)); if (first) { RULES[first][2]().focus(); return; }
  if (!times(book.day).includes(book.time)) { book.time = times(book.day)[0] ?? times(++book.day)[0]; draw(); } // the page was left open past the slot
  $('msg').textContent = message(); $('send').href = `https://wa.me/${SHOP.whatsapp}?text=${encodeURIComponent(message())}`; $('sheet').showModal();
});
$('back').addEventListener('click', () => $('sheet').close());
$('sheet').addEventListener('click', e => { if (e.target === $('sheet')) $('sheet').close(); });

/* ---------- page chrome ---------- */
let inBook = false;
function dock() { const on = book.touched && book.services.size > 0 && !inBook; $('dock').classList.toggle('up', on); $('dock').setAttribute('aria-hidden', !on); $('dock').querySelector('a').tabIndex = on ? 0 : -1; pin(); }
new IntersectionObserver(es => { inBook = es[0].isIntersecting; dock(); }, { rootMargin: '0px 0px -25% 0px' }).observe($('book'));
new IntersectionObserver(es => $('bar').classList.toggle('solid', !es[0].isIntersecting), { rootMargin: '-72px 0px 0px 0px' }).observe($('top'));
let y0 = scrollY; // the bar leaves while reading down and comes back on the way up
addEventListener('scroll', () => { const y = scrollY; if (Math.abs(y - y0) < 6) return; $('bar').classList.toggle('away', y > y0 && y > innerHeight * .8); y0 = y; }, { passive: true });
// Each service slides over the one before it. A panel taller than the screen pins by its bottom edge, above the total bar when that is showing.
function pin() { const room = innerHeight - ($('dock').classList.contains('up') ? $('dock').offsetHeight : 0); all('.panel').forEach(p => { p.style.top = `${Math.min(0, room - p.offsetHeight)}px`; }); }
addEventListener('resize', pin); addEventListener('load', pin); pin();

// Tabbing back can land inside a panel that the next one already covers: bring it up again.
document.addEventListener('focusin', e => {
  const p = e.target.closest('.panel'), over = p && all('.panel')[all('.panel').indexOf(p) + 1];
  if (over && e.target.matches(':focus-visible') && over.getBoundingClientRect().top < e.target.getBoundingClientRect().bottom) scrollTo(0, scrollY + p.previousElementSibling.getBoundingClientRect().top + Math.max(0, p.offsetHeight - innerHeight));
});

document.querySelector('.brand').textContent = SHOP.name;
if (GIVEN) document.title = `${GIVEN}، غسيل متنقل بالبخار`;

if (!times(0).length) book.day = 1;
book.time = times(book.day)[0];
draw();
