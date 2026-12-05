/* 결락 v26 로딩 시안 (12/05 오전). 가운데 '결' 연출 3가지 + 예전 열쇠구멍.
   a = 빗방울 입자가 모여 '결'이 됨 → 다 차면 터지며 화면이 열림 (기본)
   b = 수채 물감이 번지며 '결'이 드러남 → 다 차면 물감이 화면을 덮고 열림
   c = 거대한 '결' 레이어가 3D로 겹쳐 돌고 큰 글자 띠가 흐름 → 다 차면 카메라 쪽으로 날아오며 열림
   k = 예전 열쇠구멍(loader_keyhole.js)
   고르는 법: 주소 ?ld=a|b|c|k, 또는 localStorage 'gyl'. 이미지·라이브러리 없음(캔버스 2D + CSS).
   진행률: 정원은 app.js가 .khl-p에 쓰는 %, 인트로는 가짜로 차다가 페이지가 done/off를 붙이면 끝. */
(function () {
  const host = document.getElementById('loader') || document.getElementById('load') || document.getElementById('gyl-demo');
  if (!host) return;
  let V = (new URLSearchParams(location.search).get('ld') || '').toLowerCase();
  // 예전에 ?ld=a/b/c/k 로 본 브라우저가 옛 시안을 기억하지 않게: 주소에 적은 것만 인정(12/05)
  try { localStorage.removeItem('gyl'); } catch (e) {}
  if (!V || !'abcdk'.includes(V)) V = 'd'; // 12/05 슈 선택: d(김 서린 유리온실 창)
  const GF = { h: ['GyeolH', 'gyeol_hahmlet', 900], g: ['GyeolG', 'gyeol_gowun', 700], s: ['GyeolS', 'gyeol_song', 400], p: null }[(new URLSearchParams(location.search).get('gf') || 'h').toLowerCase()] || ['GyeolH', 'gyeol_hahmlet', 900]; // '결' 글씨체: 함렛(기본)·고운바탕·송명·p=프리텐다드
  if (V === 'k') { const s = document.createElement('script'); s.src = 'loader_keyhole.js'; document.currentScript.after(s); return; }
  const demo = host.id === 'gyl-demo';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const coarse = matchMedia('(pointer:coarse)').matches;
  const khp = host.querySelector('.khl-p');
  const H_ = '#' + host.id;
  const st = document.createElement('style');
  st.textContent = `${GF ? `@font-face{font-family:${GF[0]};src:url(fonts/${GF[1]}.woff2) format('woff2');font-weight:${GF[2]};font-display:block}` : ''}
.gyl-bg{position:absolute;inset:0;background-size:cover;background-position:50% 50%;opacity:0;transition:opacity .8s;pointer-events:none}.gyl-bg.on{opacity:1}
${H_}.gyl{background:radial-gradient(120% 90% at 50% 40%,#2a2140 0%,#141019 55%,#0b0910 100%)!important;overflow:hidden;touch-action:manipulation;cursor:default}
${H_}.gyl>.khl{display:none!important}
.gyl-cv{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
.gyl-n{position:absolute;left:clamp(18px,4vw,56px);bottom:clamp(18px,5vh,56px);display:flex;font:800 clamp(56px,11vw,150px)/1 var(--sans,Pretendard,sans-serif);letter-spacing:-.04em;color:#f6f0ff;pointer-events:none;font-variant-numeric:tabular-nums}
.gyl-n span{display:block;height:1em;overflow:hidden}
.gyl-n span i{display:block;font-style:normal;transition:transform .38s cubic-bezier(.6,0,.2,1)}
.gyl-n span:nth-child(3) i{transition:none}
.gyl-n span i b{display:block;height:1em;font-weight:inherit}
.gyl-n sup{font-size:.22em;margin:.2em 0 0 .3em;font-weight:600;letter-spacing:.1em;opacity:.7}
.gyl-t{position:absolute;right:clamp(18px,4vw,56px);bottom:clamp(22px,5.4vh,60px);text-align:right;color:#f6f0ff;pointer-events:none;font:600 11px/1.7 var(--sans,Pretendard,sans-serif);letter-spacing:.26em}
.gyl-t em{display:block;font-style:normal;opacity:.55;letter-spacing:.16em;font-weight:500}
.gyl-h{position:absolute;left:50%;top:clamp(20px,6vh,64px);transform:translateX(-50%);color:#f6f0ff;opacity:.55;pointer-events:none;font:500 11px/1 var(--sans,Pretendard,sans-serif);letter-spacing:.2em;white-space:nowrap;transition:opacity .6s}
${H_}.gyl.done,${H_}.gyl.off{opacity:1;transition:none}
${H_}.gyl-out{-webkit-mask:radial-gradient(circle at 50% 46%,transparent var(--ks),#000 calc(var(--ks) + 2px));mask:radial-gradient(circle at 50% 46%,transparent var(--ks),#000 calc(var(--ks) + 2px));transition:--ks 1s cubic-bezier(.75,0,.2,1),opacity .35s .8s!important}
${H_}.gyl-out.gyl-gone{--ks:150vmax;opacity:0!important}
@property --ks{syntax:'<length>';inherits:false;initial-value:0px}
.gyc{position:absolute;inset:0;perspective:900px;pointer-events:none;overflow:hidden}
.gyc-stack{position:absolute;left:50%;top:46%;width:0;height:0;transform-style:preserve-3d}
.gyc-stack b{position:absolute;left:0;top:0;transform-style:preserve-3d;font:900 clamp(220px,40vmin,460px)/1 var(--sans,Pretendard,sans-serif);color:transparent;-webkit-text-stroke:1.4px var(--c);translate:-50% -50%;white-space:nowrap;transition:transform 1.1s cubic-bezier(.7,0,.2,1),opacity 1s}
.gyc-stack b.f{-webkit-text-stroke:0;background:linear-gradient(120deg,#ffd6ec,#bff7ec 35%,#d9ccff 65%,#ffe9c9);-webkit-background-clip:text;background-clip:text;color:transparent;filter:drop-shadow(0 0 30px rgba(220,200,255,.45))}
.gyc-band{position:absolute;left:0;white-space:nowrap;font:900 clamp(60px,13vw,190px)/1 var(--sans,Pretendard,sans-serif);letter-spacing:-.02em;color:transparent;-webkit-text-stroke:1px rgba(246,240,255,.22);animation:gycm 22s linear infinite}
.gyc-band.b1{top:6%}.gyc-band.b2{bottom:16%;animation-direction:reverse;animation-duration:28s}
@keyframes gycm{to{transform:translateX(-50%)}}
${H_}.gyl-fin .gyc-stack b{transform:translateZ(900px)!important;opacity:0!important}
@media (max-width:700px){.gyl-t em{display:none}}`;
  document.head.appendChild(st);
  host.classList.add('gyl');

  const cv = document.createElement('canvas'); cv.className = 'gyl-cv'; host.prepend(cv);
  const num = document.createElement('div'); num.className = 'gyl-n';
  num.innerHTML = [0, 1, 2].map(() => `<span><i>${'0123456789'.split('').map(d => `<b>${d}</b>`).join('')}</i></span>`).join('') + '<sup>%</sup>';
  const tx = document.createElement('div'); tx.className = 'gyl-t';
  tx.innerHTML = `GYEOL · 결<em>${{ a: '빗방울이 모여 결이 됩니다', b: '물감이 번지면 결이 보여요', c: 'GYEOLLAK · 장마의 잔향', d: '창문을 닦으면 결이 보여요' }[V]}</em>`;
  const hint = document.createElement('div'); hint.className = 'gyl-h';
  hint.textContent = V === 'd' ? (coarse ? '손가락으로 창문을 닦아 보세요' : '커서로 창문을 닦아 보세요') : V === 'a' ? (coarse ? '화면을 문질러 보세요' : '커서를 대 보세요') : V === 'b' ? (coarse ? '톡 — 물감 떨어뜨리기' : '클릭하면 물감이 떨어져요') : (coarse ? '밀어 보세요' : '커서를 움직여 보세요');
  host.append(num, tx, hint);
  const reels = [...num.querySelectorAll('i')]; let shown = -1;
  function setNum(v) { v = Math.max(0, Math.min(100, Math.round(v))); if (v === shown) return; shown = v; const s = String(v).padStart(3, '0'); reels.forEach((r, i) => r.style.transform = `translateY(${-(+s[i]) * 10}%)`); }
  setNum(0);

  let real = 0, fake = 0, finished = false, shownP = 0, finT = 0, gone = false;
  function target() {
    if (finished) return 1;
    if (khp) { const p = parseFloat(khp.textContent); if (p) real = Math.max(real, p / 100); }
    return Math.max(real, fake);
  }
  const ctx = cv.getContext('2d');
  let W = 0, H = 0, D = 1;
  function size() { D = Math.min(coarse ? 1.5 : 1.75, devicePixelRatio || 1); W = host.clientWidth || innerWidth; H = host.clientHeight || innerHeight; cv.width = W * D; cv.height = H * D; ctx.setTransform(D, 0, 0, D, 0, 0); }
  size();
  const ptr = { x: -9e3, y: -9e3, t: 0 };
  host.addEventListener('pointermove', e => { ptr.x = e.clientX; ptr.y = e.clientY; ptr.t = performance.now(); });
  host.addEventListener('pointerleave', () => { ptr.x = -9e3; });
  host.addEventListener('pointerdown', e => { if (finished && !demo) { out(true); return; } ptr.x = e.clientX; ptr.y = e.clientY; ptr.t = performance.now(); hint.style.opacity = 0; R.tap && R.tap(e.clientX, e.clientY); });

  const FONT = (GF ? `${GF[2]} {S}px ${GF[0]}, ` : '900 {S}px ') + 'Pretendard, "Apple SD Gothic Neo", "Malgun Gothic", "Noto Sans KR", sans-serif';
  function glyph(sz) {
    const c = document.createElement('canvas'); c.width = Math.ceil(sz * 1.25); c.height = Math.ceil(sz * 1.2);
    const g = c.getContext('2d'); g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = FONT.replace('{S}', sz); g.fillText('결', c.width / 2, c.height / 2 + sz * .04); return c;
  }
  const gsz = () => Math.min(W * .62, H * .5, 520);
  const gcx = () => W / 2, gcy = () => H * .46;
  const PAL = [[255, 196, 226], [186, 236, 255], [210, 196, 255], [255, 228, 196], [196, 255, 236]];

  // ---------- a: 빗방울 입자 → '결' ----------
  function makeA() {
    let P = [];
    function build() {
      const sz = gsz(), g = glyph(Math.round(sz)), im = g.getContext('2d').getImageData(0, 0, g.width, g.height).data;
      const pts = [], step = Math.max(2, Math.round(sz / (coarse ? 110 : 150)));
      for (let y = 0; y < g.height; y += step) for (let x = 0; x < g.width; x += step) if (im[(y * g.width + x) * 4 + 3] > 128) pts.push([x - g.width / 2, y - g.height / 2]);
      const N = Math.min(pts.length, coarse ? 2400 : 5200);
      for (let i = pts.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [pts[i], pts[j]] = [pts[j], pts[i]]; }
      const old = P; P = [];
      for (let i = 0; i < N; i++) {
        const o = old[i] || { x: Math.random() * W, y: Math.random() * H * 1.2 - H * .2, vx: 0, vy: 4 + Math.random() * 6, rank: Math.random() };
        const c = PAL[(i * 7) % PAL.length];
        o.tx = pts[i][0]; o.ty = pts[i][1]; o.c = `rgb(${c[0]},${c[1]},${c[2]})`; o.r = 1 + Math.random() * 1.5; P.push(o);
      }
    }
    build();
    return {
      resize: build,
      draw(t, p) {
        ctx.clearRect(0, 0, W, H);
        const cx = gcx(), cy = gcy(), act = t - ptr.t < 2000, boom = finished && t - finT > 450;
        ctx.globalCompositeOperation = 'lighter';
        for (const o of P) {
          const cap = o.rank < p * 1.02;
          if (boom) { if (!o.bx) { const a = Math.atan2(o.y - cy, o.x - cx), s = 6 + Math.random() * 16; o.bx = 1; o.vx = Math.cos(a) * s; o.vy = Math.sin(a) * s; } o.x += o.vx; o.y += o.vy; o.vx *= 1.03; o.vy *= 1.03; }
          else if (cap) {
            const tx = cx + o.tx + Math.sin(t * .0016 + o.ty * .05) * 1.2, ty = cy + o.ty + Math.cos(t * .0013 + o.tx * .05) * 1.2;
            o.vx += (tx - o.x) * .035; o.vy += (ty - o.y) * .035; o.vx *= .86; o.vy *= .86;
            if (act) { const dx = o.x - ptr.x, dy = o.y - ptr.y, d2 = dx * dx + dy * dy, R2 = coarse ? 4900 : 8100; if (d2 < R2) { const f = (1 - d2 / R2) * 6 / Math.sqrt(d2 + 1); o.vx += dx * f; o.vy += dy * f; } }
            o.x += o.vx; o.y += o.vy;
          } else { o.y += o.vy; o.x -= o.vy * .15; if (o.y > H + 10) { o.y = -10 - Math.random() * 60; o.x = Math.random() * (W + 100); } }
          ctx.fillStyle = o.c;
          if (!cap && !boom) { ctx.globalAlpha = .35; ctx.fillRect(o.x, o.y, .9, 7); } else { ctx.globalAlpha = .9; ctx.beginPath(); ctx.arc(o.x, o.y, o.r, 0, 7); ctx.fill(); }
        }
        ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
      }
    };
  }

  // ---------- b: 수채 물감 번짐 ----------
  function makeB(o = {}) {
    let gw = 128, gh = 128, low, lc, id;
    const off = document.createElement('canvas'), oc = off.getContext('2d');
    let G = null; const drops = [];
    function build() {
      gh = Math.round(128 * Math.max(.5, Math.min(2.2, H / W))); low = document.createElement('canvas'); low.width = gw; low.height = gh; lc = low.getContext('2d'); id = lc.createImageData(gw, gh);
      off.width = W * D; off.height = H * D; oc.setTransform(D, 0, 0, D, 0, 0); G = glyph(Math.round(gsz()));
    }
    build();
    const PR = new Uint8Array(512); for (let i = 0; i < 256; i++) PR[i] = i; for (let i = 255; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [PR[i], PR[j]] = [PR[j], PR[i]]; } for (let i = 0; i < 256; i++) PR[i + 256] = PR[i];
    const hsh = (x, y) => PR[(PR[x & 255] + (y & 255)) & 511] / 255;
    function vn(x, y) { const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
      const a = hsh(xi, yi), b = hsh(xi + 1, yi), c = hsh(xi, yi + 1), d = hsh(xi + 1, yi + 1); return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v; }
    return {
      get off() { return off; }, get G() { return G; },
      resize: build,
      tap(x, y) { drops.push({ x: x / W, y: y / H, t: performance.now() }); if (drops.length > 8) drops.shift(); },
      draw(t, p) {
        const T = t * .00018, flood = finished ? Math.min(1, (t - finT) / 900) : 0;
        const d = id.data, asp = gh / gw;
        for (let j = 0; j < gh; j++) for (let i = 0; i < gw; i++) {
          const x = i / gw, y = j / gh;
          const n = vn(x * 5 + T * 3, y * 5 * asp - T * 2) * .6 + vn(x * 11 - T * 4, y * 11 * asp + T * 3) * .3 + vn(x * 23, y * 23 * asp) * .1;
          const dx = x - .5, dy = (y - .46) * asp, r = Math.sqrt(dx * dx + dy * dy);
          let s = p * 1.05 + flood * 1.4 - r * 1.25 - n * .55 + .22;
          for (const dr of drops) { const k = Math.min(1, (t - dr.t) / 1600), ddx = x - dr.x, ddy = (y - dr.y) * asp; s += Math.max(0, k * .28 - Math.sqrt(ddx * ddx + ddy * ddy)) * 2.5; }
          const a = Math.max(0, Math.min(1, s * 4));
          const h = n * 2.4 + x * 1.6 + T * 2, q = h - Math.floor(h), k1 = ((Math.floor(h) % 5) + 5) % 5, k2 = (k1 + 1) % 5, c1 = PAL[k1], c2 = PAL[k2];
          const o = (j * gw + i) * 4, edge = a > 0 && a < 1 ? .78 : 1;
          d[o] = (c1[0] + (c2[0] - c1[0]) * q) * edge; d[o + 1] = (c1[1] + (c2[1] - c1[1]) * q) * edge; d[o + 2] = (c1[2] + (c2[2] - c1[2]) * q) * edge; d[o + 3] = a * 255;
        }
        lc.putImageData(id, 0, 0);
        ctx.clearRect(0, 0, W, H); ctx.imageSmoothingEnabled = true;
        ctx.globalAlpha = (o.haze ?? .22) + flood * (o.flood ?? .78); ctx.drawImage(low, 0, 0, W, H); ctx.globalAlpha = 1;
        oc.globalCompositeOperation = 'source-over'; oc.clearRect(0, 0, W, H); oc.drawImage(low, 0, 0, W, H);
        oc.globalCompositeOperation = 'destination-in'; oc.drawImage(G, gcx() - G.width / 2, gcy() - G.height / 2);
        ctx.drawImage(off, 0, 0, W, H);
        ctx.globalAlpha = .16 * (1 - p); ctx.drawImage(G, gcx() - G.width / 2, gcy() - G.height / 2); ctx.globalAlpha = 1;
      }
    };
  }

  // ---------- c: 3D 레이어 '결' ----------
  function makeC() {
    const wrap = document.createElement('div'); wrap.className = 'gyc';
    const L = coarse ? 9 : 14;
    wrap.innerHTML = `<div class="gyc-band b1">GYEOLLAK 결락 장마의 잔향 GYEOLLAK 결락 장마의 잔향 </div><div class="gyc-band b2">결 GYEOL REWIND 결 GYEOL REWIND 결 GYEOL REWIND </div><div class="gyc-stack">${Array.from({ length: L }, (_, i) => `<b style="--c:hsla(${280 + i * 9},90%,${80 - i * 2}%,${.85 - i * .05})">결</b>`).join('')}<b class="f">결</b></div>`;
    host.insertBefore(wrap, num);
    const layers = [...wrap.querySelector('.gyc-stack').children];
    let sx = 0, sy = 0;
    const rain = Array.from({ length: coarse ? 40 : 80 }, () => ({ x: Math.random() * W, y: Math.random() * H, v: 8 + Math.random() * 8 }));
    return {
      el: wrap, resize() {},
      draw(t, p) {
        const act = t - ptr.t < 3000;
        const tx = act ? (ptr.x / W - .5) : Math.sin(t * .0005) * .35, ty = act ? (ptr.y / H - .5) : Math.cos(t * .0004) * .25;
        sx += (tx - sx) * .06; sy += (ty - sy) * .06;
        const ry = sx * 50, rx = -sy * 36;
        if (!finished) layers.forEach((b, i) => { const k = layers.length - 1 - i, z = -k * (34 + 40 * (1 - p)), sp = (1 - p) * 30 * Math.sin(t * .001 + k * .5); b.style.transform = `rotateX(${rx}deg) rotateY(${ry + sp}deg) translateZ(${z}px)`; b.style.opacity = b.classList.contains('f') ? (.15 + p * .85) : (.25 + p * .6); });
        ctx.clearRect(0, 0, W, H); ctx.strokeStyle = 'rgba(220,210,255,.35)'; ctx.lineWidth = 1;
        ctx.beginPath(); for (const r of rain) { r.y += r.v; if (r.y > H) { r.y = -20; r.x = Math.random() * W; } ctx.moveTo(r.x, r.y); ctx.lineTo(r.x - 2, r.y - 14); } ctx.stroke();
      }
    };
  }


  // ---------- d: 김 서린 창문 닦기 (아래는 b 수채 '결') ----------
  function makeD() {
    const base = makeB({ haze: .08, flood: .5 });
    // 유리온실 밖 정원(유리 돔) — 김 서린 창 너머로 보임
    const bgd = document.createElement('div'); bgd.className = 'gyl-bg'; cv.before(bgd);
    const bg = new Image(); bg.decoding = 'async'; bg.onload = () => { bgd.style.backgroundImage = `url(${bg.src})`; bgd.classList.add('on'); };
    bg.src = innerWidth < innerHeight ? 'img/ld_gh_mo.webp' : 'img/ld_gh.webp';
    const fv = document.createElement('canvas'); fv.className = 'gyl-cv'; cv.after(fv); const fc = fv.getContext('2d'); // 흐린 유리(저해상도라 자연히 뿌옇게)
    const mk = document.createElement('canvas'), mc = mk.getContext('2d'); // 김 마스크(알파)
    const top = document.createElement('canvas'); top.className = 'gyl-cv'; fv.after(top); const tc = top.getContext('2d'); // 물방울·흘러내림
    const S = 5; let mw = 0, mh = 0;
    let beads = [], drips = [], last = null;
    const bgc = document.createElement('canvas'), bgcc = bgc.getContext('2d'); // 화면 크기로 미리 그린 배경(방울 렌즈용, 잘라서만 씀)
    function bgFill() { if (!bg.complete || !bg.naturalWidth) return; bgc.width = W; bgc.height = H; const s2 = Math.max(W / bg.naturalWidth, H / bg.naturalHeight), iw = bg.naturalWidth * s2, ih = bg.naturalHeight * s2; bgcc.drawImage(bg, (W - iw) / 2, (H - ih) / 2, iw, ih); }
    bg.addEventListener('load', bgFill);
    function build() {
      base.resize(); bgFill(); mw = Math.ceil(W / S); mh = Math.ceil(H / S);
      fv.width = mw; fv.height = mh; mk.width = mw; mk.height = mh; mc.fillStyle = '#000'; mc.fillRect(0, 0, mw, mh);
      top.width = W * D; top.height = H * D; tc.setTransform(D, 0, 0, D, 0, 0);
      beads = Array.from({ length: coarse ? 90 : 170 }, () => ({ x: Math.random() * W, y: Math.random() * H, r: 1 + Math.random() * 3.2 }));
    }
    build();
    function wipe(x0, y0, x1, y1, r, a) {
      mc.globalCompositeOperation = 'destination-out'; mc.lineCap = 'round'; mc.lineWidth = r * 2 / S; mc.strokeStyle = `rgba(0,0,0,${a})`;
      mc.beginPath(); mc.moveTo(x0 / S, y0 / S); mc.lineTo(x1 / S, y1 / S); mc.stroke(); mc.globalCompositeOperation = 'source-over';
      beads = beads.filter(b => { const dx = b.x - x1, dy = b.y - y1; return dx * dx + dy * dy > r * r; });
    }
    // 유리 닦는 소리(파일 없이 합성): 손이 움직이는 동안만 '뽀드득' — 노이즈(젖은 유리 마찰) + 속도 따라 높아지는 삑 소리. 첫 터치에서만 오디오 켜짐(브라우저 규칙). 12/05 슈 요청
    let sac = null, sq = null, sv = 0, sqT = 0;
    function squeakOn() { try { const C = window.AudioContext || window.webkitAudioContext; if (!C) return; sac = sac || new C(); sac.resume && sac.resume(); if (sq) return;
      const g = sac.createGain(); g.gain.value = 0; g.connect(sac.destination);
      const buf = sac.createBuffer(1, sac.sampleRate, sac.sampleRate), d = buf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      const n = sac.createBufferSource(); n.buffer = buf; n.loop = true; const bp = sac.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 1800; bp.Q.value = 1.2; const ng = sac.createGain(); ng.gain.value = .5; n.connect(bp).connect(ng).connect(g); n.start();
      const o = sac.createOscillator(); o.type = 'triangle'; o.frequency.value = 900; const og = sac.createGain(); og.gain.value = .08; const vib = sac.createOscillator(), vg = sac.createGain(); vib.frequency.value = 11; vg.gain.value = 25; vib.connect(vg).connect(o.frequency); o.connect(og).connect(g); o.start(); vib.start();
      sq = { g, n, o, bp, og }; } catch (e) { sq = null; } }
    function squeak(x0, y0, x1, y1) { if (!sq) return; const dt = Math.max(8, performance.now() - sqT); sqT = performance.now(); const v = Math.min(1, Math.hypot(x1 - x0, y1 - y0) / dt / 1.6); sv = sv * .6 + v * .4;
      const t = sac.currentTime; sq.g.gain.setTargetAtTime(.05 + sv * .3, t, .03); sq.o.frequency.setTargetAtTime(700 + sv * 1500 + Math.random() * 120, t, .05); sq.bp.frequency.setTargetAtTime(1400 + sv * 2600, t, .05); sq.og.gain.setTargetAtTime(.03 + sv * .12, t, .05); }
    function squeakIdle() { if (sq) sq.g.gain.setTargetAtTime(0, sac.currentTime, .06); sv = 0; }
    host.addEventListener('pointermove', e => { if (coarse && !e.buttons && e.pointerType !== 'mouse') return; const x = e.clientX, y = e.clientY; if (last) { wipe(last[0], last[1], x, y, coarse ? 46 : 54, .9); squeak(last[0], last[1], x, y); } last = [x, y]; });
    host.addEventListener('pointerdown', e => { last = [e.clientX, e.clientY]; wipe(e.clientX, e.clientY, e.clientX + .1, e.clientY, 50, .9); squeakOn(); sqT = performance.now(); });
    host.addEventListener('pointerup', () => { last = null; squeakIdle(); }); host.addEventListener('pointerleave', () => { last = null; squeakIdle(); });
    setInterval(() => { if (sq && performance.now() - sqT > 140) squeakIdle(); }, 100);
    return {
      resize: build,
      get drips() { return drips; }, get beads() { return beads; },
      tap() {},
      draw(t, p) {
        base.draw(t, p);
        // 김이 천천히 다시 낌 + 진행률만큼 가운데부터 저절로 맑아짐
        const flood = finished ? Math.min(1, (t - finT) / 700) : 0;
        mc.fillStyle = 'rgba(0,0,0,.006)'; mc.fillRect(0, 0, mw, mh);
        const cr = (Math.min(W, H) * .18 + Math.max(W, H) * .5 * p + Math.max(W, H) * flood) / S;
        mc.globalCompositeOperation = 'destination-out'; const g = mc.createRadialGradient(mw / 2, mh * .46, 0, mw / 2, mh * .46, Math.max(1, cr));
        g.addColorStop(0, `rgba(0,0,0,${.05 + p * .05 + flood})`); g.addColorStop(1, 'rgba(0,0,0,0)'); mc.fillStyle = g; mc.fillRect(0, 0, mw, mh); mc.globalCompositeOperation = 'source-over';
        // 흘러내리는 물줄기가 김을 가르며 내려감
        // 물방울이 커지다가 무거워지면 흘러내림: 붙었다 떨어졌다(stick-slip) 하며 가속, 지나는 길의 작은 방울을 삼켜 몸집이 커지고, 뒤에 잔방울 꼬리를 남김
        if (Math.random() < .035 && drips.length < (coarse ? 6 : 9)) drips.push({ x: Math.random() * W, y: Math.random() * H * .45, v: 0, r: 3 + Math.random() * 2.5, stick: 0, w: Math.random() * 6.3 });
        // '결' 물방울 밑에서도 이따금 한 방울이 맺혀 떨어짐
        if (Math.random() < .006 && drips.length < 9) { const G0 = base.G; drips.push({ x: gcx() + (Math.random() - .5) * G0.width * .5, y: gcy() + G0.height * .46, v: 0, r: 3.2 + Math.random() * 1.5, stick: 20, w: 0, fromG: 1 }); }
        for (let i = drips.length - 1; i >= 0; i--) { const d = drips[i];
          if (d.stick > 0) { d.stick--; d.v *= .5; } else { d.v = Math.min(5.5, d.v + .06 + d.r * .01); if (Math.random() < .012) d.stick = 8 + Math.random() * 22; }
          d.w += .07; const ny = d.y + d.v, nx = d.x + Math.sin(d.w) * .35 * Math.min(1, d.v);
          const before = beads.length; wipe(d.x, d.y, nx, ny, d.r * 1.7, .8); d.r = Math.min(8, d.r + (before - beads.length) * .12);
          if (d.v > .8 && Math.random() < .35) beads.push({ x: d.x + (Math.random() - .5) * d.r, y: d.y, r: .6 + Math.random() * d.r * .3, tail: 1 });
          d.x = nx; d.y = ny; if (d.y > H + 12) drips.splice(i, 1); }
        // 흐린 유리 = 수채 그림을 작게 그려 뿌옇게 + 하얀 김, 마스크 모양대로
        fc.globalCompositeOperation = 'source-over'; fc.clearRect(0, 0, mw, mh); if (bg.complete && bg.naturalWidth) { const s2 = Math.max(mw / bg.naturalWidth, mh / bg.naturalHeight), iw = bg.naturalWidth * s2, ih = bg.naturalHeight * s2; fc.drawImage(bg, (mw - iw) / 2, (mh - ih) / 2, iw, ih); } fc.drawImage(cv, 0, 0, mw, mh);
        fc.fillStyle = 'rgba(226,220,240,.5)'; fc.fillRect(0, 0, mw, mh);
        fc.globalCompositeOperation = 'destination-in'; fc.drawImage(mk, 0, 0);
        // 물방울
        tc.clearRect(0, 0, W, H);
        // '결' = 투명한 물방울(렌즈): 글자 모양 안에 뒤 배경을 뒤집고 축소해 비추고(굴절), 가장자리 어둡게·위에 하이라이트
        if (!this.dp) { this.dp = document.createElement('canvas'); this.dc = this.dp.getContext('2d'); this.rg = document.createElement('canvas'); this.rc = this.rg.getContext('2d'); }
        const G = base.G, gw = G.width, gh = G.height, gx = gcx() - gw / 2, gy = gcy() - gh / 2, dp = this.dp, dc = this.dc;
        if (dp.width !== gw || dp.height !== gh) { dp.width = gw; dp.height = gh; this.rg.width = gw; this.rg.height = gh;
          const rc = this.rc; rc.clearRect(0, 0, gw, gh); rc.drawImage(G, 0, 0); rc.globalCompositeOperation = 'destination-out'; rc.drawImage(G, gw * .05, gh * .05, gw * .9, gh * .9); rc.globalCompositeOperation = 'source-in'; const rgG = rc.createLinearGradient(0, 0, gw * .6, gh); rgG.addColorStop(0, 'rgba(255,255,255,.95)'); rgG.addColorStop(.45, 'rgba(160,190,230,.35)'); rgG.addColorStop(1, 'rgba(30,20,80,.9)'); rc.fillStyle = rgG; rc.fillRect(0, 0, gw, gh); rc.globalCompositeOperation = 'source-over'; }
        const wob = Math.sin(t * .0012) * 3, wob2 = Math.cos(t * .0009) * 2; this.fn = (this.fn || 0) + 1;
        if (this.fn % 2) {
        dc.globalCompositeOperation = 'source-over'; dc.clearRect(0, 0, gw, gh); dc.drawImage(G, 0, 0);
        dc.globalCompositeOperation = 'source-in';
        dc.save(); dc.translate(gw / 2 + wob, gh / 2 + wob2); dc.scale(1.22, -1.22); dc.translate(-gw / 2, -gh / 2); // 뒤집힌 굴절상
        if (bg.complete && bg.naturalWidth) { const s2 = Math.max(W / bg.naturalWidth, H / bg.naturalHeight), iw = bg.naturalWidth * s2, ih = bg.naturalHeight * s2; dc.drawImage(bg, (W - iw) / 2 - gx, (H - ih) / 2 - gy, iw, ih); }
        dc.globalCompositeOperation = 'source-atop'; dc.globalAlpha = .22; dc.drawImage(cv, -gx, -gy, W, H); dc.globalAlpha = 1; dc.restore(); // 물감은 아주 옅게만 비침
        dc.globalCompositeOperation = 'source-atop';
        dc.fillStyle = 'rgba(255,255,255,.07)'; dc.fillRect(0, 0, gw, gh); // 물은 살짝 밝다
        const rim = dc.createLinearGradient(0, 0, gw * .3, gh); rim.addColorStop(0, 'rgba(255,255,255,.22)'); rim.addColorStop(.5, 'rgba(60,40,110,0)'); rim.addColorStop(1, 'rgba(40,20,90,.3)'); dc.fillStyle = rim; dc.fillRect(0, 0, gw, gh);
        dc.save(); try { dc.filter = `blur(${gw * .014}px)`; } catch (e) {} dc.drawImage(this.rg, 0, 0); dc.restore(); // 가장자리 두께감(밝은 위, 짙은 아래)
        dc.save(); try { dc.filter = `blur(${gw * .012}px)`; } catch (e) {} dc.fillStyle = 'rgba(255,255,255,.85)'; dc.beginPath(); dc.ellipse(gw * .33, gh * .22, gw * .09, gh * .045, -.6, 0, 7); dc.fill(); dc.fillStyle = 'rgba(255,255,255,.5)'; dc.beginPath(); dc.ellipse(gw * .68, gh * .78, gw * .05, gh * .022, -.6, 0, 7); dc.fill(); dc.restore(); // 하이라이트
        }
        tc.save(); tc.shadowColor = 'rgba(60,30,110,.45)'; tc.shadowBlur = 30; tc.shadowOffsetY = 10; tc.globalAlpha = Math.min(1, .3 + p * 1.1); tc.drawImage(dp, gx, gy); tc.restore();
        // 타이포 ①: 물방울 '결'이 붓으로 쓰듯 획 순서대로 맺힌다(stroke.js). 처음 2.4초.
        if (window.GYStroke && !this.strokeDone) { if (!this.sT0) this.sT0 = t; const sk = Math.min(1, (t - this.sT0) / 2400);
          if (!this.rev || this.rev.width !== gw) { this.rev = document.createElement('canvas'); this.rev.width = gw; this.rev.height = gh; this.rc2 = this.rev.getContext('2d'); this.bb = null; }
          if (!this.bb) { const id = this.dc.getImageData ? G.getContext('2d').getImageData(0, 0, gw, gh).data : null; let x0 = gw, y0 = gh, x1 = 0, y1 = 0; if (id) { for (let y = 0; y < gh; y += 2) for (let x = 0; x < gw; x += 2) if (id[(y * gw + x) * 4 + 3] > 40) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; } } this.bb = x1 > x0 ? [x0, y0, x1 - x0, y1 - y0] : [0, 0, gw, gh]; }
          const rc2 = this.rc2, bb = this.bb; rc2.clearRect(0, 0, gw, gh); const done = GYStroke.reveal(rc2, bb[0], bb[1], bb[2], bb[3], '결', sk, Math.max(10, bb[2] * .11));
          tc.save(); tc.globalCompositeOperation = 'destination-in'; tc.drawImage(this.rev, gx, gy); tc.restore(); if (done && sk >= 1) this.strokeDone = true; }
        if (beads.length < (coarse ? 90 : 170) && Math.random() < .3) beads.push({ x: Math.random() * W, y: Math.random() * H, r: 1 + Math.random() * 3.2 });
        for (let i = beads.length - 1; i >= 0; i--) { const b = beads[i]; if (b.tail) { b.r -= .006; if (b.r < .4) { beads.splice(i, 1); continue; } } }
        for (const b of beads) { tc.fillStyle = 'rgba(255,255,255,.16)'; tc.beginPath(); tc.arc(b.x, b.y, b.r, 0, 7); tc.fill(); tc.fillStyle = 'rgba(255,255,255,.55)'; tc.beginPath(); tc.arc(b.x - b.r * .35, b.y - b.r * .35, b.r * .35, 0, 7); tc.fill(); }
        // 흘러내리는 방울 = 작은 렌즈: 길쭉한 물방울 모양 안에 뒤 배경을 뒤집어 비추고, 가장자리 어둡게·위에 하이라이트
        for (const d of drips) { const L = d.r * (1.3 + Math.min(1.6, d.v * .35)); tc.save(); tc.beginPath(); tc.moveTo(d.x, d.y - L); tc.quadraticCurveTo(d.x + d.r * 1.15, d.y - L * .2, d.x + d.r, d.y + d.r * .3); tc.arc(d.x, d.y + d.r * .3, d.r, 0, Math.PI); tc.quadraticCurveTo(d.x - d.r * 1.15, d.y - L * .2, d.x, d.y - L); tc.closePath(); tc.clip();
          if (bgc.width) { const hw = d.r * 1.5, hh = (L + d.r * 1.6) / 1.6; tc.translate(d.x, d.y); tc.scale(1.6, -1.6); tc.drawImage(bgc, Math.max(0, d.x - hw), Math.max(0, d.y - hh), hw * 2, hh * 2, -hw, -hh, hw * 2, hh * 2); tc.setTransform(D, 0, 0, D, 0, 0); }
          tc.fillStyle = 'rgba(255,255,255,.14)'; tc.fillRect(d.x - d.r * 2, d.y - L - 2, d.r * 4, L + d.r * 2 + 4);
          const rg2 = tc.createRadialGradient(d.x - d.r * .3, d.y - d.r * .2, d.r * .2, d.x, d.y, d.r * 1.4); rg2.addColorStop(0, 'rgba(255,255,255,0)'); rg2.addColorStop(.7, 'rgba(60,40,110,.04)'); rg2.addColorStop(.96, 'rgba(40,20,90,.38)'); rg2.addColorStop(1, 'rgba(40,20,90,0)'); tc.fillStyle = rg2; tc.fillRect(d.x - d.r * 2, d.y - L - 2, d.r * 4, L + d.r * 2 + 4);
          tc.fillStyle = 'rgba(255,255,255,.75)'; tc.beginPath(); tc.ellipse(d.x - d.r * .35, d.y - d.r * .25, d.r * .3, d.r * .18, -.5, 0, 7); tc.fill(); tc.restore(); }
      }
    };
  }
  const MK = { a: makeA, b: makeB, c: makeC, d: makeD };
  let R = MK[V](); window.__gyld = R;
  addEventListener('resize', () => { size(); R.resize(); });
  if (document.fonts && document.fonts.load) document.fonts.load(FONT.replace('{S}', 200), '결').then(() => setTimeout(() => R.resize(), 30), () => {});
  (document.fonts && document.fonts.load ? Promise.race([document.fonts.load(FONT.replace('{S}', 200), '결'), new Promise(r => setTimeout(r, 700))]) : Promise.resolve()).then(() => R.resize(), () => {});

  function frame(t) {
    if (gone) return;
    if (!finished) fake += (0.92 - fake) * (khp ? .003 : demo ? .012 : .006);
    shownP += (target() - shownP) * (finished ? .14 : .07); if (finished && shownP > .995) shownP = 1;
    setNum(shownP * 100);
    if (!reduce) R.draw(t, shownP);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  let outT = 0;
  function out(now) {
    clearTimeout(outT); if (gone) return;
    host.classList.add('gyl-out'); void host.offsetWidth; requestAnimationFrame(() => host.classList.add('gyl-gone'));
    setTimeout(() => { if (demo) { reset(); return; } gone = true; host.style.display = 'none'; }, now ? 1150 : 1250);
  }
  function finish() {
    if (finished) return; finished = true; finT = performance.now();
    if (reduce) { out(true); return; }
    host.classList.add('gyl-fin');
    outT = setTimeout(() => out(false), V === 'a' ? 1100 : V === 'b' || V === 'd' ? 1000 : 700);
  }
  function reset() { // 비교 페이지: 다시 처음부터
    if (R.el) R.el.remove();
    finished = false; fake = 0; real = 0; shownP = 0; host.classList.remove('gyl-out', 'gyl-gone', 'gyl-fin', 'done', 'off');
    if (V !== 'd') R = MK[V](); R.resize();
  }
  new MutationObserver(() => { if (host.classList.contains('done') || host.classList.contains('off')) finish(); }).observe(host, { attributes: true, attributeFilter: ['class'] });
  if (demo) setInterval(() => { if (!finished && shownP > .9) finish(); }, 300);
  window.__gyl = { V, finish };
})();
