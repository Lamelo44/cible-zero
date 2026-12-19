window.Traque = window.Traque || {};

(function () {
  const STORAGE_KEY = 'traque_raid_settings_v1';

  const QUALITY_SPECS = {
    LOW: {
      label: 'Basse',
      desc: 'Fluidité maximale (sans reflets, sans immeubles lointains)',
      maxDpr: 1.0,
      outerCity: false,
      puddles: false,
      streetlightsGlow: false,
      visorGlow: false,
      rain: false,
      maxParticles: 45
    },
    MEDIUM: {
      label: 'Moyenne',
      desc: 'Équilibrée (décors urbains actifs, effets allégés)',
      maxDpr: 1.0,
      outerCity: true,
      puddles: false,
      streetlightsGlow: true,
      visorGlow: false,
      rain: false,
      maxParticles: 85
    },
    HIGH: {
      label: 'Haute',
      desc: 'Recommandée (flaques, néons et visières lumineuses)',
      maxDpr: 1.25,
      outerCity: true,
      puddles: true,
      streetlightsGlow: true,
      visorGlow: true,
      rain: true,
      maxParticles: 140
    },
    ULTRA: {
      label: 'Ultra',
      desc: 'Qualité maximale (netteté native + tous les effets)',
      maxDpr: 1.5,
      outerCity: true,
      puddles: true,
      streetlightsGlow: true,
      visorGlow: true,
      rain: true,
      maxParticles: 210
    }
  };

  function defaults() {
    return {
      quality: 'HIGH',
      gore: true,
      screenShake: true,
      showFps: false,
      sfxVolume: 0.9,
      musicVolume: 0.7,
      voiceUri: 'AUTO'
    };
  }

  function load() {
    try {
      const raw = window.localStorage && window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaults();
      const p = JSON.parse(raw);
      const d = defaults();
      return {
        quality: QUALITY_SPECS[p.quality] ? p.quality : d.quality,
        gore: typeof p.gore === 'boolean' ? p.gore : d.gore,
        screenShake: typeof p.screenShake === 'boolean' ? p.screenShake : d.screenShake,
        showFps: typeof p.showFps === 'boolean' ? p.showFps : d.showFps,
        sfxVolume: typeof p.sfxVolume === 'number' ? Math.max(0, Math.min(1, p.sfxVolume)) : d.sfxVolume,
        musicVolume: typeof p.musicVolume === 'number' ? Math.max(0, Math.min(1, p.musicVolume)) : d.musicVolume,
        voiceUri: typeof p.voiceUri === 'string' && p.voiceUri ? p.voiceUri : d.voiceUri
      };
    } catch (e) {
      return defaults();
    }
  }

  let settings = load();
  const listeners = [];

  function save() {
    try {
      if (window.localStorage) window.localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
    } catch (e) {}
  }

  function get() {
    return settings;
  }

  function getQualitySpec() {
    return QUALITY_SPECS[settings.quality] || QUALITY_SPECS.HIGH;
  }

  function set(partial) {
    Object.assign(settings, partial || {});
    if (!QUALITY_SPECS[settings.quality]) settings.quality = 'HIGH';
    settings.sfxVolume = Math.max(0, Math.min(1, Number(settings.sfxVolume)));
    settings.musicVolume = Math.max(0, Math.min(1, Number(settings.musicVolume)));
    save();
    for (let i = 0; i < listeners.length; i++) {
      try { listeners[i](settings); } catch (e) {}
    }
    return settings;
  }

  function onChange(cb) {
    if (typeof cb === 'function') listeners.push(cb);
  }

  window.Traque.Settings = {
    QUALITY_SPECS: QUALITY_SPECS,
    get: get,
    set: set,
    getQualitySpec: getQualitySpec,
    onChange: onChange
  };
})();
