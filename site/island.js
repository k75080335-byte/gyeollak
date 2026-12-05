// 결락 섬 — 생활 게임 1단계 (12/03, 슈 확정: 생활 게임 / 멤버 한 명 골라서 플레이)
// v12: 말랑콩떡이 섬 지도(가로 v2·세로 v2)를 바깥 지도로. 지도 위 길(노드)을 따라 걷고, 장소에 닿으면 그 장면으로 들어감
// 저장: 이 브라우저(localStorage). 서버 없음
// v15(12/03 슈 피드백): 부딪힘 → 서로 비켜 서기 / 옆걸음 → 걸음마다 콩콩·몸 기울이기, 멤버는 천천히 걷고 쉬기 / 소파 → 진짜 앉기 / 같이 게임 → 친구 기록 대결 / 가방·도감 → ✕·다시 누르기·바깥 누르기로 닫힘
(() => {
  const MEM = {
    taejun:   { ko:'문태준', flower:'백합', fc:'#C9B98F' },
    jinwoo:   { ko:'하진우', flower:'수국', fc:'#7C8FD6' },
    yuseong:  { ko:'채유성', flower:'동백', fc:'#BE1E4A' },
    ryuhyeon: { ko:'채류현', flower:'능소화', fc:'#E8743B' },
  };
  const ORDER = ['taejun','jinwoo','yuseong','ryuhyeon'];
  const ITEMS = {
    fountain:{ name:'분수 동전', zone:'hub' }, mushroom:{ name:'버섯 모자', zone:'carousel' }, carousel:{ name:'회전목마 오르골', zone:'carousel' },
    knight:{ name:'흰 나이트', zone:'chess' }, rook:{ name:'분홍 룩', zone:'chess' }, pawn:{ name:'분홍 폰', zone:'chess' },
    redrose:{ name:'장미 덤불', zone:'maze' }, whiterose:{ name:'흰 장미', zone:'maze' }, topiary:{ name:'토피어리 가지', zone:'maze' },
    jelly:{ name:'젤리 흔들말', zone:'jelly' }, blocks:{ name:'말랑 블록', zone:'jelly' }, tv:{ name:'작은 브라운관', zone:'picnic' },
  };
  // 구역: plate(16:9), 걷는 바닥(x0~x1, y0~y1, %), 채집 아이템, 할 일(spot), 이웃
  const ZONES = {
    hub:      { name:'분수 광장', plate:'hub', floor:[4,96,84,97], gather:['fountain'], spots:[{x:50,y:82,label:'꾸미기',act:'decor'}], near:['carousel','chess','jelly','picnic','stage'] },
    carousel: { name:'회전목마', plate:'gd5a', floor:[28,72,74,97], gather:['mushroom','carousel'], spots:[{x:52,y:70,label:'타기',act:'ride'}], near:['hub','jelly'] },
    chess:    { name:'체스 공원', plate:'g_chess', floor:[10,90,70,95], gather:['knight','rook','pawn'], spots:[], near:['hub','maze','stage'] },
    maze:     { name:'장미 미로', plate:'g_maze', floor:[36,88,70,97], gather:['redrose','whiterose','topiary'], spots:[], near:['chess'] },
    stage:    { name:'공연장 드레스룸', plate:'y4', floor:[6,94,80,97], gather:[], spots:[{x:47,y:79,label:'거울 · 옷장',act:'wardrobe'}], near:['chess','hub'] },
    picnic:   { name:'피크닉 정원 · TV', plate:'w8', floor:[8,72,80,97], gather:['tv'], spots:[{x:13,y:70,label:'TV 게임',act:'tv'},{x:31,y:82,label:'소파에서 쉬기',act:'rest'}], near:['hub','jelly'] },
    jelly:    { name:'젤리 광장', plate:'w7', floor:[10,90,74,95], gather:['jelly','blocks'], spots:[{x:30,y:72,label:'비눗방울',act:'bubble'}], near:['hub','carousel','picnic'] },
  };
  const MAPORDER = ['hub','carousel','chess','maze','stage','picnic','jelly'];
  const SOFA = [[23, 79], [30.5, 79]]; // 피크닉 소파 자리(그림 w8 기준 %)
  // 섬 지도: 노드(%)와 길. 가로=PC, 세로=폰
  const WORLD = {
    wide: { src:'island/map_wide.webp', ar:2400 / 1357, zoom:1.45, ch:.2,
      nodes:{ hub:[50,53], hL:[41,47], hR:[59,47], hS:[50,60], hNL:[44,33], hN:[50,29], maze:[50,22], bL:[34,41], carousel:[27,31], bR:[67,40], chS:[72,33], chess:[77,27], bRB:[67,55], stage:[81,56], jelly:[64,69], bLB:[44,63], picnic:[31,69] },
      edges:[['hub','hL'],['hub','hR'],['hub','hS'],['hL','hNL'],['hNL','hN'],['hN','maze'],['hL','bL'],['bL','carousel'],['hR','bR'],['bR','chS'],['chS','chess'],['hR','bRB'],['bRB','stage'],['hS','jelly'],['hS','bLB'],['bLB','picnic']],
      glints:[[8,86],[18,92],[40,95],[62,93],[86,90],[95,70],[4,60],[97,40],[28,84],[74,88]], fount:[50,40] },
    tall: { src:'island/map_tall.webp', ar:1400 / 2475, zoom:1.15, ch:.17,
      nodes:{ hub:[50,59], hW:[35,50], hE:[65,50], hNW:[40,40], hN:[51,38], hNE:[61,40], carousel:[36,27], maze:[51,33], chess:[68,27], stage:[22,45], hS:[48,66], picnic:[31,66], jelly:[70,64] },
      edges:[['hub','hW'],['hub','hE'],['hW','hNW'],['hNW','hN'],['hN','hNE'],['hNE','hE'],['hNW','carousel'],['hN','maze'],['hNE','chess'],['hW','stage'],['hub','hS'],['hS','picnic'],['hS','jelly']],
      glints:[[10,80],[25,86],[60,90],[85,84],[92,62],[6,30],[94,20],[40,94],[20,10],[75,8]], fount:[50,43] },
  };
  const tallMQ = matchMedia('(max-width:900px) and (orientation:portrait),(max-width:760px)');
  let W = null, cam = { x:0, y:0 }, lastZone = 'hub';
  const LINES = {
    taejun:   { hi:['왔어? 천천히 둘러봐.','여기 바닥, 체스판이라 발 맞춰 걷게 돼.','넘어지면 내가 받쳐 줄게.'], gift:['…고마워. 잘 둘게.','이런 거 어디서 찾았어?'], tv:['나는 구경할게. 손이 커서 버튼이 작아.'], rest:['좀 앉아. 다리 아프겠다.'] },
    jinwoo:   { hi:['안녕! 오늘 뭐 주웠어?','저기 나비 봤어? 따라가 보자!','젤리 광장 비눗방울 터뜨려 봤어?'], gift:['우와 진짜? 나 이거 갖고 싶었어!','고마워, 대신 내가 1등 자리 양보할게.'], tv:['꽃길 건너기 내가 1등이야! 해 볼래?'], rest:['여기 소파 진짜 푹신해.'] },
    yuseong:  { hi:['꽃이 떨어져도 예뻐, 그치?','형 찾아? 어디서 졸고 있을걸.','기타 줄 갈다가 나왔어.'], gift:['오, 센스 있네.','이거 무대 소품으로 써도 돼?'], tv:['한 판만 더. 진짜 한 판만.'], rest:['하늘 보느라 목 아파.'] },
    ryuhyeon: { hi:['…여기 조용해서 좋다.','가까이 와도 돼. …조금만.','물소리, 계속 들려.'], gift:['…예쁘네. 고마워.','이건, 오래 둘게.'], tv:['보는 게 더 재밌어.'], rest:['같이 앉아 있자. 말 안 해도 돼.'] },
  };
  // ---------- 배경음악 ----------
  const BGM = (() => {
    const L = { day:['bgm_island_day_a','bgm_island_day_b'], evening:['bgm_island_evening_a','bgm_island_evening_b'], tvgame:['bgm_tvgame_a','bgm_tvgame_b'] };
    const a = new Audio(); a.loop = true; a.preload = 'none'; let cur = null, fadeT = 0, vol = .45;
    let muted = (() => { try { return localStorage.getItem('gy_isl_snd') === '0'; } catch (e) { return false; } })();
    function fade(to, ms, done) { clearInterval(fadeT); const from = a.volume, t0 = performance.now();
      fadeT = setInterval(() => { const k = Math.min(1, (performance.now() - t0) / ms); a.volume = from + (to - from) * k; if (k >= 1) { clearInterval(fadeT); done && done(); } }, 40); }
    function play(key) {
      if (muted) { cur = key; return; }
      if (key === cur && !a.paused) return; cur = key;
      const list = L[key], off = Math.floor(Math.random() * list.length), tryOne = i => { if (i >= list.length) return; a.onerror = () => tryOne(i + 1); a.src = `bgm/${list[(i + off) % list.length]}.mp3`; a.volume = 0; a.play().then(() => fade(vol, 900)).catch(() => {}); };
      if (!a.paused) fade(0, 400, () => tryOne(0)); else tryOne(0);
    }
    function stop() { fade(0, 400, () => a.pause()); }
    function toggle() { muted = !muted; try { localStorage.setItem('gy_isl_snd', muted ? '0' : '1'); } catch (e) {} if (muted) { a.pause(); } else { const k = cur; cur = null; k && play(k); } return muted; }
    return { play, stop, toggle, get muted() { return muted; } };
  })();
  window.GYBgm = BGM;
  const moodKey = z => { const h = new Date().getHours(); return (z === 'picnic' || h >= 17 || h < 6) ? 'evening' : 'day'; };

  const ls = { get(k, d) { try { const v = localStorage.getItem('gy_isl_' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
               set(k, v) { try { localStorage.setItem('gy_isl_' + k, JSON.stringify(v)); } catch (e) {} } };
  const today = () => new Date().toISOString().slice(0, 10);

  let pan, root, scr, world, plate, hud, box, me, zone, actors = [], gathers = [], raf = 0, last = 0, open_ = false, talking = null;
  let S = { member: ls.get('member', null), bag: ls.get('bag', {}), dex: ls.get('dex', []), fr: ls.get('fr', {}), gift: ls.get('gift', {}), zone: ls.get('zone', 'hub') };
  const save = () => ['member','bag','dex','fr','gift','zone'].forEach(k => ls.set(k, S[k]));

  function el(t, c, h) { const e = document.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; return e; }
  function build() {
    root = el('div', 'isl', `
      <div class="isl-dev" role="dialog" aria-label="결락 섬">
        <div class="isl-l"><div class="isl-dpad" aria-hidden="false"><button data-d="u" aria-label="위">▲</button><button data-d="l" aria-label="왼쪽">◀</button><button data-d="r" aria-label="오른쪽">▶</button><button data-d="d" aria-label="아래">▼</button></div>
          <div class="isl-dots"><i></i><i></i><i></i><i></i><i></i><i></i></div></div>
        <div class="isl-screen"><div class="isl-world"><div class="isl-pan"><img class="isl-plate" alt=""><div class="isl-layer"></div></div></div>
          <div class="isl-hud"><b class="isl-zone"></b><span class="isl-btns"><button data-h="snd" class="isl-snd" aria-label="배경음악">♪</button><button data-h="map">지도</button><button data-h="bag">가방</button><button data-h="dex">도감</button></span></div>
          <div class="isl-box"></div><div class="isl-toast"></div></div>
        <div class="isl-r"><button class="isl-ab a" data-b="a" aria-label="말 걸기·줍기" title="A · 말 걸기·줍기"><span>A</span></button><button class="isl-ab b" data-b="b" aria-label="닫기" title="B · 닫기"><span>B</span></button><button class="isl-st" data-b="s" aria-label="섬 지도" title="★ 섬 지도"></button>
          <button class="isl-x" type="button">나가기</button></div>
      </div>`);
    document.body.appendChild(root);
    scr = root.querySelector('.isl-screen'); world = root.querySelector('.isl-layer'); plate = root.querySelector('.isl-plate');
    hud = root.querySelector('.isl-hud'); box = root.querySelector('.isl-box'); pan = root.querySelector('.isl-pan');
    root.querySelector('.isl-x').onclick = close;
    root.querySelector('.isl-world').addEventListener('pointerdown', e => {
      if (box.classList.contains('on')) { if (box.dataset.kind !== 'pick') closeBox(); return; }
      if (!me) return;
      const r = pan.getBoundingClientRect(); walkTo((e.clientX - r.left) / r.width * 100, (e.clientY - r.top) / r.height * 100);
    });
    root.querySelectorAll('.isl-dpad button').forEach(b => b.onpointerdown = e => { e.preventDefault(); nudge(b.dataset.d); });
    root.querySelector('[data-b=a]').onclick = actA; root.querySelector('[data-b=b]').onclick = () => closeBox();
    root.querySelector('[data-b=s]').onclick = () => { if (box.classList.contains('on') && box.dataset.kind === 'map') return closeBox(); map(); };
    const snd = () => { root.querySelector('.isl-snd').classList.toggle('off', BGM.toggle()); };
    root.querySelector('.isl-snd').classList.toggle('off', BGM.muted);
    hud.querySelectorAll('[data-h]').forEach(b => b.onclick = () => { const k = b.dataset.h; if (k !== 'snd' && box.classList.contains('on') && box.dataset.kind === k) return closeBox(); ({ map, bag, dex, snd })[k](); });
    addEventListener('gy-game-close', () => { if (open_) BGM.play(moodKey(zone)); });
    addEventListener('resize', () => { if (open_ && zone === 'world') { const w = tallMQ.matches ? 'tall' : 'wide'; if (WORLD[w] !== W) enterWorld(true); else layoutWorld(); } });
    addEventListener('keydown', e => {
      if (!open_ || (window.GYGame && document.body.classList.contains('gaming'))) return;
      const k = e.key.toLowerCase(), m = { arrowup:'u', w:'u', arrowdown:'d', s:'d', arrowleft:'l', a:'l', arrowright:'r', d:'r' }[k];
      if (m) { nudge(m); e.preventDefault(); } else if (k === 'enter' || k === ' ') { actA(); e.preventDefault(); } else if (k === 'escape') { box.classList.contains('on') ? closeBox() : close(); }
    });
  }

  // ---------- 장면 ----------
  function enterZone(z, from) {
    if (z === 'world') return enterWorld();
    if (zone && zone !== 'world') lastZone = zone;
    W = null; root.classList.remove('ovw'); pan.style.cssText = ''; lastZone = z;
    zone = z; S.zone = z; save(); const Z = ZONES[z]; BGM.play(moodKey(z));
    plate.src = `assets/pc/${Z.plate}.webp`; root.querySelector('.isl-zone').textContent = Z.name;
    world.innerHTML = ''; actors = []; gathers = [];
    // 할 일 표지
    Z.spots.forEach(s => { const b = el('button', 'isl-spot', `<span>${s.label}</span>`); b.style.left = s.x + '%'; b.style.top = s.y + '%';
      b.onpointerdown = e => { e.stopPropagation(); walkTo(s.x, Math.max(Z.floor[2], Math.min(Z.floor[3], s.y + 6)), () => doAct(s.act)); }; world.appendChild(b); });
    // 이웃 길
    const ex = el('div', 'isl-exits', `<button class="isl-go" type="button">다른 곳 ▸</button><div class="isl-golist"><button type="button" data-n="world">🗺 섬 지도</button>${Z.near.map(n => `<button type="button" data-n="${n}">${ZONES[n].name}</button>`).join('')}</div>`);
    ex.onpointerdown = e => e.stopPropagation();
    ex.querySelector('.isl-go').onclick = () => ex.classList.toggle('open');
    ex.querySelectorAll('[data-n]').forEach(b => b.onclick = () => fadeTo(b.dataset.n));
    world.appendChild(ex);
    // 나
    me = actor(S.member, true); me.x = from ? (Z.floor[0] + Z.floor[1]) / 2 : 50; me.y = Z.floor[3] - 2; place(me);
    // 멤버(NPC): 시간마다 다른 구역. 피크닉 TV에는 늘 한두 명
    const h = new Date().getHours();
    ORDER.filter(m => m !== S.member).forEach((m, i) => {
      let where = whereIs(i, h); if (z === 'picnic' && i < 2) where = 'picnic';
      if (where !== z) return; const a = actor(m, false);
      a.x = rnd(Z.floor[0] + 6, Z.floor[1] - 6); a.y = rnd(Z.floor[2], Z.floor[3]);
      if (z === 'picnic') { a.sit = true;
        if (!actors.some(o => o.seat)) { [a.x, a.y] = SOFA[0]; a.seat = true; } // 소파에 앉아 있음
        else { a.x = 46; a.y = 90; a.face = -1; a.watch = true; } }            // TV 보는 중
      place(a);
    });
    // 채집 반짝이
    Z.gather.forEach(k => spawnGather(k));
    if (z === 'jelly' && window.GYChibi) {}
  }
  const whereIs = (i, h) => MAPORDER[(h + i * 3) % MAPORDER.length];

  // ---------- 섬 지도 ----------
  function enterWorld(keep) {
    const startAt = keep && me ? nearestNode(me.x, me.y) : (MAPORDER.includes(zone) ? zone : lastZone || 'hub');
    zone = 'world'; S.zone = 'world'; save(); BGM.play(moodKey('world'));
    W = WORLD[tallMQ.matches ? 'tall' : 'wide'];
    root.classList.add('ovw'); plate.src = W.src; root.querySelector('.isl-zone').textContent = '결락 섬';
    world.innerHTML = ''; actors = []; gathers = [];
    // 반짝임: 물결·분수
    W.glints.forEach(([x, y], i) => { const g = el('i', 'isl-glint'); g.style.left = x + '%'; g.style.top = y + '%'; g.style.animationDelay = (i * .37) + 's'; world.appendChild(g); });
    for (let k = 0; k < 7; k++) { const d = el('i', 'isl-drop'); d.style.left = (W.fount[0] + rnd(-3, 3)) + '%'; d.style.top = (W.fount[1] + rnd(-4, 2)) + '%'; d.style.animationDelay = rnd(0, 2) + 's'; world.appendChild(d); }
    // 장소 표지
    MAPORDER.forEach(z => { const [x, y] = W.nodes[z]; const b = el('button', 'isl-pin', `<b>${ZONES[z].name}</b><em>A 들어가기</em>`);
      b.dataset.z = z; b.style.left = x + '%'; b.style.top = y + '%';
      b.onpointerdown = e => { e.stopPropagation(); if (box.classList.contains('on')) return; route(z, () => fadeTo(z)); }; world.appendChild(b); });
    // 나
    me = actor(S.member, true); [me.x, me.y] = W.nodes[startAt]; me.node = startAt; me.path = [];
    // 멤버: 시간마다 다른 장소 근처에 서 있음
    const h = new Date().getHours(), used = {};
    ORDER.filter(m => m !== S.member).forEach((m, i) => { const z = whereIs(i, h); const [x, y] = W.nodes[z]; const n = used[z] = (used[z] || 0) + 1;
      const a = actor(m, false); a.x = a.hx = x + (n % 2 ? -4.6 : 4.6) * Math.ceil(n / 2) * (W === WORLD.tall ? 1.6 : 1); a.y = a.hy = y + 1.5; a.sit = true; a.home = z; });
    layoutWorld(); actors.forEach(place); hint();
  }
  function layoutWorld() {
    const sw = scr.querySelector('.isl-world').clientWidth, sh = scr.querySelector('.isl-world').clientHeight;
    let w = sw * W.zoom, hh = w / W.ar; if (hh < sh) { hh = sh * 1.05; w = hh * W.ar; }
    W.pw = w; W.ph = hh; W.sw = sw; W.sh = sh;
    pan.style.width = w + 'px'; pan.style.height = hh + 'px'; pan.style.setProperty('--chh', (sh * W.ch) + 'px');
    camTo(true);
  }
  function camTo(snap) {
    if (!W || !me) return;
    const tx = Math.max(0, Math.min(W.pw - W.sw, me.x / 100 * W.pw - W.sw / 2)), ty = Math.max(0, Math.min(W.ph - W.sh, me.y / 100 * W.ph - W.sh * .55));
    if (snap) { cam.x = tx; cam.y = ty; } else { cam.x += (tx - cam.x) * .12; cam.y += (ty - cam.y) * .12; }
    pan.style.transform = `translate(${-cam.x}px,${-cam.y}px)`;
  }
  const ndist = (a, b) => Math.hypot(a[0] - b[0], (a[1] - b[1]) / W.ar);
  function nearestNode(x, y) { let best = 'hub', bd = 1e9; for (const k in W.nodes) { const d = ndist(W.nodes[k], [x, y]); if (d < bd) { bd = d; best = k; } } return best; }
  function nbrs(k) { return W.edges.filter(e => e.includes(k)).map(e => e[0] === k ? e[1] : e[0]); }
  function route(target, cb) {
    const from = me.path.length ? me.path[0] : (me.node || nearestNode(me.x, me.y));
    const prev = { [from]: null }, q = [from];
    while (q.length) { const k = q.shift(); if (k === target) break; nbrs(k).forEach(n => { if (!(n in prev)) { prev[n] = k; q.push(n); } }); }
    const path = []; for (let k = target; k != null; k = prev[k]) path.unshift(k);
    me.path = path; me.cb = cb || null; me.pose = null; me.sit = false; me.seat = false; me.node = null; nextLeg();
  }
  function nextLeg() { if (!me.path.length) { me.tx = null; return; } const [x, y] = W.nodes[me.path[0]]; me.tx = x; me.ty = y; }
  function arrive() {
    me.node = me.path.shift(); if (me.path.length) return nextLeg();
    me.tx = null; hint(); const cb = me.cb; me.cb = null; if (cb) cb();
  }
  function hint() { if (!W) return; world.querySelectorAll('.isl-pin').forEach(p => p.classList.toggle('near', p.dataset.z === me.node)); }

  function fadeTo(z) { scr.classList.add('fade'); setTimeout(() => { enterZone(z, true); scr.classList.remove('fade'); }, 350); }

  // ---------- 캐릭터 ----------
  function actor(m, isMe) {
    const d = el('button', 'isl-ch' + (isMe ? ' me' : ''), `<img src="chibi/${m}_front.webp" alt=""><em class="isl-name">${MEM[m].ko}</em>`);
    d.style.setProperty('--fc', MEM[m].fc);
    const a = { m, d, x: 50, y: 90, tx: null, ty: null, cb: null, face: -1, t: 0, isMe, wait: rnd(1, 4), sit: false, seat: false, dist: 0, hi: 0 };
    if (!isMe) d.onpointerdown = e => { e.stopPropagation(); if (zone === 'world') return route(a.home, () => talk(a)); walkTo(a.x + (me.x < a.x ? -7 : 7), a.y, () => talk(a)); };
    world.appendChild(d); actors.push(a); return a;
  }
  const rnd = (a, b) => a + Math.random() * (b - a);
  const clampF = (x, y) => { const f = zone === 'world' ? [0,100,0,100] : ZONES[zone].floor; return [Math.max(f[0], Math.min(f[1], x)), Math.max(f[2], Math.min(f[3], y))]; };
  function place(a) {
    const f = zone === 'world' ? [0,100,0,100] : ZONES[zone].floor, k = (a.y - f[2]) / Math.max(1, f[3] - f[2]), s = zone === 'world' ? 1 : .78 + k * .34;
    a.d.style.left = a.x + '%'; a.d.style.top = a.y + '%'; a.d.style.setProperty('--s', s); a.d.style.zIndex = Math.round(a.y * 10);
    const img = a.d.firstChild, moving = a.tx != null, STEP = 2.4;
    // 걸음: 간 거리에 맞춰 발 바꾸기 + 콩콩 뛰기 + 가는 쪽으로 살짝 기울기(옆걸음처럼 미끄러지지 않게)
    const ph = a.dist / STEP, want = a.pose || (moving ? (Math.floor(ph) % 2 ? 'walk_f1' : 'walk_f2') : (a.seat || a.sit && zone === 'picnic' ? 'smile_a' : 'front'));
    if (img.dataset.k !== want) { img.dataset.k = want; img.src = `chibi/${a.m}_${want}.webp`; }
    const fx = (moving || a.pose === null && a.watch) && a.face > 0 ? -1 : 1;
    let hy = 0, rot = 0, sy = 1;
    if (moving && !a.seat) { const q = Math.abs(Math.sin(ph * Math.PI)); hy = -q * 7; sy = 1 - (1 - q) * .05; rot = Math.cos(ph * Math.PI) * 3 + (a.face > 0 ? 4 : -4) * Math.min(1, Math.abs(a.vx || 0)); }
    else sy = 1 + Math.sin(a.t * 2.2 + a.x) * .012; // 숨쉬기
    img.style.transform = `translateY(${hy}%) rotate(${rot}deg) scale(${fx}, ${sy})`;
    a.d.classList.toggle('seat', !!a.seat); a.d.classList.toggle('walk', moving);
    // 앉으면 다리를 소파 앞으로: 같은 그림의 아래 28%를 한 번 더 그려서 내려뜨림
    let legs = a.d.querySelector('.legs');
    if (a.seat) { if (!legs) { legs = img.cloneNode(); legs.className = 'legs'; legs.removeAttribute('data-k'); a.d.insertBefore(legs, img.nextSibling); } if (legs.getAttribute('src') !== img.getAttribute('src')) legs.src = img.src; }
    else if (legs) legs.remove();
  }
  function walkTo(x, y, cb) { if (zone === 'world') return route(nearestNode(x, y), cb); if (me.seat) { me.seat = false; me.sit = false; me.y = Math.min(ZONES[zone].floor[3], me.y + 4); } [x, y] = clampF(x, y);
    // 다른 사람 자리로 곧장 들어가지 않게, 옆에 멈추기
    actors.forEach(o => { if (o === me) return; if (Math.hypot(o.x - x, (o.y - y) * 1.6) < 8.5) { x = o.x + (me.x < o.x ? -8.5 : 8.5); } });
    [x, y] = clampF(x, y); me.tx = x; me.ty = y; me.cb = cb || null; me.pose = null; }
  function nudge(d) {
    if (zone === 'world') { if (me.path.length) return; const v = { u:[0,-1], d:[0,1], l:[-1,0], r:[1,0] }[d], here = me.node || nearestNode(me.x, me.y), p = W.nodes[here];
      let best = null, bs = .35; nbrs(here).forEach(n => { const q = W.nodes[n], dx = q[0] - p[0], dy = (q[1] - p[1]) / W.ar, L = Math.hypot(dx, dy) || 1, sc = (dx * v[0] + dy * v[1]) / L; if (sc > bs) { bs = sc; best = n; } });
      if (best) route(best); return; }
    const v = { u:[0,-6], d:[0,6], l:[-6,0], r:[6,0] }[d]; walkTo(me.x + v[0], me.y + v[1]); }
  function step(dt) {
    actors.forEach(a => {
      a.t += dt;
      if (a.tx != null) {
        const ky = zone === 'world' ? 1 / W.ar : 1.6, dx = a.tx - a.x, dy = (a.ty - a.y) * ky, dist = Math.hypot(dx, dy), sp = (zone === 'world' ? 13 : a.isMe ? 20 : 10) * dt;
        if (dist < sp) { a.x = a.tx; a.y = a.ty; a.dist = 0; a.vx = 0; if (zone === 'world' && a.isMe) arrive(); else { a.tx = null; const cb = a.cb; a.cb = null; if (cb) cb(); } }
        else { a.x += dx / dist * sp; a.y += dy / ky / dist * sp; a.dist += sp; a.vx = dx / dist; if (Math.abs(dx) > .15 * dist) a.face = dx > 0 ? 1 : -1; }
      } else if (!a.isMe && !a.sit && talking !== a) {
        // 멤버: 천천히 걷다가 멈춰서 쉬기. 가까이 오면 돌아보고 손 흔들기
        const near = Math.hypot(me.x - a.x, (me.y - a.y) * 1.6) < 16;
        if (near && a.hi <= 0 && !a.pose) { a.hi = 12; a.face = me.x > a.x ? 1 : -1; a.pose = 'wave'; setTimeout(() => { if (a.pose === 'wave' && talking !== a) a.pose = null; }, 1100); }
        a.hi -= dt; a.wait -= dt;
        if (a.wait < 0 && !a.pose) { a.wait = rnd(3.5, 8);
          for (let k = 0; k < 6; k++) { const [x, y] = clampF(a.x + rnd(-14, 14), a.y + rnd(-9, 9));
            if (Math.hypot(x - a.x, (y - a.y) * 1.6) < 5) continue;
            if (actors.every(o => o === a || Math.hypot(o.x - x, (o.y - y) * 1.6) > 10)) { a.tx = x; a.ty = y; break; } } }
      }
    });
    separate(dt);
    actors.forEach(place);
    // 채집: 가까이 가면 줍기
    gathers.slice().forEach(g => { if (Math.hypot(me.x - g.x, (me.y - g.y) * 1.6) < 5) pick(g); });
    if (zone === 'world') camTo(false);
  }
  // 서로 겹치지 않게 살짝 비켜 서기(앉은 사람·말하는 사람은 그대로)
  function separate(dt) {
    if (zone === 'world') {
      const minD = 75 * W.ch * W.sh / W.pw * .9;
      actors.forEach(a => { if (a.isMe || a.hx == null) return;
        const dx = a.x - me.x, dy = (a.y - me.y) / W.ar, d = Math.hypot(dx, dy);
        if (d < minD) { const k = (minD - d) / (d || 1); a.x += dx * k * .5 + (d ? 0 : minD * .5); a.y += dy * k * .5 * W.ar; }
        else { a.x += (a.hx - a.x) * Math.min(1, dt * 2); a.y += (a.hy - a.y) * Math.min(1, dt * 2); } });
      return;
    }
    if (!ZONES[zone]) return;
    const minD = 8.5, f = ZONES[zone].floor;
    for (let i = 0; i < actors.length; i++) for (let j = i + 1; j < actors.length; j++) {
      const a = actors[i], b = actors[j], dx = b.x - a.x, dy = (b.y - a.y) * 1.6, d = Math.hypot(dx, dy);
      if (d >= minD) continue;
      const wa = a.seat || talking === a ? 0 : a.isMe ? (a.tx != null ? .15 : .35) : 1, wb = b.seat || talking === b ? 0 : b.isMe ? (b.tx != null ? .15 : .35) : 1;
      if (!wa && !wb) continue;
      const ux = d ? dx / d : (i % 2 ? 1 : -1), uy = d ? dy / d : 0, push = Math.min(minD - d, 40 * dt + .3);
      a.x -= ux * push * wa / (wa + wb); a.y -= uy * push * wa / (wa + wb) / 1.6;
      b.x += ux * push * wb / (wa + wb); b.y += uy * push * wb / (wa + wb) / 1.6;
      [a, b].forEach(o => { if (o.seat) return; o.x = Math.max(f[0], Math.min(f[1], o.x)); o.y = Math.max(f[2], Math.min(f[3], o.y)); });
      // 멤버가 길을 막히면 다른 데로
      [a, b].forEach(o => { if (!o.isMe && o.tx != null && Math.hypot(o.tx - me.x, (o.ty - me.y) * 1.6) < minD) o.tx = null; });
    }
  }
  function loop(t) { const dt = Math.min(.05, (t - last) / 1000 || 0); last = t; if (open_) { step(dt); raf = requestAnimationFrame(loop); } }

  // ---------- 채집 ----------
  function spawnGather(k) {
    const f = ZONES[zone].floor, g = { k, x: rnd(f[0] + 4, f[1] - 4), y: rnd(f[2], f[3]) };
    g.d = el('button', 'isl-gx', '<i></i>'); g.d.style.left = g.x + '%'; g.d.style.top = g.y + '%'; g.d.setAttribute('aria-label', '반짝이는 것');
    g.d.onpointerdown = e => { e.stopPropagation(); walkTo(g.x, g.y); };
    world.appendChild(g.d); gathers.push(g);
  }
  function pick(g) {
    gathers = gathers.filter(x => x !== g); g.d.remove();
    S.bag[g.k] = (S.bag[g.k] || 0) + 1; const fresh = !S.dex.includes(g.k); if (fresh) S.dex.push(g.k); save();
    toast(`${ITEMS[g.k].name} 을(를) 주웠어${fresh ? ' · 도감 등록!' : ''}`, g.k);
    me.pose = 'cheer'; setTimeout(() => { if (me) me.pose = null; }, 700);
    const z = zone; setTimeout(() => { if (open_ && zone === z) spawnGather(g.k); }, 20000);
  }

  // ---------- 대화 ----------
  function talk(a) {
    talking = a; a.tx = null; a.face = me.x < a.x ? -1 : 1; me.face = -a.face; a.pose = a.seat ? 'smile_a' : 'wave'; const L = LINES[a.m];
    const fr = S.fr[a.m] || 0, line = L.hi[(fr + Math.floor(Date.now() / 6e4)) % L.hi.length];
    const can = Object.keys(S.bag).some(k => S.bag[k] > 0) && S.gift[a.m] !== today();
    openBox(a.m, line, [ ...(can ? [{ t:'선물 주기', f:() => giftPick(a) }] : []), ...(zone === 'picnic' ? [{ t:'같이 게임하자', f:() => { closeBox(); doAct('tv', a); } }] : []), ...(zone === 'world' && a.home ? [{ t:`${ZONES[a.home].name} 들어가기`, f:() => { closeBox(); fadeTo(a.home); } }] : []), { t:'안녕', f:closeBox } ]);
  }
  function giftPick(a) {
    const have = Object.keys(S.bag).filter(k => S.bag[k] > 0);
    showBox(`<div class="isl-name2" style="--fc:${MEM[a.m].fc}">무엇을 줄까?</div><div class="isl-grid">${have.map(k =>
      `<button data-k="${k}"><img src="island/item_${k}.webp" alt=""><small>${ITEMS[k].name} ×${S.bag[k]}</small></button>`).join('')}</div>`, 'gift');
    box.querySelectorAll('[data-k]').forEach(b => b.onclick = () => {
      const k = b.dataset.k; S.bag[k]--; S.fr[a.m] = (S.fr[a.m] || 0) + 1; S.gift[a.m] = today(); save();
      a.pose = 'cheer'; const G = LINES[a.m].gift;
      openBox(a.m, G[(S.fr[a.m]) % G.length] + `  <small class="isl-heart">♥ ${S.fr[a.m]}</small>`, [{ t:'안녕', f:closeBox }]);
    });
  }
  // 상자 열기: 모든 상자에 ✕, 종류(kind)를 기억해 같은 버튼 다시 누르면 닫힘
  function showBox(html, kind) { box.dataset.kind = kind || 'talk'; box.innerHTML = (kind === 'pick' ? '' : '<button class="isl-close" type="button" aria-label="닫기">✕</button>') + html;
    const c = box.querySelector('.isl-close'); if (c) c.onclick = e => { e.stopPropagation(); closeBox(); }; box.classList.add('on'); }
  function openBox(m, text, opts) {
    showBox(`<div class="isl-name2" style="--fc:${MEM[m] ? MEM[m].fc : '#5D6678'}">${MEM[m] ? MEM[m].ko : m}</div><p class="isl-say"></p><div class="isl-opts"></div>`, 'talk');
    const p = box.querySelector('.isl-say'); let i = 0; const plain = text.replace(/<[^>]+>/g, '');
    const typ = setInterval(() => { i += 2; p.textContent = plain.slice(0, i); if (i >= plain.length) { clearInterval(typ); p.innerHTML = text; } }, 24);
    const o = box.querySelector('.isl-opts'); opts.forEach(op => { const b = el('button', '', op.t); b.onclick = op.f; o.appendChild(b); });
    box.classList.add('on');
  }
  function closeBox() { if (box.dataset.kind === 'pick' && !S.member) return; box.classList.remove('on'); box.dataset.kind = ''; if (talking) { talking.pose = null; talking = null; } }
  function actA() {
    if (box.classList.contains('on')) { const b = box.querySelector('.isl-opts button, .isl-grid [data-k], .isl-grid [data-m], .isl-map [data-z]'); if (b) b.click(); else closeBox(); return; }
    if (zone === 'world') { const near = actors.find(a => !a.isMe && a.home === me.node); if (near && !actA.skip) { actA.skip = true; setTimeout(() => actA.skip = false, 4000); return talk(near); } if (me.node && ZONES[me.node]) return fadeTo(me.node); return; }
    let best = null, bd = 14; actors.forEach(a => { if (a === me) return; const d = Math.hypot(a.x - me.x, (a.y - me.y) * 1.6); if (d < bd) { bd = d; best = a; } });
    if (best) return talk(best);
    const s = (ZONES[zone].spots || []).find(s => Math.hypot(s.x - me.x, (s.y + 6 - me.y) * 1.6) < 14); if (s) doAct(s.act);
  }

  // ---------- 할 일 ----------
  function doAct(act, partner) {
    const others = actors.filter(a => !a.isMe);
    if (act === 'tv') {
      others.forEach(a => { if (a.seat) return; a.pose = 'cheer'; setTimeout(() => a.pose = null, 1500); });
      const who = partner || others.find(a => a.m === 'jinwoo') || others[0];
      if (who) { talking = who; who.face = me.x < who.x ? -1 : 1;
        openBox(who.m, LINES[who.m].tv[0], [{ t:'같이 하기', f:() => { closeBox(); window.GYGame && GYGame.open(S.member, who.m); } }, { t:'혼자 하기', f:() => { closeBox(); window.GYGame && GYGame.open(S.member); } }, { t:'나중에', f:closeBox }]); }
      else window.GYGame && GYGame.open(S.member);
    } else if (act === 'rest') {
      const free = SOFA.filter(([x, y]) => !others.some(o => o.seat && Math.abs(o.x - x) < 4)), seat = free[free.length - 1] || SOFA[1];
      walkTo(seat[0], seat[1] + 3, () => { me.x = seat[0]; me.y = seat[1]; me.seat = true; me.sit = true; me.face = -1;
        const who = others.find(o => o.seat) || others[0];
        if (who) { who.pose = 'smile_a'; setTimeout(() => { if (who.pose === 'smile_a' && talking !== who) who.pose = null; }, 2500); }
        openBox(who ? who.m : '쉬는 중', who ? LINES[who.m].rest[0] : '바람이 좋다. 잠깐 쉬어 가자.', [{ t:'일어나기', f:() => { me.seat = false; me.sit = false; me.pose = null; me.y = seat[1] + 4; closeBox(); } }, { t:'계속 앉아 있기', f:closeBox }]); });
    } else if (act === 'ride') {
      const seasons = ['gd5a','gd5b','gd5c','gd5d'], i = (seasons.indexOf(plate.src.split('/').pop().replace('.webp','')) + 1) % 4;
      scr.classList.add('fade'); setTimeout(() => { plate.src = `assets/pc/${seasons[i]}.webp`; scr.classList.remove('fade'); }, 350);
      toast(['봄 낮','분홍 저녁','눈 오는 날','오로라 밤'][i]);
    } else if (act === 'bubble') {
      for (let k = 0; k < 6; k++) { const b = el('button', 'isl-bub', `<img src="bubbles/float/bubble_0${1 + k % 8}.webp" alt="">`);
        b.style.left = rnd(15, 80) + '%'; b.style.top = rnd(30, 70) + '%'; b.style.setProperty('--d', rnd(0, 2) + 's');
        b.onpointerdown = e => { e.stopPropagation(); b.classList.add('pop'); setTimeout(() => b.remove(), 260); }; world.appendChild(b); setTimeout(() => b.remove(), 9000); }
    } else if (act === 'wardrobe') {
      openBox('옷장', '옷 파츠(모자·상의·소품)가 도착하면 여기서 갈아입을 수 있어. 지금은 거울 보기만!', [{ t:'포즈 바꾸기', f:() => { me.pose = ['wave','cheer','smile_a','surprise'][Math.floor(Math.random() * 4)]; } }, { t:'닫기', f:closeBox }]);
    } else if (act === 'decor') {
      openBox('꾸미기', '가구 그림이 도착하면 광장에 주운 것·가구를 놓을 수 있어. 지금 가방에 ' + Object.values(S.bag).reduce((a, b) => a + b, 0) + '개 있어.', [{ t:'닫기', f:closeBox }]);
    }
  }

  // ---------- 지도·가방·도감 ----------
  function map() {
    if (zone !== 'world') { closeBox(); return fadeTo('world'); }
    showBox(`<div class="isl-name2">결락 섬 지도</div><div class="isl-map">${MAPORDER.map(z => `<button data-z="${z}" class="${z === zone ? 'on' : ''}"><img src="assets/pc/${ZONES[z].plate}.webp" alt=""><small>${ZONES[z].name}</small></button>`).join('')}</div><p class="isl-fine">누르면 바로 이동</p>`, 'map');
    box.querySelectorAll('[data-z]').forEach(b => b.onclick = () => { closeBox(); fadeTo(b.dataset.z); });
  }
  function bag() {
    const have = Object.keys(S.bag).filter(k => S.bag[k] > 0);
    showBox(`<div class="isl-name2">가방</div>${have.length ? `<div class="isl-grid">${have.map(k => `<button type="button"><img src="island/item_${k}.webp" alt=""><small>${ITEMS[k].name} ×${S.bag[k]}</small></button>`).join('')}</div>` : '<p class="isl-say">비어 있어. 반짝이는 곳에 가 보면 뭔가 있어.</p>'}<p class="isl-fine">✕ 또는 가방 버튼을 다시 누르면 닫혀</p>`, 'bag');
  }
  function dex() {
    const all = Object.keys(ITEMS);
    showBox(`<div class="isl-name2">도감 ${S.dex.length}/${all.length}</div><div class="isl-grid">${all.map(k => S.dex.includes(k)
      ? `<button><img src="island/item_${k}.webp" alt=""><small>${ITEMS[k].name}</small></button>`
      : `<button class="lock"><span>?</span><small>${ZONES[ITEMS[k].zone].name}</small></button>`).join('')}</div>`, 'dex');
  }
  let tt; function toast(t, k) { const e = root.querySelector('.isl-toast'); e.innerHTML = (k ? `<img src="island/item_${k}.webp" alt="">` : '') + `<span>${t}</span>`; e.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => e.classList.remove('on'), 2200); }

  // ---------- 고르기·열기 ----------
  function pickMember() {
    showBox(`<div class="isl-name2">누구로 섬에 들어갈까?</div><div class="isl-grid four">${ORDER.map(m => `<button data-m="${m}" style="--fc:${MEM[m].fc}"><img src="chibi/${m}_front.webp" alt=""><small>${MEM[m].ko}</small></button>`).join('')}</div>`, 'pick');
    box.querySelectorAll('[data-m]').forEach(b => b.onclick = () => { S.member = b.dataset.m; save(); closeBox(); enterZone(S.zone || 'world'); });
  }
  function open(at) {
    if (!root) build();
    document.querySelectorAll('audio').forEach(a => a.pause()); if (window.__gyPause) window.__gyPause();
    root.classList.add('on'); document.body.classList.add('island'); open_ = true; last = performance.now(); raf = requestAnimationFrame(loop);
    S.zone = at || 'world';
    if (!S.member) { root.classList.add('ovw'); plate.src = WORLD[tallMQ.matches ? 'tall' : 'wide'].src; pan.style.cssText = ''; pickMember(); } else enterZone(S.zone);
  }
  function close() { BGM.stop(); open_ = false; cancelAnimationFrame(raf); closeBox(); root.classList.remove('on'); document.body.classList.remove('island'); }
  window.GYIsland = { open, close, reset() { ['member','bag','dex','fr','gift','zone'].forEach(k => { try { localStorage.removeItem('gy_isl_' + k); } catch (e) {} }); } };
})();
