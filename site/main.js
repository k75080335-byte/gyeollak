// 결락 · 깊이 시안 — 그림 한 장을 깊이 지도로 입체화해서 스크롤로 걸어 들어간다
import * as THREE from 'three';
import Lenis from 'lenis';

const ZN = 1.5, ZF = 42, TAN = Math.tan(THREE.MathUtils.degToRad(25)), IMG_AR = 16 / 9;
const LITE = matchMedia('(pointer:coarse)').matches || Math.min(innerWidth, innerHeight) < 700;   // 폰·태블릿은 가볍게
const SEG = LITE ? [224, 126] : [480, 270];
const zOf = d => 1 / (d * (1 / ZN - 1 / ZF) + 1 / ZF);
const ray = (u, v, z, ar = IMG_AR) => new THREE.Vector3((u - .5) * 2 * TAN * ar * z, (v - .5) * 2 * TAN * z, -z);
const ease = t => t * t * (3 - 2 * t);
const clamp01 = t => Math.min(1, Math.max(0, t));
const seg = (t, a, b) => clamp01((t - a) / (b - a));

// 장면: 목표점(tx,ty)은 다음 장면이 열리는 소실점
const CUTS = [
  { id: 'keyhole', code: '00', title: '열쇠 구멍', tx: .472, ty: .726, travel: 3.7, rise: .0, portal: [-1, -.5], pow: 1.5, near: .3, edge: [.04, .03, 0],
    layered: { wall: .325, split: .47, flat: true, r: .118 }, gaze: [.56, .123, 1.6],   // v26: 첫 화면 정리(슈 12/04) — 구멍 속 흐린 '결' 글자와 안개를 뺌
    texts: [],
    mo: { id: 'keyhole_mo', ar: 9 / 16, tx: .498, ty: .602, travel: 5.3, layered: { wall: .22, split: .498, flat: true, r: .133 }, gaze: [.5, .1, 1.35], texts: [] } },
  { id: 'g_arch', code: 'G6', title: '장미 아치', tx: .5, ty: .50, travel: 3.0, rise: .0, pow: 1.2, flat: 10, texts: [],
    jellies: [['bear', .503, .345, .11, ' ', -1]] },   // 유성이 돋보기로 보는 자리에 곰젤리
  { id: 'g_toplaza', code: 'G7', title: '광장 앞', tx: .5, ty: .58, travel: 3.0, rise: .0, pow: 1.2, flat: 10, texts: [] },
  { id: 'hub', code: 'H', title: '분수 체스 광장', tx: .5, ty: .5, travel: .32, rise: .0, texts: [],
    jellies: [['bear', .19, .19, .40, '문태준'], ['fox', .37, .16, .36, '채유성'], ['dog', .64, .16, .33, '하진우'], ['leo', .82, .19, .33, '채류현']] },
  { id: 'walk4', code: 'A1', title: '장마의 잔향', tx: .5, ty: .66, travel: 1.0, rise: .0, pow: 1, flat: 10,   // 사람 사진은 떼지 않는다: 통짜 사진이 걸어오듯 천천히 가까워짐
    texts: [{ t: '장마의 잔향', u: .5, v: .3, z: 7.6, h: 1.15, w: 800, a: [.12, .4] },
            { t: '1ST ALBUM · ECHOES OF THE MONSOON', u: .5, v: .2, z: 7.6, h: .12, w: 600, ls: .3, a: [.2, .46] }],
    mo: { texts: [{ t: '장마의 잔향', u: .5, v: .3, z: 7.6, h: .58, w: 800, a: [.12, .4] },
                  { t: '1ST ALBUM', u: .5, v: .245, z: 7.6, h: .1, w: 600, ls: .3, a: [.2, .46] }] } },
];

const canvas = document.getElementById('gl');
// v26: WebGL이 안 되는 기기·브라우저는 열쇠구멍을 건너뛰고 바로 정원(그림 버전)으로
let renderer;
try { renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' }); }
catch (e) { location.replace('garden.html#hub'); throw e; }
renderer.setClearColor(0x14121a, 0);
const DPR = Math.min(devicePixelRatio || 1, LITE ? 1.25 : 1.75);
const loader = new THREE.TextureLoader();
const EMB = window.__A || {};   // 한 파일판은 그림을 안에 품는다
const tex = (src, lin) => new Promise(res => loader.load(EMB[src] || src, t => { t.colorSpace = THREE.NoColorSpace; t.minFilter = THREE.LinearFilter; t.generateMipmaps = false; if (lin) t.anisotropy = 1; res(t); }));

const VERT = `
uniform sampler2D uDepth; uniform float uCh; uniform vec4 uP; // zn zf tanx tany
varying vec2 vUv; varying float vD; varying float vVz;
void main(){
  vUv = uv; vec4 t = texture2D(uDepth, uv); float d = mix(t.r, t.g, uCh); vD = d;
  float z = 1.0 / (d * (1.0/uP.x - 1.0/uP.y) + 1.0/uP.y);
  vec3 p = vec3((uv.x-.5)*2.0*uP.z*z, (uv.y-.5)*2.0*uP.w*z, -z);
  vec4 mv = modelViewMatrix * vec4(p, 1.0); vVz = -mv.z;
  gl_Position = projectionMatrix * mv;
}`;
const FRAG = `
uniform sampler2D uMap; uniform sampler2D uDepth; uniform float uCh; uniform vec3 uEdge;
varying vec2 vUv; varying float vD; varying float vVz;
void main(){
  if (uCh < .5) {   // 깊이가 끊기는 곳의 늘어진 면은 버림 → 뒷층이 메움
    vec2 e = vec2(1.6/960., 1.6/540.); float d = texture2D(uDepth, vUv).r;
    float g = max(max(abs(texture2D(uDepth, vUv + vec2(e.x,0.)).r - d), abs(texture2D(uDepth, vUv - vec2(e.x,0.)).r - d)),
                  max(abs(texture2D(uDepth, vUv + vec2(0.,e.y)).r - d), abs(texture2D(uDepth, vUv - vec2(0.,e.y)).r - d)));
    if (g > uEdge.x || abs(d - vD) > uEdge.y) discard;
  } else if (uEdge.z > 0.) {   // 뒷층도 구멍 가장자리에서는 늘어진 면을 버림
    vec2 e = vec2(1.6/960., 1.6/540.); float d = texture2D(uDepth, vUv).g;
    float g = max(max(abs(texture2D(uDepth, vUv + vec2(e.x,0.)).g - d), abs(texture2D(uDepth, vUv - vec2(e.x,0.)).g - d)),
                  max(abs(texture2D(uDepth, vUv + vec2(0.,e.y)).g - d), abs(texture2D(uDepth, vUv - vec2(0.,e.y)).g - d)));
    if (g > uEdge.z) discard;
  }
  gl_FragColor = vec4(texture2D(uMap, vUv).rgb, 1.0 - texture2D(uDepth, vUv).b);   // 파랑 채널 = 구멍(다음 장면이 비치는 곳)
}`;

function textTex(str, { weight = 800, ls = 0, px = 220, smoke = 0 } = {}) {
  const c = document.createElement('canvas'), x = c.getContext('2d');
  const font = `${weight} ${px}px Pretendard, sans-serif`;
  x.font = font; if ('letterSpacing' in x) x.letterSpacing = (ls * px) + 'px';
  const w = Math.ceil(x.measureText(str).width + px * .3), h = Math.ceil(px * 1.3);
  c.width = Math.min(w, 4096); c.height = h; const k = c.width / w;
  x.scale(k, 1); x.font = font; if ('letterSpacing' in x) x.letterSpacing = (ls * px) + 'px';
  x.textBaseline = 'middle'; x.fillStyle = '#fff';
  if (smoke) {   // 연기로 쓴 글자: 번진 층을 여러 겹 깔고 또렷한 층은 옅게
    for (const [b, a] of [[px * .16, .5], [px * .07, .6], [px * .025, .55]]) { x.filter = `blur(${b}px)`; x.globalAlpha = a; x.fillText(str, px * .15, h * .52); }
    x.filter = 'none'; x.globalAlpha = .28; }
  x.fillText(str, px * .15, h * .52); x.globalAlpha = 1;
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.NoColorSpace; t.minFilter = THREE.LinearFilter; t.generateMipmaps = false;
  return { t, ar: w / h };
}

const SQUISH = { t0: -1e9, hit: null, zoom: null }, fadeOf = () => 1 - seg(g, 1.72, 1.82);
// 열쇠구멍 장면: 깊이로 밀지 않고 납작한 층으로 — 빈 벽 + 멤버 컷아웃(좌·우) + 그림자
const L_VERT = `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;
const L_WALL = `uniform sampler2D uMap, uDepth; varying vec2 vUv; void main(){ gl_FragColor = vec4(texture2D(uMap, vUv).rgb, 1.0 - texture2D(uDepth, vUv).r); }`;
const L_PPL = `uniform sampler2D uMap, uDepth; uniform float uSide, uSplit, uFade, uShadow; varying vec2 vUv;
void main(){
  if ((vUv.x - uSplit) * uSide < 0.) discard;
  if (uShadow > .5) {   // 벽에 떨어지는 부드러운 그림자
    float a = 0.; vec2 o = vec2(.006 * uSide * -1., -.012);
    for (int i = -2; i <= 2; i++) for (int j = -2; j <= 2; j++) a += texture2D(uMap, vUv - o + vec2(float(i), float(j)) * .0045).a;
    a = a / 25. * (1. - texture2D(uDepth, vUv).r) * .42 * uFade; if (a < .004) discard;
    gl_FragColor = vec4(.16, .13, .17, a);
  } else { vec4 t = texture2D(uMap, vUv); float a = t.a * uFade; if (a < .01) discard; gl_FragColor = vec4(t.rgb, a); }
}`;
const L_FLAT = c => c.layered && c.layered.flat;
async function buildLayers(c, scene, depth) {
  const L = c.layered, [plate, ppl, mask] = await Promise.all([tex(`layers/${c.id}_${L_FLAT(c) ? 'full' : 'plate'}.webp`), L_FLAT(c) ? null : tex(`layers/${c.id}_people.webp`), tex(`layers/${c.id}_mask.png`, true)]); depth = mask;   // 구멍 모양은 빈 벽 그림에서 딴 마스크
  const zW = zOf(L.wall), zP = zW * .95;
  const plane = z => new THREE.PlaneGeometry(2 * TAN * c.ar * z, 2 * TAN * z);
  const wall = new THREE.Mesh(plane(zW), new THREE.ShaderMaterial({ vertexShader: L_VERT, fragmentShader: L_WALL, uniforms: { uMap: { value: plate }, uDepth: { value: depth } } }));
  wall.position.z = -zW; wall.frustumCulled = false; scene.add(wall);
  const blend = { transparent: true, depthWrite: false, depthTest: false, blending: THREE.CustomBlending, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneMinusSrcAlphaFactor };
  if (L.flat) { c.groups = null; c.stopAt = .8 * 2 * L.r * c.ar / Math.hypot(c.ar, 1) * zW; c.zW = zW; return; }   // 멤버를 떼어 움직이지 않음: 누끼 자국이 생길 일이 없다
  c.groups = [-1, 1].map(side => { const g = new THREE.Group(), u = sh => ({ uMap: { value: ppl }, uDepth: { value: depth }, uSide: { value: side }, uSplit: { value: L.split }, uFade: { value: 1 }, uShadow: { value: sh } });
    const s = new THREE.Mesh(plane(zW * .998), new THREE.ShaderMaterial({ vertexShader: L_VERT, fragmentShader: L_PPL, uniforms: u(1), ...blend })); s.position.z = -zW * .998; s.renderOrder = 1;
    const p = new THREE.Mesh(plane(zP), new THREE.ShaderMaterial({ vertexShader: L_VERT, fragmentShader: L_PPL, uniforms: u(0), ...blend })); p.position.z = -zP; p.renderOrder = 2;
    s.frustumCulled = p.frustumCulled = false; g.add(s, p); scene.add(g); return { g, side, s, p }; });
  // 화면 전체가 구멍의 둥근 부분 안에 들어올 때까지 다가간다(벽 가장자리가 화면에 남지 않게)
  c.stopAt = .8 * 2 * L.r * c.ar / Math.hypot(c.ar, 1) * zW; c.zW = zW;
}

async function buildCut(c) {
  if (innerHeight > innerWidth && c.mo) Object.assign(c, c.mo);   // 폰 세로용 그림이 따로 있으면 그걸로
  c.ar = c.ar || IMG_AR;
  const [map, bg, depth] = await Promise.all([tex(`img/${c.id}.webp`), tex(`depth/${c.id}_bg.webp`), tex(`depth/${c.id}.png`, true)]);
  const scene = new THREE.Scene();
  const geo = new THREE.PlaneGeometry(1, 1, SEG[0], SEG[1]);
  const mk = (m, ch) => { const mesh = new THREE.Mesh(geo, new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG,
    uniforms: { uMap: { value: m }, uDepth: { value: depth }, uCh: { value: ch }, uEdge: { value: new THREE.Vector3(...(c.edge || [.10, .07, 0])) }, uP: { value: new THREE.Vector4(ZN, ZF, TAN * c.ar, TAN) } } }));
    mesh.frustumCulled = false; mesh.renderOrder = ch ? 0 : 1; scene.add(mesh); return mesh; };
  if (c.layered) await buildLayers(c, scene, depth);
  else if (c.flat) { const z = c.flat, OS = 1.14, pm = new THREE.Mesh(new THREE.PlaneGeometry(2 * TAN * c.ar * z * OS, 2 * TAN * z * OS), new THREE.MeshBasicMaterial({ map })); /* v26: 카메라가 아래로 다가갈 때 판 위쪽 끝(검은 띠)이 보이지 않게 14% 여유 */ pm.position.z = -z; pm.frustumCulled = false; scene.add(pm); }
  else { mk(bg, 1); mk(map, 0); }
  // 깊이 읽기용
  const dc = document.createElement('canvas'); dc.width = 320; dc.height = 180; const dx = dc.getContext('2d', { willReadFrequently: true }); dx.drawImage(depth.image, 0, 0, 320, 180);
  const dAt = (u, v) => dx.getImageData(Math.round(u * 319), Math.round((1 - v) * 179), 1, 1).data[0] / 255;
  // 공간 안의 글자 — 깊이 판정을 켜서 기둥·분수 뒤로 가려진다
  c.tm = (c.texts || []).map(o => { const { t, ar } = textTex(o.t, { weight: o.w || 800, ls: o.ls || 0, smoke: o.smoke || 0 });
    const m = new THREE.Mesh(new THREE.PlaneGeometry(o.h * ar, o.h), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, opacity: 0, color: o.c || 0xfffaf2, blending: THREE.CustomBlending, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneMinusSrcAlphaFactor }));
    m.position.copy(ray(o.u, o.v, o.z, c.ar)); m.userData.y0 = m.position.y; m.renderOrder = 3; scene.add(m); return { m, o }; });
  // 젤리 — 발 위치의 깊이에 세운다
  c.jm = await Promise.all((c.jellies || []).map(async ([n, u, v, hf, label, at0], i) => { const t = await tex(`sprites/j_${n}_hi.webp`); const ar = t.image.width / t.image.height;
    const z = zOf(dAt(u, v)) * .97, H = hf * 2 * TAN * z, g = new THREE.Group();
    const sh = new THREE.Mesh(new THREE.CircleGeometry(.5, 32), new THREE.MeshBasicMaterial({ color: 0x2a1830, transparent: true, opacity: .34, depthWrite: false, depthTest: false })); sh.scale.set(H * ar * .95, H * .1, 1); sh.position.y = H * .02; sh.renderOrder = 2; g.add(sh);
    const sp = new THREE.Mesh(new THREE.PlaneGeometry(H * ar, H).translate(0, H / 2, 0), new THREE.MeshBasicMaterial({ map: t, transparent: true, alphaTest: .02, depthWrite: false, depthTest: false })); sp.renderOrder = 4; g.add(sp);
    const { t: lt, ar: lar } = textTex(label, { weight: 700 }); const lh = H * .14;
    const lb = new THREE.Mesh(new THREE.PlaneGeometry(lh * lar, lh), new THREE.MeshBasicMaterial({ map: lt, transparent: true, depthWrite: false, depthTest: false, color: 0xfffaf2, opacity: 0 })); lb.position.y = H * 1.1; lb.renderOrder = 5; g.add(lb);
    // 통짜 사진 장면에서는 사진 면 위에 놓고, 멀리 있는 만큼 작게 그린다
    const pl = (uu, vv) => { const zd = zOf(dAt(uu, vv)) * .97; return c.flat ? { p: ray(uu, vv, c.flat * .99, c.ar), s: c.flat * .99 / zd } : { p: ray(uu, vv, zd, c.ar), s: 1 }; };
    const P0 = pl(u, v); g.position.copy(P0.p); g.scale.setScalar(P0.s); scene.add(g);
    let guide = null;
    if (at0 < 0) { const [side, back] = await Promise.all([tex(`sprites/j_${n}_side.webp`), tex(`sprites/j_${n}_back.webp`)]);
      const v1 = .425, P1 = pl(u, v1); guide = { front: t, side, back, p0: P0.p.clone(), p1: P1.p, p2: P1.p.clone().add(new THREE.Vector3(H * 2.6 * P1.s, 0, c.flat ? 0 : -H * .4)), s0: P0.s, s1: P1.s, H }; }
    return { g, sp, sh, lb, ph: i * 1.7, at: at0 ?? .22 + i * .1, guide }; }));
  const cam = new THREE.PerspectiveCamera(50, 1, c.near || .05, 120);
  c.scene = scene; c.cam = cam; c.dir = ray(c.tx, c.ty, 1, c.ar).normalize();
  if (c.stopAt) { c.travel = (c.zW - c.stopAt) / -c.dir.z - .06; cam.near = Math.min(cam.near, c.stopAt * .4); cam.updateProjectionMatrix(); }
  return c;
}

// 합성: 다음 장면이 소실점에서 둥글게 열린다
const post = new THREE.ShaderMaterial({
  uniforms: { tA: { value: null }, tB: { value: null }, uT: { value: 0 }, uC: { value: new THREE.Vector2(.5, .5) }, uAr: { value: 1 }, uRush: { value: 0 }, uPortal: { value: 0 }, uHaze: { value: 0 }, uBz: { value: new THREE.Vector3(.5, .5, 1) } },
  vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }`,
  fragmentShader: `
  uniform sampler2D tA, tB; uniform float uT, uAr, uRush, uPortal, uHaze; uniform vec3 uBz; uniform vec2 uC; varying vec2 vUv;
  void main(){
    vec2 d = vUv - uC; float r = length(d * vec2(uAr, 1.));
    // A: 소실점으로 빨려 드는 방사형 번짐
    vec3 a = vec3(0.); float k = uRush * (.02 + r * .10);
    for (int i = 0; i < 8; i++) { float f = float(i) / 7.; a += texture2D(tA, uC + d * (1. - k * f)).rgb; } a /= 8.;
    vec3 col = a;
    if (uPortal > 0.) { float hole = 1. - texture2D(tA, vUv).a; vec3 b = texture2D(tB, uBz.xy + (vUv - uBz.xy) / uBz.z).rgb; b = mix(b, vec3(1., .96, .9), uHaze * .5) + uHaze * .1;   // 처음엔 역광에 묻혀 있다가 다가갈수록 선명
      col = mix(col, b, hole * uPortal); }   // 구멍 속으로 다음 장면이 비침
    if (uT > 0.) {
      float e = .10 + uT * .2, R = pow(uT, 1.5) * (.58 * sqrt(uAr * uAr + 1.) + e);
      float m = 1. - smoothstep(R - e, R, r);
      vec3 b = texture2D(tB, uC + d * (1. - (1. - uT) * .10)).rgb;
      col = mix(col, b, m);
      float ring = smoothstep(R - e * 1.6, R - e * .2, r) * (1. - smoothstep(R - e * .2, R + e * .5, r));
      col += vec3(1., .93, .9) * ring * .28 * (1. - uT);
    }
    float v = smoothstep(1.25, .35, length((vUv - .5) * vec2(1.1, 1.))); col *= mix(.86, 1., v);
    gl_FragColor = vec4(col, 1.);
  }` });
const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), post); const qScene = new THREE.Scene(); qScene.add(quad); const qCam = new THREE.Camera();
let rtA, rtB, vw = 1, vh = 1;
function resize() {
  vw = innerWidth; vh = innerHeight; renderer.setPixelRatio(DPR); renderer.setSize(vw, vh, false);
  const w = Math.round(vw * DPR), h = Math.round(vh * DPR);
  rtA?.dispose(); rtB?.dispose();
  const o = { depthBuffer: true, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter };
  rtA = new THREE.WebGLRenderTarget(w, h, o); rtB = new THREE.WebGLRenderTarget(w, h, o);
  const ar = vw / vh;
  post.uniforms.uAr.value = ar;
  CUTS.forEach(c => { if (!c.cam) return; const fov = ar > c.ar ? 2 * Math.atan(TAN * c.ar / ar) : 2 * Math.atan(TAN);
    c.cam.aspect = ar; c.cam.fov = THREE.MathUtils.radToDeg(fov) * .94; c.cam.updateProjectionMatrix();
    const tanH = Math.tan(fov * .94 / 2) * ar;   // 글자가 화면 폭을 넘지 않게 (폰 세로)
    (c.tm || []).forEach(({ m, o }) => { const w = m.geometry.parameters.width, vis = 2 * tanH * o.z * (o.fit || .84); m.scale.setScalar(Math.min(1, vis / w)); }); });
}

// 스크롤 → 전체 진행 g (0..N). 장면 i는 g∈[i-OV, i+1], i+1-OV부터 다음 장면이 열림
const N = CUTS.length, OV = .28;
let g = 0, gT = 0, mx = 0, my = 0, mxT = 0, myT = 0, forced = null;
const local = i => i === 0 ? clamp01(g) : clamp01((g - i + OV) / (1 + OV));
function pose(c, p, time) {
  const e = c.pow ? Math.pow(p, c.pow) : ease(p), cam = c.cam, port = vw < vh;
  const sway = port ? .5 : 1;
  cam.position.copy(c.dir).multiplyScalar(.06 + c.travel * e);
  cam.position.x += mx * .07 * sway + Math.sin(time * .23) * .012; cam.position.y += -my * .045 * sway + c.rise * e + Math.cos(time * .19) * .008;
  const look = cam.position.clone().add(new THREE.Vector3(c.dir.x * (c.layered ? 0 : .5) + mx * .018, c.dir.y * (c.layered ? 0 : .5) - my * .012, -1));
  cam.lookAt(look);
  if (c.groups) { const k = ease(seg(p, .1, .7)), f = 1 - ease(seg(p, .52, .7));
    c.groups.forEach(({ g, side, s, p: pm }) => { g.position.x = side * c.layered.slide * k * (port ? .7 : 1); s.material.uniforms.uFade.value = f * (1 - k * .5); pm.material.uniforms.uFade.value = f; }); }
  c.tm.forEach(({ m, o }) => { let a = ease(seg(p, o.a[0], o.a[1])); if (o.out) { const q = ease(seg(p, o.out[0], o.out[1])); a *= 1 - q; if (o.scatter) { m.scale.set(1 + q * o.scatter * 1.25, 1 + q * o.scatter * .8, 1); m.position.y = m.userData.y0 + q * .28 * m.geometry.parameters.height; } } m.material.opacity = a * .96; m.position.y = ray(o.u, o.v, o.z).y + (1 - a) * -.25; m.visible = a > .003; });
  c.jm.forEach(({ g: grp, sp, sh, lb, guide }) => { if (!guide) return;
    // 길잡이 곰: 안개가 걷히면 두 번 폴짝 인사 → 옆으로 돌아섬 → 등을 보이고 길을 따라 통통 뛰어 앞장섬
    const q = g, hi = seg(q, .3, .52), go = ease(seg(q, .78, 1.5)), off = ease(seg(q, 1.5, 1.82));   // go: 길 따라 앞장섬, off: 석상 앞에서 옆으로 빠짐
    const greet = Math.abs(Math.sin(hi * Math.PI * 2)) * (hi > 0 && hi < 1 ? 1 : 0), run = go > 0 && go < 1 ? Math.abs(Math.sin(go * Math.PI * 7)) : off > 0 && off < 1 ? Math.abs(Math.sin(off * Math.PI * 3)) : 0;
    const want = q < .58 ? guide.front : q < .74 || off > 0 ? guide.side : guide.back; if (sp.material.map !== want) { sp.material.map = want; sp.material.needsUpdate = true; }
    grp.position.lerpVectors(guide.p0, guide.p1, go); if (off > 0) grp.position.lerpVectors(guide.p1, guide.p2, off); grp.scale.setScalar(guide.s0 + (guide.s1 - guide.s0) * go);
    const hop = greet * .32 + run * .22, sq = 1 - (greet + run) * .06;
    // 누르면 납작해졌다가 뿌잉 하고 돌아옴
    const e = (performance.now() - SQUISH.t0) / 1000, sy = e < 0 || e > 1.4 ? 1 : e < .1 ? 1 - .58 * (e / .1) : 1 - .58 * Math.exp(-(e - .1) * 5.5) * Math.cos((e - .1) * 19);
    sp.position.y = hop * guide.H * (sy < .98 ? .2 : 1); sp.scale.set((2 - sq) * (1 + (1 - sy) * .85), sq * sy, 1);
    c.cam.updateMatrixWorld(); const top = grp.position.clone(); top.y += guide.H * .5 * grp.scale.x; const n = top.clone().project(c.cam), n2 = grp.position.clone().project(c.cam);
    SQUISH.hit = fadeOf(go) > .3 ? { c, u: n.x * .5 + .5, v: n.y * .5 + .5, r: Math.abs(n.y - n2.y) * .5 } : null; sp.rotation.z = q < .3 ? Math.sin(time * .7) * .04 : 0;
    const fade = 1 - seg(off, .7, 1); sp.material.opacity = fade; sp.visible = fade > .01; sh.material.opacity = .34 * fade * (1 - hop * 2.2); });
  c.jm.forEach(({ sp, sh, lb, ph, at, guide }) => { if (guide) return; const k = seg(p, at, at + .16), pop = k <= 0 ? 0 : 1 + Math.sin(k * Math.PI) * .18 * (1 - k) - Math.pow(1 - k, 3);   // 통 하고 올라옴
    const calm = at < 0;   // 멀리 서 있는 젤리는 떨지 않고 천천히 갸웃거리기만
    const s = calm ? 0 : Math.sin(time * 2.1 + ph), hop = calm ? 0 : Math.max(0, Math.sin(time * 1.3 + ph * 2.3)) ** 6 * .05; if (calm) sp.rotation.z = Math.sin(time * .7) * .045;
    sp.scale.set(pop * (1 - s * .02), pop * (1 + s * .03), 1); sp.position.y = hop * sp.geometry.parameters.height; sp.visible = pop > .01;
    sh.material.opacity = .34 * Math.min(1, pop) * (1 - hop * 6); lb.material.opacity = ease(seg(p, at + .14, at + .3)); });
}
const ui = { code: document.getElementById('code'), title: document.getElementById('title'), bar: document.getElementById('bar'), hint: document.getElementById('hint'), enter: document.getElementById('enter') };
let shown = -1;
function frame(ms) {
  const time = ms / 1000;
  if (forced != null) g = gT = forced; else g += (gT - g) * .12;
  mx += (mxT - mx) * .06; my += (myT - my) * .06;
  const i = Math.min(N - 1, Math.floor(g + 1e-6)), A = CUTS[i], B = CUTS[i + 1];
  const t = B && !A.layered ? seg(g, i + 1 - OV, i + 1) : 0;   // 열쇠구멍은 구멍 원 안으로 완전히 지나가므로 따로 덮어 바꾸지 않는다
  pose(A, local(i), time);
  renderer.setRenderTarget(rtA); renderer.render(A.scene, A.cam);
  const portal = B && A.portal ? ease(seg(local(i), A.portal[0], A.portal[1])) : 0;
  if (B && (t > 0 || portal > 0)) { pose(B, local(i + 1), time); renderer.setRenderTarget(rtB); renderer.render(B.scene, B.cam); }
  { const z = A.gaze ? 1 + (A.gaze[2] - 1) * (1 - ease(seg(local(i), .05, .9))) : 1; post.uniforms.uBz.value.set(A.gaze ? A.gaze[0] : .5, A.gaze ? A.gaze[1] : .5, z); }   // 구멍 속 정원을 당겨서 조각상이 멤버들 시선 높이에 오게
  SQUISH.zoom = B && A.layered ? post.uniforms.uBz.value : null;
  post.uniforms.uPortal.value = portal; post.uniforms.uHaze.value = A.haze ? 1 - ease(seg(local(i), A.haze[0], A.haze[1])) : 0;
  // 소실점의 화면 좌표
  const tp = A.cam.position.clone().add(A.dir.clone().multiplyScalar(30)).project(A.cam);
  post.uniforms.tA.value = rtA.texture; post.uniforms.tB.value = rtB.texture; post.uniforms.uT.value = ease(t);
  post.uniforms.uC.value.set(tp.x * .5 + .5, tp.y * .5 + .5); post.uniforms.uRush.value = B && !A.layered ? ease(seg(g, i + .74, i + 1)) : 0;
  renderer.setRenderTarget(null); renderer.render(qScene, qCam);
  const cur = (A.layered ? local(i) > .85 : t > .5) ? i + 1 : i;
  if (cur !== shown) { shown = cur; ui.code.textContent = CUTS[cur].code; ui.title.textContent = CUTS[cur].title; }
  ui.bar.style.transform = `scaleY(${g / (N - .0001)})`; ui.hint.classList.toggle('off', g > .08); { const end = g > N - .55; ui.enter.classList.toggle('on', end); document.body.classList.toggle('at-end', end); }   // v25: 마지막 컷에서 본체 정원(허브)으로
  requestAnimationFrame(frame);
}

(async () => {
  await document.fonts.load('800 100px Pretendard', '결락 GYEOLLAK 장마의 잔향'); await document.fonts.ready;
  await Promise.all(CUTS.map(buildCut));
  resize(); addEventListener('resize', resize);
  const lenis = new Lenis({ lerp: .085, wheelMultiplier: .9, touchMultiplier: 1.4, syncTouch: false });
  lenis.on('scroll', ({ scroll, limit }) => { gT = (scroll / limit) * (N - .001); });
  const raf = t => { lenis.raf(t); requestAnimationFrame(raf); }; requestAnimationFrame(raf);
  const bearAt = e => { const h = SQUISH.hit; if (!h) return false;
    let u = h.u, v = h.v, r = h.r; const z = SQUISH.zoom; if (z) { u = z.x + (u - z.x) * z.z; v = z.y + (v - z.y) * z.z; r *= z.z; }
    const dx = (e.clientX / innerWidth - u) * innerWidth, dy = ((1 - e.clientY / innerHeight) - v) * innerHeight; return Math.hypot(dx, dy) < Math.max(34, r * innerHeight * 1.1); };
  addEventListener('pointerdown', e => { if (bearAt(e)) SQUISH.t0 = performance.now(); });
  addEventListener('pointermove', e => { if (e.pointerType !== 'touch') document.body.style.cursor = bearAt(e) ? 'pointer' : ''; });
  addEventListener('pointermove', e => { if (e.pointerType === 'touch') return; mxT = e.clientX / vw * 2 - 1; myT = e.clientY / vh * 2 - 1; });
  addEventListener('deviceorientation', e => { if (e.gamma == null) return; mxT = THREE.MathUtils.clamp(e.gamma / 25, -1, 1); myT = THREE.MathUtils.clamp((e.beta - 45) / 30, -1, 1); });
  window.__gy = { sq: SQUISH, squishAt: () => { const h = SQUISH.hit, z = SQUISH.zoom; return h && { x: (z ? z.x + (h.u - z.x) * z.z : h.u) * innerWidth, y: (1 - (z ? z.y + (h.v - z.y) * z.z : h.v)) * innerHeight }; }, set: v => { forced = v; }, mouse: (x, y) => { mx = mxT = x; my = myT = y; }, get g() { return g; } };
  // 소리: 첫 화면 오르골(첫눈이 오면). 브라우저가 자동 재생을 막으므로 버튼으로 켠다
  const au = new Audio(EMB['audio/firstsnow_musicbox.mp3'] || 'audio/firstsnow_musicbox.mp3'); au.loop = true; au.volume = 0;
  const sb = document.getElementById('snd'), st = document.getElementById('sndt'); let on = false, vol = 0;
  // 재생이 실제로 시작됐을 때만 '켜짐'. 실패하면 '소리 켜기'로 되돌린다 (12/04 수정)
  let busy = false;
  const ui = () => { sb.classList.toggle('on', on); sb.setAttribute('aria-pressed', on); st.textContent = on ? '첫눈이 오면 (오르골)' : '소리 켜기 · 첫눈이 오면 (오르골)'; };
  const off = () => { on = false; busy = false; ui(); };
  au.addEventListener('error', off);
  sb.addEventListener('click', () => {
    if (busy) return;
    if (on) { on = false; ui(); return; }
    busy = true;
    let p; try { p = au.play(); } catch (e) { off(); return; }
    Promise.resolve(p).then(() => { busy = false; if (au.paused) { off(); return; } on = true; ui(); }, off);
  });
  setInterval(() => { const want = on ? .8 * (1 - clamp01((g - 3.2) / .8)) : 0; vol += (want - vol) * .12; au.volume = clamp01(vol); if (!on && !busy && vol < .01 && !au.paused) au.pause(); }, 50);   // 앨범 구간에 가까워지면 잦아든다
  requestAnimationFrame(frame);
  document.getElementById('load').classList.add('off');
})();
