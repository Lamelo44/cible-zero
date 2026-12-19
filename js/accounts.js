window.Traque = window.Traque || {};

(function () {
  const SESSION_KEY = 'traque_raid_session_v1';
  const LOCAL_DB_KEY = 'traque_raid_local_accounts_v1';

  let onlineServer = window.location.protocol === 'http:' || window.location.protocol === 'https:';
  let session = loadSession(); // { pseudo, token, online }
  let saveTimer = null;

  function loadSession() {
    try {
      const raw = window.localStorage && window.localStorage.getItem(SESSION_KEY);
      if (!raw) return null;
      const p = JSON.parse(raw);
      if (p && p.pseudo && p.token) return p;
      return null;
    } catch (e) {
      return null;
    }
  }

  function saveSession(s) {
    session = s;
    try {
      if (!window.localStorage) return;
      if (s) window.localStorage.setItem(SESSION_KEY, JSON.stringify(s));
      else window.localStorage.removeItem(SESSION_KEY);
    } catch (e) {}
  }

  function loadLocalDb() {
    try {
      const raw = window.localStorage && window.localStorage.getItem(LOCAL_DB_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch (e) {
      return {};
    }
  }

  function saveLocalDb(db) {
    try {
      if (window.localStorage) window.localStorage.setItem(LOCAL_DB_KEY, JSON.stringify(db));
    } catch (e) {}
  }

  function validatePseudo(raw) {
    const clean = String(raw || '').replace(/\s+/g, ' ').trim();
    if (clean.length < 3) return { valid: false, clean: clean, reason: '3 caractères minimum.' };
    if (clean.length > 18) return { valid: false, clean: clean, reason: '18 caractères maximum.' };
    if (!/^[A-Za-z0-9_\- ]+$/.test(clean)) return { valid: false, clean: clean, reason: 'Lettres, chiffres, espaces, _ et - uniquement.' };
    return { valid: true, clean: clean };
  }

  function simpleHash(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h += (h << 1) + (h << 4) + (h << 7) + (h << 8) + (h << 24);
    }
    return (h >>> 0).toString(16);
  }

  function apiFetch(url, opts) {
    return fetch(url, opts).then(function (res) {
      return res.json().catch(function () { return {}; }).then(function (data) {
        return { status: res.status, ok: res.ok, data: data };
      });
    });
  }

  function checkPseudo(pseudo) {
    const v = validatePseudo(pseudo);
    if (!v.valid) return Promise.resolve({ valid: false, available: false, reason: v.reason });
    if (onlineServer) {
      return apiFetch('/api/check-pseudo?pseudo=' + encodeURIComponent(v.clean), { method: 'GET' })
        .then(function (r) {
          if (r.ok && r.data && r.data.ok) return r.data;
          throw new Error('api_fail');
        })
        .catch(function () {
          onlineServer = false;
          const db = loadLocalDb();
          const avail = !db[v.clean.toLowerCase()];
          return { valid: true, available: avail, reason: avail ? 'Pseudo disponible (local) !' : 'Ce pseudo est déjà pris !' };
        });
    }
    const db = loadLocalDb();
    const avail = !db[v.clean.toLowerCase()];
    return Promise.resolve({ valid: true, available: avail, reason: avail ? 'Pseudo disponible (local) !' : 'Ce pseudo est déjà pris !' });
  }

  function register(pseudo, password, currentProfile) {
    const v = validatePseudo(pseudo);
    if (!v.valid) return Promise.resolve({ ok: false, error: v.reason });
    if (!password || password.length < 4) return Promise.resolve({ ok: false, error: 'Mot de passe : 4 caractères minimum.' });

    if (onlineServer) {
      return apiFetch('/api/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pseudo: v.clean, password: password, profile: currentProfile || null })
      }).then(function (r) {
        if (r.ok && r.data.ok) {
          saveSession({ pseudo: r.data.pseudo, token: r.data.token, online: true });
          return { ok: true, pseudo: r.data.pseudo, profile: r.data.profile };
        }
        return { ok: false, error: r.data.error || 'Inscription impossible.' };
      }).catch(function () {
        onlineServer = false;
        return registerLocal(v.clean, password, currentProfile);
      });
    }
    return Promise.resolve(registerLocal(v.clean, password, currentProfile));
  }

  function registerLocal(clean, password, currentProfile) {
    const db = loadLocalDb();
    const key = clean.toLowerCase();
    if (db[key]) return { ok: false, error: 'Ce pseudo est déjà pris !' };
    const salt = Math.random().toString(36).slice(2);
    const token = 'loc_' + Math.random().toString(36).slice(2);
    const prof = currentProfile ? Object.assign({}, currentProfile, { pseudo: clean }) : { pseudo: clean };
    db[key] = { pseudo: clean, salt: salt, hash: simpleHash(salt + ':' + password), token: token, profile: prof };
    saveLocalDb(db);
    saveSession({ pseudo: clean, token: token, online: false });
    return { ok: true, pseudo: clean, profile: prof };
  }

  function login(pseudo, password) {
    const clean = String(pseudo || '').replace(/\s+/g, ' ').trim();
    if (!clean || !password) return Promise.resolve({ ok: false, error: 'Pseudo et mot de passe requis.' });

    if (onlineServer) {
      return apiFetch('/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pseudo: clean, password: password })
      }).then(function (r) {
        if (r.ok && r.data.ok) {
          saveSession({ pseudo: r.data.pseudo, token: r.data.token, online: true });
          return { ok: true, pseudo: r.data.pseudo, profile: r.data.profile };
        }
        return { ok: false, error: r.data.error || 'Pseudo ou mot de passe incorrect.' };
      }).catch(function () {
        onlineServer = false;
        return loginLocal(clean, password);
      });
    }
    return Promise.resolve(loginLocal(clean, password));
  }

  function loginLocal(clean, password) {
    const db = loadLocalDb();
    const key = clean.toLowerCase();
    const acc = db[key];
    if (!acc || simpleHash(acc.salt + ':' + password) !== acc.hash) {
      return { ok: false, error: 'Pseudo ou mot de passe incorrect.' };
    }
    saveSession({ pseudo: acc.pseudo, token: acc.token, online: false });
    return { ok: true, pseudo: acc.pseudo, profile: acc.profile };
  }

  function restoreSession() {
    if (!session) return Promise.resolve(null);
    if (onlineServer && session.online) {
      return apiFetch('/api/session?pseudo=' + encodeURIComponent(session.pseudo) + '&token=' + encodeURIComponent(session.token), { method: 'GET' })
        .then(function (r) {
          if (r.ok && r.data.ok) {
            return { ok: true, pseudo: r.data.pseudo, profile: r.data.profile };
          }
          saveSession(null);
          return null;
        })
        .catch(function () {
          onlineServer = false;
          return null;
        });
    }
    const db = loadLocalDb();
    const acc = db[session.pseudo.toLowerCase()];
    if (acc && acc.token === session.token) {
      return Promise.resolve({ ok: true, pseudo: acc.pseudo, profile: acc.profile });
    }
    saveSession(null);
    return Promise.resolve(null);
  }

  function syncProfile(profile) {
    if (!session || !profile) return;
    if (saveTimer) clearTimeout(saveTimer);
    saveTimer = setTimeout(function () {
      if (!session) return;
      if (onlineServer && session.online) {
        apiFetch('/api/save', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ pseudo: session.pseudo, token: session.token, profile: profile })
        }).catch(function () {});
      } else {
        const db = loadLocalDb();
        const key = session.pseudo.toLowerCase();
        if (db[key]) {
          db[key].profile = Object.assign({}, profile, { pseudo: db[key].pseudo });
          saveLocalDb(db);
        }
      }
    }, 350);
  }

  function toArr(v) {
    if (Array.isArray(v)) return v;
    if (v === null || v === undefined || v === '') return [];
    return [v];
  }

  function ensureLocalSocial(acc) {
    if (!acc) return;
    if (!Array.isArray(acc.friends)) acc.friends = [];
    if (!Array.isArray(acc.incomingRequests)) acc.incomingRequests = [];
    if (!Array.isArray(acc.outgoingRequests)) acc.outgoingRequests = [];
  }

  function localSummary(acc) {
    const p = acc.profile || {};
    return { pseudo: acc.pseudo, level: p.level || 1, wins: p.wins || 0 };
  }

  function getFriendsDataLocal() {
    if (!session) return { ok: false, error: 'Non connecté.' };
    const db = loadLocalDb();
    const key = session.pseudo.toLowerCase();
    const acc = db[key];
    if (!acc) return { ok: false, error: 'Compte introuvable.' };
    ensureLocalSocial(acc);
    const friends = acc.friends.filter(function (k) { return !!db[k]; }).map(function (k) { return localSummary(db[k]); });
    const incoming = acc.incomingRequests.filter(function (k) { return !!db[k]; }).map(function (k) { return localSummary(db[k]); });
    const outgoing = acc.outgoingRequests.filter(function (k) { return !!db[k]; }).map(function (k) { return localSummary(db[k]); });
    const directory = Object.keys(db).filter(function (k) {
      return k !== key && acc.friends.indexOf(k) === -1 && acc.incomingRequests.indexOf(k) === -1 && acc.outgoingRequests.indexOf(k) === -1;
    }).slice(0, 12).map(function (k) { return localSummary(db[k]); });
    return { ok: true, friends: friends, incoming: incoming, outgoing: outgoing, directory: directory };
  }

  function getFriendsData() {
    if (!session) return Promise.resolve({ ok: false, error: 'Non connecté.', friends: [], incoming: [], outgoing: [], directory: [] });
    if (onlineServer && session.online) {
      return apiFetch('/api/friends?pseudo=' + encodeURIComponent(session.pseudo) + '&token=' + encodeURIComponent(session.token), { method: 'GET' })
        .then(function (r) {
          if (r.ok && r.data && r.data.ok) {
            return {
              ok: true,
              friends: toArr(r.data.friends),
              incoming: toArr(r.data.incoming),
              outgoing: toArr(r.data.outgoing),
              directory: toArr(r.data.directory)
            };
          }
          return { ok: false, error: (r.data && r.data.error) || 'Impossible de charger les amis.', friends: [], incoming: [], outgoing: [], directory: [] };
        })
        .catch(function () {
          return getFriendsDataLocal();
        });
    }
    return Promise.resolve(getFriendsDataLocal());
  }

  function sendFriendRequestLocal(targetPseudo) {
    if (!session) return { ok: false, error: 'Non connecté.' };
    const clean = String(targetPseudo || '').replace(/\s+/g, ' ').trim();
    if (!clean) return { ok: false, error: 'Entrez un pseudo.' };
    const db = loadLocalDb();
    const key = session.pseudo.toLowerCase();
    const tKey = clean.toLowerCase();
    if (tKey === key) return { ok: false, error: 'Vous ne pouvez pas vous ajouter vous-même.' };
    const acc = db[key];
    const target = db[tKey];
    if (!acc || !target) return { ok: false, error: 'Aucun compte trouvé avec ce pseudo.' };
    ensureLocalSocial(acc); ensureLocalSocial(target);
    if (acc.friends.indexOf(tKey) !== -1) return { ok: false, error: 'Vous êtes déjà amis !' };
    if (acc.outgoingRequests.indexOf(tKey) !== -1) return { ok: false, error: 'Demande déjà envoyée.' };
    if (acc.incomingRequests.indexOf(tKey) !== -1) {
      acc.incomingRequests = acc.incomingRequests.filter(function (k) { return k !== tKey; });
      target.outgoingRequests = target.outgoingRequests.filter(function (k) { return k !== key; });
      acc.friends.push(tKey);
      if (target.friends.indexOf(key) === -1) target.friends.push(key);
      saveLocalDb(db);
      return { ok: true, autoAccepted: true, message: 'Demande mutuelle acceptée ! Vous êtes maintenant amis.' };
    }
    acc.outgoingRequests.push(tKey);
    if (target.incomingRequests.indexOf(key) === -1) target.incomingRequests.push(key);
    saveLocalDb(db);
    return { ok: true, autoAccepted: false, message: "Demande d'ami envoyée à " + target.pseudo + ' !' };
  }

  function sendFriendRequest(targetPseudo) {
    if (!session) return Promise.resolve({ ok: false, error: 'Connectez-vous pour envoyer une demande.' });
    if (onlineServer && session.online) {
      return apiFetch('/api/friends/request', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pseudo: session.pseudo, token: session.token, targetPseudo: targetPseudo })
      }).then(function (r) {
        if (r.ok && r.data && r.data.ok) return r.data;
        return { ok: false, error: (r.data && r.data.error) || 'Demande impossible.' };
      }).catch(function () { return sendFriendRequestLocal(targetPseudo); });
    }
    return Promise.resolve(sendFriendRequestLocal(targetPseudo));
  }

  function respondFriendRequestLocal(fromPseudo, accept) {
    if (!session) return { ok: false, error: 'Non connecté.' };
    const db = loadLocalDb();
    const key = session.pseudo.toLowerCase();
    const fKey = String(fromPseudo || '').trim().toLowerCase();
    const acc = db[key];
    if (!acc) return { ok: false, error: 'Non connecté.' };
    ensureLocalSocial(acc);
    acc.incomingRequests = acc.incomingRequests.filter(function (k) { return k !== fKey; });
    const fromAcc = db[fKey];
    if (fromAcc) {
      ensureLocalSocial(fromAcc);
      fromAcc.outgoingRequests = fromAcc.outgoingRequests.filter(function (k) { return k !== key; });
      if (accept) {
        if (acc.friends.indexOf(fKey) === -1) acc.friends.push(fKey);
        if (fromAcc.friends.indexOf(key) === -1) fromAcc.friends.push(key);
      }
    }
    saveLocalDb(db);
    return { ok: true, message: accept ? 'Ami ajouté !' : 'Demande refusée.' };
  }

  function respondFriendRequest(fromPseudo, accept) {
    if (!session) return Promise.resolve({ ok: false, error: 'Non connecté.' });
    if (onlineServer && session.online) {
      return apiFetch('/api/friends/respond', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pseudo: session.pseudo, token: session.token, fromPseudo: fromPseudo, accept: !!accept })
      }).then(function (r) {
        if (r.ok && r.data && r.data.ok) return r.data;
        return { ok: false, error: (r.data && r.data.error) || 'Action impossible.' };
      }).catch(function () { return respondFriendRequestLocal(fromPseudo, accept); });
    }
    return Promise.resolve(respondFriendRequestLocal(fromPseudo, accept));
  }

  function cancelFriendRequestLocal(targetPseudo) {
    if (!session) return { ok: false, error: 'Non connecté.' };
    const db = loadLocalDb();
    const key = session.pseudo.toLowerCase();
    const tKey = String(targetPseudo || '').trim().toLowerCase();
    const acc = db[key];
    if (!acc) return { ok: false, error: 'Non connecté.' };
    ensureLocalSocial(acc);
    acc.outgoingRequests = acc.outgoingRequests.filter(function (k) { return k !== tKey; });
    if (db[tKey]) {
      ensureLocalSocial(db[tKey]);
      db[tKey].incomingRequests = db[tKey].incomingRequests.filter(function (k) { return k !== key; });
    }
    saveLocalDb(db);
    return { ok: true, message: 'Demande annulée.' };
  }

  function cancelFriendRequest(targetPseudo) {
    if (!session) return Promise.resolve({ ok: false, error: 'Non connecté.' });
    if (onlineServer && session.online) {
      return apiFetch('/api/friends/cancel', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pseudo: session.pseudo, token: session.token, targetPseudo: targetPseudo })
      }).then(function (r) {
        if (r.ok && r.data && r.data.ok) return r.data;
        return { ok: false, error: (r.data && r.data.error) || 'Annulation impossible.' };
      }).catch(function () { return cancelFriendRequestLocal(targetPseudo); });
    }
    return Promise.resolve(cancelFriendRequestLocal(targetPseudo));
  }

  function removeFriendLocal(targetPseudo) {
    if (!session) return { ok: false, error: 'Non connecté.' };
    const db = loadLocalDb();
    const key = session.pseudo.toLowerCase();
    const tKey = String(targetPseudo || '').trim().toLowerCase();
    const acc = db[key];
    if (!acc) return { ok: false, error: 'Non connecté.' };
    ensureLocalSocial(acc);
    acc.friends = acc.friends.filter(function (k) { return k !== tKey; });
    if (db[tKey]) {
      ensureLocalSocial(db[tKey]);
      db[tKey].friends = db[tKey].friends.filter(function (k) { return k !== key; });
    }
    saveLocalDb(db);
    return { ok: true, message: 'Ami retiré de votre liste.' };
  }

  function removeFriend(targetPseudo) {
    if (!session) return Promise.resolve({ ok: false, error: 'Non connecté.' });
    if (onlineServer && session.online) {
      return apiFetch('/api/friends/remove', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pseudo: session.pseudo, token: session.token, targetPseudo: targetPseudo })
      }).then(function (r) {
        if (r.ok && r.data && r.data.ok) return r.data;
        return { ok: false, error: (r.data && r.data.error) || 'Suppression impossible.' };
      }).catch(function () { return removeFriendLocal(targetPseudo); });
    }
    return Promise.resolve(removeFriendLocal(targetPseudo));
  }

  function logout() {
    saveSession(null);
  }

  function isLoggedIn() {
    return !!session;
  }

  function getCurrentUser() {
    return session ? session.pseudo : null;
  }

  function isOnlineServer() {
    return onlineServer;
  }

  window.Traque.Accounts = {
    validatePseudo: validatePseudo,
    isLoggedIn: isLoggedIn,
    getCurrentUser: getCurrentUser,
    isOnlineServer: isOnlineServer,
    checkPseudo: checkPseudo,
    register: register,
    login: login,
    logout: logout,
    restoreSession: restoreSession,
    syncProfile: syncProfile,
    getFriendsData: getFriendsData,
    sendFriendRequest: sendFriendRequest,
    respondFriendRequest: respondFriendRequest,
    cancelFriendRequest: cancelFriendRequest,
    removeFriend: removeFriend
  };
})();
