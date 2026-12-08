/* PRS funnel page: calculator, growth chart, countdown, promo-code copy, scroll reveal. */
/* Language: /prs/ is Chinese, /prs/en/ is English. Site links add ?lang=en|zh; follow that.
   Stored preference is not used to redirect, so Chinese ad traffic always lands on the Chinese page. */
(() => {
  const en = document.documentElement.lang === 'en';
  const want = new URLSearchParams(location.search).get('lang');
  if (want === 'en' && !en) { location.replace('en/index.html' + location.hash); return; }
  if (want === 'zh' && en) { location.replace('../index.html' + location.hash); return; }
  document.querySelectorAll('.lang a[data-lang]').forEach((a) => a.addEventListener('click', () => {
    try { localStorage.setItem('bbbwealth-language', a.dataset.lang); } catch (e) {}
  }));
})();

(() => {
  const $ = (id) => document.getElementById(id);
  const EN = document.documentElement.lang === 'en';
  const BANDS = [[0, 5000, 0], [5000, 20000, 1], [20000, 35000, 3], [35000, 50000, 6], [50000, 70000, 11],
    [70000, 100000, 19], [100000, 400000, 25], [400000, 600000, 26], [600000, 2000000, 28], [2000000, Infinity, 30]];
  const tax = (ci) => BANDS.reduce((t, [lo, hi, r]) => t + (Math.max(0, Math.min(ci, hi) - lo) * r) / 100, 0);
  const fmt = (n) => 'RM' + Math.round(n).toLocaleString('en-MY');
  const short = (n) => (n >= 1e6 ? (n / 1e6).toFixed(1) + 'M' : n >= 1e3 ? Math.round(n / 1e3) + 'k' : String(Math.round(n)));

  /* Countdown: FSMOne bonus ends 15 Dec 2026; afterwards count to 31 Dec (tax relief cut-off). */
  const PROMO_END = new Date(2026, 11, 15, 23, 59, 59);
  const now = Date.now();
  const promo = now <= PROMO_END.getTime();
  const year = new Date().getFullYear();
  const end = promo ? PROMO_END : new Date(year, 11, 31, 23, 59, 59);
  const days = Math.max(0, Math.ceil((end.getTime() - now) / 864e5));
  document.querySelectorAll('.js-days').forEach((e) => { e.textContent = days; });
  document.querySelectorAll('.js-year').forEach((e) => { e.textContent = year; });
  document.querySelectorAll('[data-promo]').forEach((e) => { e.hidden = (e.dataset.promo === 'on') !== promo; });

  /* Brian / Amy tax figures */
  document.querySelectorAll('[data-tax]').forEach((e) => { e.textContent = fmt(tax(+e.dataset.tax)); });

  /* Promo code copy */
  document.querySelectorAll('.js-copy').forEach((b) => b.addEventListener('click', () => {
    if (!navigator.clipboard) return;
    navigator.clipboard.writeText('WELCOME').then(() => {
      b.textContent = EN ? 'Copied' : '已复制';
      setTimeout(() => { b.textContent = EN ? 'Copy' : '复制'; }, 1800);
    }).catch(() => {});
  }));

  /* Calculator */
  const ci = $('ci'), yr = $('yr'), age = $('age'), rate = $('rate'), seg = $('seg'), svg = $('chart');
  let series = [];
  const fill = (el) => el.style.setProperty('--p', ((el.value - el.min) / (el.max - el.min)) * 100 + '%');

  function calc() {
    const income = Math.max(0, +ci.value || 0), yearly = +yr.value, a = +age.value, g = +rate.value / 100;
    [yr, age, rate].forEach(fill);
    $('yv').textContent = fmt(yearly); $('agev').textContent = EN ? String(a) : a + ' 岁'; $('rv').textContent = rate.value + '%';
    for (const b of seg.children) b.setAttribute('aria-pressed', String(+b.dataset.v === yearly));
    const save = tax(income) - tax(Math.max(0, income - Math.min(yearly, 3000)));
    const years = 55 - a;
    let v = 0, c = 0;
    series = [{ a, v: 0, c: 0 }];
    for (let y = 1; y <= years; y++) { v = (v + yearly) * (1 + g); c += yearly; series.push({ a: a + y, v, c }); }
    $('o-pay').hidden = !(save > 0); $('o-free').hidden = save > 0;
    $('o-save').textContent = fmt(save);
    $('o-teh').textContent = EN ? '= ' + Math.floor(save / 2) + ' cups of RM2 teh, given away' : '= ' + Math.floor(save / 2) + ' 杯 RM2 茶，白白送走';
    $('o-v').textContent = fmt(v); $('o-c').textContent = fmt(c); $('o-all').textContent = fmt(save * years);
    const w = $('o-warn');
    w.hidden = yearly <= 3000;
    w.textContent = EN ? 'You put in ' + fmt(yearly) + ' a year. Anything above RM3,000 won\'t cut your tax.' : '一年存 ' + fmt(yearly) + '，超过 RM3,000 的部分不能扣税哦';
    $('o-cta').textContent = save > 0 ? (EN ? 'Sign up and keep ' + fmt(save) : '注册，把 ' + fmt(save) + ' 留给自己') : (EN ? 'Sign up for FSMOne' : '注册 FSMOne');
    draw();
  }

  function draw() {
    const W = svg.clientWidth, H = svg.clientHeight;
    if (!W || !H || !series.length) return;
    const L = 44, R = W < 520 ? 12 : 18, T = 28, B = 26, w = W - L - R, h = H - T - B;
    const max = Math.max(...series.map((d) => d.v)) || 1, n = series.length - 1 || 1;
    const step = max > 2e5 ? 1e5 : max > 8e4 ? 2e4 : max > 3e4 ? 1e4 : 5e3;
    const top = Math.ceil(max / step) * step;
    const x = (i) => L + (w * i) / n, y = (v) => T + h - (h * v) / top;
    const line = (k) => series.map((d, i) => (i ? 'L' : 'M') + x(i).toFixed(1) + ',' + y(d[k]).toFixed(1)).join(' ');
    let g = '<defs><linearGradient id="prsgv" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1E3564" stop-opacity=".22"/><stop offset="1" stop-color="#1E3564" stop-opacity="0"/></linearGradient></defs>';
    for (let t = 0; t <= top; t += step) {
      if (W < 520 && (t / step) % 2) continue;
      g += `<line x1="${L}" x2="${W - R}" y1="${y(t)}" y2="${y(t)}" stroke="#E3E8F0"/><text x="${L - 10}" y="${y(t) + 4}" text-anchor="end">${short(t)}</text>`;
    }
    const every = n > 24 ? 10 : n > 10 ? 5 : n > 4 ? 2 : 1;
    series.forEach((d, i) => {
      if (i % every === 0 || i === n) g += `<text x="${x(i)}" y="${H - 4}" text-anchor="${i === 0 ? 'start' : i === n ? 'end' : 'middle'}">${d.a}${i === n ? (EN ? '' : ' 岁') : ''}</text>`;
    });
    const last = series[n];
    g += `<path d="${line('v')} L${x(n)},${y(0)} L${x(0)},${y(0)} Z" fill="url(#prsgv)"/>`;
    g += `<path d="${line('v')}" fill="none" stroke="#1E3564" stroke-width="3" stroke-linejoin="round"/>`;
    g += `<path d="${line('c')}" fill="none" stroke="#FFC100" stroke-width="3" stroke-linejoin="round"/>`;
    g += `<circle cx="${x(n)}" cy="${y(last.v)}" r="5" fill="#1E3564" stroke="#fff" stroke-width="2"/>`;
    g += `<text x="${x(n) - 10}" y="${Math.max(y(last.v) - 12, 14)}" text-anchor="end" class="endlbl">${fmt(last.v)}</text>`;
    svg.innerHTML = g;
  }

  [ci, yr, age, rate].forEach((el) => el.addEventListener('input', calc));
  seg.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) { yr.value = b.dataset.v; calc(); } });
  if ('ResizeObserver' in window) new ResizeObserver(draw).observe(svg); else window.addEventListener('resize', draw);
  calc();

  /* Scroll reveal */
  const els = document.querySelectorAll('.ap .rv');
  if (!('IntersectionObserver' in window)) { els.forEach((e) => e.classList.add('in')); return; }
  const io = new IntersectionObserver((entries) => entries.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  }), { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
  els.forEach((e) => io.observe(e));
})();

/* Floating bubble CTA: pops in after a moment, can be shrunk to an icon */
(() => {
  const b = document.getElementById('bubble');
  if (!b) return;
  setTimeout(() => b.classList.add('show'), 1200);
  b.querySelector('.b-x').addEventListener('click', () => b.classList.add('mini'));
})();
