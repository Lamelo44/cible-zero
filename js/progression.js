window.Traque = window.Traque || {};

(function () {
  const STORAGE_KEY = 'traque_raid_profile_v2';

  const RANKS = [
    { minLevel: 1, label: 'Recrue' },
    { minLevel: 2, label: 'Agent' },
    { minLevel: 4, label: 'Brigadier' },
    { minLevel: 6, label: 'Inspecteur' },
    { minLevel: 9, label: 'Commandant' },
    { minLevel: 12, label: 'Opérateur RAID' },
    { minLevel: 16, label: 'Légende Urbaine' }
  ];

  const RARITY_INFO = {
    COMMON:    { label: 'Standard',   color: '#94a3b8' },
    RARE:      { label: 'Rare',       color: '#3b82f6' },
    EPIC:      { label: 'Épique',     color: '#a855f7' },
    LEGENDARY: { label: 'Légendaire', color: '#fbbf24' },
    MYTHIC:    { label: 'Mythique',   color: '#ff2e63' },
    SECRET:    { label: 'Secret',     color: '#00f5d4' }
  };

  const CRATES = {
    tactique: { id: 'tactique', name: 'Caisse Tactique',      cost: 150, desc: 'Rare 68% · Épique 25% · Lég. 6% · Myth. 0,95% · Secret 0,05%' },
    speciale: { id: 'speciale', name: 'Opération Spéciale',   cost: 300, desc: 'Rare 42% · Épique 38% · Lég. 16% · Myth. 3,5% · Secret 0,5%' },
    elite:    { id: 'elite',    name: 'Caisse Élite RAID',    cost: 480, desc: 'Épique 54% · Lég. 35% · Mythique 10% · Secret 1%' },
    mythique: { id: 'mythique', name: 'Caisse Mythique · ???', cost: 850, desc: 'Épique 18% · Lég. 54% · Mythique 24% · Secret 4%' }
  };

  const RARITY_ORDER = {
    COMMON: 0,
    RARE: 1,
    EPIC: 2,
    LEGENDARY: 3,
    MYTHIC: 4,
    SECRET: 5
  };

  // Catalogue de 70 skins ultra-détaillés (14 par faction — 20 Légendaires, 5 Secrets ultra-rares)
  const SKINS = [
    // === SURVIVANT ===
    {
      id: 'surv_default', faction: 'SURVIVOR', name: 'Civil Urbain', rarity: 'COMMON', price: 0,
      torso: '#475569', vest: null, pants: '#1e293b', boots: '#0f172a', accent: '#64748b',
      skinTone: '#e5c1a0', hair: '#3b281c', headgearType: 'HAIR', helmet: null, visor: null, scarf: null,
      weaponBody: '#1e293b', weaponAccent: '#64748b', laserColor: null, badgeTricolore: false,
      backpack: '#334155', pauldrons: null, cape: null, camo: null, auraColor: null, visorGlow: false, trimGlow: false
    },
    {
      id: 'surv_parka', faction: 'SURVIVOR', name: 'Parka Nocturne', rarity: 'RARE', price: 180,
      torso: '#1e3a5f', vest: '#0f2540', pants: '#1e293b', boots: '#0b1220', accent: '#38bdf8',
      skinTone: '#e5c1a0', hair: '#1e293b', headgearType: 'HOOD', helmet: '#162d4c', visor: null, scarf: '#0284c7',
      weaponBody: '#1e293b', weaponAccent: '#38bdf8', laserColor: null, badgeTricolore: false,
      backpack: '#0c2340', pauldrons: null, cape: null, camo: null, auraColor: null, visorGlow: false, trimGlow: true
    },
    {
      id: 'surv_neon', faction: 'SURVIVOR', name: 'Coureur Cyber-Néon', rarity: 'EPIC', price: 320,
      torso: '#141422', vest: '#23233a', pants: '#0e0e18', boots: '#06060b', accent: '#22d3ee',
      skinTone: '#d9b18e', hair: '#0f172a', headgearType: 'BEANIE', helmet: '#0891b2', visor: '#67e8f9', scarf: '#155e75',
      weaponBody: '#18181b', weaponAccent: '#22d3ee', laserColor: '#22d3ee', badgeTricolore: false,
      backpack: '#0e7490', pauldrons: '#22d3ee', cape: null, camo: 'HEX', auraColor: 'rgba(34,211,238,0.45)', visorGlow: true, trimGlow: true
    },
    {
      id: 'surv_ghost', faction: 'SURVIVOR', name: 'Fantôme de Paris', rarity: 'LEGENDARY', price: 520,
      torso: '#f1f5f9', vest: '#cbd5e1', pants: '#334155', boots: '#0f172a', accent: '#fbbf24',
      skinTone: '#e5c1a0', hair: '#f8fafc', headgearType: 'HOOD', helmet: '#e2e8f0', visor: '#fde047', scarf: '#f8fafc',
      weaponBody: '#475569', weaponAccent: '#fbbf24', laserColor: '#fbbf24', badgeTricolore: false,
      backpack: '#94a3b8', pauldrons: '#fbbf24', cape: '#e2e8f0', camo: 'ARCTIC', auraColor: 'rgba(251,191,36,0.52)', visorGlow: true, trimGlow: true
    },
    {
      id: 'surv_medic', faction: 'SURVIVOR', name: 'Secouriste Urgence', rarity: 'RARE', price: 210,
      torso: '#e2e8f0', vest: '#dc2626', pants: '#334155', boots: '#0f172a', accent: '#f8fafc',
      skinTone: '#e5c1a0', hair: '#451a03', headgearType: 'CAP', helmet: '#f8fafc', visor: '#ef4444', scarf: '#dc2626',
      weaponBody: '#334155', weaponAccent: '#ef4444', laserColor: null, badgeTricolore: true,
      backpack: '#f8fafc', pauldrons: '#dc2626', cape: null, camo: null, auraColor: null, visorGlow: false, trimGlow: true
    },
    {
      id: 'surv_urbex', faction: 'SURVIVOR', name: 'Explorateur Urbex', rarity: 'EPIC', price: 350,
      torso: '#14532d', vest: '#0f172a', pants: '#1c1917', boots: '#09090b', accent: '#4ade80',
      skinTone: '#dcb696', hair: '#0f172a', headgearType: 'HOOD', helmet: '#166534', visor: '#4ade80', scarf: '#15803d',
      weaponBody: '#1e293b', weaponAccent: '#4ade80', laserColor: '#4ade80', badgeTricolore: false,
      backpack: '#052e16', pauldrons: '#16a34a', cape: '#052e16', camo: 'HEX', auraColor: 'rgba(74,222,128,0.48)', visorGlow: true, trimGlow: true
    },
    {
      id: 'surv_phoenix', faction: 'SURVIVOR', name: 'Phénix des Cendres', rarity: 'MYTHIC', price: 950,
      torso: '#450a0a', vest: '#9a3412', pants: '#1c1917', boots: '#09090b', accent: '#ff2e63',
      skinTone: '#fed7aa', hair: '#fde047', headgearType: 'HOOD', helmet: '#7f1d1d', visor: '#fde047', scarf: '#f97316',
      weaponBody: '#7f1d1d', weaponAccent: '#fbbf24', laserColor: '#ff2e63', badgeTricolore: false,
      backpack: '#9a3412', pauldrons: '#f97316', cape: '#dc2626', camo: 'HEX', auraColor: 'rgba(255,46,99,0.62)', visorGlow: true, trimGlow: true, goldEngrave: true, mythicFx: true
    },
    {
      id: 'surv_eclipse', faction: 'SURVIVOR', name: 'Ombre Zéro', rarity: 'SECRET', price: 1500,
      torso: '#050811', vest: '#0f172a', pants: '#03050a', boots: '#020308', accent: '#00f5d4',
      skinTone: '#020617', hair: null, headgearType: 'HELMET_VISOR', helmet: '#050811', visor: '#00f5d4', scarf: '#1e1b4b',
      weaponBody: '#090d16', weaponAccent: '#00f5d4', laserColor: '#00f5d4', badgeTricolore: false,
      backpack: '#0b1220', pauldrons: '#00f5d4', cape: '#0a0e1f', camo: 'HEX', auraColor: 'rgba(0,245,212,0.62)', visorGlow: true, trimGlow: true, goldEngrave: true, secretFx: true
    },
    {
      id: 'surv_courier', faction: 'SURVIVOR', name: 'Coursier Nocturne', rarity: 'RARE', price: 200,
      torso: '#334155', vest: '#0284c7', pants: '#1e293b', boots: '#0f172a', accent: '#facc15',
      skinTone: '#e5c1a0', hair: '#1e293b', headgearType: 'CAP', helmet: '#0f172a', visor: '#38bdf8', scarf: '#facc15',
      weaponBody: '#1e293b', weaponAccent: '#facc15', laserColor: null, badgeTricolore: false,
      backpack: '#eab308', pauldrons: '#0284c7', cape: null, camo: null, auraColor: null, visorGlow: false, trimGlow: true
    },
    {
      id: 'surv_hacker', faction: 'SURVIVOR', name: 'Hackeur Métro', rarity: 'EPIC', price: 360,
      torso: '#0a1410', vest: '#112a1f', pants: '#080f0c', boots: '#040806', accent: '#34d399',
      skinTone: '#d9b18e', hair: '#064e3b', headgearType: 'HOOD', helmet: '#064e3b', visor: '#6ee7b7', scarf: '#10b981',
      weaponBody: '#064e3b', weaponAccent: '#34d399', laserColor: '#34d399', badgeTricolore: false,
      backpack: '#065f46', pauldrons: '#10b981', cape: null, camo: 'HEX', auraColor: 'rgba(52,211,153,0.48)', visorGlow: true, trimGlow: true
    },
    {
      id: 'surv_ronin', faction: 'SURVIVOR', name: 'Ronin de Belleville', rarity: 'LEGENDARY', price: 560,
      torso: '#18181b', vest: '#7f1d1d', pants: '#0f172a', boots: '#020617', accent: '#f8fafc',
      skinTone: '#e5c1a0', hair: '#09090b', headgearType: 'BALACLAVA', helmet: '#991b1b', visor: '#fde047', scarf: '#f8fafc',
      weaponBody: '#18181b', weaponAccent: '#fbbf24', laserColor: '#fbbf24', badgeTricolore: false,
      backpack: '#450a0a', pauldrons: '#b91c1c', cape: '#991b1b', camo: 'ARCTIC', auraColor: 'rgba(248,250,252,0.52)', visorGlow: true, trimGlow: true, goldEngrave: true
    },
    {
      id: 'surv_solaris', faction: 'SURVIVOR', name: 'Éclat Solaire', rarity: 'MYTHIC', price: 970,
      torso: '#422006', vest: '#d97706', pants: '#1c1917', boots: '#0c0a09', accent: '#fef08a',
      skinTone: '#fed7aa', hair: '#fef08a', headgearType: 'HELMET_VISOR', helmet: '#92400e', visor: '#fef08a', scarf: '#fbbf24',
      weaponBody: '#78350f', weaponAccent: '#fef08a', laserColor: '#fde047', badgeTricolore: false,
      backpack: '#b45309', pauldrons: '#fbbf24', cape: '#d97706', camo: 'HEX', auraColor: 'rgba(251,191,36,0.68)', visorGlow: true, trimGlow: true, goldEngrave: true, mythicFx: true
    },
    {
      id: 'surv_spectre', faction: 'SURVIVOR', name: 'Spectre Quantique', rarity: 'LEGENDARY', price: 620,
      torso: '#040814', vest: '#172554', pants: '#02040a', boots: '#010205', accent: '#38bdf8',
      skinTone: '#020617', hair: null, headgearType: 'HOOD', helmet: '#0c1a3a', visor: '#38bdf8', scarf: '#a855f7',
      weaponBody: '#0c1a3a', weaponAccent: '#38bdf8', laserColor: '#38bdf8', badgeTricolore: false,
      backpack: '#1e1b4b', pauldrons: '#38bdf8', cape: '#0c4a6e', camo: 'HEX', auraColor: 'rgba(56,189,248,0.56)', visorGlow: true, trimGlow: true, goldEngrave: true
    },
    {
      id: 'surv_sentinel', faction: 'SURVIVOR', name: 'Sentinelle d\'Acier', rarity: 'LEGENDARY', price: 590,
      torso: '#334155', vest: '#0f172a', pants: '#1e293b', boots: '#020617', accent: '#fde047',
      skinTone: '#e5c1a0', hair: null, headgearType: 'HELMET_VISOR', helmet: '#475569', visor: '#fde047', scarf: '#1e293b',
      weaponBody: '#1e293b', weaponAccent: '#fde047', laserColor: '#fbbf24', badgeTricolore: false,
      backpack: '#0f172a', pauldrons: '#fbbf24', cape: '#1e293b', camo: 'ARCTIC', auraColor: 'rgba(251,191,36,0.54)', visorGlow: true, trimGlow: true, goldEngrave: true
    },

    // === CRIMINEL ===
    {
      id: 'crim_default', faction: 'CRIMINAL', name: 'Braqueur Parisien', rarity: 'COMMON', price: 0,
      torso: '#1c1917', vest: '#7f1d1d', pants: '#18181b', boots: '#09090b', accent: '#ef4444',
      skinTone: '#1c1917', hair: null, headgearType: 'BALACLAVA', helmet: '#18181b', visor: '#e5c1a0', scarf: '#991b1b',
      weaponBody: '#1e293b', weaponAccent: '#475569', laserColor: null, badgeTricolore: false,
      backpack: '#1c1917', pauldrons: null, cape: null, camo: null, auraColor: null, visorGlow: false, trimGlow: false
    },
    {
      id: 'crim_cartel', faction: 'CRIMINAL', name: 'Cartel Écarlate', rarity: 'RARE', price: 220,
      torso: '#450a0a', vest: '#b91c1c', pants: '#1c1917', boots: '#09090b', accent: '#f87171',
      skinTone: '#18181b', hair: null, headgearType: 'BALACLAVA', helmet: '#292524', visor: '#ef4444', scarf: '#991b1b',
      weaponBody: '#292524', weaponAccent: '#ef4444', laserColor: '#ef4444', badgeTricolore: false,
      backpack: '#450a0a', pauldrons: '#991b1b', cape: null, camo: 'HEX', auraColor: null, visorGlow: true, trimGlow: true
    },
    {
      id: 'crim_cyber', faction: 'CRIMINAL', name: 'Phantom Violet', rarity: 'EPIC', price: 360,
      torso: '#1e1b4b', vest: '#312e81', pants: '#0f172a', boots: '#020617', accent: '#e879f9',
      skinTone: '#0f172a', hair: null, headgearType: 'HELMET_VISOR', helmet: '#1e1b4b', visor: '#f0abfc', scarf: '#581c87',
      weaponBody: '#1e1b4b', weaponAccent: '#e879f9', laserColor: '#e879f9', badgeTricolore: false,
      backpack: '#3b0764', pauldrons: '#6b21a8', cape: '#3b0764', camo: 'HEX', auraColor: 'rgba(232,121,249,0.48)', visorGlow: true, trimGlow: true
    },
    {
      id: 'crim_gold', faction: 'CRIMINAL', name: 'Baron Doré', rarity: 'LEGENDARY', price: 580,
      torso: '#111827', vest: '#92400e', pants: '#0a0e17', boots: '#020617', accent: '#fde047',
      skinTone: '#b45309', hair: null, headgearType: 'BALACLAVA', helmet: '#b45309', visor: '#fef08a', scarf: '#fbbf24',
      weaponBody: '#92400e', weaponAccent: '#fef08a', laserColor: '#fde047', badgeTricolore: false,
      backpack: '#451a03', pauldrons: '#d97706', cape: '#7f1d1d', camo: 'HEX', auraColor: 'rgba(250,204,21,0.58)', visorGlow: true, trimGlow: true, goldEngrave: true
    },
    {
      id: 'crim_joker', faction: 'CRIMINAL', name: 'Masque Pourpre', rarity: 'RARE', price: 240,
      torso: '#581c87', vest: '#18181b', pants: '#1e1b4b', boots: '#09090b', accent: '#c084fc',
      skinTone: '#f8fafc', hair: '#22c55e', headgearType: 'BALACLAVA', helmet: '#4c1d95', visor: '#e879f9', scarf: '#16a34a',
      weaponBody: '#18181b', weaponAccent: '#c084fc', laserColor: '#a855f7', badgeTricolore: false,
      backpack: '#3b0764', pauldrons: '#7e22ce', cape: null, camo: null, auraColor: null, visorGlow: true, trimGlow: true
    },
    {
      id: 'crim_butcher', faction: 'CRIMINAL', name: 'Boucher Sanglant', rarity: 'EPIC', price: 390,
      torso: '#3f0707', vest: '#7f1d1d', pants: '#18181b', boots: '#09090b', accent: '#ef4444',
      skinTone: '#d6d3d1', hair: null, headgearType: 'HELMET_VISOR', helmet: '#27272a', visor: '#ef4444', scarf: '#991b1b',
      weaponBody: '#18181b', weaponAccent: '#ef4444', laserColor: '#ef4444', badgeTricolore: false,
      backpack: '#450a0a', pauldrons: '#991b1b', cape: '#450a0a', camo: 'HEX', auraColor: 'rgba(220,38,38,0.54)', visorGlow: true, trimGlow: true
    },
    {
      id: 'crim_reaper', faction: 'CRIMINAL', name: 'Faucheur Écarlate', rarity: 'MYTHIC', price: 980,
      torso: '#0c0406', vest: '#881337', pants: '#090305', boots: '#020102', accent: '#ff2e63',
      skinTone: '#020202', hair: null, headgearType: 'HOOD', helmet: '#4c0519', visor: '#ff2e63', scarf: '#be123c',
      weaponBody: '#4c0519', weaponAccent: '#ff2e63', laserColor: '#ff2e63', badgeTricolore: false,
      backpack: '#881337', pauldrons: '#e11d48', cape: '#7f1d1d', camo: 'HEX', auraColor: 'rgba(255,46,99,0.68)', visorGlow: true, trimGlow: true, goldEngrave: true, mythicFx: true
    },
    {
      id: 'crim_void', faction: 'CRIMINAL', name: 'Souverain du Néant', rarity: 'SECRET', price: 1550,
      torso: '#070412', vest: '#1e1b4b', pants: '#04020a', boots: '#010004', accent: '#00f5d4',
      skinTone: '#020208', hair: null, headgearType: 'HELMET_VISOR', helmet: '#120624', visor: '#00f5d4', scarf: '#a855f7',
      weaponBody: '#0d061f', weaponAccent: '#e879f9', laserColor: '#00f5d4', badgeTricolore: false,
      backpack: '#1e1b4b', pauldrons: '#a855f7', cape: '#120624', camo: 'HEX', auraColor: 'rgba(0,245,212,0.65)', visorGlow: true, trimGlow: true, goldEngrave: true, secretFx: true
    },
    {
      id: 'crim_merc', faction: 'CRIMINAL', name: 'Mercenaire Bitume', rarity: 'RARE', price: 230,
      torso: '#27272a', vest: '#52525b', pants: '#18181b', boots: '#09090b', accent: '#f97316',
      skinTone: '#d9b18e', hair: null, headgearType: 'BALACLAVA', helmet: '#3f3f46', visor: '#fb923c', scarf: '#27272a',
      weaponBody: '#27272a', weaponAccent: '#f97316', laserColor: '#f97316', badgeTricolore: false,
      backpack: '#3f3f46', pauldrons: '#52525b', cape: null, camo: 'DESERT', auraColor: null, visorGlow: false, trimGlow: true
    },
    {
      id: 'crim_venom', faction: 'CRIMINAL', name: 'Vipère Acide', rarity: 'EPIC', price: 390,
      torso: '#0f2410', vest: '#14532d', pants: '#09140a', boots: '#030804', accent: '#84cc16',
      skinTone: '#09090b', hair: null, headgearType: 'HELMET_VISOR', helmet: '#1a2e05', visor: '#a3e635', scarf: '#365314',
      weaponBody: '#14532d', weaponAccent: '#a3e635', laserColor: '#84cc16', badgeTricolore: false,
      backpack: '#1a2e05', pauldrons: '#65a30d', cape: '#052e16', camo: 'HEX', auraColor: 'rgba(132,204,22,0.52)', visorGlow: true, trimGlow: true
    },
    {
      id: 'crim_kingpin', faction: 'CRIMINAL', name: 'Parrain Nocturne', rarity: 'LEGENDARY', price: 610,
      torso: '#f8fafc', vest: '#111827', pants: '#0f172a', boots: '#020617', accent: '#fbbf24',
      skinTone: '#d9b18e', hair: '#1e293b', headgearType: 'CAP', helmet: '#0f172a', visor: '#fbbf24', scarf: '#b91c1c',
      weaponBody: '#111827', weaponAccent: '#fde047', laserColor: '#fbbf24', badgeTricolore: false,
      backpack: '#1e293b', pauldrons: '#fbbf24', cape: '#18181b', camo: null, auraColor: 'rgba(251,191,36,0.56)', visorGlow: true, trimGlow: true, goldEngrave: true
    },
    {
      id: 'crim_crimson_lord', faction: 'CRIMINAL', name: 'Seigneur Rubis', rarity: 'MYTHIC', price: 990,
      torso: '#2c040a', vest: '#9f1239', pants: '#140205', boots: '#070002', accent: '#ff2e63',
      skinTone: '#0a0a0a', hair: null, headgearType: 'HELMET_VISOR', helmet: '#881337', visor: '#fda4af', scarf: '#e11d48',
      weaponBody: '#4c0519', weaponAccent: '#fda4af', laserColor: '#ff2e63', badgeTricolore: false,
      backpack: '#881337', pauldrons: '#f43f5e', cape: '#4c0519', camo: 'HEX', auraColor: 'rgba(244,63,94,0.70)', visorGlow: true, trimGlow: true, goldEngrave: true, mythicFx: true
    },
    {
      id: 'crim_glitch', faction: 'CRIMINAL', name: 'Faille Chromatique', rarity: 'LEGENDARY', price: 650,
      torso: '#0a0414', vest: '#2e1065', pants: '#05020a', boots: '#010004', accent: '#f43f5e',
      skinTone: '#020208', hair: null, headgearType: 'BALACLAVA', helmet: '#050510', visor: '#fb7185', scarf: '#f43f5e',
      weaponBody: '#1e1b4b', weaponAccent: '#f43f5e', laserColor: '#f43f5e', badgeTricolore: false,
      backpack: '#3b0764', pauldrons: '#f43f5e', cape: '#1e1b4b', camo: 'HEX', auraColor: 'rgba(244,63,94,0.56)', visorGlow: true, trimGlow: true, goldEngrave: true
    },
    {
      id: 'crim_syndicate', faction: 'CRIMINAL', name: 'As du Syndicat', rarity: 'LEGENDARY', price: 630,
      torso: '#18181b', vest: '#991b1b', pants: '#09090b', boots: '#020202', accent: '#fbbf24',
      skinTone: '#d9b18e', hair: '#09090b', headgearType: 'CAP', helmet: '#18181b', visor: '#fde047', scarf: '#dc2626',
      weaponBody: '#27272a', weaponAccent: '#fbbf24', laserColor: '#fbbf24', badgeTricolore: false,
      backpack: '#450a0a', pauldrons: '#b45309', cape: '#7f1d1d', camo: 'HEX', auraColor: 'rgba(251,191,36,0.55)', visorGlow: true, trimGlow: true, goldEngrave: true
    },

    // === POLICE ===
    {
      id: 'pol_default', faction: 'POLICE', name: 'Police Nationale', rarity: 'COMMON', price: 0,
      torso: '#1e3a8a', vest: '#0f172a', pants: '#172554', boots: '#090d16', accent: '#60a5fa',
      skinTone: '#e2c0a0', hair: '#2c1e16', headgearType: 'CAP', helmet: '#1d4ed8', visor: null, scarf: null,
      weaponBody: '#1e293b', weaponAccent: '#64748b', laserColor: null, badgeTricolore: true,
      backpack: null, pauldrons: null, cape: null, camo: null, auraColor: null, visorGlow: false, trimGlow: false
    },
    {
      id: 'pol_bac', faction: 'POLICE', name: 'Unité BAC Nuit', rarity: 'RARE', price: 220,
      torso: '#27272a', vest: '#18181b', pants: '#1f2937', boots: '#09090b', accent: '#f97316',
      skinTone: '#dcb696', hair: '#1e293b', headgearType: 'BEANIE', helmet: '#18181b', visor: null, scarf: '#ea580c',
      weaponBody: '#18181b', weaponAccent: '#f97316', laserColor: '#f97316', badgeTricolore: true,
      backpack: '#18181b', pauldrons: '#ea580c', cape: null, camo: null, auraColor: null, visorGlow: false, trimGlow: true
    },
    {
      id: 'pol_bri', faction: 'POLICE', name: 'BRI Assaut Bleu', rarity: 'EPIC', price: 380,
      torso: '#172554', vest: '#0b1220', pants: '#0f172a', boots: '#020617', accent: '#38bdf8',
      skinTone: '#111827', hair: null, headgearType: 'HELMET_VISOR', helmet: '#1d4ed8', visor: '#7dd3fc', scarf: '#1e3a8a',
      weaponBody: '#0f172a', weaponAccent: '#38bdf8', laserColor: '#38bdf8', badgeTricolore: true,
      backpack: '#172554', pauldrons: '#2563eb', cape: null, camo: 'HEX', auraColor: 'rgba(56,189,248,0.48)', visorGlow: true, trimGlow: true
    },
    {
      id: 'pol_elite', faction: 'POLICE', name: 'Commissaire Élite', rarity: 'LEGENDARY', price: 540,
      torso: '#0f172a', vest: '#1e3a8a', pants: '#0b1220', boots: '#020617', accent: '#fde047',
      skinTone: '#e2c0a0', hair: '#e2e8f0', headgearType: 'CAP', helmet: '#0f172a', visor: '#fbbf24', scarf: '#1d4ed8',
      weaponBody: '#334155', weaponAccent: '#fde047', laserColor: '#fde047', badgeTricolore: true,
      backpack: '#1e3a8a', pauldrons: '#fbbf24', cape: '#172554', camo: null, auraColor: 'rgba(251,191,36,0.55)', visorGlow: true, trimGlow: true, goldEngrave: true
    },
    {
      id: 'pol_crs', faction: 'POLICE', name: 'CRS Bouclier Nocturne', rarity: 'RARE', price: 240,
      torso: '#0f172a', vest: '#1e3a8a', pants: '#0f172a', boots: '#020617', accent: '#60a5fa',
      skinTone: '#e2c0a0', hair: null, headgearType: 'HELMET_VISOR', helmet: '#1e3a8a', visor: '#93c5fd', scarf: '#1d4ed8',
      weaponBody: '#1e293b', weaponAccent: '#60a5fa', laserColor: null, badgeTricolore: true,
      backpack: '#0f172a', pauldrons: '#1e3a8a', cape: null, camo: null, auraColor: null, visorGlow: true, trimGlow: true
    },
    {
      id: 'pol_cyber', faction: 'POLICE', name: 'Intercepteur Cyber', rarity: 'EPIC', price: 390,
      torso: '#0c2340', vest: '#0ea5e9', pants: '#081224', boots: '#020617', accent: '#7dd3fc',
      skinTone: '#0f172a', hair: null, headgearType: 'HELMET_VISOR', helmet: '#0284c7', visor: '#e0f2fe', scarf: '#0369a1',
      weaponBody: '#0c2340', weaponAccent: '#7dd3fc', laserColor: '#38bdf8', badgeTricolore: true,
      backpack: '#0c4a6e', pauldrons: '#0ea5e9', cape: null, camo: 'HEX', auraColor: 'rgba(56,189,248,0.52)', visorGlow: true, trimGlow: true
    },
    {
      id: 'pol_valkyrie', faction: 'POLICE', name: 'Valkyrie République', rarity: 'MYTHIC', price: 960,
      torso: '#172554', vest: '#f8fafc', pants: '#0b1220', boots: '#020617', accent: '#ff2e63',
      skinTone: '#f1f5f9', hair: '#fbbf24', headgearType: 'HELMET_VISOR', helmet: '#1d4ed8', visor: '#fef08a', scarf: '#dc2626',
      weaponBody: '#1e3a8a', weaponAccent: '#fef08a', laserColor: '#38bdf8', badgeTricolore: true,
      backpack: '#1d4ed8', pauldrons: '#f8fafc', cape: '#dc2626', camo: 'ARCTIC', auraColor: 'rgba(59,130,246,0.62)', visorGlow: true, trimGlow: true, goldEngrave: true, mythicFx: true
    },
    {
      id: 'pol_kronos', faction: 'POLICE', name: 'Arbitre Kronos', rarity: 'SECRET', price: 1520,
      torso: '#0b1220', vest: '#1e293b', pants: '#050811', boots: '#010308', accent: '#00f5d4',
      skinTone: '#e2e8f0', hair: null, headgearType: 'HELMET_VISOR', helmet: '#020617', visor: '#00f5d4', scarf: '#2563eb',
      weaponBody: '#0f172a', weaponAccent: '#00f5d4', laserColor: '#00f5d4', badgeTricolore: true,
      backpack: '#0b1220', pauldrons: '#38bdf8', cape: '#0f172a', camo: 'HEX', auraColor: 'rgba(0,245,212,0.62)', visorGlow: true, trimGlow: true, goldEngrave: true, secretFx: true
    },
    {
      id: 'pol_moto', faction: 'POLICE', name: 'Motard Escorte', rarity: 'RARE', price: 230,
      torso: '#1e40af', vest: '#e2e8f0', pants: '#172554', boots: '#090d16', accent: '#f8fafc',
      skinTone: '#e2c0a0', hair: null, headgearType: 'HELMET_VISOR', helmet: '#f8fafc', visor: '#0f172a', scarf: '#1d4ed8',
      weaponBody: '#1e293b', weaponAccent: '#e2e8f0', laserColor: null, badgeTricolore: true,
      backpack: '#1e3a8a', pauldrons: '#f8fafc', cape: null, camo: null, auraColor: null, visorGlow: false, trimGlow: true
    },
    {
      id: 'pol_nightwatch', faction: 'POLICE', name: 'Sentinelle Minuit', rarity: 'EPIC', price: 390,
      torso: '#0b132b', vest: '#1c2541', pants: '#050a18', boots: '#02040a', accent: '#818cf8',
      skinTone: '#0f172a', hair: null, headgearType: 'HELMET_VISOR', helmet: '#1e1b4b', visor: '#a5b4fc', scarf: '#3730a3',
      weaponBody: '#0b132b', weaponAccent: '#818cf8', laserColor: '#818cf8', badgeTricolore: true,
      backpack: '#1e1b4b', pauldrons: '#4f46e5', cape: null, camo: 'HEX', auraColor: 'rgba(129,140,248,0.50)', visorGlow: true, trimGlow: true
    },
    {
      id: 'pol_prefet', faction: 'POLICE', name: 'Commandant Prestige', rarity: 'LEGENDARY', price: 590,
      torso: '#172554', vest: '#0f172a', pants: '#0b1220', boots: '#020617', accent: '#fbbf24',
      skinTone: '#e2c0a0', hair: '#94a3b8', headgearType: 'CAP', helmet: '#172554', visor: '#fde047', scarf: '#f8fafc',
      weaponBody: '#0f172a', weaponAccent: '#fde047', laserColor: '#fde047', badgeTricolore: true,
      backpack: '#0f172a', pauldrons: '#fbbf24', cape: '#1e3a8a', camo: 'ARCTIC', auraColor: 'rgba(251,191,36,0.56)', visorGlow: true, trimGlow: true, goldEngrave: true
    },
    {
      id: 'pol_aegis', faction: 'POLICE', name: 'Égide Solaire', rarity: 'MYTHIC', price: 980,
      torso: '#0f172a', vest: '#1d4ed8', pants: '#0b1220', boots: '#020617', accent: '#fbbf24',
      skinTone: '#f1f5f9', hair: null, headgearType: 'HELMET_VISOR', helmet: '#f8fafc', visor: '#fbbf24', scarf: '#2563eb',
      weaponBody: '#1e3a8a', weaponAccent: '#fde047', laserColor: '#38bdf8', badgeTricolore: true,
      backpack: '#f8fafc', pauldrons: '#fbbf24', cape: '#1d4ed8', camo: 'HEX', auraColor: 'rgba(56,189,248,0.68)', visorGlow: true, trimGlow: true, goldEngrave: true, mythicFx: true
    },
    {
      id: 'pol_nebula', faction: 'POLICE', name: 'Gardien Nébuleuse', rarity: 'LEGENDARY', price: 640,
      torso: '#060918', vest: '#1e1b4b', pants: '#03050d', boots: '#010206', accent: '#38bdf8',
      skinTone: '#e2e8f0', hair: null, headgearType: 'HELMET_VISOR', helmet: '#0f172a', visor: '#7dd3fc', scarf: '#38bdf8',
      weaponBody: '#090d16', weaponAccent: '#38bdf8', laserColor: '#38bdf8', badgeTricolore: true,
      backpack: '#1e1b4b', pauldrons: '#38bdf8', cape: '#172554', camo: 'HEX', auraColor: 'rgba(56,189,248,0.56)', visorGlow: true, trimGlow: true, goldEngrave: true
    },
    {
      id: 'pol_marshal', faction: 'POLICE', name: 'Inspecteur Royal', rarity: 'LEGENDARY', price: 610,
      torso: '#1e3a8a', vest: '#f8fafc', pants: '#0f172a', boots: '#020617', accent: '#fbbf24',
      skinTone: '#e2c0a0', hair: '#cbd5e1', headgearType: 'CAP', helmet: '#1e3a8a', visor: '#fbbf24', scarf: '#f8fafc',
      weaponBody: '#1e293b', weaponAccent: '#fbbf24', laserColor: '#fbbf24', badgeTricolore: true,
      backpack: '#1e3a8a', pauldrons: '#fbbf24', cape: '#172554', camo: null, auraColor: 'rgba(251,191,36,0.56)', visorGlow: true, trimGlow: true, goldEngrave: true
    },

    // === INSURGÉ ===
    {
      id: 'ins_default', faction: 'INSURGENT', name: 'Guérilla Urbaine', rarity: 'COMMON', price: 0,
      torso: '#5b5346', vest: '#9a3412', pants: '#3f3a32', boots: '#1c1917', accent: '#f97316',
      skinTone: '#d4ac88', hair: '#1c1917', headgearType: 'SHEMAGH', helmet: '#7c2d12', visor: '#111827', scarf: '#ea580c',
      weaponBody: '#292524', weaponAccent: '#92400e', laserColor: null, badgeTricolore: false,
      backpack: '#44403c', pauldrons: null, cape: null, camo: null, auraColor: null, visorGlow: false, trimGlow: false
    },
    {
      id: 'ins_desert', faction: 'INSURGENT', name: 'Scorpion du Désert', rarity: 'RARE', price: 240,
      torso: '#a18864', vest: '#6b5335', pants: '#78664b', boots: '#292524', accent: '#fde047',
      skinTone: '#d4ac88', hair: null, headgearType: 'SHEMAGH', helmet: '#856c47', visor: '#d97706', scarf: '#d6c19e',
      weaponBody: '#44403c', weaponAccent: '#d97706', laserColor: null, badgeTricolore: false,
      backpack: '#5c4b34', pauldrons: '#856c47', cape: null, camo: 'DESERT', auraColor: null, visorGlow: false, trimGlow: false
    },
    {
      id: 'ins_arctic', faction: 'INSURGENT', name: 'Commando Blizzard', rarity: 'EPIC', price: 380,
      torso: '#e2e8f0', vest: '#334155', pants: '#94a3b8', boots: '#1e293b', accent: '#38bdf8',
      skinTone: '#dcb696', hair: null, headgearType: 'SHEMAGH', helmet: '#f1f5f9', visor: '#38bdf8', scarf: '#e2e8f0',
      weaponBody: '#475569', weaponAccent: '#7dd3fc', laserColor: '#38bdf8', badgeTricolore: false,
      backpack: '#64748b', pauldrons: '#cbd5e1', cape: '#cbd5e1', camo: 'ARCTIC', auraColor: 'rgba(125,211,252,0.48)', visorGlow: true, trimGlow: true
    },
    {
      id: 'ins_warlord', faction: 'INSURGENT', name: 'Seigneur de Guerre', rarity: 'LEGENDARY', price: 600,
      torso: '#18181b', vest: '#92400e', pants: '#1c1917', boots: '#09090b', accent: '#fbbf24',
      skinTone: '#1c1917', hair: null, headgearType: 'HELMET_VISOR', helmet: '#292524', visor: '#fde047', scarf: '#ea580c',
      weaponBody: '#78350f', weaponAccent: '#fef08a', laserColor: '#f59e0b', badgeTricolore: false,
      backpack: '#451a03', pauldrons: '#d97706', cape: '#7c2d12', camo: 'DESERT', auraColor: 'rgba(249,115,22,0.58)', visorGlow: true, trimGlow: true, goldEngrave: true
    },
    {
      id: 'ins_pyro', faction: 'INSURGENT', name: 'Pyromane Brèche', rarity: 'RARE', price: 250,
      torso: '#7c2d12', vest: '#292524', pants: '#1c1917', boots: '#09090b', accent: '#fb923c',
      skinTone: '#1c1917', hair: null, headgearType: 'BALACLAVA', helmet: '#9a3412', visor: '#fb923c', scarf: '#f97316',
      weaponBody: '#292524', weaponAccent: '#fb923c', laserColor: '#f97316', badgeTricolore: false,
      backpack: '#c2410c', pauldrons: '#ea580c', cape: null, camo: 'DESERT', auraColor: null, visorGlow: true, trimGlow: true
    },
    {
      id: 'ins_bio', faction: 'INSURGENT', name: 'Hazard Toxique', rarity: 'EPIC', price: 410,
      torso: '#1a2e05', vest: '#365314', pants: '#142006', boots: '#090d04', accent: '#a3e635',
      skinTone: '#1c1917', hair: null, headgearType: 'HELMET_VISOR', helmet: '#1a2e05', visor: '#bef264', scarf: '#4d7c0f',
      weaponBody: '#1a2e05', weaponAccent: '#a3e635', laserColor: '#a3e635', badgeTricolore: false,
      backpack: '#365314', pauldrons: '#65a30d', cape: null, camo: 'HEX', auraColor: 'rgba(163,230,53,0.50)', visorGlow: true, trimGlow: true
    },
    {
      id: 'ins_inferno', faction: 'INSURGENT', name: 'Titan Inferno', rarity: 'MYTHIC', price: 990,
      torso: '#1c0b05', vest: '#c2410c', pants: '#140804', boots: '#050201', accent: '#f97316',
      skinTone: '#1c1917', hair: null, headgearType: 'HELMET_VISOR', helmet: '#431407', visor: '#fde047', scarf: '#ef4444',
      weaponBody: '#7c2d12', weaponAccent: '#fde047', laserColor: '#f97316', badgeTricolore: false,
      backpack: '#7c2d12', pauldrons: '#ea580c', cape: '#9a3412', camo: 'HEX', auraColor: 'rgba(249,115,22,0.68)', visorGlow: true, trimGlow: true, goldEngrave: true, mythicFx: true
    },
    {
      id: 'ins_nova', faction: 'INSURGENT', name: 'Anomalie Singularity', rarity: 'SECRET', price: 1580,
      torso: '#0a070d', vest: '#271430', pants: '#060409', boots: '#020103', accent: '#00f5d4',
      skinTone: '#09090b', hair: null, headgearType: 'SHEMAGH', helmet: '#0f172a', visor: '#00f5d4', scarf: '#f97316',
      weaponBody: '#1e1b4b', weaponAccent: '#00f5d4', laserColor: '#00f5d4', badgeTricolore: false,
      backpack: '#271430', pauldrons: '#f97316', cape: '#0a070d', camo: 'HEX', auraColor: 'rgba(0,245,212,0.65)', visorGlow: true, trimGlow: true, goldEngrave: true, secretFx: true
    },
    {
      id: 'ins_nomad', faction: 'INSURGENT', name: 'Nomade des Cendres', rarity: 'RARE', price: 240,
      torso: '#57534e', vest: '#292524', pants: '#44403c', boots: '#1c1917', accent: '#fb923c',
      skinTone: '#d4ac88', hair: null, headgearType: 'SHEMAGH', helmet: '#44403c', visor: '#f97316', scarf: '#a8a29e',
      weaponBody: '#292524', weaponAccent: '#a8a29e', laserColor: null, badgeTricolore: false,
      backpack: '#292524', pauldrons: '#57534e', cape: '#44403c', camo: 'DESERT', auraColor: null, visorGlow: false, trimGlow: false
    },
    {
      id: 'ins_volt', faction: 'INSURGENT', name: 'Saboteur Haute-Tension', rarity: 'EPIC', price: 410,
      torso: '#111827', vest: '#ca8a04', pants: '#0f172a', boots: '#020617', accent: '#facc15',
      skinTone: '#1c1917', hair: null, headgearType: 'HELMET_VISOR', helmet: '#1f2937', visor: '#fef08a', scarf: '#eab308',
      weaponBody: '#1f2937', weaponAccent: '#facc15', laserColor: '#facc15', badgeTricolore: false,
      backpack: '#a16207', pauldrons: '#facc15', cape: null, camo: 'HEX', auraColor: 'rgba(250,204,21,0.52)', visorGlow: true, trimGlow: true
    },
    {
      id: 'ins_emperor', faction: 'INSURGENT', name: 'Tyran d\'Obsidienne', rarity: 'LEGENDARY', price: 630,
      torso: '#09090b', vest: '#27272a', pants: '#09090b', boots: '#020202', accent: '#f97316',
      skinTone: '#18181b', hair: null, headgearType: 'HELMET_VISOR', helmet: '#18181b', visor: '#fb923c', scarf: '#c2410c',
      weaponBody: '#18181b', weaponAccent: '#fbbf24', laserColor: '#f97316', badgeTricolore: false,
      backpack: '#27272a', pauldrons: '#ea580c', cape: '#1c1917', camo: 'HEX', auraColor: 'rgba(249,115,22,0.58)', visorGlow: true, trimGlow: true, goldEngrave: true
    },
    {
      id: 'ins_magma', faction: 'INSURGENT', name: 'Colosse Magma', rarity: 'MYTHIC', price: 1020,
      torso: '#1a0602', vest: '#ea580c', pants: '#0d0301', boots: '#050100', accent: '#fde047',
      skinTone: '#1c1917', hair: null, headgearType: 'HELMET_VISOR', helmet: '#7c2d12', visor: '#fef08a', scarf: '#dc2626',
      weaponBody: '#431407', weaponAccent: '#fb923c', laserColor: '#ff2e63', badgeTricolore: false,
      backpack: '#9a3412', pauldrons: '#f97316', cape: '#7c2d12', camo: 'HEX', auraColor: 'rgba(234,88,12,0.72)', visorGlow: true, trimGlow: true, goldEngrave: true, mythicFx: true
    },
    {
      id: 'ins_eclipse', faction: 'INSURGENT', name: 'Éclipse Stellaire', rarity: 'LEGENDARY', price: 660,
      torso: '#05030b', vest: '#1e1b4b', pants: '#020105', boots: '#010003', accent: '#fb923c',
      skinTone: '#020206', hair: null, headgearType: 'HELMET_VISOR', helmet: '#0a0612', visor: '#fdba74', scarf: '#fb923c',
      weaponBody: '#0c0a1a', weaponAccent: '#fb923c', laserColor: '#fb923c', badgeTricolore: false,
      backpack: '#1e1b4b', pauldrons: '#fb923c', cape: '#1c0f24', camo: 'HEX', auraColor: 'rgba(251,146,60,0.56)', visorGlow: true, trimGlow: true, goldEngrave: true
    },
    {
      id: 'ins_vanguard', faction: 'INSURGENT', name: 'Avant-Garde Dorée', rarity: 'LEGENDARY', price: 640,
      torso: '#451a03', vest: '#92400e', pants: '#1c1917', boots: '#09090b', accent: '#fde047',
      skinTone: '#d4ac88', hair: null, headgearType: 'SHEMAGH', helmet: '#78350f', visor: '#fde047', scarf: '#f59e0b',
      weaponBody: '#451a03', weaponAccent: '#fde047', laserColor: '#fbbf24', badgeTricolore: false,
      backpack: '#78350f', pauldrons: '#d97706', cape: '#451a03', camo: 'DESERT', auraColor: 'rgba(245,158,11,0.56)', visorGlow: true, trimGlow: true, goldEngrave: true
    },

    // === RAID ===
    {
      id: 'raid_default', faction: 'RAID', name: 'Opérateur RAID', rarity: 'COMMON', price: 0,
      torso: '#0b1220', vest: '#1e293b', pants: '#0f172a', boots: '#020617', accent: '#60a5fa',
      skinTone: '#020617', hair: null, headgearType: 'HELMET_VISOR', helmet: '#0f172a', visor: '#38bdf8', scarf: '#1e293b',
      weaponBody: '#0f172a', weaponAccent: '#475569', laserColor: '#4ade80', badgeTricolore: true,
      backpack: '#1e293b', pauldrons: '#1e293b', cape: null, camo: null, auraColor: null, visorGlow: true, trimGlow: false
    },
    {
      id: 'raid_winter', faction: 'RAID', name: 'RAID Arctique', rarity: 'RARE', price: 280,
      torso: '#e2e8f0', vest: '#334155', pants: '#cbd5e1', boots: '#0f172a', accent: '#38bdf8',
      skinTone: '#1e293b', hair: null, headgearType: 'HELMET_VISOR', helmet: '#f1f5f9', visor: '#38bdf8', scarf: '#475569',
      weaponBody: '#334155', weaponAccent: '#e2e8f0', laserColor: '#38bdf8', badgeTricolore: true,
      backpack: '#475569', pauldrons: '#cbd5e1', cape: null, camo: 'ARCTIC', auraColor: null, visorGlow: true, trimGlow: true
    },
    {
      id: 'raid_crimson', faction: 'RAID', name: 'RAID Carbone Rouge', rarity: 'EPIC', price: 440,
      torso: '#18181b', vest: '#450a0a', pants: '#09090b', boots: '#020617', accent: '#f43f5e',
      skinTone: '#09090b', hair: null, headgearType: 'HELMET_VISOR', helmet: '#18181b', visor: '#fb7185', scarf: '#7f1d1d',
      weaponBody: '#18181b', weaponAccent: '#f43f5e', laserColor: '#f43f5e', badgeTricolore: true,
      backpack: '#450a0a', pauldrons: '#991b1b', cape: null, camo: 'HEX', auraColor: 'rgba(244,63,94,0.52)', visorGlow: true, trimGlow: true
    },
    {
      id: 'raid_prestige', faction: 'RAID', name: 'RAID Prestige Or', rarity: 'LEGENDARY', price: 680,
      torso: '#0b0f19', vest: '#78350f', pants: '#090d16', boots: '#020617', accent: '#fde047',
      skinTone: '#020617', hair: null, headgearType: 'HELMET_VISOR', helmet: '#111827', visor: '#fef08a', scarf: '#b45309',
      weaponBody: '#92400e', weaponAccent: '#fef08a', laserColor: '#fde047', badgeTricolore: true,
      backpack: '#451a03', pauldrons: '#d97706', cape: '#0f172a', camo: 'HEX', auraColor: 'rgba(253,224,71,0.62)', visorGlow: true, trimGlow: true, goldEngrave: true
    },
    {
      id: 'raid_gign', faction: 'RAID', name: 'Alliance GIGN', rarity: 'RARE', price: 290,
      torso: '#0f1c33', vest: '#1d4ed8', pants: '#0a1324', boots: '#020617', accent: '#93c5fd',
      skinTone: '#020617', hair: null, headgearType: 'HELMET_VISOR', helmet: '#1e3a8a', visor: '#bfdbfe', scarf: '#1e293b',
      weaponBody: '#0f172a', weaponAccent: '#93c5fd', laserColor: '#60a5fa', badgeTricolore: true,
      backpack: '#1e3a8a', pauldrons: '#2563eb', cape: null, camo: null, auraColor: null, visorGlow: true, trimGlow: true
    },
    {
      id: 'raid_plasma', faction: 'RAID', name: 'RAID Plasma Bleu', rarity: 'EPIC', price: 460,
      torso: '#071426', vest: '#0284c7', pants: '#040c18', boots: '#010409', accent: '#22d3ee',
      skinTone: '#020617', hair: null, headgearType: 'HELMET_VISOR', helmet: '#0c4a6e', visor: '#67e8f9', scarf: '#0369a1',
      weaponBody: '#082f49', weaponAccent: '#22d3ee', laserColor: '#22d3ee', badgeTricolore: true,
      backpack: '#0369a1', pauldrons: '#0ea5e9', cape: null, camo: 'HEX', auraColor: 'rgba(34,211,238,0.56)', visorGlow: true, trimGlow: true
    },
    {
      id: 'raid_archon', faction: 'RAID', name: 'Archonte du RAID', rarity: 'MYTHIC', price: 1050,
      torso: '#090b14', vest: '#9f1239', pants: '#05060c', boots: '#010206', accent: '#ff2e63',
      skinTone: '#020617', hair: null, headgearType: 'HELMET_VISOR', helmet: '#1e293b', visor: '#ff2e63', scarf: '#be123c',
      weaponBody: '#1e293b', weaponAccent: '#ff2e63', laserColor: '#ff2e63', badgeTricolore: true,
      backpack: '#881337', pauldrons: '#e11d48', cape: '#0f172a', camo: 'HEX', auraColor: 'rgba(255,46,99,0.68)', visorGlow: true, trimGlow: true, goldEngrave: true, mythicFx: true
    },
    {
      id: 'raid_omega', faction: 'RAID', name: 'Protocole Oméga', rarity: 'SECRET', price: 1650,
      torso: '#03060f', vest: '#0f172a', pants: '#020309', boots: '#010104', accent: '#00f5d4',
      skinTone: '#020617', hair: null, headgearType: 'HELMET_VISOR', helmet: '#0b1220', visor: '#00f5d4', scarf: '#f8fafc',
      weaponBody: '#0b1220', weaponAccent: '#00f5d4', laserColor: '#00f5d4', badgeTricolore: true,
      backpack: '#0f172a', pauldrons: '#00f5d4', cape: '#1e3a8a', camo: 'HEX', auraColor: 'rgba(0,245,212,0.72)', visorGlow: true, trimGlow: true, goldEngrave: true, secretFx: true
    },
    {
      id: 'raid_urban', faction: 'RAID', name: 'RAID Béton Urbain', rarity: 'RARE', price: 290,
      torso: '#475569', vest: '#1e293b', pants: '#334155', boots: '#0f172a', accent: '#cbd5e1',
      skinTone: '#0f172a', hair: null, headgearType: 'HELMET_VISOR', helmet: '#334155', visor: '#93c5fd', scarf: '#475569',
      weaponBody: '#1e293b', weaponAccent: '#94a3b8', laserColor: '#60a5fa', badgeTricolore: true,
      backpack: '#334155', pauldrons: '#475569', cape: null, camo: 'ARCTIC', auraColor: null, visorGlow: true, trimGlow: true
    },
    {
      id: 'raid_phantom', faction: 'RAID', name: 'RAID Spectre Émeraude', rarity: 'EPIC', price: 470,
      torso: '#052e16', vest: '#0f172a', pants: '#02170b', boots: '#010a05', accent: '#10b981',
      skinTone: '#020617', hair: null, headgearType: 'HELMET_VISOR', helmet: '#064e3b', visor: '#34d399', scarf: '#047857',
      weaponBody: '#064e3b', weaponAccent: '#34d399', laserColor: '#10b981', badgeTricolore: true,
      backpack: '#064e3b', pauldrons: '#059669', cape: '#022c22', camo: 'HEX', auraColor: 'rgba(16,185,129,0.56)', visorGlow: true, trimGlow: true
    },
    {
      id: 'raid_titan', faction: 'RAID', name: 'RAID Titan Impérial', rarity: 'LEGENDARY', price: 700,
      torso: '#f8fafc', vest: '#0f172a', pants: '#cbd5e1', boots: '#0f172a', accent: '#fbbf24',
      skinTone: '#020617', hair: null, headgearType: 'HELMET_VISOR', helmet: '#f8fafc', visor: '#fbbf24', scarf: '#1d4ed8',
      weaponBody: '#0f172a', weaponAccent: '#fde047', laserColor: '#fbbf24', badgeTricolore: true,
      backpack: '#1e3a8a', pauldrons: '#fbbf24', cape: '#0f172a', camo: 'ARCTIC', auraColor: 'rgba(251,191,36,0.62)', visorGlow: true, trimGlow: true, goldEngrave: true
    },
    {
      id: 'raid_seraph', faction: 'RAID', name: 'Séraphin d\'Acier', rarity: 'MYTHIC', price: 1080,
      torso: '#e2e8f0', vest: '#1d4ed8', pants: '#1e293b', boots: '#020617', accent: '#ff2e63',
      skinTone: '#0f172a', hair: null, headgearType: 'HELMET_VISOR', helmet: '#f8fafc', visor: '#ff2e63', scarf: '#dc2626',
      weaponBody: '#334155', weaponAccent: '#fef08a', laserColor: '#ff2e63', badgeTricolore: true,
      backpack: '#f8fafc', pauldrons: '#38bdf8', cape: '#e2e8f0', camo: 'HEX', auraColor: 'rgba(255,46,99,0.66)', visorGlow: true, trimGlow: true, goldEngrave: true, mythicFx: true
    },
    {
      id: 'raid_zenith', faction: 'RAID', name: 'Protocole Zénith', rarity: 'LEGENDARY', price: 720,
      torso: '#020617', vest: '#0c4a6e', pants: '#01030a', boots: '#000105', accent: '#38bdf8',
      skinTone: '#020617', hair: null, headgearType: 'HELMET_VISOR', helmet: '#f8fafc', visor: '#38bdf8', scarf: '#0284c7',
      weaponBody: '#0c4a6e', weaponAccent: '#38bdf8', laserColor: '#38bdf8', badgeTricolore: true,
      backpack: '#f8fafc', pauldrons: '#38bdf8', cape: '#0c4a6e', camo: 'HEX', auraColor: 'rgba(56,189,248,0.60)', visorGlow: true, trimGlow: true, goldEngrave: true
    },
    {
      id: 'raid_centurion', faction: 'RAID', name: 'RAID Centurion', rarity: 'LEGENDARY', price: 710,
      torso: '#0f172a', vest: '#b45309', pants: '#090d16', boots: '#020617', accent: '#fde047',
      skinTone: '#020617', hair: null, headgearType: 'HELMET_VISOR', helmet: '#1e293b', visor: '#fde047', scarf: '#991b1b',
      weaponBody: '#1e293b', weaponAccent: '#fde047', laserColor: '#fde047', badgeTricolore: true,
      backpack: '#78350f', pauldrons: '#fbbf24', cape: '#7f1d1d', camo: 'HEX', auraColor: 'rgba(251,191,36,0.60)', visorGlow: true, trimGlow: true, goldEngrave: true
    }
  ];

  const SKIN_MAP = {};
  for (let i = 0; i < SKINS.length; i++) SKIN_MAP[SKINS[i].id] = SKINS[i];

  function defaultProfile() {
    return {
      pseudo: 'Vous',
      credits: 350,
      xp: 0,
      level: 1,
      wins: 0,
      gamesPlayed: 0,
      criminalChance: 10,
      randomEachMatch: false,
      ownedSkins: ['surv_default', 'crim_default', 'pol_default', 'ins_default', 'raid_default'],
      equipped: {
        SURVIVOR: 'surv_default',
        CRIMINAL: 'crim_default',
        POLICE: 'pol_default',
        INSURGENT: 'ins_default',
        RAID: 'raid_default'
      }
    };
  }

  function loadProfile() {
    try {
      const raw = window.localStorage && (window.localStorage.getItem(STORAGE_KEY) || window.localStorage.getItem('traque_raid_profile_v1'));
      if (!raw) return defaultProfile();
      const parsed = JSON.parse(raw);
      const base = defaultProfile();
      return {
        pseudo: typeof parsed.pseudo === 'string' && parsed.pseudo.trim() ? parsed.pseudo.trim().slice(0, 18) : 'Vous',
        credits: typeof parsed.credits === 'number' ? Math.max(0, Math.floor(parsed.credits)) : base.credits,
        xp: typeof parsed.xp === 'number' ? Math.max(0, Math.floor(parsed.xp)) : 0,
        level: typeof parsed.level === 'number' ? Math.max(1, Math.floor(parsed.level)) : 1,
        wins: typeof parsed.wins === 'number' ? Math.max(0, Math.floor(parsed.wins)) : 0,
        gamesPlayed: typeof parsed.gamesPlayed === 'number' ? Math.max(0, Math.floor(parsed.gamesPlayed)) : 0,
        criminalChance: typeof parsed.criminalChance === 'number' ? Math.max(10, Math.min(100, Math.round(parsed.criminalChance))) : 10,
        randomEachMatch: !!parsed.randomEachMatch,
        ownedSkins: Array.isArray(parsed.ownedSkins) ? parsed.ownedSkins.filter(function (id) { return !!SKIN_MAP[id]; }) : base.ownedSkins,
        equipped: Object.assign({}, base.equipped, parsed.equipped || {})
      };
    } catch (e) {
      return defaultProfile();
    }
  }

  let profile = loadProfile();

  function saveProfile() {
    try {
      if (window.localStorage) window.localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
    } catch (e) {}
    if (window.Traque.Accounts && window.Traque.Accounts.isLoggedIn()) {
      window.Traque.Accounts.syncProfile(profile);
    }
  }

  function applyAccountProfile(pseudo, serverProf) {
    const base = defaultProfile();
    const p = serverProf || {};
    profile = {
      pseudo: pseudo || (typeof p.pseudo === 'string' && p.pseudo.trim() ? p.pseudo.trim().slice(0, 18) : base.pseudo),
      credits: typeof p.credits === 'number' ? Math.max(0, Math.floor(p.credits)) : base.credits,
      xp: typeof p.xp === 'number' ? Math.max(0, Math.floor(p.xp)) : 0,
      level: typeof p.level === 'number' ? Math.max(1, Math.floor(p.level)) : 1,
      wins: typeof p.wins === 'number' ? Math.max(0, Math.floor(p.wins)) : 0,
      gamesPlayed: typeof p.gamesPlayed === 'number' ? Math.max(0, Math.floor(p.gamesPlayed)) : 0,
      criminalChance: typeof p.criminalChance === 'number' ? Math.max(10, Math.min(100, Math.round(p.criminalChance))) : 10,
      randomEachMatch: !!p.randomEachMatch,
      ownedSkins: Array.isArray(p.ownedSkins) ? p.ownedSkins.filter(function (id) { return !!SKIN_MAP[id]; }) : base.ownedSkins,
      equipped: Object.assign({}, base.equipped, p.equipped || {})
    };
    if (!profile.ownedSkins.length) profile.ownedSkins = base.ownedSkins.slice();
    try {
      if (window.localStorage) window.localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
    } catch (e) {}
    return profile;
  }

  function resetToGuest() {
    profile = defaultProfile();
    try {
      if (window.localStorage) window.localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
    } catch (e) {}
    return profile;
  }

  function xpForNextLevel(level) {
    return 150 + (level - 1) * 90;
  }

  function getRank(level) {
    let rank = RANKS[0].label;
    for (let i = 0; i < RANKS.length; i++) {
      if (level >= RANKS[i].minLevel) rank = RANKS[i].label;
    }
    return rank;
  }

  function getPseudo() {
    const p = (profile.pseudo || '').trim();
    return p ? p.slice(0, 18) : 'Vous';
  }

  function setPseudo(val) {
    const clean = String(val || '').replace(/\s+/g, ' ').trim().slice(0, 18);
    profile.pseudo = clean || 'Vous';
    saveProfile();
    return profile.pseudo;
  }

  function getCriminalChance() {
    return Math.max(10, Math.min(100, Math.round(profile.criminalChance || 10)));
  }

  function rollStartingRole() {
    const prevChance = getCriminalChance();
    const isCriminal = (Math.random() * 100) < prevChance;
    if (isCriminal) {
      profile.criminalChance = 10;
      saveProfile();
      return { role: 'CRIMINAL', prevChance: prevChance, nextChance: 10 };
    }
    profile.criminalChance = Math.min(100, prevChance + 10);
    saveProfile();
    return { role: 'SURVIVOR', prevChance: prevChance, nextChance: profile.criminalChance };
  }

  function getProfile() { return profile; }
  function getSkinById(id) { return SKIN_MAP[id] || SKIN_MAP.surv_default; }
  function getSkinsByFaction(faction) {
    return SKINS
      .filter(function (s) { return s.faction === faction; })
      .sort(function (a, b) {
        const ra = RARITY_ORDER[a.rarity] !== undefined ? RARITY_ORDER[a.rarity] : 99;
        const rb = RARITY_ORDER[b.rarity] !== undefined ? RARITY_ORDER[b.rarity] : 99;
        if (ra !== rb) return ra - rb;
        return (a.price || 0) - (b.price || 0);
      });
  }
  function getOwnedByFaction(faction) {
    return SKINS.filter(function (s) { return s.faction === faction && isOwned(s.id); });
  }
  function getEquippedSkinId(faction) {
    if (profile.randomEachMatch) {
      const owned = getOwnedByFaction(faction);
      if (owned.length > 0) return owned[Math.floor(Math.random() * owned.length)].id;
    }
    return profile.equipped[faction] || (getSkinsByFaction(faction)[0] || {}).id;
  }
  function getStaticEquippedSkinId(faction) {
    return profile.equipped[faction] || (getSkinsByFaction(faction)[0] || {}).id;
  }
  function isOwned(skinId) { return profile.ownedSkins.indexOf(skinId) !== -1; }

  function equipSkin(skinId) {
    const skin = SKIN_MAP[skinId];
    if (!skin || !isOwned(skinId)) return { ok: false };
    profile.equipped[skin.faction] = skinId;
    saveProfile();
    return { ok: true, skin: skin };
  }

  function equipRandomForFaction(faction) {
    const owned = getOwnedByFaction(faction);
    if (!owned.length) return null;
    const current = profile.equipped[faction];
    let pool = owned;
    if (owned.length > 1) pool = owned.filter(function (s) { return s.id !== current; });
    const pick = pool[Math.floor(Math.random() * pool.length)];
    profile.equipped[faction] = pick.id;
    saveProfile();
    return pick;
  }

  function equipRandomAll() {
    const factions = ['SURVIVOR', 'CRIMINAL', 'POLICE', 'INSURGENT', 'RAID'];
    const picks = {};
    for (let i = 0; i < factions.length; i++) {
      picks[factions[i]] = equipRandomForFaction(factions[i]);
    }
    return picks;
  }

  function setRandomEachMatch(val) {
    profile.randomEachMatch = !!val;
    saveProfile();
    return profile.randomEachMatch;
  }

  function isRandomEachMatch() {
    return !!profile.randomEachMatch;
  }

  function addXp(amount) {
    profile.xp += Math.max(0, Math.floor(amount));
    let leveledUp = 0;
    while (profile.xp >= xpForNextLevel(profile.level)) {
      profile.xp -= xpForNextLevel(profile.level);
      profile.level++;
      leveledUp++;
    }
    return leveledUp;
  }

  function openCrate(crateType) {
    const crate = CRATES[crateType] || CRATES.tactique;
    if (profile.credits < crate.cost) return { ok: false, reason: 'insufficient_credits' };
    profile.credits -= crate.cost;

    const r = Math.random();
    let rarity = 'RARE';
    if (crate.id === 'mythique') {
      // Secret 4% · Mythique 24% · Légendaire 54% · Épique 18%
      if (r < 0.04) rarity = 'SECRET';
      else if (r < 0.28) rarity = 'MYTHIC';
      else if (r < 0.82) rarity = 'LEGENDARY';
      else rarity = 'EPIC';
    } else if (crate.id === 'elite') {
      // Secret 1% · Mythique 10% · Légendaire 35% · Épique 54%
      if (r < 0.01) rarity = 'SECRET';
      else if (r < 0.11) rarity = 'MYTHIC';
      else if (r < 0.46) rarity = 'LEGENDARY';
      else rarity = 'EPIC';
    } else if (crate.id === 'speciale') {
      // Secret 0,5% · Mythique 3,5% · Légendaire 16% · Épique 38% · Rare 42%
      if (r < 0.005) rarity = 'SECRET';
      else if (r < 0.04) rarity = 'MYTHIC';
      else if (r < 0.20) rarity = 'LEGENDARY';
      else if (r < 0.58) rarity = 'EPIC';
      else rarity = 'RARE';
    } else {
      // Tactique : Secret 0,05% · Mythique 0,95% · Légendaire 6% · Épique 25% · Rare 68%
      if (r < 0.0005) rarity = 'SECRET';
      else if (r < 0.01) rarity = 'MYTHIC';
      else if (r < 0.07) rarity = 'LEGENDARY';
      else if (r < 0.32) rarity = 'EPIC';
      else rarity = 'RARE';
    }

    const pool = SKINS.filter(function (s) { return s.rarity === rarity && s.price > 0; });
    const picked = pool[Math.floor(Math.random() * pool.length)];
    let duplicate = false;
    let refund = 0;
    let bonusXp = 0;

    if (isOwned(picked.id)) {
      duplicate = true;
      const mult = rarity === 'SECRET' ? 0.72 : (rarity === 'MYTHIC' ? 0.68 : (crate.id === 'elite' ? 0.62 : 0.55));
      refund = Math.round(picked.price * mult);
      bonusXp = rarity === 'SECRET' ? 220 : (rarity === 'MYTHIC' ? 150 : (crate.id === 'elite' ? 80 : 45));
      profile.credits += refund;
      addXp(bonusXp);
    } else {
      profile.ownedSkins.push(picked.id);
      profile.equipped[picked.faction] = picked.id;
    }

    saveProfile();
    return { ok: true, skin: picked, crate: crate, duplicate: duplicate, refund: refund, bonusXp: bonusXp };
  }

  function buildRouletteStrip(winningSkin) {
    const nonDefault = SKINS.filter(function (s) { return s.price > 0; });
    const strip = [];
    for (let i = 0; i < 22; i++) {
      if (i === 17) strip.push(winningSkin);
      else strip.push(nonDefault[Math.floor(Math.random() * nonDefault.length)]);
    }
    return strip;
  }

  function grantMatchRewards(opts) {
    const won = !!opts.playerWon;
    const kills = Math.max(0, opts.kills || 0);
    const phaseIndex = Math.max(0, opts.phaseIndex || 0);

    const baseCredits = won ? 250 : 75;
    const baseXp = won ? 180 : 65;
    const killCredits = kills * 35;
    const killXp = kills * 25;
    const waveCredits = phaseIndex * 20;
    const waveXp = phaseIndex * 15;

    const totalXp = baseXp + killXp + waveXp;
    const levelsGained = addXp(totalXp);
    const levelBonus = levelsGained * 120;
    const totalCredits = baseCredits + killCredits + waveCredits + levelBonus;

    profile.credits += totalCredits;
    profile.gamesPlayed++;
    if (won) profile.wins++;
    saveProfile();

    return {
      won: won, baseCredits: baseCredits, killCredits: killCredits,
      waveCredits: waveCredits, levelBonus: levelBonus,
      totalCredits: totalCredits, totalXp: totalXp,
      levelsGained: levelsGained, newLevel: profile.level, newRank: getRank(profile.level),
      credits: profile.credits, xp: profile.xp, xpNeeded: xpForNextLevel(profile.level)
    };
  }

  window.Traque.Progression = {
    RARITY_INFO: RARITY_INFO,
    CRATES: CRATES,
    SKINS: SKINS,
    getProfile: getProfile,
    applyAccountProfile: applyAccountProfile,
    resetToGuest: resetToGuest,
    getPseudo: getPseudo,
    setPseudo: setPseudo,
    getCriminalChance: getCriminalChance,
    rollStartingRole: rollStartingRole,
    getRank: getRank,
    xpForNextLevel: xpForNextLevel,
    getSkinById: getSkinById,
    getSkinsByFaction: getSkinsByFaction,
    getOwnedByFaction: getOwnedByFaction,
    getEquippedSkinId: getEquippedSkinId,
    getStaticEquippedSkinId: getStaticEquippedSkinId,
    isOwned: isOwned,
    equipSkin: equipSkin,
    equipRandomForFaction: equipRandomForFaction,
    equipRandomAll: equipRandomAll,
    setRandomEachMatch: setRandomEachMatch,
    isRandomEachMatch: isRandomEachMatch,
    openCrate: openCrate,
    buildRouletteStrip: buildRouletteStrip,
    grantMatchRewards: grantMatchRewards
  };
})();
