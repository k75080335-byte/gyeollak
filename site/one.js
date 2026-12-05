// 결락 · 한 장 페이지 (12/05 슈: "눈에 확 들어오고 빠지는 형식 · 제품 소개 레이아웃 + 타이포 + 옷 갈아입히기 + 만질 수 있는 굿즈")
import { mount as g3dMount } from './goods3d.js';
const $ = s => document.querySelector(s), reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const M = GY.MEMBERS, ORDER = GY.ORDER, LK = window.GY_LOOKS || {}, H = window.GY_H || {};
const JP = { taejun:'ムン・テジュン · 百合', jinwoo:'ハ・ジヌ · 紫陽花', yuseong:'チェ・ユソン · 椿', ryuhyeon:'チェ・リュヒョン · 凌霄花' };
const FL = { taejun:'lily', jinwoo:'hydrangea', yuseong:'camellia', ryuhyeon:'campsis' };
// ---- 음악 ----
const audio = new Audio(); audio.preload = 'none'; let now = null; const pl = $('#player');
function play(t) { if (!t.f) return; if (now !== t) { audio.src = t.f; now = t; } audio.volume = .8; audio.play().catch(() => {}); }
audio.addEventListener('play', () => { document.body.classList.add('playing'); pl.classList.add('on'); pl.querySelector('span').textContent = now.t; pl.querySelector('button').textContent = '❚❚'; mark(); });
audio.addEventListener('pause', () => { document.body.classList.remove('playing'); pl.querySelector('button').textContent = '▶'; });
audio.addEventListener('timeupdate', () => { pl.querySelector('u').style.width = (audio.duration ? audio.currentTime / audio.duration * 100 : 0) + '%'; });
pl.querySelector('button').onclick = () => now && (audio.paused ? audio.play() : audio.pause());
// 카세트 덱: 재생 가능한 곡만 앞뒤로
const PLAYABLE = [...GY.ALBUM, ...GY.EXTRA].filter(t => t.f); let di = PLAYABLE.findIndex(t => t.t === 'Rewind');
const deckShow = t => { $('#dkT').textContent = t.t; $('#dkS').textContent = (GY.EXTRA.includes(t) ? 'EVENT' : '1ST ALBUM') + ' · ' + t.n; };
$('#dkPlay').onclick = () => { if (now && !audio.paused) audio.pause(); else play(now || PLAYABLE[di]); };
$('#dkPrev').onclick = () => { di = (di - 1 + PLAYABLE.length) % PLAYABLE.length; play(PLAYABLE[di]); };
$('#dkNext').onclick = () => { di = (di + 1) % PLAYABLE.length; play(PLAYABLE[di]); };
audio.addEventListener('ended', () => $('#dkNext').click());
audio.addEventListener('play', () => { $('#dkPlay').textContent = '❚❚'; if (now) { deckShow(now); const k = PLAYABLE.indexOf(now); if (k >= 0) di = k; } });
audio.addEventListener('pause', () => { $('#dkPlay').textContent = '▶'; });
deckShow(PLAYABLE[di]);
// 김 서린 유리(로딩 D 느낌): 흐린 사진+김+빗방울 자국 위를 문지르면 또렷한 사진이 드러남. 안 만지면 8초 뒤 저절로 걷힘
(() => { const cv = $('#fog'), hero = $('.hero'), bg = $('.hero .bg'), hint = $('#fogHint'); if (!cv || reduce) { cv && cv.classList.add('gone'); hint && hint.classList.add('gone'); return; }
  const c = cv.getContext('2d'); let W, H, D, cleared = 0, done = false, last = null, idleT = 0;
  const drips = Array.from({ length: 14 }, () => ({ x: Math.random(), y: Math.random() * .3, l: .08 + Math.random() * .25, w: 2 + Math.random() * 3 }));
  function paint() { W = hero.clientWidth; H = hero.clientHeight; D = Math.min(1.5, devicePixelRatio); cv.width = W * D; cv.height = H * D; c.setTransform(D, 0, 0, D, 0, 0);
    const iw = bg.naturalWidth || 2912, ih = bg.naturalHeight || 1638, s = Math.max(W / iw, H / ih), dw = iw * s, dh = ih * s, px = innerWidth <= 820 ? 0 : (W - dw) / 2, py = (H - dh) * .2;
    c.globalCompositeOperation = 'source-over'; c.filter = 'blur(14px) saturate(.85) brightness(1.08)'; c.drawImage(bg, px - 20, py - 20, dw + 40, dh + 40); c.filter = 'none';
    c.fillStyle = 'rgba(226,232,240,.5)'; c.fillRect(0, 0, W, H);
    // 김 얼룩
    for (let i = 0; i < 40; i++) { const g = c.createRadialGradient(Math.random() * W, Math.random() * H, 0, 0, 0, 0); c.fillStyle = `rgba(255,255,255,${Math.random() * .08})`; c.beginPath(); c.arc(Math.random() * W, Math.random() * H, 40 + Math.random() * 160, 0, 7); c.fill(); }
    // 흘러내린 빗방울 자국(미리 닦인 줄)
    c.globalCompositeOperation = 'destination-out'; c.lineCap = 'round';
    drips.forEach(d => { c.lineWidth = d.w; c.strokeStyle = 'rgba(0,0,0,.75)'; c.beginPath(); c.moveTo(d.x * W, d.y * H); c.lineTo(d.x * W + (Math.random() - .5) * 6, (d.y + d.l) * H); c.stroke(); c.beginPath(); c.arc(d.x * W, (d.y + d.l) * H, d.w * 1.4, 0, 7); c.fill(); });
    c.globalCompositeOperation = 'source-over'; }
  if (bg.complete) paint(); else bg.addEventListener('load', paint, { once: true });
  addEventListener('resize', () => { if (!done) paint(); });
  function rub(x, y) { const r = Math.max(34, Math.min(W, H) * .07); c.globalCompositeOperation = 'destination-out';
    if (last) { c.lineWidth = r * 1.6; c.lineCap = 'round'; c.strokeStyle = 'rgba(0,0,0,.55)'; c.beginPath(); c.moveTo(last.x, last.y); c.lineTo(x, y); c.stroke(); }
    const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, 'rgba(0,0,0,.8)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill();
    c.globalCompositeOperation = 'source-over'; last = { x, y }; cleared += r * r * .9; hint.classList.add('gone');
    if (cleared > W * H * .32) finish(); }
  function finish() { if (done) return; done = true; cv.classList.add('gone'); hint.classList.add('gone'); clearTimeout(idleT); }
  const pos = e => { const b = cv.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; };
  cv.addEventListener('pointerdown', e => { cv.setPointerCapture(e.pointerId); last = null; rub(...pos(e)); });
  cv.addEventListener('pointermove', e => { if (e.buttons || e.pointerType === 'touch') rub(...pos(e)); });
  cv.addEventListener('pointerup', () => { last = null; });
  idleT = setTimeout(finish, 9000);
})();
const tl = $('#tracks'); [...GY.ALBUM, ...GY.EXTRA].forEach(t => { const li = document.createElement('li'); li.className = t.f ? '' : 'na'; li.innerHTML = `<b>${t.n}</b>${t.t}<em>${t.f ? 'PREVIEW' : 'SOON'}</em>`; li.onclick = () => play(t); li._t = t; tl.appendChild(li); });
function mark() { tl.querySelectorAll('li').forEach(li => li.classList.toggle('now', li._t === now)); }
// ---- 멤버 룩북 ----
let m = 'ryuhyeon', li = 0, scan = 0;
const tabs = $('#mtabs'); ORDER.forEach(k => { const b = document.createElement('button'); b.textContent = `${M[k].flower} · ${M[k].ko}`; b.style.setProperty('--fc', M[k].fc); b.onclick = () => setMember(k); tabs.appendChild(b); });
function setMember(k) { m = k; document.documentElement.style.setProperty('--fc', M[k].fc); tabs.querySelectorAll('button').forEach(b => b.setAttribute('aria-selected', b.textContent.includes(M[k].ko)));
  $('#jpv').textContent = JP[k]; $('#lpl').src = `assets/lp/label_${FL[k]}.webp`;
  $('#meta').innerHTML = `<div><dt>POSITION</dt><dd>${M[k].role}</dd></div><div><dt>HEIGHT</dt><dd>${M[k].h} cm</dd></div><div><dt>FLOWER</dt><dd>${M[k].flower}</dd></div>`;
  const w = $('#ward'); w.innerHTML = (LK[k] || []).map((x, i) => `<button type="button" aria-label="Look 0${i + 1}"><img src="outfits/${k}_${x[0]}.webp" alt="" loading="lazy"><small>0${i + 1}</small></button>`).join('');
  w.querySelectorAll('button').forEach((b, i) => b.onclick = () => setLook(i, true)); setLook(0, true); }
function setLook(i, anim) { const l = (LK[m] || [])[i]; if (!l) return; li = i; const img = $('#lookImg');
  img.src = `outfits/${m}_${l[0]}.webp`; img.style.height = (H[m] || 190) / 195 * 92 + '%'; if (anim && !reduce) { img.classList.remove('swap'); void img.offsetWidth; img.classList.add('swap'); }
  $('#cnt').innerHTML = `0${i + 1}<small> / 0${LK[m].length}</small>`; $('#lookName').textContent = l[1]; $('#lookDesc').textContent = l[2];
  const items = l[3] || []; $('#items').innerHTML = items.map((t, k) => `<li data-k="${k}"><b>0${k + 1}</b>${t}</li>`).join('');
  const PY = [14, 36, 58, 92]; $('#pins').innerHTML = items.map((t, k) => `<i data-k="${k}" style="top:${PY[k] || 50}%;left:${k % 2 ? 60 : 40}%"><b>0${k + 1} ${t}</b></i>`).join('');
  $('#ward').querySelectorAll('button').forEach((b, k) => b.setAttribute('aria-selected', k === i));
  clearInterval(scan); let sk = -1; const on = k => document.querySelectorAll('#items li, #pins i').forEach(e => e.classList.toggle('on', +e.dataset.k === k));
  const step = () => { sk = (sk + 1) % Math.max(1, items.length); on(sk); }; step(); scan = setInterval(step, reduce ? 4000 : 1700);
  document.querySelectorAll('#items li, #pins i').forEach(e => e.onpointerenter = e.onclick = () => { clearInterval(scan); sk = +e.dataset.k; on(sk); scan = setInterval(step, 2600); }); }
setMember('ryuhyeon');
// ---- 굿즈 3D (보일 때만 켜기) ----
let g3dOn = false; new IntersectionObserver(es => { if (es[0].isIntersecting && !g3dOn) { g3dOn = true; g3dMount($('#g3d')); } }, { rootMargin: '200px' }).observe($('#g3d'));
// ---- 엔딩 구름 글씨 ----
let sw = null; new IntersectionObserver(es => { if (es[0].isIntersecting) { if (!sw && window.GYStroke) sw = GYStroke.skywrite($('#swc'), '결락', { dur: reduce ? 1200 : 4600, pad: .3 }); } else if (sw) { sw(); sw = null; } }, { threshold: .5 }).observe($('#end'));

// 히어로가 보일 땐 덱이 플레이어 역할 → 구석 플레이어 숨김
new IntersectionObserver(es => document.body.classList.toggle('athero', es[0].isIntersecting), { threshold: .35 }).observe($('.hero'));
