// Sky, light and weather: physically based scattering, volumetric clouds, sun, moon, stars, rain and storms.
import * as THREE from 'three';
import { clamp, fbm, lerp, noise, rng, sstep, worley } from '../util';

const V = THREE.Vector3;
// Uniforms shared by every material in the world
export const G = {
  uSunDir: { value: new V(0, 1, 0) }, uHaze: { value: new V() }, uHazeSun: { value: new V() }, uFogD: { value: .0006 }, uFogH: { value: .02 }, uAir: { value: .00004 }, uTime: { value: 0 }, uWet: { value: 0 },
  uRain: { value: 0 }, uWind: { value: 1 }, uN: { value: null }, uCover: { value: .4 }, uCloudOff: { value: new THREE.Vector2() }, uShade: { value: .6 }, uSunCol: { value: new V(1, 1, 1) }
};
export const GLSL = `
uniform vec3 uSunDir,uHaze,uHazeSun,uSunCol; uniform float uFogD,uFogH,uAir,uTime,uWet,uRain,uWind,uCover,uShade; uniform sampler2D uN; uniform vec2 uCloudOff;
float cloudShade(vec3 w){ vec2 p=w.xz+uSunDir.xz/max(uSunDir.y,.12)*1500.; float d=texture2D(uN,p*.00011+uCloudOff).r; return 1.-uShade*smoothstep(1.-uCover-.02,1.-uCover+.16,d); }
vec3 air(vec3 c,vec3 w){ vec3 d=w-cameraPosition; float L=length(d); d/=max(L,1e-3); float k=d.y*uFogH*L;
 float f=uFogD*L*exp(-uFogH*max(cameraPosition.y+8.,0.))*(abs(k)>1e-3?(1.-exp(-k))/k:1.);
 f*=.55+.9*texture2D(uN,w.xz*.0011+uTime*.0012).g; float a=1.-exp(-f-L*uAir); float s=pow(max(dot(d,uSunDir),0.),7.);
 return mix(c,mix(uHaze,uHazeSun,s),a); }
`;
// Soft shadows that get blurrier with distance from the object that casts them, like real sunlight.
export const SOFT = { on: true, span: { value: 120 }, use: { value: 1 }, sss: { value: 1 }, a: 5, b: 9 };
const PCSS = () => `
#if defined(USE_SHADOWMAP) && NUM_DIR_LIGHT_SHADOWS > 0
uniform float uShSpan,uSoft;
float softSun(sampler2D m,vec2 sz,float bias,vec4 c){ vec3 p=c.xyz/c.w; p.z+=bias; if(p.x<0.||p.x>1.||p.y<0.||p.y>1.||p.z>1.) return 1.; float a0=6.2832*fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))),b=0.,n=0.; float br=.55/uShSpan; if(uSoft<.5||length(vW-cameraPosition)>45.){ float s=0.; vec2 e=.8/sz; s+=step(p.z,unpackRGBAToDepth(texture2D(m,p.xy+e)))+step(p.z,unpackRGBAToDepth(texture2D(m,p.xy-e)))+step(p.z,unpackRGBAToDepth(texture2D(m,p.xy+vec2(e.x,-e.y))))+step(p.z,unpackRGBAToDepth(texture2D(m,p.xy+vec2(-e.x,e.y)))); vec2 q=smoothstep(0.,.06,p.xy)*smoothstep(1.,.94,p.xy); return mix(1.,s*.25,q.x*q.y); }
 for(int i=0;i<${SOFT.a};i++){ float a=a0+float(i)*2.39996,k=sqrt((float(i)+.5)/${SOFT.a}.)*br; float z=unpackRGBAToDepth(texture2D(m,p.xy+vec2(cos(a),sin(a))*k)); if(z<p.z){ b+=z; n+=1.; } } if(n<.5) return 1.;
 float w=clamp((p.z-b/n)*699.*.028/uShSpan,1.15/sz.x,1.1/uShSpan),s=0.; for(int i=0;i<${SOFT.b};i++){ float a=a0+float(i)*2.39996,k=sqrt((float(i)+.5)/${SOFT.b}.)*w; s+=step(p.z,unpackRGBAToDepth(texture2D(m,p.xy+vec2(cos(a),sin(a))*k))); } vec2 e=smoothstep(0.,.06,p.xy)*smoothstep(1.,.94,p.xy); return mix(1.,s/${SOFT.b}.,e.x*e.y); }
#endif
`;
// Adds shared lighting effects (cloud shadows, atmosphere, wetness, wind) plus custom snippets to a standard material.
export function patch(mat, key, o = {}) {
  mat.fog = false; mat.customProgramCacheKey = () => key;
  mat.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, G, { uShSpan: SOFT.span, uSoft: SOFT.use, uSSS: SOFT.sss }, o.uniforms || {});
    sh.vertexShader = 'varying vec3 vW;\nuniform float uTime,uWind;\n' + (o.vPars || '') + '\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n' + (o.vert || ''))
      .replace('#include <project_vertex>', o.project || '#include <project_vertex>').replace('#include <fog_vertex>', 'vW=cameraPosition+(vec4(mvPosition.xyz,0.)*viewMatrix).xyz;\n' + (o.vEnd || ''));
    let f = sh.fragmentShader; const C = THREE.ShaderChunk;
    f = f.replace('#include <lights_fragment_begin>', C.lights_fragment_begin.replace('getDirectionalLightInfo( directionalLight, directLight );', 'getDirectionalLightInfo( directionalLight, directLight ); directLight.color*=cloudShade(vW);').replace('getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] )', SOFT.on ? 'softSun( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowBias, vDirectionalShadowCoord[ i ] )' : 'getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] )'));
    if (SOFT.on) f = f.replace('#include <shadowmap_pars_fragment>', '#include <shadowmap_pars_fragment>\n' + PCSS());
    if (o.flatBack) f = f.replace('#include <normal_fragment_begin>', C.normal_fragment_begin.replace('gl_FrontFacing ? 1.0 : - 1.0', '1.0'));
    f = f.replace('#include <fog_fragment>', (o.pre || '') + 'gl_FragColor.rgb=air(gl_FragColor.rgb,vW);\n' + (o.end || ''));
    if (o.map) f = f.replace('#include <map_fragment>', (o.keepMap ? '#include <map_fragment>\n' : '') + o.map);
    if (o.rough) f = f.replace('#include <roughnessmap_fragment>', o.rough);
    if (o.metal) f = f.replace('#include <metalnessmap_fragment>', o.metal);
    if (o.normal) f = f.replace('#include <normal_fragment_maps>', o.normal);
    if (o.emis) f = f.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n' + o.emis);
    if (o.phys) f = f.replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\n' + o.phys);
    sh.fragmentShader = 'varying vec3 vW; uniform float uSSS;\n' + GLSL + (o.fPars || '') + '\n' + f;
  };
  return mat;
}
export function makeNoise() {
  const S = 256, d = new Uint8Array(S * S * 4);
  for (let y = 0, i = 0; y < S; y++) for (let x = 0; x < S; x++, i += 4) { const u = x / S, v = y / S;
    d[i] = clamp(.5 + .75 * fbm(u * 5, v * 5, 5, 5)) * 255; d[i + 1] = clamp(.5 + .7 * fbm(u * 8 + 3.3, v * 8 + 1.7, 5, 8)) * 255; d[i + 2] = clamp(.5 + .7 * fbm(u * 24, v * 24, 3, 24)) * 255; d[i + 3] = clamp(worley(u * 16, v * 16, 16)) * 255; }
  const t = new THREE.DataTexture(d, S, S); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true; G.uN.value = t; return t;
}
function noise3D(S = 40) { // tileable billowy 3D noise for the clouds
  const r = rng(5), cells = n => { const p = []; for (let i = 0; i < n * n * n; i++) p.push(r(), r(), r()); return p; }, sets = [[4, cells(4)], [8, cells(8)]], d = new Uint8Array(S * S * S);
  const w = (x, y, z, n, p) => { const X = Math.floor(x * n), Y = Math.floor(y * n), Z = Math.floor(z * n); let m = 9; for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) for (let c = -1; c < 2; c++) { const i = (((X + a + n) % n) + ((Y + b + n) % n) * n + ((Z + c + n) % n) * n * n) * 3, dx = X + a + p[i] - x * n, dy = Y + b + p[i + 1] - y * n, dz = Z + c + p[i + 2] - z * n, q = dx * dx + dy * dy + dz * dz; if (q < m) m = q; } return 1 - Math.sqrt(m); };
  for (let z = 0, i = 0; z < S; z++) for (let y = 0; y < S; y++) for (let x = 0; x < S; x++, i++) d[i] = clamp(w(x / S, y / S, z / S, ...sets[0]) * .65 + w(x / S, y / S, z / S, ...sets[1]) * .35) * 255;
  const t = new THREE.Data3DTexture(d, S, S, S); t.format = THREE.RedFormat; t.wrapS = t.wrapT = t.wrapR = THREE.RepeatWrapping; t.magFilter = t.minFilter = THREE.LinearFilter; t.unpackAlignment = 1; t.needsUpdate = true; return t;
}
// ---- atmosphere (single scattering, Rayleigh + Mie + ozone), computed on the CPU into a small table
const RP = 6360e3, RA = 6440e3, BR = [5.8e-6, 13.5e-6, 33.1e-6], OZ = [6.5e-7, 1.9e-6, 8.5e-8];
const hit = (o, dx, dy, dz, R) => { const b = o * dy, c = o * o - R * R, q = b * b - c; return q < 0 ? -1 : -b + Math.sqrt(q); };
export function scatter(d, s, mie = 1, out = [0, 0, 0]) {
  const o = RP + 200, dy = Math.max(d[1], -.02), l = Math.hypot(d[0], dy, d[2]), dx = d[0] / l, dY = dy / l, dz = d[2] / l, N = 12, M = 5, T = hit(o, dx, dY, dz, RA), BM = 4e-6 * mie, mu = dx * s[0] + dY * s[1] + dz * s[2];
  const pr = .0597 * (1 + mu * mu), g = .78, pm = .1194 * ((1 - g * g) * (1 + mu * mu)) / ((2 + g * g) * Math.pow(1 + g * g - 2 * g * mu, 1.5)); let or = 0, om = 0, r = 0, gg = 0, b = 0, prev = 0;
  for (let i = 0; i < N; i++) { const t1 = T * ((i + 1) / N) ** 2, dt = t1 - prev, t = prev + dt * .5; prev = t1; const x = dx * t, y = o + dY * t, z = dz * t, R = Math.hypot(x, y, z), h = Math.max(R - RP, 0), hr = Math.exp(-h / 8000) * dt, hm = Math.exp(-h / 1200) * dt; or += hr; om += hm;
    const bb = x * s[0] + y * s[1] + z * s[2], cp = R * R - bb * bb; if (bb < 0 && cp < RP * RP) continue; const L = -bb + Math.sqrt(Math.max(bb * bb - R * R + RA * RA, 0)), ds = L / M; let lr = 0, lm = 0;
    for (let j = 0; j < M; j++) { const q = ds * (j + .5), hh = Math.max(Math.hypot(x + s[0] * q, y + s[1] * q, z + s[2] * q) - RP, 0); lr += Math.exp(-hh / 8000) * ds; lm += Math.exp(-hh / 1200) * ds; }
    const e = k => Math.exp(-(BR[k] * (or + lr) + BM * 1.1 * (om + lm) + OZ[k] * (or + lr))); const a0 = e(0), a1 = e(1), a2 = e(2); r += a0 * (hr * BR[0] * pr + hm * BM * pm); gg += a1 * (hr * BR[1] * pr + hm * BM * pm); b += a2 * (hr * BR[2] * pr + hm * BM * pm); }
  out[0] = r * 20; out[1] = gg * 20; out[2] = b * 20; return out;
}
export function sunLight(s, mie = 1) { // colour of direct sunlight after passing through the air
  if (s[1] < -.03) return [0, 0, 0]; const o = RP + 200, y = Math.max(s[1], .005), h = Math.hypot(s[0], s[2]), k = Math.sqrt(1 - y * y) / (h || 1), d = [s[0] * k, y, s[2] * k], T = hit(o, d[0], d[1], d[2], RA), n = 24; let r = 0, m = 0;
  for (let i = 0; i < n; i++) { const t = T * (i + .5) / n, hh = Math.max(Math.hypot(d[0] * t, o + d[1] * t, d[2] * t) - RP, 0); r += Math.exp(-hh / 8000) * T / n; m += Math.exp(-hh / 1200) * T / n; }
  const f = sstep(-.03, .03, s[1]); return [0, 1, 2].map(i => f * Math.exp(-((BR[i] + OZ[i]) * r + 4.4e-6 * mie * m)));
}
// ---- weather
export const WEATHER = {
  sunny: { cover: .47, dark: 0, fog: .00035, air: .00003, rain: 0, wet: 0, mie: 1, wind: .8, sun: 1, bolt: 0 },
  cloudy: { cover: .7, dark: .35, fog: .0006, air: .00006, rain: 0, wet: .0, mie: 1.6, wind: 1.3, sun: .45, bolt: 0 },
  misty: { cover: .52, dark: .1, fog: .0062, air: .00012, rain: 0, wet: .35, mie: 3, wind: .4, sun: .6, bolt: 0 },
  rainy: { cover: .86, dark: .62, fog: .0014, air: .00013, rain: .65, wet: 1, mie: 2, wind: 1.7, sun: .12, bolt: 0 },
  stormy: { cover: .97, dark: .88, fog: .0019, air: .00016, rain: 1, wet: 1, mie: 2, wind: 3, sun: .03, bolt: 1 }
};
const LW = 40, LH = 48;
export class Sky {
  constructor(renderer, q) {
    this.r = renderer; this.w = { ...WEATHER.sunny }; this.target = 'sunny'; this.hour = 8.1; this.dirty = true; this.last = -9; this.flash = 0; this.nextBolt = 4; this.exposure = 1; this.onThunder = null; this.rand = rng(77);
    this.lutData = new Float32Array(LW * LH * 4); const lut = this.lut = new THREE.DataTexture(this.lutData, LW, LH, THREE.RGBAFormat, THREE.FloatType); lut.magFilter = lut.minFilter = THREE.LinearFilter;
    this.cw = q.clouds[0]; this.ch = q.clouds[1]; this.strips = q.strips; this.strip = 0;
    this.cloudRT = new THREE.WebGLRenderTarget(this.cw, this.ch, { type: THREE.HalfFloatType, depthBuffer: false, wrapS: THREE.RepeatWrapping });
    const U = this.U = { lut: { value: lut }, clouds: { value: this.cloudRT.texture }, n3: { value: noise3D() }, sun: G.uSunDir, realSun: { value: new V() }, moon: { value: new V() }, sunC: { value: new V() }, amb: { value: new V() }, night: { value: 0 }, dark: { value: 0 }, disc: { value: 1 }, flash: { value: 0 }, fdir: { value: new V(0, .3, 1) }, ct: { value: 0 }, steps: { value: q.steps }, jit: { value: 0 }, ...G };
    const dirFn = `vec3 dirOf(vec2 uv){ float a=(uv.x-.5)*6.2831853,e=uv.y*uv.y*1.5708; return vec3(sin(a)*cos(e),sin(e),cos(a)*cos(e)); }`;
    this.cloudMat = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, transparent: true, blending: THREE.CustomBlending, blendSrc: THREE.ConstantAlphaFactor, blendDst: THREE.OneMinusConstantAlphaFactor, blendAlpha: 1, uniforms: U, vertexShader: 'varying vec2 vU; void main(){ vU=uv; gl_Position=vec4(position.xy,0.,1.); }', fragmentShader: `precision highp sampler3D; varying vec2 vU; uniform sampler3D n3; uniform sampler2D uN; uniform vec3 sun,sunC,amb,fdir; uniform float uCover,dark,ct,flash,steps,jit; uniform vec2 uCloudOff; ${dirFn}
float den(vec3 p,float lod){ float h=(p.y-1300.)/1500.; if(h<0.||h>1.) return 0.; float c=texture(uN,p.xz*.00011+uCloudOff).r; float base=smoothstep(1.-uCover-.03,1.-uCover+.36,c+ (texture(uN,p.xz*.00031+uCloudOff*2.).g-.5)*.22);
 float top=.12+.88*base; float prof=smoothstep(0.,.07,h)*smoothstep(top,top*.25,h); float d=pow(base,.6)*prof; if(d<.02) return 0.; float n=texture(n3,p*vec3(.00042,.00052,.00042)+vec3(ct*.004,0.,ct*.002)).r; if(lod<.5) n=n*.68+texture(n3,p*.0017+ct*.006).r*.32; return clamp((d-(1.-n)*.66)*2.6,0.,1.); }
void main(){ vec3 d=dirOf(vU); float y=max(d.y,.025); float t0=1300./y,t1=min(2800./y,t0+9000.); float n=steps; float dt=(t1-t0)/n; float j=fract(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)+jit); float T=1.; vec3 L=vec3(0.); float mu=dot(d,sun); float hg=mix(.55+.45*mu*mu, .16/pow(1.5-1.2*mu*.83,1.5)*1.7, .6);
 for(float i=0.;i<n;i+=1.){ vec3 p=d*(t0+(i+j)*dt); float s=den(p,0.); if(s>.01){ float o=0.; for(float k=1.;k<4.;k+=1.) o+=den(p+sun*k*k*70.,1.)*k*90.; float tau=o*.0075; float lit=exp(-tau)*.75+exp(-tau*.22)*.25; float h=(p.y-1300.)/1500.; vec3 c=sunC*lit*hg*(1.-exp(-s*7.-.35))*1.75+amb*(.5+.7*h); c*=mix(1.,.34,dark*(1.-h*.5)); c+=flash*vec3(.75,.82,1.)*2.2*pow(max(dot(d,fdir),0.),5.); float a=1.-exp(-s*dt*.0068); L+=T*a*c; T*=1.-a; if(T<.02) break; } }
 float f=smoothstep(.0,.1,d.y); gl_FragColor=vec4(L*f,(1.-T)*f); }` });
    this.quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.cloudMat); this.qs = new THREE.Scene(); this.qs.add(this.quad); this.qc = new THREE.Camera(); this.quad.frustumCulled = false;
    const dome = env => new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, depthFunc: THREE.LessEqualDepth, uniforms: { ...U, disc: { value: env ? 0 : 1 } }, vertexShader: `varying vec3 vD; void main(){ vD=position; vec4 p=projectionMatrix*vec4(mat3(viewMatrix)*position,1.); gl_Position=p.xyww; }`,
      fragmentShader: `varying vec3 vD; uniform sampler2D lut,clouds; uniform vec3 realSun,moon,sunC,uHaze; uniform float night,disc,dark,flash,uCover; float h3(vec3 p){ p=fract(p*.3183+.1); p*=17.; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
void main(){ vec3 d=normalize(vD); float y=max(d.y,0.); float sa=acos(clamp(dot(normalize(d.xz+1e-5),normalize(realSun.xz+1e-5)),-1.,1.))/3.14159; vec3 c=texture2D(lut,vec2(sa*${((LW - 1) / LW).toFixed(5)}+${(.5 / LW).toFixed(5)},sqrt(y)*${((LH - 1) / LH).toFixed(5)}+${(.5 / LH).toFixed(5)})).rgb;
 if(disc>.5){ vec3 g=floor(d*210.),q=fract(d*210.)-.5; float s=h3(g); c+=night*step(.988,s)*smoothstep(.35,.0,length(q))*(s-.988)*70.*vec3(.8,.9,1.)*smoothstep(0.,.2,d.y);
  float m=dot(d,realSun); c+=sunC*(smoothstep(.99996,.99998,m)*70.+pow(max(m,0.),900.)*1.2)*step(0.,d.y); float mm=dot(d,moon); if(mm>.9997&&night>.01){ vec3 mr=normalize(cross(moon,vec3(0.,1.,0.))); vec2 mp=vec2(dot(d,mr),d.y-moon.y)/.0245; float r=length(mp); float cr=.72+.28*sin(mp.x*7.+sin(mp.y*9.))*sin(mp.y*6.+1.); c+=night*smoothstep(1.,.94,r)*vec3(.9,.93,1.)*1.1*cr; } c+=night*pow(max(mm,0.),350.)*.05*vec3(.6,.75,1.); }
 float az=atan(d.x,d.z)/6.2831853+.5; vec4 k=texture2D(clouds,vec2(az,sqrt(asin(clamp(y,0.,1.))/1.5708))); float over=smoothstep(.6,1.,uCover); c=mix(c,vec3(dot(c,vec3(.3,.5,.2)))*mix(1.,.42,dark),over*.85); c=c*(1.-k.a)+k.rgb; c+=flash*vec3(.5,.6,.8)*.12;
 c=mix(uHaze,c,smoothstep(-.015,.09,d.y)*mix(1.,.25,smoothstep(.002,.006,${env ? '0.' : 'uFogV'}))); ${env ? 'if(d.y<0.) c=mix(uHaze,uHaze*vec3(.22,.25,.16),smoothstep(0.,.25,-d.y));' : ''} gl_FragColor=vec4(c,1.); }`.replace('uniform float night', 'uniform float uFogD; uniform float night').replace('uFogV', 'uFogD') });
    this.dome = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 32), dome(false)); this.dome.frustumCulled = false; this.dome.renderOrder = 5;
    this.envScene = new THREE.Scene(); const ed = new THREE.Mesh(new THREE.SphereGeometry(5, 48, 32), dome(true)); ed.frustumCulled = false; this.envScene.add(ed);
    this.pm = new THREE.PMREMGenerator(renderer); this.env = null;
    this.sun = new THREE.DirectionalLight(0xffffff, 1); this.sun.castShadow = true; this.sun.shadow.mapSize.set(q.shadow, q.shadow); this.sun.shadow.bias = -.0004; this.sun.shadow.normalBias = .05; const c = this.sun.shadow.camera, R = this.R = q.shadowR; SOFT.on = q.soft; [SOFT.a, SOFT.b] = q.taps || [5, 9]; SOFT.span.value = R * 2; c.left = c.bottom = -R; c.right = c.top = R; c.near = 1; c.far = 700; this.sun.shadow.radius = 2.5;
    this.fill = new THREE.HemisphereLight(0xffffff, 0x445533, .1);
    // rain: long thin streaks in a box that follows the camera
    const n = q.rain, off = new Float32Array(n * 4), rr = this.rand; for (let i = 0; i < n * 4; i++) off[i] = rr(); const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, 0, 0, 1, 0, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); g.setAttribute('o', new THREE.InstancedBufferAttribute(off, 4)); g.instanceCount = n;
    this.rainU = { cam: { value: new V() }, vel: { value: new V() }, col: { value: new V(1, 1, 1) }, ...G };
    this.rain = new THREE.Mesh(g, new THREE.ShaderMaterial({ side: THREE.DoubleSide, transparent: true, depthWrite: false, uniforms: this.rainU, vertexShader: `attribute vec4 o; uniform vec3 cam,vel; uniform float uTime,uRain,uWind; varying float vA; void main(){ vec3 B=vec3(34.,20.,34.); vec3 fall=vec3(uWind*1.6,-19.-o.w*5.,uWind*.7); vec3 p=o.xyz*B+fall*uTime; p=mod(p-cam,B)-B*.5+cam; vec3 v=normalize(fall-vel*.55); vec3 s=normalize(cross(v,p-cameraPosition)); float l=length(fall-vel*.55)*.022; vec3 w=p+v*l*position.y+s*position.x*.0085; float d=distance(p,cameraPosition); vA=step(o.w,uRain)*smoothstep(1.,3.,d)*smoothstep(18.,8.,d)*(.4+.6*position.y); gl_Position=projectionMatrix*viewMatrix*vec4(w,1.); }`, fragmentShader: 'varying float vA; uniform vec3 col; void main(){ gl_FragColor=vec4(col,vA*.7); }' })); this.rain.frustumCulled = false; this.rain.renderOrder = 20;
    // lightning bolt
    this.bolt = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshBasicMaterial({ color: new THREE.Color(14, 17, 24), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false })); this.bolt.visible = false; this.bolt.frustumCulled = false;
    this.setTime(this.hour, true);
  }
  add(scene) { this.scene = scene; scene.add(this.dome, this.sun, this.sun.target, this.fill, this.rain, this.bolt); }
  setWeather(n, now) { this.target = n; if (now) { this.w = { ...WEATHER[n] }; this.dirty = true; this.recalc(); this.full(); } }
  setTime(h, now) { this.hour = (h + 24) % 24; this.dirty = true; if (now) { this.recalc(); this.full(); } }
  recalc() {
    const a = (this.hour - 6) / 12 * Math.PI, tilt = .62, s = new V(Math.cos(a), Math.sin(a) * Math.cos(tilt), Math.sin(a) * Math.sin(tilt) * -1).normalize(), m = s.clone().multiplyScalar(-1); m.x += .25; m.y += .12; m.normalize();
    const w = this.w, S = [s.x, s.y, s.z], hx = Math.hypot(s.x, s.z) || 1, ux = s.x / hx, uz = s.z / hx, night = this.night = sstep(.02, -.16, s.y), o = [0, 0, 0], nb = [.0035 * night, .006 * night, .0135 * night];
    for (let y = 0, i = 0; y < LH; y++) { const e = (y / (LH - 1)) ** 2, c = Math.sqrt(1 - e * e); for (let x = 0; x < LW; x++, i += 4) { const p = x / (LW - 1) * Math.PI, cs = Math.cos(p), sn = Math.sin(p); scatter([(ux * cs - uz * sn) * c, e, (uz * cs + ux * sn) * c], S, w.mie, o); this.lutData[i] = o[0] + nb[0] * (1.6 - e); this.lutData[i + 1] = o[1] + nb[1] * (1.6 - e); this.lutData[i + 2] = o[2] + nb[2] * (1.6 - e); this.lutData[i + 3] = 1; } }
    this.lut.needsUpdate = true;
    const avg = [0, 0, 0]; for (let k = 0; k < 8; k++) { const p = k / 8 * 6.283; scatter([Math.cos(p) * .995, .1, Math.sin(p) * .995], S, w.mie, o); for (let j = 0; j < 3; j++) avg[j] += (o[j] + nb[j] * 1.5) / 8; }
    const zen = scatter([0, 1, .01], S, w.mie, [0, 0, 0]).map((v, i) => v + nb[i]), toS = scatter([ux * .99, .1, uz * .99], S, w.mie, [0, 0, 0]), T = sunLight(S, w.mie), dl = 1 - w.dark * .62, grey = v => { const g = v[0] * .3 + v[1] * .5 + v[2] * .2, k = sstep(.55, .9, w.cover) * .85; return v.map(x => lerp(x, g, k) * dl); };
    const day = s.y > -.02, dir = this.dir = day ? s : m, tl = T[0] * .3 + T[1] * .5 + T[2] * .2, sc = T.map(v => lerp(v, tl, .22) * 5.2), mc = [.045, .06, .095].map(v => v * night);
    G.uSunDir.value.copy(dir); this.U.realSun.value.copy(s); this.U.moon.value.copy(m); this.U.night.value = night; this.U.dark.value = w.dark; this.U.sunC.value.set(...(day ? sc : mc)); this.U.amb.value.set(...zen.map((v, i) => (v + avg[i]) * .8));
    const hz = grey(avg); G.uHaze.value.set(...hz.map(v => v * .95)); G.uHazeSun.value.set(...grey(toS).map((v, i) => lerp(hz[i], Math.min(v, hz[i] * 5) * .9, .55 * w.sun)));
    const L = day ? sc : mc.map(v => v * 1.4); this.sun.color.setRGB(...L.map(v => v * w.sun)); this.sun.intensity = 1; G.uSunCol.value.set(...L.map(v => v * w.sun)); this.fill.color.setRGB(...grey(zen)); this.fill.groundColor.setRGB(.05 * hz[0], .06 * hz[1], .035 * hz[2]); this.fill.intensity = .35;
    const lum = (zen[1] + hz[1]) * .5 + L[1] * w.sun * .16; this.exposure = clamp(.86 / (lum + .035), .5, 11) ** .85 * lerp(1, .36, night) * (1 - .5 * w.dark) * (1 - .18 * sstep(.002, .006, w.fog)); this.lum = lum; this.rainU.col.value.set(...hz.map(v => v * 1.35 + .01));
    G.uFogD.value = w.fog; G.uAir.value = w.air; G.uRain.value = w.rain; G.uWet.value = w.wet; G.uWind.value = w.wind; G.uCover.value = w.cover; G.uShade.value = .82 * sstep(.95, .3, w.cover) * (1 - night);
  }
  drawStrip(i, n) { const r = this.r, old = r.getRenderTarget(), h = this.cw / n; this.cloudRT.scissorTest = true; this.cloudRT.scissor.set(Math.floor(i * h), 0, Math.ceil(h), this.ch); r.setRenderTarget(this.cloudRT); const ac = r.autoClear; r.autoClear = false; r.render(this.qs, this.qc); r.autoClear = ac; r.setRenderTarget(old); }
  full() { this.U.ct.value = G.uTime.value * .12; for (let i = 1; i < 13; i++) { this.cloudMat.blendAlpha = 1 / i; this.U.jit.value = i * .618 % 1; this.drawStrip(0, 1); } this.makeEnv(); }
  makeEnv() { const e = this.pm.fromScene(this.envScene, 0, .1, 20); if (this.env) this.env.dispose(); this.env = e; if (this.scene) this.scene.environment = e.texture; }
  makeBolt(cam) {
    const a = Math.atan2(cam.dir.x, cam.dir.z) + (this.rand() - .5) * 1.1, D = 1500 + this.rand() * 1600, x0 = cam.pos.x + Math.sin(a) * D, z0 = cam.pos.z + Math.cos(a) * D, sx = Math.cos(a), sz = -Math.sin(a), P = []; this.U.fdir.value.set(Math.sin(a), .35, Math.cos(a)).normalize();
    const go = (x, y, n, w, dx) => { for (let i = 0; i < n; i++) { const nx = x + (this.rand() - .5) * 90 + dx, ny = y - 40 - this.rand() * 30; const q = (px, py, o) => [x0 + sx * (px + o), py, z0 + sz * (px + o)]; const A = q(x, y, -w), B = q(x, y, w), C = q(nx, ny, w), E = q(nx, ny, -w); P.push(...A, ...B, ...C, ...A, ...C, ...E); if (w > 2 && this.rand() < .3) go(nx, ny, 5 + this.rand() * 6 | 0, w * .45, (this.rand() - .5) * 80); x = nx; y = ny; w *= .97; if (y < 0) break; } };
    go(0, 1300, 26, 4.2, 0); this.bolt.geometry.dispose(); this.bolt.geometry = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); return D;
  }
  update(dt, t, focus, cam) {
    G.uTime.value = t; const w = this.w, g = WEATHER[this.target]; let ch = 0; for (const k in g) { const d = g[k] - w[k]; if (Math.abs(d) > 1e-5) { const sp = k === 'wet' ? (d > 0 ? .16 : .05) : .28; w[k] += d * (1 - Math.exp(-dt * sp)); ch = Math.max(ch, Math.abs(d) / (Math.abs(g[k]) + Math.abs(w[k]) + 1e-6)); } }
    G.uCloudOff.value.set(t * .00006 * (1 + w.wind), t * .00003 * w.wind);
    if ((ch > .01 || this.dirty) && t - this.last > .12) { this.recalc(); this.last = t; this.dirty = false; this.envDue = true; }
    if (this.strip === 0) { this.U.ct.value = t * .12; this.U.jit.value = (this.U.jit.value + .618) % 1; } this.cloudMat.blendAlpha = this.flash > .02 ? .6 : .16; this.drawStrip(this.strip, this.strips); this.strip = (this.strip + 1) % this.strips;
    if (this.strip === 0 && (this.envDue || t - (this.envT || 0) > 12)) { this.makeEnv(); this.envDue = false; this.envT = t; }
    // storm
    if (w.bolt > .5) { this.nextBolt -= dt; if (this.nextBolt < 0) { this.nextBolt = 3 + this.rand() * 8; const D = this.makeBolt(cam); this.flash = 1; this.onThunder?.(D); } }
    this.flash = Math.max(0, this.flash - dt * 3.2); const f = this.flash > .02 ? this.flash * (.6 + .4 * Math.sin(t * 70)) : 0; this.U.flash.value = f; this.bolt.visible = this.flash > .45; this.fill.intensity = .35 + f * 6; if (f > 0) this.fill.color.setRGB(.7, .8, 1);
    else if (this.wasF) this.recalc(); this.wasF = f > 0;
    this.rain.visible = w.rain > .02; this.rainU.cam.value.copy(cam.pos); this.rainU.vel.value.copy(cam.vel);
    // sun shadows follow the car, snapped to whole shadow pixels so edges don't shimmer
    const tx = this.R * 2 / this.sun.shadow.mapSize.x * 4; this.sun.target.position.set(Math.round(focus.x / tx) * tx, Math.round(focus.y / tx) * tx, Math.round(focus.z / tx) * tx); const sd = this.dir.clone(); sd.y = Math.max(sd.y, .09); this.sun.position.copy(this.sun.target.position).addScaledVector(sd.normalize(), 340); this.sun.target.updateMatrixWorld();
  }
  dispose() { this.cloudRT.dispose(); this.env?.dispose(); this.pm.dispose(); this.lut.dispose(); this.U.n3.value.dispose(); }
}
