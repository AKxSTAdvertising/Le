/* Le Rêve Franchise Group — shared site script. Every block runs only if its section is on the page. */
(() => {
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ROOT = document.body.dataset.root || '';
const {SITE, BRANDS, ICONS} = window.LR;
const bySlug = Object.fromEntries(BRANDS.map(b => [b.slug, b]));
const brandUrl = b => ROOT + 'brands/' + b.slug + '.html';
const ARR = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';

/* ---------- images: site image server → direct file → designed art card ---------- */
const imgUrl = f => /^https?:/.test(f) ? f : SITE + '/_next/image?url=' + encodeURIComponent('/images/' + f) + '&w=1080&q=75';
const imgAlt = f => /^https?:/.test(f) ? '' : SITE + '/images/' + encodeURIComponent(f);
const art = b => `<span class="art" style="--c1:${b.g[0]};--c2:${b.g[1]}" aria-hidden="true"><span class="rings"></span>${ICONS[b.ic] || ICONS.plate}<span class="wm">${esc(b.c.toUpperCase())}</span></span>`;
const phInner = b => `${b.img ? `<img src="${esc(imgUrl(b.img))}" data-alt="${esc(imgAlt(b.img))}" alt="${esc(b.n)}" loading="lazy" decoding="async">` : ''}${art(b)}`;
const ph = (b, extra = '') => `<div class="ph" style="--g:linear-gradient(160deg,${b.g[0]},${b.g[1]})">${phInner(b)}${extra}</div>`;
const wireImgs = root => $$('.ph img', root).forEach(im => { if (im.dataset.w) return; im.dataset.w = 1; const ok = () => im.classList.add('ok'); const bad = () => { const a = im.dataset.alt; if (a) { im.dataset.alt = ''; im.src = a; } else im.remove(); }; if (im.complete) { im.naturalWidth ? ok() : bad(); } else { im.addEventListener('load', ok); im.addEventListener('error', bad); } });
/* static placeholders: <div class="ph" data-ph="slug"></div> */
$$('[data-ph]').forEach(el => { const b = bySlug[el.dataset.ph]; if (!b) return; el.style.setProperty('--g', `linear-gradient(160deg,${b.g[0]},${b.g[1]})`); el.insertAdjacentHTML('afterbegin', phInner(b)); });
const meter = v => { const n = v < 1.5 ? 1 : v <= 2.5 ? 2 : v <= 3.5 ? 3 : v <= 4.5 ? 4 : 5; return `<span class="meter" aria-hidden="true">${[1,2,3,4,5].map(k => `<i class="${k <= n ? 'on' : ''}"></i>`).join('')}</span>`; };
const tileHTML = (b, cls = '') => `<a href="${brandUrl(b)}" class="tile ${cls}" data-slug="${b.slug}" aria-label="${esc(b.n)}, ${esc(b.p)}">${ph(b)}<span class="top"><span class="cat">${esc(b.c)}</span>${b.feat && cls.includes('feat') ? '<span class="badge">Featured</span>' : ''}</span><span class="ov"><span class="h">${esc(b.n)}</span><span class="more">${esc(b.d)}</span><span class="meta"><span class="inv"><small>Indicated investment</small><b>${esc(b.p)}</b>${meter(b.v)}</span><span class="go">${ARR}</span></span></span><span class="shine"></span><span class="edge"></span></a>`;
const tilt = els => { if (RM) return; els.forEach(t => { t.addEventListener('pointermove', e => { const r = t.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height; t.style.setProperty('--mx', x * 100 + '%'); t.style.setProperty('--my', y * 100 + '%'); t.style.transform = `perspective(1200px) rotateY(${(x - .5) * 6}deg) rotateX(${(.5 - y) * 6}deg) translateY(-4px)`; }); t.addEventListener('pointerleave', () => t.style.transform = ''); }); };

/* ---------- chrome: intro, progress, mobile menu ---------- */
requestAnimationFrame(() => setTimeout(() => document.body.classList.add('on'), 100));
const bar = $('#bar');
addEventListener('scroll', () => { const h = document.documentElement; if (bar) bar.style.width = (scrollY / Math.max(1, h.scrollHeight - innerHeight) * 100) + '%'; const sc = $('.stickyc'); if (sc) sc.classList.toggle('show', scrollY > innerHeight * .8); }, {passive: true});
const burger = $('#burger'), mnav = $('#mnav');
if (burger && mnav) { burger.addEventListener('click', () => { const o = !mnav.classList.contains('open'); mnav.classList.toggle('open', o); burger.setAttribute('aria-expanded', o); document.body.style.overflow = o ? 'hidden' : ''; $$('a', mnav).forEach((a, i) => a.style.transitionDelay = (o ? i * 50 : 0) + 'ms'); }); $$('a', mnav).forEach(a => a.addEventListener('click', () => { mnav.classList.remove('open'); document.body.style.overflow = ''; })); }

/* ---------- reveal + counters ---------- */
const count = el => { const t = +el.dataset.c, d = +(el.dataset.d || 0), p = el.dataset.p || '', s = el.dataset.s || '', t0 = performance.now(), dur = RM ? 1 : 1800; const f = now => { const q = Math.min(1, (now - t0) / dur); el.textContent = p + (t * (1 - Math.pow(1 - q, 4))).toFixed(d) + s; if (q < 1) requestAnimationFrame(f); }; requestAnimationFrame(f); };
const io = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return; const t = e.target; t.classList.add('in'); $$('[data-c]', t).forEach(count); $$('.fl', t).forEach((f, n) => setTimeout(() => f.style.width = f.dataset.w, n * 60)); io.unobserve(t); }), {threshold: .12});
const watch = () => $$('.rv:not([data-o])').forEach((el, i) => { el.dataset.o = 1; el.style.transitionDelay = (i % 4) * 70 + 'ms'; io.observe(el); });

/* ---------- hero wall + marquee ---------- */
const wall = $('#wall');
if (wall) { $$('.col', wall).forEach((col, ci) => { const list = BRANDS.filter((_, i) => i % 3 === ci); const h = list.map(b => ph(b, `<span class="nm">${esc(b.n.split(' — ')[0])}</span>`)).join(''); col.innerHTML = h + h; }); }
const mq = $('#mq'); if (mq) { const h = BRANDS.map(b => `<span>${esc(b.n)}</span>`).join(''); mq.innerHTML = h + h; }

/* ---------- featured tiles (home, brand pages) ---------- */
$$('[data-tiles]').forEach(box => { const slugs = box.dataset.tiles.split(','); box.innerHTML = slugs.map((s, i) => bySlug[s] ? tileHTML(bySlug[s], box.dataset.big === '1' && i === 0 ? 'feat' : '') : '').join(''); tilt($$('.tile', box)); });

/* ---------- full pool (brands page) ---------- */
const grid = $('#grid');
if (grid) {
 const F = [['all','All'],['dining','Dining'],['night','Bars & nightlife'],['cafe','Café & dessert'],['qsr','Street food'],['retail','Retail']];
 const seg = $('#seg'), pill = $('#pillbg');
 seg.insertAdjacentHTML('beforeend', F.map(([id, l]) => `<button type="button" data-f="${id}" aria-pressed="${id === 'all'}">${l}<small>${id === 'all' ? BRANDS.length : BRANDS.filter(b => b.f === id).length}</small></button>`).join(''));
 const movePill = () => { const a = $('[aria-pressed=true]', seg); if (!a) return; pill.style.width = a.offsetWidth + 'px'; pill.style.transform = `translate(${a.offsetLeft}px,${a.offsetTop}px)`; };
 let fsel = 'all', q = '', sortBy = 'f';
 grid.innerHTML = BRANDS.map(b => tileHTML(b, (b.feat ? 'feat ' : '') + (b.wide ? 'wide' : ''))).join('') + '<p class="empty" id="empty" hidden>No brand matches that search — try another name or filter.</p>';
 const tiles = $$('.tile', grid);
 const apply = () => { const first = new Map(tiles.map(t => [t, t.getBoundingClientRect()])); let shown = 0;
  tiles.slice().sort((a, b) => { const A = bySlug[a.dataset.slug], Bb = bySlug[b.dataset.slug]; return sortBy === 'lo' ? A.v - Bb.v : sortBy === 'hi' ? Bb.v - A.v : BRANDS.indexOf(A) - BRANDS.indexOf(Bb); }).forEach((t, k) => { t.style.order = k; const b = bySlug[t.dataset.slug]; const vis = (fsel === 'all' || b.f === fsel) && (!q || (b.n + ' ' + b.c).toLowerCase().includes(q)); t.classList.toggle('gone', !vis); if (vis) shown++; t.classList.toggle('feat', !!b.feat && fsel === 'all' && !q && sortBy === 'f'); });
  $('#cnt').textContent = shown; $('#empty').hidden = shown > 0; if (RM) return;
  tiles.forEach((t, k) => { if (t.classList.contains('gone')) return; const a = first.get(t), z = t.getBoundingClientRect(); if (!a.width) { t.animate([{opacity: 0, transform: 'scale(.92)'}, {opacity: 1, transform: 'none'}], {duration: 550, delay: k * 35, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'backwards'}); return; } const dx = a.left - z.left, dy = a.top - z.top, sx = a.width / z.width, sy = a.height / z.height; if (dx || dy || sx !== 1) t.animate([{transformOrigin: 'top left', transform: `translate(${dx}px,${dy}px) scale(${sx},${sy})`}, {transformOrigin: 'top left', transform: 'none'}], {duration: 700, easing: 'cubic-bezier(.16,1,.3,1)'}); }); };
 seg.addEventListener('click', e => { const btn = e.target.closest('button'); if (!btn) return; fsel = btn.dataset.f; $$('button', seg).forEach(x => x.setAttribute('aria-pressed', x === btn)); movePill(); apply(); });
 $('#q').addEventListener('input', e => { q = e.target.value.trim().toLowerCase(); apply(); });
 $('#sort').addEventListener('change', e => { sortBy = e.target.value; apply(); });
 addEventListener('resize', movePill); document.fonts && document.fonts.ready.then(movePill); setTimeout(movePill, 300);
 tilt(tiles);
 const tio = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return; e.target.animate([{opacity: 0, transform: 'translateY(50px) scale(.96)'}, {opacity: 1, transform: 'none'}], {duration: 900, delay: (tiles.indexOf(e.target) % 4) * 90, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'backwards'}); tio.unobserve(e.target); }), {threshold: .1});
 if (!RM) tiles.forEach(t => tio.observe(t));
}

/* ---------- match tool ---------- */
if ($('#bud')) {
 const steps = [.9, 1, 1.5, 2, 2.5, 3, 3.5, 4, 4.5, 5], fmt = v => v < 1 ? '₹' + Math.round(v * 100) + ' L' : '₹' + v + ' Cr';
 const F = [['all','All formats'],['dining','Dining'],['night','Bars & nightlife'],['cafe','Café & dessert'],['qsr','Street food'],['retail','Retail']];
 let fsel = 'all'; const ms = $('#mseg');
 ms.innerHTML = F.map(([id, l]) => `<button type="button" data-f="${id}" aria-pressed="${id === 'all'}">${l}</button>`).join('');
 const run = () => { const max = steps[$('#bud').value - 1]; $('#budv').textContent = fmt(max); const m = BRANDS.filter(b => b.lo <= max && (fsel === 'all' || b.f === fsel)); $('#mcnt').textContent = m.length;
  $('#res').innerHTML = m.length ? m.map((b, i) => `<a href="${brandUrl(b)}" class="ri" style="animation-delay:${i * 45}ms">${ph(b)}<span><span class="nm">${esc(b.n)}</span><span class="ct">${esc(b.c)}</span></span><span class="pr">${b.p}</span></a>`).join('') : '<p style="color:var(--mut);margin:20px 0">No brand matches this mix yet — widen the budget or pick another format.</p>'; wireImgs($('#res')); };
 $('#bud').addEventListener('input', run);
 ms.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; fsel = b.dataset.f; $$('button', ms).forEach(x => x.setAttribute('aria-pressed', x === b)); run(); });
 run();
}

/* ---------- investment bars + payback planner ---------- */
const bars = $('#bars');
if (bars) bars.innerHTML = [...BRANDS].sort((a, b) => b.v - a.v).map(b => `<div class="br"><a href="${brandUrl(b)}">${esc(b.n.split(' — ')[0])}</a><span class="tr"><span class="fl" data-w="${b.v / 5 * 100}%" style="background:linear-gradient(90deg,${b.g[0]},${b.g[1]})"></span></span><span class="vl">${b.p}</span></div>`).join('');
if ($('#pbB')) {
 const pbB = $('#pbB'), pbI = $('#pbI'), pbR = $('#pbR'), pbM = $('#pbM');
 pbB.innerHTML = BRANDS.map((b, i) => `<option value="${i}">${esc(b.n)} · ${b.p}</option>`).join('');
 const calc = () => { const inv = parseFloat(pbI.value) * 100, rev = parseFloat(pbR.value), m = +pbM.value / 100; $('#pbMv').textContent = pbM.value + '%';
  if (!(inv > 0 && rev > 0)) { $('#pbMo').textContent = '–'; $('#pbY').textContent = '–'; return; } const mo = inv / (rev * m), yr = rev * m * 12;
  $('#pbMo').textContent = mo > 240 ? '240+' : Math.ceil(mo); $('#pbY').textContent = yr >= 100 ? '₹' + (yr / 100).toFixed(2) + ' Cr' : '₹' + yr.toFixed(1) + ' L'; };
 pbB.addEventListener('change', () => { pbI.value = BRANDS[pbB.value].v; calc(); }); [pbI, pbR, pbM].forEach(x => x.addEventListener('input', calc));
 pbI.value = BRANDS[0].v; calc();
}

/* ---------- India dot map ---------- */
const IND = [[68.2,23.7],[69,22.4],[70.2,20.9],[72.6,21.3],[72.8,19],[73.4,16],[74.4,14],[75,12],[76,10],[76.6,8.9],[77.5,8.1],[78.2,8.9],[79.3,10.3],[79.9,12.2],[80.3,13.5],[80.1,15.5],[81,16.3],[82.3,16.6],[84,18.2],[85.8,19.8],[86.9,20.8],[87.4,21.6],[88.6,21.7],[89,22.6],[88.8,26.3],[88.1,26.8],[88.1,27.9],[85,27.3],[84,27.5],[81,28.6],[80,28.9],[80.4,30.4],[79,31],[78.4,32.5],[77.8,35.3],[74.6,35.6],[73.7,34.2],[74.6,32.6],[74.6,31],[73.9,30],[72,28.2],[70,27.8],[69.5,26.6],[70.6,25.6],[69,24.3]];
const NE = [[89.8,26],[92.5,27.8],[96,28.3],[97,27.2],[95.2,26],[94.5,24],[93.5,22.4],[92.4,23.4],[91.6,24.2],[90,25.2]];
const CITY = {Delhi:[77.1,28.7,'n'],Gurugram:[77.03,28.46,'n'],Chandigarh:[76.78,30.73,'n'],Jaipur:[75.79,26.91,'n'],Lucknow:[80.95,26.85,'n'],Dehradun:[78.05,30.32,'n'],Mumbai:[72.88,19.08,'w'],Pune:[73.86,18.52,'w'],Ahmedabad:[72.57,23.02,'w'],Goa:[73.83,15.49,'w'],Surat:[72.83,21.17,'w'],Bengaluru:[77.59,12.97,'s'],Chennai:[80.27,13.08,'s'],Hyderabad:[78.49,17.39,'s'],Kochi:[76.27,9.93,'s'],Coimbatore:[76.96,11.02,'s'],Kolkata:[88.36,22.57,'e'],Bhubaneswar:[85.82,20.3,'e'],Guwahati:[91.74,26.14,'e'],Patna:[85.14,25.59,'e'],Indore:[75.86,22.72,'c'],Bhopal:[77.41,23.26,'c'],Raipur:[81.63,21.25,'c'],Nagpur:[79.09,21.15,'c']};
const inside = (x, y, P) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [xi, yi] = P[i], [xj, yj] = P[j]; if ((yi > y) != (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c; } return c; };
const mkMap = (cv, labels) => { const cx = cv.getContext('2d'); const S = {W: 0, H: 0, dots: [], prj: null, arcs: [], vis: false, region: null};
 const build = () => { const r = cv.getBoundingClientRect(), dpr = Math.min(2, devicePixelRatio || 1); S.W = r.width; S.H = r.height; cv.width = S.W * dpr; cv.height = S.H * dpr; cx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const lo0 = 67.5, lo1 = 97.5, la0 = 7.5, la1 = 36, sc = Math.min(S.W / (lo1 - lo0), S.H / (la1 - la0)) * .96, ox = (S.W - (lo1 - lo0) * sc) / 2, oy = (S.H - (la1 - la0) * sc) / 2;
  S.prj = (lo, la) => [ox + (lo - lo0) * sc, oy + (la1 - la) * sc]; S.dots = []; const st = Math.max(7, S.W / 58);
  for (let y = oy; y < S.H - oy; y += st) for (let x = ox; x < S.W - ox; x += st) { const lo = lo0 + (x - ox) / sc, la = la1 - (y - oy) / sc; if (inside(lo, la, IND) || inside(lo, la, NE)) S.dots.push([x, y, Math.random() * 6.28]); } };
 new ResizeObserver(build).observe(cv); new IntersectionObserver(es => S.vis = es[0].isIntersecting).observe(cv);
 let t = 0; const names = Object.keys(CITY);
 const draw = () => { requestAnimationFrame(draw); if (!S.W || !S.vis) return; t += .016; cx.clearRect(0, 0, S.W, S.H);
  for (const [x, y, p] of S.dots) { cx.fillStyle = `rgba(244,241,234,${.14 + .13 * Math.sin(t * 1.4 + p + x * .01)})`; cx.beginPath(); cx.arc(x, y, 1.6, 0, 6.28); cx.fill(); }
  const hub = S.prj(77.39, 28.54), pool = S.region ? names.filter(n => CITY[n][2] === S.region) : names;
  if (!RM && Math.random() < (S.region ? .07 : .045)) S.arcs.push({to: CITY[pool[Math.floor(Math.random() * pool.length)]], s: 0});
  for (let i = S.arcs.length - 1; i >= 0; i--) { const a = S.arcs[i]; a.s += .012; const p = S.prj(a.to[0], a.to[1]), mx = (hub[0] + p[0]) / 2, my = (hub[1] + p[1]) / 2 - Math.hypot(p[0] - hub[0], p[1] - hub[1]) * .35, e = Math.min(1, a.s);
   cx.strokeStyle = `rgba(255,90,54,${a.s > 1.4 ? Math.max(0, 1 - (a.s - 1.4) * 2) : .85})`; cx.lineWidth = 1.4; cx.beginPath(); cx.moveTo(hub[0], hub[1]);
   for (let q = 0; q <= e; q += .02) cx.lineTo((1 - q) * (1 - q) * hub[0] + 2 * (1 - q) * q * mx + q * q * p[0], (1 - q) * (1 - q) * hub[1] + 2 * (1 - q) * q * my + q * q * p[1]); cx.stroke();
   if (a.s >= 1 && a.s < 1.9) { cx.strokeStyle = `rgba(255,154,92,${1 - (a.s - 1) / .9})`; cx.beginPath(); cx.arc(p[0], p[1], (a.s - 1) * 26, 0, 6.28); cx.stroke(); }
   if (a.s > 1.9) S.arcs.splice(i, 1); }
  for (const n of names) { const c = CITY[n], [x, y] = S.prj(c[0], c[1]), on = S.region && c[2] === S.region; cx.fillStyle = on || !S.region ? '#FF9A5C' : 'rgba(255,154,92,.25)'; cx.beginPath(); cx.arc(x, y, on ? 4.5 : 3, 0, 6.28); cx.fill();
   if (on && labels) { cx.font = '600 12px Inter'; cx.fillStyle = '#FFE3D2'; const tw = cx.measureText(n).width; cx.fillText(n, x + 8 + tw > S.W ? x - 8 - tw : x + 8, y + 4); } }
  cx.fillStyle = 'rgba(255,90,54,.25)'; cx.beginPath(); cx.arc(hub[0], hub[1], 16 + 5 * Math.sin(t * 3), 0, 6.28); cx.fill(); cx.fillStyle = '#FF5A36'; cx.beginPath(); cx.arc(hub[0], hub[1], 6, 0, 6.28); cx.fill(); };
 requestAnimationFrame(draw); return S; };
$$('canvas.imap').forEach(cv => { const S = mkMap(cv, cv.dataset.labels === '1'); cv._S = S; });
const regs = $('#regs');
if (regs) { const R = [['n','North','Delhi NCR, Punjab, Rajasthan, UP'],['w','West','Maharashtra, Gujarat, Goa'],['s','South','Karnataka, Tamil Nadu, Telangana, Kerala'],['e','East & North-East','West Bengal, Odisha, Bihar, Assam'],['c','Central','Madhya Pradesh, Chhattisgarh, Vidarbha']];
 const S = $('#regmap')._S; regs.innerHTML = R.map(r => `<button type="button" class="reg" data-r="${r[0]}" aria-pressed="false"><span><b>${r[1]}</b><br><span>${r[2]}</span></span>${ARR}</button>`).join('');
 regs.addEventListener('click', e => { const b = e.target.closest('.reg'); if (!b) return; const r = b.dataset.r, on = S.region !== r; S.region = on ? r : null; $$('.reg', regs).forEach(x => x.setAttribute('aria-pressed', on && x === b)); $('#cities').innerHTML = on ? Object.keys(CITY).filter(n => CITY[n][2] === r).map((n, i) => `<span style="animation-delay:${i * 50}ms">${n}</span>`).join('') : ''; }); }

/* ---------- photo trail ---------- */
const trail = $('#trail');
let trailMove = null, trailVis = false, tuser = 0;
if (trail) { const withImg = BRANDS; let lx = -999, ly = -999, ti = 0;
 new IntersectionObserver(es => trailVis = es[0].isIntersecting).observe(trail);
 const spawn = (x, y) => { const b = withImg[ti++ % withImg.length], el = document.createElement('div'); el.className = 'tp'; el.style.left = x + 'px'; el.style.top = y + 'px'; el.style.setProperty('--r', ((Math.random() - .5) * 16) + 'deg'); el.style.zIndex = 2 + ti; el.innerHTML = ph(b); el.firstChild.style.cssText += ';position:absolute;inset:0;border-radius:14px'; wireImgs(el); trail.appendChild(el); requestAnimationFrame(() => el.classList.add('in')); setTimeout(() => el.classList.add('out'), 950); setTimeout(() => el.remove(), 1600); };
 trailMove = (x, y) => { if (Math.hypot(x - lx, y - ly) > 95) { spawn(x, y); lx = x; ly = y; } };
 trail.addEventListener('pointermove', e => { const r = trail.getBoundingClientRect(); trailMove(e.clientX - r.left, e.clientY - r.top); tuser = performance.now(); }); }

/* ---------- journey: talk → sign → onboard ---------- */
const deck = $('#deck'); let setStep = null, steps = [];
if (deck) {
 const J = [['Talk','Discovery call','We align on your investment range, preferred city, operator capacity and timeline.',['Budget','City','Timeline'],'Investor · Budget ₹2.5 – 5 Cr'],['Match','Brand shortlist','From the pool, we shortlist the concepts that fit your budget and the way you want to operate.',['Brand fit','Format','Investment'],'Shortlist ready'],['Territory','City evaluation','Whitespace, demand, competition and store economics for your chosen location.',['Heat maps','Household density','Competitor whitespace'],'Territory report shared'],['Review','Business review','Brand fit, operating model, support structure and unit economics — before you commit.',['Unit economics','Operating model','Support'],'Numbers reviewed together'],['Sign','Franchise agreement','Terms agreed, agreement signed. Your territory and launch calendar are locked in.',['Agreement','Territory','Launch calendar'],'Agreement signed'],['Onboard','Onboarding & training','SOPs, opening checklists, staffing frameworks, hiring support and your launch campaign set-up.',['SOPs','Hiring','Training','CRM'],'Team trained · systems live'],['Launch','Opening & growth','Doors open. We track lead flow, awareness and revenue — and plan your next unit.',['Launch campaign','Growth reviews','Next unit'],'Open for business']];
 const JI = [0, 4, 9, 2, 1, 5, 10];
 deck.insertAdjacentHTML('afterbegin', JI.map(i => ph(BRANDS[i])).join(''));
 const slides = $$(':scope > .ph', deck);
 $('#steps').innerHTML = J.map((s, i) => `<div class="step" data-i="${i}"><div class="no"><i>${i + 1}</i>${s[0]}</div><h3>${s[1]}</h3><p>${s[2]}</p><ul>${s[3].map(x => `<li>${x}</li>`).join('')}</ul></div>`).join('');
 $('#mAv').innerHTML = [0, 1, 4].map(i => `<i style="background:linear-gradient(135deg,${BRANDS[i].g[0]},${BRANDS[i].g[1]})">${BRANDS[i].n[0]}</i>`).join('');
 steps = $$('.step'); const xs = $$('.extras > div'); let cur = -1;
 setStep = i => { if (i === cur) return; cur = i; steps.forEach((s, k) => s.classList.toggle('act', k === i)); slides.forEach((s, k) => s.classList.toggle('on', k <= i)); xs.forEach((x, k) => x.classList.toggle('on', k === i));
  $('#fTitle').textContent = J[i][1]; $('#fSub').textContent = J[i][4]; $('#fBar').style.width = ((i + 1) / J.length * 100) + '%';
  const st = $('#fStat'); st.textContent = i === J.length - 1 ? 'Live' : i >= 4 ? 'Signed · step ' + (i + 1) + ' of 7' : 'Step ' + (i + 1) + ' of 7'; st.classList.toggle('done', i >= 4);
  $('#sig').classList.toggle('on', i >= 4);
  $$('#chk span').forEach((c, k) => { c.classList.remove('y'); if (i === 5) setTimeout(() => c.classList.add('y'), 300 + k * 450); else if (i > 5) c.classList.add('y'); }); };
 setStep(0);
}

/* ---------- scroll-driven franchise journey ---------- */
const journeySteps = $('#journeySteps');
if (journeySteps) {
 const journeyCopy = [
  ['Talk — discovery call','We understand your investment range, preferred city, operating experience and timeline before recommending a direction.'],
  ['Match — brand shortlist','We compare suitable concepts against your budget, preferred format and operating goals, then build a focused shortlist.'],
  ['Territory — city evaluation','We assess local demand, competition, catchment potential and location fit before moving ahead.'],
  ['Review — business case','We walk through the operating model, support structure, expected costs and unit economics so you can make an informed decision.'],
  ['Sign — agreement','Once the commercial terms and territory are agreed, the franchise documentation and next milestones are confirmed.'],
  ['Onboard — prepare the team','We coordinate operating playbooks, hiring plans, training and opening-readiness tasks with your team.'],
  ['Launch — open and grow','We coordinate the opening plan, local launch activity and ongoing performance reviews as the business gets underway.']
 ];
 const title = $('#journeyDetailTitle');
 const copy = $('#journeyDetailCopy');
 const count = $('#journeyCount');
 const watermark = $('#journeyWatermark');
 const progress = $('#journeyProgress');
 const steps = $$('.journey-step', journeySteps);
 const activate = index => {
  const item = journeyCopy[index];
  if (!item) return;
  steps.forEach((step, i) => step.classList.toggle('active', i === index));
  const number = String(index + 1).padStart(2, '0');
  title.textContent = item[0];
  copy.textContent = item[1];
  count.innerHTML = number + ' <i>/ 07</i>';
  watermark.textContent = number;
  progress.style.width = ((index + 1) / journeyCopy.length * 100) + '%';
 };
 let activeIndex = 0;
 let wheelLocked = false;
 let wheelRemainder = 0;
 let touchStartY = 0;
 const moveStep = direction => {
  const next = Math.max(0, Math.min(journeyCopy.length - 1, activeIndex + direction));
  if (next === activeIndex) return false;
  activeIndex = next;
  activate(activeIndex);
  return true;
 };
 const journeySection = $('#journeyTeaser');
 if (journeySection) {
  journeySection.addEventListener('wheel', event => {
   const direction = Math.sign(event.deltaY);
   if (!direction) return;
   if ((direction < 0 && activeIndex === 0) || (direction > 0 && activeIndex === journeyCopy.length - 1)) return;
   event.preventDefault();
   wheelRemainder += event.deltaY;
   if (Math.abs(wheelRemainder) < 48 || wheelLocked) return;
   const stepDirection = Math.sign(wheelRemainder);
   wheelRemainder = 0;
   if (moveStep(stepDirection)) {
    wheelLocked = true;
    window.setTimeout(() => { wheelLocked = false; }, 520);
   }
  }, { passive: false });

  journeySection.addEventListener('touchstart', event => {
   touchStartY = event.touches[0].clientY;
  }, { passive: true });
  journeySection.addEventListener('touchmove', event => {
   const currentY = event.touches[0].clientY;
   const delta = touchStartY - currentY;
   const direction = Math.sign(delta);
   if (!direction) return;
   if ((direction < 0 && activeIndex === 0) || (direction > 0 && activeIndex === journeyCopy.length - 1)) return;
   event.preventDefault();
   if (Math.abs(delta) >= 48) {
    moveStep(direction);
    touchStartY = currentY;
   }
  }, { passive: false });
 }
 activate(0);
}
 
/* ---------- FAQ ---------- */
const qas = $('#qas');
if (qas) { const Q = [['What investment range should I expect?','Brands in the portfolio start at ₹90 L (Imly) and go up to ₹5 Cr (Chica Loca). Cafés and casual formats sit around ₹1 Cr; fine dining and nightlife at ₹3.5 Cr and above.'],['How quickly can I open my first location?','The average window from signed agreement to launch readiness is about 100 days, depending on site, fit-out and approvals.'],['Do you provide local marketing support?','Yes — launch campaigns, coordinated creative, local performance marketing, CRM workflows and lifecycle nurturing are part of the support model.'],['Will Le Rêve support hiring and launch planning?','Yes. You get SOPs, opening checklists, staffing frameworks and a full rollout calendar.'],['How do you check whether my city is suitable?','Through territory intelligence: demand heat maps, household density, competitor whitespace and store economics.'],['Can I request a concept brochure before deciding?','Yes — ask on the contact page or WhatsApp and the team will share the brand brief.'],['Is prior franchise experience required?','To be confirmed by Le Rêve.'],['Do partners receive territory exclusivity?','To be confirmed by Le Rêve.']];
 qas.innerHTML = Q.map((q, i) => `<div class="qa${i ? '' : ' open'}"><button type="button" aria-expanded="${!i}" aria-controls="a${i}">${q[0]}<span class="pl" aria-hidden="true"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M12 5v14M5 12h14"/></svg></span></button><div class="an" id="a${i}"><div><p>${q[1]}</p></div></div></div>`).join('');
 qas.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const it = b.parentElement, op = !it.classList.contains('open'); $$('.qa', qas).forEach(x => { x.classList.remove('open'); $('button', x).setAttribute('aria-expanded', false); }); if (op) { it.classList.add('open'); b.setAttribute('aria-expanded', true); } }); }

/* ---------- contact form (prefills ?brand=slug) ---------- */
const frm = $('#frm');
if (frm) { const fB = $('#fB'); fB.insertAdjacentHTML('beforeend', BRANDS.map(b => `<option value="${b.slug}">${esc(b.n)}</option>`).join(''));
 const pre = new URLSearchParams(location.search).get('brand'); if (pre && bySlug[pre]) fB.value = pre;
 const fss = $$('.fs', frm), pg = $$('.prog i', frm); let budget = '';
 const go = n => { fss.forEach(f => f.classList.toggle('cur', +f.dataset.s === n)); pg.forEach((p, i) => p.classList.toggle('on', i <= Math.min(n, 3))); };
 $('.opt', frm).addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; budget = b.textContent; $$('.opt button', frm).forEach(x => x.setAttribute('aria-pressed', x === b)); setTimeout(() => go(1), 260); });
 $$('[data-next]', frm).forEach(b => b.addEventListener('click', () => go(+b.dataset.next)));
 $$('[data-back]', frm).forEach(b => b.addEventListener('click', () => go(+b.dataset.back)));
 frm.addEventListener('submit', e => { e.preventDefault(); if (!$('#nm').value.trim() || !$('#ph').value.trim()) { $('#err').textContent = 'Please add your name and phone number.'; return; }
  const bn = fB.value && bySlug[fB.value] ? bySlug[fB.value].n : 'help choosing a brand';
  $('#sum').textContent = `${$('#nm').value.trim()}, we've noted ${bn}${budget ? ', budget ' + budget : ''}${$('#city').value ? ', in ' + $('#city').value.trim() : ''}.`;
  /* Connect this to your backend, email service or CRM here (e.g. fetch('/api/inquiry', {method:'POST', body:new FormData(frm)})). */
  go(4); }); }

/* ---------- one scroll loop ---------- */
const frame = now => { requestAnimationFrame(frame);
 if (setStep && steps.length) { const r = $('#journey').getBoundingClientRect(); if (r.top < innerHeight && r.bottom > 0) { const mid = innerHeight * .55; let a = 0; steps.forEach((s, k) => { if (s.getBoundingClientRect().top < mid) a = k; }); setStep(a); } }
 if (trailMove && !RM && trailVis && now - tuser > 2500) { const r = trail.getBoundingClientRect(), t = now / 1000; trailMove(r.width * (.5 + .38 * Math.sin(t * .9)), r.height * (.5 + .3 * Math.sin(t * 1.7))); } };
requestAnimationFrame(frame);
wireImgs(document); watch();
})();
