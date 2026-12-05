/* 결락 v26 · 타이포 연출 묶음 (12/05, 슈: "SVG는 타이포에만, 섹션마다 다르게")
   app.js setType()가 GYTypo.set(track, cut, i, kt)를 부른다. kt = 큰 제목 레이어(.kt).
   ② MEMBERS: 글자 속에 영상이 비치는 뚫린 글자(캔버스 source-in). 거울·홀은 거울 영상, 멤버 조각 컷은 그 멤버 뮤비 루프.
   ③ WATER: app.js의 물결 굴절(feDisplacementMap)을 항상 켜고 더 세게 + 물그림자.
   ④ MUSIC 축음기·GOODS 회전목마: 원을 따라 도는 가사(SVG textPath).
   ⑤ 되감기(body.rewinding) 때 글자가 낱자로 흩어졌다 모임(CSS, app.js가 글자마다 --rx/--ry/--rz를 줌).
   ⑥ 편집 레이아웃: 트랙별 글씨체(함렛·고운바탕·Pretendard) + 세로 일본어 한 줄 + 영문 세리프 꼬리표. */
window.GYTypo = (function () {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const JP = { main: '庭園', water: '水の庭', laundry: '洗濯室', ship: '宇宙船', music: '音楽室', members: 'メンバー', game: '遊戯場', goods: 'グッズ', yellow: '黄色い部屋', forest: '迷いの森', ending: '連理枝' };
  const FONT = { main: 'serif', water: 'serif', forest: 'serif', ending: 'serif', yellow: 'serif', music: 'serif', members: 'sans', game: 'sans', goods: 'sans', laundry: 'sans', ship: 'sans' };
  // ② 뚫린 글자에 비칠 영상
  const KO_VID = { x_members: 'clips/mirror_portal_pc.mp4', b1: 'clips/mirror_portal_pc.mp4', b2: 'clips/mirror_portal_pc.mp4', mb_m1: 'clips/member_taejun.mp4', mb_m2: 'clips/member_jinwoo.mp4', mb_m3: 'clips/member_yuseong.mp4', mb_m4: 'clips/member_ryuhyeon.mp4' };
  // ④ 원형 가사: 컷 id → {x,y(플레이트 %), mx,my(세로), r(화면 짧은 변 %), text}
  const RING = {
    m1: { x: 36, y: 60, mx: 25, my: 58, r: 17, text: 'Rewind 되감아 줘 · 네가 웃던 그 계절까지 · ' },
    m3a: { x: 30, y: 44, mx: 35, my: 42, r: 15, text: '멈추지 않는 시간 속에 · 나 혼자만 거꾸로 걸어 · ' },
    gd5a: { x: 50, y: 22, mx: 50, my: 30, r: 22, text: '늘어난 테이프처럼 · 같은 장면만 자꾸 돌아와 · ', dir: -1 },
    gd5j: { x: 50, y: 22, mx: 50, my: 30, r: 22, text: '늘어난 테이프처럼 · 같은 장면만 자꾸 돌아와 · ', dir: -1 },
  };
  let kt, ktT, ktIn, jp, ko, kc, vid, ring, ringG, ringT, cur = { tk: '', id: '' }, raf = 0, koOn = false, ringOn = false, ringA = 0;
  const portrait = () => innerHeight > innerWidth;

  function ensure(k) {
    if (kt) return; kt = k; ktT = kt.querySelector('.kt-t'); ktIn = kt.querySelector('.kt-in');
    jp = document.createElement('span'); jp.className = 'kt-jp'; ktIn.appendChild(jp);
    ko = document.createElement('canvas'); ko.className = 'kt-ko'; ktIn.appendChild(ko); kc = ko.getContext('2d');
    vid = document.createElement('video'); vid.muted = true; vid.loop = true; vid.playsInline = true; vid.preload = 'auto'; vid.setAttribute('aria-hidden', 'true'); vid.style.cssText = 'position:fixed;width:2px;height:2px;opacity:0;pointer-events:none';
    document.body.appendChild(vid);
    ring = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); ring.setAttribute('class', 'kt-ring'); ring.setAttribute('viewBox', '0 0 200 200');
    ring.innerHTML = '<defs><path id="ktRingP" d="M100,100 m-80,0 a80,80 0 1,1 160,0 a80,80 0 1,1 -160,0"/></defs><g class="kt-ring-g"><text><textPath href="#ktRingP" startOffset="0"></textPath></text></g>';
    kt.appendChild(ring); ringG = ring.querySelector('.kt-ring-g'); ringT = ring.querySelector('textPath');
  }

  // ---------- ② 뚫린 글자 ----------
  function wrap(text, maxW) { // 공백·가운뎃점에서 줄바꿈
    const words = text.split(/(\s+)/).filter(w => w.length); const lines = []; let line = '';
    for (const w of words) { const t = line + w; if (kc.measureText(t.trim()).width > maxW && line.trim()) { lines.push(line.trim()); line = w.trim() ? w : ''; } else line = t; }
    if (line.trim()) lines.push(line.trim()); return lines;
  }
  let koT0 = 0;
  function drawKo(now) {
    if (!koOn) return;
    const cs = getComputedStyle(ktT); const fs = parseFloat(cs.fontSize), lh = fs * .98; const maxW = ktIn.clientWidth || innerWidth * .78;
    kc.font = `${cs.fontWeight} ${fs}px ${cs.fontFamily}`; kc.letterSpacing = cs.letterSpacing;
    const lines = wrap(ktT.textContent, maxW); const W = Math.ceil(Math.max(...lines.map(l => kc.measureText(l).width)) + fs * .15), H = Math.ceil(lines.length * lh + fs * .25);
    const D = Math.min(2, devicePixelRatio);
    if (ko.width !== W * D || ko.height !== H * D) { ko.width = W * D; ko.height = H * D; ko.style.width = W + 'px'; ko.style.height = H + 'px'; }
    kc.setTransform(D, 0, 0, D, 0, 0); kc.clearRect(0, 0, W, H); kc.globalCompositeOperation = 'source-over';
    kc.font = `${cs.fontWeight} ${fs}px ${cs.fontFamily}`; kc.letterSpacing = cs.letterSpacing; kc.textBaseline = 'alphabetic'; kc.fillStyle = '#fff';
    lines.forEach((l, i) => kc.fillText(l, 0, fs * .86 + i * lh));
    // 글자 모양 안에만 영상 (살짝 확대 + 천천히 흐르게)
    kc.globalCompositeOperation = 'source-in';
    if (vid.readyState >= 2 && vid.videoWidth) { const s = Math.max(W / vid.videoWidth, H / vid.videoHeight) * 1.25, vw = vid.videoWidth * s, vh = vid.videoHeight * s, t = (now - koT0) / 1000;
      kc.drawImage(vid, (W - vw) / 2 + Math.sin(t * .25) * W * .06, (H - vh) / 2 + Math.cos(t * .2) * H * .08, vw, vh); }
    else { const g = kc.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#bfe0ff'); g.addColorStop(1, '#f7c9dc'); kc.fillStyle = g; kc.fillRect(0, 0, W, H); }
    // 밝기 보정 + 윗부분 하이라이트(유리 느낌)
    kc.globalCompositeOperation = 'source-atop'; kc.fillStyle = 'rgba(255,255,255,.12)'; kc.fillRect(0, 0, W, H);
    const hl = kc.createLinearGradient(0, 0, 0, H); hl.addColorStop(0, 'rgba(255,255,255,.28)'); hl.addColorStop(.5, 'rgba(255,255,255,0)'); kc.fillStyle = hl; kc.fillRect(0, 0, W, H);
    // 밝은 배경에서도 읽히게: 글자 테두리 한 겹
    kc.globalCompositeOperation = 'destination-over'; kc.lineJoin = 'round'; kc.lineWidth = Math.max(2, fs * .035); kc.strokeStyle = 'rgba(40,24,60,.55)';
    lines.forEach((l, i) => kc.strokeText(l, 0, fs * .86 + i * lh));
    kc.globalCompositeOperation = 'source-over';
  }
  function koSet(on, src) {
    koOn = on; kt.classList.toggle('ko', on);
    if (!on) { vid.pause(); return; }
    if (src && vid.dataset.src !== src) { vid.dataset.src = src; vid.src = src; } vid.play().catch(() => {}); koT0 = performance.now();
  }

  // ---------- ④ 원형 가사 ----------
  function ringSet(cfg) {
    ringOn = !!cfg; kt.classList.toggle('ring', ringOn); if (!cfg) return;
    ringT.textContent = cfg.text.repeat(2); ring.dataset.dir = cfg.dir || 1;
    const vw = innerWidth, vh = innerHeight, mo = portrait(); const W = mo ? 9 : 16, H = mo ? 16 : 9, s = Math.max(vw / W, vh / H), pw = W * s, ph = H * s; // placeSpots와 같은 플레이트 계산
    const x = (vw - pw) / 2 + pw * (mo && cfg.mx != null ? cfg.mx : cfg.x) / 100, y = (vh - ph) / 2 + ph * (mo && cfg.my != null ? cfg.my : cfg.y) / 100, r = Math.min(vw, vh) * cfg.r / 100;
    Object.assign(ring.style, { left: x - r + 'px', top: y - r + 'px', width: r * 2 + 'px', height: r * 2 + 'px' });
  }

  function loop(now) { raf = requestAnimationFrame(loop);
    if (koOn) drawKo(now);
    if (ringOn && !reduce) { ringA += .12 * (+ring.dataset.dir || 1) * (document.body.classList.contains('rewinding') ? -4 : 1); ringG.setAttribute('transform', `rotate(${ringA} 100 100)`); } }

  function set(track, c, i, k) {
    ensure(k);
    if (cur.tk === track && cur.id === c.id) return; cur = { tk: track, id: c.id };
    kt.dataset.tk = track; kt.dataset.font = FONT[track] || 'sans'; jp.textContent = JP[track] || '';
    koSet(track === 'members' && !!KO_VID[c.id], KO_VID[c.id]);
    ringSet(RING[c.id] || null);
    if (!raf) raf = requestAnimationFrame(loop);
  }
  addEventListener('resize', () => { if (ringOn && RING[cur.id]) ringSet(RING[cur.id]); });
  return { set, get state() { return { ...cur, ko: koOn, ring: ringOn }; } };
})();
