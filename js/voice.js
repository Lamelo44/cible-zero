window.Traque = window.Traque || {};

(function () {
  const A = window.Traque.Audio;

  let micStream = null;
  let micAnalyser = null;
  let micData = null;
  let micReady = false;
  let micUnavailable = false;
  let pttActive = false;
  let micLevel = 0;
  let voiceMuted = false;
  let preferredVoiceUri = 'AUTO';

  let cachedFrVoices = [];
  let cachedMaleVoices = [];
  let cachedFemaleVoices = [];

  const activeSpeakers = [];
  let botVoiceCooldown = 3.2;
  let lastVoiceRipple = 0;

  const FEMALE_NAMES = ['chloé', 'inès', 'léa', 'manon', 'camille', 'clara'];
  const FEMALE_VOICE_HINTS = ['denise', 'vivienne', 'brigitte', 'eloise', 'éloise', 'julie', 'amelie', 'amélie', 'hortense', 'celeste', 'céleste', 'coralie', 'josephine', 'joséphine', 'marie', 'audrey', 'female'];
  const MALE_VOICE_HINTS = ['henri', 'remy', 'rémy', 'alain', 'jerome', 'jérôme', 'claude', 'paul', 'thomas', 'yves', 'maurice', 'nicolas', 'antoine', 'male'];

  const QUICK_CALLOUTS = {
    SURVIVOR: [
      'Chut… bougez plus, y a quelqu\'un tout près !',
      'J\'me cache ici, faites pas de bruit.',
      'La Police arrive bientôt, on tient bon !',
      'Faites gaffe, coupez la course.'
    ],
    CRIMINAL: [
      'Allez, sortez… on sait que vous êtes là.',
      'Hé, par ici ! J\'ai entendu un truc bouger.',
      'Faites gaffe, les flics débarquent au sud !',
      'Vérifiez les casiers, ils sont planqués.'
    ],
    POLICE: [
      'Police ! Lâchez vos armes, tout de suite !',
      'Centrale, j\'ai besoin de renfort sur ma position.',
      'Attention, individu armé repéré devant !',
      'On progresse doucement, restez groupés.'
    ],
    INSURGENT: [
      'On les contourne par l\'est, maintenant !',
      'Je balance un fumigène, couvrez-moi !',
      'Tenez la brèche, personne passe !',
      'Là-bas, contact ! Ouvrez le feu !'
    ],
    RAID: [
      'RAID ! Personne ne bouge !',
      'Grenade flash prête… en position.',
      'Zone claire devant, on avance.',
      'Progression tactique, couvrez les angles.'
    ]
  };

  function scoreVoice(v) {
    const name = (v.name || '').toLowerCase();
    const lang = (v.lang || '').toLowerCase();
    let score = 0;
    if (lang === 'fr-fr') score += 35;
    else if (lang.startsWith('fr')) score += 20;
    // Priorité massive aux voix neuronales modernes beaucoup plus humaines
    if (name.indexOf('online (natural)') !== -1) score += 120;
    else if (name.indexOf('natural') !== -1) score += 100;
    if (name.indexOf('multilingual') !== -1) score += 35;
    if (name.indexOf('google') !== -1) score += 85;
    if (name.indexOf('wavenet') !== -1 || name.indexOf('neural') !== -1 || name.indexOf('enhanced') !== -1) score += 75;
    if (name.indexOf('denise') !== -1 || name.indexOf('henri') !== -1 || name.indexOf('vivienne') !== -1 || name.indexOf('remy') !== -1 || name.indexOf('rémy') !== -1) score += 25;
    // Voix desktop robotique ancienne en dernier recours
    if (name.indexOf('hortense') !== -1 && name.indexOf('natural') === -1) score -= 25;
    return score;
  }

  function guessVoiceGender(v) {
    const n = (v.name || '').toLowerCase();
    for (let i = 0; i < FEMALE_VOICE_HINTS.length; i++) {
      if (n.indexOf(FEMALE_VOICE_HINTS[i]) !== -1) return 'female';
    }
    for (let i = 0; i < MALE_VOICE_HINTS.length; i++) {
      if (n.indexOf(MALE_VOICE_HINTS[i]) !== -1) return 'male';
    }
    return 'unknown';
  }

  function refreshVoices() {
    if (!window.speechSynthesis) return [];
    try {
      const all = window.speechSynthesis.getVoices() || [];
      const fr = all.filter(function (v) { return v.lang && v.lang.toLowerCase().startsWith('fr'); });
      fr.sort(function (a, b) { return scoreVoice(b) - scoreVoice(a); });
      cachedFrVoices = fr;
      cachedMaleVoices = fr.filter(function (v) { return guessVoiceGender(v) === 'male'; });
      cachedFemaleVoices = fr.filter(function (v) { return guessVoiceGender(v) === 'female'; });
      return fr;
    } catch (e) {
      return [];
    }
  }

  if (window.speechSynthesis) {
    refreshVoices();
    try {
      window.speechSynthesis.onvoiceschanged = refreshVoices;
    } catch (e) {}
  }

  function listFrenchVoices() {
    if (!cachedFrVoices.length) refreshVoices();
    return cachedFrVoices.map(function (v) {
      return {
        uri: v.voiceURI || v.name,
        name: v.name,
        lang: v.lang,
        score: scoreVoice(v),
        natural: scoreVoice(v) >= 85
      };
    });
  }

  function setPreferredVoice(uri) {
    preferredVoiceUri = uri || 'AUTO';
  }

  function pickVoice(gender) {
    if (!cachedFrVoices.length) refreshVoices();
    if (!cachedFrVoices.length) return null;

    if (preferredVoiceUri && preferredVoiceUri !== 'AUTO') {
      const exact = cachedFrVoices.find(function (v) {
        return (v.voiceURI || v.name) === preferredVoiceUri;
      });
      if (exact) return exact;
    }

    if (gender === 'female' && cachedFemaleVoices.length) return cachedFemaleVoices[0];
    if (gender === 'male' && cachedMaleVoices.length) return cachedMaleVoices[0];
    return cachedFrVoices[0];
  }

  function guessAgentGender(agent) {
    if (!agent) return 'male';
    const n = (agent.name || '').toLowerCase();
    for (let i = 0; i < FEMALE_NAMES.length; i++) {
      if (n.indexOf(FEMALE_NAMES[i]) !== -1) return 'female';
    }
    return 'male';
  }

  // Synthèse vocale optimisée pour un rendu naturel et humain (pitch/rate doux, squelch radio optionnel)
  function speakHuman(text, opts) {
    const o = opts || {};
    if (A.isMuted() || (!o.force && voiceMuted)) return;
    if (!window.speechSynthesis) return;
    try {
      if (o.priority) {
        window.speechSynthesis.cancel();
      } else if (window.speechSynthesis.speaking) {
        return; // évite la bouillie de voix qui se chevauchent
      }

      const voice = pickVoice(o.gender || 'male');
      const u = new SpeechSynthesisUtterance(text);
      u.lang = voice ? voice.lang : 'fr-FR';
      if (voice) u.voice = voice;

      // Zone douce naturelle (fini la voix grave robotique à 0.84)
      u.rate = o.rate !== undefined ? o.rate : (o.radio ? 1.02 : 0.99);
      u.pitch = o.pitch !== undefined ? o.pitch : (o.gender === 'female' ? 1.02 : 0.98);
      u.volume = Math.max(0.15, Math.min(1.0, o.volume !== undefined ? o.volume : 0.92));

      if (o.radio && A.playPttBeep) {
        A.playPttBeep(true);
        u.onend = function () {
          try { A.playPttBeep(false); } catch (e) {}
        };
      }
      window.speechSynthesis.speak(u);
    } catch (e) {}
  }

  function requestMic() {
    if (micReady || micUnavailable) return Promise.resolve(micReady);
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      micUnavailable = true;
      return Promise.resolve(false);
    }
    const ctx = A.getContext();
    if (!ctx) return Promise.resolve(false);
    try {
      return navigator.mediaDevices.getUserMedia({ audio: true })
        .then(function (stream) {
          micStream = stream;
          const src = ctx.createMediaStreamSource(stream);
          micAnalyser = ctx.createAnalyser();
          micAnalyser.fftSize = 256;
          micData = new Uint8Array(micAnalyser.frequencyBinCount);
          src.connect(micAnalyser);
          micReady = true;
          return true;
        })
        .catch(function () {
          micUnavailable = true;
          return false;
        });
    } catch (e) {
      micUnavailable = true;
      return Promise.resolve(false);
    }
  }

  function setPtt(active) {
    const next = !!active;
    if (next === pttActive) return;
    pttActive = next;
    A.playPttBeep(pttActive);
    if (pttActive && !micReady && !micUnavailable) requestMic();
  }

  function toggleVoiceMute() {
    voiceMuted = !voiceMuted;
    if (voiceMuted && window.speechSynthesis) {
      try { window.speechSynthesis.cancel(); } catch (e) {}
    }
    return voiceMuted;
  }

  function isVoiceMuted() { return voiceMuted; }

  function pushSpeaker(agent, text, distMeters, speakAloud, priority) {
    const existing = activeSpeakers.find(function (s) { return s.agentId === agent.id; });
    if (existing) {
      existing.text = text;
      existing.distMeters = distMeters;
      existing.timer = 3.4;
      existing.maxTimer = 3.4;
    } else {
      activeSpeakers.push({
        agentId: agent.id,
        name: agent.name,
        faction: agent.faction,
        text: text,
        distMeters: Math.max(0, Math.round(distMeters)),
        timer: 3.4,
        maxTimer: 3.4
      });
      if (activeSpeakers.length > 4) activeSpeakers.shift();
    }
    agent.speakingTimer = 3.0;
    agent.speechBubble = text;
    agent.speechTimer = 2.8;

    if (speakAloud) {
      const vol = Math.max(0.24, Math.min(0.95, 1 - distMeters / 24));
      speakHuman(text, {
        gender: guessAgentGender(agent),
        volume: vol,
        rate: agent.faction === 'RAID' || agent.faction === 'POLICE' ? 1.03 : 0.98,
        pitch: 0.97 + (agent.id % 5) * 0.02, // légère variation naturelle unique par personnage
        radio: agent.faction === 'POLICE' || agent.faction === 'RAID',
        priority: !!priority
      });
    }
  }

  function sendQuickCallout(player, idx, emitRipple) {
    if (!player || !player.alive) return;
    const pool = QUICK_CALLOUTS[player.faction] || QUICK_CALLOUTS.SURVIVOR;
    const text = pool[Math.max(0, Math.min(pool.length - 1, idx))];
    pushSpeaker(player, text, 0, true, true);
    if (emitRipple) emitRipple(player.x, player.y, 7.5, '#38bdf8', null, 'PEBBLE');
  }

  function update(dt, state, emitRipple) {
    for (let i = activeSpeakers.length - 1; i >= 0; i--) {
      activeSpeakers[i].timer -= dt;
      if (activeSpeakers[i].timer <= 0) activeSpeakers.splice(i, 1);
    }

    if (!state || state.mode !== 'PLAYING') {
      micLevel = 0;
      return;
    }

    for (let i = 0; i < state.agents.length; i++) {
      if (state.agents[i].speakingTimer > 0) state.agents[i].speakingTimer -= dt;
    }

    const p = state.player;
    if (pttActive && p && p.alive) {
      if (micReady && micAnalyser && micData) {
        micAnalyser.getByteTimeDomainData(micData);
        let sum = 0;
        for (let i = 0; i < micData.length; i++) {
          const v = (micData[i] - 128) / 128;
          sum += v * v;
        }
        micLevel = Math.min(1, Math.sqrt(sum / micData.length) * 4.5);
      } else {
        micLevel = 0.25 + 0.2 * Math.abs(Math.sin(state.time * 12));
      }
      if (micLevel > 0.14) {
        p.speakingTimer = 0.35;
        lastVoiceRipple -= dt;
        if (lastVoiceRipple <= 0 && emitRipple) {
          lastVoiceRipple = 0.55;
          emitRipple(p.x, p.y, 5.0 + micLevel * 4.5, '#38bdf8', p.team === 'GOOD' ? 'GOOD' : 'BAD', 'STEP');
        }
      }
    } else {
      micLevel = Math.max(0, micLevel - dt * 5);
    }

    botVoiceCooldown -= dt;
    if (botVoiceCooldown <= 0 && state.viewer && activeSpeakers.length < 3) {
      botVoiceCooldown = 4.6 + Math.random() * 4.4;
      const nearby = state.agents.filter(function (a) {
        if (!a.alive || a.isPlayer) return false;
        return Math.hypot(a.x - state.viewer.x, a.y - state.viewer.y) < 14;
      });
      if (nearby.length > 0) {
        const speaker = nearby[Math.floor(Math.random() * nearby.length)];
        const d = Math.hypot(speaker.x - state.viewer.x, speaker.y - state.viewer.y);
        const pool = QUICK_CALLOUTS[speaker.faction] || QUICK_CALLOUTS.SURVIVOR;
        const line = pool[Math.floor(Math.random() * pool.length)];
        pushSpeaker(speaker, line, d * 1.6, true, false);
      }
    }
  }

  function getActiveSpeakers() { return activeSpeakers; }
  function getMicState() {
    return { ready: micReady, unavailable: micUnavailable, pttActive: pttActive, level: micLevel };
  }

  window.Traque.Voice = {
    QUICK_CALLOUTS: QUICK_CALLOUTS,
    listFrenchVoices: listFrenchVoices,
    setPreferredVoice: setPreferredVoice,
    speakHuman: speakHuman,
    requestMic: requestMic,
    setPtt: setPtt,
    toggleVoiceMute: toggleVoiceMute,
    isVoiceMuted: isVoiceMuted,
    sendQuickCallout: sendQuickCallout,
    update: update,
    getActiveSpeakers: getActiveSpeakers,
    getMicState: getMicState
  };
})();
