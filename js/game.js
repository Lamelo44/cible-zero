window.Traque = window.Traque || {};

(function () {
  const C = window.Traque.Config;
  const IC = window.Traque.Icons;
  const S_SET = window.Traque.Settings;
  const A = window.Traque.Audio;
  const M = window.Traque.Music;
  const V = window.Traque.Voice;
  const ACC = window.Traque.Accounts;
  const P_CAT = window.Traque.Progression;
  const GM = window.Traque.GameMap;
  const E = window.Traque.Entities;
  const AI = window.Traque.AI;
  const R = window.Traque.Renderer;
  const MP = window.Traque.Multiplayer;

  // === Références DOM ===
  const canvas = document.getElementById('gameCanvas');
  const ctx = canvas.getContext('2d', { alpha: false });
  const minimapCanvas = document.getElementById('minimapCanvas');
  const mctx = minimapCanvas.getContext('2d', { alpha: false });

  const menuOverlay = document.getElementById('menuOverlay');
  const pauseOverlay = document.getElementById('pauseOverlay');
  const endOverlay = document.getElementById('endOverlay');
  const hud = document.getElementById('hud');
  const vignetteOverlay = document.getElementById('vignetteOverlay');
  const goreOverlay = document.getElementById('goreOverlay');
  const flashOverlay = document.getElementById('flashOverlay');

  const startBtn = document.getElementById('startBtn');
  const musicBtn = document.getElementById('musicBtn');
  const muteBtn = document.getElementById('muteBtn');
  const pauseBtn = document.getElementById('pauseBtn');
  const resumeBtn = document.getElementById('resumeBtn');
  const pauseRestartBtn = document.getElementById('pauseRestartBtn');
  const pauseMenuBtn = document.getElementById('pauseMenuBtn');
  const restartBtn = document.getElementById('restartBtn');
  const menuBtn = document.getElementById('menuBtn');
  const speedToggleBtn = document.getElementById('speedToggleBtn');

  const phaseBadge = document.getElementById('phaseBadge');
  const matchTimer = document.getElementById('matchTimer');
  const timelineFill = document.getElementById('timelineFill');
  const markerHunt = document.getElementById('markerHunt');
  const markerPolice = document.getElementById('markerPolice');
  const markerInsurgent = document.getElementById('markerInsurgent');
  const markerRaid = document.getElementById('markerRaid');

  const countSurvivors = document.getElementById('countSurvivors');
  const countOrder = document.getElementById('countOrder');
  const countCriminals = document.getElementById('countCriminals');

  const eventBanner = document.getElementById('eventBanner');
  const eventBannerTitle = document.getElementById('eventBannerTitle');
  const eventBannerSub = document.getElementById('eventBannerSub');
  const killFeed = document.getElementById('killFeed');
  const minimapLabel = document.getElementById('minimapLabel');

  function syncMapUI(gameMap) {
    if (minimapLabel && gameMap && gameMap.shortLabel) {
      minimapLabel.textContent = gameMap.shortLabel;
    }
  }

  const roleBadge = document.getElementById('roleBadge');
  const stealthStatus = document.getElementById('stealthStatus');
  const hpBar = document.getElementById('hpBar');
  const hpText = document.getElementById('hpText');
  const armorBar = document.getElementById('armorBar');
  const armorText = document.getElementById('armorText');
  const staminaBar = document.getElementById('staminaBar');
  const weaponName = document.getElementById('weaponName');
  const ammoText = document.getElementById('ammoText');
  const abilityName = document.getElementById('abilityName');
  const abilityCd = document.getElementById('abilityCd');
  const interactPrompt = document.getElementById('interactPrompt');
  const cinemaTop = document.getElementById('cinemaTop');
  const cinemaBottom = document.getElementById('cinemaBottom');
  const vanIntroHud = document.getElementById('vanIntroHud');
  const vanBadge = document.getElementById('vanBadge');
  const vanTelemetry = document.getElementById('vanTelemetry');
  const vanCountdown = document.getElementById('vanCountdown');
  const vanSkipHint = document.getElementById('vanSkipHint');
  const vanDialogue = document.getElementById('vanDialogue');
  const vanProgressFill = document.getElementById('vanProgressFill');

  const spectatorBanner = document.getElementById('spectatorBanner');
  const spectatorTitle = document.getElementById('spectatorTitle');
  const spectatorSub = document.getElementById('spectatorSub');
  const respawnTimerEl = document.getElementById('respawnTimer');
  const spectateTargetEl = document.getElementById('spectateTarget');

  const endBadge = document.getElementById('endBadge');
  const endTitle = document.getElementById('endTitle');
  const endSubtitle = document.getElementById('endSubtitle');
  const endStats = document.getElementById('endStats');
  const endRewards = document.getElementById('endRewards');

  const openAccountBtn = document.getElementById('openAccountBtn');
  const openSettingsBtn = document.getElementById('openSettingsBtn');
  const pauseSettingsBtn = document.getElementById('pauseSettingsBtn');
  const fpsBadge = document.getElementById('fpsBadge');

  const settingsOverlay = document.getElementById('settingsOverlay');
  const closeSettingsBtn = document.getElementById('closeSettingsBtn');
  const qualityDesc = document.getElementById('qualityDesc');
  const sfxVolSlider = document.getElementById('sfxVolSlider');
  const sfxVolVal = document.getElementById('sfxVolVal');
  const musicVolSlider = document.getElementById('musicVolSlider');
  const musicVolVal = document.getElementById('musicVolVal');
  const voiceSelect = document.getElementById('voiceSelect');
  const testVoiceBtn = document.getElementById('testVoiceBtn');
  const setGore = document.getElementById('setGore');
  const setShake = document.getElementById('setShake');
  const setFps = document.getElementById('setFps');

  const accountOverlay = document.getElementById('accountOverlay');
  const closeAccountBtn = document.getElementById('closeAccountBtn');
  const accountServerBadge = document.getElementById('accountServerBadge');
  const accountAuthView = document.getElementById('accountAuthView');
  const accountSignedInView = document.getElementById('accountSignedInView');
  const authTabLogin = document.getElementById('authTabLogin');
  const authTabRegister = document.getElementById('authTabRegister');
  const authPseudo = document.getElementById('authPseudo');
  const pseudoAvailMsg = document.getElementById('pseudoAvailMsg');
  const authPassword = document.getElementById('authPassword');
  const authConfirmWrap = document.getElementById('authConfirmWrap');
  const authConfirm = document.getElementById('authConfirm');
  const authFeedback = document.getElementById('authFeedback');
  const authSubmitBtn = document.getElementById('authSubmitBtn');
  const accountUserTitle = document.getElementById('accountUserTitle');
  const accountUserSummary = document.getElementById('accountUserSummary');
  const logoutBtn = document.getElementById('logoutBtn');

  const openFriendsBtn = document.getElementById('openFriendsBtn');
  const friendsNotifBadge = document.getElementById('friendsNotifBadge');
  const friendsOverlay = document.getElementById('friendsOverlay');
  const friendsModeBadge = document.getElementById('friendsModeBadge');
  const friendsGuestView = document.getElementById('friendsGuestView');
  const friendsGoLoginBtn = document.getElementById('friendsGoLoginBtn');
  const friendsSignedInView = document.getElementById('friendsSignedInView');
  const friendSearchInput = document.getElementById('friendSearchInput');
  const sendFriendReqBtn = document.getElementById('sendFriendReqBtn');
  const friendFeedback = document.getElementById('friendFeedback');
  const tabFriendsList = document.getElementById('tabFriendsList');
  const tabFriendsIncoming = document.getElementById('tabFriendsIncoming');
  const tabFriendsOutgoing = document.getElementById('tabFriendsOutgoing');
  const friendsCountLbl = document.getElementById('friendsCountLbl');
  const incomingCountLbl = document.getElementById('incomingCountLbl');
  const outgoingCountLbl = document.getElementById('outgoingCountLbl');
  const friendsListWrap = document.getElementById('friendsListWrap');
  const friendsDirectoryWrap = document.getElementById('friendsDirectoryWrap');
  const friendsDirectoryList = document.getElementById('friendsDirectoryList');
  const closeFriendsBtn = document.getElementById('closeFriendsBtn');
  let activeFriendsTab = 'friends';
  let lastFriendsData = { friends: [], incoming: [], outgoing: [], directory: [] };

  let authMode = 'login';
  let pseudoCheckTimer = null;
  let fpsAccum = 0;
  let fpsFrames = 0;

  const menuRank = document.getElementById('menuRank');
  const chanceSurvivorVal = document.getElementById('chanceSurvivorVal');
  const chanceCriminalVal = document.getElementById('chanceCriminalVal');
  const chanceBarCriminal = document.getElementById('chanceBarCriminal');
  const roleSpinOverlay = document.getElementById('roleSpinOverlay');
  const roleStrip = document.getElementById('roleStrip');
  const roleSpinOdds = document.getElementById('roleSpinOdds');
  const roleSpinResult = document.getElementById('roleSpinResult');
  const roleSpinSub = document.getElementById('roleSpinSub');
  let isRoleSpinning = false;
  const menuXpText = document.getElementById('menuXpText');
  const menuXpFill = document.getElementById('menuXpFill');
  const menuCredits = document.getElementById('menuCredits');
  const openCratesBtn = document.getElementById('openCratesBtn');
  const openLockerBtn = document.getElementById('openLockerBtn');
  const endShopBtn = document.getElementById('endShopBtn');

  const shopOverlay = document.getElementById('shopOverlay');
  const shopTitle = document.getElementById('shopTitle');
  const closeShopBtn = document.getElementById('closeShopBtn');
  const shopCredits = document.getElementById('shopCredits');
  const tabViewCrates = document.getElementById('tabViewCrates');
  const tabViewLocker = document.getElementById('tabViewLocker');
  const cratesView = document.getElementById('cratesView');
  const lockerView = document.getElementById('lockerView');
  const shopGrid = document.getElementById('shopGrid');

  const openCrateStdBtn = document.getElementById('openCrateStdBtn');
  const openCrateSpecBtn = document.getElementById('openCrateSpecBtn');
  const openCrateEliteBtn = document.getElementById('openCrateEliteBtn');
  const openCrateMythicBtn = document.getElementById('openCrateMythicBtn');
  const rouletteWrap = document.getElementById('rouletteWrap');
  const rouletteStrip = document.getElementById('rouletteStrip');
  const crateReveal = document.getElementById('crateReveal');
  const crateRevealCanvas = document.getElementById('crateRevealCanvas');
  const crateRevealRarity = document.getElementById('crateRevealRarity');
  const crateRevealName = document.getElementById('crateRevealName');
  const crateRevealSub = document.getElementById('crateRevealSub');

  const randomFactionBtn = document.getElementById('randomFactionBtn');
  const randomAllBtn = document.getElementById('randomAllBtn');
  const randomEachMatchToggle = document.getElementById('randomEachMatchToggle');

  const voiceMuteBtn = document.getElementById('voiceMuteBtn');
  const voiceSpeakers = document.getElementById('voiceSpeakers');
  const micBtn = document.getElementById('micBtn');
  const micMeterFill = document.getElementById('micMeterFill');
  const micStatus = document.getElementById('micStatus');

  // === Références DOM Multijoueur (?v=21) ===
  const modeSoloBtn = document.getElementById('modeSoloBtn');
  const modeMultiBtn = document.getElementById('modeMultiBtn');
  const soloMenuGrid = document.getElementById('soloMenuGrid');
  const soloMenuActions = document.getElementById('soloMenuActions');
  const multiMenuPanel = document.getElementById('multiMenuPanel');
  const mpPacingSelect = document.getElementById('mpPacingSelect');
  const mpFillBotsCheck = document.getElementById('mpFillBotsCheck');
  const mpCreateBtn = document.getElementById('mpCreateBtn');
  const mpRefreshRoomsBtn = document.getElementById('mpRefreshRoomsBtn');
  const mpJoinCodeInput = document.getElementById('mpJoinCodeInput');
  const mpJoinCodeBtn = document.getElementById('mpJoinCodeBtn');
  const mpRoomsList = document.getElementById('mpRoomsList');
  const mpMenuFeedback = document.getElementById('mpMenuFeedback');
  const mpHudBadge = document.getElementById('mpHudBadge');

  const multiLobbyOverlay = document.getElementById('multiLobbyOverlay');
  const mpLobbyStatus = document.getElementById('mpLobbyStatus');
  const mpLobbyCode = document.getElementById('mpLobbyCode');
  const mpCopyCodeBtn = document.getElementById('mpCopyCodeBtn');
  const mpLobbyPlayers = document.getElementById('mpLobbyPlayers');
  const mpHostControls = document.getElementById('mpHostControls');
  const mpLobbyPacing = document.getElementById('mpLobbyPacing');
  const mpLobbyBotsCheck = document.getElementById('mpLobbyBotsCheck');
  const mpGuestInfo = document.getElementById('mpGuestInfo');
  const mpLobbyFeedback = document.getElementById('mpLobbyFeedback');
  const mpLeaveLobbyBtn = document.getElementById('mpLeaveLobbyBtn');
  const mpStartMatchBtn = document.getElementById('mpStartMatchBtn');
  const variantTraqueBtn = document.getElementById('variantTraqueBtn');
  const variantSiegeBtn = document.getElementById('variantSiegeBtn');
  const traqueOddsCard = document.getElementById('traqueOddsCard');
  const siegeRoleCard = document.getElementById('siegeRoleCard');
  const roleSectionHeading = document.getElementById('roleSectionHeading');
  const siegeObjBadge = document.getElementById('siegeObjBadge');

  let menuRenderAccum = 0;
  let menuFrameDirty = true;
  let minimapAccum = 1;
  let skinAnimAccum = 0;
  let cachedAnimCanvases = [];

  let gameMode = 'SOLO'; // 'SOLO' | 'MULTI'
  let selectedGameVariant = 'TRAQUE'; // 'TRAQUE' | 'SIEGE'
  let selectedSiegeRole = 'RANDOM'; // 'RANDOM' | 'RAID' | 'CRIMINAL'
  let mpRoomsPollTimer = null;
  let mpLobbyPollTimer = null;
  let mpLastRoomSnapshot = null;

  let activeShopFaction = 'SURVIVOR';
  let isSpinning = false;

  // === Sélections du menu ===
  let selectedRole = 'SURVIVOR';
  let selectedPacingKey = 'standard';

  // === État global ===
  let state = null;
  let lastTs = 0;
  let width = 1280;
  let height = 720;

  const keys = {};
  const mouse = { x: 640, y: 360, down: false, rightDown: false };

  function resize() {
    const spec = S_SET ? S_SET.getQualitySpec() : { maxDpr: 2 };
    const dpr = Math.min(window.devicePixelRatio || 1, spec.maxDpr || 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    canvas.style.width = width + 'px';
    canvas.style.height = height + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  window.addEventListener('resize', resize);
  resize();

  function formatTime(sec) {
    const s = Math.max(0, Math.ceil(sec));
    const m = Math.floor(s / 60);
    const r = s % 60;
    return (m < 10 ? '0' : '') + m + ':' + (r < 10 ? '0' : '') + r;
  }

  function clampCamera(x, y) {
    const s = state && state.gameMap ? state.gameMap.size : C.MAP_SIZE;
    const min = 5.5;
    const max = s - 5.5;
    return {
      x: Math.max(min, Math.min(max, x)),
      y: Math.max(min, Math.min(max, y))
    };
  }

  function initMenuWorld() {
    menuFrameDirty = true;
    const gameMap = GM.createMap();
    gameMap.activatePoliceUnits();
    syncMapUI(gameMap);
    state = {
      mode: 'MENU',
      gameMap: gameMap,
      camera: { x: 27, y: 27, zoom: 1.34 },
      agents: [],
      bullets: [],
      throwables: [],
      smokes: [],
      ripples: [],
      particles: [],
      pings: [],
      time: 0,
      viewer: null,
      flashAlpha: 0
    };
  }

  function showBanner(title, sub, kind, duration) {
    eventBannerTitle.textContent = title;
    eventBannerSub.textContent = sub;
    eventBanner.className = 'event-banner ' + (kind || '');
    state.bannerTimer = duration || 4.2;
    if (state && state.mp && state.mp.mode === 'HOST') {
      pushMpEvent({ t: 'BANNER', title: title, sub: sub, kind: kind || '', d: duration || 4.2 });
    }
  }

  function pushFeed(text, factionKey) {
    const item = document.createElement('div');
    item.className = 'feed-item ' + (factionKey ? factionKey.toLowerCase() : '');
    item.textContent = text;
    killFeed.insertBefore(item, killFeed.firstChild);
    while (killFeed.children.length > 5) {
      killFeed.removeChild(killFeed.lastChild);
    }
    setTimeout(function () {
      if (item.parentNode) item.parentNode.removeChild(item);
    }, 6500);
    if (state && state.mp && state.mp.mode === 'HOST') {
      pushMpEvent({ t: 'FEED', text: text, f: factionKey || '' });
    }
  }

  function pickSpawn(faction, usedCount) {
    const arr = state.gameMap.spawns[faction];
    const base = arr[usedCount % arr.length];
    return state.gameMap.findSafeSpawn(
      base.x + (Math.random() - 0.5) * 0.25,
      base.y + (Math.random() - 0.5) * 0.25,
      0.27
    );
  }

  function takeName(faction) {
    const pool = C.NAMES[faction];
    const idx = state.nameCounters[faction] || 0;
    state.nameCounters[faction] = idx + 1;
    if (idx < pool.length) return pool[idx];
    return C.FACTIONS[faction].shortLabel + '-' + (idx + 1);
  }

  function buildRoleCardEl(role) {
    const el = document.createElement('div');
    const isCrim = role === 'CRIMINAL';
    el.className = 'mm2-card ' + (isCrim ? 'criminal' : 'survivor');
    const icon = document.createElement('div');
    icon.className = 'mm2-icon';
    icon.innerHTML = IC.svg(isCrim ? 'skull' : 'shield', 34);
    const lbl = document.createElement('div');
    lbl.className = 'mm2-label';
    lbl.textContent = isCrim ? 'CRIMINEL' : 'SURVIVANT';
    el.appendChild(icon);
    el.appendChild(lbl);
    return el;
  }

  function beginRoleSpin() {
    if (isRoleSpinning) return;
    isRoleSpinning = true;
    A.stopVehicleEngine(false);
    A.unlock();
    M.init();

    const roleDraw = P_CAT.rollStartingRole();
    const crimPct = roleDraw.prevChance;
    const totalCards = 34;
    const winIndex = 26;
    const cardW = 152;
    const gap = 12;
    const stride = cardW + gap;

    // Génère la bande en respectant la probabilité réelle + un "near-miss" dramatique à côté
    const cards = [];
    roleStrip.innerHTML = '';
    for (let i = 0; i < totalCards; i++) {
      let r;
      if (i === winIndex) {
        r = roleDraw.role;
      } else if (i === winIndex - 1 && crimPct < 100 && crimPct > 0) {
        r = roleDraw.role === 'CRIMINAL' ? 'SURVIVOR' : 'CRIMINAL';
      } else {
        r = (Math.random() * 100 < crimPct) ? 'CRIMINAL' : 'SURVIVOR';
      }
      const el = buildRoleCardEl(r);
      roleStrip.appendChild(el);
      cards.push(el);
    }

    roleStrip.style.transform = 'translateX(0px)';
    menuOverlay.classList.add('hidden');
    pauseOverlay.classList.add('hidden');
    endOverlay.classList.add('hidden');
    roleSpinOverlay.classList.remove('hidden');

    roleSpinOdds.textContent = 'Survivant ' + (100 - crimPct) + '%  ·  Criminel ' + crimPct + '%';
    roleSpinResult.innerHTML = '&nbsp;';
    roleSpinResult.className = 'mm2-result';
    roleSpinSub.innerHTML = '&nbsp;';

    const trackW = (roleStrip.parentElement && roleStrip.parentElement.clientWidth) || Math.min(880, window.innerWidth * 0.94);
    const jitter = (Math.random() - 0.5) * 34; // léger décalage naturel dans la carte gagnante
    const finalX = -(winIndex * stride + cardW * 0.5 - trackW * 0.5 + jitter);

    const duration = 2700;
    const startTime = performance.now();
    let lastCardIdx = -1;

    function tick(now) {
      const p = Math.min(1, (now - startTime) / duration);
      const eased = 1 - Math.pow(1 - p, 5);
      const curX = eased * finalX;
      roleStrip.style.transform = 'translateX(' + curX.toFixed(1) + 'px)';

      const centerPos = -curX + trackW * 0.5;
      const curIdx = Math.floor(centerPos / stride);
      if (curIdx !== lastCardIdx) {
        lastCardIdx = curIdx;
        if (p < 0.97) A.playCrateTick();
      }

      if (p < 1) {
        requestAnimationFrame(tick);
      } else {
        cards[winIndex].classList.add('winner');
        if (roleDraw.role === 'CRIMINAL') {
          roleSpinResult.textContent = 'CRIMINEL';
          roleSpinResult.className = 'mm2-result criminal';
          roleSpinSub.textContent = 'Chance Criminel réinitialisée à 10%';
          A.playCrateOpen('LEGENDARY');
        } else {
          roleSpinResult.textContent = 'SURVIVANT';
          roleSpinResult.className = 'mm2-result survivor';
          roleSpinSub.textContent = 'Prochaine chance Criminel : ' + roleDraw.nextChance + '%';
          A.playPing();
        }
        updateProfileUI();
        setTimeout(function () {
          roleSpinOverlay.classList.add('hidden');
          isRoleSpinning = false;
          startMatchWithDraw(roleDraw);
        }, 1100);
      }
    }
    requestAnimationFrame(tick);
  }

  function buildSiegeCardEl(role) {
    const el = document.createElement('div');
    const isRaid = role === 'RAID';
    el.className = 'mm2-card ' + (isRaid ? 'raid' : 'criminal');
    const icon = document.createElement('div');
    icon.className = 'mm2-icon';
    icon.innerHTML = IC.svg(isRaid ? 'shield' : 'skull', 34);
    const lbl = document.createElement('div');
    lbl.className = 'mm2-label';
    lbl.textContent = isRaid ? 'RAID' : 'CRIMINEL';
    el.appendChild(icon);
    el.appendChild(lbl);
    return el;
  }

  function beginSiegeRoleSpin() {
    if (isRoleSpinning) return;
    isRoleSpinning = true;
    A.stopVehicleEngine(false);
    A.unlock();
    M.init();

    const wonRole = Math.random() < 0.5 ? 'RAID' : 'CRIMINAL';
    const totalCards = 34;
    const winIndex = 26;
    const cardW = 152;
    const stride = cardW + 12;
    const cards = [];
    roleStrip.innerHTML = '';
    for (let i = 0; i < totalCards; i++) {
      let r;
      if (i === winIndex) r = wonRole;
      else if (i === winIndex - 1) r = wonRole === 'RAID' ? 'CRIMINAL' : 'RAID';
      else r = Math.random() < 0.5 ? 'RAID' : 'CRIMINAL';
      const el = buildSiegeCardEl(r);
      roleStrip.appendChild(el);
      cards.push(el);
    }

    roleStrip.style.transform = 'translateX(0px)';
    menuOverlay.classList.add('hidden');
    pauseOverlay.classList.add('hidden');
    endOverlay.classList.add('hidden');
    roleSpinOverlay.classList.remove('hidden');

    roleSpinOdds.textContent = 'MODE SIÈGE OTAGES  ·  RAID 50%  ·  Criminel 50%';
    roleSpinResult.innerHTML = '&nbsp;';
    roleSpinResult.className = 'mm2-result';
    roleSpinSub.innerHTML = '&nbsp;';

    const trackW = (roleStrip.parentElement && roleStrip.parentElement.clientWidth) || Math.min(880, window.innerWidth * 0.94);
    const jitter = (Math.random() - 0.5) * 34;
    const finalX = -(winIndex * stride + cardW * 0.5 - trackW * 0.5 + jitter);
    const duration = 2300;
    const startTime = performance.now();
    let lastCardIdx = -1;

    function tick(now) {
      const p = Math.min(1, (now - startTime) / duration);
      const eased = 1 - Math.pow(1 - p, 5);
      const curX = eased * finalX;
      roleStrip.style.transform = 'translateX(' + curX.toFixed(1) + 'px)';
      const curIdx = Math.floor((-curX + trackW * 0.5) / stride);
      if (curIdx !== lastCardIdx) {
        lastCardIdx = curIdx;
        if (p < 0.97) A.playCrateTick();
      }
      if (p < 1) {
        requestAnimationFrame(tick);
      } else {
        cards[winIndex].classList.add('winner');
        roleSpinResult.textContent = wonRole === 'RAID' ? 'RAID' : 'CRIMINEL';
        roleSpinResult.className = 'mm2-result ' + (wonRole === 'RAID' ? 'raid' : 'criminal');
        roleSpinSub.textContent = wonRole === 'RAID' ? 'Assaut hélicoptère & sauvetage des 3 otages' : 'Défendez les 3 otages à tout prix !';
        A.playCrateOpen(wonRole === 'RAID' ? 'EPIC' : 'LEGENDARY');
        setTimeout(function () {
          roleSpinOverlay.classList.add('hidden');
          isRoleSpinning = false;
          startSiegeMatch(wonRole, null);
        }, 950);
      }
    }
    requestAnimationFrame(tick);
  }

  function launchSoloMatch() {
    if (selectedGameVariant === 'SIEGE') {
      if (selectedSiegeRole === 'RANDOM') beginSiegeRoleSpin();
      else startSiegeMatch(selectedSiegeRole, null);
    } else {
      beginRoleSpin();
    }
  }

  function startSiegeHeliCut(raidAgents) {
    const siegeCfg = state.gameMap.siege;
    const hCfg = siegeCfg.heli;
    const ropes = siegeCfg.rappelTargets;
    state.phase = 'HELI';
    state.phaseIndex = 0;
    A.stopVehicleEngine(false);
    A.startVehicleEngine('HELI');

    const heli = {
      x: hCfg.startX,
      y: hCfg.startY,
      z: 148,
      heading: hCfg.heading || 0,
      pitch: 0.08,
      ropesDeployed: false,
      ropes: ropes.slice()
    };
    state.heliCut = {
      timer: 0,
      duration: 7.4,
      heli: heli,
      cfg: hCfg,
      targets: ropes,
      agents: raidAgents,
      ropesSound: false,
      zipPlayed: {}
    };
    for (let i = 0; i < raidAgents.length; i++) {
      const a = raidAgents[i];
      const tgt = ropes[i % ropes.length];
      const safe = state.gameMap.findSafeSpawn(tgt.x, tgt.y, a.radius);
      a.inVan = true;
      a.deploying = false;
      a.deployOrder = i;
      a.rappelZ = 128;
      a.deployTargetX = safe.x;
      a.deployTargetY = safe.y;
      a.x = safe.x;
      a.y = safe.y;
      a.aimAngle = Math.PI * 0.5;
    }
    state.camera.x = hCfg.hoverX;
    state.camera.y = hCfg.hoverY;
  }

  function finishSiegeHeliCut() {
    const cut = state.heliCut;
    if (!cut) return;
    state.heliCut = null;
    A.stopVehicleEngine(false);
    hideVanIntroUI();
    for (let i = 0; i < cut.agents.length; i++) {
      const a = cut.agents[i];
      a.inVan = false;
      a.deploying = false;
      a.rappelZ = 0;
      a.jumpZ = 0;
      a.crouching = false;
      a.x = a.deployTargetX;
      a.y = a.deployTargetY;
      a.aimAngle = Math.PI * 0.5;
    }
    state.phase = 'SIEGE';
    state.phaseIndex = 1;
    M.setPhase('RAID');
    A.playRaidDeploy();
    if (state.mp && state.mp.mode === 'HOST') pushMpEvent({ t: 'SFX', s: 'RAID' });
    showBanner(
      'ASSAUT EN COURS — 5 RAID vs 5 CRIMINELS',
      selectedRole === 'RAID'
        ? 'Éliminez les Criminels ou libérez les 3 otages [E] vers le fourgon RAID !'
        : 'Protégez les 3 otages jusqu\'à la fin du chrono !',
      'raid',
      4.8
    );
    pushFeed('L\'équipe du RAID est au sol ! Sauvez les 3 otages !', 'RAID');
  }

  function updateSiegeHeliCut(dt) {
    const cut = state.heliCut;
    if (!cut) return;
    cut.timer += dt;
    const t = Math.min(1, cut.timer / cut.duration);
    const hl = cut.heli;
    const cfg = cut.cfg;

    if (t < 0.30) {
      // Approche rapide vers le toit / bord du bâtiment
      const k = 1 - Math.pow(1 - (t / 0.30), 2.2);
      hl.x = cfg.startX + (cfg.hoverX - cfg.startX) * k;
      hl.y = cfg.startY + (cfg.hoverY - cfg.startY) * k;
      hl.z = 148 - 20 * k;
      hl.pitch = 0.12 * (1 - k);
      hl.ropesDeployed = false;
      A.updateVehicleEngine(1.0 + k * 0.25, 0.85);
    } else if (t < 0.74) {
      // Stationnaire + largage des 5 cordes + descente en rappel des 5 RAID
      hl.x = cfg.hoverX + Math.sin(state.time * 1.4) * 0.18;
      hl.y = cfg.hoverY + Math.cos(state.time * 1.1) * 0.12;
      hl.z = 128 + Math.sin(state.time * 2.4) * 2.0;
      hl.pitch = Math.sin(state.time * 1.7) * 0.015;
      hl.ropesDeployed = true;
      A.updateVehicleEngine(1.22, 0.94);

      if (!cut.ropesSound) {
        cut.ropesSound = true;
        A.playVanDoorsOpen();
        state.screenShake = Math.max(state.screenShake, 0.18);
      }
      for (let i = 0; i < cut.agents.length; i++) {
        const a = cut.agents[i];
        const tStart = 0.32 + i * 0.055;
        const tDur = 0.18;
        if (t >= tStart) {
          const p = Math.min(1, (t - tStart) / tDur);
          a.inVan = false;
          a.rappelZ = Math.max(0, 128 * (1 - p));
          a.x = a.deployTargetX;
          a.y = a.deployTargetY;
          if (!cut.zipPlayed[i]) {
            cut.zipPlayed[i] = true;
            A.playRappelZip();
          }
          if (p >= 1 && !a.deployLanded) {
            a.deployLanded = true;
            a.rappelZ = 0;
            A.playFootstep(true, 0.85);
            A.playWeaponCock();
            E.say(a, i === 0 ? 'Au sol ! Go !' : 'En position !', 1.8);
            for (let k = 0; k < 6; k++) {
              state.particles.push(E.createParticle(
                a.x, a.y, 0.1,
                (Math.random() - 0.5) * 2.4, (Math.random() - 0.5) * 2.4, 0.6 + Math.random() * 0.5,
                3.6, 'rgba(203, 213, 225, 0.48)', 0.45
              ));
            }
          }
        }
      }
    } else {
      // Départ rapide de l'hélicoptère
      hl.ropesDeployed = false;
      const k = (t - 0.74) / 0.26;
      const ek = k * k;
      hl.x = cfg.hoverX + (cfg.exitX - cfg.hoverX) * ek;
      hl.y = cfg.hoverY + (cfg.exitY - cfg.hoverY) * ek;
      hl.z = 128 + 130 * ek;
      hl.pitch = -0.14 * k;
      A.updateVehicleEngine(1.18 - k * 0.35, Math.max(0.15, 0.85 * (1 - k)));
    }

    // Caméra suivie + HUD cinéma bleu RAID
    const clamped = clampCamera(t < 0.74 ? hl.x : cfg.hoverX, t < 0.74 ? hl.y : cfg.hoverY);
    state.camera.x += (clamped.x - state.camera.x) * Math.min(1, dt * 6);
    state.camera.y += (clamped.y - state.camera.y) * Math.min(1, dt * 6);

    cinemaTop.classList.remove('hidden');
    cinemaBottom.classList.remove('hidden');
    vanIntroHud.className = 'van-intro-hud theme-raid';
    if (vanBadge) IC.setIconText(vanBadge, 'helicopter', 'APPROCHE HÉLICOPTÈRE — RAID', 14);
    if (vanSkipHint) vanSkipHint.classList.remove('hidden');
    if (vanTelemetry) {
      vanTelemetry.textContent = t < 0.30 ? '185 KM/H · APPROCHE' : (t < 0.74 ? 'STATIONNAIRE · RAPPEL ×5' : 'DÉGAG. HÉLICO');
      vanTelemetry.classList.remove('drift');
    }
    vanCountdown.textContent = t < 0.74 ? 'RAPPEL : ' + Math.max(0, Math.ceil((0.74 - t) * cut.duration)) + 's' : 'ASSAUT !';
    vanProgressFill.style.width = Math.round(t * 100) + '%';
    if (t < 0.30) vanDialogue.textContent = 'Pilote : Approche du toit sur ' + state.gameMap.name + ' ! Préparez les cordes !';
    else if (t < 0.74) vanDialogue.textContent = 'Commandant : Cordes larguées ! Descente en rappel, sécurisez les 3 otages !';
    else vanDialogue.textContent = 'RAID : Équipe au sol ! L\'hélicoptère dégage, feu à volonté !';

    if (cut.timer >= cut.duration) {
      finishSiegeHeliCut();
    }
  }

  function startSiegeMatch(playerRole, mpOptions) {
    minimapAccum = 1;
    A.unlock();
    M.init();
    M.setPhase('RAID');
    E.resetIds();
    const pacing = C.PACINGS[selectedPacingKey];
    const siegeDur = selectedPacingKey === 'rapide' ? 210 : (selectedPacingKey === 'longue' ? 390 : 300);
    const siegePacing = Object.assign({}, pacing, { matchDuration: siegeDur });
    selectedRole = playerRole;
    updateProfileUI();

    const mapId = (mpOptions && mpOptions.mapId) || null;
    const gameMap = GM.createMap(mapId);
    if (mpOptions && mpOptions.isHost) wrapMapLoggingForHost(gameMap);
    syncMapUI(gameMap);
    if (gameMap.criminalVan) gameMap.criminalVan.active = false;
    gameMap.activateRaidVan();
    killFeed.innerHTML = '';

    const siegeCfg = gameMap.siege;
    const hostages = [];
    for (let i = 0; i < siegeCfg.hostages.length; i++) {
      const hs = siegeCfg.hostages[i];
      const safe = gameMap.findSafeSpawn(hs.x, hs.y, 0.25);
      hostages.push(E.createHostage({ name: hs.name, x: safe.x, y: safe.y }));
    }

    state = {
      mode: 'PLAYING',
      gameVariant: 'SIEGE',
      pacing: siegePacing,
      gameMap: gameMap,
      camera: { x: siegeCfg.heli.hoverX, y: siegeCfg.heli.hoverY, zoom: 1.34 },
      time: 0,
      matchTime: 0,
      phase: 'PREP',
      phaseIndex: 0,
      siegePrepEnd: 12,
      siegeRaidAgents: null,
      policeDeployed: true,
      insurgentsDeployed: true,
      raidDeployed: true,
      policeTickets: 0,
      raidTickets: 0,
      insurgentTickets: 0,
      agents: [],
      hostages: hostages,
      hostagesExtracted: 0,
      extractionZone: siegeCfg.extractionZone,
      barricades: (siegeCfg.barricadeSlots || []).map(function (s, i) {
        return {
          id: i + 1,
          x: s.x,
          y: s.y,
          orient: s.orient,
          exterior: !!s.exterior,
          tiles: s.tiles,
          built: false,
          hp: 0,
          maxHp: 110,
          breachTimer: 0,
          breachOwnerId: 0
        };
      }),
      bullets: [],
      throwables: [],
      smokes: [],
      ripples: [],
      particles: [],
      pings: [],
      deadGoodQueue: [],
      deadBadQueue: [],
      nameCounters: {},
      player: null,
      viewer: null,
      spectateId: null,
      specSpeed: 1,
      flashAlpha: 0,
      goreAlpha: 0,
      deathCamTimer: 0,
      deathPos: null,
      screenShake: 0,
      heartbeatTimer: 0,
      bannerTimer: 0,
      lastKillerName: null,
      lastHideTick: 0,
      dryFireCooldown: 0,
      arrivalCut: null,
      heliCut: null,
      mouse: mouse,
      mp: (mpOptions && mpOptions.mpState) || null,
      stats: {
        playerKills: 0,
        playerDeaths: 0,
        survivorsFound: 0,
        totalKillsGood: 0,
        totalKillsBad: 0,
        highestRole: playerRole
      }
    };

    const raidAgents = [];
    if (mpOptions && mpOptions.players) {
      const players = mpOptions.players;
      const assignments = mpOptions.assignments || {};
      const myCid = mpOptions.myCid;
      let rIdx = 0, cIdx = 0;
      for (let i = 0; i < players.length; i++) {
        const pl = players[i];
        const role = assignments[pl.id] || 'RAID';
        const isLocal = pl.id === myCid;
        const skin = (pl.skins && pl.skins[role]) || null;
        if (role === 'RAID') {
          const tgt = siegeCfg.rappelTargets[rIdx % siegeCfg.rappelTargets.length];
          const ag = E.createAgent({
            faction: 'RAID', name: pl.pseudo, x: tgt.x, y: tgt.y,
            aimAngle: Math.PI * 0.5, isPlayer: isLocal, isRemoteHuman: !isLocal,
            remoteClientId: isLocal ? null : pl.id,
            skinId: isLocal ? P_CAT.getEquippedSkinId('RAID') : skin
          });
          state.agents.push(ag);
          raidAgents.push(ag);
          if (isLocal) state.player = ag;
          rIdx++;
        } else {
          const sp = siegeCfg.criminalSpawns[cIdx % siegeCfg.criminalSpawns.length];
          const safe = gameMap.findSafeSpawn(sp.x, sp.y, 0.27);
          const ag = E.createAgent({
            faction: 'CRIMINAL', name: pl.pseudo, x: safe.x, y: safe.y,
            aimAngle: -Math.PI * 0.5, isPlayer: isLocal, isRemoteHuman: !isLocal,
            remoteClientId: isLocal ? null : pl.id,
            skinId: isLocal ? P_CAT.getEquippedSkinId('CRIMINAL') : skin
          });
          state.agents.push(ag);
          if (isLocal) state.player = ag;
          cIdx++;
        }
      }
      if (mpOptions.fillBots) {
        while (rIdx < 5) {
          const tgt = siegeCfg.rappelTargets[rIdx % siegeCfg.rappelTargets.length];
          const ag = E.createAgent({ faction: 'RAID', name: takeName('RAID'), x: tgt.x, y: tgt.y, aimAngle: Math.PI * 0.5 });
          state.agents.push(ag); raidAgents.push(ag); rIdx++;
        }
        while (cIdx < 5) {
          const sp = siegeCfg.criminalSpawns[cIdx % siegeCfg.criminalSpawns.length];
          const safe = gameMap.findSafeSpawn(sp.x, sp.y, 0.27);
          state.agents.push(E.createAgent({ faction: 'CRIMINAL', name: takeName('CRIMINAL'), x: safe.x, y: safe.y, aimAngle: -Math.PI * 0.5 }));
          cIdx++;
        }
      }
      if (mpHudBadge) {
        IC.setIconText(mpHudBadge, 'globe', 'SIÈGE · ' + mpOptions.mpState.roomCode + ' (HÔTE)', 12);
        mpHudBadge.classList.remove('hidden');
      }
    } else {
      for (let i = 0; i < 5; i++) {
        const tgt = siegeCfg.rappelTargets[i % siegeCfg.rappelTargets.length];
        const isP = playerRole === 'RAID' && i === 0;
        const ag = E.createAgent({
          faction: 'RAID',
          name: isP ? P_CAT.getPseudo() : takeName('RAID'),
          x: tgt.x, y: tgt.y, aimAngle: Math.PI * 0.5,
          isPlayer: isP,
          skinId: isP ? P_CAT.getEquippedSkinId('RAID') : null
        });
        state.agents.push(ag);
        raidAgents.push(ag);
        if (isP) state.player = ag;
      }
      for (let i = 0; i < 5; i++) {
        const sp = siegeCfg.criminalSpawns[i % siegeCfg.criminalSpawns.length];
        const safe = gameMap.findSafeSpawn(sp.x, sp.y, 0.27);
        const isP = playerRole === 'CRIMINAL' && i === 0;
        const ag = E.createAgent({
          faction: 'CRIMINAL',
          name: isP ? P_CAT.getPseudo() : takeName('CRIMINAL'),
          x: safe.x, y: safe.y, aimAngle: -Math.PI * 0.5,
          isPlayer: isP,
          skinId: isP ? P_CAT.getEquippedSkinId('CRIMINAL') : null
        });
        state.agents.push(ag);
        if (isP) state.player = ag;
      }
    }

    markerHunt.style.left = '100%'; markerPolice.style.left = '100%';
    markerInsurgent.style.left = '100%'; markerRaid.style.left = '100%';
    markerHunt.classList.add('hidden'); markerPolice.classList.add('hidden');
    markerInsurgent.classList.add('hidden'); markerRaid.classList.add('hidden');
    markerHunt.classList.remove('reached'); markerPolice.classList.remove('reached');
    markerInsurgent.classList.remove('reached'); markerRaid.classList.remove('reached');
    if (siegeObjBadge) {
      IC.setIconText(siegeObjBadge, 'target', 'OTAGES : 0 / ' + hostages.length, 13);
      lastHostageTxt = '0/' + hostages.length;
      siegeObjBadge.classList.remove('hidden');
    }

    state.viewer = state.player || state.agents[0];
    // Équilibrage PV / Armure 5v5 en mode Siège pour des échanges plus longs et tactiques
    for (let i = 0; i < state.agents.length; i++) {
      const ag = state.agents[i];
      if (ag.faction === 'RAID') {
        ag.hp = 180; ag.maxHp = 180; ag.armor = 125; ag.maxArmor = 125;
        ag.breachCharges = 2;
      } else if (ag.faction === 'CRIMINAL') {
        ag.hp = 175; ag.maxHp = 175; ag.armor = 115; ag.maxArmor = 115;
        ag.barricadeCharges = 3;
      }
    }
    // Garder les 5 RAID dans l'hélicoptère pendant la phase PRÉPARATION (12s)
    state.siegeRaidAgents = raidAgents;
    for (let i = 0; i < raidAgents.length; i++) {
      const ra = raidAgents[i];
      const tgt = siegeCfg.rappelTargets[i % siegeCfg.rappelTargets.length];
      const safe = gameMap.findSafeSpawn(tgt.x, tgt.y, ra.radius);
      ra.inVan = true;
      ra.deploying = false;
      ra.deployOrder = i;
      ra.rappelZ = 128;
      ra.deployTargetX = safe.x;
      ra.deployTargetY = safe.y;
      ra.x = safe.x;
      ra.y = safe.y;
    }
    if (playerRole === 'RAID') {
      state.camera.x = siegeCfg.heli.hoverX;
      state.camera.y = siegeCfg.heli.hoverY;
    } else if (state.player) {
      state.camera.x = state.player.x;
      state.camera.y = state.player.y;
    }
    speedToggleBtn.textContent = 'Vitesse x1';
    menuOverlay.classList.add('hidden');
    pauseOverlay.classList.add('hidden');
    endOverlay.classList.add('hidden');
    hud.classList.remove('hidden');

    showBanner(
      playerRole === 'CRIMINAL' ? 'PRÉPARATION — BARRICADEZ LA MAISON' : 'PRÉPARATION — 12s (RECONNAISSANCE)',
      playerRole === 'CRIMINAL'
        ? 'Approchez d\'une porte [E / Clic D] pour poser une barricade (3 charges).'
        : 'Les Criminels barricadent la maison… Hélicoptère du RAID dans 12s ([ESPACE] lancer).',
      playerRole === 'CRIMINAL' ? 'hunt' : 'raid',
      5.2
    );
    pushFeed('SIÈGE OTAGES sur ' + gameMap.name + ' : 5 Criminels dans la maison · 3 otages · Préparation 12s !', playerRole);
    if (mpOptions && mpOptions.isHost) {
      MP.syncHost(buildHostSnapshot(), onHostReceivedInputs, true);
    }
  }

  function interactHostage(agent, hostage) {
    if (!state || state.gameVariant !== 'SIEGE' || !agent || !agent.alive || agent.faction !== 'RAID' || !hostage || hostage.state === 'EXTRACTED') return false;
    if (hostage.state === 'CAPTIVE') {
      if (agent.escortingHostageId) return false;
      hostage.state = 'FOLLOWING';
      hostage.escortId = agent.id;
      agent.escortingHostageId = hostage.id;
      hostage.speechBubble = 'Je vous suis !';
      hostage.speechTimer = 2.0;
      E.say(agent, 'Otage sécurisé ! Extraction !', 2.0);
      A.playPing();
      pushFeed(agent.name + ' escorte ' + hostage.name + ' vers le fourgon RAID !', 'RAID');
      return true;
    } else if (hostage.state === 'FOLLOWING' && hostage.escortId === agent.id) {
      hostage.state = 'CAPTIVE';
      hostage.escortId = null;
      agent.escortingHostageId = null;
      hostage.speechBubble = 'Je reste ici…';
      hostage.speechTimer = 1.6;
      return true;
    }
    return false;
  }

  function updateHostages(dt) {
    if (!state || state.gameVariant !== 'SIEGE' || !state.hostages) return;
    const ex = state.extractionZone;
    for (let i = 0; i < state.hostages.length; i++) {
      const h = state.hostages[i];
      if (h.state === 'EXTRACTED') continue;
      if (h.speechTimer > 0) {
        h.speechTimer -= dt;
        if (h.speechTimer <= 0) h.speechBubble = null;
      }
      if (h.state === 'FOLLOWING') {
        const escort = state.agents.find(function (a) { return a.id === h.escortId && a.alive; });
        if (!escort) {
          h.state = 'CAPTIVE';
          h.escortId = null;
          h.speechBubble = 'À l\'aide !';
          h.speechTimer = 2.2;
          continue;
        }
        const dx = escort.x - h.x;
        const dy = escort.y - h.y;
        const d = Math.hypot(dx, dy);
        if (d > 0.95) {
          const spd = Math.min(4.1, 3.0 + d * 0.45);
          h.vx = (dx / d) * spd;
          h.vy = (dy / d) * spd;
          E.moveWithCollision(h, h.vx * dt, h.vy * dt, state.gameMap);
          h.walkCycle += dt * spd * 3.1;
          h.aimAngle = Math.atan2(dy, dx);
        } else {
          h.vx = 0; h.vy = 0;
        }
        if (ex && Math.hypot(h.x - ex.x, h.y - ex.y) < ex.radius) {
          h.state = 'EXTRACTED';
          h.escortId = null;
          escort.escortingHostageId = null;
          state.hostagesExtracted++;
          A.playLevelUp();
          pushFeed(h.name + ' extrait(e) au fourgon RAID ! (' + state.hostagesExtracted + ' / ' + state.hostages.length + ')', 'RAID');
          showBanner('OTAGE SAUVÉ ! (' + state.hostagesExtracted + ' / ' + state.hostages.length + ')', h.name + ' est en sécurité au fourgon du RAID !', 'raid', 3.4);
          if (state.hostagesExtracted >= state.hostages.length) {
            endMatch(true, 'TOUS LES OTAGES SAUVÉS !', 'Le RAID a extrait les ' + state.hostages.length + ' otages au fourgon blindé.');
            return;
          }
        }
      } else if (Math.random() < dt * 0.08 && !h.speechBubble) {
        h.speechBubble = 'Aidez-moi !';
        h.speechTimer = 1.9;
      }
    }
  }

  function startMatchWithDraw(roleDraw) {
    minimapAccum = 1;
    A.unlock();
    M.init();
    M.setPhase('HIDE');
    E.resetIds();
    const pacing = C.PACINGS[selectedPacingKey];
    selectedRole = roleDraw.role;
    updateProfileUI();
    const gameMap = GM.createMap();
    syncMapUI(gameMap);
    const vc = (gameMap.cinematics && gameMap.cinematics.criminalVan) || { startX: 50.2, startY: 20.6, headingStart: -Math.PI * 0.5 };
    killFeed.innerHTML = '';

    state = {
      mode: 'PLAYING',
      pacing: pacing,
      gameMap: gameMap,
      camera: { x: 27, y: 27, zoom: 1.34 },
      time: 0,
      matchTime: 0,
      phase: 'HIDE', // 'HIDE' | 'HUNT' | 'POLICE' | 'INSURGENTS' | 'RAID'
      phaseIndex: 0,
      policeDeployed: false,
      insurgentsDeployed: false,
      raidDeployed: false,
      policeTickets: C.COUNTS.policeReinforceTickets,
      raidTickets: C.COUNTS.raidReinforceTickets,
      insurgentTickets: 2,
      agents: [],
      bullets: [],
      throwables: [],
      smokes: [],
      ripples: [],
      particles: [],
      pings: [],
      deadGoodQueue: [], // { name, isPlayer, timer }
      deadBadQueue: [],
      nameCounters: {},
      player: null,
      viewer: null,
      spectateId: null,
      specSpeed: 1,
      flashAlpha: 0,
      goreAlpha: 0,
      deathCamTimer: 0,
      deathPos: null,
      screenShake: 0,
      heartbeatTimer: 0,
      bannerTimer: 0,
      lastKillerName: null,
      lastHideTick: 0,
      dryFireCooldown: 0,
      vanEngineTimer: 0,
      vanExhaustTimer: 0,
      vanSkidTimer: 0,
      vanBraked: false,
      vanEngineStarted: false,
      vanDoorsSoundPlayed: false,
      vanFlarePopped: false,
      vanPrevX: vc.startX,
      vanPrevY: vc.startY,
      arrivalCut: null,
      mouse: mouse,
      stats: {
        playerKills: 0,
        playerDeaths: 0,
        survivorsFound: 0,
        totalKillsGood: 0,
        totalKillsBad: 0,
        highestRole: selectedRole
      }
    };

    // Positionner les marqueurs sur la barre de chronologie
    markerHunt.classList.remove('hidden'); markerPolice.classList.remove('hidden');
    markerInsurgent.classList.remove('hidden'); markerRaid.classList.remove('hidden');
    markerHunt.style.left = (pacing.hideEnd / pacing.matchDuration * 100).toFixed(1) + '%';
    markerPolice.style.left = (pacing.policeTime / pacing.matchDuration * 100).toFixed(1) + '%';
    markerInsurgent.style.left = (pacing.insurgentTime / pacing.matchDuration * 100).toFixed(1) + '%';
    markerRaid.style.left = (pacing.raidTime / pacing.matchDuration * 100).toFixed(1) + '%';
    markerHunt.classList.remove('reached');
    markerPolice.classList.remove('reached');
    markerInsurgent.classList.remove('reached');
    markerRaid.classList.remove('reached');

    // Créer les Survivants
    for (let i = 0; i < C.COUNTS.survivors; i++) {
      const sp = pickSpawn('SURVIVOR', i);
      const isP = selectedRole === 'SURVIVOR' && i === 0;
      const ag = E.createAgent({
        faction: 'SURVIVOR',
        name: isP ? P_CAT.getPseudo() : takeName('SURVIVOR'),
        x: sp.x,
        y: sp.y,
        isPlayer: isP,
        skinId: isP ? P_CAT.getEquippedSkinId('SURVIVOR') : null
      });
      state.agents.push(ag);
      if (isP) state.player = ag;
    }

    // Fourgon Criminels en approche sur l'avenue est pendant CACHE-CACHE
    const cvan = gameMap.criminalVan;
    if (cvan) {
      cvan.x = vc.startX;
      cvan.y = vc.startY;
      cvan.heading = vc.headingStart;
      cvan.steerAngle = 0;
      cvan.wheelSpin = 0;
      cvan.speed = 0;
      cvan.pitch = 0;
      cvan.roll = 0;
      cvan.doorAngle = 0;
      cvan.solid = false;
      cvan.moving = true;
      cvan.braking = false;
      cvan.drifting = false;
      cvan.doorsOpen = false;
      cvan.hazardsOn = false;
      cvan.headlightsOn = true;
      cvan.interiorLight = 0;
    }

    // Créer les Criminels (embarqués dans le fourgon pendant la phase CACHE-CACHE)
    for (let i = 0; i < C.COUNTS.criminals; i++) {
      const sp = cvan ? { x: cvan.x, y: cvan.y } : pickSpawn('CRIMINAL', i);
      const isP = selectedRole === 'CRIMINAL' && i === 0;
      const ag = E.createAgent({
        faction: 'CRIMINAL',
        name: isP ? P_CAT.getPseudo() : takeName('CRIMINAL'),
        x: sp.x,
        y: sp.y,
        aimAngle: Math.PI * 0.78,
        isPlayer: isP,
        skinId: isP ? P_CAT.getEquippedSkinId('CRIMINAL') : null
      });
      ag.inVan = true;
      ag.deploying = false;
      ag.deployOrder = i;
      ag.jumpZ = 0;
      state.agents.push(ag);
      if (isP) state.player = ag;
    }

    state.viewer = state.player;
    state.camera.x = state.player.x;
    state.camera.y = state.player.y;
    speedToggleBtn.textContent = 'Vitesse x1';

    menuOverlay.classList.add('hidden');
    pauseOverlay.classList.add('hidden');
    endOverlay.classList.add('hidden');
    hud.classList.remove('hidden');

    showBanner(
      selectedRole === 'SURVIVOR' ? 'RÔLE TIRÉ : SURVIVANT' : 'RÔLE TIRÉ : CRIMINEL !',
      gameMap.name + ' · ' + (selectedRole === 'SURVIVOR'
        ? ('Cachez-vous [E] ! (Prochaine chance Criminel : ' + roleDraw.nextChance + '%)')
        : ('Fourgon en approche — traque dans ' + pacing.hideEnd + 's. (Chance : 10%)')),
      selectedRole === 'SURVIVOR' ? 'hide' : 'hunt',
      5.0
    );
    pushFeed('Carte tirée au sort : ' + gameMap.name + ' · ' + P_CAT.getPseudo() + ' joue ' + C.FACTIONS[selectedRole].shortLabel + ' (chance Criminel suivante : ' + roleDraw.nextChance + '%).', selectedRole);
  }

  function spawnReinforcement(faction, name, isPlayer, spawnIdx, remoteInfo) {
    const sp = pickSpawn(faction, spawnIdx);
    const ri = remoteInfo || null;
    const isRemote = !!(ri && ri.remoteClientId);
    const skinForRole = isPlayer
      ? P_CAT.getEquippedSkinId(faction)
      : (isRemote && ri.skins && ri.skins[faction] ? ri.skins[faction] : null);
    const ag = E.createAgent({
      faction: faction,
      name: isPlayer ? P_CAT.getPseudo() : (isRemote ? (ri.name || name) : (name || takeName(faction))),
      x: sp.x,
      y: sp.y,
      aimAngle: faction === 'INSURGENT' ? Math.PI : -Math.PI * 0.5,
      isPlayer: isPlayer,
      isRemoteHuman: isRemote,
      remoteClientId: isRemote ? ri.remoteClientId : null,
      skinId: skinForRole
    });
    state.agents.push(ag);
    if (isPlayer) {
      state.player = ag;
      state.viewer = ag;
      state.specSpeed = 1;
      state.goreAlpha = 0;
      state.deathCamTimer = 0;
      state.deathPos = null;
      speedToggleBtn.textContent = 'Vitesse x1';
      state.stats.highestRole = faction;
      state.camera.x = ag.x;
      state.camera.y = ag.y;
      A.playPing();
    }
    return ag;
  }

  function deployPoliceWave() {
    if (state.policeDeployed) return;
    state.policeDeployed = true;
    state.phase = 'POLICE';
    state.phaseIndex = 2;
    markerPolice.classList.add('reached');
    state.gameMap.activatePoliceUnits();
    A.playPoliceSiren();
    if (state.mp && state.mp.mode === 'HOST') pushMpEvent({ t: 'SFX', s: 'SIREN' });
    M.setPhase('POLICE');
    M.notifyCombat(0.55);

    const waveAgents = [];
    let count = 0;
    while (state.deadGoodQueue.length > 0) {
      const entry = state.deadGoodQueue.shift();
      waveAgents.push(spawnReinforcement('POLICE', entry.isPlayer ? P_CAT.getPseudo() : (entry.name || takeName('POLICE')), entry.isPlayer, count++, entry));
    }
    const allowBots = !state.mp || state.mp.fillBots !== false;
    while (allowBots && count < C.COUNTS.minPoliceOnWave) {
      waveAgents.push(spawnReinforcement('POLICE', takeName('POLICE'), false, count++));
    }
    startArrivalCut('POLICE', [state.gameMap.policeCar1, state.gameMap.policeCar2], waveAgents);

    showBanner(
      'POLICE NATIONALE DÉPLOYÉE',
      'Les survivants tombés reviennent en Policiers pour éliminer les Criminels !',
      'police',
      5.0
    );
    pushFeed('Renforts Police Nationale arrivés au boulevard sud !', 'POLICE');
  }

  function deployInsurgentsWave() {
    if (state.insurgentsDeployed) return;
    state.insurgentsDeployed = true;
    state.phase = 'INSURGENTS';
    state.phaseIndex = 3;
    markerInsurgent.classList.add('reached');
    state.gameMap.activateInsurgentTruck();
    A.playInsurgentAlert();
    if (state.mp && state.mp.mode === 'HOST') pushMpEvent({ t: 'SFX', s: 'INSURGENT' });
    M.setPhase('INSURGENTS');
    M.notifyCombat(0.75);

    const waveAgents = [];
    let count = 0;
    while (state.deadBadQueue.length > 0) {
      const entry = state.deadBadQueue.shift();
      waveAgents.push(spawnReinforcement('INSURGENT', entry.isPlayer ? P_CAT.getPseudo() : (entry.name || takeName('INSURGENT')), entry.isPlayer, count++, entry));
    }
    const allowBots = !state.mp || state.mp.fillBots !== false;
    while (allowBots && count < C.COUNTS.insurgentsWave) {
      waveAgents.push(spawnReinforcement('INSURGENT', takeName('INSURGENT'), false, count++));
    }
    startArrivalCut('INSURGENT', [state.gameMap.insurgentTruck], waveAgents);

    showBanner(
      'ALERTE : RENFORTS INSURGÉS',
      'Des Insurgés lourdement armés entrent par l\'est en soutien des Criminels !',
      'insurgent',
      5.0
    );
    pushFeed('Brèche à l\'est ! Arrivée de ' + count + ' Insurgés.', 'INSURGENT');
  }

  function deployRaidWave() {
    if (state.raidDeployed) return;
    state.raidDeployed = true;
    state.phase = 'RAID';
    state.phaseIndex = 4;
    markerRaid.classList.add('reached');
    state.gameMap.activateRaidVan();
    A.playRaidDeploy();
    if (state.mp && state.mp.mode === 'HOST') pushMpEvent({ t: 'SFX', s: 'RAID' });
    M.setPhase('RAID');
    M.notifyCombat(0.95);

    const waveAgents = [];
    let count = 0;
    while (state.deadGoodQueue.length > 0) {
      const entry = state.deadGoodQueue.shift();
      waveAgents.push(spawnReinforcement('RAID', entry.isPlayer ? P_CAT.getPseudo() : (entry.name || takeName('RAID')), entry.isPlayer, count++, entry));
    }
    const allowBots = !state.mp || state.mp.fillBots !== false;
    while (allowBots && count < C.COUNTS.minRaidOnWave) {
      waveAgents.push(spawnReinforcement('RAID', takeName('RAID'), false, count++));
    }
    startArrivalCut('RAID', [state.gameMap.raidVan], waveAgents);

    showBanner(
      'INTERVENTION DU RAID',
      'Menace toujours active ! L\'équipe d\'élite du RAID lance l\'assaut final !',
      'raid',
      5.5
    );
    pushFeed('Unité d\'élite RAID déployée (fourgon blindé sud-est) !', 'RAID');
  }

  // === Actions partagées joueur / IA ===
  function addRipple(x, y, maxR, color, team, sourceType) {
    state.ripples.push(E.createSoundRipple(x, y, maxR, color, team, sourceType));
  }

  function addPing(x, y, label, color, team) {
    state.pings.push(E.createPing(x, y, label, color, team));
    if (state.viewer && state.viewer.team === team) A.playPing();
  }

  function enterHiding(agent, spot) {
    if (!spot || spot.occupantId !== null) return false;
    spot.occupantId = agent.id;
    agent.hiddenIn = spot;
    agent.x = spot.x;
    agent.y = spot.y;
    agent.vx = 0;
    agent.vy = 0;
    agent.sprinting = false;
    agent.crouching = true;
    if (agent.isPlayer) A.playHide(true);
    return true;
  }

  function exitHiding(agent) {
    if (!agent.hiddenIn) return;
    const spot = agent.hiddenIn;
    spot.occupantId = null;
    agent.hiddenIn = null;
    agent.x = spot.enterX;
    agent.y = spot.enterY;
    if (agent.isPlayer) A.playHide(false);
  }

  function beginSpotCheck(agent, spot) {
    if (!agent || !spot || agent.checkingSpot || spot.searchedById !== null || spot.cooldown > 0) return false;
    spot.searchedById = agent.id;
    if (spot.prop) spot.prop.isOpen = true;
    agent.checkingSpot = spot;
    agent.searchSpot = spot;
    agent.searchProgress = 0;
    agent.x = spot.enterX + (spot.x - spot.enterX) * 0.65;
    agent.y = spot.enterY + (spot.y - spot.enterY) * 0.65;
    agent.vx = 0;
    agent.vy = 0;
    agent.sprinting = false;
    agent.aimAngle = Math.atan2(spot.y - spot.enterY, spot.x - spot.enterX);
    const sDist = state.viewer ? Math.hypot(spot.x - state.viewer.x, spot.y - state.viewer.y) : 12;
    if (sDist < 10) A.playSearchRustle();
    const lines = ['Je vérifie…', 'Y a quelqu\'un ?', 'Voyons voir…'];
    E.say(agent, lines[Math.floor(Math.random() * lines.length)], 1.35);
    return true;
  }

  function exitSpotCheck(agent) {
    if (!agent || !agent.checkingSpot) return;
    const spot = agent.checkingSpot;
    if (spot.searchedById === agent.id) spot.searchedById = null;
    if (spot.prop) spot.prop.isOpen = false;
    agent.checkingSpot = null;
    agent.searchSpot = null;
    agent.searchProgress = 0;
    agent.x = spot.enterX;
    agent.y = spot.enterY;
    agent.vx = 0;
    agent.vy = 0;
  }

  function completeSearch(searcher, spot) {
    spot.cooldown = 6.5 + Math.random() * 3.5;
    if (searcher.checkingSpot && searcher.checkingSpot.id === spot.id) {
      exitSpotCheck(searcher);
    } else if (spot.prop && spot.searchedById === null) {
      spot.prop.isOpen = false;
    }
    const sDist = state.viewer ? Math.hypot(spot.x - state.viewer.x, spot.y - state.viewer.y) : 12;
    if (sDist < 9) A.playSearchRustle();
    if (spot.occupantId !== null) {
      const victim = state.agents.find(function (a) { return a.id === spot.occupantId && a.alive; });
      if (victim) {
        if (victim.team === searcher.team) {
          E.say(searcher, 'Allié ! Restez caché.', 1.6);
          return;
        }
        exitHiding(victim);
        victim.hurtFlashTimer = 0.2;
        if (sDist < 12 || victim.isPlayer || searcher.isPlayer) A.playFoundSting();
        E.say(searcher, 'Trouvé !', 1.8);
        E.say(victim, 'Au secours !', 1.8);
        pushFeed(searcher.name + ' a débusqué ' + victim.name + ' !', searcher.faction);
        if (searcher.isPlayer) state.stats.survivorsFound++;
        // Petite pénalité de HP à la découverte
        damageAgent(victim, 22, searcher);
        return;
      }
    }
    E.say(searcher, Math.random() < 0.5 ? 'Rien ici…' : 'Personne ici…', 1.5);
  }

  function startReload(agent) {
    const f = C.FACTIONS[agent.faction];
    if (!f.weapon || agent.reloading || agent.ammo >= agent.magSize) return;
    agent.reloading = true;
    agent.reloadTimer = f.weapon.reloadTime;
    if (agent.isPlayer) A.playReload();
  }

  function tryFire(agent) {
    const f = C.FACTIONS[agent.faction];
    if (!f.weapon || agent.flashTimer > 0) return;
    if (agent.reloading) {
      if (agent.isPlayer && state.dryFireCooldown <= 0) {
        A.playDryFire();
        state.dryFireCooldown = 0.35;
      }
      return;
    }
    if (agent.fireCooldown > 0) return;
    if (agent.ammo <= 0) {
      if (agent.isPlayer) A.playDryFire();
      startReload(agent);
      return;
    }
    agent.ammo--;
    agent.fireCooldown = f.weapon.fireRate;
    agent.muzzleFlashTimer = 0.065;
    state.bullets.push(E.createBullet(agent, agent.aimAngle));

    const vDist = state.viewer ? Math.hypot(agent.x - state.viewer.x, agent.y - state.viewer.y) : 5;
    if (vDist < 18) {
      A.playGunshot(agent.faction, 1 - vDist / 19);
    }
    if (state.mp && state.mp.mode === 'HOST') {
      pushMpEvent({ t: 'SFX', s: 'GUN', f: agent.faction, x: +agent.x.toFixed(2), y: +agent.y.toFixed(2) });
    }
    M.notifyCombat(agent.isPlayer ? 0.42 : (vDist < 14 ? 0.28 : 0.1));
    addRipple(agent.x, agent.y, f.weapon.noiseRadius, f.color, agent.team, 'GUN');
    state.gameMap.addDecal('CASING', agent.x + (Math.random() - 0.5) * 0.3, agent.y + (Math.random() - 0.5) * 0.3, 0, 1);
    if (agent.isPlayer) {
      state.screenShake = Math.max(state.screenShake, agent.faction === 'RAID' || agent.faction === 'INSURGENT' ? 0.12 : 0.08);
    }

    if (agent.ammo === 0) startReload(agent);
  }

  function spawnWoodSplinters(x, y, count, explosive) {
    for (let k = 0; k < count; k++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = (explosive ? 3.2 : 1.5) + Math.random() * (explosive ? 4.8 : 2.6);
      const col = explosive && k % 3 === 0 ? '#facc15' : (k % 2 === 0 ? '#b47b44' : '#d9a066');
      state.particles.push(E.createParticle(x, y, 0.5 + Math.random() * 0.4, Math.cos(ang) * spd, Math.sin(ang) * spd, 1.8 + Math.random() * 1.8, 2.2 + Math.random() * 2.4, col, 0.28 + Math.random() * 0.26));
    }
  }

  function placeBarricade(agent, bar) {
    if (!state || !bar || bar.built || !agent || !agent.alive || agent.barricadeCharges <= 0) return false;
    const sb = state.gameMap.siege && state.gameMap.siege.strongholdBounds;
    const cx = sb ? (sb.x1 + sb.x2) * 0.5 : bar.x;
    const cy = sb ? (sb.y1 + sb.y2) * 0.5 : bar.y;
    bar.built = true;
    bar.hp = bar.maxHp;
    bar.breachTimer = 0;
    bar.breachOwnerId = 0;
    agent.barricadeCharges--;
    state.gameMap.setBarricadeTiles(bar, true);
    // Repousse tout agent / otage présent dans l'embrasure pour éviter de rester bloqué
    for (let i = 0; i < state.agents.length; i++) {
      const a = state.agents[i];
      if (!a.alive || a.inVan) continue;
      if (Math.hypot(a.x - bar.x, a.y - bar.y) < 0.95) {
        const dx = (a.faction === 'CRIMINAL' ? (cx - bar.x) : (a.x - bar.x));
        const dy = (a.faction === 'CRIMINAL' ? (cy - bar.y) : (a.y - bar.y));
        const dl = Math.hypot(dx, dy) || 1;
        const safe = state.gameMap.findSafeSpawn(bar.x + (dx / dl) * 1.05, bar.y + (dy / dl) * 1.05, a.radius);
        a.x = safe.x; a.y = safe.y;
      }
    }
    if (state.hostages) {
      for (let i = 0; i < state.hostages.length; i++) {
        const h = state.hostages[i];
        if (Math.hypot(h.x - bar.x, h.y - bar.y) < 0.95) {
          const dx = cx - bar.x, dy = cy - bar.y;
          const dl = Math.hypot(dx, dy) || 1;
          const safe = state.gameMap.findSafeSpawn(bar.x + (dx / dl) * 1.05, bar.y + (dy / dl) * 1.05, 0.25);
          h.x = safe.x; h.y = safe.y;
        }
      }
    }
    const vDist = state.viewer ? Math.hypot(bar.x - state.viewer.x, bar.y - state.viewer.y) : 5;
    if (vDist < 16) A.playBarricadeBuild(1 - vDist / 18);
    spawnWoodSplinters(bar.x, bar.y, 6, false);
    E.say(agent, 'Porte barricadée !', 1.8);
    addRipple(bar.x, bar.y, 4.2, '#f59e0b', agent.team, 'STEP');
    if (state.mp && state.mp.mode === 'HOST') {
      pushMpEvent({ t: 'SFX', s: 'BAR_BUILD', x: +bar.x.toFixed(2), y: +bar.y.toFixed(2) });
    }
    return true;
  }

  function dismantleBarricade(agent, bar) {
    if (!state || !bar || !bar.built || bar.breachTimer > 0 || !agent || !agent.alive) return false;
    bar.built = false;
    bar.hp = 0;
    bar.breachTimer = 0;
    state.gameMap.setBarricadeTiles(bar, false);
    agent.barricadeCharges = Math.min(3, (agent.barricadeCharges || 0) + 1);
    const vDist = state.viewer ? Math.hypot(bar.x - state.viewer.x, bar.y - state.viewer.y) : 5;
    if (vDist < 14) A.playWoodHit(1 - vDist / 16);
    spawnWoodSplinters(bar.x, bar.y, 5, false);
    E.say(agent, 'Barricade retirée', 1.4);
    return true;
  }

  function damageBarricade(bar, dmg, attacker, isExplosion) {
    if (!state || !bar || !bar.built) return false;
    bar.hp -= dmg;
    const vDist = state.viewer ? Math.hypot(bar.x - state.viewer.x, bar.y - state.viewer.y) : 5;
    if (bar.hp <= 0) {
      bar.built = false;
      bar.hp = 0;
      bar.breachTimer = 0;
      bar.breachOwnerId = 0;
      state.gameMap.setBarricadeTiles(bar, false);
      spawnWoodSplinters(bar.x, bar.y, isExplosion ? 18 : 13, !!isExplosion);
      if (vDist < 22) {
        if (isExplosion) A.playBreachExplosion(1 - vDist / 24);
        else A.playBarricadeBreak(1 - vDist / 20);
      }
      addRipple(bar.x, bar.y, isExplosion ? 13.5 : 10.5, isExplosion ? '#facc15' : '#f59e0b', attacker ? attacker.team : 'GOOD', 'GUN');
      M.notifyCombat(0.35);
      if (attacker && attacker.faction === 'RAID') {
        E.say(attacker, isExplosion ? 'Brèche ouverte !' : 'Barricade brisée !', 2.0);
      }
      if (state.mp && state.mp.mode === 'HOST') {
        pushMpEvent({ t: 'SFX', s: isExplosion ? 'BAR_EXP' : 'BAR_BREAK', x: +bar.x.toFixed(2), y: +bar.y.toFixed(2) });
      }
      return true;
    } else {
      spawnWoodSplinters(bar.x, bar.y, 4, false);
      if (vDist < 14) A.playWoodHit(1 - vDist / 16);
      return false;
    }
  }

  function plantBreachCharge(agent, bar) {
    if (!state || !bar || !bar.built || bar.breachTimer > 0 || !agent || !agent.alive || agent.breachCharges <= 0) return false;
    agent.breachCharges--;
    bar.breachTimer = 1.4;
    bar.breachOwnerId = agent.id;
    const vDist = state.viewer ? Math.hypot(bar.x - state.viewer.x, bar.y - state.viewer.y) : 5;
    if (vDist < 16) A.playBreachPlant(1 - vDist / 18);
    E.say(agent, 'Charge posée ! Reculez !', 1.8);
    addRipple(bar.x, bar.y, 6.5, '#ef4444', agent.team, 'STEP');
    if (state.mp && state.mp.mode === 'HOST') {
      pushMpEvent({ t: 'SFX', s: 'BREACH_PLANT', x: +bar.x.toFixed(2), y: +bar.y.toFixed(2) });
    }
    return true;
  }

  function meleeBarricade(agent, bar) {
    if (!state || !bar || !bar.built || !agent || !agent.alive || agent.meleeCooldown > 0) return false;
    agent.meleeCooldown = 0.65;
    damageBarricade(bar, 45, agent, false);
    if (agent.isPlayer) state.screenShake = Math.max(state.screenShake, 0.14);
    return true;
  }

  function useAbility(agent, targetX, targetY) {
    const f = C.FACTIONS[agent.faction];
    if (!f.ability || agent.abilityCooldown > 0 || agent.hiddenIn) return;
    // En mode Siège, la compétence Criminel devient Barricader la porte proche
    if (state.gameVariant === 'SIEGE' && agent.faction === 'CRIMINAL' && state.barricades) {
      let best = null;
      let bestD = 2.7;
      for (let i = 0; i < state.barricades.length; i++) {
        const b = state.barricades[i];
        if (b.built) continue;
        const d = Math.hypot(agent.x - b.x, agent.y - b.y);
        if (d < bestD) { bestD = d; best = b; }
      }
      if (best && agent.barricadeCharges > 0) {
        agent.abilityCooldown = 2.0;
        placeBarricade(agent, best);
      } else {
        agent.abilityCooldown = 0.6;
        if (agent.isPlayer) E.say(agent, agent.barricadeCharges <= 0 ? 'Plus de barricades' : 'Approchez d\'une porte', 1.5);
      }
      return;
    }
    agent.abilityCooldown = f.ability.cooldown;

    if (f.ability.id === 'PEBBLE') {
      state.throwables.push(E.createThrowable('PEBBLE', agent, targetX, targetY));
    } else if (f.ability.id === 'SMOKE') {
      state.throwables.push(E.createThrowable('SMOKE', agent, targetX, targetY));
    } else if (f.ability.id === 'FLASHBANG') {
      state.throwables.push(E.createThrowable('FLASHBANG', agent, targetX, targetY));
    } else if (f.ability.id === 'PING') {
      addPing(targetX, targetY, 'ZONE SIGNALÉE', '#60a5fa', agent.team);
    } else if (f.ability.id === 'SEARCH') {
      // Fouille instantanée d'une cachette proche
      let best = null;
      let bestD = 2.6;
      for (let i = 0; i < state.gameMap.hidingSpots.length; i++) {
        const s = state.gameMap.hidingSpots[i];
        const d = Math.hypot(agent.x - s.enterX, agent.y - s.enterY);
        if (d < bestD) { bestD = d; best = s; }
      }
      if (best) completeSearch(agent, best);
      else addRipple(agent.x, agent.y, 4.5, '#ef4444', agent.team, 'STEP');
    }
  }

  function damageAgent(victim, dmg, attacker, hitAngle) {
    if (!victim.alive || state.arrivalCut || state.heliCut) return;
    let remaining = dmg;
    const hitArmor = victim.armor > 0;
    if (victim.armor > 0) {
      const absorbed = Math.min(victim.armor, Math.ceil(dmg * 0.55));
      victim.armor -= absorbed;
      remaining -= absorbed;
    }
    victim.hp -= remaining;
    victim.hurtFlashTimer = 0.16;
    if (victim.hiddenIn) exitHiding(victim);
    if (victim.checkingSpot) exitSpotCheck(victim);

    const dir = hitAngle !== undefined ? hitAngle : (attacker ? Math.atan2(victim.y - attacker.y, victim.x - attacker.x) : Math.random() * Math.PI * 2);
    const vDist = state.viewer ? Math.hypot(victim.x - state.viewer.x, victim.y - state.viewer.y) : 10;
    if (vDist < 12) A.playHit(hitArmor, 1 - vDist / 13);

    if (attacker && attacker.isPlayer) {
      A.playHitMarker(victim.hp <= 0, hitArmor);
    }

    if (victim.isPlayer) {
      state.screenShake = Math.max(state.screenShake, 0.30);
      const boost = victim.hp < victim.maxHp * 0.45 ? 0.56 : 0.38;
      state.goreAlpha = Math.max(state.goreAlpha, Math.min(0.92, boost + (1 - victim.hp / victim.maxHp) * 0.45));
    }

    // Projection directionnelle de sang & brume hémorragique à chaque impact
    const bloodCols = ['#7f1d1d', '#991b1b', '#dc2626', '#ef4444', '#450a0a'];
    const drops = hitArmor ? 7 : 14;
    for (let i = 0; i < drops; i++) {
      const spread = (Math.random() - 0.5) * 1.25;
      const spd = 1.8 + Math.random() * 4.6;
      state.particles.push(E.createParticle(
        victim.x, victim.y, 0.45 + Math.random() * 0.25,
        Math.cos(dir + spread) * spd, Math.sin(dir + spread) * spd, 0.9 + Math.random() * 2.1,
        hitArmor && i < 3 ? 2.2 : (2.4 + Math.random() * 2.6),
        hitArmor && i < 3 ? '#60a5fa' : bloodCols[Math.floor(Math.random() * bloodCols.length)],
        0.34 + Math.random() * 0.28
      ));
    }
    if (!hitArmor && (!S_SET || S_SET.get().gore)) {
      for (let m = 0; m < 4; m++) {
        state.particles.push(E.createParticle(
          victim.x, victim.y, 0.45,
          Math.cos(dir + (Math.random() - 0.5) * 0.7) * (0.6 + Math.random() * 1.1),
          Math.sin(dir + (Math.random() - 0.5) * 0.7) * (0.6 + Math.random() * 1.1),
          0.3, 6.2 + Math.random() * 3.0, 'rgba(185, 22, 22, 0.36)', 0.26
        ));
      }
    }
    // Taches de sang au sol
    const dropCount = hitArmor ? 1 : 3;
    for (let d = 0; d < dropCount; d++) {
      const dist = 0.2 + Math.random() * 0.75;
      const a = dir + (Math.random() - 0.5) * 1.0;
      state.gameMap.addDecal('BLOOD_SPLAT', victim.x + Math.cos(a) * dist, victim.y + Math.sin(a) * dist, a, 0.65 + Math.random() * 0.6, Math.random() < 0.45 ? '#610909' : '#991b1b');
    }

    // Projection de sang sur les murs proches derrière la cible (portée 2.8 tuiles)
    for (let step = 0.3; step <= 2.8; step += 0.22) {
      const wx = victim.x + Math.cos(dir) * step;
      const wy = victim.y + Math.sin(dir) * step;
      const tx = Math.floor(wx);
      const ty = Math.floor(wy);
      if (state.gameMap.isWallTile(state.gameMap.getTile(tx, ty))) {
        const side = Math.abs(Math.cos(dir)) > Math.abs(Math.sin(dir)) ? 'SE' : 'SW';
        state.gameMap.addWallBlood(tx, ty, side, 12 + Math.random() * 22, 0.85 + Math.random() * 0.75);
        break;
      }
    }

    if (victim.hp <= 0) {
      victim.hp = 0;
      victim.alive = false;
      M.notifyCombat(0.5);
      // Cadavre persistant + grande mare de sang qui s'étale + éclaboussures artérielles brutales
      const allowGore = !S_SET || S_SET.get().gore;
      state.gameMap.addCorpse(E.createCorpse(victim, dir));
      if (allowGore) {
        for (let s = 0; s < 8; s++) {
          const sa = dir + (Math.random() - 0.5) * 1.45;
          const sd = 0.35 + Math.random() * 1.65;
          state.gameMap.addDecal(
            'BLOOD_SPLAT',
            victim.x + Math.cos(sa) * sd,
            victim.y + Math.sin(sa) * sd,
            sa,
            1.0 + Math.random() * 1.05,
            s % 2 === 0 ? '#5c0808' : '#8f1111'
          );
        }
        // 9 traînées artérielles directionnelles derrière la victime
        for (let st = 0; st < 9; st++) {
          const sa = dir + (Math.random() - 0.5) * 1.15;
          const sd = 0.42 + Math.random() * 1.9;
          state.gameMap.addDecal(
            'BLOOD_STREAK',
            victim.x + Math.cos(sa) * sd,
            victim.y + Math.sin(sa) * sd,
            sa,
            0.95 + Math.random() * 1.25,
            st % 2 === 0 ? 'rgba(136, 12, 12, 0.94)' : 'rgba(68, 4, 4, 0.95)'
          );
        }
        // 1 large frottis de sang (corps projeté)
        state.gameMap.addDecal(
          'BLOOD_SMEAR',
          victim.x + Math.cos(dir) * 0.45,
          victim.y + Math.sin(dir) * 0.45,
          dir,
          1.15 + Math.random() * 0.45,
          'rgba(82, 5, 5, 0.84)'
        );
        // 6 débris gore (4 viscères + 2 éclats osseux/kevlar)
        for (let gc = 0; gc < 6; gc++) {
          const ga = dir + (Math.random() - 0.5) * 1.6;
          const gd = 0.24 + Math.random() * 0.88;
          state.gameMap.addDecal(
            'GORE_CHUNK',
            victim.x + Math.cos(ga) * gd,
            victim.y + Math.sin(ga) * gd,
            ga,
            0.8 + Math.random() * 0.65,
            gc >= 4 ? '#e7e5e4' : '#580606'
          );
        }
        // 3–4 éclaboussures murales additionnelles à l'exécution
        for (let wb = 0; wb < 4; wb++) {
          const wa = dir + (Math.random() - 0.5) * 1.2;
          for (let step = 0.35; step <= 2.8; step += 0.25) {
            const tx = Math.floor(victim.x + Math.cos(wa) * step);
            const ty = Math.floor(victim.y + Math.sin(wa) * step);
            if (state.gameMap.isWallTile(state.gameMap.getTile(tx, ty))) {
              const side = Math.abs(Math.cos(wa)) > Math.abs(Math.sin(wa)) ? 'SE' : 'SW';
              state.gameMap.addWallBlood(tx, ty, side, 10 + Math.random() * 26, 1.0 + Math.random() * 0.85);
              break;
            }
          }
        }
        // 52 particules dont 8 lambeaux physiques rebondissants qui laissent des traces au sol
        for (let p = 0; p < 52; p++) {
          const pa = dir + (Math.random() - 0.5) * 2.2;
          const ps = 1.6 + Math.random() * 6.8;
          const isChunk = p < 8;
          state.particles.push(E.createParticle(
            victim.x, victim.y, 0.4 + Math.random() * 0.38,
            Math.cos(pa) * ps, Math.sin(pa) * ps, (isChunk ? 2.2 : 1.2) + Math.random() * 3.2,
            isChunk ? (3.2 + Math.random() * 2.0) : (2.4 + Math.random() * 3.6),
            isChunk ? (p === 7 ? '#e7e5e4' : '#580606') : bloodCols[Math.floor(Math.random() * bloodCols.length)],
            isChunk ? (0.85 + Math.random() * 0.45) : (0.55 + Math.random() * 0.48),
            isChunk ? { leaveDecal: true, decalType: 'GORE_CHUNK', decalScale: 0.78 + Math.random() * 0.42 } : null
          ));
        }
      }
      if (vDist < 16) A.playDeathGore(victim.isPlayer);
      if (state.mp && state.mp.mode === 'HOST') {
        pushMpEvent({ t: 'SFX', s: 'DEATH', x: +victim.x.toFixed(2), y: +victim.y.toFixed(2), cid: victim.remoteClientId || null });
      }

      if (attacker) {
        attacker.kills++;
        if (attacker.isPlayer) state.stats.playerKills++;
        if (attacker.team === 'GOOD') state.stats.totalKillsGood++;
        else state.stats.totalKillsBad++;
        pushFeed(attacker.name + ' a abattu ' + victim.name + ' (' + C.FACTIONS[victim.faction].shortLabel + ')', attacker.faction);
      } else {
        pushFeed(victim.name + ' est hors combat.', victim.faction);
      }

      if (victim.isPlayer) {
        state.stats.playerDeaths++;
        state.lastKillerName = attacker ? attacker.name : 'Inconnu';
        state.goreAlpha = 0.98;
        state.screenShake = 0.55;
        state.deathCamTimer = 1.6;
        state.deathPos = { x: victim.x, y: victim.y };
      }

      if (victim.escortingHostageId && state.hostages) {
        const ho = state.hostages.find(function (h) { return h.id === victim.escortingHostageId; });
        if (ho && ho.state === 'FOLLOWING') {
          ho.state = 'CAPTIVE';
          ho.escortId = null;
          ho.speechBubble = 'À l\'aide !';
          ho.speechTimer = 2.2;
        }
        victim.escortingHostageId = null;
      }
      // Mise en file de réapparition (humains locaux + distants + bots) — désactivée en SIÈGE OTAGES
      if (state.gameVariant === 'SIEGE') return;
      const qEntry = {
        isPlayer: victim.isPlayer,
        remoteClientId: victim.remoteClientId || null,
        name: victim.remoteClientId ? victim.name : null,
        skins: victim.remoteClientId && state.mp && state.mp.playerSkins ? state.mp.playerSkins[victim.remoteClientId] : null,
        timer: 999
      };
      const isHuman = !!(victim.isPlayer || victim.remoteClientId);
      if (victim.team === 'GOOD') {
        if (state.phaseIndex < 2) {
          state.deadGoodQueue.push(qEntry);
        } else if (state.phaseIndex < 4) {
          if (isHuman || state.policeTickets > 0) {
            if (!isHuman) state.policeTickets--;
            qEntry.timer = 8.5;
            state.deadGoodQueue.push(qEntry);
          }
        } else {
          if (isHuman || state.raidTickets > 0) {
            if (!isHuman) state.raidTickets--;
            qEntry.timer = 9.0;
            state.deadGoodQueue.push(qEntry);
          }
        }
      } else {
        if (!state.insurgentsDeployed) {
          state.deadBadQueue.push(qEntry);
        } else if (isHuman && state.insurgentTickets > 0) {
          state.insurgentTickets--;
          qEntry.timer = 8.5;
          state.deadBadQueue.push(qEntry);
        }
      }
    }
  }

  function aiCtx() {
    return {
      gameMap: state.gameMap,
      agents: state.agents,
      smokes: state.smokes,
      ripples: state.ripples,
      pings: state.pings,
      phase: state.phase,
      phaseIndex: state.phaseIndex,
      gameVariant: state.gameVariant || 'TRAQUE',
      hostages: state.hostages || null,
      extractionZone: state.extractionZone || null,
      strongholdBounds: (state.gameMap && state.gameMap.siege && state.gameMap.siege.strongholdBounds) || null,
      arrivalCutActive: !!(state.arrivalCut || state.heliCut),
      time: state.time,
      enterHiding: enterHiding,
      exitHiding: exitHiding,
      beginSpotCheck: beginSpotCheck,
      exitSpotCheck: exitSpotCheck,
      completeSearch: completeSearch,
      barricades: state.barricades || null,
      placeBarricade: placeBarricade,
      plantBreachCharge: plantBreachCharge,
      meleeBarricade: meleeBarricade,
      interactHostage: interactHostage,
      startReload: startReload,
      tryFire: tryFire,
      useAbility: useAbility,
      addPing: addPing
    };
  }

  function getMouseWorld() {
    const sx = (mouse.x - width * 0.5) / state.camera.zoom;
    const sy = (mouse.y - height * 0.5) / state.camera.zoom;
    const camS = C.worldToScreen(state.camera.x, state.camera.y, 0);
    return C.screenToWorld(sx + camS.x, sy + camS.y);
  }

  function findNearestInteractable(agent) {
    if (!agent || !agent.alive) return null;
    if (state && state.gameVariant === 'SIEGE' && agent.faction === 'RAID' && state.hostages) {
      if (agent.escortingHostageId) {
        const eh = state.hostages.find(function (h) { return h.id === agent.escortingHostageId && h.state === 'FOLLOWING'; });
        if (eh) return { type: 'RESCUE', hostage: eh, label: '[E] Mettre ' + eh.name + ' en attente' };
      }
      let bestH = null, bestHD = 1.9;
      for (let i = 0; i < state.hostages.length; i++) {
        const h = state.hostages[i];
        if (h.state !== 'CAPTIVE') continue;
        const d = Math.hypot(agent.x - h.x, agent.y - h.y);
        if (d < bestHD) { bestHD = d; bestH = h; }
      }
      if (bestH) return { type: 'RESCUE', hostage: bestH, label: '[E] Libérer & escorter (' + bestH.name + ')' };
    }
    if (state && state.gameVariant === 'SIEGE' && state.barricades) {
      if (agent.faction === 'CRIMINAL') {
        let bestOpen = null, bestOpenD = 2.3;
        let bestBuilt = null, bestBuiltD = 2.0;
        for (let i = 0; i < state.barricades.length; i++) {
          const b = state.barricades[i];
          const d = Math.hypot(agent.x - b.x, agent.y - b.y);
          if (!b.built && d < bestOpenD) { bestOpenD = d; bestOpen = b; }
          if (b.built && !b.breachTimer && d < bestBuiltD) { bestBuiltD = d; bestBuilt = b; }
        }
        if (bestOpen && agent.barricadeCharges > 0) {
          return { type: 'BARRICADE', bar: bestOpen, label: '[E] / [Clic D] Barricader (' + agent.barricadeCharges + ')' };
        }
        if (bestBuilt) {
          return { type: 'DISMANTLE', bar: bestBuilt, label: '[E] Retirer la barricade' };
        }
      } else if (agent.faction === 'RAID') {
        let bestB = null, bestBD = 2.2;
        for (let i = 0; i < state.barricades.length; i++) {
          const b = state.barricades[i];
          if (!b.built) continue;
          const d = Math.hypot(agent.x - b.x, agent.y - b.y);
          if (d < bestBD) { bestBD = d; bestB = b; }
        }
        if (bestB) {
          if (bestB.breachTimer > 0) {
            return { type: 'BREACH_WAIT', bar: bestB, label: 'Charge armée (' + bestB.breachTimer.toFixed(1) + 's) — Reculez !' };
          }
          if (agent.breachCharges > 0) {
            return { type: 'BREACH', bar: bestB, label: '[E] Charge de brèche (' + agent.breachCharges + ')' };
          }
          return { type: 'MELEE_BAR', bar: bestB, label: '[E] Casser la barricade' };
        }
      }
    }
    if (agent.hiddenIn) return { type: 'EXIT', spot: agent.hiddenIn, label: '[E] Sortir (' + agent.hiddenIn.label + ')' };
    let best = null;
    let bestD = 1.65;
    for (let i = 0; i < state.gameMap.hidingSpots.length; i++) {
      const s = state.gameMap.hidingSpots[i];
      const d = Math.hypot(agent.x - s.enterX, agent.y - s.enterY);
      if (d < bestD) {
        bestD = d;
        best = s;
      }
    }
    if (!best) return null;
    if (agent.faction === 'SURVIVOR' && best.occupantId === null) {
      return { type: 'HIDE', spot: best, label: '[E] Se cacher (' + best.label + ')' };
    }
    if (agent.faction === 'CRIMINAL' && best.cooldown <= 0) {
      return { type: 'SEARCH', spot: best, label: '[E] Fouiller (' + best.label + ')' };
    }
    return null;
  }

  function updatePlayerInput(dt) {
    const p = state.player;
    if (!p || !p.alive) {
      interactPrompt.classList.add('hidden');
      return;
    }

    const prompt = findNearestInteractable(p);
    if (prompt) {
      interactPrompt.textContent = prompt.label;
      interactPrompt.classList.remove('hidden');
    } else {
      interactPrompt.classList.add('hidden');
    }

    if (p.inVan || p.deploying || p.hiddenIn) {
      p.vx = 0;
      p.vy = 0;
      return;
    }

    const mw = getMouseWorld();
    p.aimAngle = Math.atan2(mw.y - p.y, mw.x - p.x);

    // Phase d'attente Criminel au fourgon
    if (state.phase === 'HIDE' && p.faction === 'CRIMINAL') {
      p.vx = 0;
      p.vy = 0;
      return;
    }

    // Déplacement aligné écran isométrique (compatible AZERTY ZQSD & QWERTY WASD & Flèches)
    let ix = 0;
    let iy = 0;
    if (keys.KeyW || keys.ArrowUp) { ix -= 1; iy -= 1; }
    if (keys.KeyS || keys.ArrowDown) { ix += 1; iy += 1; }
    if (keys.KeyA || keys.ArrowLeft) { ix -= 1; iy += 1; }
    if (keys.KeyD || keys.ArrowRight) { ix += 1; iy -= 1; }

    const f = C.FACTIONS[p.faction];
    const wantSprint = (keys.ShiftLeft || keys.ShiftRight) && p.stamina > 8 && !(keys.ControlLeft || keys.KeyC);
    p.crouching = !!(keys.ControlLeft || keys.ControlRight || keys.KeyC);
    p.sprinting = wantSprint && (ix !== 0 || iy !== 0);

    if (ix !== 0 || iy !== 0) {
      const len = Math.hypot(ix, iy);
      const mult = p.sprinting ? f.sprintMult : (p.crouching ? f.crouchMult : 1.0);
      const spd = f.speed * mult;
      p.vx = (ix / len) * spd;
      p.vy = (iy / len) * spd;
      E.moveWithCollision(p, p.vx * dt, p.vy * dt, state.gameMap);
      p.walkCycle += dt * spd * 3.1;
      p.stepDistAccum += spd * dt;

      if (p.stepDistAccum > (p.sprinting ? 1.1 : 1.65)) {
        p.stepDistAccum = 0;
        if (!p.crouching) {
          A.playFootstep(p.sprinting);
          if (p.sprinting) {
            addRipple(p.x, p.y, 4.6, '#cbd5e1', p.team, 'STEP');
          }
        }
      }
    } else {
      p.vx = 0;
      p.vy = 0;
    }

    if (mouse.down && f.weapon) {
      tryFire(p);
    }
  }

  function hideVanIntroUI() {
    cinemaTop.classList.add('hidden');
    cinemaBottom.classList.add('hidden');
    vanIntroHud.classList.add('hidden');
    vanIntroHud.className = 'van-intro-hud hidden';
    if (vanSkipHint) vanSkipHint.classList.add('hidden');
  }

  const ARRIVAL_SPECS = {
    POLICE: {
      theme: 'theme-police',
      icon: 'siren',
      badge: 'RENFORTS — POLICE',
      engine: 'POLICE',
      airBrake: false,
      routes: [
        { sx: 3.2, sy: 48.2, mx: 13.5, my: 48.4, cx: 15.6, cy: 48.2, hStart: 0, hPeak: -0.52, hEnd: -0.38 },
        { sx: 8.2, sy: 49.6, mx: 18.6, my: 49.4, cx: 21.0, cy: 49.2, hStart: 0, hPeak: -0.40, hEnd: -0.24 }
      ],
      targets: [
        { x: 16.5, y: 46.2 }, { x: 18.8, y: 46.4 }, { x: 21.2, y: 46.4 },
        { x: 23.4, y: 46.2 }, { x: 14.2, y: 47.8 }, { x: 20.0, y: 47.6 }
      ],
      lines: ['Police Nationale !', 'Périmètre bouclé !', 'Ne bougez plus !', 'En joue !'],
      dialogues: [
        'Brigade : Sirènes actives, on bloque le boulevard sud !',
        'Unité 2 : Frein à main ! On barre l\'accès aux suspects !',
        'Chef : Portières ouvertes ! Tout le monde sort en position !',
        'Police Nationale : En formation ! Sécurisez le quartier !'
      ],
      flareColor: 'rgba(59, 130, 246, 0.48)',
      exitOffset: { lx: -0.2, ly: -0.85 }
    },
    INSURGENT: {
      theme: 'theme-insurgent',
      icon: 'flame',
      badge: 'BRÈCHE EST — INSURGÉS',
      engine: 'INSURGENT',
      airBrake: false,
      routes: [
        { sx: 50.8, sy: 40.5, mx: 50.8, my: 30.8, cx: 51.0, cy: 27.2, hStart: -Math.PI * 0.5, hPeak: -2.32, hEnd: -2.15 }
      ],
      targets: [
        { x: 48.8, y: 23.4 }, { x: 48.8, y: 25.6 }, { x: 49.4, y: 28.6 },
        { x: 50.4, y: 29.8 }, { x: 49.2, y: 20.6 }
      ],
      lines: ['Brèche ouverte !', 'Renforts sur zone !', 'Feu à volonté !', 'On les écrase !'],
      dialogues: [
        'Escouade : On force la brèche est à plein régime !',
        'Conducteur : Drift devant l\'atelier ! Fumigènes prêts !',
        'Chef : Portes arrière ouvertes ! Couverture fumigène !',
        'Insurgés : En position de combat ! Soutien aux Criminels !'
      ],
      flareColor: 'rgba(249, 115, 22, 0.54)',
      exitOffset: { lx: -1.35, ly: 0 }
    },
    RAID: {
      theme: 'theme-raid',
      icon: 'shield',
      badge: 'ASSAUT FINAL — RAID',
      engine: 'RAID',
      airBrake: true,
      routes: [
        { sx: 51.2, sy: 49.0, mx: 43.8, my: 48.8, cx: 41.2, cy: 48.9, hStart: Math.PI, hPeak: 3.78, hEnd: 3.63 }
      ],
      targets: [
        { x: 37.4, y: 46.4 }, { x: 39.6, y: 46.2 }, { x: 41.8, y: 46.4 },
        { x: 43.6, y: 46.8 }, { x: 36.2, y: 47.8 }, { x: 42.2, y: 48.0 }
      ],
      lines: ['RAID ! Assaut !', 'Cibles verrouillées !', 'Position sécurisée !', 'Intervention !'],
      dialogues: [
        'Commandant : Blindé RAID en approche rapide sud-est !',
        'Pilote : Freins pneumatiques ! On verrouille l\'avenue !',
        'Équipe : Portes blindées ouvertes ! Lasers actifs !',
        'RAID : Unité d\'élite déployée ! Neutralisez la menace !'
      ],
      flareColor: 'rgba(56, 189, 248, 0.56)',
      exitOffset: { lx: -1.55, ly: 0 }
    }
  };

  function startArrivalCut(type, vehicles, agents) {
    const baseSpec = ARRIVAL_SPECS[type];
    if (!baseSpec) return;
    const mapOverride = (state.gameMap && state.gameMap.cinematics && state.gameMap.cinematics.arrivals && state.gameMap.cinematics.arrivals[type]) || null;
    const spec = mapOverride ? Object.assign({}, baseSpec, mapOverride) : baseSpec;
    A.stopVehicleEngine(false);
    A.startVehicleEngine(spec.engine);

    for (let i = 0; i < vehicles.length; i++) {
      const v = vehicles[i];
      const rt = spec.routes[i % spec.routes.length];
      v.active = true;
      v.solid = false;
      v.moving = true;
      v.braking = false;
      v.drifting = false;
      v.doorsOpen = false;
      v.doorAngle = 0;
      v.hazardsOn = false;
      v.headlightsOn = true;
      v.interiorLight = 0;
      v.pitch = 0;
      v.roll = 0;
      v.steerAngle = 0;
      v.x = rt.sx;
      v.y = rt.sy;
      v.heading = rt.hStart;
    }

    for (let i = 0; i < agents.length; i++) {
      const a = agents[i];
      const v = vehicles[i % vehicles.length];
      a.inVan = true;
      a.deploying = false;
      a.deployLanded = false;
      a.deployOrder = i;
      a.jumpZ = 0;
      a.x = v.x;
      a.y = v.y;
    }

    state.arrivalCut = {
      type: type,
      spec: spec,
      vehicles: vehicles,
      agents: agents,
      timer: 0,
      duration: 5.6,
      braked: false,
      doorsSound: false,
      flarePopped: false,
      skidTimer: 0,
      exhaustTimer: 0,
      prevPos: vehicles.map(function (v) { return { x: v.x, y: v.y }; })
    };
  }

  function finishArrivalCut() {
    const cut = state.arrivalCut;
    if (!cut) return;
    state.arrivalCut = null;
    state.heliCut = null;
    if (siegeObjBadge) siegeObjBadge.classList.add('hidden');
    markerHunt.classList.remove('hidden'); markerPolice.classList.remove('hidden');
    markerInsurgent.classList.remove('hidden'); markerRaid.classList.remove('hidden');
    A.stopVehicleEngine(false);

    for (let i = 0; i < cut.vehicles.length; i++) {
      const v = cut.vehicles[i];
      v.x = v.parkX;
      v.y = v.parkY;
      v.heading = v.parkHeading;
      v.steerAngle = 0;
      v.pitch = 0;
      v.roll = 0;
      v.moving = false;
      v.braking = false;
      v.drifting = false;
      v.doorsOpen = true;
      v.doorAngle = 1;
      v.hazardsOn = true;
      v.interiorLight = 1;
      v.solid = true;
    }
    if (cut.type === 'INSURGENT' && !cut.flarePopped) {
      const smokeSpots = (cut.spec && cut.spec.smokeSpots) || [{ x: 49.2, y: 22.8 }, { x: 49.2, y: 26.2 }];
      for (let s = 0; s < smokeSpots.length; s++) {
        state.smokes.push(E.createSmokeCloud(smokeSpots[s].x, smokeSpots[s].y));
      }
    }
    for (let i = 0; i < cut.agents.length; i++) {
      const a = cut.agents[i];
      const tgt = cut.spec.targets[i % cut.spec.targets.length];
      const safe = state.gameMap.findSafeSpawn(tgt.x, tgt.y, a.radius);
      const wasIn = a.inVan;
      a.inVan = false;
      a.deploying = false;
      a.jumpZ = 0;
      a.crouching = false;
      if (wasIn || !state.gameMap.isWalkable(a.x, a.y, a.radius)) {
        a.x = safe.x;
        a.y = safe.y;
      }
      a.aimAngle = cut.type === 'INSURGENT' ? Math.PI : -Math.PI * 0.5;
    }
    hideVanIntroUI();
  }

  function updateArrivalCut(dt) {
    const cut = state.arrivalCut;
    if (!cut) return;
    cut.timer += dt;
    const t = Math.min(1, cut.timer / cut.duration);
    const spec = cut.spec;
    let telemetryText = '78 KM/H · APPROCHE';
    let isDriftHud = false;

    for (let vi = 0; vi < cut.vehicles.length; vi++) {
      const v = cut.vehicles[vi];
      const rt = spec.routes[vi % spec.routes.length];
      const prev = cut.prevPos[vi];

      if (t < 0.44) {
        const k = t / 0.44;
        v.x = rt.sx + (rt.mx - rt.sx) * k;
        v.y = rt.sy + (rt.my - rt.sy) * k;
        v.heading = rt.hStart;
        v.steerAngle = 0;
        v.pitch = Math.sin(state.time * 18 + vi) * 0.35;
        v.roll = Math.sin(state.time * 11 + vi) * 0.25;
        v.moving = true;
        v.braking = false;
        v.drifting = false;
        telemetryText = Math.round(72 + 10 * Math.sin(k * Math.PI)) + ' KM/H · APPROCHE';
      } else if (t < 0.68) {
        const u = (t - 0.44) / 0.24;
        const easeU = 1 - Math.pow(1 - u, 1.85);
        const inv = 1 - easeU;
        v.x = inv * inv * rt.mx + 2 * inv * easeU * rt.cx + easeU * easeU * v.parkX;
        v.y = inv * inv * rt.my + 2 * inv * easeU * rt.cy + easeU * easeU * v.parkY;
        if (u < 0.58) {
          const hk = u / 0.58;
          v.heading = rt.hStart + (rt.hPeak - rt.hStart) * (1 - Math.pow(1 - hk, 2));
          v.steerAngle = (rt.hPeak < rt.hStart ? -0.44 : 0.44) * Math.sin(hk * Math.PI * 0.85);
        } else {
          const hk = (u - 0.58) / 0.42;
          v.heading = rt.hPeak + (rt.hEnd - rt.hPeak) * hk;
          v.steerAngle = (rt.hPeak < rt.hStart ? 0.22 : -0.22) * (1 - hk);
        }
        const driftAmt = Math.sin(u * Math.PI);
        v.pitch = -3.6 * driftAmt;
        v.roll = 3.0 * driftAmt;
        v.moving = true;
        if (t >= 0.48) {
          v.braking = true;
          v.drifting = true;
          isDriftHud = true;
          telemetryText = Math.max(8, Math.round(56 * (1 - u))) + ' KM/H · DRIFT FREIN À MAIN';
        }
      } else if (t < 0.78) {
        const u = (t - 0.68) / 0.10;
        v.x = v.parkX;
        v.y = v.parkY;
        v.heading = v.parkHeading;
        v.steerAngle = 0;
        v.pitch = Math.sin(u * Math.PI * 3) * 2.2 * (1 - u);
        v.roll = Math.sin(u * Math.PI * 2) * 1.0 * (1 - u);
        v.moving = false;
        v.braking = false;
        v.drifting = false;
        v.solid = true;
        v.hazardsOn = true;
        v.doorsOpen = true;
        v.doorAngle = 1 - Math.pow(1 - u, 3);
        v.interiorLight = Math.min(1, u * 1.4);
        telemetryText = '0 KM/H · OUVERTURE PORTES';
      } else {
        v.x = v.parkX;
        v.y = v.parkY;
        v.heading = v.parkHeading;
        v.steerAngle = 0;
        v.pitch = 0;
        v.roll = 0;
        v.moving = false;
        v.braking = false;
        v.drifting = false;
        v.solid = true;
        v.hazardsOn = true;
        v.doorsOpen = true;
        v.doorAngle = 1;
        v.interiorLight = 1;
        telemetryText = 'DÉPLOIEMENT TACTIQUE';
      }

      const d = Math.hypot(v.x - prev.x, v.y - prev.y);
      v.wheelSpin += d / 0.27;
      prev.x = v.x;
      prev.y = v.y;
    }

    // Son continu moteur + crissement drift + freins à air + ouverture des portes
    if (t < 0.44) {
      A.updateVehicleEngine(1.12 + (t / 0.44) * 0.28, 0.85);
    } else if (t < 0.68) {
      const u = (t - 0.44) / 0.24;
      A.updateVehicleEngine(1.42 - u * 0.72, 0.96 - u * 0.45);
      if (t >= 0.48 && !cut.braked) {
        cut.braked = true;
        A.playTireScreech();
        state.screenShake = Math.max(state.screenShake, 0.22);
      }
    } else if (!cut.doorsSound) {
      cut.doorsSound = true;
      A.stopVehicleEngine(spec.airBrake);
      A.playVanDoorsOpen();
      state.screenShake = Math.max(state.screenShake, 0.16);
    }

    // Fumée d'échappement & traces de pneus persistantes pendant le drift
    if (t < 0.68) {
      cut.exhaustTimer -= dt;
      if (cut.exhaustTimer <= 0) {
        cut.exhaustTimer = 0.075;
        for (let vi = 0; vi < cut.vehicles.length; vi++) {
          const v = cut.vehicles[vi];
          const ch = Math.cos(v.heading), sh = Math.sin(v.heading);
          state.particles.push(E.createParticle(
            v.x - 1.2 * ch + 0.3 * sh, v.y - 1.2 * sh - 0.3 * ch, 0.22,
            -ch * 0.9 + (Math.random() - 0.5) * 0.5, -sh * 0.9 + (Math.random() - 0.5) * 0.5, 0.55,
            3.8, 'rgba(148,163,184,0.40)', 0.50
          ));
        }
      }
    }
    if (t >= 0.48 && t < 0.68) {
      cut.skidTimer -= dt;
      if (cut.skidTimer <= 0) {
        cut.skidTimer = 0.04;
        for (let vi = 0; vi < cut.vehicles.length; vi++) {
          const v = cut.vehicles[vi];
          const ch = Math.cos(v.heading), sh = Math.sin(v.heading);
          const sides = [-0.46, 0.46];
          for (let s = 0; s < sides.length; s++) {
            const wx = v.x + (-0.68) * ch - sides[s] * sh;
            const wy = v.y + (-0.68) * sh + sides[s] * ch;
            state.gameMap.addDecal('SKID_MARK', wx, wy, v.heading, 1, 'rgba(10, 12, 18, 0.72)');
            state.particles.push(E.createParticle(
              wx, wy, 0.14,
              -ch * (0.5 + Math.random() * 0.8), -sh * (0.5 + Math.random() * 0.8), 0.65,
              5.0 + Math.random() * 2.5, 'rgba(226, 232, 240, 0.45)', 0.68
            ));
          }
        }
      }
    }

    // Fumigènes / éclats tactiques à l'ouverture des portes
    if (t >= 0.72 && !cut.flarePopped) {
      cut.flarePopped = true;
      if (cut.type === 'INSURGENT') {
        const smokeSpots = (spec && spec.smokeSpots) || [{ x: 49.2, y: 22.8 }, { x: 49.2, y: 26.2 }];
        for (let s = 0; s < smokeSpots.length; s++) {
          state.smokes.push(E.createSmokeCloud(smokeSpots[s].x, smokeSpots[s].y));
        }
      }
      const v0 = cut.vehicles[0];
      const ch = Math.cos(v0.heading), sh = Math.sin(v0.heading);
      const exX = v0.x + spec.exitOffset.lx * ch - spec.exitOffset.ly * sh;
      const exY = v0.y + spec.exitOffset.lx * sh + spec.exitOffset.ly * ch;
      for (let k = 0; k < 12; k++) {
        state.particles.push(E.createParticle(
          exX + (Math.random() - 0.5) * 0.5, exY + (Math.random() - 0.5) * 0.5, 0.25,
          (Math.random() - 0.5) * 2.2, (Math.random() - 0.5) * 2.2, 0.9,
          4.8, k % 2 === 0 ? spec.flareColor : 'rgba(203, 213, 225, 0.42)', 0.8
        ));
      }
    }

    // Saut coordonné des membres de la vague
    for (let i = 0; i < cut.agents.length; i++) {
      const a = cut.agents[i];
      const v = cut.vehicles[i % cut.vehicles.length];
      const tLaunch = 0.78 + Math.min(0.14, i * 0.025);
      if (a.inVan && t >= tLaunch) {
        const ch = Math.cos(v.heading), sh = Math.sin(v.heading);
        const startX = v.x + spec.exitOffset.lx * ch - spec.exitOffset.ly * sh;
        const startY = v.y + spec.exitOffset.lx * sh + spec.exitOffset.ly * ch;
        const rawTgt = spec.targets[i % spec.targets.length];
        const safeTgt = state.gameMap.findSafeSpawn(rawTgt.x, rawTgt.y, a.radius);
        a.inVan = false;
        a.deploying = true;
        a.deployTimer = 0;
        a.deployDuration = 0.68;
        a.deployLanded = false;
        a.deployStartX = startX;
        a.deployStartY = startY;
        a.deployTargetX = safeTgt.x;
        a.deployTargetY = safeTgt.y;
        a.x = startX;
        a.y = startY;
        a.jumpZ = 14;
        a.aimAngle = Math.atan2(safeTgt.y - startY, safeTgt.x - startX);
      }
      if (a.inVan) {
        a.x = v.x;
        a.y = v.y;
      } else if (a.deploying) {
        a.deployTimer += dt;
        const p = Math.min(1, a.deployTimer / a.deployDuration);
        if (p < 0.38) {
          const k = p / 0.38;
          a.jumpZ = 14 * (1 - k) + Math.sin(k * Math.PI) * 11;
          a.x = a.deployStartX + (a.deployTargetX - a.deployStartX) * (k * 0.42);
          a.y = a.deployStartY + (a.deployTargetY - a.deployStartY) * (k * 0.42);
        } else {
          if (!a.deployLanded) {
            a.deployLanded = true;
            a.jumpZ = 0;
            A.playFootstep(true, 0.85);
            A.playWeaponCock();
            E.say(a, spec.lines[i % spec.lines.length], 2.0);
          }
          if (p < 1) {
            const k = (p - 0.38) / 0.62;
            const e = 1 - Math.pow(1 - k, 2);
            const lx = a.deployStartX + (a.deployTargetX - a.deployStartX) * 0.42;
            const ly = a.deployStartY + (a.deployTargetY - a.deployStartY) * 0.42;
            a.x = lx + (a.deployTargetX - lx) * e;
            a.y = ly + (a.deployTargetY - ly) * e;
            a.walkCycle += dt * 11;
          } else {
            a.x = a.deployTargetX;
            a.y = a.deployTargetY;
            a.crouching = true;
          }
        }
      }
    }

    // Caméra cinématique centrée sur le(s) véhicule(s) en approche
    let camTx = 0, camTy = 0;
    for (let vi = 0; vi < cut.vehicles.length; vi++) {
      camTx += cut.vehicles[vi].x;
      camTy += cut.vehicles[vi].y;
    }
    camTx /= cut.vehicles.length;
    camTy /= cut.vehicles.length;
    const clamped = clampCamera(camTx, camTy);
    state.camera.x += (clamped.x - state.camera.x) * Math.min(1, dt * 6.5);
    state.camera.y += (clamped.y - state.camera.y) * Math.min(1, dt * 6.5);

    // HUD cinéma thématisé par faction
    cinemaTop.classList.remove('hidden');
    cinemaBottom.classList.remove('hidden');
    vanIntroHud.className = 'van-intro-hud ' + spec.theme;
    if (vanBadge) IC.setIconText(vanBadge, spec.icon || 'truck', spec.badge, 14);
    if (vanSkipHint) vanSkipHint.classList.remove('hidden');
    if (vanTelemetry) {
      vanTelemetry.textContent = telemetryText;
      vanTelemetry.classList.toggle('drift', isDriftHud);
    }
    vanCountdown.textContent = t >= 0.78 ? 'DÉPLOIEMENT !' : ('ARRIVÉE : ' + Math.max(0, Math.ceil((1 - t) * cut.duration)) + 's');
    vanProgressFill.style.width = Math.round(t * 100) + '%';
    if (t < 0.44) vanDialogue.textContent = spec.dialogues[0];
    else if (t < 0.68) vanDialogue.textContent = spec.dialogues[1];
    else if (t < 0.78) vanDialogue.textContent = spec.dialogues[2];
    else vanDialogue.textContent = spec.dialogues[3];

    if (cut.timer >= cut.duration) {
      finishArrivalCut();
    }
  }

  const VAN_STAGE_TARGETS = [
    { x: 46.2, y: 7.5 },
    { x: 48.3, y: 7.3 },
    { x: 44.6, y: 8.3 },
    { x: 47.2, y: 8.7 }
  ];
  const VAN_CREW_LINES = [
    'Secteur verrouillé !',
    'En position !',
    'Paré à traquer !',
    'On les débusque !'
  ];

  function updateVanCinematic(dt) {
    const cvan = state.gameMap.criminalVan;
    if (!cvan || state.phase !== 'HIDE') {
      hideVanIntroUI();
      return;
    }
    const t = Math.min(1, state.matchTime / state.pacing.hideEnd);
    const isCrimPlayer = !!(state.player && state.player.faction === 'CRIMINAL');
    let telemetryText = '74 KM/H · APPROCHE';
    let isDriftHud = false;

    const vc = (state.gameMap.cinematics && state.gameMap.cinematics.criminalVan) || {
      startX: 50.2, startY: 20.6, midX: 49.9, midY: 10.6, ctrlX: 49.6, ctrlY: 6.4,
      headingStart: -Math.PI * 0.5, headingPeak: -2.08,
      stageTargets: VAN_STAGE_TARGETS,
      dialogues: [
        'Corbeau : Préparez vos armes, on arrive sur zone…',
        'Vautour : Accrochez-vous, je tire le frein à main !',
        'Chacal : Portes ouvertes ! Tout le monde saute !',
        'Équipage : En formation… La traque démarre !'
      ]
    };
    const stageTargets = vc.stageTargets || VAN_STAGE_TARGETS;

    const prevX = state.vanPrevX;
    const prevY = state.vanPrevY;

    // Acte 1 (0.00 -> 0.48) : Approche rapide sur l'avenue est
    if (t < 0.48) {
      const k = t / 0.48;
      cvan.x = vc.startX + (vc.midX - vc.startX) * k;
      cvan.y = vc.startY + (vc.midY - vc.startY) * k;
      cvan.heading = vc.headingStart;
      cvan.steerAngle = 0;
      cvan.pitch = Math.sin(state.time * 18) * 0.35;
      cvan.roll = Math.sin(state.time * 11) * 0.25;
      cvan.moving = true;
      cvan.braking = false;
      cvan.drifting = false;
      cvan.doorsOpen = false;
      cvan.doorAngle = 0;
      cvan.hazardsOn = false;
      cvan.interiorLight = 0;
      telemetryText = Math.round(68 + 8 * Math.sin(k * Math.PI)) + ' KM/H · APPROCHE';
    }
    // Acte 2 (0.48 -> 0.72) : Virage serré & drift au frein à main
    else if (t < 0.72) {
      const u = (t - 0.48) / 0.24;
      const easeU = 1 - Math.pow(1 - u, 1.85);
      // Courbe de Bézier quadratique : mid -> ctrl -> (parkX, parkY)
      const inv = 1 - easeU;
      cvan.x = inv * inv * vc.midX + 2 * inv * easeU * vc.ctrlX + easeU * easeU * cvan.parkX;
      cvan.y = inv * inv * vc.midY + 2 * inv * easeU * vc.ctrlY + easeU * easeU * cvan.parkY;

      // Survire jusqu'à headingPeak puis se stabilise à parkHeading
      if (u < 0.58) {
        const hk = u / 0.58;
        cvan.heading = vc.headingStart + (vc.headingPeak - vc.headingStart) * (1 - Math.pow(1 - hk, 2));
        cvan.steerAngle = -0.46 * Math.sin(hk * Math.PI * 0.85);
      } else {
        const hk = (u - 0.58) / 0.42;
        cvan.heading = vc.headingPeak + (cvan.parkHeading - vc.headingPeak) * hk;
        cvan.steerAngle = 0.22 * (1 - hk); // contre-braquage
      }

      const driftAmt = Math.sin(u * Math.PI);
      cvan.pitch = -3.8 * driftAmt;
      cvan.roll = 3.2 * driftAmt;
      cvan.moving = true;

      if (t >= 0.54) {
        cvan.braking = true;
        cvan.drifting = true;
        isDriftHud = true;
        telemetryText = Math.max(8, Math.round(54 * (1 - u))) + ' KM/H · DRIFT FREIN À MAIN';
        if (!state.vanBraked) {
          state.vanBraked = true;
          if (isCrimPlayer) {
            A.playTireScreech();
            state.screenShake = Math.max(state.screenShake, 0.22);
          }
        }
        // Traces de pneus persistantes + épaisse fumée de gomme sous les deux roues arrière
        state.vanSkidTimer -= dt;
        if (state.vanSkidTimer <= 0) {
          state.vanSkidTimer = 0.038;
          const ch = Math.cos(cvan.heading);
          const sh = Math.sin(cvan.heading);
          const sides = [-0.48, 0.48];
          for (let s = 0; s < sides.length; s++) {
            const wx = cvan.x + (-0.68) * ch - sides[s] * sh;
            const wy = cvan.y + (-0.68) * sh + sides[s] * ch;
            state.gameMap.addDecal('SKID_MARK', wx, wy, cvan.heading, 1, 'rgba(10, 12, 18, 0.72)');
            state.particles.push(E.createParticle(
              wx, wy, 0.14,
              -ch * (0.6 + Math.random() * 0.8) + (Math.random() - 0.5) * 0.9,
              -sh * (0.6 + Math.random() * 0.8) + (Math.random() - 0.5) * 0.9,
              0.7 + Math.random() * 0.5,
              5.4 + Math.random() * 2.8,
              'rgba(226, 232, 240, 0.46)',
              0.72
            ));
          }
        }
      } else {
        telemetryText = Math.round(64 - 16 * u) + ' KM/H · VIRAGE';
      }
    }
    // Acte 3 (0.72 -> 0.80) : Tassement suspensions, warnings & ouverture des portes 3D
    else if (t < 0.80) {
      const u = (t - 0.72) / 0.08;
      cvan.x = cvan.parkX;
      cvan.y = cvan.parkY;
      cvan.heading = cvan.parkHeading;
      cvan.steerAngle = 0;
      cvan.pitch = Math.sin(u * Math.PI * 3) * 2.4 * (1 - u);
      cvan.roll = Math.sin(u * Math.PI * 2) * 1.1 * (1 - u);
      cvan.moving = false;
      cvan.braking = false;
      cvan.drifting = false;
      cvan.solid = true;
      cvan.hazardsOn = true;
      cvan.doorsOpen = true;
      cvan.doorAngle = 1 - Math.pow(1 - u, 3);
      cvan.interiorLight = Math.min(1, u * 1.4);
      telemetryText = '0 KM/H · OUVERTURE PORTES';

      if (!state.vanDoorsSoundPlayed) {
        state.vanDoorsSoundPlayed = true;
        if (isCrimPlayer) {
          A.playVanDoorsOpen();
          state.screenShake = Math.max(state.screenShake, 0.14);
        }
      }
      if (!state.vanFlarePopped && u > 0.35) {
        state.vanFlarePopped = true;
        const ch = Math.cos(cvan.heading);
        const sh = Math.sin(cvan.heading);
        const rx = cvan.x - 1.38 * ch;
        const ry = cvan.y - 1.38 * sh;
        for (let k = 0; k < 12; k++) {
          state.particles.push(E.createParticle(
            rx + (Math.random() - 0.5) * 0.4,
            ry + (Math.random() - 0.5) * 0.4,
            0.25,
            -ch * (0.8 + Math.random() * 1.6) + (Math.random() - 0.5) * 1.2,
            -sh * (0.8 + Math.random() * 1.6) + (Math.random() - 0.5) * 1.2,
            0.8 + Math.random() * 0.8,
            4.8 + Math.random() * 3.0,
            k % 3 === 0 ? 'rgba(239, 68, 68, 0.52)' : 'rgba(203, 213, 225, 0.42)',
            0.85
          ));
        }
      }
    }
    // Acte 4 (0.80 -> 1.00) : Saut coordonné & déploiement en formation de l'équipage
    else {
      cvan.x = cvan.parkX;
      cvan.y = cvan.parkY;
      cvan.heading = cvan.parkHeading;
      cvan.steerAngle = 0;
      cvan.pitch = 0;
      cvan.roll = 0;
      cvan.moving = false;
      cvan.braking = false;
      cvan.drifting = false;
      cvan.solid = true;
      cvan.hazardsOn = true;
      cvan.doorsOpen = true;
      cvan.doorAngle = 1;
      cvan.interiorLight = 1;
      telemetryText = 'DÉPLOIEMENT TACTIQUE';
    }

    // Rotation réaliste des roues basée sur le déplacement réel
    const frameDist = Math.hypot(cvan.x - prevX, cvan.y - prevY);
    cvan.wheelSpin += frameDist / 0.27;
    state.vanPrevX = cvan.x;
    state.vanPrevY = cvan.y;

    // Son de moteur continu réaliste (volume fort pour Criminel, atténué à distance pour Survivants)
    const engLoad = isCrimPlayer ? 0.92 : 0.28;
    if (t < 0.72) {
      if (!state.vanEngineStarted) {
        state.vanEngineStarted = true;
        A.startVehicleEngine('CRIMINAL');
      }
      let rpm = 1.15;
      if (t < 0.48) rpm = 1.12 + (t / 0.48) * 0.22;
      else rpm = 1.42 - ((t - 0.48) / 0.24) * 0.70;
      A.updateVehicleEngine(rpm, t < 0.48 ? engLoad * 0.92 : engLoad * (t < 0.62 ? 1.0 : 0.55));
    } else if (state.vanEngineStarted) {
      state.vanEngineStarted = false;
      A.stopVehicleEngine(isCrimPlayer);
    }

    // Échappement diesel pendant les actes 1-2
    if (cvan.moving) {
      const ch = Math.cos(cvan.heading);
      const sh = Math.sin(cvan.heading);
      state.vanExhaustTimer -= dt;
      if (state.vanExhaustTimer <= 0) {
        state.vanExhaustTimer = 0.065;
        const ex = cvan.x + (-1.28) * ch - (-0.34) * sh;
        const ey = cvan.y + (-1.28) * sh + (-0.34) * ch;
        state.particles.push(E.createParticle(
          ex, ey, 0.22,
          -ch * 0.9 + (Math.random() - 0.5) * 0.5,
          -sh * 0.9 + (Math.random() - 0.5) * 0.5,
          0.55,
          4.0,
          'rgba(148,163,184,0.42)',
          0.52
        ));
      }
    }

    // Positionnement des Criminels embarqués puis saut chorégraphié hors des portes arrière
    const ch = Math.cos(cvan.heading);
    const sh = Math.sin(cvan.heading);
    const rearX = cvan.x - 1.38 * ch;
    const rearY = cvan.y - 1.38 * sh;

    for (let i = 0; i < state.agents.length; i++) {
      const a = state.agents[i];
      if (a.faction !== 'CRIMINAL') continue;
      const ord = a.deployOrder || 0;
      const tLaunch = 0.80 + ord * 0.036;

      if (a.inVan && t >= tLaunch) {
        const rawTgt = stageTargets[ord % stageTargets.length];
        const safeTgt = state.gameMap.findSafeSpawn(rawTgt.x, rawTgt.y, a.radius);
        a.inVan = false;
        a.deploying = true;
        a.deployTimer = 0;
        a.deployDuration = 0.72;
        a.deployLanded = false;
        a.deployStartX = rearX;
        a.deployStartY = rearY;
        a.deployTargetX = safeTgt.x;
        a.deployTargetY = safeTgt.y;
        a.x = rearX;
        a.y = rearY;
        a.jumpZ = 14;
        a.aimAngle = Math.atan2(safeTgt.y - rearY, safeTgt.x - rearX);
      }

      if (a.inVan) {
        a.x = cvan.x;
        a.y = cvan.y;
      } else if (a.deploying) {
        a.deployTimer += dt;
        const p = Math.min(1, a.deployTimer / a.deployDuration);
        if (p < 0.38) {
          const k = p / 0.38;
          a.jumpZ = 14 * (1 - k) + Math.sin(k * Math.PI) * 11;
          a.x = a.deployStartX + (a.deployTargetX - a.deployStartX) * (k * 0.42);
          a.y = a.deployStartY + (a.deployTargetY - a.deployStartY) * (k * 0.42);
          a.crouching = false;
        } else {
          if (!a.deployLanded) {
            a.deployLanded = true;
            a.jumpZ = 0;
            if (isCrimPlayer) {
              A.playFootstep(true, 0.9);
              A.playWeaponCock();
            }
            for (let d = 0; d < 5; d++) {
              state.particles.push(E.createParticle(
                a.x, a.y, 0.08,
                (Math.random() - 0.5) * 1.8, (Math.random() - 0.5) * 1.8, 0.5 + Math.random() * 0.4,
                2.8, 'rgba(203, 213, 225, 0.45)', 0.38
              ));
            }
            E.say(a, VAN_CREW_LINES[ord % VAN_CREW_LINES.length], 2.0);
          }
          if (p < 1) {
            const k = (p - 0.38) / 0.62;
            const e = 1 - Math.pow(1 - k, 2);
            const lx = a.deployStartX + (a.deployTargetX - a.deployStartX) * 0.42;
            const ly = a.deployStartY + (a.deployTargetY - a.deployStartY) * 0.42;
            a.x = lx + (a.deployTargetX - lx) * e;
            a.y = ly + (a.deployTargetY - ly) * e;
            a.vx = (a.deployTargetX - lx) * 0.5;
            a.vy = (a.deployTargetY - ly) * 0.5;
            a.walkCycle += dt * 11;
            a.crouching = false;
          } else {
            a.x = a.deployTargetX;
            a.y = a.deployTargetY;
            a.vx = 0;
            a.vy = 0;
            a.crouching = true;
            a.aimAngle = Math.PI * 0.68 + Math.sin(state.time * 2.2 + ord * 1.4) * 0.35;
          }
        }
      }
    }

    if (isCrimPlayer) {
      cinemaTop.classList.remove('hidden');
      cinemaBottom.classList.remove('hidden');
      vanIntroHud.className = 'van-intro-hud';
      if (vanBadge) IC.setIconText(vanBadge, 'truck', 'APPROCHE — FOURGON CRIMINEL', 14);
      if (vanSkipHint) vanSkipHint.classList.add('hidden');
      const rem = Math.max(0, Math.ceil(state.pacing.hideEnd - state.matchTime));
      vanCountdown.textContent = t >= 0.80 ? 'ASSAUT IMMINENT !' : ('PORTES : ' + (rem < 10 ? '0' : '') + rem + 's');
      if (vanTelemetry) {
        vanTelemetry.textContent = telemetryText;
        vanTelemetry.classList.toggle('drift', isDriftHud);
      }
      vanProgressFill.style.width = Math.round(t * 100) + '%';
      if (t < 0.48) {
        vanDialogue.textContent = vc.dialogues[0];
      } else if (t < 0.72) {
        vanDialogue.textContent = vc.dialogues[1];
      } else if (t < 0.80) {
        vanDialogue.textContent = vc.dialogues[2];
      } else {
        vanDialogue.textContent = vc.dialogues[3];
      }
    } else {
      hideVanIntroUI();
    }
  }

  function releaseCriminalsFromVan() {
    const cvan = state.gameMap.criminalVan;
    if (cvan) {
      cvan.x = cvan.parkX;
      cvan.y = cvan.parkY;
      cvan.heading = cvan.parkHeading;
      cvan.steerAngle = 0;
      cvan.pitch = 0;
      cvan.roll = 0;
      cvan.doorAngle = 1;
      cvan.moving = false;
      cvan.braking = false;
      cvan.drifting = false;
      cvan.doorsOpen = true;
      cvan.hazardsOn = true;
      cvan.interiorLight = 1;
      cvan.solid = true;
    }
    const vc = (state.gameMap.cinematics && state.gameMap.cinematics.criminalVan) || null;
    const stageTargets = (vc && vc.stageTargets) || VAN_STAGE_TARGETS;
    let idx = 0;
    for (let i = 0; i < state.agents.length; i++) {
      const a = state.agents[i];
      if (a.faction !== 'CRIMINAL') continue;
      const wasInside = a.inVan;
      a.inVan = false;
      a.deploying = false;
      a.jumpZ = 0;
      a.crouching = false;
      if (wasInside || !state.gameMap.isWalkable(a.x, a.y, a.radius)) {
        const tgt = stageTargets[idx % stageTargets.length];
        const sp = state.gameMap.findSafeSpawn(tgt.x, tgt.y, a.radius);
        a.x = sp.x;
        a.y = sp.y;
        a.aimAngle = Math.PI * 0.72;
      }
      idx++;
    }
    hideVanIntroUI();
  }

  function updateSimulation(dt) {
    if (state.mp && state.mp.mode === 'CLIENT') {
      updateClientSimulation(dt);
      return;
    }
    if (state.heliCut) {
      updateSiegeHeliCut(dt);
      const maxP = S_SET ? (S_SET.getQualitySpec().maxParticles || 220) : 220;
      if (state.particles.length > maxP) state.particles.splice(0, state.particles.length - maxP);
      for (let i = state.particles.length - 1; i >= 0; i--) {
        const pt = state.particles[i];
        pt.x += pt.vx * dt; pt.y += pt.vy * dt;
        pt.z = Math.max(0, pt.z + pt.vz * dt); pt.vz -= 6 * dt;
        pt.life -= dt;
        if (pt.life <= 0) state.particles.splice(i, 1);
      }
      if (state.screenShake > 0) state.screenShake = Math.max(0, state.screenShake - dt * 1.45);
      if (state.mp && state.mp.mode === 'HOST') MP.syncHost(buildHostSnapshot(), onHostReceivedInputs, false);
      return;
    }
    if (state.arrivalCut) {
      updateArrivalCut(dt);
      // Continuer d'animer les particules & fumées pendant la cinématique d'arrivée
      // Plafond strict de particules selon la qualité graphique (évite tout pic GC/GPU)
    const maxP = S_SET ? (S_SET.getQualitySpec().maxParticles || 220) : 220;
    if (state.particles.length > maxP) {
      state.particles.splice(0, state.particles.length - maxP);
    }
    for (let i = state.particles.length - 1; i >= 0; i--) {
        const pt = state.particles[i];
        pt.x += pt.vx * dt; pt.y += pt.vy * dt;
        pt.z = Math.max(0, pt.z + pt.vz * dt); pt.vz -= 6 * dt;
        pt.life -= dt;
        if (pt.life <= 0) state.particles.splice(i, 1);
      }
      for (let i = state.smokes.length - 1; i >= 0; i--) {
        const sm = state.smokes[i];
        sm.life -= dt; sm.radius = Math.min(sm.maxRadius, sm.radius + dt * 2.1);
        if (sm.life <= 0) state.smokes.splice(i, 1);
      }
      if (state.screenShake > 0) state.screenShake = Math.max(0, state.screenShake - dt * 1.45);
      return;
    }
    state.matchTime += dt;
    if (state.dryFireCooldown > 0) state.dryFireCooldown -= dt;
    const pacing = state.pacing;

    // Phase PRÉPARATION du mode SIÈGE OTAGES (12s avant l'arrivée de l'hélicoptère du RAID)
    if (state.gameVariant === 'SIEGE' && state.phase === 'PREP') {
      const rem = Math.ceil((state.siegePrepEnd || 12) - state.matchTime);
      if (rem >= 1 && rem <= 3 && rem !== state.lastHideTick) {
        state.lastHideTick = rem;
        A.playCountdownTick(rem === 1);
      }
      if (state.matchTime >= (state.siegePrepEnd || 12)) {
        startSiegeHeliCut(state.siegeRaidAgents || []);
        return;
      }
    }

    // Cinématique d'arrivée du fourgon Criminels pendant CACHE-CACHE
    if (state.phase === 'HIDE') {
      updateVanCinematic(dt);
    }

    // Compte à rebours sonore sur les 3 dernières secondes de CACHE-CACHE
    if (state.phase === 'HIDE') {
      const rem = Math.ceil(pacing.hideEnd - state.matchTime);
      if (rem >= 1 && rem <= 3 && rem !== state.lastHideTick) {
        state.lastHideTick = rem;
        A.playCountdownTick(rem === 1);
      }
    }

    // Transitions de phases d'escalade (désactivées en mode SIÈGE OTAGES)
    if (state.gameVariant !== 'SIEGE') {
    if (state.phase === 'HIDE' && state.matchTime >= pacing.hideEnd) {
      state.phase = 'HUNT';
      state.phaseIndex = 1;
      releaseCriminalsFromVan();
      M.setPhase('HUNT');
      A.playHuntStart();
      if (state.mp && state.mp.mode === 'HOST') pushMpEvent({ t: 'SFX', s: 'HUNT' });
      markerHunt.classList.add('reached');
      showBanner('LA TRAQUE COMMENCE', 'Les Criminels sortent de leur planque. Restez silencieux !', 'hunt', 4.0);
      pushFeed('Les Criminels entrent en action !', 'CRIMINAL');
    } else if (!state.policeDeployed && state.matchTime >= pacing.policeTime) {
      deployPoliceWave();
    } else if (!state.insurgentsDeployed && state.matchTime >= pacing.insurgentTime) {
      deployInsurgentsWave();
    } else if (!state.raidDeployed && state.matchTime >= pacing.raidTime) {
      // Déploie le RAID si des ennemis sont toujours debout
      const badAlive = state.agents.some(function (a) { return a.alive && a.team === 'BAD'; });
      if (badAlive) deployRaidWave();
    }
    }

    // Traitement de la file de réapparition après les vagues initiales
    if (state.policeDeployed) {
      for (let i = state.deadGoodQueue.length - 1; i >= 0; i--) {
        const entry = state.deadGoodQueue[i];
        entry.timer -= dt;
        if (entry.timer <= 0) {
          state.deadGoodQueue.splice(i, 1);
          const role = state.raidDeployed ? 'RAID' : 'POLICE';
          spawnReinforcement(role, entry.isPlayer ? P_CAT.getPseudo() : (entry.name || takeName(role)), entry.isPlayer, Math.floor(Math.random() * 6), entry);
          pushFeed(((entry.isPlayer ? P_CAT.getPseudo() : (entry.name || 'Renfort')) + ' revient') + ' en ' + C.FACTIONS[role].shortLabel + ' !', role);
        }
      }
    }
    if (state.insurgentsDeployed) {
      for (let i = state.deadBadQueue.length - 1; i >= 0; i--) {
        const entry = state.deadBadQueue[i];
        entry.timer -= dt;
        if (entry.timer <= 0) {
          state.deadBadQueue.splice(i, 1);
          spawnReinforcement('INSURGENT', entry.isPlayer ? P_CAT.getPseudo() : (entry.name || takeName('INSURGENT')), entry.isPlayer, Math.floor(Math.random() * 5), entry);
          pushFeed(((entry.isPlayer ? P_CAT.getPseudo() : (entry.name || 'Renfort')) + ' revient') + ' en Insurgé !', 'INSURGENT');
        }
      }
    }

    // Refroidissement des cachettes
    for (let i = 0; i < state.gameMap.hidingSpots.length; i++) {
      if (state.gameMap.hidingSpots[i].cooldown > 0) {
        state.gameMap.hidingSpots[i].cooldown -= dt;
      }
    }

    // Mise à jour otages (mode SIÈGE OTAGES)
    if (state.gameVariant === 'SIEGE') updateHostages(dt);
    // Décompte des charges de brèche posées sur les barricades
    if (state.barricades) {
      for (let i = 0; i < state.barricades.length; i++) {
        const bar = state.barricades[i];
        if (!bar.built || bar.breachTimer <= 0) continue;
        bar.breachTimer -= dt;
        if (bar.breachTimer <= 0) {
          let owner = null;
          for (let k = 0; k < state.agents.length; k++) {
            if (state.agents[k].id === bar.breachOwnerId) { owner = state.agents[k]; break; }
          }
          damageBarricade(bar, 999, owner, true);
          state.screenShake = Math.max(state.screenShake, 0.45);
          state.smokes.push(E.createSmokeCloud(bar.x, bar.y));
          for (let k = 0; k < state.agents.length; k++) {
            const ag = state.agents[k];
            if (!ag.alive || ag.faction !== 'CRIMINAL') continue;
            const d = Math.hypot(ag.x - bar.x, ag.y - bar.y);
            if (d < 3.5) {
              damageAgent(ag, 45, owner, Math.atan2(ag.y - bar.y, ag.x - bar.x));
              ag.flashTimer = Math.max(ag.flashTimer, 2.2);
              if (ag.isPlayer) state.flashAlpha = 0.72;
            }
          }
        }
      }
    }

    // Mise à jour agents
    const context = aiCtx();
    for (let i = 0; i < state.agents.length; i++) {
      const a = state.agents[i];
      if (!a.alive) continue;
      if (a.fireCooldown > 0) a.fireCooldown -= dt;
      if (a.abilityCooldown > 0) a.abilityCooldown -= dt;
      if (a.meleeCooldown > 0) a.meleeCooldown -= dt;
      if (a.muzzleFlashTimer > 0) a.muzzleFlashTimer -= dt;
      if (a.hurtFlashTimer > 0) a.hurtFlashTimer -= dt;
      if (a.flashTimer > 0) a.flashTimer -= dt;
      if (a.speechTimer > 0) {
        a.speechTimer -= dt;
        if (a.speechTimer <= 0) a.speechBubble = null;
      }
      if (a.reloading) {
        a.reloadTimer -= dt;
        if (a.reloadTimer <= 0) {
          a.reloading = false;
          a.ammo = a.magSize;
        }
      }
      if (a.sprinting) {
        a.stamina = Math.max(0, a.stamina - dt * 28);
      } else {
        a.stamina = Math.min(100, a.stamina + dt * 16);
      }
      if (a.isRemoteHuman) {
        applyRemoteInputToAgent(a, dt);
      } else if (!a.isPlayer) {
        AI.updateAgentAI(a, dt, context);
        // Bruits de pas spatialisés des autres agents proches (tension cache-cache !)
        if (!a.hiddenIn && !a.crouching && state.viewer && a.stepDistAccum > (a.sprinting ? 1.15 : 1.75)) {
          a.stepDistAccum = 0;
          const sd = Math.hypot(a.x - state.viewer.x, a.y - state.viewer.y);
          if (sd < 6.5) A.playFootstep(a.sprinting, (1 - sd / 6.5) * 0.85);
        }
      }

      // Traces de pas sanglantes lorsqu'un agent traverse une mare de sang (distance au carré)
      if (!a.hiddenIn) {
        const cList = state.gameMap.corpses;
        for (let ci = 0; ci < cList.length; ci++) {
          const co = cList[ci];
          const cdx = a.x - co.x;
          const cdy = a.y - co.y;
          const cr = co.poolRadius + 0.14;
          if (cdx * cdx + cdy * cdy < cr * cr) {
            a.bloodySteps = 10;
            break;
          }
        }
        const spdNow = Math.hypot(a.vx, a.vy);
        if (a.bloodySteps > 0 && spdNow > 0.3) {
          a.footprintAccum += spdNow * dt;
          if (a.footprintAccum > 0.52) {
            a.footprintAccum = 0;
            a.bloodySteps--;
            state.gameMap.addDecal('FOOTPRINT', a.x, a.y, Math.atan2(a.vy, a.vx), 0.78, 'rgba(118, 12, 12, 0.78)');
          }
        }
        // Saignement actif des blessés graves (< 55% PV)
        if ((!S_SET || S_SET.get().gore) && !a.inVan && a.hp < a.maxHp * 0.55) {
          a.bleedTimer = (a.bleedTimer || 0) - dt;
          if (a.bleedTimer <= 0) {
            a.bleedTimer = 0.32;
            state.gameMap.addDecal('BLOOD_DRIP', a.x + (Math.random() - 0.5) * 0.18, a.y + (Math.random() - 0.5) * 0.18, 0, 0.85 + Math.random() * 0.55, 'rgba(153, 20, 20, 0.88)');
            state.particles.push(E.createParticle(a.x, a.y, 0.35, (Math.random() - 0.5) * 0.4, (Math.random() - 0.5) * 0.4, -0.5, 2.2, '#b91c1c', 0.28));
          }
        }
      }
    }

    updatePlayerInput(dt);

    // Balles
    for (let i = state.bullets.length - 1; i >= 0; i--) {
      const b = state.bullets[i];
      b.prevX = b.x;
      b.prevY = b.y;
      const stepX = b.vx * dt;
      const stepY = b.vy * dt;
      b.x += stepX;
      b.y += stepY;
      b.dist += Math.hypot(stepX, stepY);

      const tx = Math.floor(b.x);
      const ty = Math.floor(b.y);
      const hitBar = state.gameMap.getBarricadeAtTile(tx, ty);
      if (hitBar && hitBar.built) {
        let shooter = null;
        for (let k = 0; k < state.agents.length; k++) {
          if (state.agents[k].id === b.ownerId) { shooter = state.agents[k]; break; }
        }
        damageBarricade(hitBar, b.damage, shooter, false);
        state.bullets.splice(i, 1);
        continue;
      }
      if (b.dist > b.maxDist || state.gameMap.blocksBullets(tx, ty, false)) {
        if (state.gameMap.blocksBullets(tx, ty, false) && state.viewer) {
          const iDist = Math.hypot(b.x - state.viewer.x, b.y - state.viewer.y);
          if (iDist < 12) A.playBulletImpact('WALL', 1 - iDist / 13);
        }
        state.particles.push(E.createParticle(b.x, b.y, 0.45, (Math.random() - 0.5) * 2, (Math.random() - 0.5) * 2, 1, 2, '#fde68a', 0.18));
        state.bullets.splice(i, 1);
        continue;
      }

      // Sifflement de balle qui frôle le joueur (distance au carré)
      if (!b.whizzed && state.player && state.player.alive && b.team !== state.player.team) {
        const wdx = state.player.x - b.x;
        const wdy = state.player.y - b.y;
        if (wdx * wdx + wdy * wdy < 1.5625) {
          b.whizzed = true;
          A.playBulletWhiz();
        }
      }

      // Collision agent (distance au carré + recherche attaquant sans closure)
      let hit = false;
      const ags = state.agents;
      for (let j = 0; j < ags.length; j++) {
        const a = ags[j];
        if (!a.alive || a.hiddenIn || a.id === b.ownerId || a.team === b.team) continue;
        const hdx = a.x - b.x;
        const hdy = a.y - b.y;
        const hr = a.radius + 0.14;
        if (hdx * hdx + hdy * hdy < hr * hr) {
          let attacker = null;
          for (let k = 0; k < ags.length; k++) {
            if (ags[k].id === b.ownerId) { attacker = ags[k]; break; }
          }
          damageAgent(a, b.damage, attacker, Math.atan2(b.vy, b.vx));
          hit = true;
          break;
        }
      }
      if (hit) state.bullets.splice(i, 1);
    }

    // Grenades & cailloux
    for (let i = state.throwables.length - 1; i >= 0; i--) {
      const th = state.throwables[i];
      const nx = th.x + th.vx * dt;
      const ny = th.y + th.vy * dt;
      if (state.gameMap.isWalkable(nx, ny, 0.12)) {
        th.x = nx;
        th.y = ny;
      } else {
        th.vx *= -0.4;
        th.vy *= -0.4;
      }
      th.z += th.vz * dt;
      th.vz -= 11.5 * dt;
      if (th.z <= 0) {
        th.z = 0;
        if (th.bounces === 0 && th.type === 'PEBBLE') {
          A.playPebble();
          addRipple(th.x, th.y, 10.5, '#fbbf24', 'BAD', 'PEBBLE');
          th.alive = false;
        }
        th.vz = -th.vz * 0.35;
        th.vx *= 0.45;
        th.vy *= 0.45;
        th.bounces++;
      }
      th.fuse -= dt;
      if (th.fuse <= 0 || !th.alive) {
        if (th.type === 'SMOKE') {
          A.playSmoke();
          state.smokes.push(E.createSmokeCloud(th.x, th.y));
        } else if (th.type === 'FLASHBANG') {
          A.playFlashbang();
          state.screenShake = Math.max(state.screenShake, 0.35);
          addRipple(th.x, th.y, 8.5, '#fef08a', th.team, 'FLASH');
          for (let j = 0; j < state.agents.length; j++) {
            const a = state.agents[j];
            if (!a.alive || a.team === th.team) continue;
            const d = Math.hypot(a.x - th.x, a.y - th.y);
            if (d < 4.9 && state.gameMap.hasLineOfSight(th.x, th.y, a.x, a.y, [])) {
              a.flashTimer = Math.max(a.flashTimer, 3.2 * (1 - d / 6.0));
              if (a.isPlayer) state.flashAlpha = 0.92;
            }
          }
          for (let k = 0; k < 10; k++) {
            state.particles.push(E.createParticle(th.x, th.y, 0.3, (Math.random() - 0.5) * 6, (Math.random() - 0.5) * 6, 2.2, 4, '#fef08a', 0.32));
          }
        }
        state.throwables.splice(i, 1);
      }
    }

    // Fumigènes
    for (let i = state.smokes.length - 1; i >= 0; i--) {
      const sm = state.smokes[i];
      sm.life -= dt;
      sm.radius = Math.min(sm.maxRadius, sm.radius + dt * 2.1);
      if (sm.life <= 0) state.smokes.splice(i, 1);
    }

    // Ondes sonores, particules, pings
    for (let i = state.ripples.length - 1; i >= 0; i--) {
      state.ripples[i].life -= dt;
      if (state.ripples[i].life <= 0) state.ripples.splice(i, 1);
    }
    // Plafond strict de particules selon la qualité graphique (évite tout pic GC/GPU)
    const maxP = S_SET ? (S_SET.getQualitySpec().maxParticles || 220) : 220;
    if (state.particles.length > maxP) {
      state.particles.splice(0, state.particles.length - maxP);
    }
    for (let i = state.particles.length - 1; i >= 0; i--) {
      const pt = state.particles[i];
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.z += pt.vz * dt;
      pt.vz -= 7.5 * dt;
      if (pt.z <= 0) {
        pt.z = 0;
        if (pt.leaveDecal) {
          if (!pt.bounced) {
            pt.bounced = true;
            pt.vz = Math.abs(pt.vz) * 0.34;
            pt.vx *= 0.46;
            pt.vy *= 0.46;
            state.gameMap.addDecal('BLOOD_SPLAT', pt.x, pt.y, Math.atan2(pt.vy, pt.vx), 0.72, '#610909');
          } else {
            state.gameMap.addDecal(pt.decalType || 'GORE_CHUNK', pt.x, pt.y, Math.random() * Math.PI, pt.decalScale || 0.9, pt.color);
            state.particles.splice(i, 1);
            continue;
          }
        } else {
          pt.vz = 0;
        }
      }
      pt.life -= dt;
      if (pt.life <= 0) {
        if (pt.leaveDecal) {
          state.gameMap.addDecal(pt.decalType || 'GORE_CHUNK', pt.x, pt.y, Math.random() * Math.PI, pt.decalScale || 0.9, pt.color);
        }
        state.particles.splice(i, 1);
      }
    }
    for (let i = state.pings.length - 1; i >= 0; i--) {
      state.pings[i].life -= dt;
      if (state.pings[i].life <= 0) state.pings.splice(i, 1);
    }

    // Expansion des mares de sang & jets artériels des cadavres
    for (let i = 0; i < state.gameMap.corpses.length; i++) {
      const co = state.gameMap.corpses[i];
      co.age += dt;
      if (co.poolRadius < co.maxPoolRadius) {
        co.poolRadius = Math.min(co.maxPoolRadius, co.poolRadius + dt * 0.32);
      }
      if (co.spurtTimer > 0) {
        co.spurtTimer -= dt;
        co.spurtAccum += dt;
        if (co.spurtAccum > 0.12) {
          co.spurtAccum = 0;
          const sa = co.hitAngle + (Math.random() - 0.5) * 0.9;
          const spd = 1.2 + Math.random() * 2.4;
          state.particles.push(E.createParticle(
            co.x, co.y, 0.18,
            Math.cos(sa) * spd, Math.sin(sa) * spd, 0.9 + Math.random() * 1.4,
            2.1 + Math.random() * 1.9, Math.random() < 0.4 ? '#5c0808' : '#b91c1c', 0.38
          ));
        }
      }
    }

    // Secousse caméra & flashbang
    if (state.screenShake > 0) {
      state.screenShake = Math.max(0, state.screenShake - dt * 1.45);
    }
    if (S_SET && !S_SET.get().screenShake) {
      state.screenShake = 0;
    }

    // Caméra & spectateur (avec death-cam dramatique + recadrage strict sur la map)
    if (state.player && state.player.alive) {
      state.viewer = state.player;
      let targetX, targetY;
      if (state.player.faction === 'CRIMINAL' && state.phase === 'HIDE' && state.gameMap.criminalVan) {
        const cv = state.gameMap.criminalVan;
        if (state.player.inVan) {
          targetX = cv.x + Math.cos(cv.heading) * 1.1;
          targetY = cv.y + Math.sin(cv.heading) * 1.1;
        } else {
          targetX = state.player.x;
          targetY = state.player.y;
        }
      } else {
        const mw = getMouseWorld();
        targetX = state.player.x + Math.max(-1.6, Math.min(1.6, (mw.x - state.player.x) * 0.18));
        targetY = state.player.y + Math.max(-1.6, Math.min(1.6, (mw.y - state.player.y) * 0.18));
      }
      const clamped = clampCamera(targetX, targetY);
      state.camera.x += (clamped.x - state.camera.x) * Math.min(1, dt * 6);
      state.camera.y += (clamped.y - state.camera.y) * Math.min(1, dt * 6);
      state.goreAlpha = Math.max(0, state.goreAlpha - dt * 0.55);
    } else if (state.deathCamTimer > 0 && state.deathPos) {
      state.deathCamTimer -= dt;
      const clamped = clampCamera(state.deathPos.x, state.deathPos.y);
      state.camera.x += (clamped.x - state.camera.x) * Math.min(1, dt * 5);
      state.camera.y += (clamped.y - state.camera.y) * Math.min(1, dt * 5);
      state.goreAlpha = Math.max(0.62, state.goreAlpha - dt * 0.18);
    } else {
      state.goreAlpha = Math.max(0.28, state.goreAlpha - dt * 0.25);
      const aliveList = state.agents.filter(function (a) { return a.alive; });
      if (aliveList.length > 0) {
        let tgt = aliveList.find(function (a) { return a.id === state.spectateId; });
        if (!tgt) {
          tgt = aliveList[0];
          state.spectateId = tgt.id;
        }
        state.viewer = tgt;
        const clamped = clampCamera(tgt.x, tgt.y);
        state.camera.x += (clamped.x - state.camera.x) * Math.min(1, dt * 4.5);
        state.camera.y += (clamped.y - state.camera.y) * Math.min(1, dt * 4.5);
      }
    }

    if (goreOverlay) {
      goreOverlay.style.opacity = state.goreAlpha.toFixed(2);
    }

    // Tension cardiaque quand le joueur est Survivant proche d'un ennemi (distances au carré)
    let danger = 0;
    if (state.player && state.player.alive && state.player.faction === 'SURVIVOR') {
      let minDSq = 42.25; // 6.5^2
      const px = state.player.x;
      const py = state.player.y;
      for (let i = 0; i < state.agents.length; i++) {
        const a = state.agents[i];
        if (a.alive && a.team === 'BAD') {
          const ddx = a.x - px;
          const ddy = a.y - py;
          const dSq = ddx * ddx + ddy * ddy;
          if (dSq < minDSq) minDSq = dSq;
        }
      }
      if (minDSq < 42.25) {
        danger = 1 - Math.sqrt(minDSq) / 6.5;
        state.heartbeatTimer -= dt;
        if (state.heartbeatTimer <= 0) {
          A.playHeartbeat(danger);
          state.heartbeatTimer = Math.max(0.48, 1.15 - danger * 0.6);
        }
      }
    }
    if (danger > 0.15 || (state.player && state.player.alive && state.player.hp < state.player.maxHp * 0.35)) {
      vignetteOverlay.classList.add('danger');
    } else {
      vignetteOverlay.classList.remove('danger');
    }

    // Fade flashbang
    if (state.flashAlpha > 0) {
      state.flashAlpha = Math.max(0, state.flashAlpha - dt * 0.9);
      flashOverlay.style.opacity = state.flashAlpha.toFixed(2);
    }

    // Conditions de victoire / défaite
    checkEndCondition();
    if (state.mp && state.mp.mode === 'HOST') {
      MP.syncHost(buildHostSnapshot(), onHostReceivedInputs, state.mode === 'ENDED');
    }
  }

  function checkEndCondition() {
    if (state.gameVariant === 'SIEGE') {
      let raidAlive = 0, badAlive = 0;
      const ags = state.agents;
      for (let i = 0; i < ags.length; i++) {
        const a = ags[i];
        if (!a.alive) continue;
        if (a.faction === 'RAID') raidAlive++;
        else if (a.team === 'BAD') badAlive++;
      }
      if (state.hostages && state.hostagesExtracted >= state.hostages.length) {
        endMatch(true, 'VICTOIRE DU RAID — OTAGES SAUVÉS', 'Les ' + state.hostages.length + ' otages ont été extraits !');
        return;
      }
      if (badAlive === 0 && state.matchTime > 1.5) {
        endMatch(true, 'VICTOIRE DU RAID', 'Tous les Criminels ont été neutralisés !');
        return;
      }
      if (raidAlive === 0 && state.matchTime > 1.5) {
        endMatch(false, 'VICTOIRE DES CRIMINELS', 'L\'équipe d\'assaut du RAID a été éliminée.');
        return;
      }
      if (state.matchTime >= state.pacing.matchDuration) {
        endMatch(false, 'TEMPS ÉCOULÉ — CRIMINELS VAINQUEURS', 'Les Criminels ont gardé les otages jusqu\'à la fin du chrono.');
      }
      return;
    }

    let survivorsAlive = 0, orderAlive = 0, badAlive = 0;
    const ags = state.agents;
    for (let i = 0; i < ags.length; i++) {
      const a = ags[i];
      if (!a.alive) continue;
      if (a.faction === 'SURVIVOR') survivorsAlive++;
      else if (a.faction === 'POLICE' || a.faction === 'RAID') orderAlive++;
      else if (a.team === 'BAD') badAlive++;
    }
    const goodPending = state.deadGoodQueue.length > 0 && state.phaseIndex >= 2;

    if (badAlive === 0 && state.matchTime > 2) {
      endMatch(true, 'VICTOIRE DES FORCES DE L\'ORDRE', 'Tous les Criminels et Insurgés ont été neutralisés.');
      return;
    }
    if (survivorsAlive === 0 && orderAlive === 0 && !goodPending && state.policeDeployed && state.raidDeployed) {
      endMatch(false, 'VICTOIRE DES CRIMINELS & INSURGÉS', 'Aucune unité alliée n\'a survécu à l\'assaut.');
      return;
    }
    if (state.matchTime >= state.pacing.matchDuration) {
      if (survivorsAlive > 0 || orderAlive > badAlive) {
        endMatch(true, 'TEMPS ÉCOULÉ — ZONE SÉCURISÉE', survivorsAlive + ' survivant(s) ont tenu jusqu\'à la fin.');
      } else {
        endMatch(false, 'TEMPS ÉCOULÉ — ZONE PERDUE', 'Les Criminels et Insurgés contrôlent encore le quartier.');
      }
    }
  }

  function updateProfileUI() {
    const prof = P_CAT.getProfile();
    const need = P_CAT.xpForNextLevel(prof.level);
    const logged = ACC.isLoggedIn() ? ACC.getCurrentUser() : null;
    if (logged) {
      IC.setIconText(openAccountBtn, 'user', logged, 14);
      openAccountBtn.classList.add('logged-in');
    } else {
      IC.setIconText(openAccountBtn, 'user', 'Invité', 14);
      openAccountBtn.classList.remove('logged-in');
    }
    menuRank.textContent = P_CAT.getRank(prof.level) + ' · Niv. ' + prof.level;
    const crimCh = P_CAT.getCriminalChance();
    chanceCriminalVal.textContent = crimCh + '%';
    chanceSurvivorVal.textContent = (100 - crimCh) + '%';
    chanceBarCriminal.style.width = crimCh + '%';
    menuXpText.textContent = prof.xp + ' / ' + need + ' XP';
    menuXpFill.style.width = Math.min(100, (prof.xp / need) * 100).toFixed(0) + '%';
    menuCredits.textContent = prof.credits;
    shopCredits.textContent = prof.credits;
    randomEachMatchToggle.checked = P_CAT.isRandomEachMatch();
    openCrateStdBtn.disabled = prof.credits < 150;
    openCrateSpecBtn.disabled = prof.credits < 300;
    openCrateEliteBtn.disabled = prof.credits < 480;
    openCrateMythicBtn.disabled = prof.credits < 850;
  }

  function setShopView(view) {
    const isCrates = view === 'crates';
    tabViewCrates.classList.toggle('active', isCrates);
    tabViewLocker.classList.toggle('active', !isCrates);
    cratesView.classList.toggle('hidden', !isCrates);
    lockerView.classList.toggle('hidden', isCrates);
    shopTitle.textContent = isCrates ? 'CAISSES TACTIQUES' : 'MON CASIER';
    if (!isCrates) renderShopGrid();
    updateProfileUI();
  }

  function renderShopGrid() {
    updateProfileUI();
    const skins = P_CAT.getSkinsByFaction(activeShopFaction);
    const equippedId = P_CAT.getStaticEquippedSkinId(activeShopFaction);
    shopGrid.innerHTML = '';

    for (let i = 0; i < skins.length; i++) {
      const s = skins[i];
      const rar = P_CAT.RARITY_INFO[s.rarity];
      const owned = P_CAT.isOwned(s.id);
      const equipped = equippedId === s.id;

      const card = document.createElement('div');
      card.className = 'skin-card ' + s.rarity.toLowerCase() + (owned ? '' : ' locked');

      const cv = document.createElement('canvas');
      cv.width = 116;
      cv.height = 116;
      if (s.mythicFx || s.secretFx) {
        cv.setAttribute('data-anim-skin', s.id);
        cv.setAttribute('data-faction', s.faction);
      }
      R.renderAgentPreview(cv, s.faction, s.id, performance.now() * 0.001);

      const tag = document.createElement('div');
      tag.className = 'rarity-tag';
      tag.style.color = rar.color;
      tag.textContent = rar.label;

      const title = document.createElement('div');
      title.className = 'skin-name';
      title.textContent = s.name;

      const btn = document.createElement('button');
      btn.type = 'button';
      if (equipped) {
        btn.className = 'skin-btn equipped';
        IC.setIconText(btn, 'check', 'ÉQUIPÉ', 13);
      } else if (owned) {
        btn.className = 'skin-btn equip';
        btn.textContent = 'ÉQUIPER';
        btn.addEventListener('click', function () {
          A.playUiClick();
          P_CAT.equipSkin(s.id);
          renderShopGrid();
        });
      } else {
        btn.className = 'skin-btn locked';
        IC.setIconText(btn, 'lock', 'Dans les caisses', 13);
        btn.disabled = true;
      }

      card.appendChild(cv);
      card.appendChild(tag);
      card.appendChild(title);
      card.appendChild(btn);
      shopGrid.appendChild(card);
    }
    cachedAnimCanvases = Array.prototype.slice.call(shopGrid.querySelectorAll('canvas[data-anim-skin]'));
  }

  function openShop(view) {
    A.unlock();
    A.playUiClick();
    crateReveal.classList.add('hidden');
    rouletteWrap.classList.add('hidden');
    shopOverlay.classList.remove('hidden');
    setShopView(view || 'crates');
  }

  function endMatch(goodWon, title, subtitle) {
    state.mode = 'ENDED';
    state.arrivalCut = null;
    state.heliCut = null;
    if (siegeObjBadge) siegeObjBadge.classList.add('hidden');
    markerHunt.classList.remove('hidden'); markerPolice.classList.remove('hidden');
    markerInsurgent.classList.remove('hidden'); markerRaid.classList.remove('hidden');
    A.stopVehicleEngine(false);
    hideVanIntroUI();
    const playerWon = (selectedRole === 'SURVIVOR' || selectedRole === 'RAID') ? goodWon : !goodWon;
    const rew = P_CAT.grantMatchRewards({
      playerWon: playerWon,
      kills: state.stats.playerKills,
      phaseIndex: state.phaseIndex
    });
    if (rew.levelsGained > 0) A.playLevelUp();
    else A.playMatchEnd(playerWon);

    endBadge.textContent = playerWon ? 'MISSION RÉUSSIE' : 'MISSION ÉCHOUÉE';
    endTitle.textContent = title;
    endSubtitle.textContent = subtitle;
    endStats.innerHTML =
      '<div class="stat-card"><div class="val">' + formatTime(state.matchTime) + '</div><div class="lbl">Durée de l\'opération</div></div>' +
      '<div class="stat-card"><div class="val">' + C.FACTIONS[state.stats.highestRole].shortLabel + '</div><div class="lbl">Rôle final atteint</div></div>' +
      '<div class="stat-card"><div class="val">' + state.stats.playerKills + '</div><div class="lbl">Vos éliminations</div></div>' +
      '<div class="stat-card"><div class="val">' + state.stats.totalKillsGood + ' / ' + state.stats.totalKillsBad + '</div><div class="lbl">Ordre vs Criminels</div></div>';

    endRewards.innerHTML =
      '<div class="rewards-head"><span>RÉCOMPENSES D\'OPÉRATION</span><span>+' + rew.totalCredits + ' CR · +' + rew.totalXp + ' XP</span></div>' +
      '<div class="rewards-line"><span>' + (rew.won ? 'Prime de victoire' : 'Prime de participation') + '</span><span>+' + rew.baseCredits + ' CR</span></div>' +
      '<div class="rewards-line"><span>Éliminations (' + state.stats.playerKills + ')</span><span>+' + rew.killCredits + ' CR</span></div>' +
      '<div class="rewards-line"><span>Progression d\'escalade</span><span>+' + rew.waveCredits + ' CR</span></div>' +
      '<div class="rewards-line"><span>Prochaine chance d\'être Criminel</span><span style="color:#fca5a5;font-weight:700">' + P_CAT.getCriminalChance() + '%</span></div>' +
      (rew.levelBonus > 0 ? '<div class="levelup-badge">' + IC.svg('arrow-up', 13) + ' NIVEAU ' + rew.newLevel + ' (' + rew.newRank + ') · +' + rew.levelBonus + ' CR</div>' : '');

    if (state.mp && state.mp.mode === 'HOST') {
      pushMpEvent({ t: 'END', won: !!goodWon, title: title, sub: subtitle });
      MP.syncHost(buildHostSnapshot(), null, true);
      MP.endMatchSync();
    }
    updateProfileUI();
    endOverlay.classList.remove('hidden');
  }

  let hudAccum = 0;
  let lastVoiceHtml = '';
  let lastPhaseKey = '';
  let lastMatchTimerTxt = '';
  let lastSurv = -1, lastOrd = -1, lastBad = -1;
  let lastAmmoTxt = '', lastStealthTxt = '', lastHpTxt = '', lastArmTxt = '';
  let lastHostageTxt = '';

  function updateHUD(rawDt) {
    if (!state || state.mode === 'MENU') return;

    if (state.bannerTimer > 0) {
      state.bannerTimer -= rawDt;
      if (state.bannerTimer <= 0) eventBanner.classList.add('hidden');
    }

    // Throttling HUD à ~15 Hz (supprime le layout thrashing DOM à 60 FPS)
    hudAccum += rawDt;
    if (hudAccum < 0.065) return;
    hudAccum = 0;

    if (state.phase !== lastPhaseKey) {
      lastPhaseKey = state.phase;
      const pLabels = {
        HIDE: ['CACHE-CACHE', 'phase-hide'],
        HUNT: ['LA TRAQUE', 'phase-hunt'],
        POLICE: ['POLICE', 'phase-police'],
        INSURGENTS: ['INSURGÉS', 'phase-insurgents'],
        RAID: ['ASSAUT RAID', 'phase-raid'],
        HELI: ['APPROCHE HÉLICO', 'phase-heli'],
        SIEGE: ['SIÈGE OTAGES', 'phase-siege'],
        PREP: ['PRÉPARATION', 'phase-prep']
      };
      const pl = pLabels[state.phase] || ['OPÉRATION', 'phase-hide'];
      phaseBadge.textContent = pl[0];
      phaseBadge.className = 'phase-badge ' + pl[1];
    }
    if (state.gameVariant === 'SIEGE' && state.phase === 'PREP') {
      const remP = Math.max(0, Math.ceil((state.siegePrepEnd || 12) - state.matchTime));
      phaseBadge.textContent = 'PRÉPARATION · ' + remP + 's';
    }
    if (siegeObjBadge) {
      if (state.gameVariant === 'SIEGE' && state.hostages) {
        siegeObjBadge.classList.remove('hidden');
        const hKey = (state.hostagesExtracted || 0) + '/' + state.hostages.length;
        if (hKey !== lastHostageTxt) {
          lastHostageTxt = hKey;
          IC.setIconText(siegeObjBadge, 'target', 'OTAGES : ' + (state.hostagesExtracted || 0) + ' / ' + state.hostages.length, 13);
        }
      } else {
        siegeObjBadge.classList.add('hidden');
      }
    }
    const mtTxt = formatTime(state.pacing.matchDuration - state.matchTime);
    if (mtTxt !== lastMatchTimerTxt) {
      lastMatchTimerTxt = mtTxt;
      matchTimer.textContent = mtTxt;
    }
    timelineFill.style.width = Math.min(100, (state.matchTime / state.pacing.matchDuration) * 100).toFixed(1) + '%';

    // Comptage zéro-allocation en 1 seule boucle
    let surv = 0, ord = 0, bad = 0;
    const ags = state.agents;
    for (let i = 0; i < ags.length; i++) {
      const a = ags[i];
      if (!a.alive) continue;
      if (a.faction === 'SURVIVOR') surv++;
      else if (a.faction === 'POLICE' || a.faction === 'RAID') ord++;
      else if (a.team === 'BAD') bad++;
    }
    if (surv !== lastSurv) { lastSurv = surv; countSurvivors.textContent = surv; }
    if (ord !== lastOrd) { lastOrd = ord; countOrder.textContent = ord; }
    if (bad !== lastBad) { lastBad = bad; countCriminals.textContent = bad; }

    const p = state.player;
    if (p) {
      const f = C.FACTIONS[p.faction];
      if (roleBadge.textContent !== f.label) {
        roleBadge.textContent = f.label;
        roleBadge.style.color = f.color;
        roleBadge.style.background = f.badgeBg;
        roleBadge.style.borderColor = f.badgeBorder;
      }

      hpBar.style.width = Math.max(0, (p.hp / p.maxHp) * 100).toFixed(0) + '%';
      hpBar.classList.toggle('low', p.hp < p.maxHp * 0.35);
      const hpStr = String(Math.ceil(p.hp));
      if (hpStr !== lastHpTxt) { lastHpTxt = hpStr; hpText.textContent = hpStr; }

      armorBar.style.width = p.maxArmor > 0 ? Math.max(0, (p.armor / p.maxArmor) * 100).toFixed(0) + '%' : '0%';
      const armStr = String(Math.ceil(p.armor));
      if (armStr !== lastArmTxt) { lastArmTxt = armStr; armorText.textContent = armStr; }
      staminaBar.style.width = Math.max(0, p.stamina).toFixed(0) + '%';

      let stTxt = 'VISIBLE', stCls = 'stealth-pill';
      if (!p.alive) { stTxt = 'ÉLIMINÉ'; stCls = 'stealth-pill alert'; }
      else if (p.hiddenIn) { stTxt = 'CACHÉ'; stCls = 'stealth-pill hidden-ok'; }
      else if (p.crouching) { stTxt = 'DISCRET'; stCls = 'stealth-pill hidden-ok'; }
      else if (p.sprinting) { stTxt = 'BRUYANT'; stCls = 'stealth-pill alert'; }
      if (stTxt !== lastStealthTxt) {
        lastStealthTxt = stTxt;
        stealthStatus.textContent = stTxt;
        stealthStatus.className = stCls;
      }

      const wName = f.weapon ? f.weapon.name : 'Sans arme';
      if (weaponName.textContent !== wName) weaponName.textContent = wName;
      const aStr = f.weapon ? (p.reloading ? 'RECH...' : (p.ammo + ' / ' + p.magSize)) : '-- / --';
      if (aStr !== lastAmmoTxt) { lastAmmoTxt = aStr; ammoText.textContent = aStr; }

      const abLabel = (state.gameVariant === 'SIEGE' && p.faction === 'CRIMINAL')
        ? ('Barricader (' + (p.barricadeCharges || 0) + ')')
        : f.ability.name;
      if (abilityName.textContent !== abLabel) abilityName.textContent = abLabel;
      if (p.abilityCooldown <= 0) {
        if (abilityCd.textContent !== 'PRÊT') {
          abilityCd.textContent = 'PRÊT';
          abilityCd.className = 'ability-cd ready';
        }
      } else {
        const cdStr = Math.ceil(p.abilityCooldown) + 's';
        if (abilityCd.textContent !== cdStr) {
          abilityCd.textContent = cdStr;
          abilityCd.className = 'ability-cd';
        }
      }
    }

    // Bandeau spectateur si le joueur est mort (masqué pendant une cinématique d'arrivée)
    if ((!p || !p.alive) && !state.arrivalCut) {
      spectatorBanner.classList.remove('hidden');
      spectatorTitle.textContent = 'ÉLIMINÉ PAR ' + (state.lastKillerName || 'ENNEMI').toUpperCase();
      let nextRoleText = 'En attente de la fin';
      let cdText = '--';
      if (p && p.team === 'GOOD') {
        const entry = state.deadGoodQueue.find(function (e) { return e.isPlayer; });
        if (!state.policeDeployed) {
          nextRoleText = 'Retour en POLICIER à l\'arrivée de la vague';
          cdText = Math.ceil(Math.max(0, state.pacing.policeTime - state.matchTime)) + 's';
        } else if (entry && entry.timer < 900) {
          nextRoleText = 'Retour en ' + (state.raidDeployed ? 'RAID' : 'POLICIER');
          cdText = Math.ceil(Math.max(0, entry.timer)) + 's';
        } else if (!state.raidDeployed) {
          nextRoleText = 'Retour en RAID à l\'assaut final';
          cdText = Math.ceil(Math.max(0, state.pacing.raidTime - state.matchTime)) + 's';
        }
      } else if (p && p.team === 'BAD') {
        const badEntry = state.deadBadQueue.find(function (e) { return e.isPlayer; });
        if (!state.insurgentsDeployed) {
          nextRoleText = 'Retour en INSURGÉ à l\'arrivée des renforts';
          cdText = Math.ceil(Math.max(0, state.pacing.insurgentTime - state.matchTime)) + 's';
        } else if (badEntry && badEntry.timer < 900) {
          nextRoleText = 'Retour en INSURGÉ (ticket restant : ' + state.insurgentTickets + ')';
          cdText = Math.ceil(Math.max(0, badEntry.timer)) + 's';
        }
      }
      spectatorSub.textContent = nextRoleText;
      respawnTimerEl.textContent = cdText;
      spectateTargetEl.textContent = 'Caméra : ' + (state.viewer ? state.viewer.name + ' (' + C.FACTIONS[state.viewer.faction].shortLabel + ')' : '—');
    } else {
      spectatorBanner.classList.add('hidden');
    }

    // Chat vocal de proximité HUD (dirty-check pour éviter de recréer le DOM inutilement)
    const speakers = V.getActiveSpeakers();
    let vHtml;
    if (speakers.length === 0) {
      vHtml = '<div style="font-size:10px;color:#64748b;padding:2px 0;">Aucune voix proche…</div>';
    } else {
      vHtml = '';
      for (let i = 0; i < speakers.length; i++) {
        const sp = speakers[i];
        const col = C.FACTIONS[sp.faction] ? C.FACTIONS[sp.faction].color : '#93c5fd';
        vHtml += '<div class="voice-row" style="border-left-color:' + col + '"><b>' + sp.name + '</b><span>' + sp.text + '</span><span class="vdist">' + sp.distMeters + 'm</span></div>';
      }
    }
    if (vHtml !== lastVoiceHtml) {
      lastVoiceHtml = vHtml;
      voiceSpeakers.innerHTML = vHtml;
    }
    const ms = V.getMicState();
    micBtn.classList.toggle('active', ms.pttActive);
    micMeterFill.style.width = Math.round(ms.level * 100) + '%';
    const msTxt = ms.pttActive ? (ms.ready ? 'En direct !' : 'Radio active') : (ms.unavailable ? 'Mode radio IA' : 'Micro prêt · [V]');
    if (micStatus.textContent !== msTxt) micStatus.textContent = msTxt;
  }

  function loop(ts) {
    if (!lastTs) lastTs = ts;
    const rawDt = Math.min(0.05, Math.max(0, (ts - lastTs) / 1000));
    lastTs = ts;

    if (state) {
      state.time += rawDt;
      M.update(rawDt);
      V.update(rawDt, state, addRipple);
      if (S_SET && S_SET.get().showFps) {
        fpsAccum += rawDt;
        fpsFrames++;
        if (fpsAccum >= 0.4) {
          fpsBadge.textContent = Math.round(fpsFrames / fpsAccum) + ' FPS';
          fpsAccum = 0;
          fpsFrames = 0;
        }
      }
      if (state.mode === 'MENU') {
        const modalOpen = !shopOverlay.classList.contains('hidden') ||
          !settingsOverlay.classList.contains('hidden') ||
          !accountOverlay.classList.contains('hidden') ||
          !friendsOverlay.classList.contains('hidden') ||
          !multiLobbyOverlay.classList.contains('hidden');
        if (!document.hidden) {
          menuRenderAccum += rawDt;
          if (!modalOpen && (menuFrameDirty || menuRenderAccum >= 0.066)) {
            state.camera.x = 27 + Math.cos(state.time * 0.12) * 8.5;
            state.camera.y = 27 + Math.sin(state.time * 0.09) * 7.5;
            R.renderFrame(ctx, width, height, state);
            canvas.style.cursor = 'default';
            menuRenderAccum = 0;
            menuFrameDirty = false;
          } else if (modalOpen && menuFrameDirty) {
            R.renderFrame(ctx, width, height, state);
            canvas.style.cursor = 'default';
            menuFrameDirty = false;
          }
        }
      } else if (state.mode === 'PLAYING') {
        const mult = (!state.mp && (!state.player || !state.player.alive)) ? state.specSpeed : 1;
        updateSimulation(rawDt * mult);
        updateHUD(rawDt);
        if (!document.hidden || state.mp) {
          R.renderFrame(ctx, width, height, state);
          canvas.style.cursor = (state.player && state.player.alive) ? 'none' : 'default';
          minimapAccum += rawDt;
          if (minimapAccum >= 0.08) {
            minimapAccum = 0;
            R.renderMinimap(mctx, minimapCanvas.width, state);
          }
        }
      }
      // Animation vivante des auras Mythique / Secret dans le Casier ouvert (~20 Hz, liste cachée)
      if (!shopOverlay.classList.contains('hidden') && !lockerView.classList.contains('hidden') && cachedAnimCanvases.length) {
        skinAnimAccum += rawDt;
        if (skinAnimAccum >= 0.05) {
          skinAnimAccum = 0;
          for (let i = 0; i < cachedAnimCanvases.length; i++) {
            const ac = cachedAnimCanvases[i];
            R.renderAgentPreview(ac, ac.getAttribute('data-faction'), ac.getAttribute('data-anim-skin'), state.time);
          }
        }
      }
    }

    requestAnimationFrame(loop);
  }

  // === Événements UI & Clavier ===
  document.querySelectorAll('.pacing-btn').forEach(function (btn) {
    btn.addEventListener('click', function () {
      A.unlock();
      A.playUiClick();
      document.querySelectorAll('.pacing-btn').forEach(function (b) { b.classList.remove('active'); });
      btn.classList.add('active');
      selectedPacingKey = btn.getAttribute('data-pacing');
    });
  });

  function setGameVariant(variant) {
    selectedGameVariant = variant === 'SIEGE' ? 'SIEGE' : 'TRAQUE';
    const isSiege = selectedGameVariant === 'SIEGE';
    if (variantTraqueBtn) variantTraqueBtn.classList.toggle('active', !isSiege);
    if (variantSiegeBtn) variantSiegeBtn.classList.toggle('active', isSiege);
    if (traqueOddsCard) traqueOddsCard.classList.toggle('hidden', isSiege);
    if (siegeRoleCard) siegeRoleCard.classList.toggle('hidden', !isSiege);
    if (roleSectionHeading) roleSectionHeading.textContent = isSiege ? 'Choix du camp' : 'Rôle de départ';
    if (startBtn) startBtn.textContent = isSiege ? 'JOUER — SIÈGE' : 'JOUER';
  }

  if (variantTraqueBtn) variantTraqueBtn.addEventListener('click', function () { A.unlock(); A.playUiClick(); setGameVariant('TRAQUE'); });
  if (variantSiegeBtn) variantSiegeBtn.addEventListener('click', function () { A.unlock(); A.playUiClick(); setGameVariant('SIEGE'); });
  document.querySelectorAll('.siege-role-btn').forEach(function (btn) {
    btn.addEventListener('click', function () {
      A.unlock();
      A.playUiClick();
      document.querySelectorAll('.siege-role-btn').forEach(function (b) { b.classList.remove('active'); });
      btn.classList.add('active');
      selectedSiegeRole = btn.getAttribute('data-siege-role') || 'RANDOM';
    });
  });

  startBtn.addEventListener('click', function () { A.playUiClick(); launchSoloMatch(); });
  restartBtn.addEventListener('click', function () {
    A.playUiClick();
    if (state && state.mp) {
      endOverlay.classList.add('hidden');
      hud.classList.add('hidden');
      if (mpHudBadge) mpHudBadge.classList.add('hidden');
      openMultiLobby(MP.getState());
      return;
    }
    launchSoloMatch();
  });
  pauseRestartBtn.addEventListener('click', function () {
    A.playUiClick();
    if (state && state.mp) { backToMenu(); return; }
    launchSoloMatch();
  });

  function backToMenu() {
    if (state && state.mp) {
      MP.leaveRoom();
      stopMpLobbyPoll();
    }
    if (mpHudBadge) mpHudBadge.classList.add('hidden');
    if (multiLobbyOverlay) multiLobbyOverlay.classList.add('hidden');
    state.arrivalCut = null;
    state.heliCut = null;
    if (siegeObjBadge) siegeObjBadge.classList.add('hidden');
    markerHunt.classList.remove('hidden'); markerPolice.classList.remove('hidden');
    markerInsurgent.classList.remove('hidden'); markerRaid.classList.remove('hidden');
    A.stopVehicleEngine(false);
    hideVanIntroUI();
    initMenuWorld();
    M.setPhase('MENU');
    hud.classList.add('hidden');
    pauseOverlay.classList.add('hidden');
    endOverlay.classList.add('hidden');
    menuOverlay.classList.remove('hidden');
    if (gameMode === 'MULTI') refreshMpRoomsList();
  }
  menuBtn.addEventListener('click', backToMenu);
  pauseMenuBtn.addEventListener('click', backToMenu);
  openCratesBtn.addEventListener('click', function () { openShop('crates'); });
  openLockerBtn.addEventListener('click', function () { openShop('locker'); });
  endShopBtn.addEventListener('click', function () { openShop('crates'); });
  tabViewCrates.addEventListener('click', function () { A.playUiClick(); setShopView('crates'); });
  tabViewLocker.addEventListener('click', function () { A.playUiClick(); setShopView('locker'); });
  closeShopBtn.addEventListener('click', function () {
    A.playUiClick();
    shopOverlay.classList.add('hidden');
    updateProfileUI();
  });

  randomFactionBtn.addEventListener('click', function () {
    A.playUiClick();
    P_CAT.equipRandomForFaction(activeShopFaction);
    renderShopGrid();
  });
  randomAllBtn.addEventListener('click', function () {
    A.playPurchase();
    P_CAT.equipRandomAll();
    renderShopGrid();
  });
  randomEachMatchToggle.addEventListener('change', function () {
    A.playUiClick();
    P_CAT.setRandomEachMatch(randomEachMatchToggle.checked);
  });

  voiceMuteBtn.addEventListener('click', function () {
    const vm = V.toggleVoiceMute();
    IC.setIconOnly(voiceMuteBtn, vm ? 'volume-off' : 'volume', 13);
  });
  micBtn.addEventListener('mousedown', function () { A.unlock(); V.setPtt(true); });
  micBtn.addEventListener('mouseup', function () { V.setPtt(false); });
  micBtn.addEventListener('mouseleave', function () { V.setPtt(false); });

  document.querySelectorAll('.shop-tab').forEach(function (tab) {
    tab.addEventListener('click', function () {
      A.playUiClick();
      document.querySelectorAll('.shop-tab').forEach(function (t) { t.classList.remove('active'); });
      tab.classList.add('active');
      activeShopFaction = tab.getAttribute('data-faction');
      renderShopGrid();
    });
  });

  function handleCrate(kind) {
    if (isSpinning) return;
    A.unlock();
    const res = P_CAT.openCrate(kind);
    if (!res.ok) return;
    isSpinning = true;
    crateReveal.classList.add('hidden');
    updateProfileUI();

    const strip = P_CAT.buildRouletteStrip(res.skin);
    rouletteStrip.innerHTML = '';
    rouletteStrip.style.transition = 'none';
    rouletteStrip.style.transform = 'translateX(0px)';

    for (let i = 0; i < strip.length; i++) {
      const s = strip[i];
      const item = document.createElement('div');
      item.className = 'roulette-item ' + s.rarity.toLowerCase();
      const cv = document.createElement('canvas');
      cv.width = 76; cv.height = 76;
      R.renderAgentPreview(cv, s.faction, s.id, 0);
      const lbl = document.createElement('div');
      lbl.textContent = s.name;
      item.appendChild(cv);
      item.appendChild(lbl);
      rouletteStrip.appendChild(item);
    }

    rouletteWrap.classList.remove('hidden');
    const cardW = 112; // 104 + 8 gap
    const wrapW = rouletteWrap.clientWidth || 720;
    const targetX = -(17 * cardW + 52 - wrapW * 0.5);

    // Ticks sonores de roulette pendant le défilement
    for (let t = 0; t < 12; t++) {
      setTimeout(function () { if (isSpinning) A.playCrateTick(); }, 90 + t * 140);
    }

    requestAnimationFrame(function () {
      rouletteStrip.style.transition = 'transform 2.1s cubic-bezier(0.12, 0.85, 0.18, 1)';
      rouletteStrip.style.transform = 'translateX(' + targetX + 'px)';
    });

    setTimeout(function () {
      isSpinning = false;
      A.playCrateOpen(res.skin.rarity);
      const rar = P_CAT.RARITY_INFO[res.skin.rarity];
      crateReveal.style.borderColor = rar.color;
      crateRevealRarity.textContent = rar.label + ' · ' + C.FACTIONS[res.skin.faction].label;
      crateRevealRarity.style.color = rar.color;
      crateRevealName.textContent = res.skin.name;
      crateRevealSub.textContent = res.duplicate
        ? ('Doublon converti : +' + res.refund + ' CR & +' + res.bonusXp + ' XP')
        : 'Nouveau skin ajouté au Casier et équipé !';
      R.renderAgentPreview(crateRevealCanvas, res.skin.faction, res.skin.id, 0);
      crateReveal.classList.remove('hidden');
      activeShopFaction = res.skin.faction;
      document.querySelectorAll('.shop-tab').forEach(function (t) {
        t.classList.toggle('active', t.getAttribute('data-faction') === activeShopFaction);
      });
      updateProfileUI();
    }, 2200);
  }
  openCrateStdBtn.addEventListener('click', function () { handleCrate('tactique'); });
  openCrateSpecBtn.addEventListener('click', function () { handleCrate('speciale'); });
  openCrateEliteBtn.addEventListener('click', function () { handleCrate('elite'); });
  openCrateMythicBtn.addEventListener('click', function () { handleCrate('mythique'); });

  musicBtn.addEventListener('click', function () {
    A.unlock();
    const on = M.setMusicEnabled(!M.isMusicEnabled());
    IC.setIconOnly(musicBtn, on ? 'music' : 'music-off', 15);
    musicBtn.style.opacity = on ? '1' : '0.55';
  });

  muteBtn.addEventListener('click', function () {
    const m = A.setMuted(!A.isMuted());
    M.setMasterMuted(m);
    IC.setIconOnly(muteBtn, m ? 'volume-off' : 'volume', 15);
  });

  function togglePause() {
    if (!state || (state.mode !== 'PLAYING' && state.mode !== 'PAUSED')) return;
    if (state.mode === 'PLAYING') {
      state.mode = 'PAUSED';
      pauseOverlay.classList.remove('hidden');
    } else {
      state.mode = 'PLAYING';
      pauseOverlay.classList.add('hidden');
    }
  }
  pauseBtn.addEventListener('click', togglePause);
  resumeBtn.addEventListener('click', togglePause);

  speedToggleBtn.addEventListener('click', function () {
    if (!state) return;
    state.specSpeed = state.specSpeed === 1 ? 2 : (state.specSpeed === 2 ? 4 : 1);
    speedToggleBtn.textContent = 'Vitesse x' + state.specSpeed;
  });

  function populateVoiceSelect() {
    const cur = S_SET.get().voiceUri || 'AUTO';
    const voices = V.listFrenchVoices();
    voiceSelect.innerHTML = '<option value="AUTO">Automatique (Voix la plus naturelle)</option>';
    for (let i = 0; i < voices.length; i++) {
      const opt = document.createElement('option');
      opt.value = voices[i].uri;
      opt.textContent = voices[i].name + ' (' + voices[i].lang + ')' + (voices[i].natural ? ' · Recommandée' : '');
      voiceSelect.appendChild(opt);
    }
    voiceSelect.value = cur;
    if (voiceSelect.value !== cur) voiceSelect.value = 'AUTO';
  }

  function applySettingsUI() {
    const s = S_SET.get();
    const spec = S_SET.getQualitySpec();
    document.querySelectorAll('.quality-btn').forEach(function (b) {
      b.classList.toggle('active', b.getAttribute('data-quality') === s.quality);
    });
    qualityDesc.textContent = spec.desc;
    sfxVolSlider.value = Math.round(s.sfxVolume * 100);
    sfxVolVal.textContent = Math.round(s.sfxVolume * 100) + '%';
    musicVolSlider.value = Math.round(s.musicVolume * 100);
    musicVolVal.textContent = Math.round(s.musicVolume * 100) + '%';
    setGore.checked = s.gore;
    setShake.checked = s.screenShake;
    setFps.checked = s.showFps;
    fpsBadge.classList.toggle('hidden', !s.showFps);
    A.setSfxVolume(s.sfxVolume);
    M.setMusicVolume(s.musicVolume);
    V.setPreferredVoice(s.voiceUri || 'AUTO');
    populateVoiceSelect();
    resize();
  }

  function openSettings() {
    A.unlock();
    A.playUiClick();
    applySettingsUI();
    settingsOverlay.classList.remove('hidden');
  }
  openSettingsBtn.addEventListener('click', openSettings);
  pauseSettingsBtn.addEventListener('click', openSettings);
  closeSettingsBtn.addEventListener('click', function () {
    A.playUiClick();
    settingsOverlay.classList.add('hidden');
  });

  document.querySelectorAll('.quality-btn').forEach(function (btn) {
    btn.addEventListener('click', function () {
      A.playUiClick();
      S_SET.set({ quality: btn.getAttribute('data-quality') });
      applySettingsUI();
    });
  });
  sfxVolSlider.addEventListener('input', function () {
    const v = Number(sfxVolSlider.value) / 100;
    S_SET.set({ sfxVolume: v });
    sfxVolVal.textContent = Math.round(v * 100) + '%';
    A.setSfxVolume(v);
  });
  musicVolSlider.addEventListener('input', function () {
    const v = Number(musicVolSlider.value) / 100;
    S_SET.set({ musicVolume: v });
    musicVolVal.textContent = Math.round(v * 100) + '%';
    M.setMusicVolume(v);
  });
  voiceSelect.addEventListener('change', function () {
    const uri = voiceSelect.value || 'AUTO';
    S_SET.set({ voiceUri: uri });
    V.setPreferredVoice(uri);
  });
  testVoiceBtn.addEventListener('click', function () {
    A.unlock();
    V.setPreferredVoice(S_SET.get().voiceUri || 'AUTO');
    V.speakHuman('À toutes les unités, test radio réussi. Le RAID est prêt à intervenir.', {
      radio: true,
      priority: true,
      force: true,
      gender: 'male',
      volume: 0.95
    });
  });
  setGore.addEventListener('change', function () { S_SET.set({ gore: setGore.checked }); });
  setShake.addEventListener('change', function () { S_SET.set({ screenShake: setShake.checked }); });
  setFps.addEventListener('change', function () {
    S_SET.set({ showFps: setFps.checked });
    fpsBadge.classList.toggle('hidden', !setFps.checked);
  });

  // === Compte joueur (Pseudo unique + mot de passe) ===
  function setAuthMode(mode) {
    authMode = mode;
    const isReg = mode === 'register';
    authTabLogin.classList.toggle('active', !isReg);
    authTabRegister.classList.toggle('active', isReg);
    authConfirmWrap.classList.toggle('hidden', !isReg);
    authSubmitBtn.textContent = isReg ? 'CRÉER LE COMPTE' : 'SE CONNECTER';
    authFeedback.classList.add('hidden');
    pseudoAvailMsg.textContent = '';
    pseudoAvailMsg.className = 'field-hint';
    if (isReg && authPseudo.value.trim().length > 0) runPseudoCheck();
  }

  function refreshAccountModal() {
    const online = ACC.isOnlineServer();
    IC.setIconText(accountServerBadge, online ? 'globe' : 'hard-drive', online ? 'En ligne' : 'Mode local', 12);
    accountServerBadge.className = 'server-pill' + (online ? '' : ' local');

    if (ACC.isLoggedIn()) {
      const prof = P_CAT.getProfile();
      accountAuthView.classList.add('hidden');
      accountSignedInView.classList.remove('hidden');
      accountUserTitle.textContent = ACC.getCurrentUser();
      accountUserSummary.textContent = P_CAT.getRank(prof.level) + ' · Niv. ' + prof.level + ' · ' + prof.credits + ' CR · ' + prof.ownedSkins.length + ' skins';
    } else {
      accountAuthView.classList.remove('hidden');
      accountSignedInView.classList.add('hidden');
    }
  }

  function showAuthMsg(text, ok) {
    authFeedback.textContent = text;
    authFeedback.className = 'auth-feedback ' + (ok ? 'ok' : 'err');
  }

  function runPseudoCheck() {
    if (authMode !== 'register') return;
    const val = authPseudo.value.trim();
    if (!val) {
      pseudoAvailMsg.textContent = '';
      pseudoAvailMsg.className = 'field-hint';
      return;
    }
    ACC.checkPseudo(val).then(function (res) {
      if (authMode !== 'register') return;
      pseudoAvailMsg.textContent = res.reason || '';
      pseudoAvailMsg.className = 'field-hint ' + (res.valid && res.available ? 'ok' : 'err');
    });
  }

  authPseudo.addEventListener('input', function () {
    if (pseudoCheckTimer) clearTimeout(pseudoCheckTimer);
    pseudoCheckTimer = setTimeout(runPseudoCheck, 220);
  });

  openAccountBtn.addEventListener('click', function () {
    A.unlock();
    A.playUiClick();
    authFeedback.classList.add('hidden');
    refreshAccountModal();
    accountOverlay.classList.remove('hidden');
  });
  closeAccountBtn.addEventListener('click', function () {
    A.playUiClick();
    accountOverlay.classList.add('hidden');
  });
  authTabLogin.addEventListener('click', function () { A.playUiClick(); setAuthMode('login'); });
  authTabRegister.addEventListener('click', function () { A.playUiClick(); setAuthMode('register'); });

  authSubmitBtn.addEventListener('click', function () {
    A.unlock();
    const pseudo = authPseudo.value.trim();
    const pw = authPassword.value;
    if (authMode === 'register') {
      if (pw !== authConfirm.value) {
        showAuthMsg('Les mots de passe ne correspondent pas.', false);
        return;
      }
      authSubmitBtn.disabled = true;
      ACC.register(pseudo, pw, P_CAT.getProfile()).then(function (res) {
        authSubmitBtn.disabled = false;
        if (!res.ok) {
          showAuthMsg(res.error || 'Inscription impossible.', false);
          return;
        }
        A.playPurchase();
        P_CAT.applyAccountProfile(res.pseudo, res.profile);
        authPassword.value = '';
        authConfirm.value = '';
        updateProfileUI();
        refreshAccountModal();
        refreshFriendsBadge();
      });
    } else {
      authSubmitBtn.disabled = true;
      ACC.login(pseudo, pw).then(function (res) {
        authSubmitBtn.disabled = false;
        if (!res.ok) {
          showAuthMsg(res.error || 'Pseudo ou mot de passe incorrect.', false);
          return;
        }
        A.playPurchase();
        P_CAT.applyAccountProfile(res.pseudo, res.profile);
        authPassword.value = '';
        updateProfileUI();
        refreshAccountModal();
        refreshFriendsBadge();
      });
    }
  });

  logoutBtn.addEventListener('click', function () {
    A.playUiClick();
    ACC.logout();
    P_CAT.resetToGuest();
    updateProfileUI();
    refreshAccountModal();
    refreshFriendsBadge();
  });

  // === Système d'Amis & Demandes d'ami ===
  function showFriendMsg(text, ok) {
    friendFeedback.textContent = text;
    friendFeedback.className = 'auth-feedback ' + (ok ? 'ok' : 'err');
  }

  function updateFriendsNotif(incomingCount) {
    const n = Math.max(0, incomingCount || 0);
    friendsNotifBadge.textContent = String(n);
    friendsNotifBadge.classList.toggle('hidden', n === 0);
  }

  function refreshFriendsBadge() {
    if (!ACC.isLoggedIn()) {
      updateFriendsNotif(0);
      return;
    }
    ACC.getFriendsData().then(function (data) {
      if (data && data.ok) {
        lastFriendsData = data;
        updateFriendsNotif(data.incoming.length);
      }
    });
  }

  function makeFriendRow(user, buttons) {
    const row = document.createElement('div');
    row.className = 'friend-row';
    const meta = document.createElement('div');
    meta.className = 'friend-meta';
    const nameEl = document.createElement('strong');
    nameEl.textContent = user.pseudo;
    const subEl = document.createElement('span');
    subEl.textContent = 'Niv. ' + (user.level || 1) + ' · ' + (user.wins || 0) + ' victoire(s)';
    meta.appendChild(nameEl);
    meta.appendChild(subEl);

    const acts = document.createElement('div');
    acts.className = 'friend-actions';
    for (let i = 0; i < buttons.length; i++) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = buttons[i].cls;
      if (buttons[i].icon) IC.setIconText(b, buttons[i].icon, buttons[i].label, 13);
      else b.textContent = buttons[i].label;
      b.addEventListener('click', buttons[i].onClick);
      acts.appendChild(b);
    }
    row.appendChild(meta);
    row.appendChild(acts);
    return row;
  }

  function renderFriendsContent() {
    const d = lastFriendsData;
    friendsCountLbl.textContent = d.friends.length;
    incomingCountLbl.textContent = d.incoming.length;
    outgoingCountLbl.textContent = d.outgoing.length;
    updateFriendsNotif(d.incoming.length);

    tabFriendsList.classList.toggle('active', activeFriendsTab === 'friends');
    tabFriendsIncoming.classList.toggle('active', activeFriendsTab === 'incoming');
    tabFriendsOutgoing.classList.toggle('active', activeFriendsTab === 'outgoing');

    friendsListWrap.innerHTML = '';
    if (activeFriendsTab === 'friends') {
      if (!d.friends.length) {
        friendsListWrap.innerHTML = '<div class="friends-empty">Aucun ami pour le moment. Envoyez une demande ci-dessus !</div>';
      } else {
        for (let i = 0; i < d.friends.length; i++) {
          const u = d.friends[i];
          friendsListWrap.appendChild(makeFriendRow(u, [{
            label: 'Retirer',
            cls: 'btn-decline',
            onClick: function () {
              A.playUiClick();
              ACC.removeFriend(u.pseudo).then(function (r) {
                showFriendMsg(r.ok ? r.message : r.error, !!r.ok);
                refreshFriendsUI(true);
              });
            }
          }]));
        }
      }
    } else if (activeFriendsTab === 'incoming') {
      if (!d.incoming.length) {
        friendsListWrap.innerHTML = '<div class="friends-empty">Aucune demande d\'ami reçue.</div>';
      } else {
        for (let i = 0; i < d.incoming.length; i++) {
          const u = d.incoming[i];
          friendsListWrap.appendChild(makeFriendRow(u, [
            {
              icon: 'check',
              label: 'Accepter',
              cls: 'btn-accept',
              onClick: function () {
                ACC.respondFriendRequest(u.pseudo, true).then(function (r) {
                  if (r.ok) A.playPurchase();
                  showFriendMsg(r.ok ? r.message : r.error, !!r.ok);
                  refreshFriendsUI(true);
                });
              }
            },
            {
              icon: 'x',
              label: 'Refuser',
              cls: 'btn-decline',
              onClick: function () {
                A.playUiClick();
                ACC.respondFriendRequest(u.pseudo, false).then(function (r) {
                  showFriendMsg(r.ok ? r.message : r.error, !!r.ok);
                  refreshFriendsUI(true);
                });
              }
            }
          ]));
        }
      }
    } else {
      if (!d.outgoing.length) {
        friendsListWrap.innerHTML = '<div class="friends-empty">Aucune demande en attente.</div>';
      } else {
        for (let i = 0; i < d.outgoing.length; i++) {
          const u = d.outgoing[i];
          friendsListWrap.appendChild(makeFriendRow(u, [{
            label: 'Annuler',
            cls: 'btn-decline',
            onClick: function () {
              A.playUiClick();
              ACC.cancelFriendRequest(u.pseudo).then(function (r) {
                showFriendMsg(r.ok ? r.message : r.error, !!r.ok);
                refreshFriendsUI(true);
              });
            }
          }]));
        }
      }
    }

    friendsDirectoryList.innerHTML = '';
    if (!d.directory.length) {
      friendsDirectoryWrap.classList.add('hidden');
    } else {
      friendsDirectoryWrap.classList.remove('hidden');
      for (let i = 0; i < d.directory.length; i++) {
        const u = d.directory[i];
        friendsDirectoryList.appendChild(makeFriendRow(u, [{
          label: '+ Ajouter',
          cls: 'btn-accept',
          onClick: function () {
            A.playUiClick();
            ACC.sendFriendRequest(u.pseudo).then(function (r) {
              if (r.ok) A.playPing();
              showFriendMsg(r.ok ? r.message : r.error, !!r.ok);
              refreshFriendsUI(true);
            });
          }
        }]));
      }
    }
  }

  function refreshFriendsUI(keepFeedback) {
    const logged = ACC.isLoggedIn();
    friendsModeBadge.textContent = ACC.isOnlineServer() ? 'Serveur actif' : 'Mode local';
    friendsModeBadge.className = 'server-pill ' + (ACC.isOnlineServer() ? '' : 'local');
    friendsGuestView.classList.toggle('hidden', logged);
    friendsSignedInView.classList.toggle('hidden', !logged);
    if (!keepFeedback) friendFeedback.classList.add('hidden');
    if (!logged) {
      updateFriendsNotif(0);
      return;
    }
    ACC.getFriendsData().then(function (data) {
      if (data && data.ok) {
        lastFriendsData = data;
        renderFriendsContent();
      } else if (data && data.error) {
        showFriendMsg(data.error, false);
      }
    });
  }

  function triggerSendFriendReq() {
    A.unlock();
    const tgt = friendSearchInput.value.trim();
    if (!tgt) {
      showFriendMsg('Entrez le pseudo du joueur à demander en ami.', false);
      return;
    }
    sendFriendReqBtn.disabled = true;
    ACC.sendFriendRequest(tgt).then(function (res) {
      sendFriendReqBtn.disabled = false;
      if (!res.ok) {
        showFriendMsg(res.error || 'Demande impossible.', false);
        return;
      }
      A.playPing();
      friendSearchInput.value = '';
      showFriendMsg(res.message || 'Demande envoyée !', true);
      if (res.autoAccepted) activeFriendsTab = 'friends';
      else activeFriendsTab = 'outgoing';
      refreshFriendsUI(true);
    });
  }

  openFriendsBtn.addEventListener('click', function () {
    A.unlock();
    A.playUiClick();
    refreshFriendsUI(false);
    friendsOverlay.classList.remove('hidden');
  });
  closeFriendsBtn.addEventListener('click', function () {
    A.playUiClick();
    friendsOverlay.classList.add('hidden');
  });
  friendsGoLoginBtn.addEventListener('click', function () {
    A.playUiClick();
    friendsOverlay.classList.add('hidden');
    authFeedback.classList.add('hidden');
    refreshAccountModal();
    accountOverlay.classList.remove('hidden');
  });
  sendFriendReqBtn.addEventListener('click', triggerSendFriendReq);
  friendSearchInput.addEventListener('keydown', function (e) {
    if (e.key === 'Enter') {
      e.preventDefault();
      triggerSendFriendReq();
    }
  });
  tabFriendsList.addEventListener('click', function () { A.playUiClick(); activeFriendsTab = 'friends'; renderFriendsContent(); });
  tabFriendsIncoming.addEventListener('click', function () { A.playUiClick(); activeFriendsTab = 'incoming'; renderFriendsContent(); });
  tabFriendsOutgoing.addEventListener('click', function () { A.playUiClick(); activeFriendsTab = 'outgoing'; renderFriendsContent(); });

  window.addEventListener('keydown', function (e) {
    if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')) return;
    keys[e.code] = true;
    if (e.code === 'Escape') {
      togglePause();
      return;
    }
    if (!state || state.mode !== 'PLAYING') return;
    if (e.code === 'Space' && state.gameVariant === 'SIEGE' && state.phase === 'PREP' && !state.heliCut) {
      e.preventDefault();
      startSiegeHeliCut(state.siegeRaidAgents || []);
      return;
    }
    if (e.code === 'Space' && state.heliCut) {
      e.preventDefault();
      finishSiegeHeliCut();
      return;
    }
    if (e.code === 'Space' && state.arrivalCut) {
      e.preventDefault();
      finishArrivalCut();
      return;
    }

    const p = state.player;
    const isMpClient = !!(state.mp && state.mp.mode === 'CLIENT');
    if (e.code === 'KeyE' && p && p.alive) {
      if (isMpClient) {
        MP.queueClientEvent({ t: 'INTERACT' });
      } else {
        const inter = findNearestInteractable(p);
        if (inter) {
          if (inter.type === 'RESCUE') interactHostage(p, inter.hostage);
          else if (inter.type === 'BARRICADE') placeBarricade(p, inter.bar);
          else if (inter.type === 'DISMANTLE') dismantleBarricade(p, inter.bar);
          else if (inter.type === 'BREACH') plantBreachCharge(p, inter.bar);
          else if (inter.type === 'MELEE_BAR') meleeBarricade(p, inter.bar);
          else if (inter.type === 'HIDE') enterHiding(p, inter.spot);
          else if (inter.type === 'EXIT') exitHiding(p);
          else if (inter.type === 'SEARCH') completeSearch(p, inter.spot);
        }
      }
    } else if (e.code === 'KeyR' && p && p.alive) {
      if (isMpClient) MP.queueClientEvent({ t: 'RELOAD' });
      else startReload(p);
    } else if (e.code === 'KeyG' && p && p.alive) {
      const mw = getMouseWorld();
      if (isMpClient) MP.queueClientEvent({ t: 'PING', x: +mw.x.toFixed(2), y: +mw.y.toFixed(2) });
      else addPing(mw.x, mw.y, p.team === 'GOOD' ? 'ALERTE' : 'POSITION', C.FACTIONS[p.faction].color, p.team);
    } else if (e.code === 'KeyQ' && p && p.alive) {
      const mw = getMouseWorld();
      if (isMpClient) MP.queueClientEvent({ t: 'ABILITY', x: +mw.x.toFixed(2), y: +mw.y.toFixed(2) });
      else useAbility(p, mw.x, mw.y);
    } else if (e.code === 'KeyV' && p && p.alive) {
      V.setPtt(true);
    } else if (e.code === 'Digit1' && p && p.alive) {
      V.sendQuickCallout(p, 0, addRipple);
      if (isMpClient) MP.queueClientEvent({ t: 'CALLOUT', idx: 0 });
    } else if (e.code === 'Digit2' && p && p.alive) {
      V.sendQuickCallout(p, 1, addRipple);
      if (isMpClient) MP.queueClientEvent({ t: 'CALLOUT', idx: 1 });
    } else if (e.code === 'Digit3' && p && p.alive) {
      V.sendQuickCallout(p, 2, addRipple);
      if (isMpClient) MP.queueClientEvent({ t: 'CALLOUT', idx: 2 });
    } else if (e.code === 'Digit4' && p && p.alive) {
      V.sendQuickCallout(p, 3, addRipple);
      if (isMpClient) MP.queueClientEvent({ t: 'CALLOUT', idx: 3 });
    } else if (e.code === 'Space' && (!p || !p.alive)) {
      e.preventDefault();
      const aliveList = state.agents.filter(function (a) { return a.alive; });
      if (aliveList.length > 0) {
        const idx = aliveList.findIndex(function (a) { return a.id === state.spectateId; });
        state.spectateId = aliveList[(idx + 1) % aliveList.length].id;
      }
    }
  });

  window.addEventListener('keyup', function (e) {
    keys[e.code] = false;
    if (e.code === 'KeyV') V.setPtt(false);
  });

  canvas.addEventListener('mousemove', function (e) {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
  });

  canvas.addEventListener('mousedown', function (e) {
    A.unlock();
    M.init();
    if (!state || state.mode !== 'PLAYING') return;
    if (e.button === 0) mouse.down = true;
    if (e.button === 2 && state.player && state.player.alive) {
      const mw = getMouseWorld();
      if (state.mp && state.mp.mode === 'CLIENT') {
        MP.queueClientEvent({ t: 'ABILITY', x: +mw.x.toFixed(2), y: +mw.y.toFixed(2) });
      } else {
        useAbility(state.player, mw.x, mw.y);
      }
    }
  });

  window.addEventListener('mouseup', function (e) {
    if (e.button === 0) mouse.down = false;
  });

  canvas.addEventListener('contextmenu', function (e) {
    e.preventDefault();
  });

  // Vue isométrique strictement fixe : bloque tout zoom molette / trackpad
  canvas.addEventListener('wheel', function (e) {
    e.preventDefault();
  }, { passive: false });

  // =========================================================
  // === MODE SOLO (IA) vs MULTIJOUEUR TEMPS RÉEL (?v=21)  ===
  // =========================================================
  function getLocalEquippedSkins() {
    const fList = ['SURVIVOR', 'CRIMINAL', 'POLICE', 'INSURGENT', 'RAID'];
    const map = {};
    for (let i = 0; i < fList.length; i++) {
      map[fList[i]] = P_CAT.getEquippedSkinId(fList[i]);
    }
    return map;
  }

  function showMpFeedback(el, text, ok) {
    if (!el) return;
    el.textContent = text;
    el.className = 'auth-feedback ' + (ok ? 'ok' : 'err');
  }

  function setGameMode(mode) {
    gameMode = mode === 'MULTI' ? 'MULTI' : 'SOLO';
    const isMulti = gameMode === 'MULTI';
    modeSoloBtn.classList.toggle('active', !isMulti);
    modeMultiBtn.classList.toggle('active', isMulti);
    soloMenuGrid.classList.toggle('hidden', isMulti);
    soloMenuActions.classList.toggle('hidden', isMulti);
    multiMenuPanel.classList.toggle('hidden', !isMulti);
    mpMenuFeedback.classList.add('hidden');
    if (isMulti) {
      refreshMpRoomsList();
      startMpRoomsPoll();
    } else {
      stopMpRoomsPoll();
    }
  }

  function startMpRoomsPoll() {
    stopMpRoomsPoll();
    mpRoomsPollTimer = setInterval(function () {
      if (gameMode === 'MULTI' && !menuOverlay.classList.contains('hidden') && multiLobbyOverlay.classList.contains('hidden')) {
        refreshMpRoomsList();
      }
    }, 2500);
  }

  function stopMpRoomsPoll() {
    if (mpRoomsPollTimer) {
      clearInterval(mpRoomsPollTimer);
      mpRoomsPollTimer = null;
    }
  }

  function startMpLobbyPoll() {
    stopMpLobbyPoll();
    mpLobbyPollTimer = setInterval(function () {
      if (!MP.isActive() || multiLobbyOverlay.classList.contains('hidden')) return;
      MP.pollRoom().then(function (data) {
        if (!data || !data.ok || !data.room) {
          showMpFeedback(mpLobbyFeedback, (data && data.error) || 'Salon fermé.', false);
          return;
        }
        renderMultiLobby(data.room);
        if (data.room.status === 'PLAYING' && !MP.isHostClient()) {
          stopMpLobbyPoll();
          startMultiClientMatch(data.room);
        }
      });
    }, 950);
  }

  function stopMpLobbyPoll() {
    if (mpLobbyPollTimer) {
      clearInterval(mpLobbyPollTimer);
      mpLobbyPollTimer = null;
    }
  }

  function refreshMpRoomsList() {
    MP.listRooms().then(function (data) {
      mpRoomsList.innerHTML = '';
      if (!data || !data.ok) {
        mpRoomsList.innerHTML = '<div class="friends-empty">Serveur multijoueur indisponible.</div>';
        return;
      }
      const rooms = Array.isArray(data.rooms) ? data.rooms : [];
      if (!rooms.length) {
        mpRoomsList.innerHTML = '<div class="friends-empty">Aucun salon ouvert. Créez-en un !</div>';
        return;
      }
      for (let i = 0; i < rooms.length; i++) {
        const rm = rooms[i];
        const row = document.createElement('div');
        row.className = 'mp-room-row';
        const info = document.createElement('div');
        info.className = 'mp-room-meta';
        const st = rm.status === 'PLAYING' ? 'En cours' : 'En attente';
        info.innerHTML = '<strong>' + rm.code + '</strong><span>' + rm.hostPseudo + ' · ' + rm.playerCount + '/' + rm.maxPlayers + ' · ' + (rm.fillBots ? 'Bots IA' : '100% Joueurs') + ' · ' + st + '</span>';
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'btn-secondary btn-sm';
        btn.textContent = rm.status === 'PLAYING' ? 'En jeu' : 'Rejoindre';
        btn.disabled = rm.status !== 'WAITING' || rm.playerCount >= rm.maxPlayers;
        btn.addEventListener('click', (function (code) {
          return function () { handleJoinMpRoom(code); };
        })(rm.code));
        row.appendChild(info);
        row.appendChild(btn);
        mpRoomsList.appendChild(row);
      }
    });
  }

  function renderMultiLobby(room) {
    mpLastRoomSnapshot = room;
    const ms = MP.getState();
    const code = room.code || ms.roomCode || '----';
    mpLobbyCode.textContent = code;
    const pList = Array.isArray(room.players) ? room.players : (ms.players || []);
    const isH = ms.isHost;

    mpLobbyStatus.textContent = pList.length + ' joueur(s) connecté(s) · ' + (room.fillBots ? 'Avec bots IA' : '100 % joueurs (sans IA)');
    mpLobbyPlayers.innerHTML = '';
    for (let i = 0; i < pList.length; i++) {
      const pl = pList[i];
      const row = document.createElement('div');
      row.className = 'mp-player-row';
      const nameWrap = document.createElement('div');
      nameWrap.className = 'mp-player-name';
      nameWrap.textContent = pl.pseudo + (pl.id === ms.clientId ? ' (vous)' : '');
      if (pl.isHost) {
        const hb = document.createElement('span');
        hb.className = 'mp-host-badge';
        hb.textContent = 'HÔTE';
        nameWrap.appendChild(hb);
      }
      const rdy = document.createElement('span');
      rdy.className = 'mp-ready-pill';
      rdy.innerHTML = '<span class="dot survivor"></span> Prêt';
      row.appendChild(nameWrap);
      row.appendChild(rdy);
      mpLobbyPlayers.appendChild(row);
    }

    mpHostControls.classList.toggle('hidden', !isH);
    mpStartMatchBtn.classList.toggle('hidden', !isH);
    mpGuestInfo.classList.toggle('hidden', isH);
    if (isH) {
      mpLobbyPacing.value = room.pacing || 'standard';
      mpLobbyBotsCheck.checked = room.fillBots !== false;
    } else {
      mpGuestInfo.textContent = 'En attente que l\'hôte lance la partie… (Rythme : ' + (room.pacing || 'standard').toUpperCase() + ' · ' + (room.fillBots ? 'Bots IA activés' : '100 % joueurs') + ')';
    }
  }

  function openMultiLobby(room) {
    mpLobbyFeedback.classList.add('hidden');
    menuOverlay.classList.add('hidden');
    multiLobbyOverlay.classList.remove('hidden');
    renderMultiLobby(room);
    startMpLobbyPoll();
  }

  function handleJoinMpRoom(codeRaw) {
    const code = (codeRaw || '').trim().toUpperCase();
    if (code.length !== 4) {
      showMpFeedback(mpMenuFeedback, 'Entrez un code de salon à 4 caractères.', false);
      return;
    }
    A.unlock();
    MP.joinRoom(code, P_CAT.getPseudo(), getLocalEquippedSkins()).then(function (data) {
      if (!data || !data.ok) {
        showMpFeedback(mpMenuFeedback, (data && data.error) || 'Impossible de rejoindre.', false);
        return;
      }
      A.playPing();
      openMultiLobby(data.room);
    });
  }

  // === Utilitaires de synchronisation Hôte -> Clients ===
  function pushMpEvent(ev) {
    if (!state || !state.mp || state.mp.mode !== 'HOST') return;
    state.mp.seq++;
    ev.seq = state.mp.seq;
    state.mp.eventLog.push(ev);
    if (state.mp.eventLog.length > 120) {
      state.mp.eventLog.shift();
    }
  }

  function wrapMapLoggingForHost(gm) {
    const origDecal = gm.addDecal;
    gm.addDecal = function (type, x, y, angle, scale, color) {
      origDecal(type, x, y, angle, scale, color);
      if (state && state.mp && state.mp.mode === 'HOST') {
        pushMpEvent({ t: 'DECAL', dt: type, x: +x.toFixed(2), y: +y.toFixed(2), a: +(angle || 0).toFixed(2), sc: +(scale || 1).toFixed(2), c: color || null });
      }
    };
    const origCorpse = gm.addCorpse;
    gm.addCorpse = function (corpse) {
      origCorpse(corpse);
      if (state && state.mp && state.mp.mode === 'HOST') {
        pushMpEvent({ t: 'CORPSE', co: corpse });
      }
    };
    const origWall = gm.addWallBlood;
    gm.addWallBlood = function (tx, ty, side, z, scale) {
      origWall(tx, ty, side, z, scale);
      if (state && state.mp && state.mp.mode === 'HOST') {
        pushMpEvent({ t: 'WBLOOD', tx: tx, ty: ty, side: side, z: z !== undefined ? Math.round(z) : 16, sc: +(scale || 1).toFixed(2) });
      }
    };
  }

  function buildVehicleSnap(v) {
    if (!v) return null;
    return {
      x: +v.x.toFixed(2),
      y: +v.y.toFixed(2),
      h: +(v.heading || 0).toFixed(2),
      a: v.active ? 1 : 0,
      m: v.moving ? 1 : 0,
      b: v.braking ? 1 : 0,
      d: v.drifting ? 1 : 0,
      da: +(v.doorAngle || 0).toFixed(2),
      ws: +(v.wheelSpin || 0).toFixed(2),
      st: +(v.steerAngle || 0).toFixed(2),
      hz: v.hazardsOn ? 1 : 0,
      il: +(v.interiorLight || 0).toFixed(2),
      s: v.solid ? 1 : 0
    };
  }

  function applyVehicleSnap(v, snap) {
    if (!v || !snap) return;
    v.x = snap.x;
    v.y = snap.y;
    v.heading = snap.h;
    v.active = !!snap.a;
    v.moving = !!snap.m;
    v.braking = !!snap.b;
    v.drifting = !!snap.d;
    v.doorAngle = snap.da;
    v.wheelSpin = snap.ws;
    v.steerAngle = snap.st;
    v.hazardsOn = !!snap.hz;
    v.interiorLight = snap.il;
    v.solid = !!snap.s;
  }

  function buildHostSnapshot() {
    const gm = state.gameMap;
    const agents = [];
    for (let i = 0; i < state.agents.length; i++) {
      const a = state.agents[i];
      agents.push({
        id: a.id,
        cid: a.isPlayer ? MP.getState().clientId : (a.remoteClientId || null),
        n: a.name,
        f: a.faction,
        x: +a.x.toFixed(2),
        y: +a.y.toFixed(2),
        vx: +a.vx.toFixed(2),
        vy: +a.vy.toFixed(2),
        ang: +a.aimAngle.toFixed(2),
        al: a.alive ? 1 : 0,
        hp: Math.round(a.hp),
        mhp: a.maxHp,
        ar: Math.round(a.armor),
        mar: a.maxArmor,
        stm: Math.round(a.stamina),
        cr: a.crouching ? 1 : 0,
        sp: a.sprinting ? 1 : 0,
        hid: a.hiddenIn ? a.hiddenIn.id : 0,
        iv: a.inVan ? 1 : 0,
        am: a.ammo,
        mam: a.magSize,
        rl: a.reloading ? 1 : 0,
        rt: +Math.max(0, a.reloadTimer || 0).toFixed(2),
        ac: +Math.max(0, a.abilityCooldown || 0).toFixed(1),
        mf: a.muzzleFlashTimer > 0 ? 1 : 0,
        hf: a.hurtFlashTimer > 0 ? 1 : 0,
        fl: a.flashTimer > 0 ? 1 : 0,
        jz: +(a.jumpZ || 0).toFixed(1),
        rz: +(a.rappelZ || 0).toFixed(1),
        eh: a.escortingHostageId || 0,
        wc: +(a.walkCycle || 0).toFixed(2),
        sk: a.skinId || null,
        oc: a.outfitColor || null,
        sb: a.speechBubble || null,
        k: a.kills || 0
      });
    }
    const bullets = [];
    for (let i = 0; i < state.bullets.length; i++) {
      const b = state.bullets[i];
      bullets.push([+b.prevX.toFixed(2), +b.prevY.toFixed(2), +b.x.toFixed(2), +b.y.toFixed(2), b.faction]);
    }
    const throwables = [];
    for (let i = 0; i < state.throwables.length; i++) {
      const th = state.throwables[i];
      throwables.push([th.type, +th.x.toFixed(2), +th.y.toFixed(2), +th.z.toFixed(2)]);
    }
    const smokes = [];
    for (let i = 0; i < state.smokes.length; i++) {
      const sm = state.smokes[i];
      smokes.push([+sm.x.toFixed(2), +sm.y.toFixed(2), +sm.radius.toFixed(2), +sm.life.toFixed(1), +sm.seed.toFixed(1)]);
    }
    const recentEvents = state.mp.eventLog.slice(-65);
    const hostagesSnap = state.hostages ? state.hostages.map(function (h) {
      return { id: h.id, n: h.name, x: +h.x.toFixed(2), y: +h.y.toFixed(2), st: h.state, es: h.escortId || 0, sb: h.speechBubble || null };
    }) : null;
    const heliSnap = (state.heliCut && state.heliCut.heli) ? {
      x: +state.heliCut.heli.x.toFixed(2),
      y: +state.heliCut.heli.y.toFixed(2),
      z: +state.heliCut.heli.z.toFixed(1),
      pi: +(state.heliCut.heli.pitch || 0).toFixed(3),
      rd: state.heliCut.heli.ropesDeployed ? 1 : 0,
      ro: state.heliCut.heli.ropes || []
    } : null;
    const barsSnap = state.barricades ? state.barricades.map(function (b) {
      return [b.id, b.built ? 1 : 0, Math.ceil(b.hp || 0), +(b.breachTimer || 0).toFixed(2)];
    }) : null;
    return {
      map: gm.id,
      gv: state.gameVariant || 'TRAQUE',
      hx: state.hostagesExtracted || 0,
      ho: hostagesSnap,
      he: heliSnap,
      ba: barsSnap,
      mt: +state.matchTime.toFixed(2),
      ph: state.phase,
      pi: state.phaseIndex,
      pk: selectedPacingKey,
      md: state.pacing.matchDuration,
      mode: state.mode,
      ac: state.arrivalCut ? 1 : 0,
      ag: agents,
      bl: bullets,
      th: throwables,
      sm: smokes,
      ve: {
        cv: buildVehicleSnap(gm.criminalVan),
        p1: buildVehicleSnap(gm.policeCar1),
        p2: buildVehicleSnap(gm.policeCar2),
        it: buildVehicleSnap(gm.insurgentTruck),
        rv: buildVehicleSnap(gm.raidVan)
      },
      ev: recentEvents
    };
  }

  function onHostReceivedInputs(inputsMap, eventsArr) {
    if (!state || !state.mp || state.mp.mode !== 'HOST') return;
    state.mp.remoteInputs = inputsMap || {};
    if (!Array.isArray(eventsArr)) return;
    for (let i = 0; i < eventsArr.length; i++) {
      const item = eventsArr[i];
      if (!item || !item.cid || !item.ev) continue;
      const ag = state.agents.find(function (a) { return a.remoteClientId === item.cid && a.alive; });
      if (!ag) continue;
      const ev = item.ev;
      if (ev.t === 'INTERACT') {
        const inter = findNearestInteractable(ag);
        if (inter) {
          if (inter.type === 'RESCUE') interactHostage(ag, inter.hostage);
          else if (inter.type === 'BARRICADE') placeBarricade(ag, inter.bar);
          else if (inter.type === 'DISMANTLE') dismantleBarricade(ag, inter.bar);
          else if (inter.type === 'BREACH') plantBreachCharge(ag, inter.bar);
          else if (inter.type === 'MELEE_BAR') meleeBarricade(ag, inter.bar);
          else if (inter.type === 'HIDE') enterHiding(ag, inter.spot);
          else if (inter.type === 'EXIT') exitHiding(ag);
          else if (inter.type === 'SEARCH') completeSearch(ag, inter.spot);
        }
      } else if (ev.t === 'RELOAD') {
        startReload(ag);
      } else if (ev.t === 'ABILITY') {
        useAbility(ag, Number(ev.x) || ag.x, Number(ev.y) || ag.y);
      } else if (ev.t === 'PING') {
        addPing(Number(ev.x) || ag.x, Number(ev.y) || ag.y, ag.team === 'GOOD' ? 'ALERTE' : 'POSITION', C.FACTIONS[ag.faction].color, ag.team);
      } else if (ev.t === 'CALLOUT') {
        const lines = ['Attention !', 'Couvrez-moi !', 'Ennemi repéré !', 'On avance !'];
        E.say(ag, lines[Number(ev.idx) || 0] || 'Contact !', 1.8);
      }
    }
  }

  function applyRemoteInputToAgent(agent, dt) {
    if (!state || !state.mp || !agent.remoteClientId) return;
    if (state.arrivalCut || agent.inVan || agent.deploying || agent.hiddenIn) {
      agent.vx = 0;
      agent.vy = 0;
      return;
    }
    const inp = state.mp.remoteInputs[agent.remoteClientId];
    if (!inp) {
      agent.vx = 0;
      agent.vy = 0;
      return;
    }
    if (typeof inp.ang === 'number') agent.aimAngle = inp.ang;
    if (state.phase === 'HIDE' && agent.faction === 'CRIMINAL') {
      agent.vx = 0;
      agent.vy = 0;
      return;
    }
    let ix = Number(inp.ix) || 0;
    let iy = Number(inp.iy) || 0;
    const f = C.FACTIONS[agent.faction];
    agent.crouching = !!inp.cr;
    agent.sprinting = !!inp.sp && agent.stamina > 8 && !agent.crouching && (ix !== 0 || iy !== 0);
    if (ix !== 0 || iy !== 0) {
      const len = Math.hypot(ix, iy);
      const mult = agent.sprinting ? f.sprintMult : (agent.crouching ? f.crouchMult : 1.0);
      const spd = f.speed * mult;
      agent.vx = (ix / len) * spd;
      agent.vy = (iy / len) * spd;
      E.moveWithCollision(agent, agent.vx * dt, agent.vy * dt, state.gameMap);
      agent.walkCycle += dt * spd * 3.1;
      agent.stepDistAccum += spd * dt;
      if (agent.stepDistAccum > (agent.sprinting ? 1.15 : 1.75) && !agent.crouching) {
        agent.stepDistAccum = 0;
        if (agent.sprinting) addRipple(agent.x, agent.y, 4.6, '#cbd5e1', agent.team, 'STEP');
      }
    } else {
      agent.vx = 0;
      agent.vy = 0;
    }
    if (inp.fire && f.weapon) {
      tryFire(agent);
    }
  }

  function startMultiHostMatch(room) {
    minimapAccum = 1;
    const players = Array.isArray(room.players) ? room.players : [];
    const fillBots = !!room.fillBots;
    if (!fillBots && players.length < 2) {
      showMpFeedback(mpLobbyFeedback, 'Il faut au moins 2 joueurs connectés quand les bots IA sont désactivés.', false);
      return;
    }
    selectedPacingKey = room.pacing || selectedPacingKey;
    const pacing = C.PACINGS[selectedPacingKey];
    const assignments = {};
    const playerSkins = {};
    for (let i = 0; i < players.length; i++) playerSkins[players[i].id] = players[i].skins || {};

    if (selectedGameVariant === 'SIEGE') {
      if (players.length === 1) {
        selectedRole = selectedSiegeRole === 'RANDOM' ? (Math.random() < 0.5 ? 'RAID' : 'CRIMINAL') : selectedSiegeRole;
        assignments[players[0].id] = selectedRole;
      } else {
        const shuffled = players.slice().sort(function () { return Math.random() - 0.5; });
        const raidCount = Math.max(1, Math.min(shuffled.length - 1, Math.ceil(shuffled.length * 0.5)));
        for (let i = 0; i < shuffled.length; i++) assignments[shuffled[i].id] = i < raidCount ? 'RAID' : 'CRIMINAL';
        selectedRole = assignments[MP.getState().clientId] || 'RAID';
      }
      MP.startRoom(assignments, selectedPacingKey, fillBots).then(function (res) {
        if (!res || !res.ok) { showMpFeedback(mpLobbyFeedback, (res && res.error) || 'Impossible de lancer le salon.', false); return; }
        stopMpLobbyPoll();
        multiLobbyOverlay.classList.add('hidden');
        startSiegeMatch(selectedRole, {
          isHost: true,
          mapId: GM.getMapIdBySeed(res.room.startSeed),
          players: players,
          assignments: assignments,
          myCid: MP.getState().clientId,
          fillBots: fillBots,
          mpState: {
            mode: 'HOST', roomCode: res.room.code, fillBots: fillBots,
            seq: 0, eventLog: [], remoteInputs: {}, playerSkins: playerSkins
          }
        });
      });
      return;
    }

    if (players.length === 1) {
      const draw = P_CAT.drawStartingRole();
      assignments[players[0].id] = draw.role;
      selectedRole = draw.role;
    } else {
      const shuffled = players.slice().sort(function () { return Math.random() - 0.5; });
      const crimCount = Math.max(1, Math.min(shuffled.length - 1, Math.round(shuffled.length * 0.3)));
      for (let i = 0; i < shuffled.length; i++) {
        assignments[shuffled[i].id] = i < crimCount ? 'CRIMINAL' : 'SURVIVOR';
      }
      selectedRole = assignments[MP.getState().clientId] || 'SURVIVOR';
    }

    MP.startRoom(assignments, selectedPacingKey, fillBots).then(function (res) {
      if (!res || !res.ok) {
        showMpFeedback(mpLobbyFeedback, (res && res.error) || 'Impossible de lancer le salon.', false);
        return;
      }
      stopMpLobbyPoll();
      multiLobbyOverlay.classList.add('hidden');
      A.unlock();
      M.init();
      M.setPhase('HIDE');
      E.resetIds();
      updateProfileUI();

      const mapId = GM.getMapIdBySeed(res.room.startSeed);
      const gameMap = GM.createMap(mapId);
      syncMapUI(gameMap);
      const vc = (gameMap.cinematics && gameMap.cinematics.criminalVan) || { startX: 50.2, startY: 20.6, headingStart: -Math.PI * 0.5 };
      wrapMapLoggingForHost(gameMap);
      killFeed.innerHTML = '';

      state = {
        mode: 'PLAYING',
        pacing: pacing,
        gameMap: gameMap,
        camera: { x: 27, y: 27, zoom: 1.34 },
        time: 0,
        matchTime: 0,
        phase: 'HIDE',
        phaseIndex: 0,
        policeDeployed: false,
        insurgentsDeployed: false,
        raidDeployed: false,
        policeTickets: C.COUNTS.policeReinforceTickets,
        raidTickets: C.COUNTS.raidReinforceTickets,
        insurgentTickets: 2,
        agents: [],
        bullets: [],
        throwables: [],
        smokes: [],
        ripples: [],
        particles: [],
        pings: [],
        deadGoodQueue: [],
        deadBadQueue: [],
        nameCounters: {},
        player: null,
        viewer: null,
        spectateId: null,
        specSpeed: 1,
        flashAlpha: 0,
        goreAlpha: 0,
        deathCamTimer: 0,
        deathPos: null,
        screenShake: 0,
        heartbeatTimer: 0,
        bannerTimer: 0,
        lastKillerName: null,
        lastHideTick: 0,
        dryFireCooldown: 0,
        vanEngineTimer: 0,
        vanExhaustTimer: 0,
        vanSkidTimer: 0,
        vanBraked: false,
        vanEngineStarted: false,
        vanDoorsSoundPlayed: false,
        vanFlarePopped: false,
        vanPrevX: vc.startX,
        vanPrevY: vc.startY,
        arrivalCut: null,
        mouse: mouse,
        mp: {
          mode: 'HOST',
          roomCode: res.room.code,
          fillBots: fillBots,
          seq: 0,
          eventLog: [],
          remoteInputs: {},
          playerSkins: playerSkins
        },
        stats: {
          playerKills: 0,
          playerDeaths: 0,
          survivorsFound: 0,
          totalKillsGood: 0,
          totalKillsBad: 0,
          highestRole: selectedRole
        }
      };

      markerHunt.style.left = (pacing.hideEnd / pacing.matchDuration * 100).toFixed(1) + '%';
      markerPolice.style.left = (pacing.policeTime / pacing.matchDuration * 100).toFixed(1) + '%';
      markerInsurgent.style.left = (pacing.insurgentTime / pacing.matchDuration * 100).toFixed(1) + '%';
      markerRaid.style.left = (pacing.raidTime / pacing.matchDuration * 100).toFixed(1) + '%';
      markerHunt.classList.remove('reached');
      markerPolice.classList.remove('reached');
      markerInsurgent.classList.remove('reached');
      markerRaid.classList.remove('reached');

      // Fourgon Criminels
      const cvan = gameMap.criminalVan;
      if (cvan) {
        cvan.x = vc.startX; cvan.y = vc.startY; cvan.heading = vc.headingStart;
        cvan.solid = false; cvan.moving = true; cvan.braking = false; cvan.drifting = false;
        cvan.doorsOpen = false; cvan.hazardsOn = false; cvan.headlightsOn = true; cvan.interiorLight = 0;
        cvan.doorAngle = 0; cvan.steerAngle = 0; cvan.wheelSpin = 0; cvan.pitch = 0; cvan.roll = 0;
      }

      const myCid = MP.getState().clientId;
      let survIdx = 0;
      let crimIdx = 0;

      // Créer tous les joueurs humains
      for (let i = 0; i < players.length; i++) {
        const pl = players[i];
        const role = assignments[pl.id] || 'SURVIVOR';
        const isLocal = pl.id === myCid;
        const skin = (pl.skins && pl.skins[role]) || null;
        if (role === 'SURVIVOR') {
          const sp = pickSpawn('SURVIVOR', survIdx++);
          const ag = E.createAgent({
            faction: 'SURVIVOR',
            name: pl.pseudo,
            x: sp.x, y: sp.y,
            isPlayer: isLocal,
            isRemoteHuman: !isLocal,
            remoteClientId: isLocal ? null : pl.id,
            skinId: isLocal ? P_CAT.getEquippedSkinId('SURVIVOR') : skin
          });
          state.agents.push(ag);
          if (isLocal) state.player = ag;
        } else {
          const sp = cvan ? { x: cvan.x, y: cvan.y } : pickSpawn('CRIMINAL', crimIdx);
          const ag = E.createAgent({
            faction: 'CRIMINAL',
            name: pl.pseudo,
            x: sp.x, y: sp.y,
            aimAngle: Math.PI * 0.78,
            isPlayer: isLocal,
            isRemoteHuman: !isLocal,
            remoteClientId: isLocal ? null : pl.id,
            skinId: isLocal ? P_CAT.getEquippedSkinId('CRIMINAL') : skin
          });
          ag.inVan = true;
          ag.deploying = false;
          ag.deployOrder = crimIdx++;
          ag.jumpZ = 0;
          state.agents.push(ag);
          if (isLocal) state.player = ag;
        }
      }

      // Compléter avec des bots IA imprévisibles si fillBots actif
      if (fillBots) {
        while (survIdx < C.COUNTS.survivors) {
          const sp = pickSpawn('SURVIVOR', survIdx++);
          state.agents.push(E.createAgent({ faction: 'SURVIVOR', name: takeName('SURVIVOR'), x: sp.x, y: sp.y }));
        }
        while (crimIdx < C.COUNTS.criminals) {
          const sp = cvan ? { x: cvan.x, y: cvan.y } : pickSpawn('CRIMINAL', crimIdx);
          const ag = E.createAgent({ faction: 'CRIMINAL', name: takeName('CRIMINAL'), x: sp.x, y: sp.y, aimAngle: Math.PI * 0.78 });
          ag.inVan = true;
          ag.deploying = false;
          ag.deployOrder = crimIdx++;
          ag.jumpZ = 0;
          state.agents.push(ag);
        }
      }

      state.viewer = state.player || state.agents[0];
      if (state.viewer) {
        state.camera.x = state.viewer.x;
        state.camera.y = state.viewer.y;
      }
      speedToggleBtn.textContent = 'Vitesse x1';
      IC.setIconText(mpHudBadge, 'globe', 'MULTI · ' + res.room.code + ' (HÔTE)', 12);
      mpHudBadge.classList.remove('hidden');

      menuOverlay.classList.add('hidden');
      pauseOverlay.classList.add('hidden');
      endOverlay.classList.add('hidden');
      hud.classList.remove('hidden');

      showBanner(
        selectedRole === 'SURVIVOR' ? 'MULTI : VOUS ÊTES SURVIVANT' : 'MULTI : VOUS ÊTES CRIMINEL',
        gameMap.name + ' · Salon ' + res.room.code + ' · ' + players.length + ' joueur(s)' + (fillBots ? ' + IA imprévisible' : ' (100 % humains)'),
        selectedRole === 'SURVIVOR' ? 'hide' : 'hunt',
        4.8
      );
      pushFeed('Partie multijoueur lancée sur ' + gameMap.name + ' (salon ' + res.room.code + ') !', selectedRole);
      MP.syncHost(buildHostSnapshot(), onHostReceivedInputs, true);
    });
  }

  function startMultiClientMatch(room) {
    minimapAccum = 1;
    multiLobbyOverlay.classList.add('hidden');
    A.unlock();
    M.init();
    M.setPhase('HIDE');
    selectedPacingKey = room.pacing || 'standard';
    const pacing = C.PACINGS[selectedPacingKey];
    const myCid = MP.getState().clientId;
    selectedRole = (room.roleAssignments && room.roleAssignments[myCid]) || 'SURVIVOR';
    const mapId = GM.getMapIdBySeed(room.startSeed);
    const gameMap = GM.createMap(mapId);
    syncMapUI(gameMap);
    killFeed.innerHTML = '';

    state = {
      mode: 'PLAYING',
      pacing: pacing,
      gameMap: gameMap,
      camera: { x: 27, y: 27, zoom: 1.34 },
      time: 0,
      matchTime: 0,
      phase: 'HIDE',
      phaseIndex: 0,
      agents: [],
      bullets: [],
      throwables: [],
      smokes: [],
      ripples: [],
      particles: [],
      pings: [],
      deadGoodQueue: [],
      deadBadQueue: [],
      nameCounters: {},
      player: null,
      viewer: null,
      spectateId: null,
      specSpeed: 1,
      flashAlpha: 0,
      goreAlpha: 0,
      deathCamTimer: 0,
      deathPos: null,
      screenShake: 0,
      heartbeatTimer: 0,
      bannerTimer: 0,
      lastKillerName: null,
      mouse: mouse,
      mp: {
        mode: 'CLIENT',
        roomCode: room.code,
        clientId: myCid,
        lastSeq: 0,
        targetAgents: {},
        endApplied: false
      },
      stats: {
        playerKills: 0,
        playerDeaths: 0,
        survivorsFound: 0,
        totalKillsGood: 0,
        totalKillsBad: 0,
        highestRole: selectedRole
      }
    };

    markerHunt.style.left = (pacing.hideEnd / pacing.matchDuration * 100).toFixed(1) + '%';
    markerPolice.style.left = (pacing.policeTime / pacing.matchDuration * 100).toFixed(1) + '%';
    markerInsurgent.style.left = (pacing.insurgentTime / pacing.matchDuration * 100).toFixed(1) + '%';
    markerRaid.style.left = (pacing.raidTime / pacing.matchDuration * 100).toFixed(1) + '%';
    markerHunt.classList.remove('reached');
    markerPolice.classList.remove('reached');
    markerInsurgent.classList.remove('reached');
    markerRaid.classList.remove('reached');

    IC.setIconText(mpHudBadge, 'globe', 'MULTI · ' + room.code, 12);
    mpHudBadge.classList.remove('hidden');
    menuOverlay.classList.add('hidden');
    pauseOverlay.classList.add('hidden');
    endOverlay.classList.add('hidden');
    hud.classList.remove('hidden');
    showBanner('CONNEXION AU SALON ' + room.code, 'Synchronisation avec l\'hôte…', 'hide', 3.0);
  }

  function applyClientSnapshot(snap, status) {
    if (!state || !state.mp || state.mp.mode !== 'CLIENT') return;
    if (!snap) return;

    if (snap.map && state.gameMap && state.gameMap.id !== snap.map) {
      state.gameMap = GM.createMap(snap.map);
      syncMapUI(state.gameMap);
    }
    if (snap.gv) {
      state.gameVariant = snap.gv;
      if (snap.gv === 'SIEGE' && state.gameMap && state.gameMap.siege && !state.extractionZone) {
        state.extractionZone = state.gameMap.siege.extractionZone;
        if (!state.barricades && state.gameMap.siege.barricadeSlots) {
          state.barricades = state.gameMap.siege.barricadeSlots.map(function (s, i) {
            return {
              id: i + 1, x: s.x, y: s.y, orient: s.orient, exterior: !!s.exterior,
              tiles: s.tiles, built: false, hp: 0, maxHp: 110, breachTimer: 0, breachOwnerId: 0
            };
          });
        }
      }
    }
    if (Array.isArray(snap.ba) && state.barricades) {
      for (let i = 0; i < snap.ba.length; i++) {
        const sb = snap.ba[i];
        const bar = state.barricades[i];
        if (!bar || bar.id !== sb[0]) continue;
        const wasBuilt = bar.built;
        bar.built = !!sb[1];
        bar.hp = sb[2];
        bar.breachTimer = sb[3];
        if (wasBuilt !== bar.built) state.gameMap.setBarricadeTiles(bar, bar.built);
      }
    }
    if (typeof snap.hx === 'number') state.hostagesExtracted = snap.hx;
    if (Array.isArray(snap.ho)) {
      state.hostages = snap.ho.map(function (sh) {
        return {
          id: sh.id, name: sh.n, x: sh.x, y: sh.y, state: sh.st,
          escortId: sh.es || null, speechBubble: sh.sb || null, speechTimer: sh.sb ? 1.5 : 0,
          outfitColor: '#f59e0b', walkCycle: 0
        };
      });
    }
    state.heliCut = snap.he ? {
      heli: { x: snap.he.x, y: snap.he.y, z: snap.he.z, pitch: snap.he.pi, ropesDeployed: !!snap.he.rd, ropes: snap.he.ro || [] }
    } : null;
    state.matchTime = snap.mt || 0;
    state.phase = snap.ph || state.phase;
    state.phaseIndex = snap.pi || 0;
    state.arrivalCut = snap.ac ? { active: true } : null;
    if (state.phaseIndex >= 1) markerHunt.classList.add('reached');
    if (state.phaseIndex >= 2) markerPolice.classList.add('reached');
    if (state.phaseIndex >= 3) markerInsurgent.classList.add('reached');
    if (state.phaseIndex >= 4) markerRaid.classList.add('reached');
    if (snap.ve) {
      applyVehicleSnap(state.gameMap.criminalVan, snap.ve.cv);
      applyVehicleSnap(state.gameMap.policeCar1, snap.ve.p1);
      applyVehicleSnap(state.gameMap.policeCar2, snap.ve.p2);
      applyVehicleSnap(state.gameMap.insurgentTruck, snap.ve.it);
      applyVehicleSnap(state.gameMap.raidVan, snap.ve.rv);
    }

    // Reconstruire/mettre à jour les cibles d'interpolation des agents
    const myCid = state.mp.clientId;
    const seen = {};
    const snapAgents = Array.isArray(snap.ag) ? snap.ag : [];
    for (let i = 0; i < snapAgents.length; i++) {
      const sa = snapAgents[i];
      seen[sa.id] = true;
      state.mp.targetAgents[sa.id] = { x: sa.x, y: sa.y, ang: sa.ang };
      let ag = state.agents.find(function (a) { return a.id === sa.id; });
      const isMe = !!(sa.cid && sa.cid === myCid);
      if (!ag) {
        ag = E.createAgent({ faction: sa.f, name: sa.n, x: sa.x, y: sa.y, isPlayer: isMe, skinId: sa.sk });
        ag.id = sa.id;
        state.agents.push(ag);
      }
      ag.name = sa.n;
      ag.faction = sa.f;
      ag.team = C.FACTIONS[sa.f].team;
      ag.isPlayer = isMe;
      ag.alive = !!sa.al;
      ag.hp = sa.hp;
      ag.maxHp = sa.mhp;
      ag.armor = sa.ar;
      ag.maxArmor = sa.mar;
      ag.stamina = sa.stm;
      ag.crouching = !!sa.cr;
      ag.sprinting = !!sa.sp;
      ag.vx = sa.vx;
      ag.vy = sa.vy;
      ag.hiddenIn = sa.hid ? (state.gameMap.hidingSpots.find(function (s) { return s.id === sa.hid; }) || null) : null;
      ag.inVan = !!sa.iv;
      ag.rappelZ = sa.rz || 0;
      ag.escortingHostageId = sa.eh || null;
      ag.ammo = sa.am;
      ag.magSize = sa.mam;
      ag.reloading = !!sa.rl;
      ag.reloadTimer = sa.rt;
      ag.abilityCooldown = sa.ac;
      ag.muzzleFlashTimer = sa.mf ? 0.07 : 0;
      ag.hurtFlashTimer = sa.hf ? 0.14 : 0;
      ag.flashTimer = sa.fl ? 0.4 : 0;
      ag.jumpZ = sa.jz;
      ag.walkCycle = sa.wc;
      ag.skinId = sa.sk;
      if (sa.oc) ag.outfitColor = sa.oc;
      ag.speechBubble = sa.sb;
      ag.speechTimer = sa.sb ? 0.4 : 0;
      ag.kills = sa.k || 0;
      if (Math.hypot(ag.x - sa.x, ag.y - sa.y) > 2.8) {
        ag.x = sa.x; ag.y = sa.y;
      }
      if (isMe) {
        state.player = ag;
        state.stats.playerKills = ag.kills;
        state.stats.highestRole = ag.faction;
      }
    }
    state.agents = state.agents.filter(function (a) { return !!seen[a.id]; });

    // Projectiles, grenades & fumées
    state.bullets = (snap.bl || []).map(function (b) {
      return { prevX: b[0], prevY: b[1], x: b[2], y: b[3], faction: b[4] };
    });
    state.throwables = (snap.th || []).map(function (th) {
      return { type: th[0], x: th[1], y: th[2], z: th[3] };
    });
    state.smokes = (snap.sm || []).map(function (sm) {
      return { x: sm[0], y: sm[1], radius: sm[2], life: sm[3], maxLife: 11.5, seed: sm[4] };
    });

    // Rejeu des événements (sang, cadavres, killFeed, bannières, sons, fin)
    const evs = Array.isArray(snap.ev) ? snap.ev : [];
    for (let i = 0; i < evs.length; i++) {
      const ev = evs[i];
      if (!ev || ev.seq <= state.mp.lastSeq) continue;
      state.mp.lastSeq = ev.seq;
      if (ev.t === 'DECAL') state.gameMap.addDecal(ev.dt, ev.x, ev.y, ev.a, ev.sc, ev.c);
      else if (ev.t === 'CORPSE' && ev.co) state.gameMap.addCorpse(ev.co);
      else if (ev.t === 'WBLOOD') state.gameMap.addWallBlood(ev.tx, ev.ty, ev.side, ev.z, ev.sc);
      else if (ev.t === 'FEED') pushFeed(ev.text, ev.f);
      else if (ev.t === 'BANNER') showBanner(ev.title, ev.sub, ev.kind, ev.d);
      else if (ev.t === 'SFX') {
        if (ev.s === 'SIREN') A.playPoliceSiren();
        else if (ev.s === 'INSURGENT') A.playInsurgentAlert();
        else if (ev.s === 'RAID') A.playRaidDeploy();
        else if (ev.s === 'HUNT') A.playHuntStart();
        else if (ev.s === 'GUN' && state.viewer) {
          const d = Math.hypot(ev.x - state.viewer.x, ev.y - state.viewer.y);
          if (d < 18) A.playGunshot(ev.f, 1 - d / 19);
        } else if (ev.s === 'DEATH' && state.viewer) {
          const d = Math.hypot(ev.x - state.viewer.x, ev.y - state.viewer.y);
          if (d < 16 || ev.cid === state.mp.clientId) A.playDeathGore(ev.cid === state.mp.clientId);
        }
      } else if (ev.t === 'END' && !state.mp.endApplied) {
        state.mp.endApplied = true;
        endMatch(!!ev.won, ev.title, ev.sub);
      }
    }
    if (status === 'WAITING' && state.mode === 'PLAYING' && !state.mp.endApplied) {
      state.mp.endApplied = true;
      endMatch(true, 'RETOUR AU SALON', 'L\'hôte a terminé la partie.');
    }
  }

  function updateClientSimulation(dt) {
    // Interpolation fluide 60 FPS des positions / angles reçus de l'hôte
    const tMap = state.mp.targetAgents;
    for (let i = 0; i < state.agents.length; i++) {
      const a = state.agents[i];
      const tgt = tMap[a.id];
      if (!tgt) continue;
      a.x += (tgt.x - a.x) * Math.min(1, dt * 14);
      a.y += (tgt.y - a.y) * Math.min(1, dt * 14);
      if (!a.isPlayer) {
        a.aimAngle = tgt.ang;
      }
    }
    for (let i = 0; i < state.gameMap.corpses.length; i++) {
      const co = state.gameMap.corpses[i];
      if (co.poolRadius < co.maxPoolRadius) {
        co.poolRadius = Math.min(co.maxPoolRadius, co.poolRadius + dt * 0.32);
      }
    }

    const p = state.player;
    let ix = 0, iy = 0;
    if (p && p.alive) {
      const prompt = findNearestInteractable(p);
      if (prompt) {
        interactPrompt.textContent = prompt.label;
        interactPrompt.classList.remove('hidden');
      } else {
        interactPrompt.classList.add('hidden');
      }
      const mw = getMouseWorld();
      p.aimAngle = Math.atan2(mw.y - p.y, mw.x - p.x);
      if (keys.KeyW || keys.ArrowUp) { ix -= 1; iy -= 1; }
      if (keys.KeyS || keys.ArrowDown) { ix += 1; iy += 1; }
      if (keys.KeyA || keys.ArrowLeft) { ix -= 1; iy += 1; }
      if (keys.KeyD || keys.ArrowRight) { ix += 1; iy -= 1; }
      state.viewer = p;
      const cl = clampCamera(
        p.x + Math.max(-1.6, Math.min(1.6, (mw.x - p.x) * 0.18)),
        p.y + Math.max(-1.6, Math.min(1.6, (mw.y - p.y) * 0.18))
      );
      state.camera.x += (cl.x - state.camera.x) * Math.min(1, dt * 7);
      state.camera.y += (cl.y - state.camera.y) * Math.min(1, dt * 7);
    } else {
      interactPrompt.classList.add('hidden');
      const aliveList = state.agents.filter(function (a) { return a.alive; });
      if (aliveList.length > 0) {
        const tgt = aliveList.find(function (a) { return a.id === state.spectateId; }) || aliveList[0];
        state.spectateId = tgt.id;
        state.viewer = tgt;
        const cl = clampCamera(tgt.x, tgt.y);
        state.camera.x += (cl.x - state.camera.x) * Math.min(1, dt * 5);
        state.camera.y += (cl.y - state.camera.y) * Math.min(1, dt * 5);
      }
    }

    MP.syncClient({
      ix: ix,
      iy: iy,
      sp: !!(keys.ShiftLeft || keys.ShiftRight),
      cr: !!(keys.ControlLeft || keys.ControlRight || keys.KeyC),
      fire: !!mouse.down,
      ang: p ? +p.aimAngle.toFixed(2) : 0
    }, applyClientSnapshot);
  }

  // Écouteurs UI Multijoueur
  modeSoloBtn.addEventListener('click', function () { A.unlock(); A.playUiClick(); setGameMode('SOLO'); });
  modeMultiBtn.addEventListener('click', function () { A.unlock(); A.playUiClick(); setGameMode('MULTI'); });
  mpRefreshRoomsBtn.addEventListener('click', function () { A.playUiClick(); refreshMpRoomsList(); });
  mpCreateBtn.addEventListener('click', function () {
    A.unlock();
    A.playUiClick();
    mpCreateBtn.disabled = true;
    MP.createRoom(P_CAT.getPseudo(), mpPacingSelect.value, mpFillBotsCheck.checked, getLocalEquippedSkins()).then(function (data) {
      mpCreateBtn.disabled = false;
      if (!data || !data.ok) {
        showMpFeedback(mpMenuFeedback, (data && data.error) || 'Création impossible.', false);
        return;
      }
      openMultiLobby(data.room);
    });
  });
  mpJoinCodeBtn.addEventListener('click', function () { handleJoinMpRoom(mpJoinCodeInput.value); });
  mpJoinCodeInput.addEventListener('keydown', function (e) {
    if (e.key === 'Enter') { e.preventDefault(); handleJoinMpRoom(mpJoinCodeInput.value); }
  });
  mpCopyCodeBtn.addEventListener('click', function () {
    const code = mpLobbyCode.textContent;
    if (navigator.clipboard && code && code !== '----') {
      navigator.clipboard.writeText(code).catch(function () {});
    }
    IC.setIconText(mpCopyCodeBtn, 'check', 'Copié', 13);
    setTimeout(function () { IC.setIconText(mpCopyCodeBtn, 'copy', 'Copier', 13); }, 1400);
  });
  mpLobbyPacing.addEventListener('change', function () {
    if (!MP.isHostClient()) return;
    MP.updateConfig(mpLobbyPacing.value, mpLobbyBotsCheck.checked).then(function (d) {
      if (d && d.ok && d.room) renderMultiLobby(d.room);
    });
  });
  mpLobbyBotsCheck.addEventListener('change', function () {
    if (!MP.isHostClient()) return;
    MP.updateConfig(mpLobbyPacing.value, mpLobbyBotsCheck.checked).then(function (d) {
      if (d && d.ok && d.room) renderMultiLobby(d.room);
    });
  });
  mpLeaveLobbyBtn.addEventListener('click', function () {
    A.playUiClick();
    stopMpLobbyPoll();
    MP.leaveRoom();
    multiLobbyOverlay.classList.add('hidden');
    menuOverlay.classList.remove('hidden');
    refreshMpRoomsList();
  });
  mpStartMatchBtn.addEventListener('click', function () {
    A.unlock();
    A.playUiClick();
    if (!MP.isHostClient() || !mpLastRoomSnapshot) return;
    startMultiHostMatch(mpLastRoomSnapshot);
  });

  applySettingsUI();
  updateProfileUI();
  ACC.restoreSession().then(function (res) {
    if (res && res.ok) {
      P_CAT.applyAccountProfile(res.pseudo, res.profile);
      updateProfileUI();
      refreshFriendsBadge();
    }
  });
  initMenuWorld();
  requestAnimationFrame(loop);
})();
