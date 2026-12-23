const $ = id => document.getElementById(id);
const pick = { car: 1, service: 'full', extras: new Set(), day: 0, slot: null, map: '' };
const HOUR = 36e5;
const riyadh = (plusDays = 0) => new Date(Date.now() + 3 * HOUR + plusDays * 24 * HOUR); // read with getUTC*
const service = () => SERVICES.find(s => s.id === pick.service);
const extras = () => EXTRAS.filter(e => pick.extras.has(e.id));
const total = key => service()[key][pick.car] + extras().reduce((s, e) => s + e.price, 0);
const clock = h => { const x = h % 24; return `${x % 12 || 12} ${x < 4 ? 'الليل' : x < 12 ? 'الصبح' : x < 15 ? 'الظهر' : x < 18 ? 'العصر' : 'المساء'}`; };
const length = m => m < 60 ? `${m} دقيقة` : m === 60 ? 'ساعة' : m === 90 ? 'ساعة ونص' : m === 120 ? 'ساعتين' : `${m / 60} ساعات`;
const dayName = i => i === 0 ? 'اليوم' : i === 1 ? 'بكرة' : riyadh(i).toLocaleDateString('ar', { weekday: 'long', timeZone: 'UTC' });

function slotsFor(day) {
  const now = riyadh(), from = now.getUTCHours() + now.getUTCMinutes() / 60 + SHOP.leadHours, out = [];
  for (let h = SHOP.opens; h + SHOP.slotHours <= SHOP.closes; h += SHOP.slotHours) if (day || h >= from) out.push(h);
  return out;
}

function drawServices() {
  $('services').innerHTML = SERVICES.map(s => `
    <label class="svc"><input type="radio" name="service" value="${s.id}"${s.id === pick.service ? ' checked' : ''}>
      <img src="${photo(s.img, 300)}" alt="" width="104" height="104" loading="lazy">
      <span class="svc-t"><b>${s.name}</b><small>${length(s.mins)}</small><span class="inc">${s.inc.join('، ')}</span></span>
      <span class="svc-p"><s>${s.was[pick.car]}</s><strong>${s.price[pick.car]}</strong> ريال</span>
    </label>`).join('');
}
function drawSlots() {
  const list = slotsFor(pick.day);
  if (!list.includes(pick.slot)) pick.slot = null;
  $('slots').innerHTML = list.length
    ? list.map(h => `<label class="chip"><input type="radio" name="slot" value="${h}"${h === pick.slot ? ' checked' : ''}><span>${clock(h)}</span></label>`).join('')
    : '<p class="hint">خلصت مواعيد اليوم. اختر بكرة.</p>';
}
function drawSummary() {
  const s = service(), c = CARS[pick.car];
  const url = photo(s.img, 700);
  if ($('sumImg').src !== url) $('sumImg').src = url;
  $('sumName').textContent = s.name;
  $('sumList').innerHTML = [`سيارة ${c.name}`, ...extras().map(e => e.name), pick.slot === null ? 'الموعد: ما حددته' : `${dayName(pick.day)}، ${clock(pick.slot)}`].map(t => `<li>${t}</li>`).join('');
  $('was').textContent = `${total('was')} ريال`;
  $('now').textContent = `${total('price')} ريال`;
}

const ERR = { slot: 'اختر وقت يناسبك.', area: 'اكتب الحي عشان نعرف نوصلك.', name: 'اكتب اسمك عشان الفني يناديك فيه.' };
const setErr = (k, on) => { $('e-' + k).textContent = on ? ERR[k] : ''; if ($(k)) $(k).toggleAttribute('aria-invalid', on); };

function message() {
  const s = service();
  return [`حجز جديد لـ ${SHOP.name}`, '', `الاسم: ${$('name').value.trim()}`, `السيارة: ${CARS[pick.car].name}`, `الخدمة: ${s.name} (${length(s.mins)})`,
    ...extras().map(e => `إضافة: ${e.name}`), `الموعد: ${dayName(pick.day)}، ${clock(pick.slot)}`, `الحي: ${$('area').value.trim()}`,
    ...(pick.map ? [`الموقع: ${pick.map}`] : []), `المجموع: ${total('price')} ريال`].join('\n');
}

$('cars').innerHTML = CARS.map((c, i) => `<label class="car"><input type="radio" name="car" value="${i}"${i === pick.car ? ' checked' : ''}>
  <span><svg viewBox="0 0 120 58" aria-hidden="true"><path d="${c.path}"/><circle cx="29" cy="46" r="10"/><circle cx="91" cy="46" r="10"/></svg><b>${c.name}</b><small>${c.eg}</small></span></label>`).join('');
$('extras').innerHTML = EXTRAS.map(e => `<label class="chip"><input type="checkbox" value="${e.id}"><span>${e.name}، ${e.price} ريال</span></label>`).join('');
if (!slotsFor(0).length) pick.day = 1;
$('days').innerHTML = [0, 1, 2, 3, 4].map(i => `<label class="chip"><input type="radio" name="day" value="${i}"${i === pick.day ? ' checked' : ''}><span>${dayName(i)}</span></label>`).join('');
drawServices(); drawSlots(); drawSummary();

$('cars').onchange = e => { pick.car = +e.target.value; drawServices(); drawSummary(); };
$('services').onchange = e => { pick.service = e.target.value; drawSummary(); };
$('extras').onchange = e => { pick.extras[e.target.checked ? 'add' : 'delete'](e.target.value); drawSummary(); };
$('days').onchange = e => { pick.day = +e.target.value; drawSlots(); drawSummary(); };
$('slots').onchange = e => { pick.slot = +e.target.value; setErr('slot', false); drawSummary(); };
['area', 'name'].forEach(k => $(k).oninput = () => { if ($(k).value.trim()) setErr(k, false); });

$('locate').onclick = () => {
  if (!navigator.geolocation) { $('loc').textContent = 'متصفحك ما يدعم تحديد الموقع. اكتب الحي ويكفي.'; return; }
  $('locate').disabled = true; $('locate').textContent = 'نحدد موقعك…';
  navigator.geolocation.getCurrentPosition(p => {
    pick.map = `https://maps.google.com/?q=${p.coords.latitude.toFixed(5)},${p.coords.longitude.toFixed(5)}`;
    $('locate').disabled = false; $('locate').textContent = 'حدّث موقعي'; $('loc').textContent = 'أرفقنا موقعك مع الحجز.';
  }, () => { $('locate').disabled = false; $('locate').textContent = 'أرفق موقعي على الخريطة'; $('loc').textContent = 'ما قدرنا نوصل لموقعك. اسمح للمتصفح بالموقع، أو اكتب الحي ويكفي.'; }, { timeout: 10000 });
};

$('form').onsubmit = e => {
  e.preventDefault();
  const missing = { slot: pick.slot === null, area: !$('area').value.trim(), name: !$('name').value.trim() };
  Object.entries(missing).forEach(([k, on]) => setErr(k, on));
  const first = Object.keys(missing).find(k => missing[k]);
  if (first) { ($(first) || document.querySelector('[name=slot]') || $('days')).focus?.(); $('e-' + first).scrollIntoView({ block: 'center' }); return; }
  $('msg').textContent = message();
  $('send').href = `https://wa.me/${SHOP.whatsapp}?text=${encodeURIComponent(message())}`;
  $('sheet').showModal();
};
$('back').onclick = () => $('sheet').close();
$('sheet').onclick = e => { if (e.target === $('sheet')) $('sheet').close(); };
