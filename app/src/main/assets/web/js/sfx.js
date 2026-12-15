window.APEX_SFX = (() => {
  let ctx = null;
  function getCtx() {
    if (!APEX_STORAGE.get().soundOn) return null;
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) ctx = new AC();
    }
    if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {});
    return ctx;
  }

  function tone(freq, dur, type = 'sine', gainVal = 0.08, delay = 0) {
    const c = getCtx();
    if (!c) return;
    try {
      const osc = c.createOscillator();
      const g = c.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, c.currentTime + delay);
      g.gain.setValueAtTime(0.001, c.currentTime + delay);
      g.gain.exponentialRampToValueAtTime(gainVal, c.currentTime + delay + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + delay + dur);
      osc.connect(g);
      g.connect(c.destination);
      osc.start(c.currentTime + delay);
      osc.stop(c.currentTime + delay + dur + 0.02);
    } catch (_) {}
  }

  return {
    click() { tone(520, 0.06, 'triangle', 0.04); },
    slam() {
      tone(92, 0.22, 'sawtooth', 0.12, 0);
      tone(58, 0.28, 'sine', 0.16, 0.02);
    },
    riser() {
      const c = getCtx();
      if (!c) return;
      try {
        const osc = c.createOscillator();
        const g = c.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(140, c.currentTime);
        osc.frequency.exponentialRampToValueAtTime(620, c.currentTime + 0.55);
        g.gain.setValueAtTime(0.01, c.currentTime);
        g.gain.exponentialRampToValueAtTime(0.09, c.currentTime + 0.5);
        g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + 0.62);
        osc.connect(g); g.connect(c.destination);
        osc.start(); osc.stop(c.currentTime + 0.65);
      } catch (_) {}
    },
    walkoutBurst(isMega) {
      tone(261.6, 0.45, 'triangle', 0.11, 0);
      tone(329.6, 0.45, 'triangle', 0.10, 0.06);
      tone(392.0, 0.55, 'triangle', 0.11, 0.12);
      tone(523.25, 0.75, 'sawtooth', isMega ? 0.12 : 0.08, 0.18);
      if (isMega) {
        tone(659.25, 0.85, 'triangle', 0.10, 0.26);
        tone(783.99, 0.95, 'sine', 0.12, 0.34);
      }
    },
    goal() {
      tone(440, 0.18, 'triangle', 0.10, 0);
      tone(554.37, 0.22, 'triangle', 0.11, 0.10);
      tone(659.25, 0.45, 'sawtooth', 0.10, 0.20);
    },
    whistle() {
      tone(2650, 0.28, 'sine', 0.06, 0);
      tone(2720, 0.18, 'sine', 0.05, 0.32);
    }
  };
})();
