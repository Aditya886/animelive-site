// Shared helpers for the 3D games. Every texture is generated here in code, so there are no third-party assets or licences.
import * as THREE from 'three';

export const rng = seed => { let a = seed >>> 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
export const clamp = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x;
export const lerp = (a, b, t) => a + (b - a) * t;
export const sstep = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const PERM = (() => { const r = rng(1337), p = [...Array(256).keys()]; for (let i = 255; i > 0; i--) { const j = r() * (i + 1) | 0; [p[i], p[j]] = [p[j], p[i]]; } return new Uint8Array([...p, ...p]); })();
const GX = [], GY = []; for (let i = 0; i < 256; i++) { const a = i / 256 * Math.PI * 2; GX.push(Math.cos(a)); GY.push(Math.sin(a)); }
const fade = t => t * t * t * (t * (t * 6 - 15) + 10);
// Gradient noise (-1..1). per > 0 makes it repeat every `per` cells, for tileable textures.
export function noise(x, y, per = 0) {
  let X = Math.floor(x), Y = Math.floor(y); const fx = x - X, fy = y - Y; let X1 = X + 1, Y1 = Y + 1;
  if (per) { X = (X % per + per) % per; X1 = (X1 % per + per) % per; Y = (Y % per + per) % per; Y1 = (Y1 % per + per) % per; }
  const g = (a, b, dx, dy) => { const h = PERM[PERM[a & 255] + (b & 255)]; return GX[h] * dx + GY[h] * dy; };
  const u = fade(fx), v = fade(fy);
  return 1.45 * lerp(lerp(g(X, Y, fx, fy), g(X1, Y, fx - 1, fy), u), lerp(g(X, Y1, fx, fy - 1), g(X1, Y1, fx - 1, fy - 1), u), v);
}
export function fbm(x, y, o = 5, per = 0, gain = .5) { let s = 0, a = 1, n = 0; for (let i = 0; i < o; i++) { s += a * noise(x, y, per); n += a; a *= gain; x *= 2; y *= 2; per *= 2; } return s / n; }
export function ridged(x, y, o = 6) { let s = 0, a = .5, w = 1; for (let i = 0; i < o; i++) { let n = 1 - Math.abs(noise(x, y)); n *= n * w; w = clamp(n * 2); s += n * a; a *= .5; x = x * 2.03 + 17.1; y = y * 2.03 + 9.7; } return s; }
// Tileable cellular noise: distance to the nearest point (0..~1)
export function worley(x, y, per, second) {
  const X = Math.floor(x), Y = Math.floor(y); let a = 9, b = 9;
  for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) { const cx = ((X + i) % per + per) % per, cy = ((Y + j) % per + per) % per, h = PERM[PERM[cx & 255] + (cy & 255)], k = PERM[h + 71 & 255];
    const dx = X + i + h / 255 - x, dy = Y + j + k / 255 - y, d = dx * dx + dy * dy; if (d < a) { b = a; a = d; } else if (d < b) b = d; }
  return second ? Math.sqrt(b) - Math.sqrt(a) : Math.sqrt(a);
}
const s8 = x => clamp(x) * 255;
// Makes a colour+roughness texture and a matching normal map from a height function.
export function makeSet(size, bump, fn, aniso = 8) {
  const h = new Float32Array(size * size), col = new Uint8Array(size * size * 4), nor = new Uint8Array(size * size * 4);
  for (let y = 0, i = 0; y < size; y++) for (let x = 0; x < size; x++, i++) { const r = fn(x / size, y / size); h[i] = r[0]; col[i * 4] = s8(r[1]); col[i * 4 + 1] = s8(r[2]); col[i * 4 + 2] = s8(r[3]); col[i * 4 + 3] = s8(r[4]); }
  for (let y = 0, i = 0; y < size; y++) for (let x = 0; x < size; x++, i++) {
    const dx = (h[y * size + (x + 1) % size] - h[y * size + (x + size - 1) % size]) * bump, dy = (h[(y + 1) % size * size + x] - h[(y + size - 1) % size * size + x]) * bump, l = 1 / Math.hypot(dx, dy, 1);
    nor[i * 4] = 127.5 - dx * l * 127.5; nor[i * 4 + 1] = 127.5 - dy * l * 127.5; nor[i * 4 + 2] = 127.5 + l * 127.5; nor[i * 4 + 3] = s8(h[i]); }
  const t = (d, srgb) => { const x = new THREE.DataTexture(d, size, size); x.wrapS = x.wrapT = THREE.RepeatWrapping; x.magFilter = THREE.LinearFilter; x.minFilter = THREE.LinearMipmapLinearFilter; x.generateMipmaps = true; x.anisotropy = aniso; if (srgb) x.colorSpace = THREE.SRGBColorSpace; x.needsUpdate = true; return x; };
  return { map: t(col, true), nor: t(nor) };
}
export function canvasTex(w, h, draw, srgb = true) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; }

// Joins simple geometries (position, normal, uv, optional color) into one.
export function merge(list) {
  const out = { position: [], normal: [], uv: [], color: [] }, idx = []; let base = 0; const hasC = list.some(g => g.attributes.color);
  for (const g of list) { const n = g.attributes.position.count; const push = (k, sz, def) => { const a = g.attributes[k]; if (a) for (let i = 0; i < n * sz; i++) out[k].push(a.array[i]); else for (let i = 0; i < n * sz; i++) out[k].push(def); };
    push('position', 3, 0); push('normal', 3, 0); push('uv', 2, 0); if (hasC) push('color', 3, 1);
    if (g.index) for (const i of g.index.array) idx.push(i + base); else for (let i = 0; i < n; i++) idx.push(i + base); base += n; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(out.position, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(out.normal, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(out.uv, 2));
  if (hasC) g.setAttribute('color', new THREE.Float32BufferAttribute(out.color, 3)); g.setIndex(idx); return g;
}
export const at = (g, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, s = 1) => g.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), typeof s === 'number' ? new THREE.Vector3(s, s, s) : new THREE.Vector3(...s)));
// Smooth curve through key values (monotone enough for shapes).
export function curve(keys) { return x => { let i = 0; while (i < keys.length - 2 && x > keys[i + 1][0]) i++; const p = k => keys[clamp(k, 0, keys.length - 1)], [x1, y1] = p(i), [x2, y2] = p(i + 1), t = clamp((x - x1) / (x2 - x1)), h = x2 - x1;
  const m = k => { const a = p(k - 1), b = p(k + 1); return b[0] === a[0] ? 0 : (b[1] - a[1]) / (b[0] - a[0]); }, m1 = m(i) * h, m2 = m(i + 1) * h, t2 = t * t, t3 = t2 * t; return (2 * t3 - 3 * t2 + 1) * y1 + (t3 - 2 * t2 + t) * m1 + (-2 * t3 + 3 * t2) * y2 + (t3 - t2) * m2; }; }
