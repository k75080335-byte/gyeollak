// 결락 · 꽃길 건너기 (GAME 갈래 · 게임 섬 '뽑기 기계' 자리)
// 규칙(12/03 슈 확정): 꽃길 건너기 + 이모티콘 해금 / 멤버 4명 중 한 명 골라서 플레이 / 캐릭터 = v7 치비 승인본
// 조작: 탭·클릭=앞으로 한 칸, 스와이프=방향(좌·우·뒤), 키보드 방향키·WASD
// 지는 조건: 덩굴에 닿음 / 검은 물길에 빠짐 / 연잎을 탄 채 화면 밖으로 떠내려감
// 점수: 앞으로 간 칸 수(m) + 꽃잎 1개당 5점. 기록은 이 브라우저에만 저장
// v15: 섬에서 멤버가 '같이 하자' 하면 그 멤버 기록과 대결(출발선에서 응원, 기록 넘으면 알림, 끝나면 한마디)
(() => {
  const MEM = {
    taejun:   { ko:'문태준', flower:'백합', fc:'#E9E3D3' },
    jinwoo:   { ko:'하진우', flower:'수국', fc:'#7C8FD6' },
    yuseong:  { ko:'채유성', flower:'동백', fc:'#BE1E4A' },
    ryuhyeon: { ko:'채류현', flower:'능소화', fc:'#E8743B' },
  };
  const ORDER = ['taejun','jinwoo','yuseong','ryuhyeon'];
  const first = m => MEM[m].ko.slice(1);
  const BUDDY = {
    taejun:   { win:'잘했다. 진짜로. …다음엔 나도 해 볼게.', lose:'천천히 해도 돼. 다음엔 넘을 거야.' },
    jinwoo:   { win:'어?! 나보다 잘했잖아… 한 판 더! 이번엔 안 져!', lose:'내가 1등~! 한 판 더 할래?' },
    yuseong:  { win:'헐, 넘었네. 한 판만 더. 진짜 한 판만.', lose:'아깝다~ 내 기록은 아직 못 넘었어.' },
    ryuhyeon: { win:'…대단하네. 박수.', lose:'…괜찮아. 다음엔 같이 더 멀리 가자.' },
  };
  let buddy = null, rival = 0, passed = false;
  // 이모티콘 해금 기준(한 판 점수)
  const EMO = [ { k:'smile_a', need:20, name:'웃음' }, { k:'cheer', need:45, name:'만세' }, { k:'wave', need:80, name:'안녕' }, { k:'surprise', need:130, name:'깜짝' } ];
  const store = {
    get(k, d) { try { const v = localStorage.getItem('gy_game_' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem('gy_game_' + k, JSON.stringify(v)); } catch (e) {} },
  };

  const COLS = 9, T = 64, VIEW_ROWS = 12;
  const W = COLS * T, H = VIEW_ROWS * T;
  let root, cv, ctx, ui, member = null, img = {}, raf = 0, state = 'menu';
  let rows, player, cam, score, petals, best, lastT, deadT, hopT, facing, frame, swipe;

  function el(tag, cls, html) { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function loadImg(src) { return new Promise(r => { const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = src; }); }

  function build() {
    root = el('div', 'gm', `
      <div class="gm-box">
        <div class="gm-top"><b>꽃길 건너기</b><span class="gm-score"></span><button class="gm-x" type="button" aria-label="닫기">×</button></div>
        <div class="gm-stage"><canvas width="${W}" height="${H}"></canvas><div class="gm-ui"></div></div>
        <div class="gm-help">탭·클릭 = 앞으로 · 스와이프 = 방향 · 키보드 ← ↑ → ↓</div>
      </div>`);
    document.body.appendChild(root);
    cv = root.querySelector('canvas'); ctx = cv.getContext('2d'); ui = root.querySelector('.gm-ui');
    root.querySelector('.gm-x').onclick = close;
    root.addEventListener('click', e => { if (e.target === root) close(); });
    // 입력
    const st = root.querySelector('.gm-stage');
    st.addEventListener('pointerdown', e => { if (state !== 'play') return; swipe = { x: e.clientX, y: e.clientY, t: performance.now() }; });
    st.addEventListener('pointerup', e => {
      if (state !== 'play' || !swipe) return;
      const dx = e.clientX - swipe.x, dy = e.clientY - swipe.y; swipe = null;
      if (Math.hypot(dx, dy) < 24) return move(0, 1);
      if (Math.abs(dx) > Math.abs(dy)) move(dx > 0 ? 1 : -1, 0); else move(0, dy < 0 ? 1 : -1);
    });
    addEventListener('keydown', e => {
      if (!root.classList.contains('on')) return;
      if (e.key === 'Escape') return close();
      if (state !== 'play') { if (e.key === 'Enter' || e.key === ' ') { if (state === 'over') start(member); } return; }
      const k = e.key.toLowerCase();
      if (k === 'arrowup' || k === 'w') move(0, 1); else if (k === 'arrowdown' || k === 's') move(0, -1);
      else if (k === 'arrowleft' || k === 'a') move(-1, 0); else if (k === 'arrowright' || k === 'd') move(1, 0); else return;
      e.preventDefault();
    });
    document.addEventListener('visibilitychange', () => { if (document.hidden && state === 'play') pause(); });
  }

  // ---------- 화면: 고르기 ----------
  function menu() {
    state = 'menu'; cancelAnimationFrame(raf); drawBackdrop();
    const unl = store.get('emo', {});
    ui.innerHTML = `<div class="gm-panel">
      <h4>누구랑 건널까?</h4>
      <div class="gm-pick">${ORDER.map(m => `<button type="button" data-m="${m}" style="--fc:${MEM[m].fc}">
        <img src="chibi/${m}_front.webp" alt=""><b>${MEM[m].ko}</b><small>${MEM[m].flower} · 이모티콘 ${(unl[m] || []).length}/4</small></button>`).join('')}</div>
      <p class="gm-rule">꽃잎을 모으며 위로. <em>덩굴</em>에 닿거나 <em>검은 물</em>에 빠지면 끝. 물길은 연잎을 밟고 건너.</p>
      <p class="gm-best">최고 기록 ${store.get('best', 0)}</p></div>`;
    ui.querySelectorAll('.gm-pick button').forEach(b => b.onclick = () => start(b.dataset.m));
  }

  // ---------- 맵 ----------
  const rnd = (a, b) => a + Math.random() * (b - a);
  function makeRow(i) {
    if (i < 3) return { type: 'grass', blocks: [], petals: [] };
    const r = Math.random(), lvl = Math.min(1, i / 120);
    if (r < .42 - lvl * .1) {
      const blocks = []; for (let c = 0; c < COLS; c++) if (Math.random() < .14) blocks.push(c);
      const petals = []; for (let c = 0; c < COLS; c++) if (!blocks.includes(c) && Math.random() < .16) petals.push(c);
      return { type: 'grass', blocks, petals };
    }
    const dir = Math.random() < .5 ? -1 : 1;
    if (r < .72) { // 덩굴 길
      const sp = rnd(55, 95) * (1 + lvl * .9) * dir, n = 2 + Math.floor(Math.random() * 2 + lvl * 1.5), len = rnd(1.2, 2.2);
      const movers = []; for (let k = 0; k < n; k++) movers.push({ x: k * (W + 3 * T) / n + rnd(0, T), w: len * T });
      return { type: 'vine', sp, movers };
    }
    // 검은 물길 + 연잎
    const sp = rnd(40, 75) * (1 + lvl * .6) * dir, n = 3 + Math.floor(Math.random() * 2), len = rnd(1.6, 2.8) - lvl * .5;
    const movers = []; for (let k = 0; k < n; k++) movers.push({ x: k * (W + 2 * T) / n + rnd(0, T * .6), w: Math.max(1.1, len) * T });
    return { type: 'water', sp, movers };
  }
  function rowAt(i) { while (rows.length <= i + VIEW_ROWS + 2) rows.push(makeRow(rows.length)); return rows[i]; }

  // ---------- 판 ----------
  function start(m) {
    member = m; rows = []; for (let i = 0; i < 30; i++) rows.push(makeRow(i));
    player = { c: 4, r: 0, x: 4 * T, ride: 0 }; cam = 0; score = 0; petals = 0; deadT = 0; hopT = 0; facing = 0; frame = 0; _max = 0;
    if (buddy === member) buddy = null;
    if (buddy) { const R = store.get('rival', {}); rival = R[buddy] || (R[buddy] = Math.round(rnd(28, 55))); store.set('rival', R); passed = false; }
    root.querySelector('.gm-top b').innerHTML = buddy ? `꽃길 건너기 <span class="gm-buddy"><img src="chibi/${buddy}_cheer.webp" alt="">${first(buddy)}랑 같이 · ${first(buddy)} 기록 ${rival}점</span>` : '꽃길 건너기';
    best = store.get('best', 0); state = 'play'; ui.innerHTML = ''; lastT = performance.now();
    updScore(); cancelAnimationFrame(raf); raf = requestAnimationFrame(tick);
  }
  function move(dc, dr) {
    if (state !== 'play') return;
    const nc = Math.round(player.x / T) + dc, nr = player.r + dr;
    if (nc < 0 || nc >= COLS || nr < 0) return;
    const row = rowAt(nr); if (row.type === 'grass' && row.blocks.includes(nc)) return;
    player.r = nr; player.c = nc; player.x = nc * T; hopT = 1; frame ^= 1;
    if (dc) facing = dc; else facing = 0;
    if (row.type === 'grass') { const pi = row.petals.indexOf(nc); if (pi >= 0) { row.petals.splice(pi, 1); petals++; } }
    score = Math.max(score, 0); updScore();
    if (buddy && !passed && pts() > rival) { passed = true; const f = el('div', 'gm-flash', `${first(buddy)} 기록 넘었다!`); f.style.setProperty('--fc', MEM[buddy].fc); ui.appendChild(f); setTimeout(() => f.remove(), 1700); }
  }
  const pts = () => maxR() + petals * 5;
  let _max = 0; const maxR = () => (_max = Math.max(_max, player.r), _max);
  function updScore() { root.querySelector('.gm-score').textContent = state === 'play' || state === 'over' ? `${maxR()}m · 꽃잎 ${petals} · ${pts()}점` : ''; }
  function pause() { state = 'pause'; ui.innerHTML = `<div class="gm-panel small"><h4>잠깐 멈춤</h4><button class="gm-btn" type="button">이어서</button></div>`;
    ui.querySelector('button').onclick = () => { ui.innerHTML = ''; state = 'play'; lastT = performance.now(); raf = requestAnimationFrame(tick); }; }

  function die(why) {
    if (state !== 'play') return; state = 'over'; deadT = performance.now();
    const p = pts(); if (p > best) store.set('best', p);
    const unl = store.get('emo', {}); const got = new Set(unl[member] || []); const fresh = [];
    EMO.forEach(e => { if (p >= e.need && !got.has(e.k)) { got.add(e.k); fresh.push(e); } });
    unl[member] = [...got]; store.set('emo', unl);
    setTimeout(() => over(why, p, fresh, unl[member]), 650);
  }
  function over(why, p, fresh, have) {
    const M = MEM[member];
    ui.innerHTML = `<div class="gm-panel" style="--fc:${M.fc}">
      <h4>${why}</h4><p class="gm-big">${p}점</p><p class="gm-best">${maxR()}m · 꽃잎 ${petals}${p > best ? ' · <b>최고 기록!</b>' : ''}</p>
      ${fresh.length ? `<p class="gm-new">이모티콘 해금 · ${fresh.map(e => e.name).join(', ')}</p>` : ''}
      <div class="gm-emo">${EMO.map(e => have.includes(e.k)
        ? `<figure><img src="chibi/${member}_${e.k}.webp" alt=""><figcaption>${e.name}</figcaption></figure>`
        : `<figure class="lock"><span>${e.need}점</span><figcaption>${e.name}</figcaption></figure>`).join('')}</div>
      ${buddy ? (() => { const won = p > rival, line = won ? BUDDY[buddy].win : BUDDY[buddy].lose, R = store.get('rival', {});
        if (won) { R[buddy] = p + Math.round(rnd(3, 12)); store.set('rival', R); } // 친구도 연습해서 기록이 올라감
        return `<div class="gm-vs"><img src="chibi/${buddy}_${won ? 'surprise' : 'cheer'}.webp" alt=""><p><b>${first(buddy)}</b> ${line}<small>나 ${p}점 · ${first(buddy)} ${rival}점${won ? ` → 다음 판 ${first(buddy)} 목표 ${R[buddy]}점` : ''}</small></p></div>`; })() : ''}
      <div class="gm-row"><button class="gm-btn" type="button" data-a="again">다시</button><button class="gm-btn ghost" type="button" data-a="pick">멤버 바꾸기</button></div></div>`;
    ui.querySelector('[data-a=again]').onclick = () => start(member);
    if (buddy) { const R = store.get('rival', {}); rival = R[buddy] || rival; }
    ui.querySelector('[data-a=pick]').onclick = () => { buddy = null; menu(); };
    updScore();
  }

  // ---------- 루프 ----------
  function tick(now) {
    const dt = Math.min(.05, (now - lastT) / 1000); lastT = now;
    if (state === 'play' || state === 'over') step(dt);
    draw(now);
    if (state === 'play' || (state === 'over' && now - deadT < 700)) raf = requestAnimationFrame(tick);
  }
  function step(dt) {
    const top = Math.floor(cam / T) + VIEW_ROWS + 2;
    for (let i = Math.max(0, Math.floor(cam / T) - 2); i < top; i++) {
      const row = rowAt(i); if (!row.movers) continue;
      row.movers.forEach(m => { m.x += row.sp * dt; const span = W + 3 * T; if (row.sp > 0 && m.x > W + T) m.x -= span; if (row.sp < 0 && m.x + m.w < -T) m.x += span; });
    }
    if (state !== 'play') return;
    hopT = Math.max(0, hopT - dt * 7);
    const row = rowAt(player.r), px = player.x + T / 2;
    if (row.type === 'vine') { if (row.movers.some(m => px > m.x + 8 && px < m.x + m.w - 8)) return die('덩굴에 걸렸어'); }
    if (row.type === 'water') {
      const pad = row.movers.find(m => px > m.x + 4 && px < m.x + m.w - 4);
      if (!pad) return die('검은 물에 빠졌어');
      player.x += row.sp * dt; if (player.x < -T * .4 || player.x > W - T * .6) return die('물살에 떠내려갔어');
    } else player.x += (Math.round(player.x / T) * T - player.x) * Math.min(1, dt * 18);
    // 카메라: 플레이어를 아래 1/3에 둔다
    const want = Math.max(0, (player.r - 3) * T); cam += (want - cam) * Math.min(1, dt * 6);
  }

  // ---------- 그리기 (타일은 코드로, 캐릭터는 승인 치비) ----------
  const COL = { grass: ['#BFE3CC', '#B2DABF'], block: '#5E8F6B', blockTop: '#79A986', vine: '#7A6650', vineLine: '#6A5743', water: '#1A2230', water2: '#222D3E', pad: '#4E8B5A', padHi: '#6FAE7A', root: '#2F3B22', thorn: '#4A5A33' };
  const sy = r => H - T - (r * T - cam); // 행 r의 화면 y
  function drawBackdrop() { ctx.fillStyle = '#D7DDE3'; ctx.fillRect(0, 0, W, H); }
  function flowerAt(x, y, s, c) {
    ctx.save(); ctx.translate(x, y); ctx.fillStyle = c;
    for (let k = 0; k < 5; k++) { ctx.rotate(Math.PI * 2 / 5); ctx.beginPath(); ctx.ellipse(0, -s * .55, s * .32, s * .5, 0, 0, Math.PI * 2); ctx.fill(); }
    ctx.fillStyle = '#F6E7A8'; ctx.beginPath(); ctx.arc(0, 0, s * .22, 0, Math.PI * 2); ctx.fill(); ctx.restore();
  }
  function draw(now) {
    ctx.clearRect(0, 0, W, H);
    const r0 = Math.max(0, Math.floor(cam / T) - 1), r1 = r0 + VIEW_ROWS + 2;
    for (let i = r0; i < r1; i++) {
      const row = rowAt(i), y = sy(i);
      if (row.type === 'grass') {
        for (let c = 0; c < COLS; c++) { ctx.fillStyle = COL.grass[(c + i) % 2]; ctx.fillRect(c * T, y, T, T); }
        row.blocks.forEach(c => { ctx.fillStyle = COL.block; roundRect(c * T + 6, y + 10, T - 12, T - 14, 14); ctx.fillStyle = COL.blockTop; roundRect(c * T + 10, y + 8, T - 20, T * .45, 12);
          flowerAt(c * T + T * .5, y + 18, 6, '#F3B6C2'); });
        row.petals.forEach(c => flowerAt(c * T + T / 2, y + T / 2 + Math.sin(now / 300 + c) * 2, 11, MEM[member].fc));
      } else if (row.type === 'vine') {
        ctx.fillStyle = COL.vine; ctx.fillRect(0, y, W, T);
        ctx.strokeStyle = COL.vineLine; ctx.lineWidth = 2; ctx.setLineDash([10, 12]); ctx.beginPath(); ctx.moveTo(0, y + T / 2); ctx.lineTo(W, y + T / 2); ctx.stroke(); ctx.setLineDash([]);
        row.movers.forEach(m => drawVine(m.x, y, m.w, row.sp > 0, now));
      } else {
        const g = ctx.createLinearGradient(0, y, 0, y + T); g.addColorStop(0, COL.water2); g.addColorStop(1, COL.water); ctx.fillStyle = g; ctx.fillRect(0, y, W, T);
        ctx.strokeStyle = 'rgba(176,194,211,.18)'; ctx.lineWidth = 1.5;
        for (let k = 0; k < 6; k++) { const xx = ((k * 110 + now / 30 * Math.sign(row.sp)) % (W + 60) + W + 60) % (W + 60) - 30; ctx.beginPath(); ctx.moveTo(xx, y + 20 + k % 3 * 12); ctx.quadraticCurveTo(xx + 12, y + 14 + k % 3 * 12, xx + 24, y + 20 + k % 3 * 12); ctx.stroke(); }
        row.movers.forEach(m => drawPads(m.x, y, m.w));
      }
    }
    if (buddy && (state === 'play' || state === 'over' || state === 'pause')) drawBuddy(now);
    if (state === 'play' || state === 'over' || state === 'pause') drawPlayer(now);
  }
  function roundRect(x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); ctx.fill(); }
  function drawVine(x, y, w, right, now) {
    ctx.fillStyle = COL.root; roundRect(x, y + 16, w, T - 32, 16);
    ctx.fillStyle = COL.thorn; for (let k = 10; k < w - 6; k += 16) { ctx.beginPath(); ctx.moveTo(x + k, y + 17); ctx.lineTo(x + k + 5, y + 7 + Math.sin(now / 200 + k) * 2); ctx.lineTo(x + k + 10, y + 17); ctx.fill(); ctx.beginPath(); ctx.moveTo(x + k, y + T - 17); ctx.lineTo(x + k + 5, y + T - 7); ctx.lineTo(x + k + 10, y + T - 17); ctx.fill(); }
    flowerAt(right ? x + w - 10 : x + 10, y + T / 2, 8, '#C8496A');
  }
  function drawPads(x, y, w) {
    const n = Math.max(1, Math.round(w / T));
    for (let k = 0; k < n; k++) { const cx = x + (k + .5) * (w / n), cy = y + T / 2;
      ctx.fillStyle = COL.pad; ctx.beginPath(); ctx.ellipse(cx, cy, w / n / 2 - 3, T / 2 - 9, 0, .25, Math.PI * 2 - .05); ctx.lineTo(cx, cy); ctx.fill();
      ctx.fillStyle = COL.padHi; ctx.beginPath(); ctx.ellipse(cx - 6, cy - 6, w / n / 5, T / 8, -.4, 0, Math.PI * 2); ctx.fill(); }
  }
  function drawBuddy(now) {
    const y = sy(0); if (y > H + T) return;
    const im = img[buddy + '_' + (Math.floor(now / 420) % 2 ? 'cheer' : 'front')] || img[buddy + '_front']; if (!im) return;
    const h = T * 1.3, w = h * im.width / im.height, jump = Math.abs(Math.sin(now / 260)) * 6, x = 7 * T + T / 2;
    ctx.fillStyle = 'rgba(30,40,55,.2)'; ctx.beginPath(); ctx.ellipse(x, y + T - 8, 16, 5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.drawImage(im, x - w / 2, y + T - 6 - h - jump, w, h);
  }
  function drawPlayer(now) {
    const dead = state === 'over', y = sy(player.r), x = player.x;
    const key = dead ? 'surprise' : facing ? (frame ? 'walk_f1' : 'walk_f2') : (hopT > 0 ? (frame ? 'walk_f1' : 'walk_f2') : 'front');
    const im = img[member + '_' + key] || img[member + '_front']; if (!im) return;
    const h = T * 1.45, w = h * im.width / im.height, jump = Math.sin(hopT * Math.PI) * 14;
    ctx.save();
    // 그림자(코드로)
    ctx.fillStyle = 'rgba(30,40,55,.22)'; ctx.beginPath(); ctx.ellipse(x + T / 2, y + T - 8, 18, 6, 0, 0, Math.PI * 2); ctx.fill();
    ctx.translate(x + T / 2, y + T - 6 - jump);
    if (facing > 0 && !dead) ctx.scale(-1, 1); // 왼쪽 보는 그림을 뒤집어 오른쪽
    if (dead) ctx.globalAlpha = .85;
    ctx.drawImage(im, -w / 2, -h, w, h); ctx.restore();
  }

  // ---------- 열기·닫기 ----------
  async function open(pick, withM) {
    if (!root) build();
    buddy = withM && MEM[withM] && withM !== pick ? withM : null;
    // 사이트 음악 끄기(게임과 겹치지 않게)
    document.querySelectorAll('audio').forEach(a => a.pause()); if (window.__gyPause) window.__gyPause();
    root.classList.add('on'); document.body.classList.add('gaming');
    if (window.GYBgm) GYBgm.play('tvgame');
    if (!img.loaded) {
      const ks = ['front', 'walk_f1', 'walk_f2', 'surprise', 'cheer'];
      await Promise.all(ORDER.flatMap(m => ks.map(k => loadImg(`chibi/${m}_${k}.webp`).then(i => { img[m + '_' + k] = i; }))));
      img.loaded = true;
    }
    if (pick && MEM[pick]) start(pick); else menu();
  }
  function close() { if (!root) return; state = 'menu'; cancelAnimationFrame(raf); root.classList.remove('on'); document.body.classList.remove('gaming'); if (window.GYBgm) GYBgm.stop(); dispatchEvent(new Event('gy-game-close')); }
  window.GYGame = { open, close };
})();
