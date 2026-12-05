/* 결락 v26 · 굿즈 진열대 3D (12/05, 슈 선택 '정리 + 굿즈만 진짜 3D')
   굿즈 패널 안에서 카세트·CD·키링을 진짜 3D(조명·반사·그림자)로 끌어서 돌려 본다. 젤리곰은 glb/jelly_bear.glb 가 있으면 3D, 없으면 3면 그림을 각도에 맞춰 보여 준다.
   Three.js r187(vendor). 카세트·CD·키링은 모델 파일 없이 코드로 만든다(크레딧 0). 라벨 글씨는 캔버스 텍스처(함렛체). */
import * as THREE from 'three';
import { RoomEnvironment } from './vendor/RoomEnvironment.js';
import { GLTFLoader } from './vendor/GLTFLoader.js';

const ITEMS = [
  { k: 'cassette', ko: '카세트 테이프', sub: 'REWIND · 1ST ALBUM', jp: 'カセットテープ' },
  { k: 'cd', ko: 'CD', sub: '장마의 잔향 · 8 TRACKS', jp: 'シーディー' },
  { k: 'keyring', ko: '물방울 · 해 키링', sub: 'ACRYLIC CHARM SET', jp: 'キーリング' },
  { k: 'bear', ko: '젤리곰', sub: '결락 마스코트', jp: 'ゼリーのくま' },
];
let R = null; // 살아 있는 장면 하나

function label(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
function roundedBox(w, h, d, r, seg = 4) { // 모서리 둥근 상자(압출)
  const s = new THREE.Shape(); const x = -w / 2, y = -h / 2;
  s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h); s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r); s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
  const g = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelThickness: r * .5, bevelSize: r * .5, bevelSegments: seg, curveSegments: 12 }); g.translate(0, 0, -d / 2); g.computeVertexNormals(); return g;
}

// ---------- 카세트 ----------
function cassette() {
  const g = new THREE.Group();
  const shellM = new THREE.MeshPhysicalMaterial({ color: 0xe9d5ea, roughness: .32, metalness: 0, clearcoat: 1, clearcoatRoughness: .15 }); // 파스텔 라벤더 플라스틱
  const shell = new THREE.Mesh(roundedBox(2.0, 1.26, .24, .06), shellM); shell.castShadow = shell.receiveShadow = true; g.add(shell);
  // 라벨(앞·뒤)
  const lab = label(1024, 480, (c, w, h) => { c.fillStyle = '#F6EFE6'; c.fillRect(0, 0, w, h);
    const gr = c.createLinearGradient(0, 0, w, 0); gr.addColorStop(0, '#bfe0ff'); gr.addColorStop(1, '#f7c9dc'); c.fillStyle = gr; c.fillRect(0, h * .78, w, h * .22);
    c.fillStyle = '#1b1024'; c.font = '900 118px Hahmlet, Pretendard, sans-serif'; c.textBaseline = 'alphabetic'; c.fillText('결락', 56, 168);
    c.font = '700 40px Pretendard, sans-serif'; c.letterSpacing = '.3em'; c.fillText('REWIND', 60, 232); c.letterSpacing = '0px';
    c.font = '500 30px Pretendard, sans-serif'; c.fillStyle = '#5a4a66'; c.fillText('1ST ALBUM · 장마의 잔향', 60, 290);
    c.font = '700 26px "Noto Serif JP", serif'; c.fillText('残響 — 雨季の終わりに', 60, 340);
    c.fillStyle = '#1b1024'; c.font = '700 28px Pretendard, sans-serif'; c.textAlign = 'right'; c.fillText('SIDE A', w - 60, 168); c.fillText('C-60', w - 60, 232); c.textAlign = 'left';
    // 릴 구멍 자리(투명 창은 따로)
    c.fillStyle = 'rgba(27,16,36,.08)'; c.fillRect(w * .19, h * .32, w * .62, h * .3); });
  const labM = new THREE.MeshStandardMaterial({ map: lab, roughness: .6 });
  for (const z of [.152, -.152]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(1.72, .78), labM); m.position.set(0, .12, z); if (z < 0) m.rotation.y = Math.PI; g.add(m); }
  // 투명 창
  const win = new THREE.Mesh(new THREE.PlaneGeometry(1.1, .34), new THREE.MeshPhysicalMaterial({ color: 0xffffff, transmission: .95, roughness: .05, thickness: .05, transparent: true, opacity: .55 })); win.position.set(0, .1, .156); g.add(win);
  // 릴 + 테이프
  const reelM = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: .35, metalness: .1 }), tapeM = new THREE.MeshStandardMaterial({ color: 0x3b2a3d, roughness: .5 });
  const reels = [];
  for (const x of [-.36, .36]) { const r = new THREE.Group(); r.position.set(x, .1, .06);
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(.11, .11, .2, 24), reelM); hub.rotation.x = Math.PI / 2; r.add(hub);
    for (let i = 0; i < 6; i++) { const t = new THREE.Mesh(new THREE.BoxGeometry(.03, .22, .18), reelM); t.rotation.z = i * Math.PI / 3; r.add(t); }
    const tape = new THREE.Mesh(new THREE.CylinderGeometry(x < 0 ? .3 : .2, x < 0 ? .3 : .2, .16, 40), tapeM); tape.rotation.x = Math.PI / 2; r.add(tape);
    g.add(r); reels.push(r); }
  // 아래 턱(헤드 쪽)
  const foot = new THREE.Mesh(roundedBox(1.0, .22, .26, .04), new THREE.MeshPhysicalMaterial({ color: 0x2a1e30, roughness: .4, clearcoat: .5 })); foot.position.set(0, -.5, 0); g.add(foot);
  for (const x of [-.32, 0, .32]) { const h = new THREE.Mesh(new THREE.CylinderGeometry(.035, .035, .3, 16), new THREE.MeshStandardMaterial({ color: 0xffffff })); h.rotation.x = Math.PI / 2; h.position.set(x, -.5, 0); g.add(h); }
  g.userData.tick = (dt) => { reels[0].rotation.z -= dt * 1.4; reels[1].rotation.z -= dt * 2.1; };
  g.scale.setScalar(1.25); return g;
}

// ---------- CD ----------
function cd() {
  const g = new THREE.Group();
  const disc = new THREE.Mesh(new THREE.RingGeometry(.16, 1.2, 96), new THREE.MeshPhysicalMaterial({ color: 0xe9e9f2, metalness: .9, roughness: .12, iridescence: 1, iridescenceIOR: 1.6, iridescenceThicknessRange: [120, 620], side: THREE.DoubleSide, clearcoat: 1 }));
  disc.castShadow = true; g.add(disc);
  const back = new THREE.Mesh(new THREE.RingGeometry(.16, 1.2, 96), new THREE.MeshPhysicalMaterial({ color: 0xc8ccd8, metalness: 1, roughness: .18, side: THREE.BackSide })); back.position.z = -.002; g.add(back);
  const lab = label(1024, 1024, (c, w, h) => { c.clearRect(0, 0, w, h); c.translate(w / 2, h / 2);
    c.beginPath(); c.arc(0, 0, 400, 0, 7); c.arc(0, 0, 160, 0, 7, true); c.fillStyle = 'rgba(246,239,230,.92)'; c.fill('evenodd');
    c.fillStyle = '#1b1024'; c.font = '900 150px Hahmlet, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('결락', 0, -270);
    c.font = '600 34px Pretendard, sans-serif'; c.letterSpacing = '.35em'; c.fillText('REWIND  ·  8 TRACKS', 0, 300); c.letterSpacing = '0px';
    // 둘레를 따라 도는 트랙 이름
    const txt = '장마의 잔향 · 결락 · 1ST ALBUM · 2026 · GYEOLLAK · '; c.font = '700 28px "Gowun Batang", serif'; c.fillStyle = '#5a4a66';
    for (let i = 0; i < txt.length; i++) { const a = i / txt.length * Math.PI * 2 - Math.PI / 2; c.save(); c.rotate(a); c.translate(0, -360); c.fillText(txt[i], 0, 0); c.restore(); } });
  const lm = new THREE.Mesh(new THREE.RingGeometry(.17, .78, 96), new THREE.MeshStandardMaterial({ map: lab, transparent: true, roughness: .55 })); lm.position.z = .003; g.add(lm);
  g.userData.tick = (dt, idle) => { if (idle) g.rotation.z += dt * .25; };
  g.rotation.x = -.15; return g;
}

// ---------- 키링(물방울 + 해) ----------
function keyring() {
  const g = new THREE.Group();
  const metal = new THREE.MeshStandardMaterial({ color: 0xf2d8a8, metalness: 1, roughness: .22 });
  const ring = new THREE.Mesh(new THREE.TorusGeometry(.34, .035, 16, 64), metal); ring.position.y = 1.05; g.add(ring);
  for (let i = 0; i < 3; i++) { const l = new THREE.Mesh(new THREE.TorusGeometry(.07, .018, 10, 24), metal); l.position.y = .78 - i * .11; l.rotation.y = i % 2 ? Math.PI / 2 : 0; g.add(l); }
  const acr = (col) => new THREE.MeshPhysicalMaterial({ color: col, roughness: .08, transmission: .7, thickness: .5, ior: 1.49, clearcoat: 1, attenuationColor: new THREE.Color(col), attenuationDistance: .8 });
  // 물방울
  const drop = new THREE.Shape(); drop.moveTo(0, .95); drop.bezierCurveTo(.35, .45, .55, .2, .55, -.15); drop.absarc(0, -.15, .55, 0, Math.PI, true); drop.bezierCurveTo(-.55, .2, -.35, .45, 0, .95);
  const dm = new THREE.Mesh(new THREE.ExtrudeGeometry(drop, { depth: .12, bevelEnabled: true, bevelThickness: .03, bevelSize: .03, bevelSegments: 4, curveSegments: 24 }), acr(0xbfe0ff)); dm.position.set(-.45, -.2, 0); dm.castShadow = true; g.add(dm);
  // 해
  const sun = new THREE.Shape(); for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2, r = i % 2 ? .52 : .62; i ? sun.lineTo(Math.cos(a) * r, Math.sin(a) * r) : sun.moveTo(r, 0); } sun.closePath();
  const sm = new THREE.Mesh(new THREE.ExtrudeGeometry(sun, { depth: .12, bevelEnabled: true, bevelThickness: .03, bevelSize: .03, bevelSegments: 4 }), acr(0xffd98a)); sm.position.set(.5, -.15, 0); sm.castShadow = true; g.add(sm);
  const face = label(512, 512, (c, w, h) => { c.clearRect(0, 0, w, h); c.fillStyle = '#1b1024'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '900 200px Hahmlet, sans-serif'; c.fillText('결', w / 2, h / 2 + 10); });
  const fm = new THREE.Mesh(new THREE.PlaneGeometry(.5, .5), new THREE.MeshStandardMaterial({ map: face, transparent: true })); fm.position.set(-.45, -.25, .095); g.add(fm);
  const face2 = label(512, 512, (c, w, h) => { c.clearRect(0, 0, w, h); c.fillStyle = '#1b1024'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '900 200px Hahmlet, sans-serif'; c.fillText('락', w / 2, h / 2 + 10); });
  const fm2 = new THREE.Mesh(new THREE.PlaneGeometry(.5, .5), new THREE.MeshStandardMaterial({ map: face2, transparent: true })); fm2.position.set(.5, -.15, .095); g.add(fm2);
  g.userData.tick = (dt, idle, t) => { dm.rotation.y = Math.sin(t * 1.1) * .25; sm.rotation.y = Math.sin(t * .9 + 1) * .25; };
  g.position.y = -.2; return g;
}

// ---------- 젤리곰: glb 있으면 3D, 없으면 3면 그림 ----------
async function bear() {
  const g = new THREE.Group();
  try {
    if (!(window.GY && GY.GLB && GY.GLB.bear)) throw 0; // data.js에 GLB: {bear:'glb/jelly_bear.glb'} 가 적히면 3D
    const gltf = await new GLTFLoader().loadAsync(GY.GLB.bear);
    const m = gltf.scene; const box = new THREE.Box3().setFromObject(m), size = box.getSize(new THREE.Vector3()), c = box.getCenter(new THREE.Vector3());
    m.position.sub(c); m.scale.setScalar(2.2 / Math.max(size.x, size.y, size.z)); m.traverse(o => { if (o.isMesh) { o.castShadow = true; if (o.material) { o.material.roughness = Math.min(o.material.roughness ?? .5, .3); } } });
    g.add(m); g.userData.real = true;
  } catch (e) {
    // 3면 그림: 보는 각도에 따라 앞·옆·뒤를 바꿔 보여 준다
    const tl = new THREE.TextureLoader(); const tex = await Promise.all(['front', 'side', 'back'].map(n => tl.loadAsync(`sprites/j_bear_${n}.webp`)));
    tex.forEach(t => { t.colorSpace = THREE.SRGBColorSpace; });
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 2.4), new THREE.MeshBasicMaterial({ map: tex[0], transparent: true, alphaTest: .05 })); g.add(m);
    g.userData.sprite = { m, tex }; g.userData.flat = true;
  }
  return g;
}

export function mount(host) {
  unmount();
  host.innerHTML = `<div class="g3d"><div class="g3d-cv"></div>
    <div class="g3d-tabs">${ITEMS.map((it, i) => `<button type="button" data-i="${i}" class="${i ? '' : 'on'}"><b>${it.ko}</b><small>${it.sub}</small></button>`).join('')}</div>
    <p class="g3d-hint"><span>끌어서 돌리기 · 휠로 당겨 보기</span><em>${ITEMS[0].jp}</em></p></div>`;
  const cvHost = host.querySelector('.g3d-cv'), hint = host.querySelector('.g3d-hint em');
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(2, devicePixelRatio)); renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05; renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  cvHost.appendChild(renderer.domElement);
  const scene = new THREE.Scene(); const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(new RoomEnvironment(), .04).texture; scene.environmentIntensity = .9;
  const cam = new THREE.PerspectiveCamera(32, 1, .1, 50); cam.position.set(0, .4, 6.2);
  const key = new THREE.SpotLight(0xfff1e6, 60, 30, .7, .6, 1.4); key.position.set(3, 5, 4); key.castShadow = true; key.shadow.mapSize.set(1024, 1024); key.shadow.bias = -.0005; scene.add(key);
  const fill = new THREE.DirectionalLight(0xbfe0ff, 1.2); fill.position.set(-4, 2, 3); scene.add(fill);
  const rim = new THREE.DirectionalLight(0xf7c9dc, 2.2); rim.position.set(0, 3, -5); scene.add(rim);
  // 받침(그림자 받는 투명 원판) + 은은한 바닥 반사 느낌
  const floor = new THREE.Mesh(new THREE.CircleGeometry(2.6, 64), new THREE.ShadowMaterial({ opacity: .28 })); floor.rotation.x = -Math.PI / 2; floor.position.y = -1.45; floor.receiveShadow = true; scene.add(floor);
  const plate = new THREE.Mesh(new THREE.CylinderGeometry(2.1, 2.3, .12, 64), new THREE.MeshPhysicalMaterial({ color: 0xf3eef6, roughness: .25, clearcoat: 1, clearcoatRoughness: .1 })); plate.position.y = -1.52; plate.receiveShadow = true; scene.add(plate);
  const pivot = new THREE.Group(); scene.add(pivot);
  let cur = null, curI = -1, want = 0, vel = 0, dragging = false, lx = 0, ly = 0, idleT = 0, zoom = 1, raf = 0, last = performance.now(), t0 = last;
  const built = {};
  async function show(i) {
    if (i === curI) return; curI = i; host.querySelectorAll('.g3d-tabs button').forEach((b, j) => b.classList.toggle('on', j === i)); hint.textContent = ITEMS[i].jp;
    if (cur) pivot.remove(cur);
    try { await Promise.all(['900 100px Hahmlet', '400 30px "Gowun Batang"', '700 30px "Noto Serif JP"', '700 30px Pretendard'].map(f => document.fonts.load(f))); } catch (e) {}
    const k = ITEMS[i].k; if (!built[k]) built[k] = k === 'cassette' ? cassette() : k === 'cd' ? cd() : k === 'keyring' ? keyring() : await bear();
    if (curI !== i) return; cur = built[k]; pivot.add(cur); pivot.rotation.set(0, 0, 0); want = 0; vel = 0; zoom = 1; idleT = 0;
    host.querySelector('.g3d').classList.toggle('flat', !!cur.userData.flat);
  }
  function size() { const w = cvHost.clientWidth || 600, h = cvHost.clientHeight || 420; renderer.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); }
  size(); const ro = new ResizeObserver(size); ro.observe(cvHost);
  const el = renderer.domElement; el.style.touchAction = 'none';
  el.addEventListener('pointerdown', e => { dragging = true; lx = e.clientX; ly = e.clientY; el.setPointerCapture(e.pointerId); idleT = 0; });
  el.addEventListener('pointermove', e => { if (!dragging) return; const dx = e.clientX - lx, dy = e.clientY - ly; lx = e.clientX; ly = e.clientY; vel = dx * .006; pivot.rotation.y += vel; pivot.rotation.x = Math.max(-.9, Math.min(.9, pivot.rotation.x + dy * .004)); });
  const up = () => { dragging = false; }; el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
  el.addEventListener('wheel', e => { e.preventDefault(); zoom = Math.max(.7, Math.min(1.6, zoom - e.deltaY * .001)); }, { passive: false });
  host.querySelectorAll('.g3d-tabs button').forEach(b => b.addEventListener('click', () => show(+b.dataset.i)));
  function loop(now) { raf = requestAnimationFrame(loop); const dt = Math.min(.05, (now - last) / 1000); last = now; const t = (now - t0) / 1000;
    if (!dragging) { pivot.rotation.y += vel; vel *= .94; idleT += dt; if (idleT > 1.2) pivot.rotation.y += dt * .35; pivot.rotation.x += (0 - pivot.rotation.x) * .03; }
    cam.position.z += (6.2 / zoom - cam.position.z) * .1;
    if (cur) { cur.userData.tick && cur.userData.tick(dt, idleT > 1.2, t); cur.position.y = Math.sin(t * 1.3) * .04;
      const sp = cur.userData.sprite; if (sp) { // 3면 그림: 각도에 따라 앞·옆·뒤 바꾸기 + 카메라 보기
        const a = ((pivot.rotation.y % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2); const n = a < .8 || a > 5.5 ? 0 : a > 2.3 && a < 3.9 ? 2 : 1;
        sp.m.material.map = sp.tex[n]; sp.m.material.needsUpdate = true; sp.m.rotation.y = -pivot.rotation.y; sp.m.scale.x = (a > Math.PI && n === 1) ? -1 : 1; } }
    renderer.render(scene, cam); }
  show(0); raf = requestAnimationFrame(loop);
  R = { stop() { cancelAnimationFrame(raf); ro.disconnect(); renderer.dispose(); pm.dispose(); } };
}
export function unmount() { if (R) { R.stop(); R = null; } }
window.GYGoods3D = { mount, unmount };
