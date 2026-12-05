// 결락 · 공간 치비 — 분수 광장(hub)·젤리 광장(w7)에 4명이 서 있고, 누르면 포즈 + 한마디
// 그림: v7 치비 승인 정면 + poses_v1 (wave·cheer·smile_a·surprise), 512px 웹용
(() => {
  const LINES = {
    taejun:   ['천천히 와. 길은 안 없어져.', '물 아래도 하늘이 있어.', '넘어지면 내가 받쳐 줄게.', '드럼은 돔 뒤에 두고 왔어.'],
    jinwoo:   ['저기 나비 봤어? 따라가 보자!', '오락실 가 봤어? 꽃길 건너기, 내가 1등이야.', '비 그치면 다 같이 나가자!', '수국 색 예쁘지? 나 닮았대.'],
    yuseong:  ['꽃이 떨어져도 예뻐, 그치?', '형 찾아? 어디서 졸고 있을걸.', '기타 소리 들려? 그거 나야.', '하늘 보느라 목 아파.'],
    ryuhyeon: ['…여기 조용해서 좋다.', '가까이 와도 돼. …조금만.', '노래는 유리 돔에 두고 왔어.', '물소리, 계속 들려.'],
  };
  const POSES = ['wave', 'cheer', 'smile_a', 'surprise'];
  // 화면 기준 위치(%) — 분수 앞 바닥. 세로 화면은 따로
  const SPOTS = {
    hub: { pc: [[29, 92], [38, 95], [62, 95], [71, 92]], mo: [[16, 90], [38, 93], [62, 93], [84, 90]], h: [16, 12] },
    w7:  { pc: [[22, 90], [34, 93], [66, 93], [78, 90]], mo: [[16, 90], [38, 93], [62, 93], [84, 90]], h: [15, 11] },
  };
  const ORDER = ['taejun', 'jinwoo', 'yuseong', 'ryuhyeon'];
  const layers = {};

  function make(where, host) {
    const box = document.createElement('div'); box.className = 'chibis'; box.dataset.where = where;
    ORDER.forEach((m, i) => {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'chibi'; b.dataset.m = m;
      b.style.setProperty('--d', (i * .35) + 's');
      b.innerHTML = `<img src="chibi/${m}_front.webp" alt=""><span class="say"></span>`;
      b.setAttribute('aria-label', `${m} 치비`);
      b.onclick = e => { e.stopPropagation(); poke(b, m); };
      box.appendChild(b);
    });
    host.appendChild(box); layers[where] = box; place(where);
  }
  let tmr = new WeakMap();
  function poke(b, m) {
    const img = b.querySelector('img'), say = b.querySelector('.say');
    const k = POSES[Math.floor(Math.random() * POSES.length)];
    img.src = `chibi/${m}_${k}.webp`; b.classList.remove('hop'); void b.offsetWidth; b.classList.add('hop');
    const L = LINES[m]; say.textContent = L[(+b.dataset.i || 0) % L.length]; b.dataset.i = (+b.dataset.i || 0) + 1;
    b.classList.add('talk'); clearTimeout(tmr.get(b));
    tmr.set(b, setTimeout(() => { b.classList.remove('talk'); img.src = `chibi/${m}_front.webp`; }, 2600));
  }
  function place(where) {
    const box = layers[where]; if (!box) return;
    const S = SPOTS[where], por = innerWidth / innerHeight < 1, pos = por ? S.mo : S.pc, h = por ? S.h[1] : S.h[0];
    [...box.children].forEach((b, i) => { b.style.left = pos[i][0] + '%'; b.style.top = pos[i][1] + '%'; b.style.height = h + 'vh';
      b.classList.toggle('rt', pos[i][0] > 60); });
  }
  addEventListener('resize', () => Object.keys(layers).forEach(place));
  // app.js 가 컷이 자리 잡았을 때 on/off
  window.GYChibi = {
    attach(where, cutEl) { if (!layers[where]) make(where, cutEl); },
    show(where, on) { const b = layers[where]; if (b) b.classList.toggle('vis', on); },
  };
})();
