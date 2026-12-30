(() => {
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const mouse = matchMedia('(hover: hover)').matches;
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- dane firmy ---------- */
const F = window.FIRMA || {};
$('[data-year]').textContent = new Date().getFullYear();

/* ---------- menu: fasolka płynąca jak kropla ---------- */
const menu = $('.menu'), links = $$('a', menu);
const head = $('.head', menu), tail = $('.tail', menu), drip = $('.drip', menu);
let active = links[0], frame = 0;
const pos = { head: { x: 0, w: 0, v: 0 }, tail: { x: 0, w: 0, v: 0 } };

function draw() {
  const h = pos.head, t = pos.tail;
  const speed = Math.min(Math.abs(h.v) / 40, .3);      // im szybciej płynie, tym bardziej płaska
  head.style.width = h.w + 'px';
  head.style.transform = `translateX(${h.x}px) scale(${1 + speed * .4}, ${1 - speed})`;
  const tw = t.w * .62;                                 // ogon jest mniejszy, dzięki czemu ciągnie się za czołem
  tail.style.width = tw + 'px';
  tail.style.transform = `translateX(${t.x + (t.w - tw) / 2}px) scale(1, .78)`;
}
function animate() {
  const tx = active.offsetLeft, w = active.offsetWidth;
  let moving = false;
  for (const [p, k, d] of [[pos.head, .11, .68], [pos.tail, .05, .72]]) {  // dwie sprężyny o różnej sztywności
    p.v = (p.v + (tx - p.x) * k) * d;
    p.x += p.v;
    p.w += (w - p.w) * .18;
    if (Math.abs(p.v) > .05 || Math.abs(tx - p.x) > .3 || Math.abs(w - p.w) > .3) moving = true;
  }
  draw();
  frame = moving ? requestAnimationFrame(animate) : 0;
}
function snap() {
  for (const p of [pos.head, pos.tail]) Object.assign(p, { x: active.offsetLeft, w: active.offsetWidth, v: 0 });
  draw();
}
function setActive(link) {
  if (link === active) return;
  links.forEach(a => a.removeAttribute('aria-current'));
  link.setAttribute('aria-current', 'true');
  active = link;
  if (calm) return snap();
  drip.style.left = link.offsetLeft + link.offsetWidth / 2 - 7 + 'px';
  drip.classList.remove('fall'); void drip.offsetWidth; drip.classList.add('fall');
  if (!frame) frame = requestAnimationFrame(animate);
}
snap();
document.fonts.ready.then(snap);
addEventListener('resize', snap);

let lock = 0;   // podczas przewijania po kliknięciu fasolka płynie prosto do celu
links.forEach(a => a.addEventListener('click', e => {
  lock = Date.now() + 900;
  setActive(a);
  if (!calm && e.clientX) {
    const r = document.createElement('span');
    r.className = 'ripple';
    r.style.cssText = `left:${e.clientX}px;top:${e.clientY}px`;
    document.body.append(r);
    r.addEventListener('animationend', () => r.remove());
  }
}));
const sections = links.map(a => $(a.hash));
function spy() {
  $('.bar').classList.toggle('scrolled', scrollY > 20);
  if (Date.now() < lock) return;
  let i = 0;
  sections.forEach((s, n) => { if (s.getBoundingClientRect().top < innerHeight * .45) i = n; });
  if (innerHeight + scrollY >= document.documentElement.scrollHeight - 4) i = links.length - 1;
  setActive(links[i]);
}
addEventListener('scroll', spy, { passive: true });
addEventListener('scrollend', () => { lock = 0; spy(); });
spy();

/* ---------- pojawianie się przy przewijaniu ---------- */
const io = new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
}), { threshold: .12 });
$$('.reveal, .tile').forEach(el => io.observe(el));

/* ---------- usługi: przesuwanie i zmieniające się zdjęcia ---------- */
const slider = $('.slider'), track = $('.track'), slides = $$('.slide'), tabs = $$('.tabs button');
let current = 0;
function go(n) {
  current = (n + slides.length) % slides.length;
  track.style.transform = `translateX(${-100 * current}%)`;
  slides.forEach((s, i) => { s.classList.toggle('on', i === current); s.inert = i !== current; });
  tabs.forEach((t, i) => t.setAttribute('aria-pressed', i === current));
  $('.counter').textContent = `${current + 1} / ${slides.length}`;
}
const order = imgs => imgs.forEach((im, i) => im.dataset.pos = i);
const stacks = $$('.stack').map(st => {
  const imgs = $$('img', st);
  order(imgs);
  const next = () => { imgs.push(imgs.shift()); order(imgs); };
  st.addEventListener('click', next);
  return { st, next };
});
if (!calm) setInterval(() => {
  const { st, next } = stacks[current];
  if (!document.hidden && !(mouse && st.matches(':hover'))) next();
}, 3200);
tabs.forEach((t, i) => t.addEventListener('click', () => go(i)));
$$('.slider-nav .arrow').forEach(b => b.addEventListener('click', () => go(current + +b.dataset.dir)));
function swipe(el, cb) {
  let x = null, y = 0;
  el.addEventListener('pointerdown', e => { x = e.clientX; y = e.clientY; });
  el.addEventListener('pointerup', e => {
    if (x === null) return;
    const dx = e.clientX - x;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(e.clientY - y)) cb(dx < 0 ? 1 : -1);
    x = null;
  });
  el.addEventListener('pointercancel', () => x = null);
  el.addEventListener('dragstart', e => e.preventDefault());
}
swipe(slider, d => go(current + d));
go(0);
$$('[data-service]').forEach(a => a.addEventListener('click', () => $('select[name=service]').value = a.dataset.service));

/* ---------- galeria: przechylanie 3D i powiększanie ---------- */
const albums = window.REALIZACJE || [], gallery = $('.gallery');
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };
const src = (a, z, small) => `assets/realizacje/${a.id}/${z.plik}${small ? '-s' : ''}.webp`;
const howMany = n => n + (n === 1 ? ' zdjęcie' : n % 10 > 1 && n % 10 < 5 && (n % 100 < 12 || n % 100 > 14) ? ' zdjęcia' : ' zdjęć');
albums.forEach(a => {
  const t = el('button', 'tile ' + (a.uklad || '')), img = el('img'), label = el('span');
  t.type = 'button';
  img.loading = 'lazy'; img.alt = ''; img.src = src(a, a.zdjecia[(a.okladka || 1) - 1], a.uklad !== 'wide');
  label.append(el('small', '', a.kategoria), a.tytul);
  t.append(img, el('b', 'count', howMany(a.zdjecia.length)), label);
  gallery.append(t);
  io.observe(t);
});
const tiles = $$('.tile'), box = $('.lightbox'), big = $('figure img', box), cap = $('figcaption', box);
tiles.forEach(t => {
  t.addEventListener('pointermove', e => {
    if (calm || e.pointerType !== 'mouse') return;
    const r = t.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
    t.style.setProperty('--rx', (0.5 - y) * 12 + 'deg');
    t.style.setProperty('--ry', (x - 0.5) * 12 + 'deg');
    t.style.setProperty('--mx', x * 100 + '%');
    t.style.setProperty('--my', y * 100 + '%');
  });
  t.addEventListener('pointerleave', () => { t.style.removeProperty('--rx'); t.style.removeProperty('--ry'); });
});
const album = $('.album'), shots = $('.shots', album), works = $('#realizacje');
let job = albums[0], shown = 0, busy = false;
const center = r => [r.left + r.width / 2, r.top + r.height / 2];
// rozpuszczanie: element rozmywa się i znika jak kropla w wodzie
const dissolve = (e, delay = 0) => e.animate(
  [{ opacity: 1, filter: 'blur(0)', transform: 'none' }, { opacity: 0, filter: 'blur(18px)', transform: 'scale(1.08)' }],
  { duration: 550, delay, easing: 'ease-in', fill: 'both' });
function swap(open) {
  gallery.hidden = open;
  album.hidden = !open;
  works.classList.toggle('opened', open);
  const top = (open ? album : works).getBoundingClientRect().top, bar = $('.bar').getBoundingClientRect().bottom;
  if (top < bar || top > innerHeight * .4) scrollBy({ top: top - bar - 20, behavior: 'instant' });
}
async function openAlbum(i) {
  if (busy) return;
  busy = true;
  job = albums[i];
  $('.tag', album).textContent = job.kategoria;
  $('h3', album).textContent = job.tytul;
  $('.about', album).textContent = job.opis;
  $('.scope', album).hidden = !job.zakres;
  $('.scope ul', album).replaceChildren(...(job.zakres || []).map(z => el('li', '', z)));
  shots.replaceChildren(...job.zdjecia.map((z, n) => {
    const b = el('button', 'shot'), img = el('img');
    b.type = 'button';
    b.style.setProperty('--r', z.proporcje || .75);
    b.style.setProperty('--i', n);
    img.src = src(job, z, true); img.alt = z.opis;
    b.append(img);
    if (z.przed) b.append(el('b', 'count', 'Przed'));
    b.addEventListener('click', () => show(n, b.getBoundingClientRect()));
    return b;
  }));
  const cover = shots.children[(job.okladka || 1) - 1];
  let gone = [];
  if (!calm) {
    gone = tiles.filter(t => t !== tiles[i]).map((t, n) => dissolve(t, n * 90));
    await Promise.all(gone.map(g => g.finished));
  }
  const from = tiles[i].getBoundingClientRect();
  swap(true);
  gone.forEach(g => g.cancel());
  if (!calm) {
    // kliknięte zdjęcie płynie na swoje miejsce w galerii
    cover.style.animation = 'none';
    cover.style.zIndex = 2;
    const to = cover.getBoundingClientRect(), [fx, fy] = center(from), [tx, ty] = center(to);
    cover.animate([{ transform: `translate(${fx - tx}px, ${fy - ty}px) scale(${Math.max(from.width / to.width, from.height / to.height)})` }, { transform: 'none' }],
      { duration: 800, easing: 'cubic-bezier(.22,1,.36,1)' }).finished.then(() => { cover.style.zIndex = ''; });
  }
  $('h3', album).focus({ preventScroll: true });
  busy = false;
}
async function closeAlbum() {
  if (busy || album.hidden) return;
  busy = true;
  const gone = calm ? null : dissolve(album);
  if (gone) await gone.finished;
  swap(false);
  if (gone) gone.cancel();
  if (!calm) tiles.forEach((t, n) => t.animate(
    [{ opacity: 0, filter: 'blur(18px)' }, { opacity: 1, filter: 'blur(0)' }],
    { duration: 650, delay: n * 80, easing: 'ease-out', fill: 'backwards' }));
  tiles[albums.indexOf(job)].focus({ preventScroll: true, focusVisible: false });
  busy = false;
}
$$('.back', album).forEach(b => b.addEventListener('click', closeAlbum));
document.addEventListener('keydown', e => { if (e.key === 'Escape' && !box.open) closeAlbum(); });
function show(i, from) {
  const list = job.zdjecia;
  shown = (i + list.length) % list.length;
  const z = list[shown];
  big.src = src(job, z);
  big.alt = z.opis;
  cap.textContent = `${z.przed ? 'Przed: ' : ''}${z.opis} (${shown + 1} / ${list.length})`;
  if (!box.open) box.showModal();
  if (calm) return;
  big.decode().catch(() => {}).then(() => {
    const to = big.getBoundingClientRect();
    const start = from
      ? `translate(${from.left + from.width / 2 - to.left - to.width / 2}px, ${from.top + from.height / 2 - to.top - to.height / 2}px) scale(${from.width / to.width})`
      : 'scale(.92)';
    big.animate([{ transform: start, opacity: from ? .5 : 0 }, { transform: 'none', opacity: 1 }],
      { duration: from ? 550 : 350, easing: 'cubic-bezier(.22,1,.36,1)' });
  });
}
tiles.forEach((t, i) => t.addEventListener('click', () => openAlbum(i)));
$('.close', box).addEventListener('click', () => box.close());
$('.prev', box).addEventListener('click', () => show(shown - 1));
$('.next', box).addEventListener('click', () => show(shown + 1));
box.addEventListener('click', e => { if (e.target === box) box.close(); });
box.addEventListener('keydown', e => {
  if (e.key === 'ArrowLeft') show(shown - 1);
  if (e.key === 'ArrowRight') show(shown + 1);
});
swipe(box, d => show(shown + d));

/* ---------- formularz ---------- */
const form = $('.form'), status = $('.status');
form.addEventListener('input', e => e.target.classList.remove('bad'));
form.addEventListener('submit', async e => {
  e.preventDefault();
  if (form.website.value) return;                       // pułapka na boty
  const bad = [...form.elements].filter(el => el.willValidate && !el.validity.valid);
  [...form.elements].forEach(el => el.classList?.toggle('bad', bad.includes(el)));
  if (bad.length) { status.textContent = 'Uzupełnij zaznaczone pola i zgodę na kontakt.'; bad[0].focus(); return; }
  const d = new FormData(form);
  d.delete('website');
  const body = `Imię i nazwisko: ${d.get('name')}\nTelefon: ${d.get('phone')}\nE-mail: ${d.get('email')}\nUsługa: ${d.get('service')}\n\n${d.get('message')}`;
  const mail = `mailto:${F.email}?subject=${encodeURIComponent('Zapytanie: ' + d.get('service'))}&body=${encodeURIComponent(body)}`;
  if (F.formularzUrl) {
    status.textContent = '';
    const data = {
      'Imię i nazwisko': d.get('name'), Telefon: d.get('phone'), 'Usługa': d.get('service'), 'Wiadomość': d.get('message')
    };
    if (d.get('email')) data.email = d.get('email');    // adres do odpowiedzi
    // podziękowanie od razu, wysyłka w tle; gdy się nie uda, formularz wraca z wpisaną treścią
    const sent = $('.sent'), stay = ev => ev.preventDefault();
    const go = n => n.scrollIntoView({ block: 'center', behavior: calm ? 'auto' : 'smooth' });
    $('[data-imie]', sent).textContent = ', ' + d.get('name').trim().split(/\s+/)[0];
    form.hidden = true;
    sent.hidden = false;
    $('h3', sent).focus({ preventScroll: true });
    go(sent);
    addEventListener('beforeunload', stay);             // ostrzeż, jeśli ktoś zamyka stronę przed końcem wysyłki
    try {
      const post = async (url, extra, limit) => {
        const res = await fetch(url, {
          method: 'POST', body: JSON.stringify({ ...data, ...extra }), signal: AbortSignal.timeout(limit),
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' }
        });
        const out = await res.json();
        if (!res.ok || String(out.success) !== 'true') throw new Error(out.message || res.status);
      };
      const temat = `Zapytanie ze strony: ${d.get('service')} – ${d.get('name')}`;
      await post(F.formularzUrl, { access_key: F.formularzKlucz, from_name: 'Strona HydroDuo', subject: temat }, 15000)
        .catch(err => { if (!F.formularzZapas) throw err; return post(F.formularzZapas, { _subject: temat, _template: 'table' }, 45000); });
      form.remove();
    } catch (err) {
      const a = el('a', '', 'wyślij ją ze swojej poczty');
      a.href = mail;
      sent.hidden = true;
      form.hidden = false;
      status.replaceChildren(err.name === 'TimeoutError'
        ? 'Serwer nie potwierdził wysłania. Dla pewności zadzwoń do nas albo '
        : 'Jednak nie udało się wysłać wiadomości. Spróbuj jeszcze raz, zadzwoń do nas albo ', a, '.');
      $('button[type=submit]', form).focus({ preventScroll: true });
      go(status);
    } finally {
      removeEventListener('beforeunload', stay);
    }
  } else {
    location.href = mail;
    status.textContent = 'Otwieramy Twój program pocztowy – wyślij wiadomość, żeby do nas dotarła.';
  }
});
})();
