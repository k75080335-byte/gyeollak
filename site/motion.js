// 결락 v14 · 모션 레이어 — 장면 그림 위에서 젤리·물·음표·세탁기·우주선이 계속 움직이게
// data.js 컷의 fx:[...] 를 읽어 장면마다 한 번 만들고, 보이는 장면만 움직인다.
// 그림은 전부 기존 승인 에셋(젤리 턴어라운드·R1 카트·B20 우주선·키링 누끼·비눗방울) — 새로 그린 캐릭터 없음
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const portrait = () => innerWidth / innerHeight < 1;
  const R = (a, b) => a + Math.random() * (b - a);
  const reg = new Map();          // section → {c, box, items:[fx]}
  let lastActive = new Set();

  const J = { bear:'j_bear', fox:'j_fox', leo:'j_leo', dog:'j_dog' };
  const JNAME = { bear:'태준', fox:'유성', leo:'류현', dog:'진우' };
  const LINES = {
    bear:['쾅쾅은 내 담당이야.', '천천히 와, 기다릴게.', '물 아래도 하늘이 있어.'],
    fox:['꽃잎 떨어지는 거 봤어?', '형 어디 갔지?', '여기 반짝반짝해!'],
    leo:['…여기 조용해서 좋다.', '물소리 좋아.', '가까이 와도 돼. 조금만.'],
    dog:['같이 놀자!', '저기 비눗방울!', '나 먼저 간다~'],
  };
  const SETS = {
    hub: [ {w:'bear', x:31, y:97, h:13, mo:[40,93,6.5]}, {w:'fox', x:39, y:98.5, h:12.5, mo:[45.5,94.5,6]}, {w:'leo', x:61, y:98.5, h:12.5, mo:[54.5,94.5,6], wander:1}, {w:'dog', x:69, y:97, h:12, mo:[60,93,6]} ],
    w7:  [ {w:'bear', x:30, y:86, h:17, mo:[22,88,9]}, {w:'fox', x:43, y:88, h:16, mo:[40,90,8.5], wander:1}, {w:'leo', x:57, y:88, h:16, mo:[60,90,8.5]}, {w:'dog', x:70, y:86, h:15, mo:[78,88,8]} ],
  };
  const el = (tag, cls, html) => { const d = document.createElement(tag); if (cls) d.className = cls; if (html) d.innerHTML = html; return d; };

  // ---------- 효과 정의 ----------
  const FX = {
    // 젤리 4인: 숨쉬기 · 깡총 · 누르면 말랑, 세 번 누르면 휘리릭 물보라 퇴장
    jellies(box, o, c) {
      const list = SETS[o.at] || [];
      const items = list.map((a, i) => {
        const b = el('button', 'jelly'); b.type = 'button'; b.setAttribute('aria-label', JNAME[a.w] + ' 젤리');
        b.innerHTML = `<img src="sprites/${J[a.w]}_front.webp" alt=""><span class="say"></span>`;
        box.appendChild(b);
        const st = { b, a, img: b.firstChild, say: b.querySelector('.say'), taps: 0, gone: 0, hop: R(2, 6), ph: R(0, 6), wx: 0, dir: 1 };
        b.onclick = e => { e.stopPropagation(); poke(st, box); };
        return st;
      });
      return {
        tick(now, dt) {
          const mo = portrait();
          items.forEach(st => {
            const [x, y, h] = mo ? st.a.mo : [st.a.x, st.a.y, st.a.h];
            if (st.gone > 0) { st.gone -= dt; if (st.gone <= 0) { st.b.classList.remove('whirl'); st.b.classList.add('back'); setTimeout(() => st.b.classList.remove('back'), 600); } }
            st.hop -= dt; if (st.hop < 0 && !st.gone) { st.hop = R(3.5, 7); st.b.classList.remove('hop'); void st.b.offsetWidth; st.b.classList.add('hop'); }
            if (st.a.wander && !st.gone) { // 옆으로 왔다 갔다 (옆모습)
              st.wx += st.dir * dt * 2.2; if (Math.abs(st.wx) > 5) { st.dir *= -1; }
              const walking = Math.abs(Math.sin(now / 2600 + st.ph)) > .35;
              st.img.src = `sprites/${J[st.a.w]}_${walking ? 'side' : 'front'}.webp`;
              st.img.style.transform = walking && st.dir < 0 ? 'scaleX(-1)' : '';
              if (!walking) st.wx -= st.dir * dt * 2.2;
            }
            Object.assign(st.b.style, { left: (x + st.wx) + '%', top: y + '%', height: h + '%' });
            st.b.style.zIndex = Math.round(y);
          });
        }
      };
    },
    // 분수: 물줄기 물방울이 포물선으로 떨어지고 수반에 파문
    fountain(box) {
      const drops = [];
      for (let i = 0; i < (portrait() ? 18 : 30); i++) {
        const d = el('i', 'drop'); box.appendChild(d);
        drops.push({ d, ph: Math.random(), side: i % 2 ? 1 : -1, sp: R(.55, .95), reach: R(8, 15), s: R(.35, .8) });
      }
      const rip = ring(box, { x0: 37, x1: 61, y0: 77, y1: 81, n: 3, size: 5 });
      return { tick(now, dt) {
        drops.forEach(o => { o.ph = (o.ph + dt * o.sp * .6) % 1; const t = o.ph;
          const x = 49 + o.side * o.reach * t, y = 45 - 14 * t + 46 * t * t;
          Object.assign(o.d.style, { left: x + '%', top: y + '%', opacity: t < .08 ? t / .08 : t > .9 ? (1 - t) / .1 : 1, transform: `translate(-50%,-50%) scale(${o.s})` }); });
        rip.tick(now, dt);
      } };
    },
    ripple(box) { return ring(box, { x0: 10, x1: 90, y0: 62, y1: 95, n: 4, size: 9 }); },
    // 역류 터널: 물방울이 가운데에서 바깥으로 쏟아져 나옴
    rush(box) {
      const ps = []; for (let i = 0; i < (portrait() ? 16 : 28); i++) { const d = el('img', 'bubp'); d.src = `bubbles/float/bubble_0${1 + i % 8}.webp`; box.appendChild(d); ps.push({ d, ph: Math.random(), a: R(0, 6.28), sp: R(.35, .7) }); }
      return { tick(now, dt) { ps.forEach(o => { o.ph = (o.ph + dt * o.sp) % 1; if (o.ph < dt * o.sp) o.a = R(0, 6.28); const t = o.ph, r = 4 + 70 * t * t;
        Object.assign(o.d.style, { left: (50 + Math.cos(o.a) * r) + '%', top: (45 + Math.sin(o.a) * r * .6) + '%', width: (1 + 7 * t) + '%', opacity: t < .1 ? t * 10 : 1 - t }); }); } };
    },
    // 물보라 착지: 들어올 때 물이 화면 가까이 확 튐
    splash(box) {
      const ps = []; for (let i = 0; i < (portrait() ? 22 : 40); i++) { const d = el('img', 'bubp'); d.src = `bubbles/float/bubble_0${1 + i % 8}.webp`; box.appendChild(d); ps.push({ d }); }
      const flash = el('div', 'fxflash'); box.appendChild(flash);
      let t0 = -10, fired = false;
      const fire = now => { t0 = now; ps.forEach(o => { o.vx = R(-60, 60); o.vy = R(-95, -40); o.s = R(1.5, 6); o.x = 50 + R(-12, 12); }); flash.classList.remove('on'); void flash.offsetWidth; flash.classList.add('on'); };
      return { enter(now) { if (!fired || now - t0 > 6000) { fired = true; fire(now); } }, tick(now) {
        const t = (now - t0) / 1000; if (t > 6) fire(now);
        ps.forEach(o => { const vis = t < 1.6; o.d.style.opacity = vis ? Math.max(0, 1 - t / 1.6) : 0; if (!vis) return;
          Object.assign(o.d.style, { left: (o.x + o.vx * t * .5) + '%', top: (96 + o.vy * t + 70 * t * t) + '%', width: o.s + '%' }); }); } };
    },
    // 빨래방: 세탁기 통이 그림 그대로 빙글빙글 (원형 마스크 + 회전)
    drums(box, o, c) {
      const list = o.list || [[8, 54, 8.6, 5], [24.5, 54, 6.2, -4], [37.6, 53, 4.6, 3.4], [47.3, 51, 3.5, -3]];
      const ds = list.map(([x, y, r, sp]) => { const d = el('div', 'drum'); box.appendChild(d); return { d, x, y, r, sp, a: R(0, 360) }; });
      return { layout(pw, ph) { ds.forEach(o => { const s = 2 * o.r / 100 * pw, L = o.x / 100 * pw - s / 2, T = o.y / 100 * ph - s / 2;
          Object.assign(o.d.style, { width: s + 'px', height: s + 'px', left: L + 'px', top: T + 'px', backgroundImage: `url(assets/pc/${c.id}.webp)`, backgroundSize: `${pw}px ${ph}px`, backgroundPosition: `${-L}px ${-T}px` }); o.L = L; o.T = T; }); },
        tick(now, dt) { ds.forEach(o => { o.a += dt * 360 / o.sp; o.d.style.transform = `rotate(${o.a}deg)`; }); } };
    },
    // 오락실: 태준 곰이 게임기를 쾅쾅 — 곰·게임기 부분만 잘라서 흔듦
    bang(box, o, c) {
      const bear = el('div', 'crop'), mach = el('div', 'crop'), scr = el('div', 'scrflash'), pow = el('span', 'pow', '쾅!');
      box.append(mach, scr, bear, pow);
      const rects = { bear: [8, 30, 25, 60], mach: [0, 2, 17.5, 90] };
      let T = 0;
      return { layout(pw, ph) { [[bear, rects.bear], [mach, rects.mach]].forEach(([d, [x, y, w, h]]) => {
          const L = x / 100 * pw, Tp = y / 100 * ph; Object.assign(d.style, { left: L + 'px', top: Tp + 'px', width: w / 100 * pw + 'px', height: h / 100 * ph + 'px', backgroundImage: `url(assets/pc/${c.id}.webp)`, backgroundSize: `${pw}px ${ph}px`, backgroundPosition: `${-L}px ${-Tp}px` }); });
          Object.assign(scr.style, { left: '2%', top: '9%', width: '13%', height: '25%' }); Object.assign(pow.style, { left: '20%', top: '26%' }); },
        tick(now, dt) { T += dt; const p = (T % .62) / .62; // 0.62초마다 한 번
          const up = p < .55 ? Math.sin(p / .55 * Math.PI / 2) : 1 - (p - .55) / .1, hit = p > .55 && p < .7;
          bear.style.transform = `translateY(${hit ? 1.2 : -2.4 * Math.max(0, up)}%) rotate(${hit ? 1.5 : -3 * Math.max(0, up)}deg)`;
          mach.style.transform = hit ? `translate(${R(-.5, .5)}%, ${R(-.3, .3)}%)` : '';
          scr.style.opacity = hit ? .75 : Math.max(0, (+scr.style.opacity || 0) - dt * 3);
          pow.style.opacity = hit ? 1 : Math.max(0, (+pow.style.opacity || 0) - dt * 2.5); pow.style.transform = `translate(-50%,-50%) scale(${hit ? 1.15 : 1})`; } };
    },
    // 굿즈샵: 젤리들이 카트 밀고 가로질러 감 (R1 누끼)
    carts(box) {
      const g = el('img', 'cartspr'); g.src = 'sprites/cart_group.webp'; const p = el('img', 'cartspr'); p.src = 'sprites/cart_pair.webp'; box.append(g, p);
      let t = 2;
      return { tick(now, dt) { t += dt; const cyc = 13, u = (t % cyc) / cyc;
        const xg = -48 + u * 175, xp = xg - 34, bob = Math.abs(Math.sin(now / 170)) * .6;
        Object.assign(g.style, { left: xg + '%', bottom: (1 + bob) + '%', height: '46%' });
        Object.assign(p.style, { left: xp + '%', bottom: (1.5 + Math.abs(Math.sin(now / 140 + 1)) * 1.2) + '%', height: '30%' }); } };
    },
    // 회전목마: 젤리 4인이 키링·CD를 안고 같이 빙글빙글 (2.5D 궤도)
    carousel(box) {
      const who = ['bear', 'fox', 'leo', 'dog'], goods = ['k_discA', 'k_charms', 'k_discB', 'k_discA'];
      const rs = who.map((w, i) => { const d = el('div', 'rider'); d.innerHTML = `<img class="rj" src="sprites/${J[w]}_side.webp" alt=""><img class="rg" src="sprites/${goods[i]}.webp" alt="">`; box.appendChild(d); return { d, w, i }; });
      let th = 0;
      return { tick(now, dt) { th += dt * 2 * Math.PI / 15;
        rs.forEach(o => { const a = th + o.i * Math.PI / 2, dep = Math.cos(a), x = 52 + 21 * Math.sin(a), y = 60 + 3.5 * dep - 1.4 * Math.sin(2 * a + o.i),
          k = .7 + .3 * (dep + 1) / 2, op = dep < -.25 ? 0 : dep < .1 ? (dep + .25) / .35 : 1;
          Object.assign(o.d.style, { left: x + '%', top: y + '%', height: (15.5 * k) + '%', opacity: op, zIndex: Math.round(50 + dep * 40) });
          o.d.firstChild.style.transform = dep > 0 ? '' : 'scaleX(-1)'; }); } };
    },
    // 우주선: 제자리에서 둥실 → 다음 장면으로 넘어갈 때 정거장 쪽으로 날아감
    ship(box) {
      const s = el('img', 'shipspr'); s.src = 'sprites/ship.webp'; box.appendChild(s);
      return { tick(now, dt, st) { const go = st && st.out ? st.t : 0, e = go * go;
        const x = 12.5 + e * 50, y = 24.3 + Math.sin(now / 900) * 1.2 + e * 14, sc = 1 - e * .85;
        Object.assign(s.style, { left: x + '%', top: y + '%', width: '38.75%', transform: `scale(${sc}) rotate(${Math.sin(now / 1300) * 1.2 - e * 8}deg)`, transformOrigin: '30% 40%' }); } };
    },
    // 음표: 크기와 깊이가 다른 유리 음표가 둥둥
    notes(box, o) {
      const n = o.n || 8, ns = [];
      for (let i = 0; i < n; i++) { const d = el('img', 'note'); d.src = `sprites/note_${1 + i % 5}.webp`; box.appendChild(d);
        const it = { d, ph: Math.random(), sp: R(.06, .1), x: R(12, 88), s: R(7, 12.5), sw: R(1.5, 4), rot: R(-14, 14) }; ns.push(it);
        d.onpointerdown = e => { e.stopPropagation(); d.classList.remove('popn'); void d.offsetWidth; d.classList.add('popn'); setTimeout(() => { d.classList.remove('popn'); it.ph = 0; it.x = R(12, 88); }, 450); }; }
      return { burst() { ns.forEach(it => { it.ph = R(0, .2); it.x = R(20, 80); }); },
        tick(now, dt) { ns.forEach(it => { it.ph += dt * it.sp; if (it.ph > 1) { it.ph = 0; it.x = R(12, 88); } const t = it.ph;
          Object.assign(it.d.style, { left: (it.x + Math.sin(now / 1500 + it.x) * it.sw) + '%', top: (88 - 78 * t) + '%', height: it.s + '%', opacity: t < .12 ? t / .12 : t > .82 ? (1 - t) / .18 : .95,
            transform: `translate(-50%,-50%) rotate(${it.rot + Math.sin(now / 1100 + it.x) * 8}deg)` }); }); } };
    },
    // 조각상 주변: 빛 알갱이가 천천히 떠오름 (얼굴은 그대로)
    motes(box, o) {
      const ms = []; for (let i = 0; i < (portrait() ? 12 : 22); i++) { const d = el('i', 'mote'); d.style.setProperty('--mc', o.c || '#fff'); box.appendChild(d); ms.push({ d, ph: Math.random(), x: R(5, 95), sp: R(.03, .07), s: R(.4, 1.1) }); }
      const sweep = el('div', 'sweep'); box.appendChild(sweep);
      return { tick(now, dt) { ms.forEach(m => { m.ph += dt * m.sp; if (m.ph > 1) { m.ph = 0; m.x = R(5, 95); } const t = m.ph;
        Object.assign(m.d.style, { left: (m.x + Math.sin(now / 2000 + m.x) * 2) + '%', top: (95 - 85 * t) + '%', opacity: Math.sin(t * Math.PI) * .9, transform: `scale(${m.s})` }); }); } };
    },
    // 뽑기: 쏟아진 젤리 더미가 들썩
    shakeAll(box, o, c, sec) {
      const plate = sec.querySelector('img.plate'); let T = 0;
      return { tick(now, dt) { T += dt; const p = T % 3.2; plate.style.translate = p < .5 ? `${Math.sin(p * 60) * 3 * (1 - p * 2)}px ${Math.cos(p * 50) * 2 * (1 - p * 2)}px` : ''; },
        stop() { plate.style.translate = ''; } };
    },
  };

  // 파문(물 위 고리) 공용
  function ring(box, { x0, x1, y0, y1, n, size }) {
    const rs = []; for (let i = 0; i < n; i++) { const d = el('i', 'ripple'); box.appendChild(d); rs.push({ d, ph: i / n, x: R(x0, x1), y: R(y0, y1) }); }
    return { tick(now, dt) { rs.forEach(r => { r.ph += dt / 2.8; if (r.ph > 1) { r.ph = 0; r.x = R(x0, x1); r.y = R(y0, y1); } const t = r.ph;
      Object.assign(r.d.style, { left: r.x + '%', top: r.y + '%', width: (size * (.2 + t)) + '%', opacity: (1 - t) * .8 }); }); } };
  }

  // 젤리 누르기: 말랑 → 세 번째면 휘리릭 물보라 퇴장
  function poke(st, box) {
    if (st.gone > 0) return;
    st.taps++; const L = LINES[st.a.w];
    if (st.taps % 3 === 0) {
      st.b.classList.add('whirl'); st.gone = 3.2; splashAt(box, st.b);
      st.say.textContent = '휘리릭~'; st.b.classList.add('talk'); setTimeout(() => st.b.classList.remove('talk'), 900); return;
    }
    st.b.classList.remove('squish'); void st.b.offsetWidth; st.b.classList.add('squish');
    st.say.textContent = L[st.taps % L.length]; st.b.classList.add('talk'); clearTimeout(st.tt); st.tt = setTimeout(() => st.b.classList.remove('talk'), 2200);
  }
  function splashAt(box, b) {
    const x = parseFloat(b.style.left), y = parseFloat(b.style.top) - parseFloat(b.style.height) * .4;
    for (let i = 0; i < 14; i++) { const d = el('img', 'bubp spl'); d.src = `bubbles/pop/pop_0${1 + i % 6}.webp`; box.appendChild(d);
      const a = R(0, 6.28), r = R(3, 9); Object.assign(d.style, { left: x + '%', top: y + '%', width: R(2, 4) + '%' });
      d.animate([{ transform: 'translate(-50%,-50%) scale(.4)', opacity: 1 }, { transform: `translate(calc(-50% + ${Math.cos(a) * r}vw), calc(-50% + ${Math.sin(a) * r * .7}vh)) scale(1.2)`, opacity: 0 }], { duration: 900, easing: 'cubic-bezier(.2,.7,.3,1)' }).onfinish = () => d.remove(); }
  }

  // ---------- 장면 등록 ----------
  function init(TRACKS, L, hasMo) {
    Object.entries(TRACKS).forEach(([tk, T]) => T.cuts.forEach((c, i) => {
      const sec = L(tk, i), cam = sec.querySelector('.cam');
      if (c.vid) { const v = el('video', 'plate vid'); v.muted = true; v.playsInline = true; v.loop = !c.once; v.preload = 'none'; v.setAttribute('muted', ''); v.setAttribute('playsinline', '');
        v.poster = `assets/${portrait() && hasMo.has(c.id) ? 'mo' : 'pc'}/${c.id}.webp`; v.dataset.pc = `clips/${c.vid}_pc.mp4`; v.dataset.mo = `clips/${c.vid}_mo.mp4`; cam.insertBefore(v, cam.querySelector('.veil')); reg.set(sec, { c, vid: v, items: [] }); }
      if (!c.fx) return;
      c._mo = hasMo.has(c.id);
      const box = el('div', 'fx'); cam.insertBefore(box, cam.querySelector('.veil'));
      const r = reg.get(sec) || { c, items: [] }; r.box = box;
      r.items = c.fx.map(o => FX[o.k] ? FX[o.k](box, o, c, sec) : null).filter(Boolean);
      reg.set(sec, r);
    }));
  }
  function layout(sec, pw, ph, left, top) {
    const r = reg.get(sec); if (!r || !r.box) return;
    Object.assign(r.box.style, { left: left + 'px', top: top + 'px', width: pw + 'px', height: ph + 'px' });
    if (r._pw !== pw || r._ph !== ph) { r._pw = pw; r._ph = ph; r.items.forEach(it => it.layout && it.layout(pw, ph)); }
  }
  let lastT = 0;
  // a = 지금 장면, b = 넘어가는 중인 다음 장면, t = 넘어간 정도
  function frame(now, a, b, t) {
    const dt = Math.min(.05, lastT ? (now - lastT) / 1000 : .016); lastT = now;
    const act = new Set([a, b].filter(Boolean));
    lastActive.forEach(s => { if (!act.has(s)) { const r = reg.get(s); if (!r) return; r.items.forEach(it => it.stop && it.stop()); if (r.vid) r.vid.pause(); r.on = false; } });
    act.forEach(s => { const r = reg.get(s); if (!r) return;
      if (r.vid) { const src = portrait() ? r.vid.dataset.mo : r.vid.dataset.pc; if (r.vid.dataset.cur !== src) { r.vid.dataset.cur = src; r.vid.src = src; }
        if (!r.on && r.c.once) { try { r.vid.currentTime = 0; } catch (e) {} } // 한 번 재생: 들어올 때마다 처음부터, 끝나면 마지막 장면에서 멈춤
        if (r.vid.paused && !(r.c.once && r.vid.ended)) r.vid.play().catch(() => {}); }
      if (!r.on) { r.on = true; r.items.forEach(it => it.enter && it.enter(now)); }
      if (reduce) return;
      const st = s === a ? { out: !!b, t } : { out: false, t: 0 };
      r.items.forEach(it => it.tick && it.tick(now, dt, st)); });
    lastActive = act;
    follow.tick(now, dt);
  }
  function burst(sec) { const r = reg.get(sec); if (r) r.items.forEach(it => it.burst && it.burst()); }

  // ---------- 따라다니는 곰돌이 (태준 젤리) ----------
  const follow = (() => {
    const f = el('button', 'follower'); f.type = 'button'; f.setAttribute('aria-label', '따라오는 태준 곰');
    f.innerHTML = '<img src="sprites/j_bear_front.webp" alt=""><span class="say"></span>';
    let on = false, x = innerWidth * .15, y = innerHeight * .8, tx = x, ty = y, still = 0, face = 1, sayT;
    const img = () => f.firstChild;
    addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { tx = e.clientX - 70; ty = e.clientY + 40; } }, { passive: true });
    f.onclick = e => { e.stopPropagation(); f.classList.remove('hop'); void f.offsetWidth; f.classList.add('hop');
      const s = f.querySelector('.say'); s.textContent = ['따라갈게!', '천천히 가~', '나 여기 있어!', '쾅쾅 하러 갈래?'][Math.floor(Math.random() * 4)];
      f.classList.add('talk'); clearTimeout(sayT); sayT = setTimeout(() => f.classList.remove('talk'), 1800); };
    if (document.body) document.body.appendChild(f); else document.addEventListener('DOMContentLoaded', () => document.body.appendChild(f));
    let lastSY = scrollY;
    return {
      set(v) { if (v === on) return; on = v; f.classList.toggle('on', v); },
      tick(now, dt) {
        if (!on) return;
        const touch = matchMedia('(hover: none)').matches;
        if (touch) { const vy = scrollY - lastSY; lastSY = scrollY; tx = 14; ty = innerHeight - 150 - Math.abs(Math.sin(now / 220)) * (Math.abs(vy) > 1 ? 10 : 0); still = Math.abs(vy) > 1 ? 0 : still + dt; }
        tx = Math.max(10, Math.min(innerWidth - 90, tx)); ty = Math.max(70, Math.min(innerHeight - 110, ty));
        const dx = tx - x, dy = ty - y, d = Math.hypot(dx, dy);
        if (!touch) { if (d > 6) { x += dx * Math.min(1, dt * 2.6); y += dy * Math.min(1, dt * 2.6); still = 0; if (Math.abs(dx) > 2) face = dx > 0 ? 1 : -1; } else still += dt; }
        else { x = tx; y = ty; }
        const walking = still < .25 && (touch ? false : d > 6);
        const want = walking ? 'side' : 'front'; if (f.dataset.pose !== want) { f.dataset.pose = want; img().src = `sprites/j_bear_${want}.webp`; }
        img().style.transform = walking && face < 0 ? 'scaleX(-1)' : '';
        const bob = walking ? -Math.abs(Math.sin(now / 130)) * 6 : 0;
        f.style.transform = `translate(${x}px, ${y + bob}px)`;
      }
    };
  })();

  window.GYMotion = { init, layout, frame, burst, follow };
})();
