window.Traque = window.Traque || {};

(function () {
  const SYNC_INTERVAL_MS = 65;

  let roomCode = null;
  let clientId = null;
  let isHost = false;
  let status = null; // null | 'WAITING' | 'PLAYING'
  let players = [];
  let pacing = 'standard';
  let fillBots = true;
  let roleAssignments = {};
  let inFlight = false;
  let lastSyncAt = 0;
  let pendingClientEvents = [];

  function applyRoom(room) {
    if (!room) return;
    roomCode = room.code || roomCode;
    status = room.status || status;
    pacing = room.pacing || pacing;
    fillBots = typeof room.fillBots === 'boolean' ? room.fillBots : fillBots;
    roleAssignments = room.roleAssignments || {};
    if (Array.isArray(room.players)) {
      players = room.players;
      for (let i = 0; i < players.length; i++) {
        if (players[i].id === clientId) {
          isHost = !!players[i].isHost;
        }
      }
    }
  }

  function reset() {
    roomCode = null;
    clientId = null;
    isHost = false;
    status = null;
    players = [];
    roleAssignments = {};
    inFlight = false;
    lastSyncAt = 0;
    pendingClientEvents = [];
  }

  function listRooms() {
    return fetch('/api/mp/rooms', { cache: 'no-store' })
      .then(function (r) { return r.json(); })
      .catch(function () { return { ok: false, error: 'Serveur multijoueur indisponible.', rooms: [] }; });
  }

  function createRoom(pseudo, pacingKey, fillBotsFlag, skins) {
    return fetch('/api/mp/create', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        pseudo: pseudo || 'Joueur',
        pacing: pacingKey || 'standard',
        fillBots: fillBotsFlag !== false,
        skins: skins || {}
      })
    })
      .then(function (r) { return r.json(); })
      .then(function (data) {
        if (data && data.ok) {
          roomCode = data.code;
          clientId = data.clientId;
          isHost = true;
          pendingClientEvents = [];
          applyRoom(data.room);
        }
        return data;
      })
      .catch(function () { return { ok: false, error: 'Impossible de contacter le serveur.' }; });
  }

  function joinRoom(code, pseudo, skins) {
    return fetch('/api/mp/join', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        code: (code || '').trim().toUpperCase(),
        pseudo: pseudo || 'Joueur',
        skins: skins || {}
      })
    })
      .then(function (r) { return r.json(); })
      .then(function (data) {
        if (data && data.ok) {
          roomCode = data.code;
          clientId = data.clientId;
          isHost = false;
          pendingClientEvents = [];
          applyRoom(data.room);
        }
        return data;
      })
      .catch(function () { return { ok: false, error: 'Impossible de contacter le serveur.' }; });
  }

  function leaveRoom() {
    if (!roomCode || !clientId) {
      reset();
      return Promise.resolve({ ok: true });
    }
    const payload = { code: roomCode, clientId: clientId };
    reset();
    return fetch('/api/mp/leave', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    })
      .then(function (r) { return r.json(); })
      .catch(function () { return { ok: false }; });
  }

  function pollRoom() {
    if (!roomCode || !clientId) return Promise.resolve({ ok: false, error: 'Aucun salon actif.' });
    const url = '/api/mp/room?code=' + encodeURIComponent(roomCode) + '&cid=' + encodeURIComponent(clientId);
    return fetch(url, { cache: 'no-store' })
      .then(function (r) { return r.json(); })
      .then(function (data) {
        if (data && data.ok && data.room) applyRoom(data.room);
        return data;
      })
      .catch(function () { return { ok: false, error: 'Connexion perdue.' }; });
  }

  function updateConfig(pacingKey, fillBotsFlag) {
    if (!roomCode || !clientId || !isHost) return Promise.resolve({ ok: false });
    return fetch('/api/mp/config', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        code: roomCode,
        clientId: clientId,
        pacing: pacingKey,
        fillBots: !!fillBotsFlag
      })
    })
      .then(function (r) { return r.json(); })
      .then(function (data) {
        if (data && data.ok && data.room) applyRoom(data.room);
        return data;
      })
      .catch(function () { return { ok: false }; });
  }

  function startRoom(assignments, pacingKey, fillBotsFlag) {
    if (!roomCode || !clientId || !isHost) return Promise.resolve({ ok: false });
    return fetch('/api/mp/start', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        code: roomCode,
        clientId: clientId,
        pacing: pacingKey,
        fillBots: !!fillBotsFlag,
        roleAssignments: assignments || {}
      })
    })
      .then(function (r) { return r.json(); })
      .then(function (data) {
        if (data && data.ok && data.room) applyRoom(data.room);
        return data;
      })
      .catch(function () { return { ok: false, error: 'Erreur lors du lancement.' }; });
  }

  function endMatchSync() {
    if (!roomCode || !clientId || !isHost) return Promise.resolve({ ok: false });
    return fetch('/api/mp/end', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code: roomCode, clientId: clientId })
    })
      .then(function (r) { return r.json(); })
      .then(function (data) {
        if (data && data.ok) status = 'WAITING';
        return data;
      })
      .catch(function () { return { ok: false }; });
  }

  function queueClientEvent(ev) {
    if (!ev) return;
    if (pendingClientEvents.length < 24) {
      pendingClientEvents.push(ev);
    }
  }

  function syncHost(snapshotObj, onInputsCallback, force) {
    if (!roomCode || !clientId || !isHost) return;
    const now = performance.now();
    if (!force && (inFlight || now - lastSyncAt < SYNC_INTERVAL_MS)) return;
    inFlight = true;
    lastSyncAt = now;
    const url = '/api/mp/host-sync?code=' + encodeURIComponent(roomCode) + '&cid=' + encodeURIComponent(clientId);
    fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(snapshotObj)
    })
      .then(function (r) { return r.json(); })
      .then(function (data) {
        if (data && data.ok) {
          if (Array.isArray(data.players)) players = data.players;
          if (onInputsCallback) onInputsCallback(data.inputs || {}, data.events || [], data.players || []);
        }
      })
      .catch(function () {})
      .then(function () { inFlight = false; });
  }

  function syncClient(inputObj, onSnapshotCallback, force) {
    if (!roomCode || !clientId || isHost) return;
    const now = performance.now();
    if (!force && (inFlight || now - lastSyncAt < SYNC_INTERVAL_MS)) return;
    inFlight = true;
    lastSyncAt = now;
    const eventsToSend = pendingClientEvents;
    pendingClientEvents = [];
    const url = '/api/mp/client-sync?code=' + encodeURIComponent(roomCode) + '&cid=' + encodeURIComponent(clientId);
    fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ input: inputObj || {}, events: eventsToSend })
    })
      .then(function (r) { return r.json(); })
      .then(function (data) {
        if (data && data.ok) {
          if (Array.isArray(data.players)) players = data.players;
          status = data.status || status;
          if (onSnapshotCallback) onSnapshotCallback(data.snapshot, data.status, data.players || []);
        }
      })
      .catch(function () {})
      .then(function () { inFlight = false; });
  }

  function getState() {
    return {
      roomCode: roomCode,
      clientId: clientId,
      isHost: isHost,
      status: status,
      players: players,
      pacing: pacing,
      fillBots: fillBots,
      roleAssignments: roleAssignments
    };
  }

  function isActive() {
    return !!(roomCode && clientId);
  }

  function isHostClient() {
    return !!(roomCode && clientId && isHost);
  }

  window.Traque.Multiplayer = {
    listRooms: listRooms,
    createRoom: createRoom,
    joinRoom: joinRoom,
    leaveRoom: leaveRoom,
    pollRoom: pollRoom,
    updateConfig: updateConfig,
    startRoom: startRoom,
    endMatchSync: endMatchSync,
    queueClientEvent: queueClientEvent,
    syncHost: syncHost,
    syncClient: syncClient,
    getState: getState,
    isActive: isActive,
    isHostClient: isHostClient,
    reset: reset
  };
})();
