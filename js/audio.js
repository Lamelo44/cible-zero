window.Traque = window.Traque || {};

(function () {
  let ctx = null;
  let masterOut = null;
  let compressor = null;
  let analyser = null;
  let noiseBuffer = null;
  let muted = false;
  let sfxVolume = 0.9;
  let frVoice = null;
  let rmsData = null;

  function loadFrVoice() {
    if (!window.speechSynthesis) return;
    try {
      const voices = window.speechSynthesis.getVoices();
      if (!voices || !voices.length) return;
      frVoice = voices.find(function (v) { return v.lang && v.lang.toLowerCase().startsWith('fr'); }) || null;
    } catch (e) {
      frVoice = null;
    }
  }
  if (window.speechSynthesis) {
    loadFrVoice();
    try {
      window.speechSynthesis.onvoiceschanged = loadFrVoice;
    } catch (e) {}
  }

  function ensureCtx() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      try {
        ctx = new AC();
      } catch (e) {
        return null;
      }
      // Bus maître puissant avec compresseur propre (aucune saturation)
      compressor = ctx.createDynamicsCompressor();
      compressor.threshold.value = -10;
      compressor.knee.value = 14;
      compressor.ratio.value = 4;
      compressor.attack.value = 0.003;
      compressor.release.value = 0.12;

      masterOut = ctx.createGain();
      masterOut.gain.value = muted ? 0.0001 : (1.45 * sfxVolume);

      analyser = ctx.createAnalyser();
      analyser.fftSize = 256;
      rmsData = new Uint8Array(analyser.frequencyBinCount);

      compressor.connect(masterOut);
      masterOut.connect(analyser);
      analyser.connect(ctx.destination);
    }
    if (ctx.state === 'suspended') {
      ctx.resume().catch(function () {});
    }
    if (!noiseBuffer && ctx) {
      const len = ctx.sampleRate * 1.5;
      noiseBuffer = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = noiseBuffer.getChannelData(0);
      for (let i = 0; i < len; i++) {
        data[i] = Math.random() * 2 - 1;
      }
    }
    return ctx;
  }

  // Déverrouillage automatique dès le tout premier geste utilisateur
  function globalUnlock() {
    ensureCtx();
  }
  try {
    window.addEventListener('pointerdown', globalUnlock, { passive: true });
    window.addEventListener('keydown', globalUnlock, { passive: true });
    window.addEventListener('click', globalUnlock, { passive: true });
  } catch (e) {}

  function getContext() {
    return ensureCtx();
  }

  function getCompressor() {
    ensureCtx();
    return compressor;
  }

  function getDebugRms() {
    if (!analyser || !rmsData || !ctx) {
      return { state: ctx ? ctx.state : 'none', rms: 0, peak: 0 };
    }
    analyser.getByteTimeDomainData(rmsData);
    let sum = 0;
    let peak = 0;
    for (let i = 0; i < rmsData.length; i++) {
      const v = (rmsData[i] - 128) / 128;
      sum += v * v;
      if (Math.abs(v) > peak) peak = Math.abs(v);
    }
    return {
      state: ctx.state,
      rms: Number(Math.sqrt(sum / rmsData.length).toFixed(4)),
      peak: Number(peak.toFixed(4))
    };
  }

  function unlock() {
    return ensureCtx();
  }

  function setMuted(val) {
    muted = !!val;
    if (masterOut && ctx) {
      masterOut.gain.setTargetAtTime(muted ? 0.0001 : Math.max(0.0001, 1.45 * sfxVolume), ctx.currentTime, 0.04);
    }
    if (muted && window.speechSynthesis) {
      try { window.speechSynthesis.cancel(); } catch (e) {}
    } else if (!muted) {
      playTestBeep();
    }
    return muted;
  }

  function setSfxVolume(val) {
    sfxVolume = Math.max(0, Math.min(1, Number(val)));
    if (masterOut && ctx && !muted) {
      masterOut.gain.setTargetAtTime(Math.max(0.0001, 1.45 * sfxVolume), ctx.currentTime, 0.04);
    }
  }

  function isMuted() {
    return muted;
  }

  function playTestBeep() {
    playTone(880, 1180, 0.08, 'triangle', 0.28);
  }

  function speakRadio(text) {
    if (muted) return;
    if (window.Traque.Voice && window.Traque.Voice.speakHuman) {
      window.Traque.Voice.speakHuman(text, { radio: true, gender: 'female', priority: true, rate: 1.02, volume: 0.94 });
      return;
    }
    if (!window.speechSynthesis) return;
    try {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = 'fr-FR';
      if (frVoice) u.voice = frVoice;
      u.rate = 1.02;
      u.pitch = 1.0;
      u.volume = 0.9;
      window.speechSynthesis.speak(u);
    } catch (e) {}
  }

  function playNoise(duration, filterFreq, filterType, gainPeak, startTime, endFreq, qVal) {
    if (muted) return;
    const c = ensureCtx();
    if (!c || !compressor || !noiseBuffer) return;
    const t = startTime || c.currentTime;
    const dur = Math.max(0.015, duration);
    const src = c.createBufferSource();
    src.buffer = noiseBuffer;
    const filter = c.createBiquadFilter();
    filter.type = filterType || 'bandpass';
    filter.frequency.setValueAtTime(Math.max(30, filterFreq || 1000), t);
    if (endFreq && endFreq !== filterFreq) {
      filter.frequency.exponentialRampToValueAtTime(Math.max(30, endFreq), t + dur);
    }
    if (qVal) filter.Q.setValueAtTime(qVal, t);
    const gain = c.createGain();
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.linearRampToValueAtTime(Math.max(0.0002, gainPeak), t + 0.005);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(compressor);
    src.start(t);
    src.stop(t + dur + 0.02);
  }

  function playTone(freq, endFreq, duration, type, gainPeak, startTime) {
    if (muted) return;
    const c = ensureCtx();
    if (!c || !compressor) return;
    const t = startTime || c.currentTime;
    const dur = Math.max(0.015, duration);
    const osc = c.createOscillator();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(Math.max(20, freq), t);
    if (endFreq && endFreq !== freq) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), t + dur);
    }
    const gain = c.createGain();
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.linearRampToValueAtTime(Math.max(0.0002, gainPeak), t + 0.007);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(gain);
    gain.connect(compressor);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  }

  function playRadioSquelch(startTime) {
    const c = ensureCtx();
    if (!c) return;
    const t = startTime || c.currentTime;
    playNoise(0.11, 2200, 'bandpass', 0.34, t, 1700, 2.2);
    playTone(1580, 1220, 0.055, 'square', 0.14, t + 0.01);
  }

  function playShellCasing(vol) {
    const c = ensureCtx();
    if (!c) return;
    const t = c.currentTime + 0.18 + Math.random() * 0.1;
    playTone(3850 + Math.random() * 850, 2950, 0.032, 'sine', 0.095 * vol, t);
    playTone(3420 + Math.random() * 600, 2650, 0.026, 'sine', 0.065 * vol, t + 0.06);
  }

  // === 1. ARMES & COMBAT (FORTS, PERCUTANTS, DISTINCTS) ===
  function playGunshot(faction, distanceFactor) {
    const c = ensureCtx();
    if (!c) return;
    const vol = Math.max(0.24, Math.min(1.0, distanceFactor === undefined ? 1 : distanceFactor));
    const t = c.currentTime;
    if (faction === 'POLICE') {
      playNoise(0.12, 1650, 'bandpass', 0.72 * vol, t, 880, 0.8);
      playTone(255, 58, 0.11, 'triangle', 0.62 * vol, t);
      playTone(940, 420, 0.03, 'square', 0.18 * vol, t + 0.02);
      playNoise(0.24, 720, 'lowpass', 0.24 * vol, t + 0.08);
      playShellCasing(vol);
    } else if (faction === 'CRIMINAL') {
      playNoise(0.095, 1850, 'bandpass', 0.66 * vol, t, 960, 0.8);
      playTone(198, 52, 0.085, 'sawtooth', 0.54 * vol, t);
      playTone(1240, 720, 0.024, 'square', 0.15 * vol, t + 0.018);
      playNoise(0.20, 680, 'lowpass', 0.20 * vol, t + 0.07);
      playShellCasing(vol * 0.9);
    } else if (faction === 'INSURGENT') {
      playNoise(0.20, 920, 'lowpass', 0.92 * vol, t, 360);
      playTone(168, 32, 0.20, 'sawtooth', 0.76 * vol, t);
      playNoise(0.12, 2100, 'highpass', 0.34 * vol, t);
      playNoise(0.32, 520, 'lowpass', 0.28 * vol, t + 0.09);
      playShellCasing(vol);
    } else {
      playNoise(0.14, 1380, 'bandpass', 0.86 * vol, t, 620, 0.8);
      playTone(275, 46, 0.13, 'triangle', 0.74 * vol, t);
      playNoise(0.08, 2600, 'highpass', 0.30 * vol, t);
      playNoise(0.26, 660, 'lowpass', 0.24 * vol, t + 0.08);
      playShellCasing(vol);
    }
  }

  function playBulletImpact(surface, distanceFactor) {
    const vol = Math.max(0.16, Math.min(1, distanceFactor === undefined ? 0.7 : distanceFactor));
    const c = ensureCtx();
    if (!c) return;
    const t = c.currentTime;
    playNoise(0.065, 1650, 'bandpass', 0.34 * vol, t, 520);
    if (Math.random() < 0.45) {
      playTone(2400 + Math.random() * 800, 950, 0.11, 'sine', 0.16 * vol, t);
    }
  }

  function playBulletWhiz() {
    const c = ensureCtx();
    if (!c) return;
    const t = c.currentTime;
    playNoise(0.13, 3200, 'bandpass', 0.46, t, 620, 3.6);
    playTone(1350, 380, 0.10, 'sine', 0.22, t);
  }

  function playHitMarker(killed, armored) {
    const c = ensureCtx();
    if (!c) return;
    const t = c.currentTime;
    if (killed) {
      playTone(620, 120, 0.16, 'triangle', 0.48, t);
      playTone(1480, 920, 0.06, 'square', 0.28, t);
    } else if (armored) {
      playTone(1120, 620, 0.055, 'square', 0.28, t);
    } else {
      playTone(1680, 1080, 0.04, 'triangle', 0.32, t);
    }
  }

  function playDryFire() {
    playTone(1420, 920, 0.032, 'square', 0.28);
  }

  function playReload() {
    const c = ensureCtx();
    if (!c) return;
    const t = c.currentTime;
    playTone(540, 320, 0.055, 'square', 0.26, t);
    playTone(240, 120, 0.085, 'triangle', 0.36, t + 0.42);
    playNoise(0.06, 1100, 'bandpass', 0.24, t + 0.42);
    playTone(760, 1120, 0.065, 'sawtooth', 0.24, t + 0.86);
    playTone(1040, 580, 0.06, 'square', 0.22, t + 0.94);
  }

  function playHit(armored, distFactor) {
    const vol = Math.max(0.18, Math.min(1, distFactor === undefined ? 0.85 : distFactor));
    if (armored) {
      playTone(740, 240, 0.08, 'square', 0.32 * vol);
    } else {
      playNoise(0.085, 650, 'lowpass', 0.44 * vol);
      playTone(148, 68, 0.08, 'triangle', 0.34 * vol);
    }
  }

  function playDeathGore(isPlayer) {
    const c = ensureCtx();
    if (!c) return;
    const t = c.currentTime;
    const vol = isPlayer ? 1.0 : 0.82;
    playTone(125, 28, 0.48, 'sawtooth', 0.62 * vol, t);
    playNoise(0.36, 420, 'lowpass', 0.72 * vol, t);
    playNoise(0.26, 1360, 'bandpass', 0.46 * vol, t + 0.03);
    playNoise(0.22, 880, 'bandpass', 0.32 * vol, t + 0.14);
    if (isPlayer) {
      playTone(2250, 1750, 1.4, 'sine', 0.12, t + 0.06);
    }
  }

  // === 2. ARRIVÉES DE FACTIONS & PHASES ===
  let activeEngine = null;
  const ENGINE_PROFILES = {
    CRIMINAL:  { baseHz: 50, h2: 1.5, lfoHz: 19, cutoff: 260, gain: 0.44, turbo: 0 },
    POLICE:    { baseHz: 68, h2: 2.0, lfoHz: 26, cutoff: 380, gain: 0.42, turbo: 0.045 },
    INSURGENT: { baseHz: 43, h2: 1.5, lfoHz: 15, cutoff: 290, gain: 0.48, turbo: 0 },
    RAID:      { baseHz: 37, h2: 1.5, lfoHz: 13, cutoff: 230, gain: 0.52, turbo: 0.065 },
    HELI:      { baseHz: 29, h2: 2.0, lfoHz: 11.5, cutoff: 340, gain: 0.56, turbo: 0.08 }
  };

  function playRappelZip() {
    const c = ensureCtx();
    if (!c || !compressor) return;
    const t = c.currentTime;
    playNoise(0.46, 1800, 'bandpass', 0.34, t, 520, 2.1);
    playTone(1320, 740, 0.12, 'triangle', 0.14, t + 0.34);
  }

  function stopVehicleEngine(withAirBrake) {
    if (activeEngine && ctx) {
      const eng = activeEngine;
      activeEngine = null;
      const t = ctx.currentTime;
      try {
        eng.osc1.frequency.setTargetAtTime(Math.max(18, eng.osc1.frequency.value * 0.55), t, 0.08);
        eng.osc2.frequency.setTargetAtTime(Math.max(24, eng.osc2.frequency.value * 0.55), t, 0.08);
        eng.subOsc.frequency.setTargetAtTime(Math.max(12, eng.subOsc.frequency.value * 0.55), t, 0.08);
        eng.masterGain.gain.cancelScheduledValues(t);
        eng.masterGain.gain.setTargetAtTime(0.0001, t, 0.09);
      } catch (e) {}
      setTimeout(function () {
        try {
          eng.osc1.stop(); eng.osc2.stop(); eng.subOsc.stop(); eng.lfo.stop();
          eng.noiseSrc.stop();
          if (eng.turboOsc) eng.turboOsc.stop();
          eng.masterGain.disconnect();
        } catch (e) {}
      }, 380);
    } else {
      activeEngine = null;
    }
    if (withAirBrake) {
      const c = ensureCtx();
      if (c) {
        const t = c.currentTime;
        playNoise(0.42, 2600, 'highpass', 0.36, t, 950);
        playTone(165, 58, 0.16, 'triangle', 0.24, t);
      }
    }
  }

  function startVehicleEngine(profile) {
    const c = ensureCtx();
    if (!c || !compressor) return;
    stopVehicleEngine(false);
    const key = ENGINE_PROFILES[profile] ? profile : 'CRIMINAL';
    const spec = ENGINE_PROFILES[key];
    const t = c.currentTime;

    const filter = c.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = spec.cutoff;
    filter.Q.value = 3.2;

    const masterGain = c.createGain();
    masterGain.gain.setValueAtTime(0.0001, t);
    masterGain.gain.linearRampToValueAtTime(spec.gain * 0.55, t + 0.18);

    const osc1 = c.createOscillator();
    osc1.type = 'sawtooth';
    osc1.frequency.value = spec.baseHz;

    const osc2 = c.createOscillator();
    osc2.type = 'triangle';
    osc2.frequency.value = spec.baseHz * spec.h2;

    const subOsc = c.createOscillator();
    subOsc.type = 'sine';
    subOsc.frequency.value = spec.baseHz * 0.5;

    const lfo = c.createOscillator();
    lfo.type = 'sine';
    lfo.frequency.value = spec.lfoHz;
    const lfoGain = c.createGain();
    lfoGain.gain.value = 55;
    lfo.connect(lfoGain);
    lfoGain.connect(filter.frequency);

    const osc1G = c.createGain(); osc1G.gain.value = 0.55;
    const osc2G = c.createGain(); osc2G.gain.value = 0.32;
    const subG  = c.createGain(); subG.gain.value = 0.62;
    osc1.connect(osc1G); osc1G.connect(filter);
    osc2.connect(osc2G); osc2G.connect(filter);
    subOsc.connect(subG); subG.connect(filter);
    filter.connect(masterGain);

    const noiseSrc = c.createBufferSource();
    noiseSrc.buffer = noiseBuffer;
    noiseSrc.loop = true;
    const noiseFilter = c.createBiquadFilter();
    noiseFilter.type = 'bandpass';
    noiseFilter.frequency.value = 340;
    noiseFilter.Q.value = 1.1;
    const noiseGain = c.createGain();
    noiseGain.gain.value = 0.14;
    noiseSrc.connect(noiseFilter);
    noiseFilter.connect(noiseGain);
    noiseGain.connect(masterGain);

    let turboOsc = null;
    let turboGain = null;
    if (spec.turbo > 0) {
      turboOsc = c.createOscillator();
      turboOsc.type = 'sine';
      turboOsc.frequency.value = 950;
      turboGain = c.createGain();
      turboGain.gain.value = spec.turbo;
      turboOsc.connect(turboGain);
      turboGain.connect(masterGain);
      turboOsc.start(t);
    }

    masterGain.connect(compressor);
    osc1.start(t);
    osc2.start(t);
    subOsc.start(t);
    lfo.start(t);
    noiseSrc.start(t);

    activeEngine = {
      osc1, osc2, subOsc, lfo, lfoGain,
      turboOsc, turboGain,
      noiseSrc, noiseFilter, noiseGain,
      filter, masterGain,
      profile: key,
      spec: spec
    };
  }

  function updateVehicleEngine(rpm, load) {
    if (!activeEngine || !ctx) return;
    const r = Math.max(0.55, Math.min(1.65, rpm === undefined ? 1.0 : rpm));
    const ld = Math.max(0.12, Math.min(1.0, load === undefined ? 0.65 : load));
    const s = activeEngine.spec;
    const t = ctx.currentTime;
    try {
      activeEngine.osc1.frequency.setTargetAtTime(s.baseHz * r, t, 0.06);
      activeEngine.osc2.frequency.setTargetAtTime(s.baseHz * s.h2 * r, t, 0.06);
      activeEngine.subOsc.frequency.setTargetAtTime(s.baseHz * 0.5 * r, t, 0.06);
      activeEngine.lfo.frequency.setTargetAtTime(s.lfoHz * (0.75 + r * 0.45), t, 0.06);
      activeEngine.filter.frequency.setTargetAtTime(s.cutoff * (0.7 + r * 0.9), t, 0.06);
      activeEngine.noiseGain.gain.setTargetAtTime(0.08 + ld * 0.14, t, 0.06);
      if (activeEngine.turboOsc && activeEngine.turboGain) {
        activeEngine.turboOsc.frequency.setTargetAtTime(760 + r * 540, t, 0.06);
        activeEngine.turboGain.gain.setTargetAtTime(s.turbo * (0.45 + ld * 0.75), t, 0.06);
      }
      activeEngine.masterGain.gain.setTargetAtTime(s.gain * (0.35 + ld * 0.65), t, 0.06);
    } catch (e) {}
  }

  function playVanEnginePulse(rpm) {
    const c = ensureCtx();
    if (!c) return;
    const t = c.currentTime;
    const r = Math.max(0.6, Math.min(1.35, rpm === undefined ? 1.0 : rpm));
    playTone(52 * r, 46 * r, 0.42, 'sawtooth', 0.17, t);
    playTone(104 * r, 92 * r, 0.34, 'triangle', 0.09, t);
    playNoise(0.36, 175 * r, 'lowpass', 0.13, t);
  }

  function playTireScreech() {
    const c = ensureCtx();
    if (!c) return;
    const t = c.currentTime;
    playNoise(0.72, 2350, 'bandpass', 0.34, t, 1600, 6.2);
    playNoise(0.62, 1850, 'bandpass', 0.24, t + 0.08, 1250, 5.4);
    playNoise(0.36, 110, 'lowpass', 0.30, t + 0.12, 42);
  }

  function playVanDoorsOpen() {
    const c = ensureCtx();
    if (!c) return;
    const t = c.currentTime;
    playTone(880, 520, 0.055, 'square', 0.28, t);
    playNoise(0.08, 1800, 'bandpass', 0.22, t + 0.04, 900);
    playTone(420, 610, 0.24, 'sawtooth', 0.11, t + 0.10);
    playNoise(0.18, 340, 'lowpass', 0.42, t + 0.32, 95);
    playTone(95, 38, 0.18, 'triangle', 0.36, t + 0.32);
    playNoise(0.16, 300, 'lowpass', 0.36, t + 0.46, 88);
    playTone(88, 36, 0.16, 'triangle', 0.32, t + 0.46);
  }

  function playWeaponCock() {
    const c = ensureCtx();
    if (!c) return;
    const t = c.currentTime;
    playTone(1180, 740, 0.036, 'square', 0.22, t);
    playNoise(0.045, 2200, 'highpass', 0.20, t);
    playTone(840, 1260, 0.042, 'triangle', 0.24, t + 0.075);
  }

  function playHuntStart() {
    const c = ensureCtx();
    if (!c) return;
    const t = c.currentTime;
    playNoise(0.20, 920, 'bandpass', 0.52, t, 360);
    playTone(98, 42, 0.58, 'sawtooth', 0.56, t + 0.14);
    playRadioSquelch(t + 0.25);
    setTimeout(function () { speakRadio('Attention… la traque commence.'); }, 260);
  }

  function playPoliceSiren() {
    const c = ensureCtx();
    if (!c) return;
    const t = c.currentTime;
    playNoise(0.45, 2350, 'bandpass', 0.38, t, 1750, 5.0);
    for (let i = 0; i < 4; i++) {
      const base = t + 0.25 + i * 0.72;
      playTone(435, 435, 0.34, 'triangle', 0.48, base);
      playTone(870, 870, 0.34, 'sine', 0.18, base);
      playTone(580, 580, 0.34, 'triangle', 0.44, base + 0.36);
      playTone(1160, 1160, 0.34, 'sine', 0.16, base + 0.36);
    }
    playRadioSquelch(t + 0.22);
    setTimeout(function () { speakRadio('À toutes les unités… la Police Nationale est sur place !'); }, 350);
  }

  function playInsurgentAlert() {
    const c = ensureCtx();
    if (!c) return;
    const t = c.currentTime;
    playNoise(0.58, 420, 'lowpass', 0.78, t, 95);
    playTone(110, 32, 0.52, 'sawtooth', 0.64, t);
    playRadioSquelch(t + 0.22);
    playTone(340, 210, 0.25, 'sawtooth', 0.38, t + 0.28);
    playTone(340, 185, 0.32, 'sawtooth', 0.42, t + 0.56);
    setTimeout(function () { speakRadio('Alerte ! Des renforts insurgés entrent par l\'est !'); }, 340);
  }

  function playRaidDeploy() {
    const c = ensureCtx();
    if (!c) return;
    const t = c.currentTime;
    playTone(62, 48, 0.68, 'sawtooth', 0.48, t);
    playNoise(0.44, 3200, 'highpass', 0.36, t + 0.38, 1200);
    playTone(92, 68, 0.88, 'sawtooth', 0.56, t + 0.25);
    playTone(138, 102, 0.88, 'triangle', 0.48, t + 0.25);
    playRadioSquelch(t + 0.15);
    playTone(980, 1280, 0.09, 'sine', 0.32, t + 0.65);
    playTone(1280, 1580, 0.12, 'sine', 0.30, t + 0.76);
    setTimeout(function () { speakRadio('Code rouge… Intervention immédiate du RAID !'); }, 320);
  }

  function playCountdownTick(final) {
    playTone(final ? 1040 : 780, final ? 1040 : 740, final ? 0.16 : 0.075, 'sine', final ? 0.42 : 0.28);
  }

  // === 3. DISCRÉTION, GRENADES & UI ===
  function playFootstep(sprint, distanceFactor) {
    const vol = distanceFactor === undefined ? 1 : Math.max(0.1, Math.min(1, distanceFactor));
    playNoise(sprint ? 0.075 : 0.052, sprint ? 580 : 410, 'lowpass', (sprint ? 0.28 : 0.15) * vol);
  }

  function playHide(entering) {
    if (entering) {
      playTone(175, 90, 0.16, 'triangle', 0.36);
      playNoise(0.14, 620, 'lowpass', 0.24);
    } else {
      playTone(95, 185, 0.14, 'triangle', 0.32);
      playNoise(0.11, 820, 'lowpass', 0.22);
    }
  }

  function playSearchRustle() {
    playNoise(0.24, 1300, 'bandpass', 0.34, null, 720);
    playTone(320, 210, 0.09, 'triangle', 0.22);
  }

  function playFoundSting() {
    const c = ensureCtx();
    if (!c) return;
    const t = c.currentTime;
    playTone(233, 220, 0.48, 'sawtooth', 0.34, t);
    playTone(246, 220, 0.48, 'sawtooth', 0.30, t);
    playNoise(0.22, 1400, 'highpass', 0.28, t);
  }

  function playPebble() {
    const c = ensureCtx();
    if (!c) return;
    const t = c.currentTime;
    playTone(2050, 1320, 0.06, 'triangle', 0.36, t);
    playTone(1680, 990, 0.05, 'triangle', 0.24, t + 0.09);
  }

  function playHeartbeat(intensity) {
    const c = ensureCtx();
    if (!c) return;
    const v = 0.32 + 0.46 * Math.min(1, intensity || 0.5);
    const t = c.currentTime;
    playTone(62, 40, 0.15, 'sine', v, t);
    playTone(54, 36, 0.14, 'sine', v * 0.78, t + 0.19);
  }

  function playFlashbang() {
    const c = ensureCtx();
    if (!c) return;
    const t = c.currentTime;
    playNoise(0.42, 2200, 'highpass', 0.85, t);
    playTone(170, 36, 0.25, 'triangle', 0.68, t);
    playTone(3850, 3520, 0.9, 'sine', 0.12, t + 0.04);
  }

  function playSmoke() {
    const c = ensureCtx();
    if (!c) return;
    const t = c.currentTime;
    playTone(320, 180, 0.09, 'triangle', 0.34, t);
    playNoise(1.0, 1180, 'bandpass', 0.44, t + 0.05, 680);
  }

  function playPing() {
    const c = ensureCtx();
    if (!c) return;
    const t = c.currentTime;
    playTone(1040, 1380, 0.09, 'sine', 0.32, t);
    playTone(1380, 1380, 0.10, 'sine', 0.26, t + 0.09);
  }

  function playCrateTick() {
    playTone(1350, 980, 0.025, 'triangle', 0.16);
  }

  function playPttBeep(on) {
    playTone(on ? 1180 : 760, on ? 1480 : 540, 0.055, 'sine', 0.18);
  }

  function playPurchase() {
    const c = ensureCtx();
    if (!c) return;
    const t = c.currentTime;
    playTone(988, 1318, 0.08, 'triangle', 0.28, t);
    playTone(1318, 1760, 0.14, 'sine', 0.26, t + 0.07);
  }

  function playCrateOpen(rarity) {
    const c = ensureCtx();
    if (!c) return;
    const t = c.currentTime;
    playNoise(0.22, 1600, 'bandpass', 0.28, t, 3200);
    if (rarity === 'SECRET') {
      playTone(65, 38, 0.65, 'sine', 0.46, t);
      playTone(523, 784, 0.28, 'triangle', 0.30, t + 0.06);
      playTone(659, 988, 0.32, 'sine', 0.32, t + 0.16);
      playTone(784, 1175, 0.36, 'triangle', 0.34, t + 0.26);
      playTone(1046, 1568, 0.62, 'sine', 0.38, t + 0.38);
      playTone(1568, 2093, 0.55, 'sine', 0.22, t + 0.50);
    } else if (rarity === 'MYTHIC') {
      playTone(88, 42, 0.48, 'sawtooth', 0.36, t);
      playTone(330, 440, 0.24, 'sawtooth', 0.28, t + 0.08);
      playTone(440, 659, 0.28, 'triangle', 0.34, t + 0.19);
      playTone(659, 988, 0.52, 'sine', 0.40, t + 0.31);
    } else if (rarity === 'LEGENDARY') {
      playTone(392, 523, 0.22, 'triangle', 0.34, t + 0.08);
      playTone(523, 659, 0.24, 'triangle', 0.34, t + 0.20);
      playTone(784, 1046, 0.45, 'sine', 0.38, t + 0.32);
    } else if (rarity === 'EPIC') {
      playTone(440, 587, 0.22, 'triangle', 0.30, t + 0.08);
      playTone(659, 880, 0.36, 'sine', 0.32, t + 0.22);
    } else {
      playTone(523, 659, 0.22, 'triangle', 0.28, t + 0.10);
      playTone(659, 784, 0.28, 'sine', 0.26, t + 0.20);
    }
  }

  function playLevelUp() {
    const c = ensureCtx();
    if (!c) return;
    const t = c.currentTime;
    playTone(440, 440, 0.14, 'triangle', 0.30, t);
    playTone(554, 554, 0.14, 'triangle', 0.30, t + 0.11);
    playTone(659, 659, 0.16, 'triangle', 0.32, t + 0.22);
    playTone(880, 880, 0.48, 'sine', 0.36, t + 0.34);
  }

  function playUiClick() {
    playTone(920, 680, 0.045, 'triangle', 0.26);
  }

  function playBarricadeBuild(vol) {
    const c = ensureCtx();
    if (!c) return;
    const t = c.currentTime;
    const v = Math.max(0.15, Math.min(1.0, vol === undefined ? 0.85 : vol));
    playTone(135, 72, 0.09, 'triangle', 0.32 * v, t);
    playNoise(0.06, 950, 'bandpass', 0.20 * v, t + 0.01);
    playTone(165, 84, 0.09, 'triangle', 0.30 * v, t + 0.14);
    playTone(1180, 620, 0.04, 'square', 0.10 * v, t + 0.15);
    playNoise(0.05, 1600, 'highpass', 0.16 * v, t + 0.24);
  }

  function playWoodHit(vol) {
    const c = ensureCtx();
    if (!c) return;
    const t = c.currentTime;
    const v = Math.max(0.12, Math.min(1.0, vol === undefined ? 0.65 : vol));
    playNoise(0.065, 820, 'bandpass', 0.26 * v, t);
    playTone(190, 95, 0.055, 'triangle', 0.20 * v, t);
  }

  function playBarricadeBreak(vol) {
    const c = ensureCtx();
    if (!c) return;
    const t = c.currentTime;
    const v = Math.max(0.2, Math.min(1.0, vol === undefined ? 0.95 : vol));
    playNoise(0.26, 620, 'lowpass', 0.44 * v, t);
    playNoise(0.09, 1300, 'bandpass', 0.34 * v, t + 0.03);
    playNoise(0.08, 950, 'bandpass', 0.28 * v, t + 0.10);
    playTone(145, 52, 0.20, 'sawtooth', 0.22 * v, t);
  }

  function playBreachPlant(vol) {
    const c = ensureCtx();
    if (!c) return;
    const t = c.currentTime;
    const v = Math.max(0.18, Math.min(1.0, vol === undefined ? 0.8 : vol));
    playTone(1350, 1350, 0.075, 'sine', 0.24 * v, t);
    playTone(1850, 1850, 0.09, 'sine', 0.26 * v, t + 0.12);
    playTone(1850, 1850, 0.05, 'sine', 0.20 * v, t + 0.55);
    playTone(2100, 2100, 0.05, 'sine', 0.22 * v, t + 0.92);
    playTone(2350, 2350, 0.06, 'sine', 0.26 * v, t + 1.18);
  }

  function playBreachExplosion(vol) {
    const c = ensureCtx();
    if (!c) return;
    const t = c.currentTime;
    const v = Math.max(0.25, Math.min(1.0, vol === undefined ? 1.0 : vol));
    playTone(110, 28, 0.55, 'sine', 0.68 * v, t);
    playTone(185, 42, 0.32, 'sawtooth', 0.28 * v, t);
    playNoise(0.42, 480, 'lowpass', 0.62 * v, t);
    playNoise(0.22, 1450, 'bandpass', 0.36 * v, t + 0.04);
  }

  function playMatchEnd(playerWon) {
    const c = ensureCtx();
    if (!c) return;
    const t = c.currentTime;
    if (playerWon) {
      playTone(293.66, 293.66, 0.8, 'triangle', 0.34, t);
      playTone(369.99, 369.99, 0.8, 'triangle', 0.30, t + 0.12);
      playTone(440.00, 440.00, 1.1, 'triangle', 0.36, t + 0.24);
      playTone(587.33, 587.33, 1.3, 'sine', 0.34, t + 0.36);
    } else {
      playTone(146.83, 138.59, 0.9, 'sawtooth', 0.32, t);
      playTone(174.61, 155.56, 1.1, 'triangle', 0.30, t + 0.2);
      playTone(110.00, 92.50, 1.3, 'sawtooth', 0.34, t + 0.4);
    }
  }

  window.Traque.Audio = {
    unlock,
    getContext,
    getCompressor,
    getDebugRms,
    playTestBeep,
    setMuted,
    setSfxVolume,
    isMuted,
    speakRadio,
    playGunshot,
    playBulletImpact,
    playBulletWhiz,
    playHitMarker,
    playDryFire,
    playReload,
    playHit,
    playDeathGore,
    startVehicleEngine,
    updateVehicleEngine,
    stopVehicleEngine,
    playRappelZip,
    playVanEnginePulse,
    playTireScreech,
    playVanDoorsOpen,
    playWeaponCock,
    playHuntStart,
    playPoliceSiren,
    playInsurgentAlert,
    playRaidDeploy,
    playCountdownTick,
    playFootstep,
    playHide,
    playSearchRustle,
    playFoundSting,
    playPebble,
    playHeartbeat,
    playFlashbang,
    playSmoke,
    playPing,
    playUiClick,
    playPurchase,
    playCrateOpen,
    playCrateTick,
    playPttBeep,
    playLevelUp,
    playMatchEnd,
    playBarricadeBuild,
    playWoodHit,
    playBarricadeBreak,
    playBreachPlant,
    playBreachExplosion
  };
})();
