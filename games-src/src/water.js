/* Living water: planar reflections, waves the boats really ride, foam, sun glitter. */
import { THREE, U, HIGH, MOBILE, v3, col, lerp, cl } from './core/engine.js';
import { NOISE, SKY, FOG } from './core/look.js';
const W = [[.13, .21, .95, 1], [-.27, .16, 1.35, .55], [.41, .33, 1.9, .3], [.62, -.71, 2.7, .16]]; // kx, kz, speed, share
export const waveH = (x, z, t, A) => { let h = 0; for (const [a, b, w, s] of W) h += Math.sin(x * a + z * b + t * w) * s; return h * A * .5; };
export class Water {
  constructor(eng, { glsl, uniforms = {}, size = 330 } = {}) {
    this.e = eng; this.u = { ...U, uRef: { value: null }, uTM: { value: new THREE.Matrix4() }, uAmp: { value: .1 }, uDeep: { value: col('#123c46') }, uShal: { value: col('#3f8b86') }, uFoam: { value: 1 }, uChop: { value: .5 }, uRain: { value: 0 }, uC: { value: new THREE.Vector2() }, uGl: { value: 1 }, ...uniforms };
    const N = HIGH ? 150 : 96, p = [], ix = []; for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) { const u = i / N * 2 - 1, v = j / N * 2 - 1, f = a => Math.sign(a) * (Math.abs(a) * .12 + Math.pow(Math.abs(a), 2.6) * .88) * size; p.push(f(u), 0, f(v) - 20); } for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const a = j * (N + 1) + i; ix.push(a, a + N + 1, a + 1, a + 1, a + N + 1, a + N + 2); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(ix);
    const wv = W.map(([a, b, w, s]) => `{ float q=p.x*${a.toFixed(3)}+p.y*${b.toFixed(3)}+uTime*${w.toFixed(3)}; h+=sin(q)*${s.toFixed(3)}; d+=cos(q)*${s.toFixed(3)}*vec2(${a.toFixed(3)},${b.toFixed(3)}); }`).join('');
    const m = this.m = new THREE.ShaderMaterial({ uniforms: this.u, vertexShader: `uniform float uTime,uAmp; uniform vec2 uC; uniform mat4 uTM; varying vec3 vW; varying vec4 vR; varying vec2 vS; varying float vH;
      void main(){ vec3 w=position; w.xz+=uC; vec2 p=w.xz; float h=0.; vec2 d=vec2(0.); ${wv} float f=1.-smoothstep(90.,240.,length(position.xz)); h*=uAmp*.5*f; d*=uAmp*.5*f; w.y=h; vH=h; vS=d; vW=w; vR=uTM*vec4(w.x,0.,w.z,1.); gl_Position=projectionMatrix*viewMatrix*vec4(w,1.); }`,
      fragmentShader: `varying vec3 vW; varying vec4 vR; varying vec2 vS; varying float vH; uniform sampler2D uRef; uniform vec3 uDeep,uShal; uniform float uFoam,uChop,uRain,uAmp,uGl; uniform vec4 uLP[8]; uniform vec3 uLC[8]; ${NOISE} ${SKY} ${FOG} ${glsl || 'float shore(vec2 p){return 99.;} float extraFoam(vec2 p){return 0.;}'}
      vec2 rip(vec2 p,float s,vec2 v){ vec2 e=vec2(.004,0.); vec2 q=p*s+v*uTime; float a=nz(q).r; return vec2(nz(q+e.xy).r-a,nz(q+e.yx).r-a)/e.x; }
      void main(){ vec3 V=cameraPosition-vW; float D=length(V); V/=D; vec2 p=vW.xz; float fd=exp(-D*.011);
        vec2 n=rip(p,.021,vec2(.006,.011))*.9+rip(p+7.,.052,vec2(-.014,.012))*.55+rip(p.yx,.13,vec2(.02,-.025))*.32*fd+rip(p,.33,vec2(-.03,.04))*.16*fd*fd; n*=.026*uChop;
        if(uRain>0.){ vec2 c=p*1.7; vec2 i=floor(c); vec2 h=hash22(i); float t=fract(uTime*1.3+h.x); vec2 q=fract(c)-.5-(h-.5)*.5; float r=length(q); float w=sin((r-t*.5)*50.)*exp(-abs(r-t*.5)*20.)*(1.-t); n+=q/max(r,.01)*w*.25*uRain*fd; }
        vec3 N=normalize(vec3(-vS.x-n.x,1.,-vS.y-n.y)); float nv=max(dot(N,V),.02); float F=.02+.98*pow(1.-nv,5.);
        vec2 ru=vR.xy/vR.w; ru+=(N.xz)*vec2(.09,.16)*min(1.,18./D+.25); vec3 R=texture2D(uRef,clamp(ru,.002,.998)).rgb;
        float sh=shore(p); float sc=max(0.,vH/(uAmp+.05))*.5+.25; vec3 body=mix(uDeep,uShal,clamp(sc*.6+pow(1.-nv,2.)*.25+exp(-max(sh,0.)*.5)*.55,0.,1.)); float lit=.35+.65*max(uSunDir.y,0.)*1.6; body*=lit*(uSunCol*.7+uHor*.45);
        float bk=pow(max(dot(-V,uSunDir),0.),3.); body+=uShal*uSunCol*bk*max(0.,vH)*1.6;
        vec3 c=mix(body,R,F*.96+.02);
        vec3 H=normalize(V+uSunDir); vec2 gn=rip(p,.61,vec2(.05,-.06))*.05*fd+rip(p,1.7,vec2(-.09,.07))*.035*fd*fd; vec3 N2=normalize(N+vec3(gn.x,0.,gn.y)*uChop); float sp=pow(max(dot(N2,H),0.),420.)*14.+pow(max(dot(N,H),0.),90.)*.16; c+=uSunCol*sp*uGl*smoothstep(-.02,.06,uSunDir.y);
        for(int i=0;i<8;i++){ if(uLP[i].y>-90.){ vec3 L=uLP[i].xyz-vW; float d2=dot(L,L); vec3 h2=normalize(normalize(L)+V); c+=uLC[i]*pow(max(dot(N2,h2),0.),130.)*.9/(1.+d2*.006); } }
        float fn=nz(p*.16+vec2(uTime*.02,0.)).r*.6+nz(p*.47-vec2(0.,uTime*.03)).g*.55; float lace=1.-abs(nz(p*.23+uTime*.012).b*1.6-.8)*1.5;
        float fm=smoothstep(1.25,.0,sh+.35+sin(uTime*.9+p.x*.3+p.y*.4)*.3+(fn-.5)*3.2+(lace-.3)*.5)*.85; fm=max(fm,smoothstep(.34,.62,vH*.75+(fn-.5)*.9-.05)*smoothstep(.25,.6,uAmp)); float ex=extraFoam(p); fm=max(fm,smoothstep(.62,1.05,ex+fn*.62+lace*.1)*min(1.,ex*2.5)); 
        vec3 fc=vec3(.92,.96,.98)*(uSunCol*.55+uHor*.6)*(.75+.35*fn); c=mix(c,fc,clamp(fm*uFoam,0.,1.)*.88);
        gl_FragColor=vec4(fogIt(c,vW),1.); }` });
    this.mesh = new THREE.Mesh(g, m); this.mesh.frustumCulled = false; this.mesh.renderOrder = 2; eng.scene.add(this.mesh);
    this.rt = new THREE.WebGLRenderTarget(4, 4, { type: eng.hf.type, samples: 0, depthBuffer: true }); this.u.uRef.value = this.rt.texture; this.vc = new THREE.PerspectiveCamera(); this.hide = []; eng.pre.push((r, cam) => this.reflect(r, cam)); this.skip = 0;
  }
  reflect(r, cam) {
    const k = HIGH ? .5 : .36, w = Math.max(64, Math.round(this.e.W * k)), h = Math.max(64, Math.round(this.e.H * k)); if (this.rt.width !== w || this.rt.height !== h) this.rt.setSize(w, h);
    const c = this.vc, p = v3().setFromMatrixPosition(cam.matrixWorld), t = v3(0, 0, -1).applyQuaternion(cam.getWorldQuaternion(new THREE.Quaternion())).add(p); c.position.set(p.x, -p.y, p.z); c.up.set(0, 1, 0).applyQuaternion(cam.getWorldQuaternion(new THREE.Quaternion())); c.up.y *= -1; c.up.multiplyScalar(1); c.up.set(-c.up.x, -c.up.y, -c.up.z); c.up.set(0, 1, 0); c.lookAt(t.x, -t.y, t.z);
    c.projectionMatrix.copy(cam.projectionMatrix); c.projectionMatrixInverse.copy(cam.projectionMatrixInverse); c.near = cam.near; c.far = cam.far; c.updateMatrixWorld(); c.matrixWorldInverse.copy(c.matrixWorld).invert();
    // texture matrix: the mirrored image is upside down, which is exactly what the surface wants
    this.u.uTM.value.set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1).multiply(c.projectionMatrix).multiply(c.matrixWorldInverse);
    // clip everything below the surface
    const pl = new THREE.Plane(v3(0, 1, 0), .06).applyMatrix4(c.matrixWorldInverse), P = c.projectionMatrix.elements, cp = new THREE.Vector4(pl.normal.x, pl.normal.y, pl.normal.z, pl.constant), q = new THREE.Vector4((Math.sign(cp.x) + P[8]) / P[0], (Math.sign(cp.y) + P[9]) / P[5], -1, (1 + P[10]) / P[14]); cp.multiplyScalar(2 / cp.dot(q)); P[2] = cp.x; P[6] = cp.y; P[10] = cp.z + 1; P[14] = cp.w;
    this.mesh.visible = false; const vis = this.hide.map(o => o.visible); this.hide.forEach(o => o.visible = false); const sm = r.shadowMap.autoUpdate; r.shadowMap.autoUpdate = false; if (!this.first) { this.first = 1; r.shadowMap.needsUpdate = true; }
    r.setRenderTarget(this.rt); r.clear(); r.render(this.e.scene, c); r.shadowMap.autoUpdate = sm; this.hide.forEach((o, i) => o.visible = vis[i]); this.mesh.visible = true;
  }
}
