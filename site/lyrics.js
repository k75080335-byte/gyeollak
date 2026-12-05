/* 결락 v26 · 숨은 가사 조각 찾기 (12/05, 레퍼 보드 ⑤)
   정원 곳곳(7군데)에 〈Rewind〉 가사가 적힌 종이 조각이 숨어 있다. 누르면 모이고(왼쪽 위 '가사 조각 n/7'), 조각을 누르면 모은 가사가 순서대로 펼쳐진다.
   7개를 다 모으면 '엔딩 열쇠'가 생기고, 엔딩 구멍 장면에서 열쇠를 누르면 마지막 줄이 풀리며 〈Rewind〉 미리듣기가 흐른다.
   data.js 뒤, app.js 앞에서 실행: 각 컷의 hs(핫스팟)에 lyric 조각을 끼워 넣는다. app.js의 act()가 h.lyric이면 GYLyrics.collect로 넘긴다. 저장은 localStorage. 이미지 없음. */
window.GYLyrics = (function () {
  const FRAG = [
    { tk: 'main', id: 'g_rose', x: 64, y: 62, mx: 58, my: 60, who: 'ryuhyeon', line: '그땐 몰랐어\n그게 전부였던 걸' },
    { tk: 'forest', id: 'f3', x: 40, y: 70, mx: 42, my: 68, who: 'jinwoo', line: '한 번만 한 번만 더\n그날로 돌아갈 수 있다면' },
    { tk: 'water', id: 'x_water', x: 26, y: 58, mx: 30, my: 62, who: 'yuseong', line: 'Rewind 되감아 줘\n네가 웃던 그 계절까지' },
    { tk: 'music', id: 'm1', x: 72, y: 66, mx: 66, my: 64, who: 'yuseong', line: '멈추지 않는 시간 속에\n나 혼자만 거꾸로 걸어' },
    { tk: 'goods', id: 'w4', x: 36, y: 74, mx: 38, my: 72, who: 'jinwoo', line: '늘어난 테이프처럼\n같은 장면만 자꾸 돌아와' },
    { tk: 'game', id: 'gm1', x: 70, y: 58, mx: 64, my: 60, who: 'taejun', line: '그래도 끄지는 못해\n돌아갈 수 없다는 걸 알고 있어' },
    { tk: 'members', id: 'b2', x: 50, y: 76, mx: 50, my: 74, who: 'ryuhyeon', line: '되감을수록 조금씩 지워져\n그래도 난 또 처음으로 돌아가' },
  ];
  const FINAL = { who: 'yuseong', line: 'Rewind 이번에는\n그 손을 놓지 않을 테니까' };
  const KO = { taejun: '태준', jinwoo: '진우', yuseong: '유성', ryuhyeon: '류현' };
  const KEY = 'gy.lyr';
  let got = []; try { got = JSON.parse(localStorage.getItem(KEY) || '[]'); } catch (e) {}
  const has = i => got.includes(i);

  // 컷 핫스팟에 끼워 넣기
  FRAG.forEach((f, i) => { const T = window.GY && GY.TRACKS[f.tk]; if (!T) return; const c = T.cuts.find(c => c.id === f.id); if (!c) return;
    (c.hs = c.hs || []).push({ x: f.x, y: f.y, mx: f.mx, my: f.my, label: '♪', sub: '가사 조각', lyric: i, cls: 'lyric' + (has(i) ? ' got' : '') }); });

  // 왼쪽 위 카운터 + 가사 시트
  const ui = document.createElement('div'); ui.id = 'lyr'; ui.innerHTML = `<button class="lyr-pill" type="button" aria-label="모은 가사 조각"><i>♪</i><b></b><small>/${FRAG.length}</small></button>
    <div class="lyr-sheet" hidden><button class="lyr-x" type="button" aria-label="닫기">×</button><h3>〈Rewind〉 가사 조각</h3><ol></ol><p class="lyr-tip"></p></div>`;
  document.body.appendChild(ui);
  const pill = ui.querySelector('.lyr-pill'), num = pill.querySelector('b'), sheet = ui.querySelector('.lyr-sheet'), ol = sheet.querySelector('ol'), tip = sheet.querySelector('.lyr-tip');
  let keyOn = false;
  function paint() {
    num.textContent = got.length; pill.classList.toggle('full', got.length >= FRAG.length); ui.classList.toggle('some', got.length > 0);
    ol.innerHTML = FRAG.map((f, i) => has(i) ? `<li class="on"><em>${KO[f.who]}</em>${f.line.replace('\n', '<br>')}</li>` : `<li><em>?</em>· · ·</li>`).join('')
      + (keyOn ? `<li class="on fin"><em>${KO[FINAL.who]}</em>${FINAL.line.replace('\n', '<br>')}</li>` : got.length >= FRAG.length ? `<li class="lock"><em>🔑</em>엔딩에서 열쇠를 돌리면 마지막 줄이 풀려요</li>` : '');
    tip.textContent = got.length >= FRAG.length ? '조각을 다 모았어요. 연리지 엔딩으로 가면 열쇠가 기다려요.' : `정원 곳곳에 종이 조각 ${FRAG.length - got.length}개가 더 숨어 있어요.`;
  }
  paint();
  pill.onclick = () => { sheet.hidden = !sheet.hidden; paint(); };
  sheet.querySelector('.lyr-x').onclick = () => { sheet.hidden = true; };

  let ac = null;
  function chime(n) { try { const C = window.AudioContext || window.webkitAudioContext; if (!C) return; ac = ac || new C(); ac.resume && ac.resume();
    const base = [523, 659, 784, 880, 1047, 1175, 1319][n % 7]; [0, .09, .18].forEach((d, j) => { const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + d; o.type = 'sine'; o.frequency.value = base * [1, 1.5, 2][j];
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.12, t + .01); g.gain.exponentialRampToValueAtTime(.0005, t + .6); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + .65); }); } catch (e) {} }

  function collect(h, btn) {
    const i = h.lyric; if (has(i)) { sheet.hidden = false; paint(); return; }
    got.push(i); try { localStorage.setItem(KEY, JSON.stringify(got)); } catch (e) {}
    btn.classList.add('got'); chime(got.length);
    // 조각이 카운터로 날아감
    const r = btn.getBoundingClientRect(), p = pill.getBoundingClientRect(), fly = document.createElement('i'); fly.className = 'lyr-fly'; fly.textContent = '♪';
    Object.assign(fly.style, { left: r.left + r.width / 2 + 'px', top: r.top + r.height / 2 + 'px' }); document.body.appendChild(fly);
    requestAnimationFrame(() => { fly.style.transform = `translate(${p.left + p.width / 2 - r.left - r.width / 2}px, ${p.top + p.height / 2 - r.top - r.height / 2}px) scale(.4)`; fly.style.opacity = 0; });
    setTimeout(() => fly.remove(), 900);
    const f = FRAG[i], t = document.createElement('div'); t.className = 'lyr-toast'; t.innerHTML = `<em>${KO[f.who]}</em><span>${f.line.replace('\n', '<br>')}</span><small>가사 조각 ${got.length}/${FRAG.length}</small>`;
    document.body.appendChild(t); requestAnimationFrame(() => t.classList.add('on')); setTimeout(() => { t.classList.remove('on'); setTimeout(() => t.remove(), 600); }, 3200);
    paint(); pill.classList.add('pop'); setTimeout(() => pill.classList.remove('pop'), 500);
  }

  // 엔딩 열쇠: 엔딩 구멍 장면(.slogan.on)에 열쇠가 뜬다
  let au = null;
  function key() {
    const slg = document.querySelector('.slogan'); if (!slg || slg.querySelector('.lyr-key')) return;
    const k = document.createElement('button'); k.className = 'lyr-key'; k.type = 'button'; k.innerHTML = `<svg viewBox="0 0 40 100" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><circle cx="20" cy="16" r="12"/><circle cx="20" cy="16" r="4.5"/><path d="M20 28V92M20 74h10M20 84h7"/></svg><span>엔딩 열쇠 · 돌리기</span>`;
    k.onclick = e => { e.stopPropagation(); if (keyOn) { sheet.hidden = false; paint(); return; } keyOn = true; k.classList.add('turn'); chime(7);
      try { au = au || new Audio('audio/06_rewind_preview30.mp3'); au.volume = .7; au.currentTime = 0; au.play().catch(() => {}); } catch (e) {}
      setTimeout(() => { sheet.hidden = false; paint(); }, 900); };
    slg.appendChild(k);
  }
  new MutationObserver(() => { const slg = document.querySelector('.slogan'); if (slg && slg.classList.contains('on') && got.length >= FRAG.length) key(); if (slg && !slg.classList.contains('on') && au) { au.pause(); } })
    .observe(document.body, { attributes: true, subtree: true, attributeFilter: ['class'] });

  return { collect, get count() { return got.length; }, total: FRAG.length, reset() { got = []; localStorage.removeItem(KEY); paint(); document.querySelectorAll('.spot.lyric').forEach(b => b.classList.remove('got')); }, FRAG };
})();
