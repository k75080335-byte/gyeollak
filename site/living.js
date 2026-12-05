/* 결락 v26 — 살아 있는 정원 (GYLive)
   지금 보고 있는 컷의 그림을 WebGL로 다시 그린다. 그림은 그대로, 그 위에서
   ① 꽃·잎은 바람에 흔들리고 ② 물은 일렁이고 ③ 하늘은 천천히 흐르고 ④ 커서·폰 기울기를 따라 깊이 시차가 생기고
   ⑤ 손(커서·손가락)이 지나가면 물감처럼 번지는 유체가 그림을 굴절시키며 꽃 색으로 물든다. ⑥ 꽃잎이 떠다닌다.
   캔버스는 그 컷의 .cam 안(그림 바로 위, 핫스팟·젤리 아래)에 들어가서 컷 전환 마스크·확대를 그대로 따라간다.
   유체 계산은 Jos Stam의 Stable Fluids 방식. 구조는 PavelDoGreat/WebGL-Fluid-Simulation(MIT)을 참고해 새로 씀.
   품질: high(PC) → low(폰: 격자·반복↓, 30fps) → off(느리면 자동으로 끄고 원래 그림으로). 모션 줄이기 = off. */
(function () {
  'use strict';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const MOBILE = matchMedia('(pointer: coarse)').matches || Math.min(innerWidth, innerHeight) < 700;
  const Q = location.search.match(/live=(\w+)/); // ?live=off|low|high 검수용
  let tier = Q ? Q[1] : reduce ? 'off' : MOBILE ? 'low' : 'high';
  const api = { on: false, attach() {}, preload() {}, splat() {}, trans() { return false; }, get tier() { return tier; }, get tt() { return transT; } };
  window.GYLive = api;
  if (tier === 'off') return;

  const canvas = document.createElement('canvas');
  canvas.className = 'live'; canvas.setAttribute('aria-hidden', 'true');
  const params = { alpha: false, depth: false, stencil: false, antialias: false, premultipliedAlpha: false, preserveDrawingBuffer: false, powerPreference: 'high-performance' };
  let gl = canvas.getContext('webgl2', params); const GL2 = !!gl;
  if (!gl) gl = canvas.getContext('webgl', params);
  if (!gl) { tier = 'off'; return; }

  // 반정밀 부동소수 텍스처 (유체용). 없으면 유체 없이 바람·물결만
  let HF = null, LIN = false;
  if (GL2) { gl.getExtension('EXT_color_buffer_float'); LIN = !!gl.getExtension('OES_texture_float_linear') || true; HF = { type: gl.HALF_FLOAT, internal: gl.RGBA16F, format: gl.RGBA }; }
  else { const h = gl.getExtension('OES_texture_half_float'); LIN = !!gl.getExtension('OES_texture_half_float_linear'); if (h) HF = { type: h.HALF_FLOAT_OES, internal: gl.RGBA, format: gl.RGBA }; }
  if (HF && !fboOK(HF)) HF = null;
  function fboOK(f) { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, f.internal, 4, 4, 0, f.format, f.type, null);
    const b = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, b); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
    const ok = gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE; gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.deleteFramebuffer(b); gl.deleteTexture(t); return ok; }

  const CFG = tier === 'high'
    ? { SIM: 128, DYE: 512, PIT: 16, CURL: 18, VDISS: .35, DDISS: 1.2, PRESSURE: .8, RADIUS: .0022, FORCE: 5200, DPR: Math.min(devicePixelRatio || 1, 1.5) }
    : { SIM: 64, DYE: 256, PIT: 8, CURL: 14, VDISS: .3, DDISS: 1.1, PRESSURE: .8, RADIUS: .0045, FORCE: 4200, DPR: 1 };
  const FLUID = !!HF;

  // ---------- 셰이더 ----------
  const VS = `precision highp float; attribute vec2 aP; varying vec2 vUv; varying vec2 vL; varying vec2 vR; varying vec2 vT; varying vec2 vB; uniform vec2 texel;
void main(){ vUv=aP*.5+.5; vL=vUv-vec2(texel.x,0.); vR=vUv+vec2(texel.x,0.); vT=vUv+vec2(0.,texel.y); vB=vUv-vec2(0.,texel.y); gl_Position=vec4(aP,0.,1.); }`;
  const HD = 'precision highp float; precision highp sampler2D; varying vec2 vUv; varying vec2 vL; varying vec2 vR; varying vec2 vT; varying vec2 vB;\n';
  const FS = {
    copy: `uniform sampler2D T; uniform float k; void main(){ gl_FragColor=k*texture2D(T,vUv); }`,
    splat: `uniform sampler2D T; uniform float asp; uniform vec3 c; uniform vec2 p; uniform float r;
      void main(){ vec2 d=vUv-p; d.x*=asp; gl_FragColor=vec4(texture2D(T,vUv).xyz+exp(-dot(d,d)/r)*c,1.); }`,
    advect: `uniform sampler2D V; uniform sampler2D S; uniform vec2 texel; uniform float dt; uniform float diss;
      void main(){ vec2 co=vUv-dt*texture2D(V,vUv).xy*texel; gl_FragColor=texture2D(S,co)/(1.+diss*dt); }`,
    div: `uniform sampler2D V; void main(){ float L=texture2D(V,vL).x, R=texture2D(V,vR).x, T=texture2D(V,vT).y, B=texture2D(V,vB).y; vec2 C=texture2D(V,vUv).xy;
      if(vL.x<0.)L=-C.x; if(vR.x>1.)R=-C.x; if(vT.y>1.)T=-C.y; if(vB.y<0.)B=-C.y; gl_FragColor=vec4(.5*(R-L+T-B),0.,0.,1.); }`,
    curl: `uniform sampler2D V; void main(){ gl_FragColor=vec4(.5*(texture2D(V,vR).y-texture2D(V,vL).y-texture2D(V,vT).x+texture2D(V,vB).x),0.,0.,1.); }`,
    vort: `uniform sampler2D V; uniform sampler2D C; uniform float curl; uniform float dt; void main(){
      float L=texture2D(C,vL).x, R=texture2D(C,vR).x, T=texture2D(C,vT).x, B=texture2D(C,vB).x, M=texture2D(C,vUv).x;
      vec2 f=.5*vec2(abs(T)-abs(B),abs(R)-abs(L)); f/=length(f)+.0001; f*=curl*M; f.y*=-1.;
      gl_FragColor=vec4(clamp(texture2D(V,vUv).xy+f*dt,-1000.,1000.),0.,1.); }`,
    pres: `uniform sampler2D P; uniform sampler2D D; void main(){ gl_FragColor=vec4((texture2D(P,vL).x+texture2D(P,vR).x+texture2D(P,vT).x+texture2D(P,vB).x-texture2D(D,vUv).x)*.25,0.,0.,1.); }`,
    grad: `uniform sampler2D P; uniform sampler2D V; void main(){ vec2 v=texture2D(V,vUv).xy-vec2(texture2D(P,vR).x-texture2D(P,vL).x,texture2D(P,vT).x-texture2D(P,vB).x); gl_FragColor=vec4(v,0.,1.); }`,
  };
  // 장면: 그림 + 바람 + 물결 + 하늘 + 깊이 시차 + 유체 굴절·물감 + 꽃잎 + 빛
  const SCENE = `uniform sampler2D uImg; uniform sampler2D uPrev; uniform float uMix; uniform vec2 uImgAsp; uniform float uAsp;
uniform sampler2D uNext; uniform float uT; uniform float uNAsp;
uniform sampler2D uVel; uniform sampler2D uDye; uniform float uFluid; uniform float uTime; uniform vec2 uMouse; uniform float uLive; uniform float uWater; uniform float uPetal;
float h21(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float nz(vec2 p){ vec2 i=floor(p), f=fract(p), u=f*f*(3.-2.*f); return mix(mix(h21(i),h21(i+vec2(1,0)),u.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),u.x),u.y); }
float fbm(vec2 p){ float v=0., a=.5; for(int i=0;i<OCT;i++){ v+=a*nz(p); p=p*2.02+vec2(11.3,7.7); a*=.5; } return v; }
vec2 cover(vec2 uv, float ia){ vec2 s=uAsp>ia?vec2(1.,ia/uAsp):vec2(uAsp/ia,1.); return (uv-.5)*s+.5; }
vec3 img(sampler2D t, vec2 uv){ return texture2D(t, vec2(uv.x,1.-uv.y)).rgb; }
void main(){
  float t=uTime;
  vec2 vel=uFluid>0.?texture2D(uVel,vUv).xy:vec2(0.);
  vec3 dye=uFluid>0.?texture2D(uDye,vUv).rgb:vec3(0.);
  // 그림 좌표 (cover) + 아주 느린 숨쉬기 + 시차를 위한 여유 확대
  vec2 uv=cover(vUv,uImgAsp.x);
  uv=(uv-.5)/(1.035+.008*sin(t*.21))+.5;
  // 미리 한 번 읽어서 어디가 하늘·잎·물인지 대충 가린다
  vec3 c0=img(uImg,uv);
  float mx=max(c0.r,max(c0.g,c0.b)), mn=min(c0.r,min(c0.g,c0.b)), sat=(mx-mn)/(mx+.001);
  float sky=smoothstep(.45,.85,vUv.y)*smoothstep(.02,.12,c0.b-c0.r)*smoothstep(.45,.75,mx);
  float leaf=smoothstep(.12,.32,sat)*(1.-sky)*smoothstep(.05,.35,vUv.y);
  float water=uWater*smoothstep(.55,.15,vUv.y)*smoothstep(-.02,.1,c0.b-c0.g*.9)*smoothstep(.35,.7,mx);
  // 깊이(아래·가운데가 가깝다는 단순 가정) → 커서·기울기 시차
  float depth=clamp(1.-vUv.y*1.1,0.,1.)*.8+.2*(1.-length(vUv-.5)*1.4);
  vec2 par=uMouse*vec2(.02,.013)*depth*uLive;
  // 바람: 잎·꽃만 큰 결로 흔들림
  vec2 wind=vec2(fbm(uv*vec2(5.,3.)+vec2(t*.35,t*.12))-.5, fbm(uv*vec2(4.,6.)-vec2(t*.22,0.))-.5)*vec2(.006,.003)*leaf;
  // 물: 가로로 결 있는 일렁임
  vec2 rip=vec2(sin(uv.y*140.+t*2.2+fbm(uv*12.+t*.4)*6.)*.0016, sin(uv.x*60.-t*1.6)*.0011)*water;
  // 하늘: 천천히 흐름 (끝에 붙지 않게 흔들기만)
  vec2 drift=vec2(sin(t*.05)*.004+fbm(uv*3.+t*.03)*.002,0.)*sky;
  // 손 유체: 물처럼 굴절
  vec2 flow=vel*FLOWK;
  // 장면 넘김: 먹물이 종이에 번지듯 다음 그림이 스며든다 (아래·가장자리에서 먼저, 결 따라 번짐)
  float m=0., e=0.; vec2 ed=vec2(0.);
  if(uT>0.){
    vec2 np=vUv*vec2(uAsp,1.);
    float g=fbm(np*2.2+vec2(3.1,t*.05))*.62+nz(np*26.)*.08+(vUv.y)*.22+abs(vUv.x-.5)*-.12+.06;
    float edge=.1+uT*.72;
    m=smoothstep(g-.045,g+.045,edge)*smoothstep(0.,.06,uT);
    m=max(m,smoothstep(.93,1.,uT));
    e=1.-abs(m*2.-1.);
    ed=vec2(fbm(np*5.+7.)-.5,fbm(np*5.+1.3)-.5)*e*.06;
  }
  vec2 q=uv+(par+wind+rip+drift)*uLive-flow+ed;
  vec3 col=img(uImg,(q-.5)/(1.+.06*uT)+.5);
  if(uMix<1.){ col=mix(img(uPrev,q),col,uMix); }
  if(uT>0.){
    vec2 nu=cover(vUv,uNAsp); nu=(nu-.5)/(1.035+.07*(1.-uT))+.5;
    vec3 nc=img(uNext,nu+(par+wind)*uLive-flow-ed*.6);
    col=mix(col,nc,m);
    col=mix(col,col*vec3(.42,.38,.55),e*.55);          // 젖은 먹 가장자리
    col+=pow(e,3.)*vec3(1.,.82,.9)*.35;                 // 번지는 끝의 꽃물빛
  }
  // 물 반짝임
  float glint=pow(max(0.,nz(q*vec2(220.,90.)+vec2(t*1.3,0.))-.72)/.28,3.)*water;
  col+=glint*.35*uLive;
  // 유체 물감: 꽃 색으로 번짐 (스크린 합성이라 그림이 탁해지지 않음)
  vec3 ink=clamp(dye,0.,1.);
  col=1.-(1.-col)*(1.-ink*.6);
  col+=length(flow)*3.*vec3(1.,.97,.93);       // 굴절 경계에 빛
  // 위에서 비스듬히 내려오는 햇살
  float beam=fbm(vec2((vUv.x+vUv.y*.6)*4.-t*.04,t*.05));
  col+=vec3(1.,.95,.85)*smoothstep(.55,.95,beam)*smoothstep(.2,1.,vUv.y)*.06*uLive;
  // 떠다니는 꽃잎
  if(uPetal>0.){
    for(int i=0;i<PETALS;i++){
      float fi=float(i), s=h21(vec2(fi,1.7)), s2=h21(vec2(fi,9.1));
      float sp=.018+.03*s2, life=fract(t*sp+s);
      vec2 pc=vec2(fract(s*7.3+t*.012*(s2-.3))+sin(t*.6+fi)*.03, 1.08-life*1.2);
      vec2 d=(vUv-pc)*vec2(uAsp,1.);
      float a=t*(.5+s)+fi; d=mat2(cos(a),sin(a),-sin(a),cos(a))*d;
      float sz=.006+.006*s;
      float pe=smoothstep(1.,.6,length(d/vec2(sz*1.6,sz)));
      vec3 pcol=mix(vec3(1.,.82,.88),vec3(1.,.95,.97),s2);
      col=mix(col,pcol,pe*.85*uPetal*smoothstep(0.,.1,life)*smoothstep(1.,.85,life));
    }
  }
  gl_FragColor=vec4(col,1.);
}`;

  function sh(type, src) { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; }
  const vsh = sh(gl.VERTEX_SHADER, VS);
  function prog(src) { const p = gl.createProgram(); gl.attachShader(p, vsh); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, src));
    gl.bindAttribLocation(p, 0, 'aP'); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    const u = {}; for (let i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i < n; i++) { const nm = gl.getActiveUniform(p, i).name; u[nm] = gl.getUniformLocation(p, nm); }
    return () => { gl.useProgram(p); return u; }; }
  let scene, P = {};
  try {
    scene = prog(HD + `#define OCT ${tier === 'high' ? 4 : 3}\n#define PETALS ${tier === 'high' ? 18 : 9}\n#define FLOWK ${tier === 'high' ? '.00022' : '.00016'}\n` + SCENE);
    if (FLUID) for (const k in FS) P[k] = prog(HD + FS[k]);
  } catch (e) { console.warn('[live] shader', e); tier = 'off'; return; }

  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, -1, 1, 1, 1, 1, -1]), gl.STATIC_DRAW);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array([0, 1, 2, 0, 2, 3]), gl.STATIC_DRAW);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); gl.enableVertexAttribArray(0);
  const blit = t => { if (t) { gl.viewport(0, 0, t.w, t.h); gl.bindFramebuffer(gl.FRAMEBUFFER, t.fb); } else { gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight); gl.bindFramebuffer(gl.FRAMEBUFFER, null); } gl.drawElements(gl.TRIANGLES, 6, gl.UNSIGNED_SHORT, 0); };
  function fbo(w, h, f) { gl.activeTexture(gl.TEXTURE0); const tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex);
    [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER].forEach(k => gl.texParameteri(gl.TEXTURE_2D, k, f)); [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T].forEach(k => gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE));
    gl.texImage2D(gl.TEXTURE_2D, 0, HF.internal, w, h, 0, HF.format, HF.type, null);
    const fb = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
    gl.viewport(0, 0, w, h); gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT);
    return { tex, fb, w, h, at(i) { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, tex); return i; } }; }
  function dbl(w, h, f) { let a = fbo(w, h, f), b = fbo(w, h, f); return { w, h, get r() { return a; }, get w_() { return b; }, swap() { [a, b] = [b, a]; } }; }
  const lin = LIN ? gl.LINEAR : gl.NEAREST;
  let dye, vel, dv, cu, pr;
  function size(r) { let a = canvas.width / canvas.height; if (a < 1) a = 1 / a; const s = Math.round(r), l = Math.round(r * a); return canvas.width > canvas.height ? [l, s] : [s, l]; }
  function initFluid() { if (!FLUID) return; const [sw, sh_] = size(CFG.SIM), [dw, dh] = size(CFG.DYE);
    dye = dbl(dw, dh, lin); vel = dbl(sw, sh_, lin); dv = fbo(sw, sh_, gl.NEAREST); cu = fbo(sw, sh_, gl.NEAREST); pr = dbl(sw, sh_, gl.NEAREST); }

  // ---------- 그림 텍스처 (미리 올려 두고 재사용) ----------
  const cache = new Map(); // src → {tex, asp}
  function texFor(im) {
    const src = im.currentSrc || im.src; if (!src || !im.complete || !im.naturalWidth) return null;
    let e = cache.get(src); if (e) return e;
    const tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T].forEach(k => gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE));
    e = { tex, asp: im.naturalWidth / im.naturalHeight }; cache.set(src, e);
    if (cache.size > 14) { const k = cache.keys().next().value; gl.deleteTexture(cache.get(k).tex); cache.delete(k); }
    return e;
  }
  // 그 컷에서 지금 보이는 그림 (계절·개화로 겹친 alt 중 켜진 마지막 것)
  function visibleImg(cut) { const alts = [...cut.querySelectorAll('img.plate.alt.on')]; return alts.length ? alts[alts.length - 1] : cut.querySelector('img.plate:not(.alt)'); }

  // ---------- 상태 ----------
  let host = null, curE = null, prevE = null, mixT = 1, live = 0, water = 0, petal = 0, lastSwap = 0;
  let mX = 0, mY = 0, tmX = 0, tmY = 0, nextE = null, transT = 0, handE = null;
  function resize() { const w = Math.round(innerWidth * CFG.DPR), h = Math.round(innerHeight * CFG.DPR);
    if (w !== canvas.width || h !== canvas.height) { canvas.width = w; canvas.height = h; initFluid(); } }
  addEventListener('resize', resize); resize();

  api.attach = (cut, opt = {}) => {
    if (tier === 'off') return;
    if (!cut) { if (canvas.parentNode) canvas.remove(); host = null; return; }
    const cam = cut.querySelector('.cam'), veil = cam.querySelector('.veil');
    if (host !== cut) { host = cut; cam.insertBefore(canvas, veil); live = 0; prevE = null; curE = null; }
    const e = texFor(visibleImg(cut));
    if (!e) { canvas.style.opacity = 0; return; }
    canvas.style.opacity = 1;
    if (e !== curE) { if (e === handE) { prevE = null; mixT = 1; } else if (curE && now() - lastSwap > 100) { prevE = curE; mixT = 0; } curE = e; lastSwap = now(); }
    handE = null;
    water = opt.water ? 1 : 0; petal = opt.petal === false ? 0 : 1;
  };
  // 장면 넘김 셰이더: 다음 컷을 먹물 번짐으로 섞는다. 텍스처가 준비돼 있으면 true(그때 DOM 쪽 다음 컷은 숨김)
  api.trans = (cut, t) => {
    if (tier === 'off' || !cut) { if (transT > .5 && nextE) handE = nextE; nextE = null; transT = 0; return false; }
    const e = texFor(visibleImg(cut)); if (!e || !host || !curE) { nextE = null; transT = 0; return false; }
    nextE = e; transT = Math.max(0, Math.min(1, t)); return true;
  };
  api.preload = imgs => imgs.forEach(im => { if (im && im.complete) texFor(im); });
  const now = () => performance.now();

  // ---------- 손 ----------
  const PAL = [[1, .62, .74], [.62, .74, 1], [1, .9, .55], [.72, .95, .82], [.85, .7, 1]];
  let last = null, ci = 0;
  function splat(x, y, dx, dy, c, r) { if (!FLUID || !vel) return; const asp = canvas.width / canvas.height; let u = P.splat();
    gl.uniform1i(u.T, vel.r.at(0)); gl.uniform1f(u.asp, asp); gl.uniform2f(u.p, x, y); gl.uniform3f(u.c, dx, dy, 0);
    let rr = r || CFG.RADIUS; if (asp > 1) rr *= asp; gl.uniform1f(u.r, rr); blit(vel.w_); vel.swap();
    gl.uniform1i(u.T, dye.r.at(0)); gl.uniform3f(u.c, c[0], c[1], c[2]); blit(dye.w_); dye.swap(); }
  api.splat = (x, y, s = 1) => { const c = PAL[ci++ % PAL.length].map(v => v * .35 * s); splat(x, y, (Math.random() - .5) * 900 * s, (Math.random() - .2) * 900 * s, c, CFG.RADIUS * 6); };
  function move(x, y) { if (!host) return; const ux = x / innerWidth, uy = 1 - y / innerHeight;
    tmX = ux * 2 - 1; tmY = uy * 2 - 1;
    if (last) { let dx = ux - last[0], dy = uy - last[1]; const a = innerWidth / innerHeight; if (a < 1) dx *= a; else dy /= a;
      if (Math.abs(dx) + Math.abs(dy) > .0004) { const c = PAL[Math.floor(now() / 900) % PAL.length], k = Math.min(1, Math.hypot(dx, dy) * 40) * .16; splat(ux, uy, dx * CFG.FORCE, dy * CFG.FORCE, c.map(v => v * k)); } }
    last = [ux, uy]; }
  addEventListener('pointermove', e => move(e.clientX, e.clientY), { passive: true });
  addEventListener('pointerdown', e => { last = null; move(e.clientX, e.clientY); }, { passive: true });
  addEventListener('pointerup', e => { if (e.pointerType === 'touch') last = null; }, { passive: true });
  document.addEventListener('pointerleave', () => { last = null; });
  addEventListener('deviceorientation', e => { if (e.gamma == null) return; tmX = Math.max(-1, Math.min(1, e.gamma / 25)); tmY = Math.max(-1, Math.min(1, -(e.beta - 45) / 30)); });

  function step(dt) { gl.disable(gl.BLEND); let u;
    u = P.curl(); gl.uniform2f(u.texel, 1 / vel.w, 1 / vel.h); gl.uniform1i(u.V, vel.r.at(0)); blit(cu);
    u = P.vort(); gl.uniform2f(u.texel, 1 / vel.w, 1 / vel.h); gl.uniform1i(u.V, vel.r.at(0)); gl.uniform1i(u.C, cu.at(1)); gl.uniform1f(u.curl, CFG.CURL); gl.uniform1f(u.dt, dt); blit(vel.w_); vel.swap();
    u = P.div(); gl.uniform2f(u.texel, 1 / vel.w, 1 / vel.h); gl.uniform1i(u.V, vel.r.at(0)); blit(dv);
    u = P.copy(); gl.uniform1i(u.T, pr.r.at(0)); gl.uniform1f(u.k, CFG.PRESSURE); blit(pr.w_); pr.swap();
    u = P.pres(); gl.uniform2f(u.texel, 1 / vel.w, 1 / vel.h); gl.uniform1i(u.D, dv.at(0)); for (let i = 0; i < CFG.PIT; i++) { gl.uniform1i(u.P, pr.r.at(1)); blit(pr.w_); pr.swap(); }
    u = P.grad(); gl.uniform2f(u.texel, 1 / vel.w, 1 / vel.h); gl.uniform1i(u.P, pr.r.at(0)); gl.uniform1i(u.V, vel.r.at(1)); blit(vel.w_); vel.swap();
    u = P.advect(); gl.uniform2f(u.texel, 1 / vel.w, 1 / vel.h); gl.uniform1i(u.V, vel.r.at(0)); gl.uniform1i(u.S, vel.r.at(0)); gl.uniform1f(u.dt, dt); gl.uniform1f(u.diss, CFG.VDISS); blit(vel.w_); vel.swap();
    gl.uniform1i(u.V, vel.r.at(0)); gl.uniform1i(u.S, dye.r.at(1)); gl.uniform1f(u.diss, CFG.DDISS); blit(dye.w_); dye.swap(); }

  // ---------- 그리기 + 느리면 단계 낮추기 ----------
  let lt = now(), slow = 0, frames = 0, acc = 0, skip = false;
  function frame() {
    requestAnimationFrame(frame);
    if (tier === 'off' || !host || !curE || document.hidden) { lt = now(); return; }
    if (tier === 'low' && (skip = !skip)) return; // 폰: 30fps
    const tn = now(), dt = Math.min(.033, (tn - lt) / 1000); lt = tn;
    // 프레임 측정: 2초 동안 평균이 느리면 한 단계 내림
    acc += dt; frames++; if (acc > 2) { const fps = frames / acc * (tier === 'low' ? 2 : 1); frames = 0; acc = 0;
      if (fps < (tier === 'high' ? 26 : 12)) { slow++; if (slow >= (tier === 'high' ? 3 : 5)) degrade(); } else slow = 0; }
    live = Math.min(1, live + dt * 1.4); mixT = Math.min(1, mixT + dt / .9);
    mX += (tmX - mX) * .05; mY += (tmY - mY) * .05;
    if (FLUID && vel) step(dt);
    const u = scene();
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, curE.tex); gl.uniform1i(u.uImg, 0);
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, (prevE || curE).tex); gl.uniform1i(u.uPrev, 1);
    if (FLUID && vel) { gl.uniform1i(u.uVel, vel.r.at(2)); gl.uniform1i(u.uDye, dye.r.at(3)); }
    gl.uniform1f(u.uFluid, FLUID && vel ? 1 : 0);
    gl.activeTexture(gl.TEXTURE4); gl.bindTexture(gl.TEXTURE_2D, (nextE || curE).tex); gl.uniform1i(u.uNext, 4);
    gl.uniform1f(u.uT, nextE ? transT : 0); gl.uniform1f(u.uNAsp, (nextE || curE).asp);
    gl.uniform1f(u.uMix, mixT); gl.uniform2f(u.uImgAsp, curE.asp, 0); gl.uniform1f(u.uAsp, canvas.width / canvas.height);
    gl.uniform1f(u.uTime, tn / 1000 % 10000); gl.uniform2f(u.uMouse, mX, mY); gl.uniform1f(u.uLive, live);
    gl.uniform1f(u.uWater, water); gl.uniform1f(u.uPetal, petal); gl.uniform2f(u.texel, 1 / canvas.width, 1 / canvas.height);
    blit(null);
  }
  function degrade() { slow = 0;
    if (tier === 'high') { tier = 'low'; Object.assign(CFG, { SIM: 64, DYE: 256, PIT: 8, DPR: 1 }); canvas.width = 0; resize(); console.info('[live] → low'); }
    else { tier = 'off'; canvas.remove(); host = null; console.info('[live] → off (그림만)'); } }
  canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); tier = 'off'; canvas.remove(); });
  api.on = true;
  requestAnimationFrame(frame);
})();
