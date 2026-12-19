window.Traque = window.Traque || {};

(function () {
  const A = window.Traque.Audio;

  let ctx = null;
  let masterGain = null;
  let musicGain = null;
  let combatGain = null;
  let combatFilter = null;
  let ambienceGain = null;
  let noiseBuffer = null;

  let initialized = false;
  let musicEnabled = true;
  let masterMuted = false;
  let musicVolume = 0.7;

  let phase = 'MENU';
  let combatIntensity = 0;
  let stepIndex = 0;
  let stepAccum = 0;

  const SCALE_DARK = [73.42, 87.31, 98.00, 110.00, 116.54, 130.81, 146.83, 174.61];
  const SCALE_MID  = [146.83, 174.61, 196.00, 220.00, 233.08, 261.63, 293.66, 329.63];
  const SCALE_PHRY = [146.83, 155.56, 174.61, 196.00, 220.00, 233.08, 261.63, 293.66];

  const PHASE_CFG = {
    MENU:       { bpm: 76,  bassVol: 0.24, drumVol: 0.0,  arpVol: 0.14, droneVol: 0.18 },
    HIDE:       { bpm: 80,  bassVol: 0.28, drumVol: 0.14, arpVol: 0.16, droneVol: 0.20 },
    HUNT:       { bpm: 96,  bassVol: 0.34, drumVol: 0.28, arpVol: 0.20, droneVol: 0.18 },
    POLICE:     { bpm: 112, bassVol: 0.40, drumVol: 0.38, arpVol: 0.24, droneVol: 0.16 },
    INSURGENTS: { bpm: 120, bassVol: 0.44, drumVol: 0.46, arpVol: 0.28, droneVol: 0.18 },
    RAID:       { bpm: 130, bassVol: 0.50, drumVol: 0.56, arpVol: 0.32, droneVol: 0.20 }
  };

  function updateMasterGain() {
    if (!masterGain || !ctx) return;
    const target = (masterMuted || !musicEnabled) ? 0.0001 : Math.max(0.0001, 0.62 * musicVolume);
    masterGain.gain.setTargetAtTime(target, ctx.currentTime, 0.08);
  }

  function setMusicVolume(val) {
    musicVolume = Math.max(0, Math.min(1, Number(val)));
    updateMasterGain();
  }

  function init() {
    // Partage le MÊME AudioContext et compresseur que audio.js (aucun conflit navigateur)
    const shared = A.getContext();
    const comp = A.getCompressor();
    if (!shared || !comp) return;
    if (initialized) {
      if (shared.state === 'suspended') shared.resume().catch(function () {});
      return;
    }
    ctx = shared;

    masterGain = ctx.createGain();
    masterGain.gain.value = (masterMuted || !musicEnabled) ? 0.0001 : Math.max(0.0001, 0.62 * musicVolume);
    masterGain.connect(comp);

    musicGain = ctx.createGain();
    musicGain.gain.value = 0.72;
    musicGain.connect(masterGain);

    combatFilter = ctx.createBiquadFilter();
    combatFilter.type = 'lowpass';
    combatFilter.frequency.value = 460;
    combatFilter.Q.value = 1.4;
    combatGain = ctx.createGain();
    combatGain.gain.value = 0.0001;
    combatFilter.connect(combatGain);
    combatGain.connect(masterGain);

    const len = ctx.sampleRate * 2.0;
    noiseBuffer = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;

    ambienceGain = ctx.createGain();
    ambienceGain.gain.value = 0.16;
    const ambSrc = ctx.createBufferSource();
    ambSrc.buffer = noiseBuffer;
    ambSrc.loop = true;
    const ambFilter = ctx.createBiquadFilter();
    ambFilter.type = 'lowpass';
    ambFilter.frequency.value = 280;
    ambSrc.connect(ambFilter);
    ambFilter.connect(ambienceGain);
    ambienceGain.connect(masterGain);
    ambSrc.start();

    const droneOsc1 = ctx.createOscillator();
    const droneOsc2 = ctx.createOscillator();
    droneOsc1.type = 'sawtooth';
    droneOsc2.type = 'triangle';
    droneOsc1.frequency.value = 36.71;
    droneOsc2.frequency.value = 55.00;
    const droneFilter = ctx.createBiquadFilter();
    droneFilter.type = 'lowpass';
    droneFilter.frequency.value = 175;
    const droneG = ctx.createGain();
    droneG.gain.value = 0.22;
    droneOsc1.connect(droneFilter);
    droneOsc2.connect(droneFilter);
    droneFilter.connect(droneG);
    droneG.connect(musicGain);
    droneOsc1.start();
    droneOsc2.start();

    initialized = true;
  }

  function playKick(dest, vol, heavy) {
    if (!ctx) return;
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(heavy ? 132 : 112, t);
    osc.frequency.exponentialRampToValueAtTime(34, t + (heavy ? 0.18 : 0.13));
    g.gain.setValueAtTime(Math.max(0.0002, vol), t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + (heavy ? 0.22 : 0.16));
    osc.connect(g); g.connect(dest);
    osc.start(t); osc.stop(t + 0.24);
  }

  function playSnare(dest, vol) {
    if (!ctx || !noiseBuffer) return;
    const t = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = noiseBuffer;
    const filt = ctx.createBiquadFilter();
    filt.type = 'bandpass'; filt.frequency.value = 1650;
    const g = ctx.createGain();
    g.gain.setValueAtTime(Math.max(0.0002, vol), t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.12);
    src.connect(filt); filt.connect(g); g.connect(dest);
    src.start(t); src.stop(t + 0.14);
  }

  function playHat(dest, vol, open) {
    if (!ctx || !noiseBuffer) return;
    const t = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = noiseBuffer;
    const filt = ctx.createBiquadFilter();
    filt.type = 'highpass'; filt.frequency.value = 6200;
    const g = ctx.createGain();
    g.gain.setValueAtTime(Math.max(0.0002, vol), t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + (open ? 0.08 : 0.032));
    src.connect(filt); filt.connect(g); g.connect(dest);
    src.start(t); src.stop(t + 0.09);
  }

  function playBassNote(dest, freq, dur, vol, gritty) {
    if (!ctx) return;
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    osc.type = gritty ? 'sawtooth' : 'triangle';
    osc.frequency.setValueAtTime(freq, t);
    const filt = ctx.createBiquadFilter();
    filt.type = 'lowpass';
    filt.frequency.setValueAtTime(gritty ? 780 : 380, t);
    filt.frequency.exponentialRampToValueAtTime(140, t + dur);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(Math.max(0.0002, vol), t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(filt); filt.connect(g); g.connect(dest);
    osc.start(t); osc.stop(t + dur + 0.03);
  }

  function playArpNote(dest, freq, dur, vol, type) {
    if (!ctx) return;
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, t);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(Math.max(0.0002, vol), t + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(g); g.connect(dest);
    osc.start(t); osc.stop(t + dur + 0.03);
  }

  function triggerStep(step) {
    const cfg = PHASE_CFG[phase] || PHASE_CFG.HIDE;
    const s = step % 16;
    const isRaid = phase === 'RAID';
    const isInsurg = phase === 'INSURGENTS';
    const isPolice = phase === 'POLICE';
    const isHunt = phase === 'HUNT';
    const scale = (isInsurg || isRaid) ? SCALE_PHRY : SCALE_MID;

    if (s % 4 === 0 && (isHunt || isPolice || isInsurg || isRaid)) {
      playKick(musicGain, cfg.drumVol * 0.95, isRaid || isInsurg);
    }
    if (isRaid && (s === 2 || s === 6 || s === 10 || s === 14)) {
      playKick(musicGain, cfg.drumVol * 0.52, false);
    }
    if ((s === 4 || s === 12) && (isPolice || isInsurg || isRaid)) {
      playSnare(musicGain, cfg.drumVol * 0.7);
    }
    if (isHunt || isPolice || isInsurg || isRaid) {
      if (s % 2 === 1) playHat(musicGain, cfg.drumVol * 0.28, s === 15);
    }

    const bassPattern = [0, 0, 0, 3, 4, 4, 1, 2];
    if (s % 2 === 0) {
      const bNote = SCALE_DARK[bassPattern[(s / 2) % bassPattern.length]];
      playBassNote(musicGain, bNote, isRaid ? 0.16 : 0.28, cfg.bassVol * 0.72, isInsurg || isRaid);
    }

    if (phase === 'MENU' || phase === 'HIDE') {
      if (s === 0) playArpNote(musicGain, SCALE_MID[0], 1.4, cfg.arpVol * 0.9, 'sine');
      if (s === 6) playArpNote(musicGain, SCALE_MID[4], 1.1, cfg.arpVol * 0.68, 'triangle');
      if (s === 10) playArpNote(musicGain, SCALE_MID[3], 1.2, cfg.arpVol * 0.75, 'sine');
    } else if (s % 2 === 0) {
      const arpSeq = [0, 3, 2, 4, 1, 5, 3, 2];
      const f = scale[arpSeq[(s / 2) % arpSeq.length]] * (isRaid ? 2 : 1);
      playArpNote(musicGain, f, isRaid ? 0.14 : 0.24, cfg.arpVol * 0.55, isRaid || isInsurg ? 'sawtooth' : 'triangle');
    }

    if (combatIntensity > 0.06 && combatFilter) {
      const ci = combatIntensity;
      if (s % 2 === 0) playKick(combatFilter, 0.44 * ci, true);
      if (s === 4 || s === 12 || (ci > 0.65 && s === 14)) playSnare(combatFilter, 0.36 * ci);
      playHat(combatFilter, (s % 2 === 0 ? 0.12 : 0.18) * ci, s === 7 || s === 15);
      const ostSeq = [0, 0, 1, 0, 4, 0, 3, 1, 0, 0, 1, 0, 5, 4, 3, 1];
      playBassNote(combatFilter, SCALE_PHRY[ostSeq[s]] * (s % 4 === 2 ? 1.0 : 0.5), 0.11, 0.36 * ci, true);
    }
  }

  function setPhase(newPhase) {
    if (newPhase && PHASE_CFG[newPhase]) phase = newPhase;
  }

  function notifyCombat(amount) {
    combatIntensity = Math.min(1.0, combatIntensity + (amount !== undefined ? amount : 0.35));
  }

  function update(dt) {
    if (!initialized || !ctx || ctx.state !== 'running') return;
    if (masterMuted || !musicEnabled) return;

    combatIntensity = Math.max(0, combatIntensity - dt * 0.15);
    if (combatGain && combatFilter) {
      combatGain.gain.setTargetAtTime(0.0001 + combatIntensity * 0.78, ctx.currentTime, 0.10);
      combatFilter.frequency.setTargetAtTime(420 + combatIntensity * 2800, ctx.currentTime, 0.12);
    }

    const cfg = PHASE_CFG[phase] || PHASE_CFG.HIDE;
    const effectiveBpm = cfg.bpm + combatIntensity * 12;
    const stepDur = 60 / effectiveBpm / 4;
    stepAccum += dt;
    while (stepAccum >= stepDur) {
      stepAccum -= stepDur;
      triggerStep(stepIndex++);
    }
  }

  function setMusicEnabled(val) {
    musicEnabled = !!val;
    if (musicEnabled && !initialized) init();
    updateMasterGain();
    return musicEnabled;
  }

  function isMusicEnabled() {
    return musicEnabled;
  }

  function setMasterMuted(val) {
    masterMuted = !!val;
    updateMasterGain();
  }

  window.Traque.Music = {
    init: init,
    setPhase: setPhase,
    notifyCombat: notifyCombat,
    update: update,
    setMusicEnabled: setMusicEnabled,
    setMusicVolume: setMusicVolume,
    isMusicEnabled: isMusicEnabled,
    setMasterMuted: setMasterMuted
  };
})();
