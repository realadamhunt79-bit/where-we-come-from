/* Modelling kit: everything in the games is built here from code. */
import { THREE, v3, TAU, seeded, lerp } from './engine.js';
import { mergeGeometries, mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
const C = new THREE.Color();
export const PAT = { none: 0, brick: 1, tile: 2, plank: 3, stone: 4, thatch: 5, plaster: 6, cobble: 7, cloth: 8, gingham: 9 };
/* paint(geometry, colour, {r: roughness, m: metal, e: glow, p: pattern, ao: darker towards the bottom, at, rot, s}) */
export function paint(g, c, o = {}) {
  if (g.index) g = g.toNonIndexed(); if (!g.attributes.normal) g.computeVertexNormals();
  if (o.flat) g.computeVertexNormals();
  const n = g.attributes.position.count, P = g.attributes.position, cs = new Float32Array(n * 3), m = new Float32Array(n * 4); C.set(c); const c2 = o.c2 ? new THREE.Color(o.c2) : null;
  g.computeBoundingBox(); const b = g.boundingBox, h = Math.max(.001, b.max.y - b.min.y), t = new THREE.Color();
  for (let i = 0; i < n; i++) { const k = (P.getY(i) - b.min.y) / h; t.copy(C); if (c2) t.lerp(c2, k); const a = o.ao ? lerp(1 - o.ao, 1, Math.min(1, k * (o.aoK || 1.6))) : 1; cs[i * 3] = t.r * a; cs[i * 3 + 1] = t.g * a; cs[i * 3 + 2] = t.b * a; m[i * 4] = o.r ?? .8; m[i * 4 + 1] = o.m ?? 0; m[i * 4 + 2] = o.e ?? 0; m[i * 4 + 3] = o.p ?? 0; }
  const q = new THREE.BufferGeometry(); q.setAttribute('position', P); q.setAttribute('normal', g.attributes.normal); q.setAttribute('color', new THREE.BufferAttribute(cs, 3)); q.setAttribute('aM', new THREE.BufferAttribute(m, 4));
  return xf(q, o);
}
export function xf(g, o) {
  if (o.s !== undefined) { const s = o.s; Array.isArray(s) ? g.scale(...s) : g.scale(s, s, s); }
  if (o.rot) { g.rotateX(o.rot[0]); g.rotateY(o.rot[1]); g.rotateZ(o.rot[2]); }
  if (o.at) g.translate(...o.at); return g;
}
export const merge = a => { const g = mergeGeometries(a.flat(9).filter(Boolean), false); g.computeBoundingSphere(); return g; };
export const box = (w, h, d, c, o = {}) => paint(o.b ? new RoundedBoxGeometry(w, h, d, o.seg || 2, Math.min(o.b, w / 2.01, h / 2.01, d / 2.01)) : new THREE.BoxGeometry(w, h, d), c, o);
export const cyl = (r1, r2, h, c, o = {}) => paint(new THREE.CylinderGeometry(r1, r2, h, o.n || 14, o.hs || 1, !!o.open), c, o);
export const ball = (r, c, o = {}) => paint(new THREE.SphereGeometry(r, o.n || 18, o.n2 || Math.round((o.n || 18) * .7), 0, TAU, 0, o.th || Math.PI), c, o);
export const cone = (r, h, c, o = {}) => paint(new THREE.ConeGeometry(r, h, o.n || 14, 1, !!o.open), c, o);
export const torus = (R, r, c, o = {}) => paint(new THREE.TorusGeometry(R, r, o.n2 || 8, o.n || 24, o.arc || TAU), c, o);
export const lathe = (pts, c, o = {}) => { // profiles may be listed either way round; keep the outside facing out
  let A = 0; for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; A += p[0] * q[1] - q[0] * p[1]; } const f = pts[0], l = pts[pts.length - 1]; A = 0; const P = [[0, f[1]], ...pts, [0, l[1]]]; for (let i = 0; i < P.length; i++) { const p = P[i], q = P[(i + 1) % P.length]; A += p[0] * q[1] - q[0] * p[1]; } if (A < 0) pts = [...pts].reverse(); return paint(new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(...p)), o.n || 20), c, o); };
export const capsule = (r, l, c, o = {}) => paint(new THREE.CapsuleGeometry(r, l, 5, o.n || 12), c, o);
export const tube = (pts, r, c, o = {}) => paint(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => p.isVector3 ? p : v3(...p))), o.seg || 16, r, o.n || 7), c, o);
export function prism(pts, depth, c, o = {}) { const s = new THREE.Shape(pts.map(p => new THREE.Vector2(...p))); const g = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: !!o.bev, bevelSize: o.bev || 0, bevelThickness: o.bev || 0, bevelSegments: 2, curveSegments: 10 }); g.translate(0, 0, -depth / 2); return paint(g, c, o); }
export const warp = (g, f) => { const P = g.attributes.position, p = v3(); for (let i = 0; i < P.count; i++) { p.fromBufferAttribute(P, i); f(p, i); P.setXYZ(i, p.x, p.y, p.z); } P.needsUpdate = true; g.computeVertexNormals(); return g; };
/* a gable roof with overhang */
export function gable(w, d, h, c, o = {}) {
  const t = o.t || .14, ov = o.ov ?? .3, W = w / 2 + ov, sl = Math.atan2(h, w / 2), len = Math.hypot(W, W * Math.tan(sl)), y = h - ov * 0, a = [];
  for (const s of [-1, 1]) { const g = new THREE.BoxGeometry(len, t, d + ov * 2, o.sg || 1, 1, 1); a.push(paint(g, c, { p: o.p ?? PAT.tile, r: o.r ?? .85, rot: [0, 0, -s * sl], at: [s * W / 2, y - Math.tan(sl) * W / 2 + t / 2, 0], c2: o.c2 })); }
  return merge(a);
}
export const mesh = (g, m, o = {}) => { const k = new THREE.Mesh(g, m); k.castShadow = o.cast !== false; k.receiveShadow = o.recv !== false; if (o.at) k.position.set(...o.at); if (o.ry) k.rotation.y = o.ry; if (o.s) k.scale.setScalar(o.s); if (o.noCull) k.frustumCulled = false; return k; };
export function inst(g, m, list, o = {}) { // list of [x,y,z,ry,s,(sy),(tilt)]
  const k = new THREE.InstancedMesh(g, m, Math.max(1, list.length)), d = new THREE.Object3D(); list.forEach((p, i) => { d.position.set(p[0], p[1], p[2]); d.rotation.set(p[6] || 0, p[3] || 0, p[7] || 0); const s = p[4] ?? 1; d.scale.set(s, p[5] ?? s, s); d.updateMatrix(); k.setMatrixAt(i, d.matrix); if (o.colors) k.setColorAt(i, o.colors[i]); }); k.count = list.length; k.castShadow = o.cast !== false; k.receiveShadow = o.recv !== false; k.instanceMatrix.needsUpdate = true; k.computeBoundingSphere(); return k; }
export const instAttr = (g, name, arr, n) => { const q = g; q.setAttribute(name, new THREE.InstancedBufferAttribute(arr instanceof Float32Array ? arr : new Float32Array(arr), n)); return q; };
export { mergeGeometries, mergeVertices };
