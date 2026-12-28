const ENG={}; let BSKIN='fz';
  const EP = {
    /* fz: monocilíndrico liviano y agudo; ninja: bicilíndrico paralelo potente que sube y "grita"; bobber: V-twin grave e irregular con rugido y petardeos */
    fz: { mx: 7600, mx1: 6900, per: 120, un: 0, lo0: 105, lok: 95, hi0: 230, hik: 36, dec: 4.1, pipe: 330, fb: .34, lpf: 4600, sub: 0, pop: 0, noise: .05, vol: .85 },
    ninja: { mx: 10400, mx1: 9300, per: 60, un: .1, lo0: 120, lok: 70, hi0: 300, hik: 24, dec: 4.6, pipe: 210, fb: .5, lpf: 5800, sub: .15, pop: 2.2, noise: .07, vol: 1 },
    bobber: { mx: 3900, mx1: 3600, per: 60, un: .34, lo0: 46, lok: 190, hi0: 105, hik: 110, dec: 2.6, pipe: 96, fb: .62, lpf: 2500, sub: .55, pop: 4, noise: .1, vol: 1.05 }
  };
  function engineBuf(c, kind) {
    const ek = kind + BSKIN; if (ENG[ek]) return ENG[ek]; const E = EP[BSKIN] || EP.fz;
    const sr = c.sampleRate, dur = kind ? 1.25 : 1.05, n = Math.floor(sr * dur), buf = c.createBuffer(1, n, sr), d = buf.getChannelData(0), raw = new Float32Array(n);
    const up = kind ? .22 : .17, mxr = kind ? E.mx1 : E.mx;
    const rpmAt = tt => { if (tt < up) { const u = tt / up; return 1500 + mxr * (u * u * (3 - 2 * u)); } return 1650 + (mxr - 150) * Math.exp(-(tt - up) * (kind ? E.dec * .78 : E.dec)); };
    let ph = 0, pc = 0, pulses = [], pops = [], lp = 0, seed = kind ? 77 : 31; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    for (let i = 0; i < n; i++) {
      const tt = i / sr, rpm = rpmAt(tt); ph += rpm / E.per / sr;
      if (ph >= 1) { pc++; ph -= 1 + (rnd() - .5) * .08 + (E.un ? (pc % 2 ? E.un : -E.un) : 0); pulses.push({ i0: i, a: (pc % 2 && E.un ? 1.05 : .8) + rnd() * .35 }); if (pulses.length > 9) pulses.shift(); }
      if (E.pop && tt > up + .12 && tt < dur - .12 && rnd() < E.pop * (rpm / 9000) / sr * 14) { pops.push({ i0: i, a: .5 + rnd() * .6 }); if (pops.length > 4) pops.shift(); }
      let v = 0; const lo = E.lo0 + rpm / E.lok, hi = E.hi0 + rpm / E.hik;
      for (let q = 0; q < pulses.length; q++) { const p = pulses[q], a = (i - p.i0) / sr; if (a > .16) continue; const e = Math.exp(-a * (58 + rpm / 70)); v += p.a * e * (Math.sin(6.2832 * lo * a) * .62 + (E.sub ? Math.sin(6.2832 * lo * .5 * a) * E.sub : 0) + Math.sin(6.2832 * hi * a + 1.1) * .3 + Math.sin(6.2832 * (hi * 2.6) * a) * .12 * Math.exp(-a * 70) + (rnd() * 2 - 1) * .3 * Math.exp(-a * 210)); }
      for (let q = 0; q < pops.length; q++) { const p = pops[q], a = (i - p.i0) / sr; if (a > .06) continue; v += p.a * Math.exp(-a * 190) * (rnd() * 2 - 1) * .85; }
      lp += ((rnd() * 2 - 1) - lp) * .12; v += lp * E.noise * (rpm / 8000);
      raw[i] = v;
    }
    /* resonancia del tubo de escape (peine con realimentación) + filtro pasa bajos propio de cada moto */
    const D = Math.max(2, Math.round(sr / E.pipe)), al = 1 - Math.exp(-6.2832 * E.lpf / sr); let y1 = 0, pk = 1e-6;
    const out = new Float32Array(n);
    for (let i = 0; i < n; i++) { const x = raw[i] + (i >= D ? E.fb * out[i - D] : 0); out[i] = x; }
    { let xp = 0, yp = 0; for (let i = 0; i < n; i++) { const x = out[i]; yp = x - xp + .996 * yp; xp = x; out[i] = yp; } } /* quita el nivel continuo que deja el peine */
    for (let i = 0; i < n; i++) { const tt = i / sr, rpm = rpmAt(tt), g = .5 + .5 * Math.min(1, (rpm - 1500) / 6000); y1 += (Math.tanh(out[i] * 1.2 * g) - y1) * al; out[i] = y1; if (Math.abs(y1) > pk) pk = Math.abs(y1); }
    let ms = 0; for (let i = 0; i < n; i++) ms += out[i] * out[i]; const sc = .17 / Math.sqrt(ms / n + 1e-9); /* mismo volumen medio en las tres motos: cambia el carácter, no cuánto suena */
    for (let i = 0; i < n; i++) { const fa = i / sr < .008 ? i / sr / .008 : 1, fo = n - i < sr * .08 ? (n - i) / (sr * .08) : 1; d[i] = .72 * Math.tanh(out[i] * sc / .72) * fa * fo; }
    return (ENG[ek] = buf);
  }

const fs=require('fs');
for (const sk of ['fz','ninja','bobber']) { BSKIN=sk; for (const kind of [0,1]) {
  const c={sampleRate:22050,createBuffer:(ch,n,sr)=>({d:new Float32Array(n),getChannelData(){return this.d}})};
  const b=engineBuf(c,kind); const d=b.d; let pk=0,rms=0,mean=0; for(const v of d){pk=Math.max(pk,Math.abs(v));rms+=v*v;mean+=v;} rms=Math.sqrt(rms/d.length);
  console.log(sk,kind,'peak',pk.toFixed(3),'rms',rms.toFixed(3),'mean',(mean/d.length).toFixed(4));
  fs.writeFileSync('eng_'+sk+kind+'.f32',Buffer.from(d.buffer));
}}
