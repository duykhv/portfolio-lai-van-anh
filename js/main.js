const $ = (q, g = document) => g.querySelector(q), $$ = (q, g = document) => [...g.querySelectorAll(q)], html = document.documentElement;
const kep = (x, a, b) => Math.min(b, Math.max(a, x)), chuot = matchMedia('(hover:hover) and (pointer:fine)').matches;
setTimeout(() => { html.classList.remove('mo'); $('#mo-dau')?.remove(); }, html.classList.contains('mo') ? MO_DAU : 0);
/* cuộn: một lần tính cho mỗi khung hình */
const viecCuon = []; let choCuon = 0; const chayCuon = () => { choCuon = 0; const y = scrollY, h = innerHeight; viecCuon.forEach(f => f(y, h)); };
const khiCuon = f => { viecCuon.push(f); f(scrollY, innerHeight); };
addEventListener('scroll', () => { choCuon ||= requestAnimationFrame(chayCuon); }, { passive: true }); addEventListener('resize', chayCuon);
/* .song: đang thấy, .da: đã hiện một lần */
const qSong = new IntersectionObserver(E => E.forEach(e => e.target.classList.toggle('song', e.isIntersecting)), { rootMargin: '8% 0px' });
const qDa = new IntersectionObserver(E => E.forEach(e => { if (e.isIntersecting) { e.target.classList.add('da'); qDa.unobserve(e.target); } }), { rootMargin: '0px 0px -18% 0px' });
$$('.vung').forEach(v => { qSong.observe(v); qDa.observe(v); });
/* thẻ nghiêng theo chuột */
if (chuot) $$('[data-nghieng]').forEach(t => { const m = +t.dataset.nghieng || 8; t.onpointermove = e => { const r = t.getBoundingClientRect(); t.style.setProperty('--ry', ((e.clientX - r.left) / r.width - .5) * m + 'deg'); t.style.setProperty('--rx', (.5 - (e.clientY - r.top) / r.height) * m + 'deg'); }; t.onpointerleave = () => { t.style.setProperty('--ry', '0deg'); t.style.setProperty('--rx', '0deg'); }; });
/* đọc báo cáo */
const hop = $('#hop'), kho = $('#hopTrang'), xem = $('#xem'); let nho;
const moBai = (n, tr = 1) => { const [ten, so] = BAI[n - 1]; $('#hopTen').textContent = `Bài ${n}. ${ten}`; const p = $('#hopPdf'); p.href = `assets/pdf/bai-${n}.pdf`; p.download = `${TEP}-bai-${n}.pdf`;
  kho.innerHTML = Array.from({ length: so }, (_, i) => `<img src="assets/trang/b${n}-${i + 1}.webp" alt="Bài ${n}, trang ${i + 1}" loading="${i < 2 || i === tr - 1 ? 'eager' : 'lazy'}" width="1240" height="1754">`).join('');
  $$('.hop-bai button').forEach(b => +b.dataset.bai === n ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current'));
  if (!hop.open) hop.showModal(); html.style.overflow = 'hidden'; kho.scrollTop = 0; if (tr > 1) requestAnimationFrame(() => { kho.scrollTop = kho.children[tr - 1].offsetTop - kho.offsetTop - 8; }); };
document.addEventListener('click', e => { const b = e.target.closest('[data-bai]'), a = e.target.closest('[data-anh]'); if (b) { if (!hop.open) nho = b; moBai(+b.dataset.bai, +b.dataset.trang || 1); } else if (a) { nho = a; $('img', xem).src = a.dataset.anh; $('img', xem).alt = $('img', a)?.alt || ''; xem.showModal(); html.style.overflow = 'hidden'; } });
[hop, xem].forEach(d => { d.addEventListener('click', e => { if (e.target === d) d.close(); }); d.onclose = () => { html.style.overflow = ''; nho?.focus({ preventScroll: true }); }; });
$('#hopDong').onclick = () => hop.close(); $('#xemDong').onclick = () => xem.close();
{ let c = scrollY; khiCuon(y => { html.classList.toggle('cuon-roi', y > 60); if (Math.abs(y - c) > 6) { html.classList.toggle('an-nav', y > c && y > 200); c = y; } }); }
/* tán cây nhìn từ trên trôi theo cuộn */
{ const N = $$('.nen-tr').map(n => [n.parentNode, $$('.tr', n).map(e => [e, +e.dataset.sau])]); khiCuon((y, h) => N.forEach(([s, L]) => { const r = s.getBoundingClientRect(); if (r.top > h || r.bottom < 0) return; L.forEach(([e, k]) => { e.style.transform = `translate3d(0,${((r.top + r.height / 2 - h / 2) * k).toFixed(1)}px,0)`; }); })); }
/* ngôi nhà 3D: cuộn để nghiêng từ mặt bằng thành mặt đứng, kéo để xoay */
{ const s = $('#du-an'), n = $('#nen3'), k = $('#canh3'); let x = 0, z = -38, dx = 0, xoay = 0, ve0 = 0, keo = null, ch = 0;
  const ve = () => { const tx = dx * 74, tz = -38 + dx * 62 + xoay; x += (tx - x) * .12; z += (tz - z) * .12; if (Math.abs(tx - x) + Math.abs(tz - z) < .05) { x = tx; z = tz; ch = 0; } else ch = requestAnimationFrame(ve);
    n.style.transform = `translate3d(0,${(x * 1.55).toFixed(1)}px,0) rotateX(${x.toFixed(2)}deg) rotateZ(${z.toFixed(2)}deg)`; n.style.setProperty('--z', (-z).toFixed(2) + 'deg'); n.style.setProperty('--dung', kep(x / 50, .001, 1).toFixed(3)); };
  const goi = () => { ch ||= requestAnimationFrame(ve); };
  khiCuon((y, h) => { const r = s.getBoundingClientRect(); if (r.top > h || r.bottom < 0) return; dx = kep((h * .15 - r.top) / Math.max(1, r.height - h * 1.1), 0, 1); dx = dx * dx * (3 - 2 * dx); goi(); });
  k.onpointerdown = e => { keo = e.clientX; k.classList.add('keo'); }; addEventListener('pointermove', e => { if (keo === null) return; xoay += (e.clientX - keo) * -.45; keo = e.clientX; goi(); }); const tha = () => { keo = null; k.classList.remove('keo'); }; addEventListener('pointerup', tha); addEventListener('pointercancel', tha);
  if (chuot) $$('.muc-luc a').forEach((a, i) => { a.onpointerenter = () => { xoay = (i - 2.5) * 22; goi(); }; }); }
/* người đi bộ theo cuộn ở đầu trang */
{ const d = $('.di-bo'); khiCuon((y, h) => { if (y < h) d.style.setProperty('--di', (y / h).toFixed(3)); }); }
/* trồng cây */
{ const v = $('#vuon'); let n = 0; v.addEventListener('click', e => { const r = v.getBoundingClientRect(), y = (r.bottom - e.clientY) / r.height; if (y > .42) return; const i = new Image; i.src = `assets/img/hoa-${1 + n++ % 4}.svg`; i.alt = ''; i.width = 760; i.height = 660; i.className = 'c h moc'; i.style.cssText = `--x:${((e.clientX - r.left) / r.width * 100).toFixed(1)};--w:${(21 - y * 26).toFixed(1)};--y:${(y * 100).toFixed(1)};z-index:${Math.round(60 - y * 100)}`; v.append(i); const M = $$('.moc', v); if (M.length > 14) M[0].remove(); }); }
