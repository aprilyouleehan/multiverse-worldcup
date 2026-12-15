/* PLANDER'S BREAK TIME · 효과음 엔진 (파일 없이 Web Audio로 직접 합성) */
(() => {
  let ac = null, master = null;
  const ctx = () => {
    if (!ac) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ac = new AC();
      master = ac.createGain();
      master.gain.value = 0.55;
      master.connect(ac.destination);
    }
    if (ac.state === "suspended") ac.resume();
    return ac;
  };
  const t0 = () => ac.currentTime + 0.01;
  function tone(f, at, dur, { type = "sine", vol = 0.3, to = null, attack = 0.005, curve = "exp" } = {}) {
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = type;
    o.frequency.setValueAtTime(f, at);
    if (to) o.frequency.exponentialRampToValueAtTime(to, at + dur);
    g.gain.setValueAtTime(0.0001, at);
    g.gain.linearRampToValueAtTime(vol, at + attack);
    if (curve === "exp") g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
    else g.gain.linearRampToValueAtTime(0.0001, at + dur);
    o.connect(g).connect(master);
    o.start(at);
    o.stop(at + dur + 0.05);
  }
  function noise(at, dur, { vol = 0.3, type = "bandpass", f = 1200, to = null, q = 1 } = {}) {
    const len = Math.ceil(ac.sampleRate * (dur + 0.05)), buf = ac.createBuffer(1, len, ac.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    const s = ac.createBufferSource(), fl = ac.createBiquadFilter(), g = ac.createGain();
    s.buffer = buf;
    fl.type = type;
    fl.frequency.setValueAtTime(f, at);
    if (to) fl.frequency.exponentialRampToValueAtTime(to, at + dur);
    fl.Q.value = q;
    g.gain.setValueAtTime(0.0001, at);
    g.gain.linearRampToValueAtTime(vol, at + Math.min(0.03, dur / 3));
    g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
    s.connect(fl).connect(g).connect(master);
    s.start(at);
    s.stop(at + dur + 0.05);
  }
  const N = { C4: 261.6, D4: 293.7, E4: 329.6, F4: 349.2, G4: 392, A4: 440, B4: 493.9, C5: 523.3, D5: 587.3, E5: 659.3, F5: 698.5, G5: 784, A5: 880, B5: 987.8, C6: 1046.5, E6: 1318.5, G6: 1568 };
  const bell = (f, at, dur = 0.9, vol = 0.18) => {
    tone(f, at, dur, { vol });
    tone(f * 2.01, at, dur * 0.6, { vol: vol * 0.35 });
    tone(f * 3.02, at, dur * 0.35, { vol: vol * 0.15 });
  };
  const S = {
    /* 1. 월드컵 선택 */
    pick_pop: (t) => tone(820, t, 0.12, { to: 260, vol: 0.4 }),
    pick_ding: (t) => bell(N.E6, t, 0.35, 0.2),
    pick_tick: (t) => { noise(t, 0.04, { f: 3500, q: 2, vol: 0.5 }); tone(1800, t, 0.04, { type: "square", vol: 0.05 }); },
    pick_boing: (t) => tone(300, t, 0.22, { to: 900, type: "triangle", vol: 0.35 }),
    pick_heart: (t) => { tone(N.A5, t, 0.09, { vol: 0.25 }); tone(N.E6, t + 0.08, 0.16, { vol: 0.25 }); },
    /* 2. 라운드 완료 */
    round_chime: (t) => [N.C5, N.E5, N.G5, N.C6].forEach((f, i) => bell(f, t + i * 0.09, 0.7, 0.14)),
    round_dingdong: (t) => { bell(N.G5, t, 0.6, 0.2); bell(N.E5, t + 0.28, 0.9, 0.2); },
    round_marimba: (t) => [N.G4, N.C5, N.E5, N.G5].forEach((f, i) => tone(f, t + i * 0.08, 0.25, { type: "triangle", vol: 0.3 })),
    round_sparkle: (t) => { for (let i = 0; i < 9; i++) tone(1200 + i * 220, t + i * 0.035, 0.18, { vol: 0.09 }); },
    /* 3. 결승 진출 */
    final_drumroll: (t) => { for (let i = 0; i < 22; i++) noise(t + i * 0.045, 0.06, { type: "lowpass", f: 900, vol: 0.18 + i * 0.012 }); noise(t + 1.02, 0.5, { type: "lowpass", f: 400, vol: 0.6 }); tone(110, t + 1.02, 0.5, { vol: 0.4, to: 55 }); },
    final_heartbeat: (t) => [0, 0.22, 0.85, 1.07].forEach((d, i) => tone(i % 2 ? 70 : 90, t + d, 0.18, { to: 45, vol: 0.7 })),
    final_rise: (t) => { tone(220, t, 1.1, { to: 880, type: "sawtooth", vol: 0.08, curve: "lin" }); noise(t, 1.1, { f: 400, to: 6000, vol: 0.12 }); bell(N.A5, t + 1.1, 0.8, 0.2); },
    final_suspense: (t) => [N.C4, N.D4 * 1.06, N.C4, N.D4 * 1.06].forEach((f, i) => tone(f, t + i * 0.32, 0.3, { type: "triangle", vol: 0.25 })),
    /* 4. 우승 공개 */
    win_fanfare: (t) => [[N.G4, 0], [N.C5, 0.15], [N.E5, 0.3], [N.G5, 0.45], [N.E5, 0.65], [N.G5, 0.78]].forEach(([f, d], i) => { tone(f, t + d, i === 5 ? 0.9 : 0.18, { type: "sawtooth", vol: 0.08 }); tone(f, t + d, i === 5 ? 0.9 : 0.18, { type: "triangle", vol: 0.2 }); }),
    win_applause: (t) => { for (let i = 0; i < 60; i++) noise(t + Math.random() * 1.6, 0.03, { f: 1500 + Math.random() * 2000, q: 1.5, vol: 0.25 }); bell(N.C6, t, 0.8, 0.12); },
    win_orgel: (t) => [N.E5, N.G5, N.C6, N.B5, N.G5, N.A5, N.C6].forEach((f, i) => bell(f, t + i * 0.17, 0.6, 0.15)),
    win_confetti: (t) => { noise(t, 0.12, { type: "highpass", f: 1500, vol: 0.6 }); tone(160, t, 0.12, { to: 60, vol: 0.5 }); for (let i = 0; i < 14; i++) tone(2000 + Math.random() * 2500, t + 0.1 + Math.random() * 0.8, 0.12, { vol: 0.06 }); },
    /* 5. DELULU 마음에 든다 (YES) */
    yes_whoosh: (t) => noise(t, 0.28, { f: 500, to: 4000, q: 2, vol: 0.4 }),
    yes_bloop: (t) => { tone(N.E5, t, 0.1, { vol: 0.25 }); tone(N.B5, t + 0.07, 0.18, { vol: 0.25 }); },
    yes_twinkle: (t) => { bell(N.E6, t, 0.4, 0.12); bell(N.G6, t + 0.06, 0.5, 0.1); },
    yes_kiss: (t) => { noise(t, 0.05, { f: 2500, q: 4, vol: 0.4 }); tone(1400, t + 0.02, 0.08, { to: 2200, vol: 0.1 }); },
    /* 6. DELULU 패스 (PASS) */
    no_whoosh: (t) => noise(t, 0.28, { f: 3500, to: 400, q: 2, vol: 0.35 }),
    no_thud: (t) => tone(140, t, 0.16, { to: 60, vol: 0.55 }),
    no_swish: (t) => noise(t, 0.18, { type: "highpass", f: 3000, vol: 0.18 }),
    no_down: (t) => { tone(N.B5, t, 0.09, { vol: 0.2 }); tone(N.E5, t + 0.07, 0.15, { vol: 0.2 }); },
    /* 7. DELULU 에피소드 선택 완료 */
    ep_harp: (t) => [N.C5, N.D5, N.E5, N.G5, N.A5, N.C6, N.E6].forEach((f, i) => tone(f, t + i * 0.05, 0.6, { type: "triangle", vol: 0.12 })),
    ep_softbell: (t) => { bell(N.C6, t, 1.2, 0.16); bell(N.G5, t + 0.12, 1.2, 0.12); },
    ep_magic: (t) => { tone(400, t, 0.6, { to: 1600, vol: 0.1 }); for (let i = 0; i < 8; i++) bell(1500 + Math.random() * 1500, t + 0.3 + i * 0.05, 0.3, 0.05); },
    /* 8. DELULU 최종 선택 공개 */
    reveal_dream: (t) => { [N.C4, N.E4, N.G4, N.B4].forEach((f) => tone(f, t, 2.2, { vol: 0.08, attack: 0.4, curve: "lin" })); for (let i = 0; i < 10; i++) bell(N.C6 * (1 + (i % 5) * 0.125), t + 0.4 + i * 0.12, 0.6, 0.05); },
    reveal_orgel: (t) => [N.C5, N.E5, N.G5, N.C6, N.G5, N.E6].forEach((f, i) => bell(f, t + i * 0.22, 0.9, 0.14)),
    reveal_fanfare: (t) => [[N.C5, 0], [N.C5, 0.12], [N.C5, 0.24], [N.G5, 0.4]].forEach(([f, d], i) => tone(f, t + d, i === 3 ? 1.0 : 0.1, { type: "triangle", vol: 0.28 })),
    /* 2차 후보: YES */
    yes_bubble: (t) => { tone(400, t, 0.09, { to: 1400, vol: 0.35 }); tone(900, t + 0.06, 0.08, { to: 2000, vol: 0.15 }); },
    yes_pluck: (t) => { tone(N.G5, t, 0.18, { type: "triangle", vol: 0.32 }); tone(N.C6, t + 0.07, 0.3, { type: "triangle", vol: 0.32 }); },
    yes_harp3: (t) => [N.E5, N.G5, N.C6].forEach((f, i) => tone(f, t + i * 0.045, 0.45, { type: "triangle", vol: 0.2 })),
    yes_air: (t) => { noise(t, 0.35, { f: 800, to: 5000, q: 0.7, vol: 0.18 }); bell(N.E6, t + 0.22, 0.4, 0.07); },
    yes_kalimba: (t) => { tone(N.C6, t, 0.35, { vol: 0.28 }); tone(N.C6 * 1.005, t, 0.35, { vol: 0.1 }); tone(N.E6, t + 0.09, 0.4, { vol: 0.22 }); },
    /* 2차 후보: PASS */
    no_knock: (t) => { noise(t, 0.05, { type: "lowpass", f: 900, vol: 0.5 }); tone(220, t, 0.07, { to: 150, vol: 0.3 }); },
    no_paper: (t) => { noise(t, 0.06, { type: "highpass", f: 2500, vol: 0.25 }); noise(t + 0.07, 0.08, { type: "highpass", f: 2000, vol: 0.18 }); },
    no_blip: (t) => tone(380, t, 0.14, { to: 210, vol: 0.3 }),
    no_air: (t) => noise(t, 0.3, { f: 3000, to: 600, q: 0.7, vol: 0.16 }),
    no_pluckdown: (t) => { tone(N.E5, t, 0.14, { type: "triangle", vol: 0.25 }); tone(N.C5, t + 0.07, 0.22, { type: "triangle", vol: 0.25 }); },
    /* 2차 후보: 에피소드 완료 */
    ep_musicbox: (t) => [N.C6, N.D5 * 2, N.E6, N.G6, N.E6 * 1.335].forEach((f, i) => bell(f, t + i * 0.11, 0.7, 0.08)),
    ep_bells3: (t) => [N.G5, N.C6, N.E6].forEach((f, i) => bell(f, t + i * 0.16, 1.1, 0.13)),
    ep_pad: (t) => { [N.C4, N.G4, N.E5].forEach((f) => tone(f, t, 1.4, { vol: 0.08, attack: 0.25, curve: "lin" })); bell(N.C6, t + 0.35, 1.2, 0.14); },
    ep_kalimba: (t) => [N.C5, N.E5, N.G5, N.C6, N.E6].forEach((f, i) => { tone(f, t + i * 0.08, 0.5, { vol: 0.2 }); tone(f * 1.006, t + i * 0.08, 0.5, { vol: 0.06 }); }),
    ep_marimba: (t) => { for (let i = 0; i < 8; i++) tone([N.C5, N.E5, N.G5, N.C6][i % 4], t + i * 0.05, 0.3, { type: "triangle", vol: 0.16 }); },
    /* 9. 오늘의 대결 투표 */
    vote_click: (t) => { tone(1000, t, 0.03, { type: "square", vol: 0.06 }); noise(t, 0.03, { f: 4000, q: 3, vol: 0.3 }); },
    vote_coin: (t) => { tone(N.B5, t, 0.08, { type: "square", vol: 0.08 }); tone(N.E6, t + 0.08, 0.3, { type: "square", vol: 0.08 }); },
    vote_bloop: (t) => tone(500, t, 0.15, { to: 1100, vol: 0.3 }),
  };
  window.pbSound = {
    list: Object.keys(S),
    play(name) {
      if (!S[name] || !ctx()) return;
      try {
        S[name](t0());
      } catch (e) {}
    },
  };
})();
