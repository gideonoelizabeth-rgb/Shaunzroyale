/* Shaunz Royale — customer website */
(function () {
  const { esc, fmtDate, fmtTime, todayISO, addDays } = SR;
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const app = $('#app');
  const S = () => SR.get().settings;
  let bk = null; // booking wizard state

  /* ---------- helpers ---------- */
  function toast(msg) { const t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status'); t.textContent = msg; document.body.appendChild(t); setTimeout(() => t.remove(), 3200); }
  const mapsUrl = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent('Shaunz Royale Akure Shebi Junction Ilesha-Owo Express Road');
  // one or more numbers separated by commas; each becomes its own tap-to-call link
  const phoneLinks = (p) => String(p || '').split(/[,;]/).map((x) => x.trim()).filter(Boolean).map((x) => '<a href="tel:' + esc(x.replace(/[^\d+]/g, '')) + '">' + esc(x) + '</a>').join(' · ');
  const waLink = (text) => S().whatsapp ? 'https://wa.me/' + SR.normPhone(S().whatsapp) + '?text=' + encodeURIComponent(text) : '';
  function field(id, label, control, o) {
    o = o || {};
    return '<div class="field" id="f_' + id + '"><label for="' + id + '">' + label + (o.req ? ' <span class="req" aria-hidden="true">*</span>' : '') + '</label>' + control +
      (o.hint ? '<div class="hint">' + o.hint + '</div>' : '') + '<div class="err" id="e_' + id + '" role="alert"></div></div>';
  }
  const val = (id) => { const el = document.getElementById(id); return el ? (el.type === 'checkbox' ? el.checked : el.value.trim()) : ''; };
  function setErr(id, msg) { const f = $('#f_' + id); if (!f) return; f.classList.toggle('invalid', !!msg); const e = $('#e_' + id); if (e) e.textContent = msg || ''; const i = document.getElementById(id); if (i) i.setAttribute('aria-invalid', msg ? 'true' : 'false'); }
  function focusFirstError() { const f = $('.field.invalid input, .field.invalid select, .field.invalid textarea'); if (f) f.focus(); }
  const statusBadge = (s) => { const x = SR.STATUS[s] || [s, '', '']; return '<span class="badge ' + s + '" title="' + esc(x[2]) + '"><span aria-hidden="true">' + x[1] + '</span>' + esc(x[0]) + '</span>'; };
  const guestOptions = (max, sel) => Array.from({ length: max }, (_, i) => '<option value="' + (i + 1) + '"' + (+sel === i + 1 ? ' selected' : '') + '>' + (i + 1) + (i ? ' guests' : ' guest') + '</option>').join('');

  /* ---------- event card ---------- */
  function eventCard(ev) {
    const st = SR.eventState(ev), d = new Date(ev.date + 'T12:00:00Z');
    const mon = d.toLocaleDateString('en-NG', { month: 'short', timeZone: 'UTC' }).toUpperCase();
    const label = st === 'open' ? 'Spots available' : st === 'full' ? 'Fully booked — join waitlist' : 'Cancelled';
    const time = ev.start ? fmtTime(ev.start) + (ev.end ? ' – ' + fmtTime(ev.end) : '') : '';
    const poster = ev.image
      ? '<div class="poster" style="background-image:url(\'' + esc(ev.image) + '\');background-position:' + esc(ev.imagePos || 'center') + '"><div class="date-chip"><b>' + d.getUTCDate() + '</b><span>' + mon + '</span></div></div>'
      : '<div class="poster text"><div class="date-chip"><b>' + d.getUTCDate() + '</b><span>' + mon + '</span></div><div class="poster-title"><small>Shaunz Royale presents</small>' + esc(ev.title) + '</div></div>';
    return '<article class="card event">' + poster +
      '<div class="body"><div><span class="tag ' + st + '">' + label + '</span><span class="tag age-tag" title="Guests must be 18 or over">18+</span></div><h3>' + esc(ev.title) + '</h3>' +
      '<div class="meta"><span>' + fmtDate(ev.date, { year: undefined }) + '</span>' + (time ? '<span>' + time + '</span>' : '') + (ev.price ? '<span>' + esc(ev.price) + '</span>' : '') + '</div>' +
      '<p class="muted">' + esc(ev.description) + '</p>' +
      (st === 'cancelled' ? '' : '<a class="btn primary" href="/book/' + ev.id + '">' + (st === 'full' ? 'Join Waitlist' : 'Book This Event') + '</a>') + '</article>';
  }

  /* ---------- views ---------- */
  const views = {};

  views.home = function () {
    const all = SR.bookableEvents(), week = all.filter((e) => e.date <= addDays(todayISO(), 6));
    const evs = (week.length ? week : all).slice(0, 4);
    return '<section class="hero" style="--hero-img:url(\'' + new URL(SR.IMG.neon, document.baseURI).href + '\')"><div class="wrap"><div class="hero-inner">' +
      '<span class="eyebrow">Akure · Lounge &amp; Nightclub</span><h1>Your next night out starts here.</h1>' +
      '<p class="lead">Discover the vibe. Bring your people. Reserve your spot.</p>' +
      '<div class="cta-row"><a class="btn primary" href="/book">Book a Visit</a><a class="btn" href="/celebrations">Plan a Celebration</a></div></div></div></section>' +

      lineupSection() +

      '<section class="block"><div class="wrap"><div class="section-head"><div class="rule">✦</div><h2>' + (week.length ? 'This week at Shaunz Royale' : 'Coming up at Shaunz Royale') + '</h2><p>' + (week.length ? 'What’s on over the next seven days. Pick a night and reserve your spot.' : 'The next nights at Shaunz Royale. Pick one and reserve your spot.') + '</p></div>' +
      (evs.length ? '<div class="grid cols-3">' + evs.map(eventCard).join('') + '</div><p style="margin-top:22px"><a class="btn" href="/events">See all events</a></p>'
        : '<div class="empty"><p>We’re updating our upcoming nights. You can still reserve a visit or a table, or message us to ask what’s on.</p><div class="cta-row" style="justify-content:center"><a class="btn primary" href="/book">Make a reservation</a>' + (S().whatsapp ? '<a class="btn" target="_blank" rel="noopener" href="' + waLink('Hello Shaunz Royale, what is on this week?') + '">Ask on WhatsApp</a>' : '') + '</div></div>') + '</div></section>' +

      planStrip() +

      '<section class="block band"><div class="wrap"><div class="section-head"><div class="rule">✦</div><h2>Choose your experience</h2><p>Three simple ways to get started.</p></div>' +
      '<div class="grid cols-3">' +
      '<a class="card link" href="/book/visit"><div class="ico" aria-hidden="true">🥂</div><h3>Book a Visit</h3><p>For individuals, couples and groups who want to come through.</p></a>' +
      '<a class="card link" href="/book/table"><div class="ico" aria-hidden="true">🛋️</div><h3>Reserve a Table</h3><p>Want a table or designated seating? Tell us your party size and preference.</p></a>' +
      '<a class="card link" href="/celebrations"><div class="ico" aria-hidden="true">🎂</div><h3>Plan a Celebration</h3><p>Birthdays, anniversaries, hangouts and private events, planned with you.</p></a></div></div></section>' +

      '<section class="block"><div class="wrap"><div class="section-head"><div class="rule">✦</div><h2>The Shaunz experience</h2><p>Lounge. Music. Food and drinks. Moments worth remembering.</p></div>' +
      '<div class="gallery"><figure><img src="' + SR.IMG.lounge + '" alt="Plush lounge seating under crystal chandeliers" loading="lazy"><figcaption>The Lounge</figcaption></figure>' +
      '<figure><img src="' + SR.IMG.vip + '" alt="A reserved VIP table with bottles and sparklers" loading="lazy"><figcaption>VIP Tables</figcaption></figure>' +
      '<figure><img src="' + SR.IMG.neon + '" alt="Shaunz Royale neon sign held up on the dance floor" loading="lazy" style="object-position:center 25%"><figcaption>Club Nights</figcaption></figure></div></div></section>' +

      '<section class="block band"><div class="wrap split"><div><div class="rule" style="justify-content:flex-start">✦</div><h2>Celebrations &amp; group bookings</h2>' +
      '<p class="muted">Birthday, anniversary, link-up or private party? Share a few details and our team will review availability and come back to you with the next step. No long back-and-forth needed.</p>' +
      '<div class="cta-row"><a class="btn primary" href="/celebrations">Plan a Celebration</a></div></div>' +
      '<div class="pic"><img src="' + SR.IMG.bday + '" alt="Gold balloon arch and birthday cake in a lounge setup" loading="lazy"></div></div></section>' +

      '<section class="block"><div class="wrap"><div class="section-head"><div class="rule">✦</div><h2>Find us</h2></div>' + findUs() + '</div></section>';
  };

  /* Special nights (events flagged "special" in the dashboard), shown right under the hero so visitors see the line-up first. */
  function lineupSection() {
    const s = S(), sp = SR.bookableEvents().filter((e) => e.special).slice(0, 12);
    if (!sp.length) return '';
    const rows = sp.map((e) => {
      const d = new Date(e.date + 'T12:00:00Z'), st = SR.eventState(e);
      return '<li><a class="lineup-row" href="/book/' + e.id + '"><span class="lineup-date"><b>' + d.getUTCDate() + '</b>' + d.toLocaleDateString('en-NG', { month: 'short', timeZone: 'UTC' }).toUpperCase() + '</span>' +
        '<span class="lineup-name">' + esc(e.title) + '<small>' + d.toLocaleDateString('en-NG', { weekday: 'long', timeZone: 'UTC' }) + (e.start ? ' · ' + fmtTime(e.start) : '') + '</small></span>' +
        '<span class="lineup-go">' + (st === 'full' ? 'Waitlist' : 'Reserve') + ' →</span></a></li>';
    }).join('');
    return '<section class="block band" id="lineup" style="padding:48px 0"><div class="wrap"><div class="section-head"><div class="rule">✦</div><h2>' + esc(s.lineupTitle || 'Special Nights') + '</h2><p>Tap a night to reserve your spot. 18+ only, please drink responsibly.</p></div>' +
      '<div class="lineup' + (s.lineupImage ? ' with-flyer' : '') + '">' +
      (s.lineupImage ? '<a class="lineup-flyer" href="/events" aria-label="See all events"><img src="' + esc(s.lineupImage) + '" alt="' + esc((s.lineupTitle || 'Special nights') + ' flyer listing every special night') + '" loading="lazy"></a>' : '') +
      '<ul class="lineup-list">' + rows + '</ul></div></div></section>';
  }

  /* Practical details guests ask before booking. Only shows what the venue has confirmed in Settings. */
  function planStrip() {
    const s = S(), items = [];
    items.push(['🕘', 'Opening times', s.hours ? esc(s.hours) : 'Nights and start times are listed on each event above.']);
    items.push(['✅', 'How booking works', 'Your request is confirmed only when our team accepts it. We email and message you the moment it is.']);
    items.push(['💳', 'Deposits', s.depositNote ? esc(s.depositNote) : 'No payment is taken online. Any deposit or minimum spend is stated on the event or in your offer.']);
    if (s.responseTime) items.push(['⏱️', 'When we reply', esc(s.responseTime)]);
    return '<section class="block" style="padding:0 0 30px"><div class="wrap"><div class="grid cols-3">' + items.map((i) => '<div class="card" style="padding:18px"><div class="ico" aria-hidden="true">' + i[0] + '</div><h3 style="font-size:1rem">' + i[1] + '</h3><p>' + i[2] + '</p></div>').join('') + '</div></div></section>';
  }

  function findUs() {
    const s = S();
    return '<div class="card"><ul class="facts">' +
      '<li><span class="k">Address</span><span>' + esc(s.address) + '</span></li>' +
      (s.phone ? '<li><span class="k">Reservations</span><span>' + phoneLinks(s.phone) + '</span></li>' : '') +
      '<li><span class="k">Hours</span><span>' + (s.hours ? esc(s.hours) : 'Opening times vary by event. Check <a href="/events">Events</a> or book to be sure.') + '</span></li></ul>' +
      '<div class="cta-row" style="margin-top:0"><a class="btn primary" target="_blank" rel="noopener" href="' + mapsUrl + '">Get Directions</a>' +
      (s.whatsapp ? '<a class="btn" target="_blank" rel="noopener" href="' + waLink('Hello Shaunz Royale, ') + '">Chat on WhatsApp</a>' : '') +
      (s.reviewsUrl ? '<a class="btn" target="_blank" rel="noopener" href="' + esc(s.reviewsUrl) + '">Read guest reviews</a>' : '') + '</div></div>';
  }

  /* ---------- menu & tables (content is entered by the venue in Settings) ---------- */
  const lines = (t) => String(t || '').split('\n').map((l) => l.split('|').map((x) => x.trim())).filter((p) => p[0]);
  const hasMenu = () => lines(S().menu).length > 0 || lines(S().packages).length > 0;
  views.menu = function () {
    const items = lines(S().menu), pk = lines(S().packages);
    if (!items.length && !pk.length) return pageHead('Menu & Tables', 'Our menu and table options are being updated.') + '<section class="block" style="padding-top:0"><div class="wrap"><div class="empty"><p>Ask us what’s available and we’ll send it over.</p><a class="btn primary" href="/book">Reserve a table</a></div></div></section>';
    // menu line format: Category | Item | Price | Note (price and note optional)
    const groups = {}; items.forEach((p) => { if (p.length < 2) return; (groups[p[0]] = groups[p[0]] || []).push(p.slice(1)); });
    return pageHead('Menu & Tables', 'Food, drinks and table options at Shaunz Royale.') +
      '<section class="block" style="padding-top:0"><div class="wrap">' +
      (pk.length ? '<div class="section-head"><div class="rule" style="justify-content:flex-start">✦</div><h2>Tables &amp; VIP packages</h2><p>Prices and minimum spends are set by the venue and may vary by night. Book to receive a confirmed offer.</p></div><div class="grid cols-3" style="margin-bottom:44px">' +
        pk.map((p) => '<div class="card"><h3>' + esc(p[0]) + '</h3>' + (p[1] ? '<p style="color:var(--gold-light);font-weight:700;margin-bottom:8px">' + esc(p[1]) + '</p>' : '') + (p[2] ? '<p>' + esc(p[2]) + '</p>' : '') + '</div>').join('') + '</div><p><a class="btn primary" href="/book/table">Reserve a table</a></p>' : '') +
      Object.keys(groups).map((g) => '<div class="section-head" style="margin-top:40px"><h2 style="font-size:1.5rem">' + esc(g) + '</h2></div><div class="card"><ul class="list">' + groups[g].map((p) => '<li><span><b>' + esc(p[0]) + '</b>' + (p[2] ? '<br><span class="muted">' + esc(p[2]) + '</span>' : '') + '</span><span style="color:var(--gold-light);font-weight:700;white-space:nowrap">' + esc(p[1] || '') + '</span></li>').join('') + '</ul></div>').join('') +
      '</div></section>';
  };

  /* ---------- about ---------- */
  views.about = function () {
    const s = S();
    return pageHead('About Shaunz Royale', 'A lounge and nightclub in Akure, Ondo State.') +
      '<section class="block" style="padding-top:0"><div class="wrap split"><div>' +
      (s.about ? s.about.split(/\n{2,}/).map((p) => '<p class="muted">' + esc(p) + '</p>').join('') : '') +
      '<p class="muted">Shaunz Royale is a lounge and nightclub around Shebi Junction on the Ilesha–Owo Express Road in Akure. It is a place for club nights, food and drinks, and group celebrations.</p>' +
      '<p class="muted">Come for a themed night with friends, reserve a table for the evening, or plan a birthday, anniversary or private party with our team. You can book from your phone in a few steps, with no account needed.</p>' +
      '<div class="cta-row"><a class="btn primary" href="/events">See what’s on</a><a class="btn" href="/celebrations">Plan a birthday celebration</a><a class="btn" href="/book/table">Reserve a table</a></div></div>' +
      '<div class="pic"><img src="' + SR.IMG.lounge + '" alt="Lounge seating under crystal chandeliers at Shaunz Royale, Akure" loading="lazy"></div></div></section>' +
      '<section class="block band"><div class="wrap"><div class="section-head"><div class="rule">✦</div><h2>Find us in Akure</h2></div>' + findUs() + '</div></section>';
  };

  views.events = function () {
    const evs = SR.bookableEvents();
    const cats = Array.from(new Set(evs.map((e) => e.category))).sort();
    return pageHead('Events', 'What’s happening at Shaunz Royale. Reserve your spot before it fills up.') +
      '<section class="block" style="padding-top:0"><div class="wrap"><div class="toolbar" style="display:flex;gap:10px;margin-bottom:18px"><label class="sr-only" for="catF">Filter by category</label><select id="catF" style="max-width:300px"><option value="">All categories</option>' + cats.map((c) => '<option>' + esc(c) + '</option>').join('') + '</select></div>' +
      '<div id="evList">' + (evs.length ? '<div class="grid cols-3">' + evs.map(eventCard).join('') + '</div>' : '<div class="empty"><p>No upcoming events are published yet.</p><a class="btn primary" href="/book">Make a general reservation</a></div>') + '</div></div></section>';
  };
  views.events.after = function () {
    const f = $('#catF'); if (!f) return;
    f.addEventListener('change', () => {
      const evs = SR.bookableEvents().filter((e) => !f.value || e.category === f.value);
      $('#evList').innerHTML = evs.length ? '<div class="grid cols-3">' + evs.map(eventCard).join('') + '</div>' : '<div class="empty">No events in this category right now.</div>';
    });
  };

  function pageHead(title, sub) { return '<section class="block" style="padding-bottom:24px"><div class="wrap"><div class="rule" style="justify-content:flex-start">✦</div><h1 style="font-size:clamp(2rem,6vw,3rem)">' + esc(title) + '</h1>' + (sub ? '<p class="muted" style="max-width:640px">' + esc(sub) + '</p>' : '') + '</div></section>'; }

  /* ---------- booking wizard ---------- */
  function newBooking(arg) {
    bk = { step: 1, type: 'visit', eventId: '', date: '', time: '', guests: 2, name: '', phone: '', email: '', invitedBy: '', channel: '', seating: '', requests: '', consent: false, marketing: false, token: SR.uid('tk') };
    if (arg === 'table') bk.type = 'table';
    else if (arg && arg !== 'visit') { const ev = SR.eventById(arg); if (ev && ev.published && !ev.cancelled) { bk.eventId = ev.id; bk.date = ev.date; } }
  }
  const stepper = () => '<ol class="steps" aria-label="Booking progress">' + ['Choose your visit', 'Your details', 'Confirm'].map((l, i) => '<li class="' + (i + 1 < bk.step ? 'done' : i + 1 === bk.step ? 'now' : '') + '"' + (i + 1 === bk.step ? ' aria-current="step"' : '') + '>' + l + '</li>').join('') + '</ol>';

  views.book = function (arg) {
    if (!bk || bk.done || (arg && arg !== bk.arg)) newBooking(arg);
    bk.arg = arg || bk.arg || '';
    return pageHead(bk.type === 'table' ? 'Reserve a Table' : 'Book a Visit', 'Three quick steps. No account needed.') +
      '<section class="block" style="padding-top:0"><div class="wrap" style="max-width:760px">' + bookingGuide() + '<div class="panel" id="wiz"></div>' +
      '<p class="muted" style="margin-top:16px;text-align:center">Already booked? <a href="/track">Check your booking status</a></p></div></section>';
  };
  views.book.after = renderStep;

  /* What guests need to know before they start: visit vs table, confirmation, deposits, response time. */
  function bookingGuide() {
    const s = S();
    return '<details class="card" style="padding:16px 20px;margin-bottom:18px" open><summary style="cursor:pointer;font-weight:700;color:var(--gold-light)">Before you book: what to expect</summary><ul class="facts" style="margin:14px 0 0">' +
      '<li><span class="k" style="flex-basis:110px">Visit</span><span>General entry for you and your group. It doesn’t reserve a table.</span></li>' +
      '<li><span class="k" style="flex-basis:110px">Table</span><span>Tell us your party size and seating preference. Our team assigns the actual table, so a preference isn’t a guarantee.' + (hasMenu() ? ' See <a href="/menu">tables and packages</a>.' : '') + '</span></li>' +
      '<li><span class="k" style="flex-basis:110px">Confirmation</span><span>Submitting sends a <b>request</b>. It’s confirmed only when our team accepts it, and you’ll get an email when it is. A full night goes on the waitlist.</span></li>' +
      '<li><span class="k" style="flex-basis:110px">Age</span><span><b>18+ only.</b> Our nights are for guests aged 18 and over. Please drink responsibly.</span></li>' +
      '<li><span class="k" style="flex-basis:110px">Deposit</span><span>' + (s.depositNote ? esc(s.depositNote) : 'No payment is taken on this site. If a deposit or minimum spend applies, we’ll tell you before confirming.') + '</span></li>' +
      (s.responseTime ? '<li><span class="k" style="flex-basis:110px">Reply</span><span>' + esc(s.responseTime) + '</span></li>' : '') +
      '</ul></details>';
  }

  function renderStep() {
    const w = $('#wiz'); if (!w) return;
    if (bk.done) { w.innerHTML = bk.done; return; }
    if (bk.step === 1) w.innerHTML = stepper() + step1();
    if (bk.step === 2) w.innerHTML = stepper() + step2();
    if (bk.step === 3) w.innerHTML = stepper() + step3();
    bindStep(); w.scrollIntoView({ block: 'start', behavior: 'smooth' });
  }

  function step1() {
    const evs = SR.bookableEvents(), maxDate = addDays(todayISO(), 120);
    const ev = bk.eventId ? SR.eventById(bk.eventId) : null;
    return '<form class="form" id="s1" novalidate><div class="field"><span class="lbl">What would you like to do? <span class="req">*</span></span><div class="seg" role="radiogroup">' +
      '<label><input type="radio" name="type" value="visit"' + (bk.type === 'visit' ? ' checked' : '') + '><span class="opt"><b>Visit</b><span>Come through with friends or family</span></span></label>' +
      '<label><input type="radio" name="type" value="table"' + (bk.type === 'table' ? ' checked' : '') + '><span class="opt"><b>Table</b><span>Reserve a table or seating area</span></span></label></div></div>' +
      field('eventId', 'Event', '<select id="eventId"><option value="">No specific event (general visit)</option>' + evs.map((e) => '<option value="' + e.id + '"' + (e.id === bk.eventId ? ' selected' : '') + '>' + esc(e.title) + ' — ' + fmtDate(e.date, { year: undefined }) + '</option>').join('') + '</select>', { hint: '<span id="evHint">' + evHint(ev) + '</span>' }) +
      '<div class="row">' + field('date', 'Date', '<input type="date" id="date" min="' + todayISO() + '" max="' + maxDate + '" value="' + esc(bk.date) + '"' + (ev ? ' readonly' : '') + '>', { req: true, hint: ev ? 'Set by the event you chose.' : '' }) +
      field('time', 'Expected arrival time', '<input type="time" id="time" value="' + esc(bk.time) + '">', { req: true }) + '</div>' +
      field('guests', 'Number of guests', '<select id="guests">' + guestOptions(30, bk.guests) + '</select>', { req: true, hint: 'Including yourself. For bigger groups, use <a href="/celebrations">Plan a Celebration</a>.' }) +
      '<div class="nav-btns"><span></span><button class="btn primary" type="submit">Continue →</button></div></form>';
  }
  function evHint(ev) {
    if (!ev) return '';
    const st = SR.eventState(ev);
    return st === 'full' ? 'This event is fully booked. You can still request a spot on the waitlist.' : ev.price ? 'Entry: ' + esc(ev.price) : '';
  }

  function step2() {
    return '<form class="form" id="s2" novalidate><div class="row">' +
      field('name', 'Full name', '<input type="text" id="name" autocomplete="name" value="' + esc(bk.name) + '">', { req: true }) +
      field('phone', 'Phone number', '<input type="tel" id="phone" inputmode="tel" autocomplete="tel" placeholder="0803 000 0000" value="' + esc(bk.phone) + '">', { req: true, hint: 'Nigerian or international. We use it to reach you about this booking.' }) + '</div>' +
      field('email', 'Email address', '<input type="email" id="email" autocomplete="email" inputmode="email" placeholder="you@example.com" value="' + esc(bk.email) + '">', { req: true, hint: 'We’ll email your booking details and any updates here.' }) +
      '<div class="row">' + field('invitedBy', 'Who invited you?', '<input type="text" id="invitedBy" placeholder="Friend, host or promoter (optional)" value="' + esc(bk.invitedBy) + '">') +
      field('channel', 'How did you hear about us?', '<select id="channel"><option value="">Select (optional)</option>' + ['Instagram', 'WhatsApp', 'Website (direct)', 'Friend or host', 'Promoter', 'Other'].map((c) => '<option' + (bk.channel === c ? ' selected' : '') + '>' + c + '</option>').join('') + '</select>') + '</div>' +
      (bk.type === 'table' ? field('seating', 'Seating preference', '<select id="seating"><option value="">No preference</option>' + ['Standard table', 'VIP table', 'Private area', 'Near the dance floor', 'Quieter corner'].map((c) => '<option' + (bk.seating === c ? ' selected' : '') + '>' + c + '</option>').join('') + '</select>', { hint: 'Our team assigns the exact table. Preferences are not guaranteed.' }) : '') +
      field('requests', 'Special requests', '<textarea id="requests" maxlength="500" placeholder="Anything we should know? (optional)">' + esc(bk.requests) + '</textarea>') +
      '<div class="nav-btns"><button class="btn" type="button" id="back">← Back</button><button class="btn primary" type="submit">Review →</button></div></form>';
  }

  function step3() {
    const ev = bk.eventId ? SR.eventById(bk.eventId) : null;
    const rows = [['Booking', bk.type === 'table' ? 'Table reservation' : 'Visit'], ['Event', ev ? ev.title : 'General visit'], ['Date', fmtDate(bk.date)], ['Arrival', fmtTime(bk.time)], ['Guests', bk.guests], ['Name', bk.name], ['Phone', bk.phone], ['Email', bk.email]];
    if (bk.invitedBy) rows.push(['Invited by', bk.invitedBy]); if (bk.seating) rows.push(['Seating', bk.seating]); if (bk.requests) rows.push(['Requests', bk.requests]);
    return '<form class="form" id="s3" novalidate><h3>Review your booking</h3><dl class="summary">' + rows.map((r) => '<div><dt>' + r[0] + '</dt><dd>' + esc(r[1]) + '</dd></div>').join('') + '</dl>' +
      '<div class="notice"><b>This is a reservation request.</b> Your spot is only confirmed once our team accepts it and we tell you so. No payment is needed to submit.</div>' +
      '<div class="field" id="f_consent"><label class="check"><input type="checkbox" id="consent"' + (bk.consent ? ' checked' : '') + '><span>I agree to Shaunz Royale using my details to manage this booking, as described in the <a href="/info/privacy" target="_blank">privacy notice</a>. <span class="req">*</span></span></label><div class="err" id="e_consent" role="alert"></div></div>' +
      '<label class="check"><input type="checkbox" id="marketing"' + (bk.marketing ? ' checked' : '') + '><span>Send me news about upcoming events and offers (optional).</span></label>' +
      '<div class="nav-btns"><button class="btn" type="button" id="back">← Back</button><button class="btn primary" type="submit" id="submitBtn">Submit Request</button></div></form>';
  }

  function collect(ids) { ids.forEach((id) => { bk[id] = id === 'guests' ? +val(id) : val(id); }); }

  function bindStep() {
    const f1 = $('#s1'), f2 = $('#s2'), f3 = $('#s3');
    $$('#wiz #back').forEach((b) => b.addEventListener('click', () => { if (bk.step === 2) collect(['name', 'phone', 'email', 'invitedBy', 'channel', 'requests'].concat(bk.type === 'table' ? ['seating'] : [])); if (bk.step === 3) { bk.consent = val('consent'); bk.marketing = val('marketing'); } bk.step--; renderStep(); }));
    if (f1) {
      $$('input[name=type]', f1).forEach((r) => r.addEventListener('change', () => { bk.type = r.value; const h = $('.site-header'); document.querySelector('#app h1').textContent = bk.type === 'table' ? 'Reserve a Table' : 'Book a Visit'; }));
      $('#eventId').addEventListener('change', (e) => {
        bk.eventId = e.target.value; const ev = bk.eventId ? SR.eventById(bk.eventId) : null;
        const d = $('#date'); if (ev) { d.value = ev.date; d.readOnly = true; } else { d.readOnly = false; }
        bk.date = d.value; $('#evHint').innerHTML = evHint(ev);
      });
      f1.addEventListener('submit', (e) => {
        e.preventDefault(); let ok = true;
        const date = val('date'), time = val('time');
        setErr('date', !date ? 'Please choose a date.' : date < todayISO() ? 'That date has passed. Please choose today or later.' : '');
        setErr('time', !time ? 'Please enter your expected arrival time.' : '');
        if (!date || date < todayISO() || !time) ok = false;
        if (!ok) { focusFirstError(); return; }
        bk.type = ($('input[name=type]:checked', f1) || {}).value || 'visit'; bk.eventId = val('eventId'); bk.date = date; bk.time = time; bk.guests = +val('guests'); bk.step = 2; renderStep();
      });
    }
    if (f2) f2.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = val('name'), phone = val('phone'), email = val('email');
      setErr('name', name.length < 2 ? 'Please enter your full name.' : '');
      setErr('phone', !phone ? 'Please enter your phone number.' : !SR.validPhone(phone) ? 'That doesn’t look like a valid phone number.' : '');
      setErr('email', !email ? 'Please enter your email address.' : !SR.validEmail(email) ? 'That doesn’t look like a valid email address.' : '');
      if (name.length < 2 || !SR.validPhone(phone) || !SR.validEmail(email)) { focusFirstError(); return; }
      collect(['name', 'phone', 'email', 'invitedBy', 'channel', 'requests'].concat(bk.type === 'table' ? ['seating'] : [])); bk.step = 3; renderStep();
    });
    if (f3) f3.addEventListener('submit', async (e) => {
      e.preventDefault();
      bk.consent = val('consent'); bk.marketing = val('marketing');
      setErr('consent', bk.consent ? '' : 'Please agree so we can process your booking.');
      if (!bk.consent) { $('#consent').focus(); return; }
      const btn = $('#submitBtn'); btn.disabled = true; btn.textContent = 'Submitting…';
      const res = await SR.submitReservation({ type: bk.type, eventId: bk.eventId, date: bk.date, time: bk.time, guests: bk.guests, name: bk.name, phone: bk.phone, email: bk.email, invitedBy: bk.invitedBy, channel: bk.channel || (bk.invitedBy ? 'Friend or host' : 'Website (direct)'), seating: bk.seating, requests: bk.requests, marketing: bk.marketing, token: bk.token });
      $$('#s3 .notice.bad').forEach((n) => n.remove());
      if (!res.ok) { btn.disabled = false; btn.textContent = 'Submit Request'; $('#e_consent').insertAdjacentHTML('afterend', '<div class="notice bad" role="alert" style="margin-top:12px">' + esc(res.error) + '</div>'); return; }
      bk.done = successHtml(Object.assign({ date: bk.date }, res.reservation), bk.email); renderStep();
    });
  }

  function successHtml(r, email) {
    const waiting = r.status === 'waitlisted';
    const msg = 'Hello Shaunz Royale, my booking reference is ' + r.ref + ' (' + r.name + ', ' + fmtDate(r.date) + ').';
    return '<div style="text-align:center"><div style="font-size:2.4rem" aria-hidden="true">' + (waiting ? '⏳' : '✨') + '</div><h2>' + (waiting ? 'You’re on the waitlist' : 'Request received') + '</h2>' +
      '<p class="muted">' + (waiting ? 'This event has no spots left right now. We’ll contact you if one opens up. You are <b>not</b> confirmed yet.' : 'Thank you, ' + esc(r.name.split(' ')[0]) + '. Your reservation is <b>pending review</b>. It is not confirmed until our team accepts it and tells you so.') + '</p>' +
      '<div class="refbox" aria-label="Booking reference">' + r.ref + '</div><p>' + statusBadge(r.status) + '</p>' +
      '<p>📧 We’re emailing your booking details to <b>' + esc(email) + '</b>. If it doesn’t arrive in a few minutes, check your spam folder.</p>' +
      '<p class="muted">Save this reference. You can check your status anytime with your reference and phone number.</p>' +
      '<div class="cta-row" style="justify-content:center"><a class="btn primary" href="/track">Check booking status</a>' + (S().whatsapp ? '<a class="btn" target="_blank" rel="noopener" href="' + waLink(msg) + '">Send on WhatsApp</a>' : '') + '<a class="btn" href="/">Back home</a></div></div>';
  }

  /* ---------- celebrations ---------- */
  views.celebrations = function () {
    return pageHead('Plan a Celebration', 'Birthdays, anniversaries, hangouts and private events. Share your plans in one short form and our team will take it from there.') +
      '<section class="block" style="padding-top:0"><div class="wrap" style="max-width:760px"><div class="panel" id="celeb"><form class="form" id="cf" novalidate>' +
      '<div class="row">' + field('c_name', 'Host’s name', '<input type="text" id="c_name" autocomplete="name">', { req: true }) + field('c_phone', 'Phone number', '<input type="tel" id="c_phone" inputmode="tel" autocomplete="tel" placeholder="0803 000 0000">', { req: true }) + '</div>' +
      field('c_email', 'Email address', '<input type="email" id="c_email" autocomplete="email" inputmode="email" placeholder="you@example.com">', { req: true, hint: 'We’ll email your enquiry details and our offer here.' }) +
      '<div class="row">' + field('c_occasion', 'Occasion', '<select id="c_occasion"><option value="">Select…</option>' + ['Birthday', 'Anniversary', 'Friends’ hangout', 'Private party', 'Other'].map((o) => '<option>' + o + '</option>').join('') + '</select>', { req: true }) +
      field('c_space', 'Space preference', '<select id="c_space">' + ['Undecided', 'Table', 'VIP area', 'Private area'].map((o) => '<option>' + o + '</option>').join('') + '</select>') + '</div>' +
      '<div class="row">' + field('c_date', 'Preferred date', '<input type="date" id="c_date" min="' + todayISO() + '">', { req: true }) + field('c_time', 'Expected arrival time', '<input type="time" id="c_time">', { req: true }) + '</div>' +
      '<div class="row">' + field('c_guests', 'Number of guests', '<input type="number" id="c_guests" min="2" max="500" inputmode="numeric" placeholder="e.g. 15">', { req: true }) +
      field('c_budget', 'Budget range', '<select id="c_budget"><option value="">Prefer not to say</option>' + ['Under ₦200,000', '₦200,000 – ₦500,000', '₦500,000 – ₦1,000,000', 'Above ₦1,000,000'].map((o) => '<option>' + o + '</option>').join('') + '</select>') + '</div>' +
      field('c_food', 'Food and drink requests', '<textarea id="c_food" maxlength="500" placeholder="Optional"></textarea>') +
      field('c_decor', 'Decoration or special setup', '<textarea id="c_decor" maxlength="500" placeholder="Optional"></textarea>') +
      field('c_notes', 'Additional notes', '<textarea id="c_notes" maxlength="500" placeholder="Optional"></textarea>') +
      '<div class="notice">Submitting this form is an enquiry, not a booking. We’ll review availability, send you an offer, and confirm once the arrangements are agreed. Guests must be 18 or over.</div>' +
      '<div class="field" id="f_c_consent"><label class="check"><input type="checkbox" id="c_consent"><span>I agree to Shaunz Royale using my details to respond to this enquiry (<a href="/info/privacy" target="_blank">privacy notice</a>). <span class="req">*</span></span></label><div class="err" id="e_c_consent" role="alert"></div></div>' +
      '<label class="check"><input type="checkbox" id="c_marketing"><span>Send me news about upcoming events and offers (optional).</span></label>' +
      '<div class="nav-btns"><span></span><button class="btn primary" type="submit" id="c_submit">Send Enquiry</button></div></form></div></div></section>';
  };
  let celebToken = null;
  views.celebrations.after = function () {
    celebToken = celebToken || SR.uid('tk');
    $('#cf').addEventListener('submit', async (e) => {
      e.preventDefault();
      const v = (id) => val('c_' + id), checks = [];
      const chk = (id, bad, msg) => { setErr('c_' + id, bad ? msg : ''); if (bad) checks.push(id); };
      chk('name', v('name').length < 2, 'Please enter the host’s name.');
      chk('phone', !SR.validPhone(v('phone')), 'Please enter a valid phone number.');
      chk('email', !SR.validEmail(v('email')), 'Please enter a valid email address.');
      chk('occasion', !v('occasion'), 'Please choose an occasion.');
      chk('date', !v('date') || v('date') < todayISO(), 'Please choose a date that has not passed.');
      chk('time', !v('time'), 'Please enter an expected arrival time.');
      chk('guests', !(+v('guests') >= 2), 'Please enter the number of guests (at least 2).');
      setErr('c_consent', val('c_consent') ? '' : 'Please agree so we can respond to your enquiry.'); if (!val('c_consent')) checks.push('consent');
      if (checks.length) { focusFirstError(); return; }
      const b = $('#c_submit'); b.disabled = true; b.textContent = 'Sending…';
      const res = await SR.submitEnquiry({ name: v('name'), phone: v('phone'), email: v('email'), occasion: v('occasion'), space: v('space'), date: v('date'), time: v('time'), guests: +v('guests'), budget: v('budget'), food: v('food'), decor: v('decor'), notes: v('notes'), marketing: val('c_marketing'), token: celebToken });
      $$('#cf .notice.bad').forEach((n) => n.remove());
      if (!res.ok) { b.disabled = false; b.textContent = 'Send Enquiry'; b.insertAdjacentHTML('beforebegin', '<div class="notice bad" role="alert">' + esc(res.error) + '</div>'); return; }
      celebToken = null;
      const q = res.enquiry, msg = 'Hello Shaunz Royale, my celebration enquiry reference is ' + q.ref + '.';
      $('#celeb').innerHTML = '<div style="text-align:center"><div style="font-size:2.4rem" aria-hidden="true">🥂</div><h2>Enquiry received</h2><p class="muted">Thank you, ' + esc(q.name.split(' ')[0]) + '. Our team will review availability for ' + fmtDate(q.date) + ' and come back to you with an offer. This is not a confirmed booking yet.</p><p>📧 We’re emailing the details to <b>' + esc(v('email')) + '</b>. Check your spam folder if it doesn’t arrive.</p>' +
        '<div class="refbox">' + q.ref + '</div><p class="muted">Use this reference and your phone number to follow your enquiry’s progress.</p><div class="cta-row" style="justify-content:center"><a class="btn primary" href="/track">Track my enquiry</a>' + (S().whatsapp ? '<a class="btn" target="_blank" rel="noopener" href="' + waLink(msg) + '">Send on WhatsApp</a>' : '') + '</div></div>';
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  };

  /* ---------- track ---------- */
  views.track = function () {
    return pageHead('Check your booking', 'Enter the reference we gave you and the phone number you booked with.') +
      '<section class="block" style="padding-top:0"><div class="wrap" style="max-width:640px"><div class="panel"><form class="form" id="tf" novalidate>' +
      field('t_ref', 'Booking reference', '<input type="text" id="t_ref" autocapitalize="characters" placeholder="SR-XXXXXX or CE-XXXXXX">', { req: true }) +
      field('t_phone', 'Phone number', '<input type="tel" id="t_phone" inputmode="tel">', { req: true }) +
      '<button class="btn primary" type="submit">Check status</button></form><div id="tres" style="margin-top:22px" aria-live="polite"></div></div></div></section>';
  };
  views.track.after = function () {
    $('#tf').addEventListener('submit', async (e) => {
      e.preventDefault();
      setErr('t_ref', val('t_ref') ? '' : 'Enter your reference.'); setErr('t_phone', val('t_phone') ? '' : 'Enter your phone number.');
      if (!val('t_ref') || !val('t_phone')) { focusFirstError(); return; }
      const out = $('#tres'); out.innerHTML = '<p class="muted">Checking…</p>';
      let r; try { r = await SR.lookup(val('t_ref'), val('t_phone')); } catch (err) { out.innerHTML = '<div class="notice bad">We couldn’t reach the server. Please check your connection and try again.</div>'; return; }
      if (!r) { out.innerHTML = '<div class="notice bad">We couldn’t find a booking matching that reference and phone number. Please check both and try again.</div>'; return; }
      if (r.kind === 'reservation') {
        const x = r.item, ev = { title: x.eventTitle, cancelled: x.eventCancelled };
        const next = { pending: 'Our team is reviewing your request. We’ll contact you once it’s decided.', confirmed: 'You’re confirmed. See you there!', waitlisted: 'You’re on the waitlist. We’ll contact you if a spot opens.', rejected: 'Sorry, we couldn’t accept this request. Please contact the venue or try another date.', cancelled: 'This booking has been cancelled.', checked_in: 'Welcome in! Enjoy your night.', completed: 'Thanks for visiting Shaunz Royale.', no_show: 'This booking was marked as a no-show.' }[x.status] || '';
        out.innerHTML = '<h3>' + esc(x.ref) + ' ' + statusBadge(x.status) + '</h3><p class="muted">' + next + '</p><dl class="summary"><div><dt>Event</dt><dd>' + esc(ev ? ev.title : 'General visit') + (ev && ev.cancelled ? ' (cancelled)' : '') + '</dd></div><div><dt>Date</dt><dd>' + fmtDate(x.date) + '</dd></div><div><dt>Arrival</dt><dd>' + fmtTime(x.time) + '</dd></div><div><dt>Guests</dt><dd>' + x.guests + '</dd></div></dl>';
      } else {
        const x = r.item;
        out.innerHTML = '<h3>' + esc(x.ref) + (x.declined ? ' <span class="badge rejected">⊘ Not available</span>' : '') + '</h3><ol class="steps" style="flex-direction:column;gap:6px">' + SR.STAGES.map((s, i) => '<li class="' + (i < x.stage ? 'done' : i === x.stage && !x.declined ? 'now' : '') + '" style="border-top:0;border-left:3px solid ' + (i <= x.stage ? 'var(--gold)' : '#2f2a1a') + ';padding:2px 12px">' + s + '</li>').join('') + '</ol>' +
          (x.quote ? '<div class="notice">Our offer: <b>' + esc(x.quote) + '</b></div>' : '') + '<p class="muted" style="margin-top:12px">' + (x.declined ? 'We’re unable to host this date. Please contact the venue to discuss alternatives.' : x.stage >= 4 ? 'Your celebration is confirmed.' : 'We’ll contact you with the next step.') + '</p>';
      }
    });
  };

  /* ---------- info ---------- */
  const INFO = {
    faq: ['Frequently asked questions', [
      ['Is there an age limit?', 'Yes. Our nights are for guests aged <b>18 and over</b>. Please drink responsibly.'],
      ['Do I need an account to book?','No. Enter your name and phone number and you’re done.'],
      ['Is my spot guaranteed once I submit?', 'No. A submitted form is a request. Your spot is confirmed only when our team accepts it and you’re told so, using the reference you received.'],
      ['Can I choose my exact table?', 'You can tell us your seating preference. Our team assigns the actual table on the night to keep things running smoothly.'],
      ['What if an event is fully booked?', 'You can join the waitlist. Waitlisted guests are not counted as confirmed, and we’ll reach out if a spot opens.'],
      ['How do I plan a birthday or private event?', 'Use <a href="/celebrations">Plan a Celebration</a>. We review availability, send an offer, and confirm once arrangements are agreed.'],
      ['How do I check my status?', 'Go to <a href="/track">Check my booking</a> and enter your reference and phone number.']]],
    policies: ['Booking policies', [
      ['Reservations', 'Reservations are requests until confirmed by Shaunz Royale. Confirmation is communicated to you directly.'],
      ['Capacity', 'Events and seating areas have limited capacity. When capacity is reached, further requests may be waitlisted.'],
      ['Arrival', 'Please arrive around your expected arrival time. Where a table is guaranteed, a late-arrival allowance applies and may be explained when you’re confirmed. Bookings that don’t arrive within the allowance may be released.'],
      ['Changes & cancellations', 'Contact the venue as early as possible with your booking reference. Cancelling does not automatically imply a refund where payment applies. Refunds follow the policy for the specific booking or event.'],
      ['Event changes', 'If an event is cancelled or postponed, affected guests will be contacted with next steps.'],
      ['Payments', 'Deposits or entry charges, where they apply, are stated on the event or in your offer. A booking that requires payment is not confirmed on the strength of a screenshot.']]],
    privacy: ['Privacy notice', [
      ['What we collect', 'Only what’s needed to manage your booking: your name, phone number, visit details, and anything you choose to add (such as who invited you or special requests).'],
      ['Why we collect it', 'To process, confirm and manage your reservation or enquiry, to contact you about it, and to run the venue safely on the night.'],
      ['Marketing', 'We only send news and offers if you opt in separately. Booking never requires it.'],
      ['Who can see it', 'Staff see the details their role requires. We don’t share your details with promoters or third parties for their own use.'],
      ['Your rights', 'You may ask to access, correct or delete your information. Contact the venue to do so. We aim to handle personal data in line with applicable Nigerian data protection law.']]]
  };
  views.info = function (arg) {
    const d = INFO[arg] || INFO.faq;
    return pageHead(d[0]) + '<section class="block" style="padding-top:0"><div class="wrap" style="max-width:760px"><div class="panel">' + d[1].map((x) => '<h3 style="margin-top:1em">' + x[0] + '</h3><p class="muted">' + x[1] + '</p>').join('') + '</div></div></section>';
  };

  /* ---------- router ---------- */
  /* ---------- router (real paths so each page can be found in search) ---------- */
  const SITE = 'https://www.shaunzroyalelifestyle.com';
  const META = {
    home: ['Shaunz Royale — Nightlife, Lounge & Celebrations in Akure', 'Shaunz Royale is a lounge and nightclub at Shebi Junction, Akure. See this week’s nights, reserve a table, book a visit or plan a birthday celebration.'],
    events: ['Events & Club Nights in Akure · Shaunz Royale', 'This week and upcoming nights at Shaunz Royale, Akure: club nights, ladies’ night and themed parties. Reserve your spot online.'],
    book: ['Book a Visit or Reserve a Table in Akure · Shaunz Royale', 'Book a visit or reserve a table at Shaunz Royale in Akure in three quick steps. No account needed.'],
    menu: ['Menu, Tables & VIP Packages · Shaunz Royale Akure', 'Food, drinks and table or VIP options at Shaunz Royale, Akure.'],
    celebrations: ['Birthday & Private Event Bookings in Akure · Shaunz Royale', 'Plan a birthday, anniversary or private party at Shaunz Royale in Akure. Share your plans and our team will send an offer.'],
    about: ['About Shaunz Royale · Lounge & Nightclub in Akure', 'Shaunz Royale is a lounge and nightclub around Shebi Junction on the Ilesha–Owo Express Road in Akure, Ondo State.'],
    track: ['Check Your Booking · Shaunz Royale', 'Check the status of your Shaunz Royale booking or celebration enquiry.'],
    info: ['Help & Policies · Shaunz Royale', 'FAQs, booking policies and privacy notice for Shaunz Royale, Akure.']
  };
  function setMeta(key, path) {
    const m = META[key] || META.home;
    document.title = m[0];
    const set = (sel, attr, v) => { const el = document.querySelector(sel); if (el) el.setAttribute(attr, v); };
    set('meta[name=description]', 'content', m[1]); set('meta[property="og:title"]', 'content', m[0]); set('meta[property="og:description"]', 'content', m[1]);
    set('#canonical', 'href', SITE + path); set('meta[property="og:url"]', 'content', SITE + path);
    let robots = document.querySelector('meta[name=robots]'); if (!robots) { robots = document.createElement('meta'); robots.name = 'robots'; document.head.appendChild(robots); }
    robots.content = key === 'track' ? 'noindex' : 'index,follow';
  }
  function parsePath() {
    // old links used #/route — keep them working
    if (/^#\/./.test(location.hash)) history.replaceState(null, '', '/' + location.hash.slice(2).replace(/^\/+/, ''));
    const parts = location.pathname.replace(/^\/+|\/+$/g, '').split('/');
    return [parts[0] || 'home', parts.slice(1).join('/')];
  }
  let routeId = 0, loadedAt = 0;
  async function route() {
    const my = ++routeId;
    const [name, arg] = parsePath();
    const key = views[name] ? name : 'home';
    if (!loadedAt || Date.now() - loadedAt > 30000) {
      if (!loadedAt) app.innerHTML = '<div class="wrap" style="padding:120px 16px;text-align:center"><p class="muted">Loading…</p></div>';
      try { await SR.loadPublic(); loadedAt = Date.now(); renderFooter(); }
      catch (err) { if (my !== routeId) return; if (!loadedAt) { app.innerHTML = '<div class="wrap" style="padding:100px 16px;text-align:center"><h2>We couldn’t load the page</h2><p class="muted">Please check your connection and try again.</p><button class="btn primary" onclick="location.reload()">Retry</button></div>'; return; } }
    }
    if (my !== routeId) return;
    app.innerHTML = views[key](arg);
    if (views[key].after) views[key].after(arg);
    $$('.nav a[data-r]').forEach((a) => { if (a.dataset.r === key) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    $('#nav').classList.remove('open'); $('#menuBtn').setAttribute('aria-expanded', 'false');
    if (key !== 'book') window.scrollTo(0, 0);
    setMeta(key, key === 'home' ? '/' : '/' + [name, arg].filter(Boolean).join('/'));
  }
  function go(url) { history.pushState(null, '', url); route(); }
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href]'); if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || a.target === '_blank') return;
    const h = a.getAttribute('href');
    if (h === '#app') { e.preventDefault(); app.focus(); return; }
    if (!h.startsWith('/') || h.startsWith('//') || /^\/(admin|assets|css|js)\b/.test(h) || /\.\w+$/.test(h)) return;
    e.preventDefault(); go(h);
  });
  window.addEventListener('popstate', route);
  $('#menuBtn').addEventListener('click', () => { const n = $('#nav'); const o = n.classList.toggle('open'); $('#menuBtn').setAttribute('aria-expanded', o); });

  $('#yr').textContent = new Date().getFullYear();
  function renderFooter() {
    const s = S();
    $('#ftContact').innerHTML = '<li>' + esc(s.address) + '</li>' + (s.phone ? '<li>' + phoneLinks(s.phone) + '</li>' : '') + (s.whatsapp ? '<li><a target="_blank" rel="noopener" href="' + waLink('Hello Shaunz Royale, ') + '">WhatsApp us</a></li>' : '') + (s.email ? '<li><a href="mailto:' + esc(s.email) + '">' + esc(s.email) + '</a></li>' : '') + (s.instagram ? '<li><a target="_blank" rel="noopener" href="' + esc(s.instagram) + '">Instagram</a></li>' : '') + (s.reviewsUrl ? '<li><a target="_blank" rel="noopener" href="' + esc(s.reviewsUrl) + '">Guest reviews</a></li>' : '') + '<li><a target="_blank" rel="noopener" href="' + mapsUrl + '">Directions</a></li>';
    $('#navMenu').hidden = !hasMenu();
  }
  route();
})();
