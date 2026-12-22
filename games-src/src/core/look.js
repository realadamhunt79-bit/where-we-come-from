/* Materials, sky and mood: one lighting language for all three games. */
import { THREE, U, NL, col, v3, lerp, cl, HIGH, MOBILE } from './engine.js';

Object.assign(U, { uZen: { value: col('#4a80c0') }, uHor: { value: col('#cfe0ea') }, uGlow: { value: col('#ffd9a0') }, uGnd: { value: col('#6a6a50') }, uCloudL: { value: col('#fff') }, uCloudD: { value: col('#99a') }, uCloud: { value: .5 }, uStars: { value: 0 }, uMoonDir: { value: v3(-.4, .5, -.8).normalize() }, uMoon: { value: 0 }, uMoonR: { value: .043 }, uSunDisc: { value: 1 }, uSnow: { value: 0 }, uWet: { value: 0 }, uAurora: { value: 0 }, uFill: { value: col('#fff').multiplyScalar(.3) } });

export const NOISE = `
uniform sampler2D uNoise; uniform float uTime;
vec4 nz(vec2 p){ return texture2D(uNoise,p); }
float hash12(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
vec2 hash22(vec2 p){ vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973)); q+=dot(q,q.yzx+33.33); return fract((q.xx+q.yz)*q.zy); }`;
export const SKY = `
uniform vec3 uSunDir,uSunCol,uZen,uHor,uGlow,uGnd;
vec3 skyBase(vec3 d){ float s=max(dot(d,uSunDir),0.); float y=max(d.y,0.);
  vec3 c=mix(uHor,uZen,1.-exp(-y*3.2)); float low=exp(-y*4.5);
  c=mix(c,uGlow,clamp(pow(s,5.)*low*.85+pow(s,22.)*.35,0.,1.));
  return d.y<0. ? mix(c,uGnd,smoothstep(0.,-.25,d.y)) : c; }`;
export const FOG = `
uniform vec3 uFogCol,uFogSun; uniform float uFogD,uFogH,uFogBase;
vec3 fogIt(vec3 c, vec3 wp){ vec3 v=wp-cameraPosition; float d=length(v); vec3 dir=v/max(d,.001);
  float y0=cameraPosition.y-uFogBase, dy=v.y; float k=uFogH; float a=exp(-max(y0,0.)*k); float t=k*dy; float integ=abs(t)>.001?(1.-exp(-t))/t:1.;
  float f=1.-exp(-uFogD*d*(.35+.65*a*integ)); float s=pow(max(dot(dir,uSunDir),0.),6.);
  return mix(c,mix(uFogCol,uFogSun,s),clamp(f,0.,1.)); }`;

/* hand-made surface patterns, chosen per vertex: 1 brick 2 tile 3 planks 4 stone 5 thatch 6 plaster 7 cobble 8 cloth */
const PATTERN = `
float edge(float x,float w,float aa){ return smoothstep(0.,w+aa,x)*smoothstep(0.,w+aa,1.-x); }
vec3 pattern(float id, vec3 p, vec3 n){ // height, tint, rough+
  vec3 an=abs(n); vec2 u = an.y>.75 ? p.xz : (an.x>an.z ? p.zy : p.xy); float aa=clamp(max(fwidth(u.x),fwidth(u.y))*8.,0.,1.); vec3 r=vec3(1.,1.,0.);
  if(id<1.5){ vec2 q=u/vec2(.24,.085); float row=floor(q.y); q.x+=mod(row,2.)*.5; vec2 f=fract(q); float e=edge(f.x,.05,aa)*edge(f.y,.12,aa); float h=hash12(floor(q)); r=vec3(e,mix(1.45,.72+h*.5,e),0.); }
  else if(id<2.5){ float v=(an.y>.2&&an.y<.98)?p.y*1.35:p.y; vec2 q=vec2((an.x>an.z?p.z:p.x)/.2,v/.17); float row=floor(q.y); q.x+=mod(row,2.)*.5; vec2 f=fract(q); float c=1.-smoothstep(.0,.35,length((f-vec2(.5,.42))*vec2(1.,1.1))-.33); float h=hash12(floor(q)+3.); r=vec3(mix(1.-f.y*.8,.2,1.-c),(.72+h*.5)*mix(.55,1.,c)*mix(1.,.8,f.y),0.); }
  else if(id<3.5){ vec2 q=u.yx/vec2(.19,1.9); if(an.y>.75) q=vec2(u.x/.22,u.y/2.4); float row=floor(q.x); q.y+=hash12(vec2(row,3.))*7.; vec2 f=fract(q); float e=edge(f.x,.06,aa); float h=hash12(floor(q)); float g=nz(vec2(q.x*.35,q.y*.06)+h).r; r=vec3(e*(.85+g*.3),(.7+h*.35+g*.35)*mix(.35,1.,e),0.); }
  else if(id<4.5){ vec2 q=u/vec2(.52,.3); float row=floor(q.y); q.x+=hash12(vec2(row,1.))*3.; vec2 f=fract(q); float e=edge(f.x,.05,aa)*edge(f.y,.09,aa); float h=hash12(floor(q)); r=vec3(e*(.8+nz(u*.7).r*.4),mix(.6,.75+h*.45,e),0.); }
  else if(id<5.5){ float g=nz(vec2((p.x+p.z)*1.3,p.y*.16)).r*.6+nz(vec2((p.x+p.z)*3.7,p.y*.4)).g*.4; float l=fract(p.y*1.1); r=vec3(g,(.55+g*.9)*mix(.75,1.08,l),0.); }
  else if(id<6.5){ float g=nz(u*.35).r*.6+nz(u*1.7).g*.4; r=vec3(g*.5,.86+g*.28,0.); }
  else if(id<7.5){ vec2 q=u/.2; vec2 i=floor(q); q.x+=mod(i.y,2.)*.5; vec2 f=fract(q)-.5; float e=1.-smoothstep(.25,.52+aa*.2,length(f)); r=vec3(e,mix(.45,.8+hash12(floor(q))*.4,e),0.); }
  else if(id>8.5){ vec2 q=fract(u/.075); float k=step(.5,q.x)+step(.5,q.y); r=vec3(.1,k<.5?1.9:k<1.5?1.05:.42,0.); }
  else { float g=.5+.5*sin(u.x*260.)*sin(u.y*260.); r=vec3(g*.12,(.86+nz(u*.9).r*.2)*(.95+g*.08),0.); }
  r.y=mix(r.y,1.,aa*.35); r.x*=1.-aa; return r; }`;

/* Turn any three.js standard material into one of ours. */
export function enhance(m, o = {}) {
  const d = o.defines || {};
  m.fog = false;
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, U, o.uniforms || {});
    const defs = Object.entries(d).map(([k, v]) => `#define ${k} ${v}`).join('\n') + '\n';
    s.vertexShader = defs + s.vertexShader
      .replace('#include <common>', `#include <common>\nvarying vec3 vWPos,vLPos,vLNor,vWNor;${o.parts ? 'attribute vec4 aM; varying vec4 vM;' : ''}\nuniform vec4 uWind; uniform vec3 uSunDir;\n${NOISE}\n${o.vPars || ''}`)
      .replace('#include <beginnormal_vertex>', `#include <beginnormal_vertex>\n${o.vNormal || ''}`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>\nvLPos=position; vLNor=objectNormal;${o.parts ? 'vM=aM;' : ''}\n${o.vLocal || ''}`)
      .replace('#include <project_vertex>', `vec4 wp4=vec4(transformed,1.); vec3 wn=objectNormal;
        #ifdef USE_BATCHING
          wp4=batchingMatrix*wp4; wn=mat3(batchingMatrix)*wn;
        #endif
        #ifdef USE_INSTANCING
          wp4=instanceMatrix*wp4; wn=mat3(instanceMatrix)*wn;
        #endif
        wp4=modelMatrix*wp4; wn=normalize(mat3(modelMatrix)*wn);
        ${o.vWorld || ''}
        vWPos=wp4.xyz; vWNor=wn; vec4 mvPosition=viewMatrix*wp4; gl_Position=projectionMatrix*mvPosition;`)
      .replace('#include <worldpos_vertex>', `#if defined(USE_ENVMAP)||defined(DISTANCE)||defined(USE_SHADOWMAP)||defined(USE_TRANSMISSION)||NUM_SPOT_LIGHT_COORDS>0\n vec4 worldPosition=wp4;\n#endif`);
    let f = s.fragmentShader
      .replace('#include <common>', `#include <common>\nvarying vec3 vWPos,vLPos,vLNor,vWNor;${o.parts ? 'varying vec4 vM;' : ''}\nuniform float uSnow,uWet,uRim; uniform vec3 uRimCol,uFill; uniform vec4 uLP[${NL}]; uniform vec3 uLC[${NL}];\n${NOISE}\n${SKY}\n${FOG}\n${o.parts ? PATTERN : ''}\n${o.fPars || ''}\nvec3 gPat=vec3(1.,1.,0.); float gSnow=0.;`)
      .replace('#include <color_fragment>', `#include <color_fragment>\n
        ${o.parts ? `float pid=floor(vM.w+.5); if(pid>.5){ gPat=pattern(pid,vLPos,normalize(vLNor)); diffuseColor.rgb*=gPat.y; }` : ''}
        ${o.vary !== undefined ? `{ float nv=nz(vWPos.xz*.11+vWPos.y*.13).r*.6+nz(vWPos.zy*.31+vWPos.x*.2).g*.4; diffuseColor.rgb*=1.+(nv-.5)*${(+o.vary).toFixed(3)}; }` : ''}
        ${o.fColor || ''}
        #ifdef SNOWY
          { float sn=smoothstep(.45,.72,normalize(vWNor).y+(nz(vWPos.xz*.35).r-.5)*.5
#ifdef SNOWB
*.4+SNOWB
#endif
)*uSnow; gSnow=sn; diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.82,.88,.98),sn); }
        #endif`)
      .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>\n${o.parts ? 'roughnessFactor=vM.x; ' : ''}roughnessFactor=mix(roughnessFactor,.85,gSnow); roughnessFactor=mix(roughnessFactor,roughnessFactor*.45,uWet);`)
      .replace('#include <metalnessmap_fragment>', `#include <metalnessmap_fragment>\n${o.parts ? 'metalnessFactor=vM.y*(1.-gSnow);' : ''}`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>\n${o.parts ? `if(vM.w>.5&&gSnow<.5){ vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition); float hx=dFdx(gPat.x),hy=dFdy(gPat.x); vec3 r1=cross(sy,normal),r2=cross(normal,sx); float det=dot(sx,r1); vec3 gr=sign(det)*(hx*r1+hy*r2)*.02; normal=normalize(abs(det)*normal-gr); }` : ''}\n${o.fNormal || ''}`)
      .replace('#include <opaque_fragment>', `
        { vec3 N=inverseTransformDirection(normal,viewMatrix), V=normalize(cameraPosition-vWPos); float nv=max(dot(N,V),0.);
          float fr=pow(1.-nv,4.); vec3 rf=reflect(-V,N); float gl=(1.-roughnessFactor); 
          outgoingLight+=skyBase(vec3(rf.x,max(rf.y,.02),rf.z))*mix(vec3(.04+.5*fr)*gl*gl,diffuseColor.rgb*(.35+.65*fr)*gl,metalnessFactor)*${(o.sheen ?? .9).toFixed(2)};
          outgoingLight+=uRimCol*uRim*pow(1.-nv,3.)*(.35+.65*max(N.y,0.))*mix(vec3(1.),diffuseColor.rgb*2.,.6);
          ${o.fill === 0 ? '' : `outgoingLight+=diffuseColor.rgb*uFill*(.3+.7*nv)*${(o.fill ?? 1).toFixed(2)};`}
          #ifdef LAMPS
          for(int i=0;i<${NL};i++){ vec3 L=uLP[i].xyz-vWPos; float d2=dot(L,L), R=uLP[i].w; float at=max(0.,1.-d2/(R*R)); if(at>0.){ float dl=sqrt(d2); vec3 l=L/dl; float nl=max(0.,dot(N,l)*.75+.25); vec3 hh=normalize(l+V); float sp=pow(max(dot(N,hh),0.),mix(8.,90.,gl))*gl; outgoingLight+=uLC[i]*at*at/(1.+d2*.12)*(diffuseColor.rgb*nl+sp*.6); } }
          #endif
          ${o.parts ? 'outgoingLight+=diffuseColor.rgb*vM.z*(1.-gSnow);' : ''}
          ${o.fLight || ''}
        }
        #include <opaque_fragment>
        gl_FragColor.rgb=fogIt(gl_FragColor.rgb,vWPos);`);
    s.fragmentShader = defs + f;
    m.userData.shader = s;
  };
  m.customProgramCacheKey = () => (o.key || '') + JSON.stringify([d, o.parts, o.vary, o.vLocal, o.vWorld, o.fColor, o.fLight, o.fNormal, o.vPars, o.fPars, o.vNormal, o.sheen, o.fill]);
  m.userData.o = o;
  return m;
}
/* the one material nearly every solid thing uses: colour + surface come from the vertices */
export const propMat = (defines = {}, extra = {}) => enhance(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .8 }), { parts: true, vary: .22, defines, ...extra });
/* shadow material with the same bending as the visible one */
export function depthLike(m, alphaTest) {
  const o = m.userData.o, d = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, side: m.side });
  if (alphaTest) { d.map = m.map; d.alphaMap = m.alphaMap; d.alphaTest = alphaTest; }
  d.onBeforeCompile = s => {
    Object.assign(s.uniforms, U, o.uniforms || {});
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\nvarying vec3 vLPos;${o.parts ? 'attribute vec4 aM;varying vec4 vM;' : ''} uniform vec4 uWind; uniform vec3 uSunDir;\n${NOISE}\n${o.vPars || ''}`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>\nvec3 objectNormal=normal;${o.parts ? 'vM=aM;' : ''}\n${o.vLocal || ''}`)
      .replace('#include <project_vertex>', `vec4 wp4=vec4(transformed,1.);vec3 wn=vec3(0.,1.,0.);\n#ifdef USE_INSTANCING\nwp4=instanceMatrix*wp4;\n#endif\nwp4=modelMatrix*wp4;${o.vWorld || ''}\nvec4 mvPosition=viewMatrix*wp4; gl_Position=projectionMatrix*mvPosition;`);
  };
  d.customProgramCacheKey = () => 'd' + m.customProgramCacheKey();
  return d;
}

/* ------- sky dome ------- */
export function makeSky(scene) {
  const m = new THREE.ShaderMaterial({
    uniforms: U, side: THREE.BackSide, depthWrite: false,
    vertexShader: `varying vec3 vD; void main(){ vD=position; vec4 p=projectionMatrix*viewMatrix*vec4(position+cameraPosition,1.); gl_Position=p.xyww; }`,
    fragmentShader: `varying vec3 vD; ${NOISE} ${SKY} uniform vec3 uCloudL,uCloudD,uMoonDir; uniform float uCloud,uStars,uMoon,uSunDisc,uAurora,uMoonR;
      float cl4(vec2 p){ return nz(p).r*.55+nz(p*2.1+.3).g*.27+nz(p*4.7+.7).r*.13+nz(p*10.3).g*.05; }
      void main(){ vec3 d=normalize(vD); vec3 c=skyBase(d); float s=max(dot(d,uSunDir),0.);
        if(uStars>0.&&d.y>0.){ vec2 q=d.xz/(1.+d.y)*46.; vec2 i=floor(q); vec2 h=hash22(i); vec2 f=fract(q)-.5-(h-.5)*.7; float b=pow(hash12(i+7.),9.)*1.6+step(.93,h.x)*.35; float tw=.65+.35*sin(uTime*(1.5+h.y*3.)+h.x*40.); c+=vec3(.75+.25*h.y,.85,1.)*b*tw*smoothstep(.09,.0,length(f))*5.*uStars*smoothstep(0.,.18,d.y);
          float mw=nz(q*.012+.2).r*nz(q*.03).g; c+=vec3(.25,.32,.5)*pow(mw,2.)*.35*uStars*smoothstep(.0,.4,d.y); }
        if(uAurora>0.&&d.y>0.02){ vec2 p=d.xz/(d.y+.35); float a=0.; for(int i=0;i<3;i++){ float fi=float(i); float w=nz(vec2(p.x*.07+uTime*.004*(1.+fi),fi*.31)).r-.5; float y=p.y+w*5.+fi*.7+1.4; a+=exp(-y*y*2.2)*(.5+.5*nz(vec2(p.x*.35+uTime*.02,fi)).g); } c+=mix(vec3(.1,.9,.45),vec3(.45,.25,.9),smoothstep(.15,.7,d.y))*a*uAurora*smoothstep(.02,.2,d.y)*.8; }
        if(uMoon>0.){ float md=dot(d,uMoonDir); float r=acos(clamp(md,-1.,1.)); float disc=smoothstep(uMoonR,uMoonR*.97,r); vec3 mx=normalize(cross(uMoonDir,vec3(0.,1.,0.))); vec3 my=cross(mx,uMoonDir); vec2 mu=vec2(dot(d,mx),dot(d,my))/uMoonR; float cr=nz(mu*.13+.4).r*.6+nz(mu*.31).g*.4; c=mix(c,vec3(1.,.93,.78)*(1.1+1.7*smoothstep(.35,.62,cr))*sqrt(max(0.,1.-dot(mu,mu)*.35)),disc*uMoon); c+=vec3(.6,.7,1.)*(exp(-r*16.)*.5+exp(-r*4.)*.12)*uMoon; }
        float disc=smoothstep(.99955,.9998,s); c+=uSunCol*(disc*30.+pow(s,900.)*5.+pow(s,90.)*.6)*uSunDisc;
        if(d.y>.005&&uCloud>0.){ vec2 p=d.xz/(d.y+.13)*.055+uTime*vec2(.0011,.0006); float n=cl4(p); float cov=mix(.72,.38,uCloud); float a=smoothstep(cov,cov+.2,n);
          if(a>.001){ vec2 ld=normalize(uSunDir.xz+vec2(.0001))*.018; float n2=cl4(p+ld); float sh=clamp((n-n2)*3.2+.55,0.,1.); float th=smoothstep(cov,cov+.42,n); vec3 cc=mix(uCloudD,uCloudL,sh*(1.-th*.45)); cc+=uSunCol*pow(s,10.)*(1.-th)*1.1*uSunDisc; cc+=uCloudL*pow(1.-th,3.)*.15; c=mix(c,cc,a*smoothstep(.005,.16,d.y)*.94); } }
        gl_FragColor=vec4(max(c,vec3(0.)),1.); }`,
  });
  const k = new THREE.Mesh(new THREE.SphereGeometry(300, 32, 20), m); k.frustumCulled = false; k.renderOrder = 5; scene.add(k); return k;
}

/* ------- moods: every colour of a moment in the day, blendable ------- */
const COLS = ['sun', 'zen', 'hor', 'glow', 'gnd', 'fog', 'fogSun', 'cloudL', 'cloudD', 'sky', 'bounce', 'rimCol', 'fillC', 'tintS', 'tintH', 'rayCol'];
const DEF = { sun: '#fff1d6', sunI: 3, az: 30, el: 30, zen: '#3f78bd', hor: '#bcd6e6', glow: '#ffe2ae', gnd: '#77785a', zI: 1, fog: '#bcd2de', fogSun: '#ffe9c4', fogD: .004, fogH: .03, cloudL: '#ffffff', cloudD: '#93a4ba', cloud: .5, sky: '#bcd4ee', bounce: '#8a7a55', hemi: 1.1, fill: .3, fillC: '#fff3e0', rim: .15, rimCol: '#ffffff', exposure: 1, sat: 1.08, con: .25, vig: .45, bloom: .09, rays: .5, rayCol: '#ffd9a0', tintS: '#ffffff', tintH: '#ffffff', stars: 0, moon: 0, disc: 1, wet: 0, aurora: 0, wind: .5 };
export const mood = o => { const m = { ...DEF, ...o }; for (const k of COLS) m[k] = col(m[k]); return m; };
export function mixMood(a, b, t) { const m = {}; for (const k in a) m[k] = a[k].isColor ? a[k].clone().lerp(b[k], t) : lerp(a[k], b[k], t); return m; }
export class Atmos {
  constructor(eng, { shadow = 40, map = HIGH ? 2048 : 1024, bias = -.0006, far = 160 } = {}) {
    this.e = eng; const s = eng.scene; this.sky = makeSky(s);
    this.sun = new THREE.DirectionalLight('#fff', 3); this.hemi = new THREE.HemisphereLight('#fff', '#888', 1); s.add(this.sun, this.sun.target, this.hemi);
    this.sun.castShadow = true; const c = this.sun.shadow; c.mapSize.set(map, map); c.camera.left = c.camera.bottom = -shadow; c.camera.right = c.camera.top = shadow; c.camera.near = 1; c.camera.far = far; c.bias = bias; c.normalBias = .05; c.radius = 2.2; this.ext = shadow; this.focus = v3();
  }
  set(m) {
    this.m = m; const g = this.e.grade, az = m.az * Math.PI / 180, el = m.el * Math.PI / 180, d = v3(Math.sin(az) * Math.cos(el), Math.sin(el), -Math.cos(az) * Math.cos(el));
    U.uSunDir.value.copy(d); U.uSunCol.value.copy(m.sun).multiplyScalar(Math.min(1, m.sunI / 3)); this.sun.color.copy(m.sun); this.sun.intensity = m.sunI; this.hemi.color.copy(m.sky); this.hemi.groundColor.copy(m.bounce); this.hemi.intensity = m.hemi;
    U.uZen.value.copy(m.zen).multiplyScalar(m.zI); U.uHor.value.copy(m.hor).multiplyScalar(m.zI); U.uGlow.value.copy(m.glow).multiplyScalar(m.zI * 1.25); U.uGnd.value.copy(m.gnd).multiplyScalar(m.zI);
    U.uFogCol.value.copy(m.fog).multiplyScalar(m.zI); U.uFogSun.value.copy(m.fogSun).multiplyScalar(m.zI * 1.15); U.uFogD.value = m.fogD; U.uFogH.value = m.fogH;
    U.uCloudL.value.copy(m.cloudL).multiplyScalar(m.zI * 1.25); U.uCloudD.value.copy(m.cloudD).multiplyScalar(m.zI); U.uCloud.value = m.cloud; U.uStars.value = m.stars; U.uMoon.value = m.moon; U.uSunDisc.value = m.disc; U.uWet.value = m.wet; U.uAurora.value = m.aurora; U.uRim.value = m.rim; U.uFill.value.copy(m.fillC).multiplyScalar(m.fill); U.uRimCol.value.copy(m.rimCol); U.uWind.value.z = m.wind;
    g.exposure = m.exposure; g.sat = m.sat; g.con = m.con; g.vig = m.vig; g.bloom = m.bloom; g.rays = m.rays; g.rayCol.copy(m.rayCol); g.tintS.copy(m.tintS); g.tintH.copy(m.tintH);
    this.place(this.focus);
  }
  place(p) { // keep the shadow box centred, snapped to texels so edges don't crawl
    this.focus.copy(p); const L = this.sun, t = this.ext * 2 / L.shadow.mapSize.x, d = U.uSunDir.value; const el = Math.max(d.y, .12), dir = v3(d.x, el, d.z).normalize();
    const q = v3(Math.round(p.x / t) * t, Math.round(p.y / t) * t, Math.round(p.z / t) * t); L.target.position.copy(q); L.position.copy(q).addScaledVector(dir, 80); L.target.updateMatrixWorld();
  }
}
