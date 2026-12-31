// Vehicle simulation: V12 + three electric motors, 8-speed twin-clutch gearbox, four tyres on springs. Runs at a fixed 240 steps a second.
import { clamp, lerp, sstep } from '../util';

export const MODES = {
  city: { name: 'City', thr: .7, ev: 1, up: .45, shift: .22, tc: 1, esc: 1, spring: .85, steer: .92, snd: .5, regen: 1.5 },
  hybrid: { name: 'Hybrid', thr: .85, ev: .55, up: .55, shift: .17, tc: 1, esc: 1, spring: .92, steer: .96, snd: .72, regen: 1.2 },
  road: { name: 'Road', thr: 1, ev: .7, up: .7, shift: .13, tc: 1, esc: .9, spring: 1, steer: 1, snd: .85, regen: .9 },
  sport: { name: 'Sport', thr: 1.2, ev: 1, up: .88, shift: .085, tc: .75, esc: .55, spring: 1.12, steer: 1.05, snd: 1, regen: .8 },
  track: { name: 'Track', thr: 1.35, ev: 1, up: .97, shift: .055, tc: .45, esc: .3, spring: 1.3, steer: 1.1, snd: 1.12, regen: .7 }
};
export const CAR = { m: 1760, iz: 2500, ip: 2400, ir: 720, h: .44, wr: .358, a: 1.36, b: 1.3, tw: .82, ratio: [3.45, 2.42, 1.82, 1.45, 1.19, .99, .84, .72], final: 4.25, idle: 950, red: 9400, cut: 9550, cap: 3.8 };
const TQ = [[0, 260], [1000, 400], [2500, 520], [4000, 610], [5500, 670], [6750, 725], [8000, 700], [9250, 625], [9550, 540]];
export const torque = r => { let i = 0; while (i < TQ.length - 2 && r > TQ[i + 1][0]) i++; const [a, x] = TQ[i], [b, y] = TQ[i + 1]; return lerp(x, y, clamp((r - a) / (b - a))); };
const G0 = 9.81;

export class Drive {
  constructor() { this.mode = 'sport'; this.auto = true; this.on = true; this.reset(); this.soc = .8; this.temp = 74; }
  reset() { this.gear = 1; this.rpm = CAR.idle; this.sh = 0; this.next = 1; this.load = 0; this.ev = 0; this.regen = 0; this.spin = 0; this.evt = 0; this.limit = 0; this.hold = 0; }
  shift(d) { const n = clamp(this.gear + d, 1, 8); if (n === this.gear || this.sh > 0 || this.gear < 1) return false; const w = Math.abs(this.v || 0) / CAR.wr * 9.549 * CAR.ratio[n - 1] * CAR.final; if (d < 0 && w > CAR.cut) return false; this.next = n; this.sh = this.sh0 = MODES[this.mode].shift; this.evt = d; this.hold = .45; return true; }
  // returns drive force at the front and rear axle, in newtons
  update(dt, gas, brake, v) {
    const M = MODES[this.mode], C = CAR; this.v = v; this.hold = Math.max(0, this.hold - dt); const av = Math.abs(v); let g = clamp(gas > 0 ? Math.pow(gas, 1 / M.thr) : 0);
    if (this.gear < 1 && v >= -.2 && !(brake > 0 && gas <= 0)) this.gear = 1; if (brake > 0 && gas <= 0 && v < .6 && this.gear > 0 && this.rev) this.gear = 0;
    if (this.gear === 0) { this.rpm += (C.idle * (this.on ? 1 : 0) - this.rpm) * Math.min(1, dt * 6); this.load = 0; this.eng = this.on; this.regen = 0; const p = v > -12 && this.soc > .02 ? brake * 7200 : 0; this.ev = p / 7200 * .4; this.soc = clamp(this.soc - p * av * dt / 3.6e6 / C.cap); return [-p, 0]; } // reverse is electric, on the front motors
    if (this.sh > 0) { this.sh -= dt; if (this.sh <= 0) { this.gear = this.next; this.sh = 0; } }
    const k = C.ratio[this.gear - 1] * C.final, wr = av / C.wr * 9.549 * k * (1 + this.spin * .25), eng = this.on && !(this.mode === 'city' && this.soc > .06 && av < 36);
    if (eng) { const slip = C.idle + g * 3000, tgt = this.sh > 0 ? av / C.wr * 9.549 * C.ratio[this.next - 1] * C.final : Math.max(wr, wr < slip ? slip : 0, C.idle); this.rpm += (Math.min(tgt, C.cut) - this.rpm) * Math.min(1, dt * (this.sh > 0 ? 30 : 24)); } else this.rpm += (0 - this.rpm) * Math.min(1, dt * 4);
    this.limit = this.rpm > C.red && g > .3 ? 1 : 0; if (this.auto && this.sh <= 0 && this.hold <= 0 && eng) { const up = lerp(3600, C.red - 150, M.up * lerp(.45, 1, g)), dn = this.gear > 1 ? av / C.wr * 9.549 * C.ratio[this.gear - 2] * C.final : 9e9; if (this.gear < 8 && this.rpm > up) this.shift(1); else if (this.gear > 1 && dn < up * (g > .5 ? .84 : .62)) this.shift(-1); }
    if (!eng && this.auto && this.sh <= 0) { while (this.gear > 1 && av < 9 * (this.gear - 1)) this.gear--; while (this.gear < 8 && av > 13 * this.gear) this.gear++; }
    let Te = 0; if (eng && this.sh <= 0 && !this.limit) Te = torque(this.rpm) * g - (1 - g) * (28 + this.rpm * .016); this.eng = eng; this.load = eng ? (this.sh > 0 ? .25 : g) : 0;
    // electric help: strongest at low speed, limited by the battery
    const want = eng ? g * M.ev : g, pw = Math.min(want * (eng ? 150e3 : 185e3), this.soc > .02 ? 1e9 : 0); let Fe = Math.min(pw / Math.max(av, 3), want * 9800); this.regen = 0; let Fr = 0;
    if (gas <= .02 && av > 3) { Fr = Math.min((brake > 0 ? 5200 : 950) * M.regen, 150e3 / av); if (this.soc >= .995) Fr = 0; this.regen = Fr / 5200; } this.ev = Fe * av / 185e3; const sup = eng && this.mode === 'hybrid' && this.soc < .7 && g < .8 ? 26e3 : 0; this.soc = clamp(this.soc + ((Fr * av * .82 + sup - Fe * av * 1.08) * dt) / 3.6e6 / C.cap * .55);
    const heat = 82 + this.load * 24 * (this.rpm / 9000) - Math.min(av * .1, 8); this.temp += ((eng ? heat : 60) - this.temp) * dt * .03; const Fx = Te * k * .93 / C.wr * Math.sign(v || 1); return [Fe * .62 - Fr * .7, Fx + Fe * .38 - Fr * .3];
  }
}
// One physics step for the player's car. H(x, z) gives the ground height; grip and rough describe the surface.
export function stepCar(p, dr, I, dt, H, s) {
  const C = CAR, M = MODES[dr.mode], fx = Math.sin(p.yaw), fz = Math.cos(p.yaw), lx = fz, lz = -fx; let vF = p.vx * fx + p.vz * fz, vL = p.vx * lx + p.vz * lz; const sp = Math.abs(vF); dr.rev = I.b > 0 && !I.g;
  const rev = dr.gear === 0, brk = rev ? (I.g ? 1 : 0) : I.b, [Ff, Fr] = dr.update(dt, rev && I.g && vF < -.5 ? 0 : I.g, I.b, vF);
  const mu = s.mu, lim = clamp(2.66 * mu * G0 / Math.max(vF * vF, 1) + .055, .06, .58) * M.steer; p.st += (I.s * lim - p.st) * (1 - Math.exp(-dt * (Math.abs(I.s) > .02 ? 9 : 13)));
  const W = [[C.a, C.tw], [C.a, -C.tw], [-C.b, C.tw], [-C.b, -C.tw]], ks = 72000 * M.spring, cs = 6200 * M.spring, w0 = [C.b, C.b, C.a, C.a].map(q => C.m * G0 * q / (C.a + C.b) / 2), df = .9 * vF * vF; let Fy = 0, Mp = 0, Mr = 0, X = 0, Y = 0, Mz = 0, slip = 0, spin = 0; p.hs = p.hs || []; p.air = 0;
  for (let i = 0; i < 4; i++) {
    const [zc, xc] = W[i], front = i < 2, gh = H(p.x + fx * zc + lx * xc, p.z + fz * zc + lz * xc), ch = p.y - p.pitch * zc + p.roll * xc, comp = clamp(gh - ch, -.12, .16), gv = dt ? clamp((gh - (p.hs[i] ?? gh)) / dt, -9, 9) : 0; p.hs[i] = gh; const cv = p.vy - p.pv * zc + p.rv * xc; let N = comp <= -.115 ? 0 : w0[i] + ks * comp + cs * (gv - cv) + (comp > .09 ? (comp - .09) * 420000 : 0); N = clamp(N, 0, 26000); if (N < 10) p.air++; Fy += N; Mp -= N * zc; Mr += N * xc;
    const L = N + df / 4, m = mu * L, u0 = vF - p.r * xc, v0 = vL + p.r * zc, d = front ? p.st : 0, cd = Math.cos(d), sd = Math.sin(d), u = u0 * cd + v0 * sd, v = -u0 * sd + v0 * cd, a = Math.atan2(v, Math.abs(u) + .8);
    let D = (front ? Ff : Fr) / 2; const tc = M.tc * (s.drift ? .3 : 1); if (Math.abs(D) > m * .92) { spin = Math.max(spin, clamp((Math.abs(D) / Math.max(m, 1) - .92) * (1 - tc * .85), 0, 1)); D = Math.sign(D) * m * lerp(1.05, .9, tc); } let B = brk * (front ? .62 : .38) * C.m * G0 * 1.75 / 2; B = Math.min(B, m * .93); if (I.h && !front) { B = m * .4; } D -= Math.sign(Math.abs(u) > .15 ? u : 0) * B; const ex = clamp(D / Math.max(m, 1), -1, 1); let F = -m * Math.sin(1.45 * Math.atan((front ? 9.5 : 11.5) * a)) * Math.sqrt(Math.max(1 - ex * ex * .92, .08)); if (I.h && !front) F *= .62; F -= clamp(v * 900, -m * .2, m * .2) * (sp < 2 ? 1 : 0);
    const lF = D * cd - F * sd, lL = D * sd + F * cd; X += lF; Y += lL; Mz += zc * lL - xc * lF; slip = Math.max(slip, sstep(.11, .42, Math.abs(a)) * Math.min(1, sp / 6) * (N > 0 ? 1 : 0)); p.wh[i] = clamp(comp, -.1, .1); p.wn[i] = N;
  }
  dr.spin += (spin - dr.spin) * Math.min(1, dt * 12); slip = Math.max(slip, spin * .9, brk > .85 && sp > 12 ? .22 : 0, I.h && sp > 4 ? .75 : 0);
  const rt = clamp(vF * Math.tan(p.st) / 2.66, -mu * G0 * 1.05 / Math.max(sp, 3), mu * G0 * 1.05 / Math.max(sp, 3)); if (!I.h && sp > 2) Mz += (rt - p.r) * M.esc * C.iz * 6.5; else if (I.h) Mz += I.s * C.iz * 1.1 * sstep(4, 14, sp);
  const beta = Math.atan2(vL, Math.max(sp, 1)); if (sp > 4 && vF > 0 && Math.abs(beta) > .5) Mz += (beta * 9 - p.r * 2.5) * C.iz * sstep(.5, .85, Math.abs(beta)); // stops full spins
  const drag = .78 * vF * Math.abs(vF) + Math.sign(vF) * Math.min(sp * 400, 230 + s.off * sp * 260); X -= drag; Y -= s.off * vL * 300; const sF = (H(p.x + fx * 1.3, p.z + fz * 1.3) - H(p.x - fx * 1.3, p.z - fz * 1.3)) / 2.6, sL = (H(p.x + lx * .8, p.z + lz * .8) - H(p.x - lx * .8, p.z - lz * .8)) / 1.6; X -= C.m * G0 * clamp(sF, -.6, .6) * .85; Y -= C.m * G0 * clamp(sL, -.6, .6) * .6;
  const ax = X / C.m, ay = Y / C.m, u0 = vF; vF += (ax + p.r * vL) * dt; vL += (ay - p.r * u0) * dt; p.r += Mz / C.iz * dt; p.r *= Math.exp(-dt * (.35 + (sp < 3 ? 4 : 0))); if (!I.g && (sp < .35 || (brk && sp < .5)) && !rev) { vF *= Math.exp(-dt * 14); vL *= Math.exp(-dt * 14); if (Math.abs(vF) < .02) vF = 0; }
  // body on its springs: heave, pitch (squat and dive) and roll
  p.vy += (Fy / C.m - G0) * dt; p.pv += ((Mp - X * C.h * .8) / C.ip) * dt; p.rv += ((Mr + Y * C.h * .7) / C.ir) * dt; p.pv *= Math.exp(-dt * .8); p.rv *= Math.exp(-dt * .8); p.y += p.vy * dt; p.pitch = clamp(p.pitch + p.pv * dt, -.6, .6); p.roll = clamp(p.roll + p.rv * dt, -.6, .6);
  p.yaw += p.r * dt; const gx = Math.sin(p.yaw), gz = Math.cos(p.yaw); /* velocity is integrated in the turning frame above, so rebuild it in the new heading */ p.vx = gx * vF + gz * vL; p.vz = gz * vF - gx * vL; p.x += p.vx * dt; p.z += p.vz * dt; p.vF = vF; p.vL = vL; p.ax = ax; p.ay = ay; p.slip = lerp(p.slip, slip, 1 - Math.exp(-dt * 14)); p.rpm = dr.rpm; p.gear = dr.gear;
}
