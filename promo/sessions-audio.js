/*
 * Soundtrack for the session promos and the Ask Board film: tech-promo style.
 * Clean four-on-the-floor kick with side-chained bass, offbeat hats, a plucky
 * 16th-note arp, UI pings, typing clicks, scan sweeps, whooshes and impacts.
 * A minor, bar-locked to the picture (120 BPM for the 20 s Ask Board film,
 * 128 BPM for the 30 s session films). Everything is synthesised; no samples.
 */
const PENT = [440, 523.25, 587.33, 659.25, 783.99, 880, 1046.5]; // A minor pentatonic
const CHORDS = [
  { root: 55, tones: [220, 261.63, 329.63] }, // Am
  { root: 43.65, tones: [174.61, 220, 261.63] }, // F
  { root: 65.41, tones: [196, 261.63, 329.63] }, // C
  { root: 49, tones: [196, 246.94, 293.66] }, // G
];
const ARP_STEPS = [0, 1, 2, 1, 2, 1, 0, 1, 0, 2, 1, 2, 1, 0, 2, 1];
const ARP_MASK = [1, 0, 1, 1, 0, 1, 1, 0, 1, 1, 0, 1, 1, 0, 1, 1];

function buildAudio(actx, startAt, out) {
  const T = (s) => startAt + s;
  const sr = actx.sampleRate;

  const master = actx.createGain();
  master.gain.setValueAtTime(0.8, T(0));
  master.gain.setValueAtTime(0.8, T(DURATION - 1.0));
  master.gain.linearRampToValueAtTime(0.0001, T(DURATION));
  const comp = actx.createDynamicsCompressor();
  comp.threshold.value = -14;
  comp.knee.value = 6;
  comp.ratio.value = 5;
  comp.attack.value = 0.003;
  comp.release.value = 0.15;
  master.connect(comp);
  comp.connect(out);

  // side-chained bus for bass, pads and arp
  const duck = actx.createGain();
  duck.gain.value = 1;
  duck.connect(master);

  const noiseBuf = actx.createBuffer(1, sr * 2, sr);
  const nd = noiseBuf.getChannelData(0);
  let seed = 7;
  for (let i = 0; i < nd.length; i++) {
    seed = (seed * 16807) % 2147483647;
    nd[i] = (seed / 2147483647) * 2 - 1;
  }

  // a short synthetic room for pings, arps and stings
  const rev = actx.createConvolver();
  const rl = Math.floor(sr * 1.8);
  const ib = actx.createBuffer(2, rl, sr);
  for (let ch = 0; ch < 2; ch++) {
    const d = ib.getChannelData(ch);
    let sd = 11 + ch * 5;
    for (let i = 0; i < rl; i++) {
      sd = (sd * 16807) % 2147483647;
      d[i] = ((sd / 2147483647) * 2 - 1) * Math.pow(1 - i / rl, 2.8);
    }
  }
  rev.buffer = ib;
  const revOut = actx.createGain();
  revOut.gain.value = 0.5;
  rev.connect(revOut);
  revOut.connect(master);
  const send = (node, amt) => {
    const g = actx.createGain();
    g.gain.value = amt;
    node.connect(g);
    g.connect(rev);
  };

  const env = (g, s, peak, attack, decay) => {
    g.gain.setValueAtTime(0.0001, T(s));
    g.gain.exponentialRampToValueAtTime(peak, T(s) + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, T(s) + attack + decay);
  };

  function kick(s, v = 1) {
    const o = actx.createOscillator();
    const g = actx.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(170, T(s));
    o.frequency.exponentialRampToValueAtTime(46, T(s) + 0.1);
    env(g, s, 0.95 * v, 0.002, 0.3);
    o.connect(g);
    g.connect(master);
    o.start(T(s));
    o.stop(T(s) + 0.4);
    duck.gain.setValueAtTime(0.25, T(s));
    duck.gain.linearRampToValueAtTime(1, T(s) + 0.2);
  }

  let noiseOffset = 0;
  function noise(s, dur, { type = 'highpass', freq = 8000, q = 0.7, gain = 0.15, attack = 0.002, dest = master } = {}) {
    const src = actx.createBufferSource();
    src.buffer = noiseBuf;
    const f = actx.createBiquadFilter();
    f.type = type;
    f.frequency.value = freq;
    f.Q.value = q;
    const g = actx.createGain();
    env(g, s, gain, attack, dur);
    src.connect(f);
    f.connect(g);
    g.connect(dest);
    noiseOffset = (noiseOffset + 0.137) % 1.5;
    src.start(T(s), noiseOffset);
    src.stop(T(s) + attack + dur + 0.05);
  }
  const hat = (s, v = 1) => noise(s, 0.04, { freq: 9500, gain: 0.07 * v });
  const ohat = (s, v = 1) => noise(s, 0.18, { freq: 7500, gain: 0.06 * v });
  const click = (s, v = 1) => noise(s, 0.014, { type: 'bandpass', freq: 3800, q: 2, gain: 0.07 * v });
  const clap = (s, v = 1) => {
    noise(s, 0.14, { type: 'bandpass', freq: 1700, q: 0.9, gain: 0.3 * v });
    noise(s + 0.011, 0.11, { type: 'bandpass', freq: 2400, q: 1.2, gain: 0.18 * v });
    noise(s + 0.022, 0.09, { type: 'bandpass', freq: 2000, q: 1.2, gain: 0.12 * v });
  };
  const crash = (s, v = 1) => noise(s, 1.2, { freq: 5200, gain: 0.09 * v, attack: 0.004 });

  function whoosh(s, dur = 0.3, up = true, peak = 0.2) {
    const src = actx.createBufferSource();
    src.buffer = noiseBuf;
    src.loop = true;
    const f = actx.createBiquadFilter();
    f.type = 'bandpass';
    f.Q.value = 2.2;
    f.frequency.setValueAtTime(up ? 400 : 6000, T(s));
    f.frequency.exponentialRampToValueAtTime(up ? 6000 : 400, T(s) + dur);
    const g = actx.createGain();
    g.gain.setValueAtTime(0.0001, T(s));
    g.gain.exponentialRampToValueAtTime(peak, T(s) + dur * 0.7);
    g.gain.exponentialRampToValueAtTime(0.0001, T(s) + dur);
    src.connect(f);
    f.connect(g);
    g.connect(master);
    src.start(T(s));
    src.stop(T(s) + dur + 0.05);
  }

  function riser(s, dur, peak = 0.22) {
    const src = actx.createBufferSource();
    src.buffer = noiseBuf;
    src.loop = true;
    const f = actx.createBiquadFilter();
    f.type = 'bandpass';
    f.Q.value = 3;
    f.frequency.setValueAtTime(300, T(s));
    f.frequency.exponentialRampToValueAtTime(8000, T(s + dur));
    const g = actx.createGain();
    g.gain.setValueAtTime(0.0001, T(s));
    g.gain.exponentialRampToValueAtTime(peak, T(s + dur));
    g.gain.exponentialRampToValueAtTime(0.0001, T(s + dur) + 0.04);
    src.connect(f);
    f.connect(g);
    g.connect(master);
    src.start(T(s));
    src.stop(T(s + dur) + 0.1);
    // a rising tone under the noise
    const o = actx.createOscillator();
    const og = actx.createGain();
    o.type = 'sawtooth';
    o.frequency.setValueAtTime(110, T(s));
    o.frequency.exponentialRampToValueAtTime(880, T(s + dur));
    const lp = actx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(400, T(s));
    lp.frequency.exponentialRampToValueAtTime(5000, T(s + dur));
    og.gain.setValueAtTime(0.0001, T(s));
    og.gain.exponentialRampToValueAtTime(0.05, T(s + dur));
    og.gain.exponentialRampToValueAtTime(0.0001, T(s + dur) + 0.04);
    o.connect(lp);
    lp.connect(og);
    og.connect(master);
    o.start(T(s));
    o.stop(T(s + dur) + 0.1);
  }

  function impact(s) {
    const o = actx.createOscillator();
    const g = actx.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(95, T(s));
    o.frequency.exponentialRampToValueAtTime(30, T(s) + 0.8);
    env(g, s, 1.0, 0.004, 1.0);
    o.connect(g);
    g.connect(master);
    o.start(T(s));
    o.stop(T(s) + 1.2);
    noise(s, 0.5, { type: 'lowpass', freq: 1500, gain: 0.3 });
    crash(s);
  }

  function thump(s, v = 1) {
    const o = actx.createOscillator();
    const g = actx.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(130, T(s));
    o.frequency.exponentialRampToValueAtTime(42, T(s) + 0.16);
    env(g, s, 0.7 * v, 0.003, 0.3);
    o.connect(g);
    g.connect(master);
    o.start(T(s));
    o.stop(T(s) + 0.4);
    noise(s, 0.06, { type: 'bandpass', freq: 2400, q: 1.5, gain: 0.12 * v });
  }

  function bass(s, freq, dur, v = 1) {
    const o1 = actx.createOscillator();
    const o2 = actx.createOscillator();
    o1.type = 'sawtooth';
    o1.frequency.value = freq;
    o2.type = 'sawtooth';
    o2.frequency.value = freq * 1.006;
    const lp = actx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.Q.value = 9;
    lp.frequency.setValueAtTime(1500, T(s));
    lp.frequency.exponentialRampToValueAtTime(170, T(s) + dur);
    const g = actx.createGain();
    env(g, s, 0.2 * v, 0.005, dur);
    o1.connect(lp);
    o2.connect(lp);
    lp.connect(g);
    g.connect(duck);
    o1.start(T(s));
    o2.start(T(s));
    o1.stop(T(s) + dur + 0.05);
    o2.stop(T(s) + dur + 0.05);
  }

  function pad(s, freqs, dur, vol = 0.03) {
    const lp = actx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 1700;
    const g = actx.createGain();
    g.gain.setValueAtTime(0.0001, T(s));
    g.gain.linearRampToValueAtTime(vol, T(s) + 0.25);
    g.gain.setValueAtTime(vol, T(s) + dur - 0.2);
    g.gain.linearRampToValueAtTime(0.0001, T(s) + dur);
    lp.connect(g);
    g.connect(duck);
    send(g, 0.3);
    for (const f of freqs) {
      for (const det of [-10, 10]) {
        const o = actx.createOscillator();
        o.type = 'sawtooth';
        o.frequency.value = f;
        o.detune.value = det;
        o.connect(lp);
        o.start(T(s));
        o.stop(T(s) + dur + 0.05);
      }
    }
  }

  function pluck(s, freq, v = 1) {
    const o = actx.createOscillator();
    o.type = 'square';
    o.frequency.value = freq;
    const lp = actx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.Q.value = 4;
    lp.frequency.setValueAtTime(5200, T(s));
    lp.frequency.exponentialRampToValueAtTime(900, T(s) + 0.16);
    const g = actx.createGain();
    env(g, s, 0.045 * v, 0.002, 0.18);
    o.connect(lp);
    lp.connect(g);
    g.connect(duck);
    send(g, 0.35);
    o.start(T(s));
    o.stop(T(s) + 0.26);
  }

  /** Bright UI notification ping. */
  function ping(s, freq, v = 1) {
    const g = actx.createGain();
    env(g, s, 0.15 * v, 0.003, 0.4);
    for (const [mult, type, amp] of [[1, 'sine', 1], [2, 'triangle', 0.35], [3, 'sine', 0.12]]) {
      const o = actx.createOscillator();
      o.type = type;
      o.frequency.value = freq * mult;
      const og = actx.createGain();
      og.gain.value = amp;
      o.connect(og);
      og.connect(g);
      o.start(T(s));
      o.stop(T(s) + 0.5);
    }
    g.connect(master);
    send(g, 0.45);
  }

  /** Two rising pings: a success chime. */
  function win(s, freq, v = 1) {
    ping(s, freq, v);
    ping(s + 0.09, freq * 1.5, v * 0.9);
  }

  /** Low rounded UI "pop". */
  function pop(s, v = 1) {
    const o = actx.createOscillator();
    const g = actx.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(520, T(s));
    o.frequency.exponentialRampToValueAtTime(260, T(s) + 0.07);
    env(g, s, 0.16 * v, 0.003, 0.12);
    o.connect(g);
    g.connect(master);
    o.start(T(s));
    o.stop(T(s) + 0.2);
  }

  function typeBurst(s, n = 5) {
    for (let i = 0; i < n; i++) click(s + i * 0.05 + (i % 2) * 0.008, 0.7 + (i % 3) * 0.25);
  }

  /** Rising scanner sweep. */
  function scan(s, dur = 1.0) {
    const o = actx.createOscillator();
    o.type = 'sine';
    o.frequency.setValueAtTime(300, T(s));
    o.frequency.exponentialRampToValueAtTime(1900, T(s) + dur);
    const g = actx.createGain();
    g.gain.setValueAtTime(0.0001, T(s));
    g.gain.exponentialRampToValueAtTime(0.06, T(s) + dur * 0.15);
    g.gain.exponentialRampToValueAtTime(0.0001, T(s) + dur);
    o.connect(g);
    g.connect(master);
    send(g, 0.3);
    o.start(T(s));
    o.stop(T(s) + dur + 0.05);
  }

  function glitchBurst(s) {
    for (let i = 0; i < 6; i++) {
      const o = actx.createOscillator();
      o.type = 'square';
      o.frequency.value = PENT[Math.floor(rand(s * 31 + i) * PENT.length)] * 2;
      const g = actx.createGain();
      env(g, s + i * 0.028, 0.05, 0.002, 0.022);
      o.connect(g);
      g.connect(master);
      o.start(T(s + i * 0.028));
      o.stop(T(s + i * 0.028) + 0.04);
    }
  }

  /** End-card logo sting: a bright A minor add9 arpeggio over a swelling chord. */
  function sting(s) {
    [440, 523.25, 659.25, 987.77, 1318.5].forEach((f, i) => pluck(s + i * 0.07, f, 1.6));
    pad(s, [220, 329.63, 440, 659.25], 2.6, 0.045);
    ping(s + 0.35, 1318.5, 0.8);
  }

  /* ── the bed ── */
  for (let b = 0; b < BARS; b++) {
    const s0 = b * BAR;
    const chord = CHORDS[Math.floor(b / 2) % 4];
    const intro = b < F.grooveFrom;
    if (b % 2 === 0) pad(s0, chord.tones, BAR * 2, intro ? 0.022 : 0.03);

    if (intro) {
      for (let i = 0; i < 8; i++) click(s0 + (i * BEAT) / 2, i % 2 ? 0.5 : 1);
      bass(s0, chord.root, BEAT * 3.4, 0.7);
      if (b === F.grooveFrom - 1) {
        riser(s0, BAR, 0.2);
        for (let k = 0; k < 8; k++) hat(s0 + BAR * 0.5 + (k * BEAT) / 4, 0.6 + k * 0.08);
      }
      continue;
    }

    const isRiser = b === F.riserBar;
    const half = b === F.endBar;
    for (let i = 0; i < 4; i++) {
      const bs = s0 + i * BEAT;
      const cut = isRiser && i >= 2;
      if (!cut && (!half || i === 0 || i === 2)) kick(bs);
      if (!isRiser && (half ? i === 2 : i === 1 || i === 3)) clap(bs, half ? 0.7 : 1);
      if (cut) continue;
      if (!half) ohat(bs + BEAT / 2, 0.7);
      for (let q = 0; q < 4; q++) hat(bs + (q * BEAT) / 4, q % 2 ? 0.55 : 0.3);
      for (let e = 0; e < 2; e++) {
        bass(bs + (e * BEAT) / 2, chord.root * (e === 1 && (i === 1 || i === 3) ? 2 : 1), BEAT * 0.42, 0.8);
      }
      for (let q = 0; q < 4; q++) {
        const step = i * 4 + q;
        if (ARP_MASK[step] && !(half && q % 2)) pluck(bs + (q * BEAT) / 4, chord.tones[ARP_STEPS[step] % 3] * 2, half ? 0.6 : 0.85);
      }
    }
    if (isRiser) {
      riser(s0, BAR, 0.28);
      for (let k = 0; k < 8; k++) clap(s0 + BAR * 0.5 + (k * BEAT) / 4, 0.3 + k * 0.07);
    }
  }

  /* ── scene transitions and on-screen hits ── */
  F.scenes.forEach((sc, si) => {
    // The picture dissolves over 0.5 s from each scene start: a soft swell into it.
    if (si > 0) {
      whoosh(sc.start - 0.1, 0.6, true, sc.kind === 'end' ? 0.2 : 0.13);
      if (sc.kind === 'title' || sc.kind === 'end') impact(sc.start + 0.1);
      else thump(sc.start + 0.1, 0.8);
    }
    // Each caption: a light tap as the label appears, typing as the headline
    // rises, a single note as the supporting line arrives.
    if (sc.kind === 'hook') {
      sc.phrases.forEach((ph, k) => {
        pop(sc.start + ph.from + 0.2, 0.8);
        typeBurst(sc.start + ph.from + 0.3, 6);
        ping(sc.start + ph.from + 0.9, PENT[(k * 2 + 2) % PENT.length], 0.55);
      });
    }
    if (sc.kind === 'title' || sc.kind === 'beat') {
      pop(sc.start + 0.2, 0.7);
      typeBurst(sc.start + 0.35, sc.kind === 'title' ? 8 : 6);
      ping(sc.start + 0.95, PENT[(si * 2 + 1) % PENT.length], 0.5);
      if (sc.kind === 'title') win(sc.start + 1.5, PENT[2], 0.6);
    }
    if (sc.kind === 'end') {
      sting(sc.start + 0.05);
      for (let k = 0; k < 10; k++) click(sc.start + 0.1 + k * 0.035, 0.8);
      win(sc.start + 1.1, PENT[3], 0.8);
      win(sc.start + 1.7, PENT[5], 0.9);
    }
  });
}
