/* Particles, foliage and little people. */
import { THREE, U, v3, rnd, cl, lerp, TAU, seeded, HIGH, damp } from './engine.js';
import { NOISE, FOG, SKY, enhance, propMat, depthLike } from './look.js';
import { paint, box, cyl, ball, capsule, cone, lathe, torus, tube, merge, mesh, xf, PAT } from './geo.js';

/* shapes: 0 soft puff, 1 spark, 2 feather, 3 petal/leaf, 4 ring, 5 star, 6 grain, 7 paper, 8 droplet, 9 snow clump, 10 heart */
export class Particles {
  constructor(scene, max = 700) {
    this.max = max; this.p = []; const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-.5, -.5, 0, .5, -.5, 0, .5, .5, 0, -.5, .5, 0]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
    this.a = new Float32Array(max * 4); this.b = new Float32Array(max * 4); this.c = new Float32Array(max * 4);
    for (const [n, arr] of [['a', this.a], ['b', this.b], ['c', this.c]]) { const at = new THREE.InstancedBufferAttribute(arr, 4); at.setUsage(THREE.DynamicDrawUsage); g.setAttribute(n, at); }
    const m = new THREE.ShaderMaterial({
      uniforms: { ...U }, transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendEquation: THREE.AddEquation,
      vertexShader: `attribute vec4 a,b,c; varying vec2 vU; varying vec4 vC; varying vec2 vT; varying vec3 vW; varying float vSd;
        void main(){ vU=position.xy; vC=c; float ty=floor(b.y); vT=vec2(ty,fract(b.y)*1.01); vSd=b.w; vec4 mv=viewMatrix*vec4(a.xyz,1.); float s=a.w; float ca=cos(b.x),sa=sin(b.x); vec2 q=position.xy; if(ty==2.||ty==3.||ty==7.) q.x*=.25+.75*abs(cos(b.x*1.7+b.w)); q=mat2(ca,sa,-sa,ca)*q; mv.xy+=q*s; vW=a.xyz; gl_Position=projectionMatrix*mv; }`,
      fragmentShader: `varying vec2 vU; varying vec4 vC; varying vec2 vT; varying vec3 vW; varying float vSd; uniform vec3 uSunDir; ${NOISE} ${FOG}
        void main(){ vec2 u=vU*2.; float r=length(u), t=vT.x, al=0.; vec3 c=vC.rgb;
          if(t<.5){ float n=nz(vU*.45+vSd*.37).r; al=smoothstep(1.,.1,r+(n-.5)*.9); al*=al; c*=.82+.36*smoothstep(-.7,.7,u.y+(n-.5)); }
          else if(t<1.5){ al=exp(-r*r*7.)+exp(-r*r*60.)*2.; al*=smoothstep(1.,.7,r); }
          else if(t<2.5){ float w=.34*sqrt(max(0.,1.-u.y*u.y))*(.7+.3*u.y); float e=abs(u.x)-w; al=smoothstep(.05,-.05,e+.05*sin(u.y*26.+abs(u.x)*18.)); c*=mix(1.7,.8,smoothstep(0.,.08,abs(u.x))); }
          else if(t<3.5){ float w=.5*(1.-u.y*u.y)*(1.-.35*u.y); al=smoothstep(.06,-.04,abs(u.x)-w); c*=.8+.4*smoothstep(0.,.1,abs(u.x)); }
          else if(t<4.5){ al=smoothstep(.16,.0,abs(r-.8)); }
          else if(t<5.5){ float k=max(0.,1.-abs(u.x)*7.)*max(0.,1.-abs(u.y))+max(0.,1.-abs(u.y)*7.)*max(0.,1.-abs(u.x)); al=k*1.4+exp(-r*r*18.); al*=smoothstep(1.,.6,r); }
          else if(t<6.5){ al=smoothstep(.5,.42,length(u*vec2(1.7,1.))); c*=.8+.5*u.y; }
          else if(t<7.5){ vec2 q=abs(u); al=step(max(q.x*1.1,q.y*1.5),.95); float ln=step(.5,fract(u.y*4.))*step(q.x,.7); c*=1.-.45*ln*step(q.y,.55); }
          else if(t<8.5){ al=smoothstep(.75,.5,r); c+=smoothstep(.4,.0,length(u-vec2(-.25,.3)))*.9; }
          else if(t<9.5){ float n=nz(vU*.6+vSd).r; al=smoothstep(.9,.55,r+(n-.5)*.8); c*=.75+.4*smoothstep(-.6,.6,u.y); }
          else if(t>10.5){ al=smoothstep(.035,.0,abs(u.x))*(1.-u.y*u.y); }
          else { vec2 q=u*1.25; q.y-=sqrt(abs(q.x))*.55; al=smoothstep(.75,.66,length(q)); }
          al*=vC.a; if(al<.004) discard; vec3 f=mix(fogIt(c,vW),c,vT.y); gl_FragColor=vec4(f*al,al*(1.-vT.y)); }`
    });
    this.mesh = new THREE.Mesh(g, m); this.mesh.frustumCulled = false; this.mesh.renderOrder = 20; this.g = g; scene.add(this.mesh);
  }
  /* o: pos, vel, life, size, size1, col, type, add(0..1), g gravity, drag, spin, a alpha, fade in, wind, floor */
  add(o) { if (this.p.length >= this.max) this.p.shift(); const c = o.col instanceof THREE.Color ? o.col : new THREE.Color(o.col || '#fff'); const k = o.glow || 1; this.p.push({ x: o.pos.x, y: o.pos.y, z: o.pos.z, vx: o.vel?.x || 0, vy: o.vel?.y || 0, vz: o.vel?.z || 0, t: 0, life: o.life || 1, s0: o.size || 1, s1: o.size1 ?? o.size ?? 1, r: c.r * k, g_: c.g * k, b: c.b * k, a: o.a ?? 1, ty: o.type || 0, ad: Math.min(.99, o.add || 0), g: o.g || 0, drag: o.drag || 0, rot: o.rot ?? rnd(TAU), spin: o.spin || 0, fin: o.fin || .05, wind: o.wind || 0, floor: o.floor, sway: o.sway || 0, sd: Math.random() * 10, delay: o.delay || 0, hold: o.hold || 0 }); return this; }
  burst(n, f) { for (let i = 0; i < n; i++) this.add(f(i, n)); }
  update(dt) {
    const { a, b, c } = this; let n = 0; const W = U.uWind.value;
    for (let i = this.p.length - 1; i >= 0; i--) { const p = this.p[i]; if (p.delay > 0) { p.delay -= dt; continue; } p.t += dt; if (p.t >= p.life) { this.p.splice(i, 1); continue; } const dr = Math.exp(-p.drag * dt); p.vx = p.vx * dr + W.x * p.wind * dt; p.vz = p.vz * dr + W.y * p.wind * dt; p.vy = p.vy * dr - p.g * dt; p.x += (p.vx + Math.sin(p.t * 3 + p.sd) * p.sway) * dt; p.y += p.vy * dt; p.z += p.vz * dt; if (p.floor !== undefined && p.y < p.floor) { p.y = p.floor; p.vy *= -.3; p.vx *= .5; p.vz *= .5; p.spin *= .5; } p.rot += p.spin * dt; }
    for (const p of this.p) { if (p.delay > 0 || n >= this.max) continue; const k = p.t / p.life, j = n * 4; a[j] = p.x; a[j + 1] = p.y; a[j + 2] = p.z; a[j + 3] = lerp(p.s0, p.s1, 1 - (1 - k) * (1 - k)); b[j] = p.rot; b[j + 1] = p.ty + p.ad * .98; b[j + 3] = p.sd; c[j] = p.r; c[j + 1] = p.g_; c[j + 2] = p.b; c[j + 3] = p.a * Math.min(1, k / p.fin) * (1 - cl((k - p.hold) / (1 - p.hold))) ; n++; }
    this.g.instanceCount = n; this.g.attributes.a.needsUpdate = this.g.attributes.b.needsUpdate = this.g.attributes.c.needsUpdate = true;
  }
}

/* ------- leaves ------- */
let leafT = null;
export function leafTexture() {
  if (leafT) return leafT; const S = 256, c = document.createElement('canvas'); c.width = c.height = S; const x = c.getContext('2d'), r = seeded(5);
  for (let i = 0; i < 120; i++) { const a = r() * TAU, d = Math.pow(r(), .62) * 88, px = S / 2 + Math.cos(a) * d, py = S / 2 + Math.sin(a) * d, L = 15 + r() * 15, w = L * .42; const v = 150 + r() * 105 | 0; x.save(); x.translate(px, py); x.rotate(a + (r() - .5) * 2.4); x.fillStyle = `rgb(${v},${v},${v})`; x.beginPath(); x.moveTo(-L, 0); x.quadraticCurveTo(0, -w * 1.5, L, 0); x.quadraticCurveTo(0, w * 1.5, -L, 0); x.fill(); x.strokeStyle = `rgba(90,90,90,.5)`; x.lineWidth = 1.2; x.beginPath(); x.moveTo(-L, 0); x.lineTo(L, 0); x.stroke(); x.restore(); }
  leafT = new THREE.CanvasTexture(c); leafT.anisotropy = 4; leafT.generateMipmaps = true; leafT.colorSpace = THREE.NoColorSpace; return leafT;
}
/* blobs: [x,y,z,r] → a crown of leaf cards whose normals puff outwards */
export function crown(blobs, per, c1, c2, seed = 1, size = 1) {
  const R = seeded(seed), pos = [], nor = [], uv = [], colr = [], idx = []; const a = new THREE.Color(c1), b = new THREE.Color(c2), q = new THREE.Color(), n = v3(), t = v3(), bi = v3(), p = v3(); let top = -1e9, bot = 1e9; blobs.forEach(o => { top = Math.max(top, o[1] + o[3]); bot = Math.min(bot, o[1] - o[3]); });
  for (const o of blobs) { const N = Math.max(5, Math.round(per * o[3] * o[3])); for (let i = 0; i < N; i++) {
    const y = 1 - (i + .5) / N * 1.85, rr = Math.sqrt(Math.max(0, 1 - y * y)), an = i * 2.39996 + R(); n.set(Math.cos(an) * rr, y, Math.sin(an) * rr); const s = o[3] * (.8 + R() * .5) * size * .62; p.set(o[0], o[1], o[2]).addScaledVector(n, o[3] * (.72 + R() * .22));
    t.set(R() - .5, R() - .5, R() - .5).cross(n).normalize(); bi.crossVectors(n, t); const tw = v3().copy(n).multiplyScalar((R() - .5) * .9); const base = pos.length / 3; const k = cl((p.y - bot) / (top - bot)); q.copy(a).lerp(b, cl(k * .8 + R() * .35)); const sh = .45 + .55 * k;
    for (const [i1, i2] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { pos.push(p.x + (t.x * i1 + bi.x * i2) * s + tw.x * i1 * s, p.y + (t.y * i1 + bi.y * i2) * s + tw.y * i1 * s, p.z + (t.z * i1 + bi.z * i2) * s + tw.z * i1 * s); nor.push(n.x, n.y * .85 + .15, n.z); uv.push(i1 * .5 + .5, i2 * .5 + .5); colr.push(q.r * sh, q.g * sh, q.b * sh); }
    idx.push(base, base + 1, base + 2, base, base + 2, base + 3); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(colr, 3)); g.setIndex(idx); g.computeBoundingSphere(); return g;
}
export function foliageMat(defines = {}, sway = .12) {
  const t = leafTexture(); const m = new THREE.MeshStandardMaterial({ vertexColors: true, map: t, alphaMap: null, alphaTest: .42, side: THREE.DoubleSide, roughness: .75 });
  m.map = t; if (HIGH) m.alphaToCoverage = true;
  enhance(m, { defines, vary: .35, sheen: .35, fill: .4, vNormal: '',
    vWorld: `{ float w=sin(uTime*1.3+wp4.x*.35+wp4.z*.28)*.6+sin(uTime*2.7+wp4.x*.9+wp4.y*.8)*.4; float k=clamp(position.y*.12,0.,1.)*${sway.toFixed(3)}*uWind.z*2.; wp4.xz+=uWind.xy*w*k*2.; wp4.y+=sin(uTime*3.1+wp4.x*1.7+wp4.z)*k*.35; }`,
    fNormal: `normal=normalize(vNormal);`,
    fLight: `{ float bk=pow(max(dot(-V,uSunDir)*.5+.5,0.),3.); outgoingLight+=diffuseColor.rgb*uSunCol*bk*1.1*max(0.,.6+N.y*.4); }` });
  const old = m.onBeforeCompile; m.onBeforeCompile = s => { old(s); s.fragmentShader = s.fragmentShader.replace('#include <map_fragment>', `vec4 lf=texture2D(map,vMapUv); diffuseColor.rgb*=.5+.75*min(1.,lf.r/max(lf.a,.25)); diffuseColor.a*=lf.a;`); };
  return m;
}
export function treeGeo(kind = 0, seed = 1) {
  const R = seeded(seed * 31 + 7), tr = []; let bl = [], c1 = '#33501f', c2 = '#8aa546';
  if (kind === 0) { // oak
    tr.push(cyl(.16, .34, 2.6, '#5a4632', { at: [0, 1.3, 0], n: 8, p: PAT.thatch, ao: .3 })); for (let i = 0; i < 4; i++) { const a = i * 1.6 + R(); tr.push(tube([[0, 1.9, 0], [Math.cos(a) * .6, 2.7, Math.sin(a) * .6], [Math.cos(a) * 1.3, 3.5, Math.sin(a) * 1.3]], .1, '#5a4632', { seg: 5, n: 5 })); }
    bl = [[0, 4.3, 0, 1.55]]; for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + R() * .5, d = 1.1 + R() * .7; bl.push([Math.cos(a) * d, 3.3 + R() * 1.7, Math.sin(a) * d, .85 + R() * .45]); }
  } else if (kind === 1) { // poplar / elm
    tr.push(cyl(.1, .22, 2, '#5a4a36', { at: [0, 1, 0], n: 7, ao: .3 })); for (let i = 0; i < 7; i++) bl.push([(R() - .5) * .35, 1.7 + i * .82, (R() - .5) * .35, .95 * Math.sin((i + 1.4) / 8.6 * Math.PI) + .18]); c1 = '#2f4a22'; c2 = '#7f9a48';
  } else if (kind === 2) { // bush
    for (let i = 0; i < 5; i++) { const a = R() * TAU, d = R() * .7; bl.push([Math.cos(a) * d, .35 + R() * .35, Math.sin(a) * d, .45 + R() * .3]); }
  } else { // willow-ish
    tr.push(tube([[0, 0, 0], [.15, 1, .05], [-.1, 2.2, 0]], .24, '#5c4d3a', { seg: 7, n: 7 })); c1 = '#4a662c'; c2 = '#b3c066'; bl.push([0, 3.1, 0, 1.2]); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, d = 1.15 + R() * .35; for (let k = 0; k < 4; k++) bl.push([Math.cos(a) * (d + k * .1), 2.9 - k * .55 + R() * .2, Math.sin(a) * (d + k * .1), .46 - k * .05]); }
  }
  return { trunk: tr.length ? merge(tr) : null, crown: crown(bl, HIGH ? 24 : 13, c1, c2, seed, HIGH ? 1 : 1.25), bl, c1, c2 };
}

/* ------- people -------
   Rounded wooden-toy proportions; every joint is a Group so games can pose them. */
const SKIN = '#e8b48e';
export function person(mat, o = {}) {
  const S = o.skin || SKIN, coat = o.coat || '#3b4a63', leg = o.legs || '#4b4238', shoe = o.shoe || '#2a211b', hair = o.hair || '#6a4526';
  const root = new THREE.Group(), hips = new THREE.Group(), chest = new THREE.Group(), neck = new THREE.Group(), out = { root, hips, chest, neck, o }; const add = (g, p) => { const k = mesh(merge([g]), mat); p.add(k); return k; };
  root.add(hips); hips.position.y = .47; hips.add(chest); chest.add(neck); neck.position.y = .42;
  // torso
  add([lathe([[.001, .46], [.075, .45], [.13, .4], [.165, .28], [.17, .1], [.185, -.04], [.19, -.1], [.001, -.1]], coat, { p: PAT.cloth, ao: .25, r: .9 }), ...(o.front ? o.front() : [])], chest);
  // head
  const head = [ball(.2, S, { at: [0, .16, 0], s: [1, .98, .96], r: .6, n: 24 }), ball(.045, S, { at: [.2, .14, 0], r: .6, n: 8 }), ball(.045, S, { at: [-.2, .14, 0], r: .6, n: 8 }), ball(.032, '#dc9d78', { at: [0, .13, .2], r: .55, n: 8 }),
    ...[-1, 1].flatMap(s => [ball(.028, '#17120f', { at: [s * .075, .18, .178], r: .12, n: 10, s: [1, 1.25, .6] }), ball(.009, '#ffffff', { at: [s * .075 + .009, .196, .196], r: .2, n: 6, e: .6 }), ball(.04, '#e58a72', { at: [s * .125, .11, .15], r: .8, n: 8, s: [1, .7, .35] }), capsule(.008, .04, hair, { at: [s * .078, .242, .176], rot: [0, 0, 1.57 - s * .18], n: 5 })]),
    tube([[-.05, .075, .186], [0, .055, .196], [.05, .075, .186]], .0085, '#8c4636', { seg: 6, n: 5 })];
  if (o.beard) head.push(ball(.17, o.beard, { at: [0, .07, .045], s: [1.02, .85, .98], th: 2.2, rot: undefined, n: 18, p: PAT.thatch }), ball(.035, o.beard, { at: [0, .1, .19], s: [2.1, .7, .8], n: 8 }));
  if (o.hairs !== false) head.push(paint(new THREE.SphereGeometry(.212, 20, 12, 0, TAU, 0, 1.35), hair, { at: [0, .165, -.018], rot: [-.28, 0, 0], r: .85, p: PAT.thatch }), ...(o.long ? [ball(.13, hair, { at: [0, .06, -.13], s: [1.25, 1.35, .75], n: 12, p: PAT.thatch })] : []), ...(o.bun ? [ball(.085, hair, { at: [0, .3, -.14], n: 12 })] : []));
  const cp = '#fff';
  const H = { cap: c => [lathe([[.001, .13], [.1, .125], [.2, .09], [.245, .035], [.235, .0], [.21, -.03]], c, { at: [0, .3, -.02], rot: [-.1, 0, 0], p: PAT.cloth, r: .95 }), ball(.1, c, { at: [0, .29, .2], s: [1.35, .14, .9], n: 12, p: PAT.cloth }), ball(.018, c, { at: [0, .43, -.02], n: 6 })],
    pill: c => [cyl(.175, .165, .12, c, { at: [0, .365, 0], n: 20, p: PAT.cloth }), cyl(.178, .172, .03, '#b8382f', { at: [0, .33, 0], n: 20 }), ball(.022, '#e0b455', { at: [0, .37, .172], m: .9, r: .3, n: 8 }), torus(.17, .012, '#2a211b', { arc: Math.PI, at: [0, .14, .03], rot: [0, 0, Math.PI], n: 16, n2: 5 })],
    bowler: c => [lathe([[.001, .2], [.09, .19], [.165, .12], [.185, 0]], c, { at: [0, .3, 0], r: .7 }), cyl(.27, .27, .02, c, { at: [0, .3, 0], n: 24, r: .7 }), cyl(.188, .19, .035, '#5a2c26', { at: [0, .325, 0], n: 20 })],
    top: c => [cyl(.185, .165, .3, c, { at: [0, .45, 0], n: 24, r: .4 }), cyl(.29, .29, .02, c, { at: [0, .305, 0], n: 24, r: .4 }), cyl(.172, .17, .045, '#8c2f2f', { at: [0, .335, 0], n: 20 })],
    bonnet: c => [paint(new THREE.SphereGeometry(.245, 20, 12, 0, TAU, 0, 1.75), c, { at: [0, .16, -.03], rot: [-.75, 0, 0], p: PAT.cloth }), torus(.235, .03, c, { at: [0, .17, .035], rot: [.1, 0, 0], p: PAT.cloth, n: 24 })],
    wool: c => [paint(new THREE.SphereGeometry(.222, 18, 10, 0, TAU, 0, 1.3), c, { at: [0, .18, 0], p: PAT.cloth }), torus(.205, .035, c, { at: [0, .25, 0], rot: [Math.PI / 2, 0, 0], n: 20 }), ball(.055, '#f4efe4', { at: [0, .42, 0], n: 10 })],
    straw: c => [lathe([[.001, .17], [.12, .165], [.165, .1], [.175, 0]], c, { at: [0, .29, 0], p: PAT.thatch }), cyl(.34, .36, .018, c, { at: [0, .29, 0], n: 24, p: PAT.thatch }), cyl(.177, .18, .035, '#8c3b30', { at: [0, .315, 0], n: 20 })] };
  if (o.hat) head.push(...H[o.hat](o.hatC || '#4a3d30')); add(head, neck);
  if (o.scarf) add([torus(.115, .045, o.scarf, { at: [0, .4, 0], rot: [Math.PI / 2, 0, 0], n: 18, p: PAT.cloth }), box(.075, .24, .03, o.scarf, { at: [.07, .28, .16], rot: [-.12, 0, .1], b: .012, p: PAT.cloth })], chest);
  // limbs
  const limb = (x, y, par, L1, L2, r, c1, c2, endG, pt = PAT.cloth) => { const a = new THREE.Group(), b = new THREE.Group(); a.position.set(x, y, 0); par.add(a); a.add(b); b.position.y = -L1; add([capsule(r, L1 - r * .6, c1, { at: [0, -L1 / 2, 0], p: pt, r: .9 })], a); add([capsule(r * .88, L2 - r * .8, c2, { at: [0, -L2 / 2, 0], p: pt, r: .9 }), ...endG], b); return [a, b]; };
  const hand = [ball(.055, S, { at: [0, -.215, .005], r: .6, n: 10 })];
  if (o.skirt) { add([lathe([[.001, .02], [.16, .02], [.2, -.08], [.27, -.3], [.31, -.43], [.29, -.44], [.001, -.4]], o.skirt, { p: PAT.cloth, ao: .3, n: 24 }), ...(o.apron ? [lathe([[.205, -.06], [.28, -.3], [.31, -.4]], o.apron, { p: PAT.cloth, n: 24, s: [.8, 1, 1.03], at: [0, .01, .02] })] : [])], hips); }
  [out.armL, out.foreL] = limb(.19, .34, chest, .2, .2, .062, o.sleeve || coat, o.sleeve || coat, hand); [out.armR, out.foreR] = limb(-.19, .34, chest, .2, .2, .062, o.sleeve || coat, o.sleeve || coat, hand);
  const sh = [ball(.075, shoe, { at: [0, -.2, .035], s: [.9, .75, 1.45], r: .4, n: 12 })];
  [out.legL, out.shinL] = limb(.085, -.02, hips, .21, .22, .072, leg, o.shin || leg, sh, o.legP); [out.legR, out.shinR] = limb(-.085, -.02, hips, .21, .22, .072, leg, o.shin || leg, sh, o.legP);
  out.armL.rotation.z = .16; out.armR.rotation.z = -.16; if (o.s) root.scale.setScalar(o.s); out.ph = rnd(TAU); out.handR = out.foreR; out.handL = out.foreL; return out;
}
export const anim = {
  idle(p, t, k = 1) { const s = Math.sin(t * 1.8 + p.ph); p.hips.position.y = .47 + s * .004; p.chest.rotation.set(.02 + s * .015, Math.sin(t * .7 + p.ph) * .05 * k, 0); p.armL.rotation.x = s * .05; p.armR.rotation.x = -s * .05; p.foreL.rotation.x = p.foreR.rotation.x = -.15; p.legL.rotation.x = p.legR.rotation.x = p.shinL.rotation.x = p.shinR.rotation.x = 0; p.neck.rotation.set(s * .02, Math.sin(t * .53 + p.ph * 2) * .25 * k, 0); },
  run(p, ph, a = 1) { const s = Math.sin(ph), c = Math.cos(ph); p.legL.rotation.x = -s * .95 * a; p.legR.rotation.x = s * .95 * a; p.shinL.rotation.x = Math.max(0, .35 + c * .95) * a; p.shinR.rotation.x = Math.max(0, .35 - c * .95) * a; p.armL.rotation.x = s * .9 * a; p.armR.rotation.x = -s * .9 * a; p.foreL.rotation.x = p.foreR.rotation.x = -1.15 * a - .1; p.hips.position.y = .47 + Math.abs(Math.sin(ph + .6)) * .055 * a - .02 * a; p.hips.rotation.y = s * .12 * a; p.chest.rotation.set(.2 * a, -s * .22 * a, 0); p.neck.rotation.set(-.14 * a, s * .1 * a, 0); },
  wave(p, t) { p.armR.rotation.x = -.2; p.armR.rotation.z = -2.5 + Math.sin(t * 9) * .28; p.foreR.rotation.x = -.25; },
  cheer(p, t) { p.armR.rotation.z = -2.6 + Math.sin(t * 11) * .2; p.armL.rotation.z = 2.6 - Math.sin(t * 11) * .2; p.armL.rotation.x = p.armR.rotation.x = -.1; p.hips.position.y = .47 + Math.abs(Math.sin(t * 7 + p.ph)) * .1; },
};
