/* 결락 v26 로딩 (12/05): 비 오는 열쇠구멍.
   - 화면에 비가 내리고, 커서/손가락에 닿은 빗방울은 튕겨 나간다. 누르면 물방울이 터지며 동심원.
   - 열쇠구멍으로 떨어진 빗방울만큼 물이 차고, 큰 숫자(000→100)가 돌아간다.
   - 다 차면 열쇠가 떨어져 꽂혀 돌고, 열쇠구멍이 커지며 사이트가 열린다(아무 데나 누르면 바로).
   파일·이미지 없음(이 스크립트 하나). 페이지 진행률은 정원은 실제(app.js가 .khl --p), 인트로는 가짜로 천천히 차다가 끝나면 채움. */
(function () {
  const host = document.getElementById('loader') || document.getElementById('load');
  if (!host) return;
  const dark = host.id === 'load';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const khl = host.querySelector('.khl'), khp = host.querySelector('.khl-p');
  const css = `
.gyl-cv{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
#${host.id}.gyl{cursor:crosshair;touch-action:manipulation;overflow:hidden}
#${host.id}.gyl .khl{transform:scale(1.9);transform-origin:50% 40%;transition:transform .9s cubic-bezier(.7,0,.2,1)}
#${host.id}.gyl .khl small,#${host.id}.gyl .khl-p,#${host.id}.gyl .khl-drop{display:none}
.gyl-n{position:absolute;left:clamp(18px,4vw,56px);bottom:clamp(18px,5vh,56px);display:flex;font:800 clamp(64px,13vw,168px)/.86 var(--sans,Pretendard,sans-serif);letter-spacing:-.04em;color:var(--gc);pointer-events:none;font-variant-numeric:tabular-nums}
.gyl-n span{display:block;height:.86em;overflow:hidden}
.gyl-n span i{display:block;font-style:normal;transition:transform .42s cubic-bezier(.6,0,.2,1)}
.gyl-n span i b{display:block;height:.86em;font-weight:inherit}
.gyl-t{position:absolute;right:clamp(18px,4vw,56px);bottom:clamp(22px,5.4vh,60px);text-align:right;color:var(--gc);pointer-events:none;font:600 11px/1.6 var(--sans,Pretendard,sans-serif);letter-spacing:.24em}
.gyl-t em{display:block;font-style:normal;opacity:.55;letter-spacing:.14em;font-weight:500}
.gyl-t u{text-decoration:none;font-variant-numeric:tabular-nums}
.gyl-h{position:absolute;left:50%;top:clamp(20px,6vh,64px);transform:translateX(-50%);color:var(--gc);opacity:.6;pointer-events:none;font:500 11px/1 var(--sans,Pretendard,sans-serif);letter-spacing:.2em;white-space:nowrap;transition:opacity .6s}
.gyl-key{position:absolute;left:50%;top:40%;width:clamp(30px,4.4vh,44px);margin-left:calc(clamp(30px,4.4vh,44px)/-2);transform:translateY(-80vh) rotate(0);transform-origin:50% 74%;opacity:0;pointer-events:none;color:var(--gc)}
.gyl-fin .gyl-key{animation:gykey 1s cubic-bezier(.5,0,.2,1) forwards}
@keyframes gykey{0%{transform:translateY(-80vh);opacity:1}55%{transform:translateY(0);opacity:1}70%{transform:translateY(0) rotate(0)}100%{transform:translateY(0) rotate(90deg);opacity:1}}
#${host.id}.gyl-fin .gyl-h{opacity:0}
#${host.id}.gyl.done,#${host.id}.gyl.off{opacity:1;transition:none}
#${host.id}.gyl-out{--mp:calc(var(--kx) - var(--ks)/2) calc(var(--ky) - var(--ks)*.7)/var(--ks) calc(var(--ks)*1.4) no-repeat;-webkit-mask:linear-gradient(#000 0 0),var(--kh) var(--mp);-webkit-mask-composite:xor;mask:linear-gradient(#000 0 0) exclude,var(--kh) var(--mp);transition:--ks 1.1s cubic-bezier(.7,0,.25,1),opacity .4s .9s!important}
#${host.id}.gyl-out.gyl-gone{--ks:520vmax;opacity:0!important}
@property --ks{syntax:'<length>';inherits:false;initial-value:0px}
@media (max-width:700px){.gyl-t em{display:none}}`;
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  const KH = `url("data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 140"><path d="M50 6a34 34 0 0 1 20 61.5L82 136H18L30 67.5A34 34 0 0 1 50 6Z"/></svg>')}")`;
  host.style.setProperty('--kh', KH);
  host.style.setProperty('--gc', dark ? '#f3eef6' : '#2a2433');
  host.classList.add('gyl');

  const cv = document.createElement('canvas'); cv.className = 'gyl-cv'; host.prepend(cv);
  const num = document.createElement('div'); num.className = 'gyl-n';
  num.innerHTML = [0, 1, 2].map(() => `<span><i>${'0123456789'.split('').map(d => `<b>${d}</b>`).join('')}</i></span>`).join('');
  const tx = document.createElement('div'); tx.className = 'gyl-t';
  tx.innerHTML = `GYEOL · 결<em>모은 빗방울 <u>0</u></em>`;
  const hint = document.createElement('div'); hint.className = 'gyl-h';
  hint.textContent = matchMedia('(pointer:coarse)').matches ? '화면을 톡 — 빗방울을 튕겨 보세요' : '커서로 비를 막아 보세요 · 클릭하면 퐁';
  const key = document.createElement('div'); key.className = 'gyl-key';
  key.innerHTML = '<svg viewBox="0 0 40 100" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round"><circle cx="20" cy="16" r="12"/><circle cx="20" cy="16" r="4.5"/><path d="M20 28V92M20 74h10M20 84h7"/></svg>';
  host.append(num, tx, hint, key);
  const reels = [...num.querySelectorAll('i')], caught = tx.querySelector('u');
  let shown = -1;
  function setNum(v) { v = Math.max(0, Math.min(100, Math.round(v))); if (v === shown) return; shown = v; const s = String(v).padStart(3, '0'); reels.forEach((r, i) => r.style.transform = `translateY(${-(+s[i]) * 10}%)`); }
  setNum(0);

  // 진행률
  let real = 0, fake = 0, finished = false;
  function target() {
    if (finished) return 1;
    if (!dark && khp) { const p = parseFloat(khp.textContent); if (p) real = Math.max(real, p / 100); }
    return dark ? fake : Math.max(real, fake * .5);
  }
  let shownP = 0;

  // 비
  const ctx = cv.getContext('2d');
  let W = 0, H = 0, D = 1;
  function size() { D = Math.min(1.5, devicePixelRatio || 1); W = host.clientWidth; H = host.clientHeight; cv.width = W * D; cv.height = H * D; ctx.setTransform(D, 0, 0, D, 0, 0); }
  size(); addEventListener('resize', size);
  const N = reduce ? 0 : (W < 700 ? 55 : 110);
  const drops = [], parts = [], rings = [];
  const mk = (d, top) => { d.x = Math.random() * (W + 200) - 100; d.y = top ? -20 - Math.random() * H : Math.random() * H; d.v = 6 + Math.random() * 7; d.l = 10 + Math.random() * 16; d.a = .25 + Math.random() * .45; return d; };
  for (let i = 0; i < N; i++) drops.push(mk({}, false));
  const ptr = { x: -999, y: -999, t: 0 };
  host.addEventListener('pointermove', e => { ptr.x = e.clientX; ptr.y = e.clientY; ptr.t = performance.now(); });
  host.addEventListener('pointerleave', () => { ptr.x = -999; });
  let nCaught = 0, bonus = 0;
  function burst(x, y, n, big) { for (let i = 0; i < n; i++) { const a = Math.random() * Math.PI * 2, s = (big ? 3 : 1.5) + Math.random() * (big ? 5 : 3); parts.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 2, life: 1 }); } rings.push({ x, y, r: 2, life: 1, big }); }
  host.addEventListener('pointerdown', e => {
    if (finished) { out(true); return; }
    burst(e.clientX, e.clientY, 18, true); ptr.x = e.clientX; ptr.y = e.clientY; ptr.t = performance.now();
    bonus = Math.min(.15, bonus + .01); // 놀아 주면 살짝 빨리 차는 기분
    hint.style.opacity = 0;
  });
  function keyhole() { const r = khl ? khl.querySelector('svg').getBoundingClientRect() : { left: W / 2 - 40, top: H * .4 - 60, width: 80, height: 112 }; return { cx: r.left + r.width / 2, top: r.top, w: r.width, h: r.height }; }
  let kh = keyhole(), khT = 0;
  const col = dark ? '220,232,255' : '90,110,150';
  function frame(t) {
    if (gone) return;
    if (t - khT > 500) { kh = keyhole(); khT = t; }
    if (!finished) fake += (0.93 - fake) * (dark ? .006 : .004) + bonus * .002;
    shownP += (target() - shownP) * .08; if (finished && shownP > .995) shownP = 1;
    setNum(shownP * 100);
    if (khl) khl.style.setProperty('--p', (.12 + shownP * .86).toFixed(3));
    ctx.clearRect(0, 0, W, H);
    const act = t - ptr.t < 2500;
    ctx.lineCap = 'round'; ctx.lineWidth = 1.2;
    for (const d of drops) {
      d.y += d.v; d.x -= d.v * .18;
      // 커서 우산: 닿으면 튕김
      if (act) { const dx = d.x - ptr.x, dy = d.y - ptr.y; if (dx * dx + dy * dy < 46 * 46 && dy < 10) { burst(d.x, d.y, 3, false); mk(d, true); continue; } }
      // 열쇠구멍 입구로 들어가면 모음
      if (Math.abs(d.x - kh.cx) < kh.w * .32 && d.y > kh.top + kh.h * .08 && d.y < kh.top + kh.h * .3) { nCaught++; caught.textContent = nCaught; bonus = Math.min(.15, bonus + .002); mk(d, true); continue; }
      if (d.y > H) { if (Math.random() < .25) rings.push({ x: d.x, y: H - 6 - Math.random() * 30, r: 1, life: .6, big: false }); mk(d, true); continue; }
      ctx.strokeStyle = `rgba(${col},${d.a})`; ctx.beginPath(); ctx.moveTo(d.x, d.y); ctx.lineTo(d.x + d.l * .18, d.y - d.l); ctx.stroke();
    }
    ctx.fillStyle = `rgba(${col},.8)`;
    for (let i = parts.length - 1; i >= 0; i--) { const p = parts[i]; p.x += p.vx; p.y += p.vy; p.vy += .35; p.life -= .03; if (p.life <= 0) { parts.splice(i, 1); continue; } ctx.globalAlpha = p.life; ctx.beginPath(); ctx.arc(p.x, p.y, 1.6, 0, 7); ctx.fill(); }
    for (let i = rings.length - 1; i >= 0; i--) { const r = rings[i]; r.r += r.big ? 2.2 : .8; r.life -= r.big ? .02 : .03; if (r.life <= 0) { rings.splice(i, 1); continue; } ctx.globalAlpha = r.life * .7; ctx.strokeStyle = `rgba(${col},1)`; ctx.beginPath(); ctx.ellipse(r.x, r.y, r.r, r.r * (r.big ? 1 : .35), 0, 0, 7); ctx.stroke(); }
    ctx.globalAlpha = 1;
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  // 끝: 페이지가 loader에 done/off를 붙이면 → 물 가득 → 열쇠 → 열쇠구멍이 커지며 열림
  let gone = false, outT = 0;
  function out(now) {
    if (gone) return; clearTimeout(outT);
    const r = khl ? khl.querySelector('svg').getBoundingClientRect() : { left: W / 2 - 40, top: H * .4 - 56, width: 80, height: 112 };
    host.style.setProperty('--kx', (r.left + r.width / 2) + 'px'); host.style.setProperty('--ky', (r.top + r.height / 2) + 'px'); host.style.setProperty('--ks', r.width * 1.0 + 'px'); host.classList.add('gyl-out');
    void host.offsetWidth; requestAnimationFrame(() => host.classList.add('gyl-gone'));
    setTimeout(() => { gone = true; host.style.display = 'none'; }, now ? 1300 : 1500);
  }
  new MutationObserver(() => {
    if (finished || !(host.classList.contains('done') || host.classList.contains('off'))) return;
    finished = true;
    if (reduce) { out(true); return; }
    setTimeout(() => { const r = khl ? khl.querySelector('svg').getBoundingClientRect() : null; if (r) { const kw = key.offsetWidth, cy = r.top + r.height * .3; key.style.left = (r.left + r.width / 2) + 'px'; key.style.top = (cy - kw * 2.5 * .74) + 'px'; } host.classList.add('gyl-fin'); }, 350);
    outT = setTimeout(() => out(false), 1450);
  }).observe(host, { attributes: true, attributeFilter: ['class'] });
})();
