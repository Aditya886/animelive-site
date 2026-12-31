// Rendering pipeline: HDR scene, ambient occlusion, volumetric light, planar and screen-space reflections, motion blur, colour grading, particles.
import * as THREE from 'three';
import { Pass, FullScreenQuad } from 'three/examples/jsm/postprocessing/Pass.js';
import { rng } from '../util';
import { G } from './sky';
const V = THREE.Vector3;

export const GRADES = { // lift, gain, saturation, contrast
  natural: ['Natural', [0, 0, 0], [1.02, 1, .985], 1.22, 1.2], film: ['Film', [-.004, .002, .008], [1.07, 1, .92], 1.08, 1.2], vivid: ['Vivid', [0, 0, 0], [1.02, 1.01, 1], 1.36, 1.14], warm: ['Golden', [.004, 0, -.004], [1.15, 1.01, .82], 1.14, 1.1], cool: ['Cool', [-.003, .001, .009], [.9, 1, 1.15], 1.02, 1.12], mono: ['Black and white', [0, 0, 0], [1, 1, 1], 0, 1.25]
};
// ---- planar reflection: draws the scene again from below the mirror plane
export class Mirror {
  constructor(size) { this.rt = new THREE.WebGLRenderTarget(size, size, { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter }); this.cam = new THREE.PerspectiveCamera(); this.U = { tMir: { value: this.rt.texture }, mMir: { value: new THREE.Matrix4() }, uMir: { value: 0 } }; }
  render(r, scene, c, y, hide) {
    const v = this.cam, p = new V().setFromMatrixPosition(c.matrixWorld); if (p.y < y + .02) return; const f = new V(0, 0, -1).transformDirection(c.matrixWorld), u = new V(0, 1, 0).transformDirection(c.matrixWorld); v.position.set(p.x, 2 * y - p.y, p.z); v.up.set(-u.x, u.y, -u.z).negate().multiplyScalar(-1); v.up.set(u.x, -u.y, u.z); v.lookAt(p.x + f.x, 2 * y - (p.y + f.y), p.z + f.z); v.near = c.near; v.far = c.far; v.projectionMatrix.copy(c.projectionMatrix); v.updateMatrixWorld();
    const pl = new THREE.Plane().setFromNormalAndCoplanarPoint(new V(0, 1, 0), new V(0, y + .01, 0)).applyMatrix4(v.matrixWorldInverse), k = new THREE.Vector4(pl.normal.x, pl.normal.y, pl.normal.z, pl.constant), P = v.projectionMatrix, e = P.elements, q = new THREE.Vector4((Math.sign(k.x) + e[8]) / e[0], (Math.sign(k.y) + e[9]) / e[5], -1, (1 + e[10]) / e[14]); // clip everything under the mirror
    this.U.mMir.value.set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1).multiply(c.projectionMatrix).multiply(v.matrixWorldInverse); k.multiplyScalar(2 / k.dot(q)); e[2] = k.x; e[6] = k.y; e[10] = k.z + 1; e[14] = k.w; v.projectionMatrixInverse.copy(P).invert();
    const old = r.getRenderTarget(), au = r.shadowMap.autoUpdate, vis = hide.map(o => o.visible); hide.forEach(o => { o.visible = false; }); r.shadowMap.autoUpdate = false; r.setRenderTarget(this.rt); r.clear(); r.render(scene, v); r.setRenderTarget(old); r.shadowMap.autoUpdate = au; hide.forEach((o, i) => { o.visible = vis[i]; }); this.U.uMir.value = 1;
  }
  dispose() { this.rt.dispose(); }
}
export const MIRROR_GLSL = 'uniform sampler2D tMir; uniform mat4 mMir; uniform float uMir; vec3 mirror(vec3 w,vec2 off,float blur){ vec4 m=mMir*vec4(w,1.); vec2 u=m.xy/m.w+off; vec3 c=texture2D(tMir,u,blur).rgb*.4; vec2 s=vec2(.004,.006)*(.3+blur); c+=(texture2D(tMir,u+s,blur).rgb+texture2D(tMir,u-s,blur).rgb+texture2D(tMir,u+vec2(s.x,-s.y),blur).rgb+texture2D(tMir,u+vec2(-s.x,s.y),blur).rgb)*.15; return c; }';

const VS = 'varying vec2 u; void main(){ u=uv; gl_Position=vec4(position.xy,0.,1.); }';
const POS = `vec3 pos(vec2 q){ vec4 p=iP*vec4(q*2.-1.,texture2D(tD,q).r*2.-1.,1.); return p.xyz/p.w; } float hash(vec2 p){ return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715)))); }`;
export class ScenePass extends Pass {
  constructor(scene, camera, q) {
    super(); this.scene = scene; this.camera = camera; this.q = q; this.rt = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: q.samples }); this.rt.depthTexture = new THREE.DepthTexture(4, 4, THREE.UnsignedIntType); this.vt = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, depthBuffer: false }); this.pv = new THREE.Matrix4(); this.first = true;
    const U = this.U = { tC: { value: this.rt.texture }, tD: { value: this.rt.depthTexture }, tV: { value: this.vt.texture }, iP: { value: new THREE.Matrix4() }, P: { value: new THREE.Matrix4() }, cW: { value: new THREE.Matrix4() }, PV: { value: new THREE.Matrix4() }, vUp: { value: new V() }, sun: { value: new V() }, sunC: { value: new V() }, uTime: G.uTime, uN: G.uN, uSunDir: G.uSunDir, uFogD: G.uFogD, uFogH: G.uFogH, tS: { value: null }, mS: { value: new THREE.Matrix4() }, shOn: { value: 0 }, vol: { value: 1 }, lp: { value: new V() }, ld: { value: new V(0, 0, 1) }, lamp: { value: 0 }, car: { value: new V(0, -999, 0) }, mb: { value: 0 }, aoK: { value: 1 }, px: { value: new THREE.Vector2(1, 1) }, asp: { value: 1 }, lift: { value: new V() }, gain: { value: new V(1, 1, 1) }, gS: { value: 1.12 }, gC: { value: 1.1 }, gMul: { value: 1 }, blur: { value: 0 }, carZ: { value: 0 }, rp: { value: [...Array(5)].map(() => new V(0, -999, 0)) }, rd: { value: [...Array(5)].map(() => new V()) } };
    // half resolution: rgb = light scattered in the air towards the camera, a = ambient occlusion
    this.half = new FullScreenQuad(new THREE.ShaderMaterial({ uniforms: U, defines: { AO: q.ao, VOL: q.vol }, vertexShader: VS, fragmentShader: `varying vec2 u; uniform sampler2D tD,tS,uN; uniform mat4 iP,P,cW,mS; uniform vec3 uSunDir,sunC,lp,ld; uniform float uTime,uFogD,uFogH,shOn,vol,lamp; ${POS}
#include <packing>
void main(){ vec2 e=1./vec2(textureSize(tD,0)),u=(floor(gl_FragCoord.xy)*2.+.5)*e; vec3 p=pos(u); float d=texture2D(tD,u).r,L=length(p),j=hash(gl_FragCoord.xy),ao=1.; vec3 sum=vec3(0.);
 #if AO > 0
 if(d<1.&&L<90.){ vec3 r=pos(u+vec2(e.x*2.,0.))-p,l=p-pos(u-vec2(e.x*2.,0.)),t=pos(u+vec2(0.,e.y*2.))-p,b=p-pos(u-vec2(0.,e.y*2.)); vec3 dx=abs(r.z)<abs(l.z)?r:l,dy=abs(t.z)<abs(b.z)?t:b; vec3 n=normalize(cross(dx,dy)); float R=.75,ru=min(R*P[1][1]/(2.*max(-p.z,.1)),.16),s=0.; for(int i=0;i<AO;i++){ float a=(float(i)+j)*2.39996,k=sqrt((float(i)+.5)/float(AO)); vec2 su=(floor((u+vec2(cos(a)*P[0][0]/P[1][1],sin(a))*k*ru)/e)+.5)*e; vec3 q=pos(su)-p; float dd=dot(q,q); s+=max(dot(q,n)-.015-.0022*L,0.)/(dd+.03)*step(dd,R*R*2.6); } ao=clamp(1.-s*1.05/float(AO),0.,1.); ao=mix(ao*ao*.35+ao*.65,1.,smoothstep(45.,90.,L)); }
 #endif
 #if VOL > 0
 if(vol>.01){ vec3 o=cW[3].xyz,w=normalize(mat3(cW)*p); float M=min(d<1.?L:1e4,130.); float mu=dot(w,uSunDir),ph=.06+.32/pow(1.62-1.25*mu,1.5)*.42; float t0=0.; for(int i=0;i<VOL;i++){ float f=(float(i)+j)/float(VOL),t=M*f*f,dt=t-t0; t0=t; vec3 q=o+w*t; float h=exp(-uFogH*max(q.y+8.,0.)); float rho=(uFogD*.9*h+.00022)*(.55+.9*texture2D(uN,q.xz*.011+q.y*.02+uTime*.004).g); float vs=1.; if(shOn>.5){ vec4 c=mS*vec4(q,1.); if(all(greaterThan(c.xyz,vec3(0.)))&&all(lessThan(c.xyz,vec3(1.)))) vs=step(c.z-.0006,unpackRGBAToDepth(texture2D(tS,c.xy))); } sum+=sunC*vs*rho*ph*dt*vol;
  if(lamp>.01){ vec3 e=q-lp; float D=length(e),a=dot(e/D,ld); sum+=vec3(1.,.93,.82)*lamp*smoothstep(.8,.99,a)/(1.+D*D*.035)*(rho*9.+.0016)*dt; } } }
 #endif
 gl_FragColor=vec4(sum,ao); }` }));
    this.fs = new FullScreenQuad(new THREE.ShaderMaterial({ uniforms: U, defines: { SSR: q.ssr, MB: q.mb, SOFT: q.ao + q.vol }, vertexShader: VS, fragmentShader: `varying vec2 u; uniform sampler2D tC,tD,tV; uniform mat4 iP,P,cW,PV; uniform vec3 vUp,sun,sunC,car,lift,gain; uniform vec2 px; uniform float asp,uTime,mb,aoK,gS,gC,gMul,blur; uniform vec3 rp[5],rd[5]; uniform float carZ; ${POS} float lz(vec2 q){ return -P[3][2]/(texture2D(tD,q).r*2.-1.+P[2][2]); }
void main(){ vec4 c=texture2D(tC,u); vec3 o=c.rgb; float d0=texture2D(tD,u).r; vec3 p=pos(u); float L=length(p);
 #if SOFT > 0
 vec4 vv=vec4(0.); float ww=0.; for(int i=0;i<5;i++){ vec2 q=u+(i==0?vec2(0.):i==1?vec2(1.,.4):i==2?vec2(-.4,1.):i==3?vec2(-1.,-.4):vec2(.4,-1.))*px*2.4; float z=lz(q); float w=1./(.02+abs(z-p.z)/max(-p.z*.03,.05)); vv+=texture2D(tV,q)*w; ww+=w; } vv/=ww; o*=mix(1.,vv.a,aoK*step(d0,.99999));
 #endif
 #if SSR > 0
 float R=(1.-c.a)/.85; if(R>.02&&d0<1.){ vec3 n=normalize(cross(dFdx(p),dFdy(p))); if(dot(n,vUp)<0.) n=-n; n=normalize(mix(vUp,n,step(.9,dot(n,vUp))*.8)); vec3 v=p/L; n=normalize(n+(vec3(hash(floor(p.xz*40.)),0.,hash(floor(p.zx*37.)))-vec3(.5,0.,.5))*.02*(1.-step(.99,R))); vec3 r=reflect(v,n); float F=.04+.96*pow(1.-max(dot(-v,n),0.),5.); float st=.18+L*.018,t=st*hash(gl_FragCoord.xy); vec3 q;
  for(int i=0;i<SSR;i++){ t+=st; st*=1.13; q=p+r*t; if(q.z>-.05) break; vec4 s=P*vec4(q,1.); vec2 w=s.xy/s.w*.5+.5; if(w.x<0.||w.x>1.||w.y>1.||w.y<0.) break; float z=pos(w).z; float dz=z-q.z; if(dz>0.&&dz<st*2.2+.25&&texture2D(tD,w).r<1.){ float lo=t-st/1.13,hi=t; for(int k=0;k<5;k++){ float m=(lo+hi)*.5; q=p+r*m; s=P*vec4(q,1.); w=s.xy/s.w*.5+.5; if(pos(w).z>q.z) hi=m; else lo=m; } vec2 e=smoothstep(0.,.08,w)*smoothstep(1.,.92,w); o=mix(o,texture2D(tC,w).rgb*mix(1.,.94,R),e.x*e.y*F*R*exp(-L*.004)); break; } } }
 #endif
 #if MB > 0
 if(mb>.01){ vec4 w=cW*vec4(p,1.); vec3 mv=vec3(0.); for(int i=0;i<5;i++) mv+=rd[i]*step(length((w.xyz-rp[i])*vec3(1.,1.4,1.)),2.7); vec4 k=PV*vec4(d0<1.?w.xyz-mv:cW[3].xyz+(w.xyz-cW[3].xyz)*50.,1.); vec2 vel=(u-(k.xy/k.w*.5+.5))*mb; float still=smoothstep(2.4,3.6,length((w.xyz-car)*vec3(1.,.8,1.))); vel*=still*step(0.,k.w); float vl=length(vel); vel*=min(1.,.028/max(vl,1e-5)); if(vl>.0008){ vec3 s=o; float n=1.,j=hash(gl_FragCoord.xy)-.5; for(int i=0;i<MB;i++){ vec2 q=u+vel*((float(i)+.5+j)/float(MB)-.5); float g=step(lz(q),-carZ); s+=texture2D(tC,q).rgb*g; n+=g; } o=s/n; } }
 #else
 if(blur>.001){ vec2 dv=(u-vec2(.5,.52)); float k=smoothstep(.12,.75,length(dv))*blur; vec3 s=o; for(int i=1;i<6;i++) s+=texture2D(tC,u-dv*k*float(i)*.012).rgb; o=mix(o,s/6.,smoothstep(0.,.02,k)); }
 #endif
 #if SOFT > 0
 o+=vv.rgb;
 #endif
 #if SSR > 0
 if(sun.z>0.){ vec2 q=u,dv=(sun.xy-u)/16.; float s=0.,w=1.; q+=dv*hash(gl_FragCoord.xy+uTime); for(int i=0;i<16;i++){ if(q.x>0.&&q.x<1.&&q.y>0.&&q.y<1.) s+=step(1.,texture2D(tD,q).r)*w*min(dot(texture2D(tC,q).rgb,vec3(.33)),1.5); w*=.94; q+=dv; } float dd=length((u-sun.xy)*vec2(asp,1.)); o+=sunC*s*.0045*exp(-dd*2.6)*sun.z; }
 #endif
 o=max(o*gain+lift*gMul,vec3(0.)); float lu=dot(o,vec3(.25,.6,.15)); o=max(mix(vec3(lu),o,gS),vec3(0.)); o=.2*pow(o/.2+1e-5,vec3(gC)); vec2 vg=(u-.5)*vec2(1.05,1.); o*=1.-.42*smoothstep(.32,.95,dot(vg,vg)*1.9); gl_FragColor=vec4(min(o,vec3(60.)),1.); }` }));
  }
  grade(k) { const g = GRADES[k] || GRADES.natural; this.U.lift.value.set(...g[1]); this.U.gain.value.set(...g[2]); this.U.gS.value = g[3]; this.U.gC.value = g[4]; }
  setSize(w, h) { this.rt.setSize(w, h); this.vt.setSize(Math.max(w >> 1, 1), Math.max(h >> 1, 1)); this.U.px.value.set(1 / w, 1 / h); this.U.asp.value = w / h; }
  render(r, write, read, dt) {
    const c = this.camera, U = this.U; r.setRenderTarget(this.rt); r.clear(); r.render(this.scene, c); U.P.value.copy(c.projectionMatrix); U.iP.value.copy(c.projectionMatrixInverse); U.cW.value.copy(c.matrixWorld); U.vUp.value.set(0, 1, 0).transformDirection(c.matrixWorldInverse); const sh = this.sun?.shadow; if (sh?.map) { U.tS.value = sh.map.texture; U.mS.value.copy(sh.matrix); U.shOn.value = this.shadow === false ? 0 : 1; }
    if (this.cut || this.first) { U.PV.value.multiplyMatrices(c.projectionMatrix, c.matrixWorldInverse); this.cut = this.first = false; } if (this.q.ao + this.q.vol > 0) { r.setRenderTarget(this.vt); this.half.render(r); } r.setRenderTarget(this.renderToScreen ? null : write); this.fs.render(r); U.PV.value.multiplyMatrices(c.projectionMatrix, c.matrixWorldInverse);
  }
  dispose() { this.rt.dispose(); this.vt.dispose(); for (const q of [this.fs, this.half]) { q.material.dispose(); q.dispose(); } }
}
// Glow around bright things: a small chain of ever smaller blurred copies, added back in the final step.
export class Glow extends Pass {
  constructor() { super(); this.needsSwap = false; this.strength = .2; this.T = [0, 1, 2, 3, 4].map(() => new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, depthBuffer: false })); this.U = { t: { value: null }, px: { value: new THREE.Vector2() }, first: { value: 1 } }; const m = (f, o = {}) => new FullScreenQuad(new THREE.ShaderMaterial({ uniforms: this.U, vertexShader: VS, fragmentShader: 'varying vec2 u; uniform sampler2D t; uniform vec2 px; uniform float first; ' + f, depthTest: false, depthWrite: false, ...o }));
    this.down = m('vec4 k(vec2 o){ vec3 c=min(texture2D(t,u+o*px).rgb,vec3(30.)); if(first>.5){ float l=max(c.r,max(c.g,c.b)); c*=max(l-1.,0.)/max(l,1e-3); return vec4(c,1.)/(1.+l*.5); } return vec4(c,1.); } void main(){ vec4 s=k(vec2(-1.,-1.))+k(vec2(1.,-1.))+k(vec2(-1.,1.))+k(vec2(1.,1.))+k(vec2(0.))*2.+(k(vec2(-2.,0.))+k(vec2(2.,0.))+k(vec2(0.,-2.))+k(vec2(0.,2.)))*.5; gl_FragColor=vec4(s.rgb/s.a,1.); }');
    this.up = m('void main(){ vec3 c=texture2D(t,u).rgb*4.; for(int i=0;i<4;i++){ float a=float(i)*1.5708; c+=texture2D(t,u+vec2(cos(a),sin(a))*px).rgb*2.+texture2D(t,u+vec2(cos(a+.785),sin(a+.785))*px*1.41).rgb; } gl_FragColor=vec4(c/16.*.85,1.); }', { blending: THREE.AdditiveBlending, transparent: true }); }
  setSize(w, h) { this.w = w; this.h = h; this.T.forEach((t, i) => t.setSize(Math.max(w >> (i + 2), 2), Math.max(h >> (i + 2), 2))); }
  render(r, write, read) { const T = this.T, U = this.U, ac = r.autoClear; r.autoClear = false; U.t.value = read.texture; U.px.value.set(1.5 / this.w, 1.5 / this.h); U.first.value = 1; for (let i = 0; i < 5; i++) { r.setRenderTarget(T[i]); this.down.render(r); U.t.value = T[i].texture; U.px.value.set(1 / T[i].width, 1 / T[i].height); U.first.value = 0; } for (let i = 4; i > 0; i--) { U.t.value = T[i].texture; U.px.value.set(1 / T[i].width, 1 / T[i].height); r.setRenderTarget(T[i - 1]); this.up.render(r); } r.autoClear = ac; }
  dispose() { this.T.forEach(t => t.dispose()); for (const q of [this.down, this.up]) { q.material.dispose(); q.dispose(); } }
}
// Last step: film tone curve, then enlarges the picture to the full screen with edge-aware sharpening so it stays crisp.
export class FinalPass extends Pass {
  constructor(r) { super(); this.r = r; this.U = { t: { value: null }, px: { value: new THREE.Vector2() }, ex: { value: 1 }, sharp: { value: .5 }, tg: { value: null }, glow: { value: .2 }, uTime: G.uTime }; this.fs = new FullScreenQuad(new THREE.ShaderMaterial({ uniforms: this.U, toneMapped: false, depthTest: false, depthWrite: false, vertexShader: VS, fragmentShader: `varying vec2 u; uniform sampler2D t; uniform vec2 px; uniform float ex,sharp,uTime,glow; uniform sampler2D tg;
const mat3 A=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777),B=mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602);
vec3 tm(vec3 c){ c=A*(c*ex/.6); vec3 a=c*(c+.0245786)-.000090537,b=c*(.983729*c+.432951)+.238081; c=clamp(B*(a/b),0.,1.); return mix(c*12.92,1.055*pow(max(c,1e-5),vec3(1./2.4))-.055,step(.0031308,c)); }
void main(){ vec3 bl=texture2D(tg,u).rgb*glow; vec3 e=tm(texture2D(t,u).rgb+bl),a=tm(texture2D(t,u+vec2(0.,px.y)).rgb+bl),b=tm(texture2D(t,u-vec2(0.,px.y)).rgb+bl),c=tm(texture2D(t,u+vec2(px.x,0.)).rgb+bl),d=tm(texture2D(t,u-vec2(px.x,0.)).rgb+bl); vec3 mn=min(e,min(min(a,b),min(c,d))),mx=max(e,max(max(a,b),max(c,d))); vec3 w=sqrt(clamp(min(mn,1.-mx)/max(mx,1e-3),0.,1.))*(-1./mix(8.,5.,sharp)); vec3 o=clamp((e+(a+b+c+d)*w)/(1.+4.*w),0.,1.); o+=(fract(52.9829189*fract(dot(gl_FragCoord.xy+uTime*7.,vec2(.06711056,.00583715))))-.5)/255.; gl_FragColor=vec4(o,1.); }` })); }
  setSize(w, h) { this.U.px.value.set(1 / w, 1 / h); }
  render(r, write, read) { this.U.t.value = read.texture; this.U.ex.value = r.toneMappingExposure; r.setRenderTarget(this.renderToScreen ? null : write); this.fs.render(r); }
  dispose() { this.fs.material.dispose(); this.fs.dispose(); }
}
// Quick speed test of the graphics chip: milliseconds for a fixed amount of maths. Lower is faster.
export function gpuTest(r) {
  try { const gl = r.getContext(), e = gl.getExtension('WEBGL_debug_renderer_info'), name = e ? String(gl.getParameter(e.UNMASKED_RENDERER_WEBGL)) : '', rt = new THREE.WebGLRenderTarget(1280, 720, { depthBuffer: false }), q = new FullScreenQuad(new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: 'void main(){ vec3 p=gl_FragCoord.xyz*.01; for(int i=0;i<100;i++) p=sin(p.yzx*1.3+p*.7); gl_FragColor=vec4(p,1.); }' })), px = new Uint8Array(4), go = n => { const t = performance.now(); r.setRenderTarget(rt); for (let i = 0; i < n; i++) q.render(r); r.readRenderTargetPixels(rt, 0, 0, 1, 1, px); return (performance.now() - t) / n; }; go(1); let ms = go(3); if (ms < 12) ms = Math.min(go(10), go(10)); r.setRenderTarget(null); rt.dispose(); q.material.dispose(); q.dispose(); const n = name.replace(/^ANGLE \(([^,]*), (.*)\)$/, '$2').replace(/ANGLE Metal Renderer: |, Unspecified Version|\(R\)|\(TM\)| Direct3D.*$| \(0x.*$|, D3D.*$/g, '').trim(); return { ms, name: n }; } catch { return { ms: 9, name: '' }; }
}
// ---- tyre smoke, dust and spray, plus the skid marks they leave behind
export class Puffs {
  constructor(n) {
    this.n = n; this.i = 0; const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); g.instanceCount = n; this.a = new Float32Array(n * 4).fill(-99); this.b = new Float32Array(n * 4); this.c = new Float32Array(n * 4); for (const [k, v] of [['A', this.a], ['B', this.b], ['C', this.c]]) g.setAttribute(k, new THREE.InstancedBufferAttribute(v, 4).setUsage(THREE.DynamicDrawUsage)); this.g = g; this.r = rng(9);
    this.mesh = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { ...G }, vertexShader: `attribute vec4 A,B,C; uniform float uTime,uWind; varying vec2 u; varying float vA,vT,vR; void main(){ float g=uTime-A.w,l=g/B.w; float on=step(0.,g)*step(l,1.); vec3 p=A.xyz+B.xyz*(1.-exp(-g*2.2))/2.2+vec3(uWind*.35,.35-C.y*.5*step(1.5,C.y),uWind*.2)*g*(C.y>1.5?.3:1.); if(C.y>1.5) p.y=max(p.y-2.*g*g,A.y-.05); float s=C.x*(.35+l*2.4)*on; u=position.xy; vT=C.y; vR=C.z; vA=on*smoothstep(0.,.08,l)*(1.-l)*(1.-l)*C.w; float a=C.z*6.28+g*(C.z-.5); vec4 m=viewMatrix*vec4(p,1.); m.xy+=mat2(cos(a),sin(a),-sin(a),cos(a))*position.xy*s; vA*=smoothstep(.4,1.8,-m.z); gl_Position=projectionMatrix*m; }`,
      fragmentShader: `varying vec2 u; varying float vA,vT,vR; uniform sampler2D uN; uniform vec3 uHaze,uSunCol,uSunDir; uniform float uTime; void main(){ float r=length(u); vec4 n=texture2D(uN,u*.13+vR*7.),n2=texture2D(uN,u*.13+vR*7.+vec2(.012,.018)); float d=smoothstep(1.,.1,r+(n.g-.5)*1.3); if(d*vA<.004) discard; float sh=clamp(.62+(n.g-n2.g)*5.,.25,1.2); vec3 al=vT<.5?vec3(.82,.83,.86):vT<1.5?vec3(.42,.33,.22):vec3(.75,.82,.9); gl_FragColor=vec4(al*(uHaze*.75+uSunCol*.2)*sh,d*vA); }` })); this.mesh.frustumCulled = false; this.mesh.renderOrder = 12;
    const S = this.S = 700; this.sp = new Float32Array(S * 18); this.sc = new Float32Array(S * 6); const h = new THREE.BufferGeometry(); h.setAttribute('position', new THREE.BufferAttribute(this.sp, 3).setUsage(THREE.DynamicDrawUsage)); h.setAttribute('k', new THREE.BufferAttribute(this.sc, 1).setUsage(THREE.DynamicDrawUsage)); this.sg = h; this.si = 0; this.lastW = [null, null, null, null]; this.skid = new THREE.Mesh(h, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -5, polygonOffsetUnits: -5, vertexShader: 'attribute float k; varying float v; void main(){ v=k; gl_Position=projectionMatrix*viewMatrix*vec4(position,1.); }', fragmentShader: 'varying float v; void main(){ gl_FragColor=vec4(.008,.008,.009,v); }' })); this.skid.frustumCulled = false; this.skid.renderOrder = 1;
  }
  add(x, y, z, vx, vy, vz, life, size, type, alpha) { const i = this.i, r = this.r; this.a.set([x, y, z, G.uTime.value], i * 4); this.b.set([vx, vy, vz, life], i * 4); this.c.set([size * (.7 + r() * .6), type, r(), alpha], i * 4); this.i = (i + 1) % this.n; this.dirty = true; }
  mark(w, x, y, z, nx, nz, k) { const L = this.lastW[w]; if (k < .05) { this.lastW[w] = null; return; } const c = [x - nx * .13, y + .02, z - nz * .13, x + nx * .13, y + .02, z + nz * .13, k]; if (L) { if (Math.hypot(x - (L[0] + L[3]) / 2, z - (L[2] + L[5]) / 2) < .22) return; const i = this.si, p = this.sp; p.set([...L.slice(0, 6), ...c.slice(0, 3), ...L.slice(3, 6), ...c.slice(3, 6), ...c.slice(0, 3)], i * 18); this.sc.set([L[6], L[6], k, L[6], k, k], i * 6); this.si = (i + 1) % this.S; this.sg.attributes.position.needsUpdate = this.sg.attributes.k.needsUpdate = true; } this.lastW[w] = c; }
  flush() { if (this.dirty) { for (const k of 'ABC') this.g.attributes[k].needsUpdate = true; this.dirty = false; } }
}
