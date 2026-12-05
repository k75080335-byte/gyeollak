/* 결락 v26 · 사이트 되감기 (12/05, 레퍼 보드 ④)
   오른쪽 아래 카세트의 ◀◀ 를 꾹 누르고 있으면, 지나온 장면이 거꾸로 감긴다(스크롤 역재생 + 테이프 되감는 소리 + 화면 살짝 흔들림).
   놓으면 그 자리에서 멈춘다. 지나온 길(갈래 포함)을 그대로 거슬러 올라간다.
   app.js 쪽 연결: loop()에서 GYRewind.active면 GYRewind.step()의 {track,P,stack}로 그리고, 매 프레임 GYRewind.record(track,P,stack)로 길을 적는다.
   소리는 파일 없이 합성. 이미지 없음. */
window.GYRewind = (function () {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const trail = []; // {t, P, s:[...stack]}
  let active = false, idx = -1, speed = 0, hold = false, ac = null, snd = null, counter = 0;
  const el = document.createElement('div'); el.id = 'rw'; el.innerHTML = `
    <div class="rw-body" aria-hidden="true">
      <svg class="rw-cas" viewBox="0 0 120 76"><rect x="2" y="2" width="116" height="72" rx="8" class="rw-shell"/><rect x="14" y="12" width="92" height="38" rx="5" class="rw-label"/><rect x="26" y="20" width="68" height="24" rx="12" class="rw-win"/>
        <g class="rw-reel l" transform="translate(42 32)"><circle r="9"/><path d="M0-9v18M-7.8-4.5l15.6 9M-7.8 4.5l15.6-9" /></g>
        <g class="rw-reel r" transform="translate(78 32)"><circle r="9"/><path d="M0-9v18M-7.8-4.5l15.6 9M-7.8 4.5l15.6-9" /></g>
        <path class="rw-tape" d="M51 32h18"/><rect x="34" y="56" width="52" height="10" rx="3" class="rw-foot"/><text x="60" y="63.5" text-anchor="middle" class="rw-txt">REWIND · 결락</text></svg>
      <b class="rw-cnt">000</b>
    </div>
    <button class="rw-btn" type="button" aria-label="되감기 (꾹 누르기)"><svg viewBox="0 0 24 24"><path d="M11 6L3 12l8 6zM21 6l-8 6 8 6z"/></svg><span>꾹 누르면 되감기</span></button>`;
  document.body.appendChild(el);
  const btn = el.querySelector('.rw-btn'), cnt = el.querySelector('.rw-cnt');

  function record(track, P, stack) {
    const last = trail[trail.length - 1];
    if (last && last.t === track && Math.abs(last.P - P) < .02 && last.s.length === stack.length) return;
    if (active) return;
    trail.push({ t: track, P, s: stack.map(x => ({ track: x.track, P: x.P })) });
    if (trail.length > 4000) trail.splice(0, 500);
    counter = trail.length; cnt.textContent = String(counter % 1000).padStart(3, '0');
  }
  function tape(on) {
    try {
      if (!on) { if (snd) { const s = snd; snd = null; s.g.gain.setTargetAtTime(0, ac.currentTime, .08); setTimeout(() => { try { s.n.stop(); s.o.stop(); } catch (e) {} }, 400); } return; }
      if (!ac) { const C = window.AudioContext || window.webkitAudioContext; if (!C) return; ac = new C(); } ac.resume && ac.resume();
      const g = ac.createGain(); g.gain.value = 0; g.connect(ac.destination); g.gain.setTargetAtTime(.12, ac.currentTime, .05);
      // 테이프 쉭 소리(노이즈) + 모터 윙(톱니파, 점점 높아짐)
      const buf = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate), d = buf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * .5;
      const n = ac.createBufferSource(); n.buffer = buf; n.loop = true; const bp = ac.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 2400; bp.Q.value = .7; const ng = ac.createGain(); ng.gain.value = .25; n.connect(bp).connect(ng).connect(g); n.start();
      const o = ac.createOscillator(); o.type = 'sawtooth'; o.frequency.value = 180; const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 900; const og = ac.createGain(); og.gain.value = .03; o.connect(lp).connect(og).connect(g); o.start();
      const wob = ac.createOscillator(), wg = ac.createGain(); wob.frequency.value = 7; wg.gain.value = 6; wob.connect(wg).connect(o.frequency); wob.start();
      snd = { g, n, o, bp, t0: ac.currentTime };
    } catch (e) { snd = null; }
  }
  function start() {
    if (active || trail.length < 2) return;
    hold = true; active = true; idx = trail.length - 1; speed = 0;
    document.body.classList.add('rewinding'); tape(true);
  }
  function stop() { hold = false; }
  function end() {
    active = false; document.body.classList.remove('rewinding'); tape(false);
    trail.length = Math.max(1, idx + 1); // 되감은 뒤쪽은 지움(다시 앞으로 가면 새로 적힘)
  }
  // 매 프레임: 되감을 위치를 돌려줌. 끝나면 null.
  function step() {
    if (!active) return null;
    if (!hold || idx <= 0) { end(); return { done: true, ...trail[Math.max(0, idx)] }; }
    speed = Math.min(reduce ? 12 : 3.5, speed + .12); // 점점 빨라짐(최대 약 4컷/초)
    idx = Math.max(0, idx - Math.round(speed));
    if (snd) { const k = Math.min(1, speed / 5); snd.o.frequency.setTargetAtTime(160 + k * 260, ac.currentTime, .1); snd.bp.frequency.setTargetAtTime(1800 + k * 1200, ac.currentTime, .1); }
    cnt.textContent = String((idx + 1) % 1000).padStart(3, '0');
    return trail[idx];
  }
  btn.addEventListener('pointerdown', e => { e.preventDefault(); btn.setPointerCapture && btn.setPointerCapture(e.pointerId); start(); });
  const up = () => stop(); btn.addEventListener('pointerup', up); btn.addEventListener('pointercancel', up); btn.addEventListener('lostpointercapture', up);
  btn.addEventListener('keydown', e => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); start(); } });
  btn.addEventListener('keyup', e => { if (e.key === ' ' || e.key === 'Enter') stop(); });
  addEventListener('blur', stop);
  return { record, step, get active() { return active; }, get length() { return trail.length; }, start, stop };
})();
