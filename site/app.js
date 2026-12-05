// 결락 사이트 v10 · 낮 하늘 — v9 정원 루트 엔진을 실제 본선 플레이트에 연결
// 스크롤 = 카메라가 다음 장면으로 들어감. 허브 게이트·핫스팟 클릭 = 그 사물 모양으로 다른 갈래에 들어감.
(() => {
  const {TRACKS, GATES, NAV, MEMBERS, ORDER, ALBUM, EXTRA, MO} = window.GY;
  const MX = {taejun:50, jinwoo:42, yuseong:50, ryuhyeon:60}; // 멤버 루프 영상에서 얼굴이 있는 가로 위치(%)
  const $ = s => document.querySelector(s);
  const stage = $('#stage'), before = $('#Bflash');
  const hasMo = new Set(MO);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const portrait = () => innerWidth / innerHeight < 1;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const ease = t => t < .5 ? 4*t*t*t : 1 - Math.pow(-2*t + 2, 3) / 2;
  const seg = (t, a, b) => clamp((t - a) / (b - a));
  const bell = t => Math.sin(Math.PI * clamp(t));
  const lerp = (a, b, t) => a + (b - a) * t;
  const B = {flash:$('#Bflash'), ring:$('#Bring'), frame:$('#Bframe'), hand:$('#Bhand'), scan:$('#Bscan'), water:$('#Bwater'), curtain:$('#Bcurtain'), sky:$('#Bsky')};

  // ---------- 장면 DOM ----------
  const pic = id => hasMo.has(id)
    ? `<picture><source media="(orientation:portrait)" srcset="assets/mo/${id}.webp"><img class="plate" data-src="assets/pc/${id}.webp" alt=""></picture>`
    : `<img class="plate" data-src="assets/pc/${id}.webp" alt="">`;
  const EL = {};
  Object.entries(TRACKS).forEach(([tk, T]) => T.cuts.forEach((c, i) => {
    const s = document.createElement('section'); s.className = 'cut'; s.id = `${tk}-${i}`;
    let extra = '';
    const altPic = id => hasMo.has(id) ? `<picture><source media="(orientation:portrait)" srcset="assets/mo/${id}.webp"><img class="plate alt" data-src="assets/pc/${id}.webp" alt=""></picture>` : `<img class="plate alt" data-src="assets/pc/${id}.webp" alt="">`;
    if (c.seasons) extra = c.seasons.slice(1).map(altPic).join('');
    if (c.bloom) extra = c.bloom.slice(1).map(altPic).join('');
    s.innerHTML = `<div class="cam">${pic(c.id)}${extra}<div class="veil"></div></div><div class="spots"></div>${c.bubbles ? '<div class="bubbles"></div>' : ''}`;
    stage.insertBefore(s, before);
    EL[`${tk}-${i}`] = s;
    const sp = s.querySelector('.spots');
    (c.hs || []).forEach(h => {
      const b = document.createElement('button'); b.className = 'spot' + (h.x > 70 ? ' left' : '') + (h.cls ? ' ' + h.cls : '');
      b.innerHTML = `<span>${h.label}<small>${h.sub || ''}</small></span>`;
      b.setAttribute('aria-label', `${h.label} ${h.sub || ''}`);
      b.onclick = e => { e.stopPropagation(); act(h, tk, i, b); };
      b._h = h; sp.appendChild(b);
    });
    if (c.hub) Object.entries(GATES).forEach(([k, g]) => {
      const b = document.createElement('button'); b.className = 'spot gate' + (g.x > 70 ? ' left' : '');
      b.innerHTML = `<span>${g.label}<small>${g.ko}</small></span>`; b.setAttribute('aria-label', `${g.label} ${g.sub}`);
      b._h = {x:g.x, y:g.y, mx:g.mx, my:g.my, pcOnPortrait:true}; b.dataset.gate = k; b.onclick = e => { e.stopPropagation(); enter(k, gatePoint(b)); };
      sp.appendChild(b);
    });
  }));
  const L = (tk, i) => EL[`${tk}-${i}`];
  const loaded = new Set();
  function load(tk) { if (loaded.has(tk)) return []; loaded.add(tk);
    return TRACKS[tk].cuts.map((c, i) => [...L(tk, i).querySelectorAll('img[data-src]')].map(img => new Promise(r => {
      img.onload = img.onerror = r; img.src = img.dataset.src; }))).flat(); }

  // 핫스팟 위치: object-fit:cover 로 그려진 실제 플레이트 영역에 맞춘다
  function placeSpots(el, c) {
    const sp = el.querySelector('.spots'); if (!sp) return;
    const vw = innerWidth, vh = innerHeight, mo = portrait() && hasMo.has(c.id);
    const W = mo ? 9 : 16, H = mo ? 16 : 9, s = Math.max(vw / W, vh / H), pw = W * s, ph = H * s;
    Object.assign(sp.style, {left: (vw - pw) / 2 + 'px', top: (vh - ph) / 2 + 'px', width: pw + 'px', height: ph + 'px'});
    if (window.GYMotion) GYMotion.layout(el, pw, ph, (vw - pw) / 2, (vh - ph) / 2);
    sp.querySelectorAll('.spot').forEach(b => { const h = b._h;
      const x = mo && h.mx != null ? h.mx : portrait() && h.mx != null && h.pcOnPortrait ? h.mx : h.x;
      const y = mo && h.my != null ? h.my : portrait() && h.my != null && h.pcOnPortrait ? h.my : h.y;
      b.style.left = x + '%'; b.style.top = y + '%';
      // 세로 화면에서 16:9 플레이트 밖으로 나가는 핫스팟은 보이는 범위 안쪽으로 당긴다
      const v0 = (pw - vw) / 2 / pw * 100, v1 = 100 - v0, cx = Math.min(v1 - 7, Math.max(v0 + 7, x));
      if (cx !== x) b.style.left = cx + '%';
      const sx = (vw - pw) / 2 + pw * cx / 100; b.classList.toggle('left', sx > vw * .62);
      b._off = sx < 20 || sx > vw - 20; });
  }
  const showSpots = (el, on) => el && el.querySelectorAll('.spot').forEach(b => b.classList.toggle('vis', on && !b._off));

  // ---------- 전환 ----------
  const cam = (el, tf, o) => { const c = el.querySelector('.cam'); c.style.transform = tf; if (o) c.style.transformOrigin = o; };
  const mask = (el, v) => (el.style.webkitMaskImage = el.style.maskImage = v);
  const wave = (y, t) => { const p = []; for (let i = 0; i <= 24; i++) p.push(`${i/24*100}% ${y + Math.sin(i*.9 + t*9) * 1.4}%`); return p; };
  // 플레이트 % → 화면 %
  function scr(c, x, y) {
    const vw = innerWidth, vh = innerHeight, mo = portrait() && hasMo.has(c.id);
    if (mo) return [x, y];
    const s = Math.max(vw / 16, vh / 9), pw = 16 * s, ph = 9 * s;
    return [((vw - pw) / 2 + pw * x / 100) / vw * 100, ((vh - ph) / 2 + ph * y / 100) / vh * 100];
  }
  const TR = {
    fade(t, A, Bc) { Bc.style.opacity = ease(t); cam(A, `scale(${1 + .06*t})`, '50% 50%'); cam(Bc, `scale(${1.06 - .06*t})`, '50% 50%'); },
    zoom(t, A, Bc, c) { const [x, y] = scr(c, c.tr.x, c.tr.y);
      cam(A, `scale(${Math.pow(5, ease(t))})`, `${x}% ${y}%`); A.style.opacity = 1 - seg(t, .7, .98);
      const r = 160 * ease(seg(t, .2, 1)); mask(Bc, `radial-gradient(circle at ${x}% ${y}%, #000 ${Math.max(0, r - 14)}%, transparent ${r}%)`); cam(Bc, `scale(${1.25 - .25*t})`, `${x}% ${y}%`);
      B.flash.style.opacity = .5 * bell(seg(t, .2, .8)); },
    arch(t, A, Bc, c) { const [x, y] = scr(c, c.tr.x, c.tr.y), hw = c.tr.w / 2, hh = c.tr.h / 2, k = ease(seg(t, .1, 1));
      cam(A, `scale(${Math.pow(6, ease(t))})`, `${x}% ${y}%`); A.style.opacity = 1 - seg(t, .75, .98);
      const w = lerp(hw, 90, k), h = lerp(hh, 110, k);
      Bc.style.clipPath = `inset(${y - h}% ${100 - x - w}% ${lerp(100 - y - hh, -10, k)}% ${x - w}% round 50% 50% 0 0 / 30% 30% 0 0)`;
      cam(Bc, `scale(${1.3 - .3*t})`, `${x}% ${y}%`); B.flash.style.opacity = .35 * bell(seg(t, .3, .95)); },
    mirror(t, A, Bc, c) { const [x, y] = scr(c, c.tr.x, c.tr.y), k = ease(seg(t, .1, 1)), hw = lerp(c.tr.w / 2, 80, k), hh = lerp(c.tr.h / 2, 90, k);
      cam(A, `scale(${Math.pow(6, ease(t))})`, `${x}% ${y}%`);
      Bc.style.clipPath = `inset(${y - hh}% ${100 - x - hw}% ${100 - y - hh}% ${x - hw}% round 46% 46% 1% 1% / 18% 18% 1% 1%)`; cam(Bc, `scale(${1.3 - .3*t})`, `${x}% ${y}%`);
      Object.assign(B.frame.style, {opacity: 1 - seg(t, .6, .9), left: x - hw + '%', right: 100 - x - hw + '%', top: y - hh + '%', bottom: 100 - y - hh + '%', borderRadius: '46% 46% 1% 1% / 18% 18% 1% 1%'}); },
    wipe(t, A, Bc, c) { const k = ease(t), d = c.tr.dir || 1, e = 100 - k * 140;
      cam(A, `translateX(${-d*18*k}%)`, '50% 50%'); cam(Bc, `translateX(${d*18*(1 - k)}%)`, '50% 50%');
      mask(Bc, `linear-gradient(${d > 0 ? 90 : 270}deg, transparent ${e}%, #000 ${e + 40}%)`); },
    whip(t, A, Bc) { const k = ease(t);
      cam(A, `translateX(${-k*100}%)`, '50% 50%'); cam(Bc, `translateX(${(1 - k)*100}%)`, '50% 50%');
      A.style.filter = Bc.style.filter = `blur(${16*bell(t)}px)`; },
    craneUp(t, A, Bc) { const k = ease(t);
      cam(A, `translateY(${k*60}%)`, '50% 50%'); cam(Bc, `translateY(${(k - 1)*60}%)`, '50% 50%');
      mask(Bc, `linear-gradient(to bottom, #000 ${k*100}%, transparent ${k*100 + 25}%)`); },
    clock(t, A, Bc, c) { const [x, y] = scr(c, c.tr.x || 50, c.tr.y || 50), a = 360 * ease(t);
      mask(Bc, `conic-gradient(from 0deg at ${x}% ${y}%, #000 ${Math.max(0, a - 10)}deg, transparent ${a + 4}deg)`);
      cam(A, `scale(${1 + .08*t})`, '50% 50%'); cam(Bc, `scale(${1.08 - .08*t})`, '50% 50%');
      Object.assign(B.hand.style, {opacity: t > .01 && t < .97 ? 1 : 0}); B.hand.firstChild.style.cssText = `left:${x}%;top:${y}%;transform:rotate(${a + 180}deg)`; },
    dive(t, A, Bc) { const y = 105 - 112 * ease(seg(t, .05, .95));
      cam(A, `translateY(${-t*14}%) scale(${1 + .1*t})`, '50% 50%');
      Bc.style.clipPath = `polygon(${wave(y, t).join(',')}, 100% 105%, 0% 105%)`; cam(Bc, `translateY(${(1 - t)*10}%)`, '50% 60%');
      B.water.style.opacity = t > .02 && t < .98 ? 1 : 0; B.water.style.top = `calc(${y}% - .7vh)`; },
    crt(t, A, Bc, c) { const [x, y] = scr(c, c.tr.x, c.tr.y);
      cam(A, `scale(${Math.pow(4, ease(t))})`, `${x}% ${y}%`); A.style.filter = `brightness(${1 - .5*t})`;
      const k1 = ease(seg(t, .25, .55)), k2 = ease(seg(t, .55, .95));
      Bc.style.clipPath = t < .25 ? 'inset(50% 50%)' : k2 > 0 ? `inset(${49.6 * (1 - k2)}% 0)` : `inset(49.6% ${50 * (1 - k1)}%)`;
      Bc.style.filter = `brightness(${1 + 1.2 * (1 - k2)})`; B.scan.style.opacity = .8 * bell(seg(t, .3, 1)); },
    flash(t, A, Bc) { // 물보라처럼 하얗게 번쩍하며 넘어감(영상 끝과 다음 그림이 달라도 티 안 나게)
      Bc.style.opacity = ease(seg(t, .3, .62)); cam(A, `scale(${1 + .08*t})`, '50% 50%'); cam(Bc, `scale(${1.06 - .06*t})`, '50% 50%'); B.flash.style.opacity = bell(seg(t, .1, .9)); },
    ink(t, A, Bc, c) { // v26: 먹물 번짐 셰이더 전환 (살아 있는 정원이 꺼져 있으면 예전처럼 fade)
      if (window.GYLive && GYLive.trans(Bc, t)) { Bc.style.opacity = 0; cam(A, `scale(${1.021 - .021*t})`, '50% 55%'); }
      else TR.fade(t, A, Bc, c); },
    curtain(t, A, Bc) { const k = ease(t); // 커튼이 양쪽으로 열림
      Bc.style.clipPath = `inset(0 ${50 - 50*k}% 0 ${50 - 50*k}%)`; cam(A, `scale(${1 + .04*t})`, '50% 50%'); cam(Bc, `scale(${1.05 - .05*t})`, '50% 50%'); },
  };
  // 게이트(클릭) 전환: 그 사물 위치·모양이 마스크
  const GTR = {
    pool(t, A, Bc, [x, y]) { cam(A, `scale(${Math.pow(7, ease(t))})`, `${x}% ${y}%`); A.style.filter = `brightness(${1 + .3*t})`;
      Bc.style.clipPath = `circle(${150 * ease(seg(t, .3, 1))}% at ${x}% ${y}%)`; cam(Bc, `scale(${1.3 - .3*t})`, `${x}% ${y}%`);
      Object.assign(B.ring.style, {opacity: bell(seg(t, .2, .9)), left: x + '%', top: y + '%', transform: `translate(-50%,-50%) scale(${1 + 14*seg(t, .2, .9)})`});
      B.flash.style.opacity = .7 * bell(seg(t, .25, .75)); },
    dome(t, A, Bc, [x, y]) { cam(A, `scale(${Math.pow(5, ease(t))})`, `${x}% ${y}%`); const k = ease(seg(t, .15, 1));
      Bc.style.clipPath = `inset(${lerp(y - 8, -30, k)}% ${lerp(100 - x - 5, -12, k)}% ${lerp(100 - y - 6, -12, k)}% ${lerp(x - 5, -12, k)}% round 50% 50% 0 0 / 45% 45% 0 0)`;
      cam(Bc, `scale(${1.3 - .3*t})`, `${x}% ${y}%`); B.flash.style.opacity = .4 * bell(seg(t, .3, .9)); },
    crt(t, A, Bc, [x, y]) { cam(A, `scale(${Math.pow(4, ease(t))})`, `${x}% ${y}%`); A.style.filter = `brightness(${1 - .5*t})`;
      const k1 = ease(seg(t, .25, .55)), k2 = ease(seg(t, .55, .95));
      Bc.style.clipPath = t < .25 ? 'inset(50% 50%)' : k2 > 0 ? `inset(${49.6 * (1 - k2)}% 0)` : `inset(49.6% ${50 * (1 - k1)}%)`;
      Bc.style.filter = `brightness(${1 + 1.2 * (1 - k2)})`; B.scan.style.opacity = .8 * bell(seg(t, .3, 1)); },
    mirror(t, A, Bc, [x, y]) { const k = ease(seg(t, .1, 1)), hw = lerp(3, 80, k), hh = lerp(7, 90, k);
      cam(A, `scale(${Math.pow(7, ease(t))})`, `${x}% ${y}%`);
      Bc.style.clipPath = `inset(${y - hh}% ${100 - x - hw}% ${100 - y - hh}% ${x - hw}% round 46% 46% 1% 1% / 18% 18% 1% 1%)`; cam(Bc, `scale(${1.3 - .3*t})`, `${x}% ${y}%`);
      Object.assign(B.frame.style, {opacity: 1 - seg(t, .6, .9), left: x - hw + '%', right: 100 - x - hw + '%', top: y - hh + '%', bottom: 100 - y - hh + '%', borderRadius: '46% 46% 1% 1% / 18% 18% 1% 1%'}); },
    spin(t, A, Bc, [x, y]) { const a = 360 * ease(t);
      cam(A, `scale(${1 + 1.2*ease(t)}) rotate(${-8*t}deg)`, `${x}% ${y}%`);
      mask(Bc, `conic-gradient(from 90deg at ${x}% ${y}%, #000 ${a}deg, transparent ${a + 1}deg)`); cam(Bc, `scale(${1.2 - .2*t}) rotate(${8*(1 - t)}deg)`, `${x}% ${y}%`); },
    door(t, A, Bc, [x, y]) { GTR.dome(t, A, Bc, [x, y]); },
    sky(t, A, Bc) { B.sky.style.opacity = bell(t); Bc.style.opacity = seg(t, .5, 1); },
  };

  function reset(el) {
    Object.assign(el.style, {visibility:'hidden', opacity:1, clipPath:'none', zIndex:'', filter:'none'});
    mask(el, 'none'); const c = el.querySelector('.cam'); c.style.transform = ''; c.style.filter = '';
  }
  let shown = [];
  function clearAll() {
    shown.forEach(reset); shown = [];
    Object.values(B).forEach(b => { b.style.opacity = 0; b.style.transform = ''; });
  }
  const show = (el, z) => { el.style.visibility = 'visible'; el.style.zIndex = z; shown.push(el); };

  const FOLLOW = new Set(['water', 'goods', 'laundry', 'ship']); // 12/05 game 뺌(물 위에 붙인 곰이 어색) // 따라다니는 곰: 수면 세계부터
  // ---------- 상태 ----------
  let track = 'main', cur = 0, target = 0, anim = null, last = '', stack = [];
  const N = () => TRACKS[track].cuts.length;
  const maxS = () => Math.max(1, document.documentElement.scrollHeight - innerHeight);
  const scroller = $('#scroller');
  function sizeScroller() { scroller.style.height = (N() > 1 ? (N() - 1) * 110 + 100 : 100) + 'vh'; }
  const pToY = P => P / Math.max(1, N() - 1) * maxS();
  function jump(i, smooth = true) { scrollTo({top: pToY(i), behavior: smooth && !reduce ? 'smooth' : 'auto'}); }

  // 레일
  const rail = $('#rail');
  function buildRail() { rail.innerHTML = '';
    TRACKS[track].cuts.forEach((c, i) => { const b = document.createElement('button'); b.title = `${c.code} · ${c.title}`; b.setAttribute('aria-label', c.title); b.onclick = () => jump(i); rail.appendChild(b); }); }
  const where = $('#where');
  function setWhere(c) {
    where.querySelector('b').textContent = TRACKS[track].name;
    where.querySelector('span').textContent = c.title; const em = where.querySelector('em');
    em.textContent = c.code; em.dataset.file = c.id + '.webp';
  }
  // v26 큰 타이포: 컷이 바뀌면 제목이 글자 단위로 떠오르고, 다음 컷으로 넘어가는 동안 위로 빠져나감
  const EN = {main:'GARDEN', water:'WATER', laundry:'LAUNDRY', ship:'SPACESHIP', music:'MUSIC', members:'MEMBERS', game:'GAME', goods:'GOODS', yellow:'YELLOW ROOM', forest:'LOST FOREST', ending:'YEONRIJI'};
  const kt = document.createElement('div'); kt.className = 'kt'; kt.setAttribute('aria-hidden', 'true');
  kt.innerHTML = '<svg class="kt-fx" aria-hidden="true"><filter id="ktw" x="-5%" y="-20%" width="110%" height="140%"><feTurbulence type="fractalNoise" baseFrequency=".012 .09" numOctaves="2" seed="3"/><feDisplacementMap in="SourceGraphic" scale="0" xChannelSelector="R" yChannelSelector="G"/></filter></svg>'
    + '<div class="kt-in"><span class="kt-eb"></span><h2 class="kt-t"></h2><div class="kt-r" aria-hidden="true"></div></div><div class="kt-bg"></div>';
  // v26: 제목이 물에 비친 듯 일렁임 (v09 장면 전환 이식). 컷이 넘어가는 동안 세게, 수면 갈래에서는 물그림자까지
  const ktTurb = kt.querySelector('feTurbulence'), ktDisp = kt.querySelector('feDisplacementMap'), ktR = kt.querySelector('.kt-r');
  let ktRip = 0;
  function ripple(k, water) { const want = Math.min(1, Math.abs(k) * 2.2), on = want > .01 || water;
    kt.classList.toggle('rip', on); kt.classList.toggle('wet', !!water); if (!on || reduce) { ktRip = 0; return; }
    ktRip += (want - ktRip) * .35; const t = performance.now() / 1000;
    ktDisp.setAttribute('scale', (ktRip * 46 + (water ? 7 + Math.sin(performance.now() / 700) * 2.5 : 0)).toFixed(1)); // 물 정원은 항상 출렁임(12/05 타이포 ③)
    ktTurb.setAttribute('baseFrequency', `${(.012 + Math.sin(t * .7) * .003).toFixed(4)} ${(.09 + Math.cos(t * .9) * .02).toFixed(4)}`); }
  stage.appendChild(kt);
  // v26 엔딩 (슈 '나무 소스' 보드 맨 아래 레퍼, 12/05): 자개 박힌 옻칠 팔각 천장 구멍 아래서 꽃 너머 새파란 하늘을 올려다보면
  // 네 멤버가 구멍 가장자리에서 하나씩 내려다보며 인사하고, 작은 비행기가 지나가며 구름으로 '결락'을 쓴다.
  // 지금 얼굴은 뮤비 옥상 루프(올려다본 앵글)를 임시로 씀. 내려다보는 전용 컷이 오면 clips/peek_<멤버>.mp4로 교체.
  const OM = [['jinwoo', 160], ['taejun', 218], ['yuseong', 90], ['ryuhyeon', 278]]; const OD = [5200, 7600, 8500, 9400]; // [멤버, 구멍 가장자리 각도(0=아래, 180=위)]
  const slg = document.createElement('div'); slg.className = 'slogan'; slg.setAttribute('aria-hidden', 'true');
  slg.innerHTML = `<div class="rh"><div class="rh-earth"></div><div class="rh-sky">${[[-6,52,44,1],[48,64,40,1.2],[18,8,30,.9],[62,20,26,1.1]].map(([x,y,w,s],i)=>`<i class="cu" style="left:${x}%;top:${y}%;--w:${w}%;--s:${s};--i:${i}"><b></b><b></b><b></b></i>`).join('')}${[['rb',196,1200],['rb r2',24,2100],['sq',120,2900],['bd',300,1700]].map(([k,a,d])=>`<div class="an ${k}" style="--a:${a}deg;--d:${d}ms"><svg viewBox="0 0 60 60"><use href="#an-${k.split(' ')[0]}"/></svg></div>`).join('')}
      <svg width="0" height="0" style="position:absolute"><defs>
        <g id="an-rb"><ellipse cx="22" cy="14" rx="5" ry="15" fill="#f4ede6"/><ellipse cx="38" cy="14" rx="5" ry="15" fill="#f4ede6"/><ellipse cx="22" cy="15" rx="2.2" ry="10" fill="#f6c7cf"/><ellipse cx="38" cy="15" rx="2.2" ry="10" fill="#f6c7cf"/><ellipse cx="30" cy="38" rx="17" ry="15" fill="#fbf6f1"/><circle cx="24" cy="36" r="2.2" fill="#2a2230"/><circle cx="36" cy="36" r="2.2" fill="#2a2230"/><ellipse cx="30" cy="42" rx="2" ry="1.4" fill="#e89aa8"/></g>
        <g id="an-sq"><path d="M44 50c14-6 14-30 0-34-6 10 2 18-2 30z" fill="#c98a5a"/><circle cx="20" cy="18" r="5" fill="#b57648"/><circle cx="40" cy="18" r="5" fill="#b57648"/><ellipse cx="30" cy="36" rx="16" ry="15" fill="#d29a6a"/><ellipse cx="30" cy="42" rx="8" ry="6" fill="#f1dcc4"/><circle cx="24" cy="34" r="2.2" fill="#2a2230"/><circle cx="36" cy="34" r="2.2" fill="#2a2230"/></g>
        <g id="an-bd"><ellipse cx="30" cy="34" rx="15" ry="13" fill="#8fc4ef"/><ellipse cx="30" cy="40" rx="9" ry="7" fill="#fff6e8"/><path d="M27 37l3 4 3-4z" fill="#f0b14a"/><circle cx="25" cy="31" r="2" fill="#2a2230"/><circle cx="35" cy="31" r="2" fill="#2a2230"/><path d="M15 30q-8 2-6 10q6-2 8-6z M45 30q8 2 6 10q-6-2-8-6z" fill="#6aa9de"/></g>
      </defs></svg>${[[8,30,26],[30,6,20],[70,8,22],[92,32,24],[94,70,20],[70,94,24],[28,93,20],[6,68,22]].map(([x,y,r],i)=>`<i class="bl" style="left:${x}%;top:${y}%;--r:${r}%;--h:${i%3}"></i>`).join("")}
      <svg class="sw" viewBox="0 0 400 160"><defs><filter id="swc" x="-20%" y="-40%" width="140%" height="180%"><feTurbulence type="fractalNoise" baseFrequency=".035" numOctaves="3" seed="7"/><feDisplacementMap in="SourceGraphic" scale="14"/><feGaussianBlur stdDeviation="2.2"/></filter></defs>
        <text x="200" y="118" text-anchor="middle" filter="url(#swc)">결락</text></svg>
      <svg class="pl" viewBox="0 0 64 32"><path d="M2 17l18-2 14-12h6l-8 12 18-1 6-6h4l-3 9 3 9h-4l-6-6-18-1 8 12h-6L20 19 2 17z"/></svg>
      <canvas class="swc" aria-hidden="true"></canvas>
      ${OM.map(([m, a], i) => `<div class="pk" style="--a:${a}deg;--d:${OD[i]}ms"><div class="pk-in${i ? '' : ' jw'}"><video muted loop playsinline preload="none" data-src="clips/member_${m}.mp4" poster="clips/member_${m}.webp" style="object-position:${MX[m]}% 18%"></video></div></div>`).join('')}
    </div><svg class="rh-rim" viewBox="0 0 100 100" preserveAspectRatio="none"><defs><linearGradient id="jg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffd6ec"/><stop offset=".3" stop-color="#bff7ec"/><stop offset=".55" stop-color="#d9ccff"/><stop offset=".8" stop-color="#ffe9c9"/><stop offset="1" stop-color="#c6e6ff"/></linearGradient></defs><path d="M29 0H71L100 29V71L71 100H29L0 71V29Z"/><path class="in" d="M30.5 3.5H69.5L96.5 30.5V69.5L69.5 96.5H30.5L3.5 69.5V30.5Z"/></svg></div>
    <div class="pk-name">${OM.map(([m], i) => { const M = MEMBERS[m]; return `<span style="--d:${OD[i] + 400}ms"><b>${M.en.split(' ').pop()}</b>${M.ko}</span>`; }).join('')}</div>
    <p class="oh-hi"><span>안녕하세요, 결락입니다</span><em>Hello, we are GYEOLLAK</em></p>
    <div class="oh-cr"><i>GYEOLLAK · 결락</i><span>진우 · 태준 · 유성 · 류현</span><span>MV 〈Rewind〉 · 1ST ALBUM 장마의 잔향</span><span>created by 슈</span></div>
    <p class="sg-l">${['We fall,', 'we float,', 'we play.'].map((w, i) => `<span style="--d:${14200 + i * 300}ms">${w}</span>`).join(' ')}</p>`;
  stage.appendChild(slg);
  // 엔딩 소리: 바람 + 새소리를 브라우저에서 합성(파일 없음, 아주 작게). 멤버 목소리는 TTS 스레드 결과가 오면 clips/voice_<멤버>.mp3로 붙임.
  let amb = null;
  function ambience(on) {
    try {
      if (!on) { if (amb) { const a = amb; amb = null; a.g.gain.setTargetAtTime(0, a.c.currentTime, .4); clearInterval(a.t); setTimeout(() => a.c.close(), 1600); } return; }
      if (amb || reduce) return; const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
      const c = new C(), g = c.createGain(); g.gain.value = 0; g.connect(c.destination); g.gain.setTargetAtTime(.5, c.currentTime + .3, 1.2);
      const buf = c.createBuffer(1, c.sampleRate * 4, c.sampleRate), d = buf.getChannelData(0); let b = 0; for (let i = 0; i < d.length; i++) { b = (b + .02 * (Math.random() * 2 - 1)) / 1.02; d[i] = b * 3.5; }
      const n = c.createBufferSource(); n.buffer = buf; n.loop = true; const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 420; const wg = c.createGain(); wg.gain.value = .22;
      const lfo = c.createOscillator(), lg = c.createGain(); lfo.frequency.value = .13; lg.gain.value = .12; lfo.connect(lg).connect(wg.gain); lfo.start(); n.connect(f).connect(wg).connect(g); n.start();
      const chirp = () => { const t0 = c.currentTime + Math.random() * .3, k = 2 + (Math.random() * 4 | 0), base = 2600 + Math.random() * 1800;
        for (let j = 0; j < k; j++) { const o = c.createOscillator(), e = c.createGain(), t = t0 + j * (.09 + Math.random() * .05); o.type = 'sine';
          o.frequency.setValueAtTime(base, t); o.frequency.exponentialRampToValueAtTime(base * (1.25 + Math.random() * .3), t + .06);
          e.gain.setValueAtTime(0, t); e.gain.linearRampToValueAtTime(.05, t + .01); e.gain.exponentialRampToValueAtTime(.0005, t + .08); o.connect(e).connect(g); o.start(t); o.stop(t + .1); } };
      amb = { c, g, t: setInterval(() => { if (Math.random() < .55) chirp(); }, 900) }; c.resume && c.resume();
    } catch (e) { amb = null; }
  }
  let swStop = null, swT = 0;
  function outro(on) {
    if (on === slg.classList.contains('on')) return; slg.classList.toggle('on', on); ambience(on);
    // 타이포 ①: 비행기가 획 순서대로 날며 구름으로 '결락'을 쓴다(stroke.js). 없으면 예전 SVG 글자.
    if (window.GYStroke) { slg.classList.add('has-swc'); clearTimeout(swT); if (swStop) { swStop(); swStop = null; }
      if (on) swT = setTimeout(() => { swStop = GYStroke.skywrite(slg.querySelector('.swc'), '결락', { dur: reduce ? 1200 : 4600 }); }, 11600); }
    const vids = [...slg.querySelectorAll('video')];
    if (!on) { vids.forEach(v => v.pause()); return; }
    vids.forEach((v, i) => { if (!v.src) v.src = v.dataset.src; setTimeout(() => { if (slg.classList.contains('on')) { v.currentTime = 0; v.play().catch(() => {}); } }, OD[i]); });
  }
  const ktT = kt.querySelector('.kt-t'), ktE = kt.querySelector('.kt-eb'), ktB = kt.querySelector('.kt-bg');
  let ktKey = '';
  function setType(c, i) { const key = track + i; if (key === ktKey) return; ktKey = key;
    ktE.textContent = `${c.code} — ${EN[track] || ''} · ${String(i + 1).padStart(2, '0')} / ${String(N()).padStart(2, '0')}`;
    ktT.innerHTML = [...c.title].map((ch, j) => ch === ' ' ? '<i class="sp"> </i>' : `<i style="--d:${j * 45}ms;--rx:${(Math.random() * 2 - 1) * 60}vw;--ry:${(Math.random() * 2 - 1) * 40}vh;--rz:${(Math.random() * 2 - 1) * 160}deg">${ch}</i>`).join(''); // --r*: 되감기 때 흩어질 방향(typo.js ⑤)
    ktB.textContent = EN[track] || ''; ktR.textContent = c.title; kt.classList.remove('in'); void kt.offsetWidth; kt.classList.add('in');
    if (window.GYTypo) GYTypo.set(track, c, i, kt); }
  function setNav() { document.querySelectorAll('#nav button').forEach(b => b.classList.toggle('on', b.dataset.k === track)); }

  // ---------- 렌더 ----------
  // 한 컷에 머무는 구간(0–.42)에는 핫스팟이 보이고, 그 뒤(.42–1)에 다음 컷으로 넘어간다
  function render(P) {
    if (Math.abs(P - Math.round(P)) < .004) P = Math.round(P); // 모바일 스크롤 반올림 오차
    clearAll(); if (window.GYLive) GYLive.trans(null);
    const cuts = TRACKS[track].cuts, n = cuts.length;
    const k = Math.min(n - 1, Math.floor(P + 1e-6)), local = P - k, t = seg(local, .42, .98);
    const c = cuts[k], a = L(track, k), b = k + 1 < n ? L(track, k + 1) : null;
    show(a, 1); placeSpots(a, c);
    if (b && t > 0) { show(b, 3); placeSpots(b, cuts[k + 1]); if (reduce) b.style.opacity = t; else TR[!c.tr || c.tr.t === 'fade' ? 'ink' : c.tr.t](ease(t) > 1 ? 1 : t, a, b, c); }
    else if (!reduce) cam(a, `scale(${1 + local * .05})`, '50% 55%');
    const settled = !b || t === 0;
    if (window.GYLive && !anim) { GYLive.attach(a, {water: track === 'water'}); if (b) GYLive.preload([b.querySelector('img.plate')]); }
    showSpots(a, settled && !anim);
    if (window.GYChibi) GYChibi.show('w7', track === 'water' && c.id === 'w8' && settled && !anim);
    if (window.GYMotion) { GYMotion.frame(performance.now(), a, b && t > 0 ? b : null, t); GYMotion.follow.set(FOLLOW.has(track) && !document.body.classList.contains('gaming')); }
    const ci = b && t > .5 ? k + 1 : k, cc = cuts[ci];
    bubbles(cc.bubbles && settled && ci === k ? a : null);
    setType(cc, ci); kt.style.setProperty('--k', b && t > 0 ? (ci === k ? ease(t) : -(1 - ease(t))) : 0); kt.style.setProperty('--l', local); ripple(b && t > 0 ? (ci === k ? ease(t) : -(1 - ease(t))) : 0, track === 'water');
    kt.classList.toggle('hide', !!anim || document.body.classList.contains('gaming'));
    if (track + ci !== last) { last = track + ci; setWhere(cc); [...rail.children].forEach((el, j) => el.classList.toggle('on', j === ci)); }
    const end = !b && cc.end; document.body.classList.toggle('atend', !!end && P > n - 1.02);
    const ohOn = !!cc.outro && !b && !anim && P > n - 1.02; outro(ohOn); if (ohOn) kt.classList.add('hide');
    if (end) { endBtn.textContent = cc.end.label + ' →'; endBtn.onclick = () => go(cc.end.go, cc.end.at); }
    hint.style.opacity = track === 'main' && P < .2 && !stack.length ? 1 : 0;
    // 광장 도착 시 갈래 이미지 미리 불러오기
    if (track === 'main' && P > n - 2.2) ['water','music','members','game','goods'].forEach(load);
    if (track === 'water' && P > 3.5) ['laundry','ship','goods','game'].forEach(load);
  }

  // ---------- 갈래 이동 ----------
  function gatePoint(btn) { const r = btn.getBoundingClientRect(); return [(r.left + r.width / 2) / innerWidth * 100, (r.top + r.height / 2) / innerHeight * 100]; }
  // 허브 게이트 / 핫스팟 → 다른 트랙 (시간으로 재생)
  function enter(tk, pt, trName, at = 0) {
    if (anim) return; Promise.all(load(tk));
    const from = {track, P: cur};
    const g = GATES[tk];
    anim = {kind:'in', tk, at, from, pt: pt || [50, 50], tr: trName || (g ? g.tr : 'door'), t0: performance.now(), dur: reduce ? 1 : 1500};
    document.body.classList.remove('atend');
  }
  function go(tk, at = 0) { // 끝 버튼 · 메뉴: 하늘로 덮고 넘어감
    if (anim) return; Promise.all(load(tk));
    anim = {kind:'jump', tk, at, from:{track, P:cur}, t0: performance.now(), dur: reduce ? 1 : 1100};
  }
  function back() {
    if (anim || !stack.length) return; const prev = stack[stack.length - 1];
    anim = {kind:'jump', tk: prev.track, at: prev.P, pop:true, from:{track, P:cur}, t0: performance.now(), dur: reduce ? 1 : 1000};
  }
  function setTrack(tk, P) {
    track = tk; buildRail(); sizeScroller(); last = ''; setNav();
    document.body.classList.toggle('inbranch', tk !== 'main');
    requestAnimationFrame(() => { const y = pToY(P); scrollTo(0, y); cur = target = P; });
    cur = target = P;
  }
  const card = $('#card');
  function flashCard(tk) { const T = TRACKS[tk], g = GATES[tk];
    card.querySelector('b').textContent = g ? g.label : 'GYEOLLAK';
    card.querySelector('span').textContent = g ? g.ko : T.name;
    card.querySelector('em').textContent = g ? g.sub : `${T.from} 너머`;
    document.body.classList.add('cardon'); setTimeout(() => document.body.classList.remove('cardon'), 1400); }
  function drawAnim(now) {
    const raw = clamp((now - anim.t0) / anim.dur), t = ease(raw);
    clearAll(); if (window.GYLive) GYLive.trans(null);
    const fromCuts = TRACKS[anim.from.track].cuts, fk = Math.min(fromCuts.length - 1, Math.round(anim.from.P));
    const A = L(anim.from.track, fk);
    if (anim.kind === 'in') {
      const Bc = L(anim.tk, anim.at || 0); show(A, 1); show(Bc, 3); if (window.GYLive) GYLive.attach(A, {water: anim.from.track === 'water'}); placeSpots(Bc, TRACKS[anim.tk].cuts[anim.at || 0]); GTR[anim.tr](t, A, Bc, anim.pt);
      if (window.GYMotion) GYMotion.frame(now, Bc, null, 0);
    } else {
      const ti = Math.round(anim.at || 0), Bc = L(anim.tk, ti); show(A, 1); show(Bc, 3); if (window.GYLive) GYLive.attach(A, {water: anim.from.track === 'water'}); placeSpots(Bc, TRACKS[anim.tk].cuts[ti]); GTR.sky(t, A, Bc);
      if (window.GYMotion) GYMotion.frame(now, Bc, null, 0);
    }
    if (raw >= 1) {
      const a = anim; anim = null;
      if (a.kind === 'in') { stack.push(a.from); setTrack(a.tk, a.at || 0); flashCard(a.tk); }
      else { if (a.pop) stack.pop(); else if (a.tk === 'main') stack = []; else stack.push(a.from);
        setTrack(a.tk, a.at || 0); if (!a.pop && a.tk !== 'main') flashCard(a.tk); }
    }
  }

  // ---------- 핫스팟 동작 ----------
  const toastEl = $('#toast'); let tt;
  function toast(m) { toastEl.textContent = m; toastEl.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => toastEl.classList.remove('on'), 2600); }
  function act(h, tk, i, btn) {
    if (h.lyric != null) return window.GYLyrics && GYLyrics.collect(h, btn); // v26 가사 조각
    if (h.go) return enter(h.go, gatePoint(btn), 'door', h.at || 0);
    if (h.bloomGo) { const el = L(tk, i), alts = [...el.querySelectorAll('img.alt')];
      if (alts.every(a => a.classList.contains('on'))) { alts.forEach(a => a.classList.remove('on')); return toast('능소화가 다시 봉오리로'); }
      alts[0] && alts[0].classList.add('on'); setTimeout(() => alts[1] && alts[1].classList.add('on'), 1300);
      if (window.GYMotion) GYMotion.burst(el); play(ALBUM[0]); return toast('능소화가 피어요 · Intro 미리듣기'); }
    if (h.panel) { const [p, m] = h.panel.split(':'); return openPanel(p, m); }
    if (h.play != null) return play(ALBUM[h.play]);
    if (h.listen) return listen(true);
    if (h.island) return window.GYIsland ? GYIsland.open(h.island) : toast('섬을 불러오지 못했어요.');
    if (h.game) return window.GYGame ? GYGame.open() : toast('게임을 불러오지 못했어요.');
    if (h.claw) return window.GYClaw ? GYClaw.open() : toast('뽑기 기계를 불러오지 못했어요.');
    if (h.toast) return toast(h.toast);
    if (h.next) return jump(i + 1);
    if (h.season) { const el = L(tk, i), alts = [...el.querySelectorAll('img.alt')]; const on = alts.findIndex(a => a.classList.contains('on'));
      alts.forEach(a => a.classList.remove('on')); if (on + 1 < alts.length) alts[on + 1].classList.add('on');
      return toast(['봄 낮','분홍 저녁','눈','오로라 밤'][(on + 2) % 4]); }
  }

  // ---------- 패널 ----------
  const panel = $('#panel'), sheet = panel.querySelector('.sheet .in');
  function openPanel(p, m) {
    if (p === 'member') memberPanel(m); else if (p === 'album') albumPanel(); else if (p === 'goods') goodsPanel();
    panel.classList.add('on'); panel.querySelector('.x').focus();
    const sh = panel.querySelector('.sheet'); sh.scrollTop = 0; const fitBg = () => { const v = sh.querySelector('.pbg'); if (v) v.style.height = sh.clientHeight + 'px'; }; fitBg(); requestAnimationFrame(fitBg); addEventListener('resize', fitBg, {once:true}); const chk = () => sh.classList.toggle('atbottom', sh.scrollTop + sh.clientHeight >= sh.scrollHeight - 8); sh.onscroll = chk; requestAnimationFrame(chk);
  }
  function closePanel() { panel.classList.remove('on'); const tz = sheet.querySelector('.tz'); if (tz) tz.pause(); if (window.GYGoods3D) GYGoods3D.unmount(); }
  panel.addEventListener('click', e => { if (e.target === panel) closePanel(); });
  panel.querySelector('.x').onclick = closePanel;
  addEventListener('keydown', e => { if (e.key === 'Escape') { closePanel(); listen(false); } if (e.key === 'n' && !e.target.closest('input')) document.body.classList.toggle('notes'); });
  const FL = {taejun:'lily', jinwoo:'hydrangea', yuseong:'camellia', ryuhyeon:'campsis'};
  // v25: 멤버 패널 = 뮤비 〈Rewind〉 옥상 합주 4초 루프(핑퐁). 얼굴 가로 위치(%) — 3:4 칸에 잘려도 얼굴이 가운데 오게
  function memberPanel(m) {
    const M = MEMBERS[m];
    sheet.parentElement.style.setProperty('--fc', M.fc);
    sheet.innerHTML = `<h3>MEMBERS · GYEOLLAK</h3>
      <div class="mtabs">${ORDER.map(k => `<button data-m="${k}" class="${k === m ? 'on' : ''}" style="--fc:${MEMBERS[k].fc}">${MEMBERS[k].flower} · ${MEMBERS[k].ko}</button>`).join('')}</div>
      <div class="mbody"><div class="mph"><img src="assets/flower_${m}.webp" alt=""><video class="mvid" muted playsinline autoplay loop preload="auto" style="object-position:${MX[m]}% 30%" poster="clips/member_${m}.webp" src="clips/member_${m}.mp4"></video><video class="mglass" muted playsinline autoplay loop preload="auto" src="clips/loop_glass_mo.mp4"></video><button class="wd" type="button">옷장 열기</button><b>${M.flower} · MV 〈Rewind〉</b></div>
      <div><div class="mname">${M.ko}</div><span class="men">${M.en}</span><p class="mline">${M.line}</p>
      <dl class="mmeta"><div><dt>POSITION</dt><dd>${M.role}</dd></div><div><dt>HEIGHT</dt><dd>${M.h} cm</dd></div><div><dt>FLOWER</dt><dd class="flower">${M.flower}</dd></div>${M.story && !/미정/.test(M.story) ? `<div><dt>STORY</dt><dd>${M.story}</dd></div>` : ''}</dl></div></div>
      <span class="mbig" aria-hidden="true">${M.en.split(' ').pop()}</span>
      <section class="fit" hidden><div class="fit-top"><h3>FITTING ROOM · ${M.ko}</h3><p class="fine">아카이브 룩 · 새 얼굴 사진으로 교체 예정</p></div>
        <div class="fit-body"><div class="fit-stage"><img alt=""><span class="floor"></span><span class="scan"></span></div>
        <div class="fit-side"><div class="cnt"></div><h4></h4><p class="fd"></p><ol class="items"></ol><div class="ward" role="tablist" aria-label="룩 고르기"></div></div></div></section>`;
    sheet.querySelectorAll('.mtabs button').forEach(b => b.onclick = () => memberPanel(b.dataset.m));
    // v26 옷장 (v3-merge Fitting room 복원): 룩 썸네일을 누르면 스캔선이 지나가며 갈아입음. 키 비율대로 같은 바닥선
    const LK = (window.GY_LOOKS || {})[m] || [], fit = sheet.querySelector('.fit'), wd = sheet.querySelector('.wd');
    const fImg = fit.querySelector('.fit-stage img'), fSt = fit.querySelector('.fit-stage');
    function setLook(li, anim) { const l = LK[li]; if (!l) return;
      fImg.src = `outfits/${m}_${l[0]}.webp`; fImg.alt = `${M.ko} — ${l[1]}`; fImg.style.height = ((window.GY_H || {})[m] || 190) / 195 * 100 + '%';
      fit.querySelector('.cnt').innerHTML = `0${li + 1}<small> / 0${LK.length}</small>`; fit.querySelector('h4').textContent = l[1]; fit.querySelector('.fd').textContent = l[2];
      fit.querySelector('.items').innerHTML = (l[3] || []).map((t, k) => `<li data-k="${k}"><b>0${k + 1}</b>${t}</li>`).join('');
      // 12/05 슈: "쭉 내려가면서 설명" — 옷 위에 핀이 머리→발 순서로 켜지며 해당 아이템이 밝아짐(호버·탭하면 그 핀으로)
      const PY = [[14, 34, 56, 92], [14, 36, 58, 92]][m === 'ryuhyeon' ? 0 : 1], pins = fSt.querySelector('.pins') || fSt.appendChild(Object.assign(document.createElement('div'), { className: 'pins' }));
      pins.innerHTML = (l[3] || []).map((t, k) => `<i data-k="${k}" style="top:${PY[k] || 50}%;left:${k % 2 ? 62 : 38}%"><b>0${k + 1}</b></i>`).join('');
      clearInterval(fit._scan); let sk = -1; const mark = k => { fit.querySelectorAll('.items li, .pins i').forEach(e => e.classList.toggle('on', +e.dataset.k === k)); };
      const step = () => { sk = (sk + 1) % Math.max(1, (l[3] || []).length); mark(sk); }; step(); fit._scan = setInterval(step, reduce ? 4000 : 1700);
      fit.querySelectorAll('.items li, .pins i').forEach(e => e.onpointerenter = e.onclick = () => { clearInterval(fit._scan); sk = +e.dataset.k; mark(sk); fit._scan = setInterval(step, 2600); });
      fit.querySelectorAll('.ward button').forEach((b, k) => b.setAttribute('aria-selected', k === li));
      if (anim && !reduce) { fImg.classList.remove('swap'); fSt.classList.remove('swapping'); void fImg.offsetWidth; fImg.classList.add('swap'); fSt.classList.add('swapping'); } }
    fit.querySelector('.ward').innerHTML = LK.map((x, k) => `<button type="button" role="tab" aria-label="Look 0${k + 1} ${x[1]}"><img src="outfits/${m}_${x[0]}.webp" alt="" loading="lazy" decoding="async"><small>0${k + 1}</small></button>`).join('');
    fit.querySelector('.ward').onclick = e => { const b = e.target.closest('button'); if (b) setLook([...b.parentNode.children].indexOf(b), true); };
    setLook(0, false);
    wd.onclick = () => { const open = fit.hidden; fit.hidden = !open; wd.textContent = open ? '옷장 닫기' : '옷장 열기'; if (open) { setLook(0, true); fit.scrollIntoView({behavior: reduce ? 'auto' : 'smooth', block: 'start'}); } };
    if (!LK.length) wd.hidden = true;
  }
  function albumPanel() {
    sheet.parentElement.style.removeProperty('--fc');
    const row = (a, i, list) => `<div class="trk"><b>${a.n}</b><span>${a.t}</span>${a.f ? `<button data-l="${list}" data-i="${i}">PLAY 30s</button>` : '<em>준비 중</em>'}</div>`;
    sheet.innerHTML = `<div class="pbgw"><video class="pbg" muted playsinline autoplay loop preload="auto" src="clips/loop_glass_${portrait() ? 'mo' : 'pc'}.mp4"></video></div><h3>1ST ALBUM</h3><h2>장마의 잔향<i>Echoes of the Monsoon</i></h2>
      <div class="lp"><div class="lp-o"><div class="lp-d"><div class="lp-v"><img class="lp-l" src="assets/lp/label_lily.webp" alt=""></div><i class="lp-sh"></i></div>
        <button class="lp-s" aria-label="LP 꺼내서 Rewind 미리듣기"><img src="assets/lp/cover_lily.webp" alt="장마의 잔향 LP 커버"></button></div>
        <div class="lp-m"><small class="lp-k">TAP THE SLEEVE</small><b class="lp-n">장마의 잔향</b><em class="lp-e">1st album · 30s preview</em><span class="lp-p"><u></u></span></div></div>
      <figure class="teaser"><video class="tz" controls playsinline preload="none" poster="clips/rewind_teaser15.webp" src="clips/rewind_teaser15.mp4"></video><figcaption><b>MV TEASER</b> Rewind · 15s</figcaption></figure>
      <div class="album">${ALBUM.map((a, i) => row(a, i, 'a')).join('')}</div>
      <h3 style="margin-top:28px">EVENT</h3><div class="album">${EXTRA.map((a, i) => row(a, i, 'e')).join('')}</div>
      <p class="fine">사이트에서는 30초 미리듣기만 열려요. 정식 음원은 유통 후 스트리밍·유튜브에서.</p><div class="more">SCROLL</div>`;
    sheet.querySelectorAll('.trk button').forEach(b => { b.onclick = () => { tz.pause(); play((b.dataset.l === 'a' ? ALBUM : EXTRA)[+b.dataset.i]); }; });
    // v25: 뮤비 티저와 30초 미리듣기가 겹쳐 울리지 않게
    const tz = sheet.querySelector('.tz'); tz.onplay = () => { if (!audio.paused) audio.pause(); };
    // v26 LP: 커버를 누르면 판이 빠져나와 돌며 미리듣기 (옛 v3 LP 이식)
    sheet.querySelector('.lp-s').onclick = () => { tz.pause(); play(nowT && nowT.f ? nowT : ALBUM.find(a => /rewind/i.test(a.t))); };
    markPlaying();
  }
  function goodsPanel() {
    sheet.parentElement.style.removeProperty('--fc');
    if (window.GYGoods3D) { // 12/05 슈: 굿즈는 진짜 3D로 — 끌어서 돌리는 진열대
      sheet.innerHTML = `<h3>GOODS · SHOWCASE</h3><h2>만지는 진열대<i>drag to turn</i></h2><div class="g3d-host"></div><p class="fine">판매·결제는 아직 없어요. 카세트·CD·키링은 코드로 빚은 3D, 젤리곰은 3D 모델이 오면 바뀌어요.</p>`;
      GYGoods3D.mount(sheet.querySelector('.g3d-host')); return; }
    sheet.innerHTML = `<h3>GOODS · ARCHIVE</h3><h2>진열대<i>coming soon</i></h2>
      <div class="goodsgrid"><img src="assets/keyrings.webp" alt="결락 키링 세트 시안">
      <ul><li>물방울 · 해 키링 세트<em>시안</em></li><li>CD 케이스 8종<em>준비 중</em></li><li>솔로 앨범 4종<em>준비 중</em></li><li>진열장 아카이브<em>준비 중</em></li></ul></div>
      <p class="fine">판매·결제는 아직 없어요. 공개 때 이 진열대가 채워집니다.</p>`;
  }

  // ---------- 소리 (미리듣기만, 내려받기 없음) ----------
  const audio = new Audio(); audio.preload = 'none'; audio.controlsList = 'nodownload';
  const player = $('#player'); let nowT = null;
  function play(a) { if (!a || !a.f) return toast('이 곡은 아직 준비 중이에요.');
    if (nowT === a && !audio.paused) { audio.pause(); return markPlaying(); }
    if (nowT !== a) { audio.src = a.f; nowT = a; } audio.volume = .8; tryPlay(); }
  // 재생이 실제로 시작됐을 때만 PAUSE/Ⅱ 표시. 실패하면 PLAY로 되돌린다 (12/04 수정)
  function playFail() { if (!audio.paused) audio.pause(); markPlaying(); toast('재생이 안 됐어요. 한 번 더 눌러 주세요.'); }
  function tryPlay() { let p; try { p = audio.play(); } catch (e) { return playFail(); } Promise.resolve(p).then(markPlaying, playFail); markPlaying(); }
  function markPlaying() { if (typeof markLP === 'function') setTimeout(markLP); player.classList.toggle('on', !!nowT);
    player.querySelector('span').textContent = nowT ? nowT.t : ''; player.querySelector('button').textContent = audio.paused ? '▶' : 'Ⅱ';
    document.querySelectorAll('.trk button').forEach(b => { const a = (b.dataset.l === 'a' ? ALBUM : EXTRA)[+b.dataset.i]; b.classList.toggle('on', a === nowT && !audio.paused); b.textContent = a === nowT && !audio.paused ? 'PAUSE' : 'PLAY 30s'; }); }
  const LBL = ['lily', 'camellia', 'campsis', 'hydrangea'];
  function markLP() { const lp = document.querySelector('.sheet .lp'); if (!lp) return;
    const on = !!nowT && !audio.paused; lp.classList.toggle('out', !!nowT); lp.classList.toggle('spin', on);
    if (nowT) { const i = Math.max(0, [...ALBUM, ...EXTRA].indexOf(nowT)), lb = lp.querySelector('.lp-l'), src = `assets/lp/label_${LBL[i % LBL.length]}.webp`;
      if (!lb.src.endsWith(src)) lb.src = src;
      lp.querySelector('.lp-k').textContent = on ? 'NOW SPINNING' : 'PAUSED'; lp.querySelector('.lp-n').textContent = nowT.t; lp.querySelector('.lp-e').textContent = `${nowT.n} · 장마의 잔향 · 30s preview`; } }
  audio.onplay = audio.onpause = audio.onended = () => { markPlaying(); markLP(); };
  audio.ontimeupdate = () => { const w = (audio.currentTime / (audio.duration || 30) * 100) + '%'; player.querySelector('u').style.width = w; const u = document.querySelector('.sheet .lp-p u'); if (u) u.style.width = w; };
  player.querySelector('button').onclick = () => nowT && (audio.paused ? tryPlay() : audio.pause());
  audio.onerror = () => { if (nowT) playFail(); };
  $('#snd').onclick = () => openPanel('album');
  // 12/05 슈: "들어갈 때 트리거처럼 눌러서 노래 켜지게" — 정원에 들어오면 카세트 모양 트리거가 뜨고, 누르면 Rewind 미리듣기
  const mtr = document.createElement('button'); mtr.type = 'button'; mtr.id = 'mtrig'; mtr.innerHTML = '<i></i><b>PLAY</b><span>Rewind 틀기</span>'; document.body.appendChild(mtr);
  let mtrDone = false; const mtrShow = () => { if (mtrDone || !audio.paused) return; mtr.classList.add('on'); };
  mtr.onclick = () => { mtrDone = true; mtr.classList.remove('on'); const rw = ALBUM.find(a => a.t === 'Rewind') || ALBUM[0]; play(rw); toast('카세트 재생 · 〈Rewind〉'); };
  audio.addEventListener('play', () => { mtrDone = true; mtr.classList.remove('on'); });
  { const ld = $('#loader'); if (!ld) setTimeout(mtrShow, 2600); else new MutationObserver(() => { if (/gyl-gone|gyl-out/.test(ld.className)) setTimeout(mtrShow, 1800); }).observe(ld, { attributes: true, attributeFilter: ['class'] }); }
  window.__gyPause = () => audio.pause();
  function listen(on) { document.body.classList.toggle('listen', on); if (on) { if (!nowT || audio.paused) play(nowT || ALBUM[6]); } }
  $('#listenx').onclick = () => listen(false);

  // ---------- 비눗방울 (bubbles_v10) ----------
  let bubEl = null, bubs = [], bubT = 0;
  function bubbles(el) {
    if (el === bubEl) return; if (bubEl) bubEl.querySelector('.bubbles').innerHTML = ''; bubEl = el; bubs = [];
    if (!el) return; const box = el.querySelector('.bubbles');
    for (let i = 0; i < (portrait() ? 6 : 9); i++) spawn(box, i);
  }
  function spawn(box, i) {
    const d = document.createElement('div'); d.className = 'bub'; const s = 60 + Math.random() * 90;
    const o = {d, x: 8 + Math.random() * 84, y: 25 + Math.random() * 60, s, ph: Math.random() * 6.28, sp: .3 + Math.random() * .4};
    d.style.width = d.style.height = s + 'px'; d.innerHTML = `<img src="bubbles/float/bubble_0${1 + (i % 8)}.webp" alt="">`;
    d.onpointerdown = e => { e.stopPropagation(); pop(o, box); };
    box.appendChild(d); bubs.push(o);
  }
  function pop(o, box) { let f = 1; const img = o.d.firstChild; bubs = bubs.filter(b => b !== o);
    const tick = () => { if (f > 6) { o.d.remove(); setTimeout(() => bubEl && spawn(box, Math.floor(Math.random() * 8)), 900); return; }
      img.src = `bubbles/pop/pop_0${f}.webp`; f++; setTimeout(tick, 37); }; tick(); }
  function bubTick(now) { bubs.forEach(o => { const yy = o.y + Math.sin(now / 1400 + o.ph) * 2.4, xx = o.x + Math.cos(now / 1900 + o.ph) * 1.6;
      o.d.style.left = xx + '%'; o.d.style.top = yy + '%'; }); }

  // ---------- 메뉴 ----------
  const nav = $('#nav');
  NAV.forEach(k => { const b = document.createElement('button'); b.dataset.k = k; b.textContent = GATES[k].label; b.onclick = () => menu(k); nav.appendChild(b); });
  function menu(k) {
    closePanel(); listen(false);
    if (track === k) return jump(0);
    if (track === 'main' && cur > N() - 1.3) { const btn = L('main', N() - 1).querySelector(`[data-gate="${k}"]`); placeSpots(L('main', N() - 1), TRACKS.main.cuts[N() - 1]); return enter(k, gatePoint(btn)); }
    stack = []; go(k, 0);
  }
  { const b = document.createElement('button'); b.dataset.k = 'island'; b.className = 'isl-nav'; b.textContent = 'ISLAND'; b.onclick = () => { closePanel(); listen(false); window.GYIsland && GYIsland.open(); }; nav.appendChild(b); }
  $('#home').onclick = () => { closePanel(); listen(false); if (track !== 'main') { stack = []; go('main', 0); } else jump(0); };
  $('#backBtn').onclick = back;
  const endBtn = $('#endBtn'), hint = $('#hint');

  // ---------- 루프 ----------
  function loop(now) {
    if (anim) drawAnim(now);
    else if (window.GYRewind && GYRewind.active) { // v26 되감기: 지나온 길을 거꾸로
      const s = GYRewind.step();
      if (s) { if (s.t !== track) { stack = s.s.map(x => ({ track: x.track, P: x.P })); setTrack(s.t, s.P); } else { stack = s.s.map(x => ({ track: x.track, P: x.P })); cur = target = s.P; }
        render(cur); if (s.done) { scrollTo(0, pToY(cur)); last = ''; } }
    }
    else {
      target = N() > 1 ? scrollY / maxS() * (N() - 1) : 0;
      cur += (target - cur) * (reduce ? 1 : .11); if (Math.abs(target - cur) < .0005) cur = target;
      render(cur); if (window.GYRewind && !document.body.classList.contains('gaming')) GYRewind.record(track, cur, stack);
    }
    if (bubEl) bubTick(now);
    requestAnimationFrame(loop);
  }
  addEventListener('resize', () => { last = ''; });

  // 스크린샷·검수용 훅
  window.__gy = {setTrack: (tk, P) => { load(tk); stack = tk === 'main' ? [] : [{track:'main', P:8}]; setTrack(tk, P); }, enter, go, openPanel, render: () => render(cur), get state() { return {track, cur, stack: stack.length}; }};

  // ---------- 시작 ----------
  if (location.search.includes('notes')) document.body.classList.add('notes');
  setTrack('main', 0);
  if (window.GYMotion) GYMotion.init(TRACKS, L, hasMo);
  if (window.GYChibi) GYChibi.attach('w7', L('water', TRACKS.water.cuts.findIndex(c => c.id === 'w8')));
  const first = load('main'); const khl = $('#loader .khl'), khp = $('#loader .khl-p'); let done = 0; // v26: 열쇠구멍 물 높이 = 진행률
  first.forEach(p => p.then(() => { done++; const k = done / first.length; khl.style.setProperty('--p', (.12 + k * .86).toFixed(3)); khp.textContent = Math.round(k * 100) + '%'; }));
  Promise.race([Promise.all(first), new Promise(r => setTimeout(r, 8000))]).then(() => {
    $('#loader').classList.add('done');
    // v25: 열쇠구멍 인트로(index.html)에서 넘어오면 바로 분수 광장(허브)으로
    if (location.hash === '#hub') { const H = () => { setTrack('main', N() - 1); render(N() - 1); }; H(); setTimeout(() => { if (scrollY < maxS() * .9) H(); }, 400); setTimeout(() => { if (scrollY < maxS() * .9) H(); }, 1200); }
    requestAnimationFrame(loop);
  });
})();
