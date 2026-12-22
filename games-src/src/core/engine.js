/* Shared renderer: HDR pipeline, adaptive resolution, input, loop. */
import * as THREE from 'three';
export { THREE };

export const cl = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
export const lerp = (a, b, t) => a + (b - a) * t;
export const smooth = (a, b, v) => { const t = cl((v - a) / (b - a)); return t * t * (3 - 2 * t); };
export const damp = (a, b, k, dt) => lerp(a, b, 1 - Math.exp(-k * dt));
export const rnd = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a);
export const pick = a => a[Math.floor(Math.random() * a.length)];
export const TAU = Math.PI * 2;
export const v3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
export const col = h => new THREE.Color(h);
export const eOut = t => 1 - Math.pow(1 - t, 3);
export const eIn = t => t * t * t;
export const eIO = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
export const eBack = t => { const c = 1.70158; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };
export const eElastic = t => t <= 0 ? 0 : t >= 1 ? 1 : Math.pow(2, -10 * t) * Math.sin((t * 10 - .75) * TAU / 3) + 1;
// repeatable randomness for building worlds
export const seeded = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

const Q = new URLSearchParams(location.search);
export const TEST = Q.has('test');
const ua = navigator.userAgent;
export const MOBILE = /Mobi|Android|iPhone|iPad|iPod/i.test(ua) || (/Mac/.test(ua) && navigator.maxTouchPoints > 1) || Q.has('mobile');
export const HIGH = Q.has('q') ? Q.get('q') === 'high' : !MOBILE;
export const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ------- tiling noise shared by every shader ------- */
function noiseTexture() {
  const N = 256, d = new Uint8Array(N * N * 4), r = seeded(7);
  const perlin = (freq, seed) => {
    const R = seeded(seed), g = Array.from({ length: freq * freq }, () => { const a = R() * TAU; return [Math.cos(a), Math.sin(a)]; });
    return (x, y) => {
      const fx = x * freq, fy = y * freq, ix = Math.floor(fx), iy = Math.floor(fy), u = fx - ix, v = fy - iy;
      const G = (i, j) => g[((iy + j) % freq) * freq + (ix + i) % freq];
      const D = (i, j) => { const q = G(i, j); return q[0] * (u - i) + q[1] * (v - j); };
      const su = u * u * u * (u * (u * 6 - 15) + 10), sv = v * v * v * (v * (v * 6 - 15) + 10);
      return lerp(lerp(D(0, 0), D(1, 0), su), lerp(D(0, 1), D(1, 1), su), sv);
    };
  };
  const mk = (base, oct, seed) => { const fs = Array.from({ length: oct }, (_, i) => perlin(base << i, seed + i * 13)); return (x, y) => { let s = 0, a = 1, n = 0; for (const f of fs) { s += f(x, y) * a; n += a; a *= .52; } return s / n; }; };
  const A = mk(4, 5, 11), B = mk(6, 4, 77);
  const cells = Array.from({ length: 144 }, () => [r(), r()]);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const u = x / N, v = y / N, i = (y * N + x) * 4;
    d[i] = cl(.5 + A(u, v) * 1.15) * 255;
    d[i + 1] = cl(.5 + B(u, v) * 1.2) * 255;
    let m = 9; for (const c of cells) { let dx = Math.abs(u - c[0]), dy = Math.abs(v - c[1]); dx = Math.min(dx, 1 - dx); dy = Math.min(dy, 1 - dy); m = Math.min(m, dx * dx + dy * dy); }
    d[i + 2] = cl(Math.sqrt(m) * 13) * 255;
    d[i + 3] = r() * 255;
  }
  const t = new THREE.DataTexture(d, N, N); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true;
  return t;
}

export const NL = 8;   // cheap local lights available to every material
export const U = {
  uTime: { value: 0 }, uNoise: { value: null },
  uSunDir: { value: v3(0, 1, 0) }, uSunCol: { value: col('#fff') },
  uFogCol: { value: col('#aabbcc') }, uFogSun: { value: col('#ffddaa') }, uFogD: { value: .004 }, uFogH: { value: .03 }, uFogBase: { value: 0 },
  uWind: { value: new THREE.Vector4(1, 0, .4, 1) },
  uLP: { value: Array.from({ length: NL }, () => new THREE.Vector4(0, -999, 0, 1)) }, uLC: { value: Array.from({ length: NL }, () => v3()) },
  uRim: { value: .0 }, uRimCol: { value: col('#fff') },
};

/* ------- post-processing ------- */
const FSV = `varying vec2 vUv; void main(){ vUv = position.xy*.5+.5; gl_Position = vec4(position.xy,0.,1.); }`;
class Pass {
  constructor(fs, uniforms, defines = {}) {
    this.m = new THREE.ShaderMaterial({ vertexShader: FSV, fragmentShader: fs, uniforms, defines, depthTest: false, depthWrite: false, toneMapped: false });
    if (!Pass.tri) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3)); Pass.tri = g; Pass.cam = new THREE.Camera(); }
    this.mesh = new THREE.Mesh(Pass.tri, this.m); this.mesh.frustumCulled = false; this.sc = new THREE.Scene(); this.sc.add(this.mesh);
  }
  go(r, target) { r.setRenderTarget(target); r.render(this.sc, Pass.cam); }
}
const DOWN = `varying vec2 vUv; uniform sampler2D t; uniform vec2 px; uniform float first;
vec3 s(vec2 o){ vec3 c = texture2D(t, vUv+o*px).rgb; return first>.5 ? min(c, vec3(24.)) : c; }
float k(vec3 c){ return first>.5 ? 1./(1.+max(c.r,max(c.g,c.b))*.25) : 1.; }
void main(){
  vec3 a=s(vec2(-2,2)),b=s(vec2(0,2)),c=s(vec2(2,2)),d=s(vec2(-2,0)),e=s(vec2(0)),f=s(vec2(2,0)),g=s(vec2(-2,-2)),h=s(vec2(0,-2)),i=s(vec2(2,-2)),j=s(vec2(-1,1)),l=s(vec2(1,1)),m=s(vec2(-1,-1)),n=s(vec2(1,-1));
  vec3 q0=(j+l+m+n)*.25,q1=(a+b+d+e)*.25,q2=(b+c+e+f)*.25,q3=(d+e+g+h)*.25,q4=(e+f+h+i)*.25;
  float w0=.5*k(q0),w1=.125*k(q1),w2=.125*k(q2),w3=.125*k(q3),w4=.125*k(q4);
  vec3 r=(q0*w0+q1*w1+q2*w2+q3*w3+q4*w4)/(w0+w1+w2+w3+w4);
  gl_FragColor=vec4(max(r,vec3(0.)),1.); }`;
const UP = `varying vec2 vUv; uniform sampler2D t, base; uniform vec2 px; uniform float mixv;
void main(){ vec3 r=vec3(0.); vec2 o=px;
  r+=texture2D(t,vUv+vec2(-o.x,o.y)).rgb+texture2D(t,vUv+vec2(o.x,o.y)).rgb+texture2D(t,vUv+vec2(-o.x,-o.y)).rgb+texture2D(t,vUv+vec2(o.x,-o.y)).rgb;
  r+=2.*(texture2D(t,vUv+vec2(0.,o.y)).rgb+texture2D(t,vUv+vec2(0.,-o.y)).rgb+texture2D(t,vUv+vec2(o.x,0.)).rgb+texture2D(t,vUv+vec2(-o.x,0.)).rgb);
  r+=4.*texture2D(t,vUv).rgb;
  gl_FragColor=vec4(mix(texture2D(base,vUv).rgb,r/16.,mixv),1.); }`;
const RAYMASK = `varying vec2 vUv; uniform sampler2D t, dep; uniform vec2 sun; uniform float asp;
void main(){ float d=texture2D(dep,vUv).r; vec3 c=texture2D(t,vUv).rgb; float s=step(.99999,d); vec2 q=(vUv-sun)*vec2(asp,1.); float g=exp(-dot(q,q)*3.2); gl_FragColor=vec4(min(c,vec3(6.))*s*g,1.); }`;
const RAYS = `varying vec2 vUv; uniform sampler2D t; uniform vec2 sun; uniform float len;
void main(){ vec2 dv=(sun-vUv)*len/10.; vec2 u=vUv; float n=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))); u+=dv*n; vec3 r=vec3(0.); float w=1.,tw=0.; for(int i=0;i<10;i++){ r+=texture2D(t,clamp(u,vec2(.001),vec2(.999))).rgb*w; tw+=w; w*=.93; u+=dv; } gl_FragColor=vec4(r/tw,1.); }`;
const AO = `varying vec2 vUv; uniform sampler2D dep; uniform vec2 px; uniform vec4 pr; uniform vec2 nf; uniform float rad;
float lz(vec2 u){ float d=texture2D(dep,u).r; return nf.x*nf.y/(nf.y-d*(nf.y-nf.x)); }
vec3 vp(vec2 u){ float z=lz(u); return vec3((u*2.-1.)*pr.xy*z,-z); }
void main(){ float z=lz(vUv); if(z>nf.y*.35){ gl_FragColor=vec4(1.); return; }
  vec3 p=vp(vUv); vec3 dx1=vp(vUv+vec2(px.x,0.))-p, dx2=p-vp(vUv-vec2(px.x,0.)), dy1=vp(vUv+vec2(0.,px.y))-p, dy2=p-vp(vUv-vec2(0.,px.y));
  vec3 dx=abs(dx1.z)<abs(dx2.z)?dx1:dx2, dy=abs(dy1.z)<abs(dy2.z)?dy1:dy2; vec3 n=normalize(cross(dx,dy));
  float a=6.2831*fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
  float sr=rad/(z*pr.y*2.); sr=min(sr,.16); float o=0.;
  for(int i=0;i<9;i++){ float f=(float(i)+.5)/9.; float an=a+float(i)*2.4; vec2 u=vUv+vec2(cos(an)*pr.y/pr.x,sin(an))*f*sr; vec3 q=vp(u)-p; float l=dot(q,q); o+=max(0.,dot(q,n)-.02*z*.05)/(l+.0001+rad*rad*.02)*max(0.,1.-l/(rad*rad)); }
  o=1.-clamp(o*rad*.32,0.,1.); gl_FragColor=vec4(mix(o,1.,smoothstep(nf.y*.15,nf.y*.35,z)),z/nf.y,0.,1.); }`;
const AOBLUR = `varying vec2 vUv; uniform sampler2D t; uniform vec2 px; void main(){ vec2 c=texture2D(t,vUv).rg; float s=0.,w=0.; for(int y=-2;y<2;y++) for(int x=-2;x<2;x++){ vec2 q=texture2D(t,vUv+(vec2(float(x),float(y))+.5)*px).rg; float k=exp(-abs(q.g-c.g)*600.); s+=q.r*k; w+=k; } gl_FragColor=vec4(s/max(w,.001),c.g,0.,1.); }`;
const FINAL = `varying vec2 vUv; uniform sampler2D t, bloom, blurA, rays, ao, dep, noise; uniform float uB, uRay, uExp, uSat, uCon, uVig, uGrain, uTime, uAO, uDofN, uDofF, uDofA, uFlash, uAb; uniform vec3 uTintS, uTintH, uFlashCol; uniform vec2 nf, px; uniform vec3 uRayCol;
vec3 aces(vec3 x){ const mat3 mi=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777); const mat3 mo=mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602); x=mi*x; x=(x*(x+.0245786)-.000090537)/(x*(.983729*x+.432951)+.238081); return clamp(mo*x,0.,1.); }
void main(){
  vec2 cc=vUv-.5; float r2=dot(cc,cc);
  vec3 c; 
  #ifdef CA
    vec2 o=cc*r2*uAb; c=vec3(texture2D(t,vUv+o).r,texture2D(t,vUv).g,texture2D(t,vUv-o).b);
  #else
    c=texture2D(t,vUv).rgb;
  #endif
  float d=texture2D(dep,vUv).r; float z=nf.x*nf.y/(nf.y-d*(nf.y-nf.x));
  #ifdef USEAO
    float a=texture2D(ao,vUv).r; float lum=dot(c,vec3(.3,.6,.1)); c*=mix(1.,a,uAO*(1.-smoothstep(1.,3.,lum)));
  #endif
  if(uDofA>0.){ float coc=clamp(max((uDofN-z)/uDofN*1.6,(z-uDofF)/(uDofF*1.6)),0.,1.)*uDofA; vec3 b=texture2D(blurA,vUv).rgb; c=mix(c,b,smoothstep(0.,1.,coc)); }
  c=mix(c,texture2D(bloom,vUv).rgb,uB);
  c+=texture2D(rays,vUv).rgb*uRay*uRayCol;
  c*=uExp; c=aces(c);
  float l=dot(c,vec3(.2126,.7152,.0722)); c=mix(vec3(l),c,uSat); c=mix(c*uTintS,c*uTintH,smoothstep(.0,.75,l));
  c=mix(c,c*c*(3.-2.*c),uCon);
  c*=1.-uVig*smoothstep(.12,.75,r2*1.6);
  c=mix(c,uFlashCol,uFlash);
  c=pow(max(c,vec3(0.)),vec3(1./2.2));
  float g=texture2D(noise,gl_FragCoord.xy/256.+fract(uTime*vec2(7.13,3.71))).a-.5; c+=g*(uGrain+.004);
  gl_FragColor=vec4(c,1.); }`;

export class Engine {
  constructor(canvas, scale0 = .78) {
    this.canvas = canvas;
    const r = this.r = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: false, powerPreference: 'high-performance', stencil: false, depth: false, preserveDrawingBuffer: TEST });
    r.toneMapping = THREE.NoToneMapping; r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap; r.info.autoReset = false;
    U.uNoise.value = this.noise = noiseTexture();
    this.scene = new THREE.Scene();
    this.cam = new THREE.PerspectiveCamera(45, 1, .3, 900);
    this.grade = { exposure: 1, sat: 1.08, con: .25, vig: .5, grain: .022, bloom: .09, rays: .5, ao: .85, aoRad: 1.1, dofN: 0, dofF: 1e5, dofA: 0, ab: .003, tintS: col('#ffffff'), tintH: col('#ffffff'), rayCol: col('#ffffff'), flash: 0, flashCol: col('#ffffff') };
    this.shake = 0; this.shakeV = v3(); this.time = 0; this.slow = 1; this.updaters = []; this.pre = [];
    this.scale = Q.has('scale') ? +Q.get('scale') : MOBILE ? .82 : scale0; try { const k = +localStorage.getItem('wwcf.scale'); if (k > .4 && k <= .82 && !Q.has('scale') && !TEST) this.scale = Math.min(.82, k * 1.06); } catch (e) {} this.ms = 16; this.frames = 0; this.level = HIGH ? 2 : 1;
    this.hf = { type: THREE.HalfFloatType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false, stencilBuffer: false, generateMipmaps: false };
    this.probe();
    this.makePasses();
    this.resize();
    addEventListener('resize', () => this.resize()); if (window.visualViewport) visualViewport.addEventListener('resize', () => this.resize());
    canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); this.lost = true; if (this.onLost) this.onLost(); });
  }
  // ask the graphics chip what it can really do, best first, and settle for the first thing that works
  probe() {
    const r = this.r, gl = r.getContext(); this.msaa = 4;
    for (const [type, n] of [[THREE.HalfFloatType, 4], [THREE.HalfFloatType, 0], [THREE.UnsignedByteType, 4], [THREE.UnsignedByteType, 0]]) {
      let ok = false; try { const t = new THREE.WebGLRenderTarget(16, 16, { ...this.hf, type, depthBuffer: true, samples: n, depthTexture: new THREE.DepthTexture(16, 16, THREE.UnsignedIntType) }); while (gl.getError()); r.setRenderTarget(t); r.clear(); ok = gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE; r.setRenderTarget(null); ok = ok && gl.getError() === 0; t.depthTexture.dispose(); t.dispose(); } catch (e) { ok = false; }
      if (ok) { this.hf.type = type; this.msaa = n; this.ldr = type === THREE.UnsignedByteType; break; }
    }
  }
  makePasses() {
    const u = o => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, { value: v }])), V = () => new THREE.Vector2();
    this.pDown = new Pass(DOWN, u({ t: null, px: V(), first: 0 })); this.pUp = new Pass(UP, u({ t: null, base: null, px: V(), mixv: .6 }));
    this.pMask = new Pass(RAYMASK, u({ t: null, dep: null, sun: V(), asp: 1 })); this.pRays = new Pass(RAYS, u({ t: null, sun: V(), len: .5 }));
    this.pAO = new Pass(AO, u({ dep: null, px: V(), pr: new THREE.Vector4(), nf: V(), rad: 1 })); this.pAOB = new Pass(AOBLUR, u({ t: null, px: V() }));
    this.pFin = new Pass(FINAL, u({ t: null, bloom: null, blurA: null, rays: null, ao: null, dep: null, noise: this.noise, uB: .08, uRay: 0, uExp: 1, uSat: 1, uCon: 0, uVig: .4, uGrain: .02, uTime: 0, uAO: 1, uDofN: 0, uDofF: 1e5, uDofA: 0, uFlash: 0, uAb: 0, uTintS: col('#fff'), uTintH: col('#fff'), uFlashCol: col('#fff'), nf: V(), px: V(), uRayCol: col('#fff') }), HIGH ? { CA: 1, USEAO: 1 } : {});
  }
  resize() {
    const w = Math.max(1, innerWidth), h = Math.max(1, innerHeight), dpr = Math.min(devicePixelRatio || 1, 2);
    this.w = w; this.h = h; this.aspect = w / h; this.portrait = h > w;
    let pr = dpr * this.scale; const maxPix = HIGH ? 3.4e6 : 1.9e6; if (w * h * pr * pr > maxPix) pr = Math.sqrt(maxPix / (w * h));
    this.pr = pr; this.r.setPixelRatio(1); this.r.setSize(Math.round(w * pr), Math.round(h * pr), false); this.canvas.style.width = w + 'px'; this.canvas.style.height = h + 'px';
    const W = this.W = Math.round(w * pr), H = this.H = Math.round(h * pr);
    for (const k of ['rt', 'rayA', 'rayB', 'aoA', 'aoB']) if (this[k]) { if (this[k].depthTexture) this[k].depthTexture.dispose(); this[k].dispose(); }
    if (this.mips) this.mips.forEach(m => { m.a.dispose(); m.b.dispose(); });
    const dt = new THREE.DepthTexture(W, H, THREE.UnsignedIntType);
    this.rt = new THREE.WebGLRenderTarget(W, H, { ...this.hf, depthBuffer: true, samples: this.msaa, depthTexture: dt });
    this.mips = []; let mw = W, mh = H; for (let i = 0; i < 6; i++) { mw = Math.max(2, mw >> 1); mh = Math.max(2, mh >> 1); this.mips.push({ w: mw, h: mh, a: new THREE.WebGLRenderTarget(mw, mh, this.hf), b: new THREE.WebGLRenderTarget(mw, mh, this.hf) }); }
    const q = [Math.max(2, W >> 2), Math.max(2, H >> 2)]; this.rayA = new THREE.WebGLRenderTarget(...q, this.hf); this.rayB = new THREE.WebGLRenderTarget(...q, this.hf);
    if (HIGH) { const o = { ...this.hf, type: this.hf.type }; this.aoA = new THREE.WebGLRenderTarget(W >> 1, H >> 1, o); this.aoB = new THREE.WebGLRenderTarget(W >> 1, H >> 1, o); }
    this.cam.aspect = w / h; if (this.onResize) this.onResize(); this.cam.updateProjectionMatrix();
  }
  render() {
    if (this.lost) return;
    const { r, cam, grade: g } = this; r.info.reset();
    const sp = cam.position.clone(), sq = cam.quaternion.clone();
    if (this.shake > .001 && !REDUCED) { const t = this.time * 38, a = this.shake; cam.position.add(v3(Math.sin(t) * .5 + Math.sin(t * 2.3) * .3, Math.cos(t * 1.3) * .5, 0).multiplyScalar(a).applyQuaternion(cam.quaternion)); cam.rotateZ(Math.sin(t * .9) * a * .02); }
    cam.updateMatrixWorld();
    for (const f of this.pre) f(r, cam);
    r.setRenderTarget(this.rt); r.clear(); r.render(this.scene, cam);
    const nf = [cam.near, cam.far], T = this.rt.texture, D = this.rt.depthTexture;
    // bloom / blur chain
    const d = this.pDown.m.uniforms, u = this.pUp.m.uniforms, n = this.level > 0 ? 6 : 5;
    let src = T, sw = this.W, sh = this.H;
    for (let i = 0; i < n; i++) { d.t.value = src; d.px.value.set(1 / sw, 1 / sh); d.first.value = i ? 0 : 1; const m = this.mips[i]; this.pDown.go(r, m.a); src = m.a.texture; sw = m.w; sh = m.h; }
    let up = this.mips[n - 1].a;
    for (let i = n - 2; i >= 0; i--) { const m = this.mips[i]; u.t.value = up.texture; u.px.value.set(1 / this.mips[i + 1].w, 1 / this.mips[i + 1].h); u.base.value = m.a.texture; u.mixv.value = i === 0 ? .62 : .68; this.pUp.go(r, m.b); up = m.b; }
    // sun shafts
    let ray = 0; const s = U.uSunDir.value.clone().multiplyScalar(500).add(cam.position).project(cam), f = v3(); cam.getWorldDirection(f);
    const facing = f.dot(U.uSunDir.value);
    if (g.rays > .01 && facing > .1 && this.level > 0) {
      ray = g.rays * smooth(.1, .5, facing); const sx = s.x * .5 + .5, sy = s.y * .5 + .5, m = this.pMask.m.uniforms, q = this.pRays.m.uniforms;
      m.t.value = this.mips[0].a.texture; m.dep.value = D; m.sun.value.set(sx, sy); m.asp.value = this.aspect; this.pMask.go(r, this.rayA);
      q.sun.value.set(sx, sy); q.t.value = this.rayA.texture; q.len.value = .28; this.pRays.go(r, this.rayB); q.t.value = this.rayB.texture; q.len.value = .75; this.pRays.go(r, this.rayA);
    }
    if (HIGH && this.level > 1 && g.ao > 0) {
      const a = this.pAO.m.uniforms; a.dep.value = D; a.px.value.set(2 / this.W, 2 / this.H); const th = Math.tan(cam.fov * Math.PI / 360) / cam.zoom; a.pr.value.set(th * cam.aspect, th, 0, 0); a.nf.value.set(...nf); a.rad.value = g.aoRad; this.pAO.go(r, this.aoA);
      const b = this.pAOB.m.uniforms; b.t.value = this.aoA.texture; b.px.value.set(2 / this.W, 2 / this.H); this.pAOB.go(r, this.aoB);
    }
    const q = this.pFin.m.uniforms; q.t.value = T; q.bloom.value = up.texture; q.blurA.value = this.mips[1].b.texture; q.rays.value = this.rayA.texture; q.dep.value = D; if (HIGH) q.ao.value = this.aoB.texture;
    q.uB.value = g.bloom; q.uRay.value = ray; q.uExp.value = g.exposure; q.uSat.value = g.sat; q.uCon.value = g.con; q.uVig.value = g.vig; q.uGrain.value = g.grain; q.uTime.value = this.time; q.uAO.value = this.level > 1 ? g.ao : 0; q.uDofN.value = g.dofN; q.uDofF.value = g.dofF; q.uDofA.value = g.dofA; q.uFlash.value = g.flash; q.uFlashCol.value.copy(g.flashCol); q.uAb.value = g.ab; q.uTintS.value.copy(g.tintS); q.uTintH.value.copy(g.tintH); q.uRayCol.value.copy(g.rayCol); q.nf.value.set(...nf);
    this.pFin.go(r, null);
    cam.position.copy(sp); cam.quaternion.copy(sq);
  }
  // draw everything once, in the right format, behind the loading screen, so nothing has to be prepared mid-game
  async warm() {
    const { r, scene, cam } = this; try { r.setRenderTarget(this.rt); if (r.compileAsync) await Promise.race([r.compileAsync(scene, cam), new Promise(z => setTimeout(z, 9000))]); } catch (e) {}
    const was = []; scene.traverse(o => { was.push([o, o.visible, o.frustumCulled]); if (o.type !== 'Scene') { o.visible = true; o.frustumCulled = false; } });
    const lv = this.level, rays = this.grade.rays; try { this.render(); this.pRays.m.uniforms.t.value = this.rayA.texture; for (const [p, t] of [[this.pMask, this.rayA], [this.pRays, this.rayB], ...(HIGH ? [[this.pAO, this.aoA], [this.pAOB, this.aoB]] : [])]) p.go(r, t); } catch (e) { console.warn(e); }
    for (const [o, v, f] of was) { o.visible = v; o.frustumCulled = f; } this.level = lv; this.grade.rays = rays; this.render();
  }
  adapt(ms) {
    if (TEST || Q.has('scale')) return;
    (this.win = this.win || []).push(ms); if (++this.frames < 50 || this.win.length < 50) return; this.win.sort((a, b) => a - b); this.ms = this.win[this.win.length >> 1]; this.win = []; // the median, so that one stutter never counts
    if ((this.checks = (this.checks || 0) + 1) % 8 === 0) try { localStorage.setItem('wwcf.scale', this.scale.toFixed(3)); } catch (e) {}
    if (this.capped) return;
    if (this.ms > 21 && this.scale > .46) {
      // a tablet in low-power mode runs at 30 whatever we do: if a smaller picture didn't help, give the sharpness back
      if (this.msWas && this.ms > this.msWas * .93) { if (++this.noGain >= 2) { this.capped = true; this.scale = this.best; this.resize(); return; } } else { this.noGain = 0; this.best = this.scale; } this.msWas = this.ms;
      this.frames = 0; this.scale *= this.ms > 32 ? .78 : .88; this.resize(); }
    else if (this.ms > 23 && this.level > 0) { this.frames = -60; this.level--; }
  }
  step(dt) {
    dt *= this.slow; this.time += dt; U.uTime.value = this.time; this.shake = damp(this.shake, 0, 6, dt); this.grade.flash = damp(this.grade.flash, 0, 5, dt);
    for (const f of this.updaters) f(dt, this.time);
  }
  start() {
    let last = performance.now(); this.running = true;
    const f = now => { requestAnimationFrame(f); const raw = now - last; last = now; if (!this.running || document.hidden) return; if (raw < 200) this.adapt(raw); this.step(Math.min(raw / 1000, .05)); this.render(); };
    if (!TEST) requestAnimationFrame(f);
  }
  // where a screen point meets a horizontal plane
  ground(x, y, h = 0) { const R = this._rc || (this._rc = new THREE.Raycaster()); this.cam.updateMatrixWorld(); R.setFromCamera(new THREE.Vector2(x / this.w * 2 - 1, 1 - y / this.h * 2), this.cam); const o = R.ray.origin, d = R.ray.direction; if (d.y > -.01) return null; const t = (h - o.y) / d.y; return o.clone().addScaledVector(d, t); }
  ray(x, y) { const R = this._rc || (this._rc = new THREE.Raycaster()); R.setFromCamera(new THREE.Vector2(x / this.w * 2 - 1, 1 - y / this.h * 2), this.cam); return R.ray; }
  toScreen(p) { const q = p.clone().project(this.cam); return { x: (q.x * .5 + .5) * this.w, y: (.5 - q.y * .5) * this.h, vis: q.z < 1 && Math.abs(q.x) < 1.1 && Math.abs(q.y) < 1.1, z: q.z }; }
}
