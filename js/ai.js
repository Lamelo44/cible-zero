window.Traque = window.Traque || {};

(function () {
  const C = window.Traque.Config;
  const E = window.Traque.Entities;

  function dist(ax, ay, bx, by) {
    return Math.hypot(bx - ax, by - ay);
  }

  function normAngle(a) {
    while (a > Math.PI) a -= Math.PI * 2;
    while (a < -Math.PI) a += Math.PI * 2;
    return a;
  }

  function lerpAngle(a, b, t) {
    return a + normAngle(b - a) * Math.min(1, t);
  }

  function moveAlongPath(agent, targetX, targetY, speed, dt, gameMap, recompute) {
    const ai = agent.ai;
    ai.pathTimer -= dt;
    if (recompute || ai.pathTimer <= 0 || !ai.goal || dist(ai.goal.x, ai.goal.y, targetX, targetY) > 1.8) {
      ai.goal = { x: targetX, y: targetY };
      ai.path = gameMap.findPath(agent.x, agent.y, targetX, targetY);
      ai.pathTimer = 0.48 + Math.random() * 0.25;
    }

    let nextPt = ai.path.length > 0 ? ai.path[0] : { x: targetX, y: targetY };
    if (ai.path.length > 0 && dist(agent.x, agent.y, nextPt.x, nextPt.y) < 0.45) {
      ai.path.shift();
      nextPt = ai.path.length > 0 ? ai.path[0] : { x: targetX, y: targetY };
    }

    const dx = nextPt.x - agent.x;
    const dy = nextPt.y - agent.y;
    const d = Math.hypot(dx, dy);
    if (d > 0.08) {
      const mx = (dx / d) * speed;
      const my = (dy / d) * speed;
      agent.vx = mx;
      agent.vy = my;
      E.moveWithCollision(agent, mx * dt, my * dt, gameMap);
      agent.aimAngle = lerpAngle(agent.aimAngle, Math.atan2(dy, dx), dt * 9);
      agent.walkCycle += dt * speed * 3.1;
      agent.stepDistAccum += speed * dt;
    } else {
      agent.vx = 0;
      agent.vy = 0;
    }

    // Détection de blocage et récupération
    ai.stuckTimer += dt;
    if (ai.stuckTimer > 0.8) {
      if (dist(agent.x, agent.y, ai.lastX, ai.lastY) < 0.16) {
        // Petite poussée de dégagement
        const a = Math.random() * Math.PI * 2;
        E.moveWithCollision(agent, Math.cos(a) * 0.35, Math.sin(a) * 0.35, gameMap);
        ai.path = [];
        ai.pathTimer = 0;
      }
      ai.lastX = agent.x;
      ai.lastY = agent.y;
      ai.stuckTimer = 0;
    }
  }

  function findVisibleEnemy(agent, ctx) {
    const f = C.FACTIONS[agent.faction];
    let best = null;
    let bestScore = 1e9;
    const maxR = f.visionRange;

    for (let i = 0; i < ctx.agents.length; i++) {
      const other = ctx.agents[i];
      if (!other.alive || other.team === agent.team || other.hiddenIn || other.inVan || other.rappelZ > 0) continue;
      const d = dist(agent.x, agent.y, other.x, other.y);
      if (d > maxR) continue;
      // Dans le cône ou très proche (perception auditive/périphérique)
      const angleTo = Math.atan2(other.y - agent.y, other.x - agent.x);
      const diff = Math.abs(normAngle(angleTo - agent.aimAngle));
      const peripheral = other.sprinting ? 4.2 : (other.crouching ? 1.8 : 2.9);
      if (diff > f.visionAngle * 0.55 && d > peripheral) continue;
      if (!ctx.gameMap.hasLineOfSight(agent.x, agent.y, other.x, other.y, ctx.smokes)) continue;

      let score = d;
      // Priorité tactique aux ennemis armés
      if (other.faction === 'POLICE' || other.faction === 'RAID' || other.faction === 'INSURGENT') {
        score *= 0.8;
      }
      if (score < bestScore) {
        bestScore = score;
        best = other;
      }
    }
    return best;
  }

  function pickRandomHidingSpot(ctx, excludeId) {
    const pool = [];
    for (let i = 0; i < ctx.gameMap.hidingSpots.length; i++) {
      const s = ctx.gameMap.hidingSpots[i];
      if (s.cooldown > 0 || s.searchedById !== null || s.id === excludeId) continue;
      pool.push(s);
    }
    if (pool.length === 0) return null;
    return pool[Math.floor(Math.random() * pool.length)];
  }

  function findBestHidingSpot(agent, ctx) {
    const lastId = agent.ai ? agent.ai.lastSpotId : null;
    // 55 % du temps, le survivant choisit une cachette totalement aléatoire sur toute la carte
    if (Math.random() < 0.55) {
      const free = [];
      for (let i = 0; i < ctx.gameMap.hidingSpots.length; i++) {
        const s = ctx.gameMap.hidingSpots[i];
        if (s.occupantId !== null || s.cooldown > 0 || s.searchedById !== null || s.id === lastId) continue;
        free.push(s);
      }
      if (free.length > 0) return free[Math.floor(Math.random() * free.length)];
    }

    let best = null;
    let bestScore = -1e9;
    for (let i = 0; i < ctx.gameMap.hidingSpots.length; i++) {
      const s = ctx.gameMap.hidingSpots[i];
      if (s.occupantId !== null || s.cooldown > 0 || s.searchedById !== null) continue;
      let minEnemyDist = 18;
      for (let j = 0; j < ctx.agents.length; j++) {
        const other = ctx.agents[j];
        if (!other.alive || other.team === 'GOOD') continue;
        minEnemyDist = Math.min(minEnemyDist, dist(s.x, s.y, other.x, other.y));
      }
      const myDist = dist(agent.x, agent.y, s.x, s.y);
      let score = minEnemyDist * 1.35 - myDist * 0.6 + (Math.random() - 0.5) * 7.5;
      if (lastId && s.id === lastId) score -= 12.0;
      if (score > bestScore) {
        bestScore = score;
        best = s;
      }
    }
    return best;
  }

  function findInterestingRipple(agent, ctx) {
    let best = null;
    let bestScore = -1;
    for (let i = 0; i < ctx.ripples.length; i++) {
      const r = ctx.ripples[i];
      if (r.team === agent.team) continue;
      const d = dist(agent.x, agent.y, r.x, r.y);
      if (d > 20) continue;
      const weight = r.sourceType === 'GUN' ? 3.2 : (r.sourceType === 'PEBBLE' ? 2.8 : 1.5);
      const score = weight / (1 + d * 0.12);
      if (score > bestScore) {
        bestScore = score;
        best = r;
      }
    }
    return best;
  }

  function findActivePing(agent, ctx) {
    for (let i = ctx.pings.length - 1; i >= 0; i--) {
      if (ctx.pings[i].team === agent.team) return ctx.pings[i];
    }
    return null;
  }

  function updateSurvivorAI(agent, dt, ctx) {
    const ai = agent.ai;
    const f = C.FACTIONS.SURVIVOR;
    const pers = ai.personality || 'PRUDENT';
    const enemy = findVisibleEnemy(agent, ctx);

    // Si déjà caché
    if (agent.hiddenIn) {
      agent.vx = 0;
      agent.vy = 0;
      agent.sprinting = false;
      agent.crouching = true;
      let threatClose = false;
      let minEnemyD = 99;
      for (let i = 0; i < ctx.agents.length; i++) {
        const other = ctx.agents[i];
        if (!other.alive || other.team === 'GOOD') continue;
        const d = dist(agent.x, agent.y, other.x, other.y);
        if (d < minEnemyD) minEnemyD = d;
        if (other.searchSpot && other.searchSpot.id === agent.hiddenIn.id) {
          threatClose = true;
          break;
        }
        if (d < 2.2 && ctx.gameMap.hasLineOfSight(other.x, other.y, agent.hiddenIn.enterX, agent.hiddenIn.enterY, ctx.smokes)) {
          const panicRate = pers === 'PARANO' ? 1.15 : (pers === 'RUSE' ? 0.45 : 0.7);
          if (Math.random() < dt * panicRate) {
            threatClose = true;
            break;
          }
        }
        // Ping discret si Police/RAID sont arrivés
        ai.pingCooldown -= dt;
        if (ctx.phaseIndex >= 2 && ai.pingCooldown <= 0 && d < 7.5) {
          ai.pingCooldown = 11 + Math.random() * 5;
          ctx.addPing(other.x, other.y, 'CRIMINEL VU', '#ef4444', 'GOOD');
          E.say(agent, 'Position envoyée !', 1.7);
        }
      }
      if (threatClose) {
        ai.lastSpotId = agent.hiddenIn.id;
        ctx.exitHiding(agent);
        ai.targetId = null;
        ai.state = 'FLEE';
        ai.stateTimer = 4.0;
        ai.relocateTimer = 10 + Math.random() * 18;
        E.say(agent, 'Mince, repéré !', 1.5);
        return;
      }
      // Relocalisation imprévisible : quitte parfois sa cachette pour en changer
      if (ctx.phase !== 'HIDE') {
        ai.relocateTimer -= dt;
        if (ai.relocateTimer <= 0 && minEnemyD > 6.5) {
          const relocChance = (pers === 'PARANO' || pers === 'RUSE' || pers === 'FLANQUEUR') ? 0.85 : 0.55;
          ai.relocateTimer = 10 + Math.random() * 18;
          if (Math.random() < relocChance) {
            ai.lastSpotId = agent.hiddenIn.id;
            ctx.exitHiding(agent);
            ai.targetId = null;
            if (agent.abilityCooldown <= 0 && Math.random() < 0.45) {
              const lim = ctx.gameMap.size - 2;
              const divX = Math.max(2, Math.min(lim, agent.x + (Math.random() - 0.5) * 10));
              const divY = Math.max(2, Math.min(lim, agent.y + (Math.random() - 0.5) * 10));
              ctx.useAbility(agent, divX, divY);
            }
            return;
          }
        }
      }
      return;
    }

    // Hors cachette : fuite en zig-zag & feintes imprévisibles
    if (enemy && dist(agent.x, agent.y, enemy.x, enemy.y) < 8.2) {
      ai.state = 'FLEE';
      ai.stateTimer = 3.2;
      ai.feintTimer -= dt;
      if (ai.feintTimer <= 0) {
        const maxAng = (pers === 'FLANQUEUR' || pers === 'RUSE') ? 0.85 : 0.58;
        const sign = Math.random() < 0.7 ? -Math.sign(ai.feintAngle || 1) : (Math.random() < 0.5 ? -1 : 1);
        ai.feintAngle = sign * (0.28 + Math.random() * (maxAng - 0.28));
        ai.feintTimer = 0.55 + Math.random() * 1.1;
      }
      agent.sprinting = agent.stamina > 12;
      agent.crouching = false;
      const fleeAngle = Math.atan2(agent.y - enemy.y, agent.x - enemy.x) + ai.feintAngle;
      const lim = ctx.gameMap.size - 2;
      const tx = Math.max(2, Math.min(lim, agent.x + Math.cos(fleeAngle) * 7.2));
      const ty = Math.max(2, Math.min(lim, agent.y + Math.sin(fleeAngle) * 7.2));
      const spd = f.speed * (agent.sprinting ? f.sprintMult : 1.0);
      moveAlongPath(agent, tx, ty, spd, dt, ctx.gameMap, false);

      ai.pingCooldown -= dt;
      if (ctx.phaseIndex >= 2 && ai.pingCooldown <= 0) {
        ai.pingCooldown = 10;
        ctx.addPing(enemy.x, enemy.y, 'ALERTE SURVIVANT', '#ef4444', 'GOOD');
      }
      if (agent.abilityCooldown <= 0 && dist(agent.x, agent.y, enemy.x, enemy.y) > 3.2 && Math.random() < dt * 0.35) {
        const divX = Math.max(2, Math.min(lim, enemy.x + (Math.random() - 0.5) * 11));
        const divY = Math.max(2, Math.min(lim, enemy.y + (Math.random() - 0.5) * 11));
        ctx.useAbility(agent, divX, divY);
      }
      return;
    }

    // Courtes pauses d'écoute accroupies hors urgence
    if (ctx.phase !== 'HIDE') {
      if (ai.scanPause > 0) {
        ai.scanPause -= dt;
        agent.vx = 0;
        agent.vy = 0;
        agent.sprinting = false;
        agent.crouching = true;
        agent.aimAngle += Math.sin(ctx.time * 4.5 + agent.id) * dt * 1.4;
        return;
      }
      ai.scanTimer -= dt;
      if (ai.scanTimer <= 0) {
        ai.scanTimer = 3.5 + Math.random() * 5.0;
        if (Math.random() < (pers === 'PARANO' ? 0.55 : 0.3)) {
          ai.scanPause = 0.5 + Math.random() * 0.8;
          if (Math.random() < 0.35) ai.targetId = null; // change d'avis sur sa cachette !
          return;
        }
      }
    }

    // Cherche une cachette libre
    let targetSpot = null;
    if (ai.targetId) {
      for (let i = 0; i < ctx.gameMap.hidingSpots.length; i++) {
        const s = ctx.gameMap.hidingSpots[i];
        if (s.id === ai.targetId && s.occupantId === null && s.cooldown <= 0) {
          targetSpot = s;
          break;
        }
      }
    }
    if (!targetSpot) {
      targetSpot = findBestHidingSpot(agent, ctx);
      ai.targetId = targetSpot ? targetSpot.id : null;
    }

    if (targetSpot) {
      const d = dist(agent.x, agent.y, targetSpot.enterX, targetSpot.enterY);
      if (d < 0.72) {
        ctx.enterHiding(agent, targetSpot);
        ai.relocateTimer = 10 + Math.random() * 18;
        return;
      }
      const rush = ctx.phase === 'HIDE' || ai.state === 'FLEE' || (pers === 'AGGRESSIF' && d > 4.5);
      agent.sprinting = rush && agent.stamina > 18;
      agent.crouching = !rush;
      const spd = f.speed * (agent.sprinting ? f.sprintMult : (agent.crouching ? f.crouchMult : 1.0));
      moveAlongPath(agent, targetSpot.enterX, targetSpot.enterY, spd, dt, ctx.gameMap, false);
    } else {
      ai.stateTimer -= dt;
      if (!ai.lastKnownPos || ai.stateTimer <= 0 || dist(agent.x, agent.y, ai.lastKnownPos.x, ai.lastKnownPos.y) < 1.2) {
        ai.lastKnownPos = ctx.gameMap.waypoints[Math.floor(Math.random() * ctx.gameMap.waypoints.length)];
        ai.stateTimer = 3.5 + Math.random() * 5;
      }
      agent.crouching = pers !== 'FLANQUEUR';
      agent.sprinting = false;
      moveAlongPath(agent, ai.lastKnownPos.x, ai.lastKnownPos.y, f.speed * (agent.crouching ? f.crouchMult : 0.92), dt, ctx.gameMap, false);
    }
  }

  function updateArmedAI(agent, dt, ctx) {
    const ai = agent.ai;
    const f = C.FACTIONS[agent.faction];

    // Pendant la phase cache-cache ou descente en rappel, attente
    if (agent.inVan || agent.deploying || agent.rappelZ > 0) return;
    if (ctx.phase === 'HIDE' && agent.faction === 'CRIMINAL') {
      agent.vx = 0;
      agent.vy = 0;
      agent.aimAngle = lerpAngle(agent.aimAngle, Math.PI * 0.78 + Math.sin(ctx.time * 0.9 + agent.id) * 0.35, dt * 3);
      return;
    }

    // Aveuglé par grenade flash
    if (agent.flashTimer > 0) {
      agent.vx = 0;
      agent.vy = 0;
      agent.aimAngle += dt * 3.5;
      return;
    }

    if (ai.searchCooldown > 0) ai.searchCooldown -= dt;

    // Rechargement automatique si chargeur vide
    if (agent.ammo <= 0 && !agent.reloading) {
      ctx.startReload(agent);
    }

    const pers = ai.personality || 'AGGRESSIF';
    const enemy = findVisibleEnemy(agent, ctx);
    if (enemy) {
      ai.lastKnownPos = { x: enemy.x, y: enemy.y };
      ai.state = 'COMBAT';
      ai.stateTimer = 4.5 + Math.random() * 1.5;
      ai.ambushTimer = 0;
      ai.scanPause = 0;
      if (agent.checkingSpot && ctx.exitSpotCheck) {
        ctx.exitSpotCheck(agent);
      }
      agent.searchSpot = null;
      agent.searchProgress = 0;
      ai.targetSearchSpotId = null;

      const d = dist(agent.x, agent.y, enemy.x, enemy.y);
      const angleTo = Math.atan2(enemy.y - agent.y, enemy.x - agent.x);
      agent.aimAngle = lerpAngle(agent.aimAngle, angleTo, dt * 11);

      // Utilisation variée des capacités tactiques en combat
      if (agent.abilityCooldown <= 0) {
        if (agent.faction === 'RAID' && d >= 2.8 && d <= 7.2 && (enemy.faction === 'CRIMINAL' || enemy.faction === 'INSURGENT') && Math.random() < dt * 1.6) {
          ctx.useAbility(agent, enemy.x, enemy.y);
          E.say(agent, 'Flash en approche !', 1.8);
        } else if (agent.faction === 'INSURGENT' && (agent.hp < agent.maxHp * 0.72 || d > 5.0 || pers === 'RUSE') && Math.random() < dt * 1.2) {
          ctx.useAbility(agent, (agent.x + enemy.x) * 0.5, (agent.y + enemy.y) * 0.5);
          E.say(agent, 'Fumigène !', 1.8);
        } else if (agent.faction === 'POLICE' && Math.random() < dt * 0.55) {
          ctx.useAbility(agent, enemy.x, enemy.y);
        }
      }

      // Déplacement imprévisible selon la personnalité (strafe, poussée, feinte de recul, contournement)
      ai.strafeTimer -= dt;
      if (ai.strafeTimer <= 0) {
        ai.strafeDir = Math.random() < 0.65 ? -ai.strafeDir : (Math.random() < 0.5 ? -1 : 1);
        ai.strafeTimer = pers === 'FLANQUEUR' ? (0.55 + Math.random() * 0.8) : (0.75 + Math.random() * 1.25);
        ai.feintAngle = (Math.random() < 0.5 ? -1 : 1) * (pers === 'FLANQUEUR' ? 0.48 : 0.2);
      }
      let preferredDist = agent.faction === 'RAID' ? 4.8 : (agent.faction === 'POLICE' ? 6.0 : 5.2);
      if (pers === 'AGGRESSIF') preferredDist -= 1.4;
      else if (pers === 'PRUDENT' || agent.hp < agent.maxHp * 0.55) preferredDist += 1.4;

      const strafeAng = angleTo + Math.PI * 0.5 * ai.strafeDir + (pers === 'FLANQUEUR' ? ai.feintAngle * 0.5 : 0);
      let moveX = Math.cos(strafeAng) * (pers === 'FLANQUEUR' ? 1.1 : 0.85);
      let moveY = Math.sin(strafeAng) * (pers === 'FLANQUEUR' ? 1.1 : 0.85);
      if (d > preferredDist + 1.3) {
        moveX += Math.cos(angleTo) * (pers === 'AGGRESSIF' ? 1.1 : 0.85);
        moveY += Math.sin(angleTo) * (pers === 'AGGRESSIF' ? 1.1 : 0.85);
      } else if (d < preferredDist - 1.5) {
        moveX -= Math.cos(angleTo) * (pers === 'PRUDENT' ? 1.05 : 0.75);
        moveY -= Math.sin(angleTo) * (pers === 'PRUDENT' ? 1.05 : 0.75);
      } else if (pers === 'RUSE') {
        const pushOrBack = Math.sin(ctx.time * 2.8 + agent.id) > 0 ? 0.55 : -0.55;
        moveX += Math.cos(angleTo) * pushOrBack;
        moveY += Math.sin(angleTo) * pushOrBack;
      }
      const mLen = Math.hypot(moveX, moveY) || 1;
      const crouchShoot = (pers === 'PRUDENT' && ai.burstPause > 0) || (pers === 'RUSE' && Math.sin(ctx.time * 3.1 + agent.id) > 0.72);
      const spd = f.speed * (crouchShoot ? 0.56 : 0.86);
      E.moveWithCollision(agent, (moveX / mLen) * spd * dt, (moveY / mLen) * spd * dt, ctx.gameMap);
      agent.walkCycle += dt * spd * 3.0;
      agent.sprinting = false;
      agent.crouching = crouchShoot;

      // Tir en rafales irrégulières avec micro-pauses tactiques
      if (ai.burstPause > 0) {
        ai.burstPause -= dt;
      } else {
        ai.burstTimer -= dt;
        if (d <= f.weapon.range && Math.abs(normAngle(angleTo - agent.aimAngle)) < 0.25 && !agent.reloading) {
          ctx.tryFire(agent);
        }
        if (ai.burstTimer <= 0) {
          ai.burstPause = ctx.gameVariant === 'SIEGE' ? (0.32 + Math.random() * 0.42) : (0.15 + Math.random() * 0.30);
          ai.burstTimer = ctx.gameVariant === 'SIEGE' ? (0.30 + Math.random() * 0.48) : (0.35 + Math.random() * 0.70);
        }
      }

      if (Math.random() < dt * 0.14 && !agent.speechBubble) {
        if (agent.faction === 'RAID') E.say(agent, 'RAID ! Neutralisez !', 1.8);
        else if (agent.faction === 'POLICE') E.say(agent, 'Contact armé !', 1.8);
        else if (agent.faction === 'CRIMINAL') E.say(agent, 'Là ! Je l\'ai !', 1.7);
        else if (agent.faction === 'INSURGENT') E.say(agent, 'On avance !', 1.7);
      }
      return;
    }

    // Rechargement si chargeur entamé hors combat
    if (agent.ammo < agent.magSize * 0.35 && !agent.reloading) {
      ctx.startReload(agent);
    }

    // Si en train de vérifier l'intérieur d'un casier / d'une cachette
    if (agent.searchSpot) {
      const spot = agent.searchSpot;
      const d = dist(agent.x, agent.y, spot.enterX, spot.enterY);
      if (d > 1.65) {
        if (agent.checkingSpot && ctx.exitSpotCheck) ctx.exitSpotCheck(agent);
        agent.searchSpot = null;
        agent.searchProgress = 0;
      } else {
        agent.vx = 0;
        agent.vy = 0;
        agent.aimAngle = lerpAngle(agent.aimAngle, Math.atan2(spot.y - agent.y, spot.x - agent.x), dt * 9);
        agent.searchProgress += dt / 0.95;
        if (agent.searchProgress >= 1) {
          ctx.completeSearch(agent, spot); // sort automatiquement si vide !
          agent.searchSpot = null;
          agent.searchProgress = 0;
          ai.targetSearchSpotId = null;
          ai.lastKnownPos = null;
          ai.searchCooldown = 1.8 + Math.random() * 2.8;
        }
        return;
      }
    }

    const isBadTeam = agent.faction === 'CRIMINAL' || agent.faction === 'INSURGENT';

    // Vérifie si l'IA a atteint le casier / la cachette ciblé(e) pour l'ouvrir
    if (ai.targetSearchSpotId !== null) {
      let targetSpot = null;
      for (let i = 0; i < ctx.gameMap.hidingSpots.length; i++) {
        const s = ctx.gameMap.hidingSpots[i];
        if (s.id === ai.targetSearchSpotId && s.cooldown <= 0 && s.searchedById === null) {
          targetSpot = s;
          break;
        }
      }
      if (!targetSpot) {
        ai.targetSearchSpotId = null;
        ai.lastKnownPos = null;
      } else if (dist(agent.x, agent.y, targetSpot.enterX, targetSpot.enterY) < 1.25) {
        const started = ctx.beginSpotCheck ? ctx.beginSpotCheck(agent, targetSpot) : false;
        if (started) {
          ai.lastSpotId = targetSpot.id;
          ai.ambushTimer = 0;
          return;
        } else {
          ai.targetSearchSpotId = null;
          ai.lastKnownPos = null;
        }
      }
    }

    // Toutes les IA armées peuvent ouvrir et fouiller une cachette proche (sans biais psychique)
    if (ai.searchCooldown <= 0) {
      const checkChance = isBadTeam ? (pers === 'PARANO' ? 0.55 : 0.45) : 0.22;
      for (let i = 0; i < ctx.gameMap.hidingSpots.length; i++) {
        const s = ctx.gameMap.hidingSpots[i];
        if (s.cooldown > 0 || s.searchedById !== null) continue;
        const d = dist(agent.x, agent.y, s.enterX, s.enterY);
        if (d < 2.4 && Math.random() < checkChance * dt * 1.6) {
          const started = ctx.beginSpotCheck ? ctx.beginSpotCheck(agent, s) : false;
          if (started) {
            ai.lastSpotId = s.id;
            ai.ambushTimer = 0;
            return;
          }
        }
      }
    }

    // Embuscade courte accroupie en balayant les angles
    if (ai.ambushTimer > 0) {
      ai.ambushTimer -= dt;
      agent.vx = 0;
      agent.vy = 0;
      agent.sprinting = false;
      agent.crouching = true;
      agent.aimAngle = lerpAngle(agent.aimAngle, agent.aimAngle + Math.sin(ctx.time * 2.1 + agent.id) * 0.65, dt * 3.5);
      return;
    }

    // Courte vérification gauche/droite hors combat
    if (ai.scanPause > 0) {
      ai.scanPause -= dt;
      agent.vx = 0;
      agent.vy = 0;
      agent.sprinting = false;
      agent.crouching = false;
      agent.aimAngle += Math.sin(ctx.time * 5.2 + agent.id) * dt * 2.2;
      return;
    }

    // Écoute des bruits (contournement latéral pour FLANQUEUR / RUSE)
    const ripple = findInterestingRipple(agent, ctx);
    if (ripple && ai.stateTimer < 2.5) {
      if ((pers === 'FLANQUEUR' || pers === 'RUSE') && Math.random() < 0.6) {
        const ang = Math.atan2(ripple.y - agent.y, ripple.x - agent.x);
        const side = Math.random() < 0.5 ? 1 : -1;
        const perp = ang + side * Math.PI * 0.5;
        const lim = ctx.gameMap.size - 2;
        ai.lastKnownPos = {
          x: Math.max(2, Math.min(lim, ripple.x + Math.cos(perp) * 3.2)),
          y: Math.max(2, Math.min(lim, ripple.y + Math.sin(perp) * 3.2))
        };
      } else {
        ai.lastKnownPos = { x: ripple.x, y: ripple.y };
      }
      ai.state = 'INVESTIGATE';
      ai.stateTimer = 4.0;
      ai.targetSearchSpotId = null;
    }

    // Suit les signaux radio alliés
    if (!ai.lastKnownPos || ai.stateTimer <= 0) {
      const ping = findActivePing(agent, ctx);
      if (ping) {
        ai.lastKnownPos = { x: ping.x, y: ping.y };
        ai.state = 'INVESTIGATE';
        ai.stateTimer = 4.5;
        ai.targetSearchSpotId = null;
      }
    }

    // === Comportement tactique spécifique mode SIÈGE OTAGES ===
    if (ctx.gameVariant === 'SIEGE' && ctx.hostages && ctx.hostages.length > 0) {
      if (agent.faction === 'RAID') {
        // Effraction tactique : si une barricade bloque le passage proche, la faire sauter / casser / reculer
        if (ctx.barricades && ctx.barricades.length > 0) {
          let blockBar = null;
          let blockD = 2.25;
          for (let bi = 0; bi < ctx.barricades.length; bi++) {
            const bar = ctx.barricades[bi];
            if (!bar.built) continue;
            const bd = dist(agent.x, agent.y, bar.x, bar.y);
            if (bd < blockD) { blockD = bd; blockBar = bar; }
          }
          if (blockBar) {
            agent.aimAngle = Math.atan2(blockBar.y - agent.y, blockBar.x - agent.x);
            if (blockBar.breachTimer > 0) {
              // Recul tactique en couverture pendant le décompte de la charge
              const awayX = agent.x - blockBar.x;
              const awayY = agent.y - blockBar.y;
              const al = Math.hypot(awayX, awayY) || 1;
              const rx = agent.x + (awayX / al) * 2.2;
              const ry = agent.y + (awayY / al) * 2.2;
              agent.sprinting = blockD < 2.2;
              agent.crouching = false;
              moveAlongPath(agent, rx, ry, f.speed * 1.12, dt, ctx.gameMap, false);
              return;
            }
            if (agent.breachCharges > 0 && ctx.plantBreachCharge) {
              ctx.plantBreachCharge(agent, blockBar);
              return;
            }
            // Sinon : rafale dans les planches ou coup de crosse si à bout portant
            agent.vx = 0; agent.vy = 0;
            agent.sprinting = false;
            if (blockD < 1.55 && ctx.meleeBarricade && agent.meleeCooldown <= 0) {
              ctx.meleeBarricade(agent, blockBar);
            } else if (ctx.tryFire) {
              if (agent.ammo <= 0 && ctx.startReload) ctx.startReload(agent);
              else ctx.tryFire(agent);
            }
            return;
          }
        }
        if (agent.escortingHostageId && ctx.extractionZone) {
          const ex = ctx.extractionZone;
          agent.sprinting = agent.stamina > 18;
          agent.crouching = false;
          moveAlongPath(agent, ex.x, ex.y, f.speed * (agent.sprinting ? 1.15 : 0.94), dt, ctx.gameMap, false);
          return;
        }
        // 65 % des IA RAID ciblent prioritairement l'otage captif le plus proche
        if ((agent.id % 10) < 7) {
          let bestH = null;
          let bestHD = 1e9;
          for (let hi = 0; hi < ctx.hostages.length; hi++) {
            const ho = ctx.hostages[hi];
            if (ho.state !== 'CAPTIVE') continue;
            const hd = dist(agent.x, agent.y, ho.x, ho.y);
            if (hd < bestHD) { bestHD = hd; bestH = ho; }
          }
          if (bestH) {
            if (bestHD < 1.45 && ctx.interactHostage) {
              ctx.interactHostage(agent, bestH);
              return;
            }
            agent.sprinting = bestHD > 8.5 && agent.stamina > 28;
            agent.crouching = bestHD <= 4.0;
            moveAlongPath(agent, bestH.x, bestH.y, f.speed * (agent.sprinting ? 1.12 : (agent.crouching ? 0.74 : 0.90)), dt, ctx.gameMap, false);
            return;
          }
        }
      } else if (agent.faction === 'CRIMINAL') {
        // Phase de préparation (ou calme en jeu) : barricader les portes extérieures de la maison
        if (agent.barricadeCharges > 0 && ctx.barricades && ctx.placeBarricade && (ctx.phase === 'PREP' || Math.random() < 0.04)) {
          const openExt = [];
          for (let bi = 0; bi < ctx.barricades.length; bi++) {
            if (ctx.barricades[bi].exterior && !ctx.barricades[bi].built) openExt.push(ctx.barricades[bi]);
          }
          const pool = openExt.length > 0 ? openExt : ctx.barricades.filter(function (b) { return !b.built; });
          if (pool.length > 0) {
            const chosen = pool[agent.id % pool.length];
            const bd = dist(agent.x, agent.y, chosen.x, chosen.y);
            if (bd < 1.95) {
              ctx.placeBarricade(agent, chosen);
              return;
            }
            // Cible le côté intérieur de la porte
            const sb = ctx.strongholdBounds;
            const cx = sb ? (sb.x1 + sb.x2) * 0.5 : chosen.x;
            const cy = sb ? (sb.y1 + sb.y2) * 0.5 : chosen.y;
            const dx = cx - chosen.x, dy = cy - chosen.y;
            const dl = Math.hypot(dx, dy) || 1;
            const gx = chosen.x + (dx / dl) * 0.95;
            const gy = chosen.y + (dy / dl) * 0.95;
            agent.sprinting = ctx.phase === 'PREP' && agent.stamina > 15;
            agent.crouching = false;
            moveAlongPath(agent, gx, gy, f.speed * (agent.sprinting ? 1.15 : 0.95), dt, ctx.gameMap, false);
            return;
          }
        }
        // Intercepte prioritairement un otage en cours d'escorte
        let carried = null;
        for (let hi = 0; hi < ctx.hostages.length; hi++) {
          if (ctx.hostages[hi].state === 'FOLLOWING') { carried = ctx.hostages[hi]; break; }
        }
        if (carried) {
          agent.sprinting = agent.stamina > 18;
          agent.crouching = false;
          moveAlongPath(agent, carried.x, carried.y, f.speed * 1.10, dt, ctx.gameMap, false);
          return;
        }
        // Sinon, défend strictement à l'intérieur du bâtiment fortifié autour des otages captifs
        const captives = [];
        for (let hi = 0; hi < ctx.hostages.length; hi++) {
          if (ctx.hostages[hi].state === 'CAPTIVE') captives.push(ctx.hostages[hi]);
        }
        if (captives.length > 0 && (!ai.lastKnownPos || ai.stateTimer <= 0)) {
          const anchor = captives[agent.id % captives.length];
          const sb = ctx.strongholdBounds;
          const ang = Math.random() * Math.PI * 2;
          const rad = 1.4 + Math.random() * 3.8;
          let tx = anchor.x + Math.cos(ang) * rad;
          let ty = anchor.y + Math.sin(ang) * rad;
          if (sb) {
            tx = Math.max(sb.x1 + 0.6, Math.min(sb.x2 - 0.6, tx));
            ty = Math.max(sb.y1 + 0.6, Math.min(sb.y2 - 0.6, ty));
          } else {
            const lim = ctx.gameMap.size - 2;
            tx = Math.max(2, Math.min(lim, tx));
            ty = Math.max(2, Math.min(lim, ty));
          }
          ai.lastKnownPos = { x: tx, y: ty };
          ai.state = 'PATROL';
          ai.stateTimer = 5.5 + Math.random() * 4.5;
          ai.ambushTimer = 3.0 + Math.random() * 3.5;
          ai.targetSearchSpotId = null;
        }
      }
    }

    // Revirement imprévisible de patrouille / déclenchement embuscade ou check d'angle
    ai.scanTimer -= dt;
    if (ai.scanTimer <= 0) {
      ai.scanTimer = 3.2 + Math.random() * 4.8;
      if (ai.state === 'PATROL') {
        const roll = Math.random();
        if ((pers === 'PRUDENT' || pers === 'RUSE') && roll < 0.34) {
          ai.ambushTimer = 1.4 + Math.random() * 1.4;
          return;
        } else if (roll < 0.62) {
          ai.scanPause = 0.4 + Math.random() * 0.6;
          return;
        }
      }
    }

    const isSiegeDef = ctx.gameVariant === 'SIEGE' && agent.faction === 'CRIMINAL';
    ai.decisionTimer -= dt;
    if (!isSiegeDef && ai.decisionTimer <= 0 && ai.state === 'PATROL' && ai.targetSearchSpotId === null) {
      ai.decisionTimer = 3.8 + Math.random() * 5.2;
      if (Math.random() < 0.48) {
        const spotProb = isBadTeam ? 0.68 : 0.30;
        const spot = Math.random() < spotProb ? pickRandomHidingSpot(ctx, ai.lastSpotId) : null;
        if (spot) {
          ai.targetSearchSpotId = spot.id;
          ai.lastKnownPos = { x: spot.enterX, y: spot.enterY };
        } else {
          const wp = ctx.gameMap.waypoints[Math.floor(Math.random() * ctx.gameMap.waypoints.length)];
          ai.lastKnownPos = { x: wp.x, y: wp.y };
        }
        ai.path = [];
        ai.pathTimer = 0;
      }
    }

    // Déplacement vers la dernière position connue, un casier aléatoire ou un point de patrouille
    ai.stateTimer -= dt;
    if (!isSiegeDef && (!ai.lastKnownPos || (ai.targetSearchSpotId === null && dist(agent.x, agent.y, ai.lastKnownPos.x, ai.lastKnownPos.y) < 1.15) || ai.stateTimer <= -3)) {
      const spotProb = isBadTeam ? 0.68 : 0.30;
      const spot = Math.random() < spotProb ? pickRandomHidingSpot(ctx, ai.lastSpotId) : null;
      if (spot) {
        ai.targetSearchSpotId = spot.id;
        ai.lastKnownPos = { x: spot.enterX, y: spot.enterY };
      } else {
        ai.targetSearchSpotId = null;
        const wp = ctx.gameMap.waypoints[Math.floor(Math.random() * ctx.gameMap.waypoints.length)];
        ai.lastKnownPos = { x: wp.x, y: wp.y };
      }
      ai.state = 'PATROL';
      ai.stateTimer = 4.5 + Math.random() * 4.5;
    }

    if (!ai.lastKnownPos) return;
    const rushing = (ai.state === 'INVESTIGATE' || (pers === 'AGGRESSIF' && Math.random() < 0.008)) && agent.stamina > 20;
    agent.sprinting = rushing;
    agent.crouching = false;
    const spd = f.speed * (rushing ? 1.18 : 0.94);
    moveAlongPath(agent, ai.lastKnownPos.x, ai.lastKnownPos.y, spd, dt, ctx.gameMap, false);
  }

  function updateAgentAI(agent, dt, ctx) {
    if (!agent.alive || agent.isPlayer || agent.isRemoteHuman || ctx.arrivalCutActive) return;
    if (agent.faction === 'SURVIVOR') {
      updateSurvivorAI(agent, dt, ctx);
    } else {
      updateArmedAI(agent, dt, ctx);
    }
  }

  window.Traque.AI = {
    updateAgentAI: updateAgentAI
  };
})();
