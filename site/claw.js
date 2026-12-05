// 결락 · 인형뽑기 (GAME 갈래 gm3 오락실 전경 · 슈 12/05 13:13 "인형뽑기 이런게 있어야")
// 규칙: 집게가 좌우로 왔다갔다 → 탭·클릭·스페이스로 내리기 → 젤리 중심에 가까울수록 잘 잡힘 → 왼쪽 아래 구멍에 떨어지면 획득
// 젤리 = 멤버 젤리(곰 태준·여우 유성·사자 류현·강아지 진우). 4종 다 모으면 멤버들 한마디. 3번 연속 놓치면 다음 판은 꼭 잡힘.
(() => {
  const J = { bear:{ko:'태준 곰 젤리', m:'taejun', fc:'#E9E3D3'}, fox:{ko:'유성 여우 젤리', m:'yuseong', fc:'#BE1E4A'}, leo:{ko:'류현 사자 젤리', m:'ryuhyeon', fc:'#E8743B'}, dog:{ko:'진우 강아지 젤리', m:'jinwoo', fc:'#7C8FD6'} };
  // 굿즈(12/05 슈: 중간중간 굿즈도): 잡으면 굿즈 진열대 안내. 스프라이트 sprites/<file>.webp
  const G = { k_charms:{ko:'멤버 참 키링', sub:'굿즈 진열대에서 돌려 볼 수 있어요'}, k_discA:{ko:'CD 〈장마의 잔향〉', sub:'MUSIC 축음기에서 미리듣기'}, k_discB:{ko:'CD 〈Rewind〉', sub:'굿즈 진열대 · 라벨이 돌아요'} };
  const SRC = k => J[k] ? `sprites/j_${k}_front.webp` : `sprites/${k}.webp`;
  const LINE = { bear:'…잡혔네. 조심히 들어 줘.', fox:'오, 한 번에? 센스 있네.', leo:'…고마워. 오래 둘게.', dog:'나다! 나 뽑았어! 한 번 더!' };
  const ALL = '네 명 다 모였다 · 멤버들: "같이 놀자, 또 와!"';
  const W = 560, H = 600, GL = 26, GR = W - 26, GT = 86, GB = H - 118, CHUTE = { x: 46, w: 96 }, PL = GL + CHUTE.x + CHUTE.w + 34; // PL = 젤리 구역 왼쪽
  const store = { get() { try { return JSON.parse(localStorage.getItem('gy_claw') || '{}'); } catch (e) { return {}; } }, set(v) { try { localStorage.setItem('gy_claw', JSON.stringify(v)); } catch (e) {} } };
  let root, cv, ctx, ui, img = {}, raf = 0, st = 'ready', miss = 0, lastT = 0, coins = 0;
  const claw = { x: W / 2, y: GT + 22, dir: 1, open: 1, hold: null, targetX: 0, speed: 150 };
  let prizes = [], slipAt = 0, msg = '';
  const AC = () => { if (!AC.c) { try { AC.c = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) {} } return AC.c; };
  function beep(f, d, g, type) { const c = AC(); if (!c || document.body.classList.contains('muted')) return; const o = c.createOscillator(), v = c.createGain(); o.type = type || 'triangle'; o.frequency.value = f; v.gain.value = 0; o.connect(v).connect(c.destination); const t = c.currentTime; v.gain.linearRampToValueAtTime(g || .05, t + .01); v.gain.exponentialRampToValueAtTime(.0001, t + d); o.start(t); o.stop(t + d + .02); }
  const el = (t, c, h) => { const e = document.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; return e; };
  const load = s => new Promise(r => { const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = s; });

  function build() {
    root = el('div', 'gm claw', `<div class="gm-box">
      <div class="gm-top"><b>인형뽑기</b><span class="gm-score"></span><button class="gm-x" type="button" aria-label="닫기">×</button></div>
      <div class="gm-stage"><canvas width="${W}" height="${H}"></canvas><div class="gm-ui"></div></div>
      <div class="gm-help">탭·클릭·스페이스 = 집게 내리기 · 젤리 한가운데를 노려 보세요</div></div>`);
    document.body.appendChild(root);
    cv = root.querySelector('canvas'); ctx = cv.getContext('2d'); ui = root.querySelector('.gm-ui');
    root.querySelector('.gm-x').onclick = close; root.addEventListener('click', e => { if (e.target === root) close(); });
    root.querySelector('.gm-stage').addEventListener('pointerdown', e => { if (e.target.closest('.gm-panel')) return; drop(); });
    addEventListener('keydown', e => { if (!root.classList.contains('on')) return; if (e.key === 'Escape') return close(); if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); if (st === 'won' || st === 'missed') again(); else drop(); } });
  }
  function reset() {
    prizes = [];
    const mk = (k, h, x, y, deco) => { const im = img[k]; const w = im ? im.width / im.height * h : h * .6; prizes.push({ k, w, h, x, y: y - h / 2, rot: (Math.random() - .5) * .45, vy: 0, held: false, deco }); };
    const sh = a => a.map(v => [Math.random(), v]).sort((p, q) => p[0] - q[0]).map(v => v[1]);
    // 뒷줄 두 겹(장식, 못 잡음): 가득 찬 느낌
    sh(['bear', 'fox', 'leo', 'dog', 'k_discA', 'bear', 'dog', 'fox']).forEach((k, i) => mk(k, 64, PL + 18 + i * 44 + (Math.random() - .5) * 8, GB - 58, true));
    sh(['dog', 'leo', 'k_charms', 'bear', 'fox', 'leo', 'dog']).forEach((k, i) => mk(k, 74, PL + 40 + i * 48 + (Math.random() - .5) * 8, GB - 30, true));
    // 앞줄(잡히는 것): 젤리 4종 + 굿즈 3개 섞어서
    const front = sh(['bear', 'fox', 'leo', 'dog', 'k_charms', 'k_discA', 'k_discB', 'dog', 'bear']), span = (GR - PL - 6) / front.length;
    front.forEach((k, i) => mk(k, J[k] ? 96 + Math.random() * 8 : 62, PL + span * i + span / 2 + (Math.random() - .5) * 8, GB, false));
    claw.x = W / 2; claw.y = GT + 22; claw.open = 1; claw.hold = null; st = 'ready'; msg = ''; ui.innerHTML = '';
  }
  function drop() { if (st !== 'ready') return; st = 'down'; coins++; score(); beep(520, .08, .04, 'square'); }
  function again() { reset(); }
  function score() { const g = store.get(); root.querySelector('.gm-score').textContent = `코인 ${coins} · 젤리 ${['bear','fox','leo','dog'].filter(j => g[j]).length}/4 · 굿즈 ${Object.keys(G).filter(j => g[j]).length}/3`; }

  function step(dt) {
    const sp = claw.speed * dt;
    if (st === 'ready') { claw.x += claw.dir * sp; if (claw.x > GR - 60) { claw.x = GR - 60; claw.dir = -1; } if (claw.x < PL + 20) { claw.x = PL + 20; claw.dir = 1; } }
    else if (st === 'down') { claw.y += 230 * dt; const floor = GB - 54;
      const near = prizes.filter(p => !p.held && !p.deco && Math.abs(p.x - claw.x) < p.w * .55 && claw.y + 30 >= p.y - p.h / 2 - (J[p.k] ? 0 : 10));
      if (near.length || claw.y >= floor) { claw.y = Math.min(claw.y, floor); st = 'grab'; claw.open = 1; slipAt = 0;
        if (near.length) { near.sort((a, b) => Math.abs(a.x - claw.x) - Math.abs(b.x - claw.x)); const p = near[0], off = Math.abs(p.x - claw.x) / (p.w * .55);
          const sure = miss >= 3; if (sure || off < .3 || Math.random() > off * .9) { claw.hold = p; p.held = true; slipAt = (!sure && off > .45 && Math.random() < off * .6) ? GT + 60 + Math.random() * 160 : 0; } }
        beep(180, .12, .05, 'sawtooth'); } }
    else if (st === 'grab') { claw.open = Math.max(0, claw.open - 2.2 * dt); if (claw.open <= 0) st = 'up'; }
    else if (st === 'up') { claw.y -= 170 * dt; if (claw.hold) { claw.hold.x = claw.x; claw.hold.y = claw.y + 44 + claw.hold.h / 2; claw.hold.rot *= .95;
        if (slipAt && claw.y < slipAt) { const p = claw.hold; p.held = false; p.vy = 0; claw.hold = null; slipAt = 0; beep(260, .2, .04); msg = '앗, 미끄러졌다…'; } }
      if (claw.y <= GT + 22) { claw.y = GT + 22; st = 'carry'; } }
    else if (st === 'carry') { const tx = GL + CHUTE.x + CHUTE.w / 2 - 20; claw.x = Math.max(tx, claw.x - 190 * dt); if (claw.hold) { claw.hold.x = claw.x; claw.hold.y = claw.y + 44 + claw.hold.h / 2; }
      if (claw.x <= tx + .5) { st = 'release'; } }
    else if (st === 'release') { claw.open = Math.min(1, claw.open + 2.5 * dt); if (claw.open >= 1) { if (claw.hold) { claw.hold.held = false; claw.hold.vy = 0; claw.hold.drop = true; claw.hold = null; st = 'fall'; } else { st = 'missed'; miss++; show(false); } } }
    else if (st === 'fall') { const p = prizes.find(q => q.drop); if (!p) { st = 'missed'; miss++; show(false); } else if (p.y > H + p.h) { prizes = prizes.filter(q => q !== p); st = 'won'; miss = 0; const got = store.get(); got[p.k] = (got[p.k] || 0) + 1; store.set(got); score(); beep(660, .12, .05); setTimeout(() => beep(990, .25, .05), 110); show(true, p.k, ['bear','fox','leo','dog'].every(j => got[j])); } }
    // 자유 낙하(놓친 젤리·구멍으로 떨어지는 젤리)
    prizes.forEach(p => { if (p.held || p.deco) return; p.vy += 900 * dt; p.y += p.vy * dt; const inChute = p.x > GL + CHUTE.x - 10 && p.x < GL + CHUTE.x + CHUTE.w + 10;
      const fl = inChute ? H + 400 : GB - p.h / 2; if (p.y > fl) { p.y = fl; p.vy = p.vy < -40 ? 0 : -p.vy * .25; if (Math.abs(p.vy) < 30) p.vy = 0; } });
  }
  function show(won, k, all) {
    const got = store.get(); const shelf = ['bear', 'fox', 'leo', 'dog'].map(j => `<figure class="${got[j] ? 'got' : ''}"><img src="sprites/j_${j}_front.webp" alt=""><figcaption>${J[j].ko.split(' ')[0]}</figcaption></figure>`).join('');
    const p = el('div', 'gm-panel claw-p', won
      ? `<img class="claw-win" src="${SRC(k)}" alt=""><h4>${(J[k] || G[k]).ko} 획득!</h4><p class="gm-rule">${J[k] ? `<em>${J[k].ko.split(' ')[0]}</em> · ${all ? ALL : LINE[k]}` : `<em>굿즈</em> · ${G[k].sub}`}</p><div class="claw-shelf">${shelf}</div><button class="claw-btn" type="button">한 번 더</button>`
      : `<h4>${msg || '아깝다, 빈 집게'}</h4><p class="gm-rule">${miss >= 3 ? '<em>다음 판은 꼭 잡혀요</em>' : '젤리 한가운데에서 내려 보세요'}</p><div class="claw-shelf">${shelf}</div><button class="claw-btn" type="button">한 번 더</button>`);
    p.querySelector('.claw-btn').onclick = again; ui.innerHTML = ''; ui.appendChild(p); msg = '';
  }

  // ---------- 그리기 ----------
  function rr(x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
  function draw(now) {
    ctx.clearRect(0, 0, W, H);
    // 기계 몸통
    const body = ctx.createLinearGradient(0, 0, 0, H); body.addColorStop(0, '#f6cfe0'); body.addColorStop(1, '#e9a9c6'); ctx.fillStyle = body; rr(4, 4, W - 8, H - 8, 30); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.35)'; rr(14, 14, W - 28, 50, 18); ctx.fill();
    ctx.fillStyle = '#7a3b5b'; ctx.font = '800 22px Hahmlet, serif'; ctx.textAlign = 'center'; ctx.fillText('결락 · 젤리 뽑기', W / 2, 48);
    // 유리 안쪽
    const inG = ctx.createLinearGradient(0, GT, 0, GB); inG.addColorStop(0, '#dfeefb'); inG.addColorStop(1, '#f7eaf1'); ctx.fillStyle = inG; ctx.fillRect(GL, GT, GR - GL, GB - GT);
    ctx.fillStyle = '#f0d9e4'; ctx.fillRect(GL, GB, GR - GL, 10);
    // 구멍(왼쪽 아래)
    ctx.fillStyle = '#5a2e45'; rr(GL + CHUTE.x, GB - 10, CHUTE.w, 20, 8); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,.5)'; ctx.font = '600 11px sans-serif'; ctx.fillText('PRIZE', GL + CHUTE.x + CHUTE.w / 2, GB - 16);
    // 젤리
    prizes.filter(p => p.deco).forEach(p => { ctx.globalAlpha = .55; drawP(p); ctx.globalAlpha = 1; });
    prizes.forEach(p => { if (p.held || p.deco) return; drawP(p); });
    // 레일·집게
    ctx.fillStyle = '#b98aa3'; ctx.fillRect(GL, GT + 6, GR - GL, 6);
    ctx.fillStyle = '#8c5a76'; rr(claw.x - 22, GT, 44, 20, 6); ctx.fill();
    ctx.strokeStyle = '#4a2a3c'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(claw.x, GT + 20); ctx.lineTo(claw.x, claw.y); ctx.stroke();
    if (claw.hold) drawP(claw.hold);
    ctx.fillStyle = '#c9c0d6'; ctx.beginPath(); ctx.arc(claw.x, claw.y, 11, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#8c7fa3'; ctx.lineWidth = 6; ctx.lineCap = 'round';
    [-1, 1].forEach(s => { const a = .25 + claw.open * .55; ctx.beginPath(); ctx.moveTo(claw.x, claw.y); ctx.lineTo(claw.x + s * Math.sin(a) * 38, claw.y + Math.cos(a) * 38); ctx.lineTo(claw.x + s * (Math.sin(a) * 38 - 10 * (1 - claw.open) + 2), claw.y + Math.cos(a) * 38 + 18); ctx.stroke(); });
    // 유리 반사
    const gl = ctx.createLinearGradient(GL, GT, GR, GB); gl.addColorStop(0, 'rgba(255,255,255,.28)'); gl.addColorStop(.35, 'rgba(255,255,255,.02)'); gl.addColorStop(.6, 'rgba(255,255,255,.12)'); gl.addColorStop(1, 'rgba(255,255,255,0)'); ctx.fillStyle = gl; ctx.fillRect(GL, GT, GR - GL, GB - GT);
    ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.lineWidth = 3; ctx.strokeRect(GL, GT, GR - GL, GB - GT);
    // 아래 조작판
    ctx.fillStyle = '#f9e3ec'; rr(30, H - 96, W - 60, 70, 18); ctx.fill();
    ctx.fillStyle = st === 'ready' ? '#ff6b8a' : '#d9a4b5'; ctx.beginPath(); ctx.arc(W / 2, H - 61, 22 + (st === 'ready' ? Math.sin(now / 200) * 1.5 : 0), 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#7a3b5b'; ctx.font = '700 13px sans-serif'; ctx.fillText({ ready:'탭해서 내리기', down:'내려가는 중', grab:'꽉', up:'올라가는 중', carry:'구멍으로', release:'놓기', fall:'떨어진다', won:'획득!', missed:'한 번 더' }[st] || '', W / 2, H - 22);
    ctx.fillStyle = '#7a3b5b'; ctx.font = '600 12px sans-serif'; ctx.textAlign = 'left'; ctx.fillText(`코인 ${coins}`, 48, H - 56); ctx.textAlign = 'center';
  }
  function drawP(p) { const im = img[p.k]; ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.shadowColor = 'rgba(0,0,0,.18)'; ctx.shadowBlur = 8; ctx.shadowOffsetY = 4;
    if (im) ctx.drawImage(im, -p.w / 2, -p.h / 2, p.w, p.h); else { ctx.fillStyle = (J[p.k] || {}).fc || '#f3b6c2'; rr(-p.w / 2, -p.h / 2, p.w, p.h, 14); ctx.fill(); } ctx.restore(); }
  function loop(now) { raf = requestAnimationFrame(loop); const dt = Math.min(.05, (now - lastT) / 1000 || 0); lastT = now; step(dt); draw(now); }

  async function open() {
    if (!root) build();
    document.querySelectorAll('audio').forEach(a => a.pause()); if (window.__gyPause) window.__gyPause();
    root.classList.add('on'); document.body.classList.add('gaming'); if (window.GYBgm) GYBgm.play('tvgame');
    if (!img.loaded) { await Promise.all([...Object.keys(J), ...Object.keys(G)].map(k => load(SRC(k)).then(i => { img[k] = i; }))); img.loaded = true; }
    coins = 0; reset(); score(); lastT = performance.now(); cancelAnimationFrame(raf); raf = requestAnimationFrame(loop);
  }
  function close() { if (!root) return; cancelAnimationFrame(raf); raf = 0; root.classList.remove('on'); document.body.classList.remove('gaming'); if (window.GYBgm) GYBgm.stop(); dispatchEvent(new Event('gy-game-close')); }
  window.GYClaw = { open, close };
})();
