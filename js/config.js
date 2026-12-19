window.Traque = window.Traque || {};

(function () {
  const TILE_W = 64;
  const TILE_H = 32;
  const WALL_H = 44;
  const MAP_SIZE = 54;

  function worldToScreen(wx, wy, wz) {
    const z = wz || 0;
    return {
      x: (wx - wy) * (TILE_W / 2),
      y: (wx + wy) * (TILE_H / 2) - z
    };
  }

  function screenToWorld(sx, sy) {
    const halfW = TILE_W / 2;
    const halfH = TILE_H / 2;
    return {
      x: (sy / halfH + sx / halfW) * 0.5,
      y: (sy / halfH - sx / halfW) * 0.5
    };
  }

  const PACINGS = {
    rapide: {
      label: 'Rapide',
      hideEnd: 10,
      policeTime: 30,
      insurgentTime: 60,
      raidTime: 90,
      matchDuration: 165
    },
    standard: {
      label: 'Standard',
      hideEnd: 12,
      policeTime: 45,
      insurgentTime: 85,
      raidTime: 125,
      matchDuration: 210
    },
    longue: {
      label: 'Longue',
      hideEnd: 15,
      policeTime: 65,
      insurgentTime: 120,
      raidTime: 175,
      matchDuration: 280
    }
  };

  const TILES = {
    ASPHALT: 0,
    SIDEWALK: 1,
    COBBLESTONE: 2,
    WOOD_FLOOR: 3,
    CONCRETE: 4,
    GRASS: 5,
    WALL_BRICK: 6,
    WALL_WAREHOUSE: 7,
    WALL_CONCRETE: 8,
    WINDOW: 9,
    DOOR_OPEN: 10,
    LOW_WALL: 11,
    // Nouvelles tuiles maritimes & portuaires (?v=26)
    WATER: 12,
    METAL_DECK: 13,
    DOCK_PLANK: 14,
    WALL_CONTAINER: 15
  };

  const PROPS = {
    DUMPSTER: 'DUMPSTER',
    LOCKER: 'LOCKER',
    BUSH: 'BUSH',
    VAN_HIDE: 'VAN_HIDE',
    CRATE: 'CRATE',
    CAR: 'CAR',
    STREETLIGHT: 'STREETLIGHT',
    BENCH: 'BENCH',
    BARRICADE: 'BARRICADE',
    POLICE_CAR: 'POLICE_CAR',
    INSURGENT_TRUCK: 'INSURGENT_TRUCK',
    RAID_VAN: 'RAID_VAN',
    CRIMINAL_VAN: 'CRIMINAL_VAN',
    // Décor urbain parisien & intérieurs meublés (?v=20)
    TREE: 'TREE',
    CAFE_TABLE: 'CAFE_TABLE',
    BOLLARD: 'BOLLARD',
    HYDRANT: 'HYDRANT',
    SANDBAG: 'SANDBAG',
    NEON_SIGN: 'NEON_SIGN',
    DESK: 'DESK',
    SERVER_RACK: 'SERVER_RACK',
    SOFA: 'SOFA',
    BED: 'BED',
    SHELF: 'SHELF',
    BARREL: 'BARREL',
    WORKBENCH: 'WORKBENCH',
    // Décor portuaire (?v=26)
    FORKLIFT: 'FORKLIFT',
    MOORING_BITT: 'MOORING_BITT',
    // Décors urbains & industriels enrichis (?v=28)
    FOUNTAIN: 'FOUNTAIN',
    KIOSK: 'KIOSK',
    TRASH_BIN: 'TRASH_BIN',
    PALLET_STACK: 'PALLET_STACK',
    LIGHT_TOWER: 'LIGHT_TOWER',
    CONCRETE_BARRIER: 'CONCRETE_BARRIER'
  };

  const FACTIONS = {
    SURVIVOR: {
      id: 'SURVIVOR',
      team: 'GOOD',
      label: 'SURVIVANT',
      shortLabel: 'Survivant',
      color: '#4ade80',
      badgeBg: 'rgba(74, 222, 128, 0.18)',
      badgeBorder: 'rgba(74, 222, 128, 0.5)',
      hp: 85,
      armor: 0,
      speed: 3.15,
      sprintMult: 1.48,
      crouchMult: 0.58,
      visionRange: 10.2,
      visionAngle: Math.PI * 1.4,
      flashlight: false,
      weapon: null,
      ability: {
        id: 'PEBBLE',
        name: 'Caillou',
        cooldown: 6.5,
        desc: 'Lance un caillou pour attirer les criminels'
      }
    },
    CRIMINAL: {
      id: 'CRIMINAL',
      team: 'BAD',
      label: 'CRIMINEL',
      shortLabel: 'Criminel',
      color: '#ef4444',
      badgeBg: 'rgba(239, 68, 68, 0.2)',
      badgeBorder: 'rgba(239, 68, 68, 0.55)',
      hp: 115,
      armor: 25,
      speed: 3.1,
      sprintMult: 1.38,
      crouchMult: 0.62,
      visionRange: 11.6,
      visionAngle: Math.PI * 0.62,
      flashlight: true,
      weapon: {
        name: 'MP5 Compact',
        damage: 17,
        fireRate: 0.14,
        spread: 0.085,
        magSize: 28,
        reloadTime: 1.55,
        range: 10.5,
        bulletSpeed: 21,
        noiseRadius: 9.0
      },
      ability: {
        id: 'SEARCH',
        name: 'Fouille rapide',
        cooldown: 4.0,
        desc: 'Inspecte instantanément une cachette proche'
      }
    },
    POLICE: {
      id: 'POLICE',
      team: 'GOOD',
      label: 'POLICE',
      shortLabel: 'Policier',
      color: '#3b82f6',
      badgeBg: 'rgba(59, 130, 246, 0.22)',
      badgeBorder: 'rgba(59, 130, 246, 0.6)',
      hp: 105,
      armor: 45,
      speed: 3.05,
      sprintMult: 1.36,
      crouchMult: 0.62,
      visionRange: 12.0,
      visionAngle: Math.PI * 0.72,
      flashlight: true,
      weapon: {
        name: 'Sig Sauer SP2022',
        damage: 24,
        fireRate: 0.25,
        spread: 0.045,
        magSize: 15,
        reloadTime: 1.35,
        range: 11.5,
        bulletSpeed: 24,
        noiseRadius: 8.5
      },
      ability: {
        id: 'PING',
        name: 'Signal radio',
        cooldown: 6.0,
        desc: 'Signale la zone visée aux alliés'
      }
    },
    INSURGENT: {
      id: 'INSURGENT',
      team: 'BAD',
      label: 'INSURGÉ',
      shortLabel: 'Insurgé',
      color: '#f97316',
      badgeBg: 'rgba(249, 115, 22, 0.22)',
      badgeBorder: 'rgba(249, 115, 22, 0.6)',
      hp: 120,
      armor: 40,
      speed: 2.95,
      sprintMult: 1.34,
      crouchMult: 0.62,
      visionRange: 11.6,
      visionAngle: Math.PI * 0.68,
      flashlight: true,
      weapon: {
        name: 'AKM-74',
        damage: 26,
        fireRate: 0.19,
        spread: 0.075,
        magSize: 30,
        reloadTime: 1.75,
        range: 11.5,
        bulletSpeed: 23,
        noiseRadius: 11.5
      },
      ability: {
        id: 'SMOKE',
        name: 'Fumigène',
        cooldown: 11.0,
        desc: 'Lance une grenade fumigène couvrante'
      }
    },
    RAID: {
      id: 'RAID',
      team: 'GOOD',
      label: 'RAID',
      shortLabel: 'RAID',
      color: '#93c5fd',
      badgeBg: 'linear-gradient(90deg, rgba(37,99,235,0.45), rgba(220,38,38,0.28))',
      badgeBorder: 'rgba(226, 232, 240, 0.85)',
      hp: 135,
      armor: 90,
      speed: 3.15,
      sprintMult: 1.35,
      crouchMult: 0.65,
      visionRange: 13.2,
      visionAngle: Math.PI * 0.82,
      flashlight: true,
      laser: true,
      weapon: {
        name: 'HK416 Tactique',
        damage: 29,
        fireRate: 0.135,
        spread: 0.03,
        magSize: 30,
        reloadTime: 1.4,
        range: 13.0,
        bulletSpeed: 27,
        noiseRadius: 9.5
      },
      ability: {
        id: 'FLASHBANG',
        name: 'Grenade flash',
        cooldown: 9.5,
        desc: 'Aveugle et désoriente les ennemis dans la zone'
      }
    }
  };

  const NAMES = {
    SURVIVOR: ['Lucas', 'Chloé', 'Inès', 'Théo', 'Léa', 'Karim', 'Manon', 'Hugo', 'Camille', 'Sofiane', 'Clara', 'Yanis'],
    CRIMINAL: ['Corbeau', 'Vautour', 'Chacal', 'Cobra', 'Ombre', 'Renard', 'Scorpion', 'Lynx'],
    POLICE: ['Brig. Moreau', 'Agent Petit', 'Lt. Lefèvre', 'Agent Diallo', 'Brig. Garnier', 'Agent Dupuis', 'Sgt. Roche', 'Agent Benali'],
    INSURGENT: ['Insurgé-1', 'Insurgé-2', 'Insurgé-3', 'Insurgé-4', 'Insurgé-5', 'Insurgé-6'],
    RAID: ['RAID Alpha-1', 'RAID Alpha-2', 'RAID Bravo-1', 'RAID Bravo-2', 'RAID Charlie-1', 'RAID Echo-1']
  };

  const COUNTS = {
    survivors: 10,
    criminals: 4,
    minPoliceOnWave: 3,
    policeReinforceTickets: 5,
    insurgentsWave: 5,
    minRaidOnWave: 4,
    raidReinforceTickets: 6
  };

  window.Traque.Config = {
    TILE_W,
    TILE_H,
    WALL_H,
    MAP_SIZE,
    worldToScreen,
    screenToWorld,
    PACINGS,
    TILES,
    PROPS,
    FACTIONS,
    NAMES,
    COUNTS
  };
})();
