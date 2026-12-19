window.Traque = window.Traque || {};

(function () {
  const C = window.Traque.Config;
  let nextAgentId = 1;

  function resetIds() {
    nextAgentId = 1;
  }

  function createAgent(opts) {
    const f = C.FACTIONS[opts.faction];
    const w = f.weapon;
    const outfitColors = ['#3b5978', '#4b5563', '#5c4b3b', '#3f6212', '#6b4f5b', '#334155', '#5b4c39'];
    return {
      id: nextAgentId++,
      name: opts.name || f.shortLabel,
      faction: opts.faction,
      team: f.team,
      isPlayer: !!opts.isPlayer,
      isRemoteHuman: !!opts.isRemoteHuman,
      remoteClientId: opts.remoteClientId || null,
      x: opts.x,
      y: opts.y,
      vx: 0,
      vy: 0,
      radius: 0.27,
      aimAngle: opts.aimAngle || 0,
      alive: true,
      hp: f.hp,
      maxHp: f.hp,
      armor: f.armor,
      maxArmor: f.armor,
      stamina: 100,
      crouching: false,
      sprinting: false,
      hiddenIn: null,
      checkingSpot: null,
      inVan: false,
      deploying: false,
      deployTimer: 0,
      deployDuration: 0.72,
      deployStartX: 0,
      deployStartY: 0,
      deployTargetX: 0,
      deployTargetY: 0,
      deployOrder: 0,
      deployLanded: false,
      jumpZ: 0,
      rappelZ: 0,
      rappelRope: null,
      escortingHostageId: null,
      barricadeCharges: 3,
      breachCharges: 2,
      meleeCooldown: 0,
      // Combat
      ammo: w ? w.magSize : 0,
      magSize: w ? w.magSize : 0,
      reloading: false,
      reloadTimer: 0,
      fireCooldown: 0,
      abilityCooldown: 0,
      flashTimer: 0,
      searchSpot: null,
      searchProgress: 0,
      // Visuel & audio
      walkCycle: Math.random() * Math.PI * 2,
      muzzleFlashTimer: 0,
      hurtFlashTimer: 0,
      stepDistAccum: 0,
      speechBubble: null,
      speechTimer: 0,
      outfitColor: outfitColors[Math.floor(Math.random() * outfitColors.length)],
      skinId: opts.skinId || null,
      kills: 0,
      spottedByEnemyTimer: 0,
      speakingTimer: 0,
      bloodySteps: 0,
      bleedTimer: 0,
      footprintAccum: 0,
      // État IA (personnalité + comportements imprévisibles)
      ai: {
        personality: ['PRUDENT', 'AGGRESSIF', 'FLANQUEUR', 'PARANO', 'RUSE'][Math.floor(Math.random() * 5)],
        state: 'IDLE',
        path: [],
        pathTimer: Math.random() * 0.4,
        goal: null,
        targetId: null,
        lastSpotId: null,
        targetSearchSpotId: null,
        lastKnownPos: null,
        stateTimer: 0,
        strafeDir: Math.random() < 0.5 ? -1 : 1,
        strafeTimer: 0,
        stuckTimer: 0,
        lastX: opts.x,
        lastY: opts.y,
        searchCooldown: 0,
        pingCooldown: 5 + Math.random() * 5,
        usedAbility: false,
        feintTimer: 0.8 + Math.random() * 1.4,
        feintAngle: (Math.random() < 0.5 ? -1 : 1) * (0.35 + Math.random() * 0.45),
        ambushTimer: 0,
        scanTimer: 2.5 + Math.random() * 4.0,
        scanPause: 0,
        relocateTimer: 12 + Math.random() * 22,
        burstTimer: 0.5 + Math.random() * 0.7,
        burstPause: 0,
        decisionTimer: 3.5 + Math.random() * 5.0
      }
    };
  }

  function say(agent, text, duration) {
    agent.speechBubble = text;
    agent.speechTimer = duration || 2.1;
  }

  function moveWithCollision(agent, dx, dy, gameMap) {
    // Sécurité anti-blocage : si un agent est coincé dans un obstacle, le dégager en douceur
    if (!gameMap.isWalkable(agent.x, agent.y, agent.radius)) {
      const safe = gameMap.findSafeSpawn(agent.x + dx, agent.y + dy, agent.radius);
      agent.x = safe.x;
      agent.y = safe.y;
      return;
    }
    const nx = agent.x + dx;
    if (gameMap.isWalkable(nx, agent.y, agent.radius)) {
      agent.x = nx;
    } else {
      agent.vx = 0;
    }
    const ny = agent.y + dy;
    if (gameMap.isWalkable(agent.x, ny, agent.radius)) {
      agent.y = ny;
    } else {
      agent.vy = 0;
    }
  }

  function createCorpse(victim, hitAngle) {
    const f = C.FACTIONS[victim.faction];
    const dir = hitAngle !== undefined ? hitAngle : Math.random() * Math.PI * 2;
    const bloodSpreads = [];
    for (let i = 0; i < 11; i++) {
      const a = dir + (Math.random() - 0.5) * 1.65;
      const dist = 0.24 + Math.random() * 0.92;
      bloodSpreads.push({
        ox: Math.cos(a) * dist,
        oy: Math.sin(a) * dist,
        rx: 0.18 + Math.random() * 0.28,
        ry: 0.10 + Math.random() * 0.17,
        dark: Math.random() < 0.48
      });
    }
    const visceraBits = [];
    for (let i = 0; i < 7; i++) {
      const a = dir + (Math.random() - 0.5) * 1.85;
      const dist = 0.22 + Math.random() * 0.78;
      visceraBits.push({
        ox: Math.cos(a) * dist,
        oy: Math.sin(a) * dist,
        r: 2.1 + Math.random() * 2.1,
        isBone: i >= 5
      });
    }
    const severedPart = Math.random() < 0.65 ? {
      x: victim.x + Math.cos(dir + (Math.random() - 0.5) * 0.9) * (0.65 + Math.random() * 0.45),
      y: victim.y + Math.sin(dir + (Math.random() - 0.5) * 0.9) * (0.65 + Math.random() * 0.45)
    } : null;
    const hasGear = victim.faction === 'POLICE' || victim.faction === 'RAID' || victim.faction === 'INSURGENT';
    return {
      x: victim.x,
      y: victim.y,
      faction: victim.faction,
      outfitColor: victim.outfitColor,
      skinId: victim.skinId || null,
      angle: dir + (Math.random() - 0.5) * 0.35,
      hitAngle: dir,
      poolRadius: 0.22,
      maxPoolRadius: 1.05 + Math.random() * 0.52,
      bloodSpreads: bloodSpreads,
      visceraBits: visceraBits,
      severedPart: severedPart,
      age: 0,
      spurtTimer: 4.2,
      spurtAccum: 0,
      hasWeapon: !!f.weapon,
      weaponDropX: victim.x + Math.cos(dir + 0.8) * 0.48,
      weaponDropY: victim.y + Math.sin(dir + 0.8) * 0.48,
      weaponAngle: dir + 1.2 + (Math.random() - 0.5),
      knockedGear: hasGear ? {
        x: victim.x + Math.cos(dir - 0.55) * (0.45 + Math.random() * 0.35),
        y: victim.y + Math.sin(dir - 0.55) * (0.45 + Math.random() * 0.35),
        faction: victim.faction
      } : null
    };
  }

  function createBullet(owner, angle) {
    const f = C.FACTIONS[owner.faction];
    const w = f.weapon;
    const spread = (Math.random() - 0.5) * 2 * w.spread * (owner.crouching ? 0.65 : 1.0);
    const a = angle + spread;
    const startX = owner.x + Math.cos(a) * 0.42;
    const startY = owner.y + Math.sin(a) * 0.42;
    return {
      x: startX,
      y: startY,
      prevX: startX,
      prevY: startY,
      vx: Math.cos(a) * w.bulletSpeed,
      vy: Math.sin(a) * w.bulletSpeed,
      damage: w.damage,
      ownerId: owner.id,
      ownerName: owner.name,
      faction: owner.faction,
      team: owner.team,
      dist: 0,
      maxDist: w.range,
      alive: true
    };
  }

  function createThrowable(type, owner, targetX, targetY) {
    const dx = targetX - owner.x;
    const dy = targetY - owner.y;
    const dist = Math.min(7.5, Math.hypot(dx, dy));
    const angle = Math.atan2(dy, dx);
    const speed = type === 'PEBBLE' ? Math.max(4.5, dist * 1.4) : Math.max(3.8, dist * 1.15);
    return {
      type: type, // 'PEBBLE' | 'SMOKE' | 'FLASHBANG'
      ownerId: owner.id,
      team: owner.team,
      x: owner.x + Math.cos(angle) * 0.35,
      y: owner.y + Math.sin(angle) * 0.35,
      z: 0.75,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      vz: type === 'PEBBLE' ? 3.2 : 3.8,
      fuse: type === 'FLASHBANG' ? 1.05 : (type === 'SMOKE' ? 0.95 : 2.0),
      bounces: 0,
      alive: true
    };
  }

  function createSmokeCloud(x, y) {
    return {
      x: x,
      y: y,
      radius: 0.5,
      maxRadius: 3.1,
      life: 11.5,
      maxLife: 11.5,
      seed: Math.random() * 100
    };
  }

  function createSoundRipple(x, y, maxRadius, color, team, sourceType) {
    return {
      x: x,
      y: y,
      radius: 0.25,
      maxRadius: maxRadius,
      alpha: 0.85,
      color: color || '#cbd5e1',
      team: team || null,
      sourceType: sourceType || 'STEP', // 'STEP' | 'GUN' | 'PEBBLE' | 'FLASH'
      life: 0.65,
      maxLife: 0.65
    };
  }

  function createParticle(x, y, z, vx, vy, vz, size, color, life, opts) {
    const o = opts || {};
    return {
      x: x,
      y: y,
      z: z || 0.2,
      vx: vx || 0,
      vy: vy || 0,
      vz: vz || 0,
      size: size || 3,
      color: color || '#ffffff',
      life: life || 0.4,
      maxLife: life || 0.4,
      leaveDecal: !!o.leaveDecal,
      decalType: o.decalType || 'BLOOD_SPLAT',
      decalScale: o.decalScale || 0.85,
      bounced: false
    };
  }

  function createPing(x, y, label, color, team) {
    return {
      x: x,
      y: y,
      label: label || 'CONTACT',
      color: color || '#ef4444',
      team: team || 'GOOD',
      life: 6.0,
      maxLife: 6.0
    };
  }

  function createHostage(opts) {
    const colors = ['#f59e0b', '#fb923c', '#eab308'];
    return {
      id: nextAgentId++,
      name: opts.name || 'Otage',
      x: opts.x,
      y: opts.y,
      vx: 0,
      vy: 0,
      radius: 0.25,
      alive: true,
      state: 'CAPTIVE', // 'CAPTIVE' | 'FOLLOWING' | 'EXTRACTED'
      escortId: null,
      aimAngle: opts.aimAngle !== undefined ? opts.aimAngle : Math.PI * 0.5,
      walkCycle: 0,
      speechBubble: null,
      speechTimer: 0,
      outfitColor: opts.outfitColor || colors[Math.floor(Math.random() * colors.length)],
      path: [],
      pathTimer: 0
    };
  }

  window.Traque.Entities = {
    resetIds: resetIds,
    createAgent: createAgent,
    createHostage: createHostage,
    say: say,
    moveWithCollision: moveWithCollision,
    createCorpse: createCorpse,
    createBullet: createBullet,
    createThrowable: createThrowable,
    createSmokeCloud: createSmokeCloud,
    createSoundRipple: createSoundRipple,
    createParticle: createParticle,
    createPing: createPing
  };
})();
