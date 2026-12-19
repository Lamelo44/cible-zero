window.Traque = window.Traque || {};

(function () {
  const C = window.Traque.Config;
  const P_CAT = window.Traque.Progression;
  const S_SET = window.Traque.Settings;
  const T = C.TILES;
  const P = C.PROPS;
  const TW = C.TILE_W;
  const TH = C.TILE_H;
  const WH = C.WALL_H;

  function hash2(x, y) {
    const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
    return n - Math.floor(n);
  }

  // === Cache de textures procédurales pré-calculées (performance 60 FPS + réalisme) ===
  const tileTexCache = {};
  let texturesReady = false;
  let lightCanvas = null;
  let lightCtx = null;

  function makeTileTexture(baseRgb, grainAmp, kind, variant) {
    const w = TW + 2;
    const h = TH + 2;
    const cv = document.createElement('canvas');
    cv.width = w;
    cv.height = h;
    const tctx = cv.getContext('2d');
    const ox = w * 0.5;
    const oy = 1;

    tctx.save();
    tctx.beginPath();
    tctx.moveTo(ox, oy);
    tctx.lineTo(ox + TW * 0.5, oy + TH * 0.5);
    tctx.lineTo(ox, oy + TH);
    tctx.lineTo(ox - TW * 0.5, oy + TH * 0.5);
    tctx.closePath();
    tctx.clip();

    // Base color
    tctx.fillStyle = 'rgb(' + baseRgb[0] + ',' + baseRgb[1] + ',' + baseRgb[2] + ')';
    tctx.fillRect(0, 0, w, h);

    // Micro-grain réaliste pixel par pixel
    const seedBase = variant * 31 + baseRgb[0] * 7;
    for (let i = 0; i < 82; i++) {
      const rx = hash2(i + seedBase, variant * 13) * w;
      const ry = hash2(variant * 19, i + seedBase) * h;
      const d = (hash2(i * 2.1, seedBase + i) - 0.5) * grainAmp * 2;
      const a = 0.08 + hash2(i, seedBase * 0.5) * 0.16;
      tctx.fillStyle = d > 0 ? 'rgba(255,255,255,' + a.toFixed(2) + ')' : 'rgba(0,0,0,' + (a * 1.45).toFixed(2) + ')';
      tctx.fillRect(rx, ry, kind === 'GRASS' ? 2 : 3, kind === 'GRASS' ? 3 : 2);
    }

    if (kind === 'ASPHALT') {
      // Bitume mouillé sombre : légers reflets minéraux & grain d'usure
      for (let m = 0; m < 10; m++) {
        const mx = ox + (hash2(m + seedBase, 3) - 0.5) * TW * 0.72;
        const my = oy + TH * 0.5 + (hash2(11, m + seedBase) - 0.5) * TH * 0.6;
        tctx.fillStyle = m % 2 === 0 ? 'rgba(148, 163, 184, 0.09)' : 'rgba(8, 12, 20, 0.24)';
        tctx.beginPath();
        tctx.ellipse(mx, my, 4.5 + (m % 3), 2.1, 0, 0, Math.PI * 2);
        tctx.fill();
      }
      if (variant % 2 === 0) {
        tctx.fillStyle = 'rgba(186, 230, 253, 0.045)';
        tctx.fillRect(0, 0, w, h);
      }
    } else if (kind === 'WOOD') {
      // Parquet chaud à lames alternées, veines & nœuds
      for (let idx = 0; idx < 4; idx++) {
        const s0 = idx * 0.25;
        const s1 = s0 + 0.25;
        const shade = idx % 2 === 0 ? 'rgba(255, 224, 178, 0.07)' : 'rgba(24, 12, 4, 0.14)';
        tctx.fillStyle = shade;
        tctx.beginPath();
        tctx.moveTo(ox - TW * 0.5 * s0, oy + TH * 0.5 * s0);
        tctx.lineTo(ox - TW * 0.5 * s1, oy + TH * 0.5 * s1);
        tctx.lineTo(ox + TW * 0.5 * (1 - s1), oy + TH * 0.5 * (1 + s1));
        tctx.lineTo(ox + TW * 0.5 * (1 - s0), oy + TH * 0.5 * (1 + s0));
        tctx.closePath();
        tctx.fill();
      }
      tctx.strokeStyle = 'rgba(30, 16, 6, 0.52)';
      tctx.lineWidth = 0.95;
      for (let s = 0.25; s <= 0.75; s += 0.25) {
        const ax = ox - TW * 0.5 * s;
        const ay = oy + TH * 0.5 * s;
        tctx.beginPath();
        tctx.moveTo(ax, ay);
        tctx.lineTo(ax + TW * 0.5, ay + TH * 0.5);
        tctx.stroke();
      }
      // Petit nœud de bois réaliste
      tctx.fillStyle = 'rgba(36, 18, 6, 0.42)';
      tctx.beginPath();
      tctx.ellipse(ox + (variant - 1.5) * 7, oy + TH * 0.48 + (variant % 2) * 3, 2.2, 1.0, 0.3, 0, Math.PI * 2);
      tctx.fill();
    } else if (kind === 'COBBLE') {
      // Pavés parisiens avec mortier profond & reflets sur les arêtes
      tctx.strokeStyle = 'rgba(14, 16, 22, 0.52)';
      tctx.lineWidth = 1.0;
      tctx.beginPath();
      tctx.moveTo(ox, oy); tctx.lineTo(ox, oy + TH);
      tctx.moveTo(ox - TW * 0.25, oy + TH * 0.25); tctx.lineTo(ox + TW * 0.25, oy + TH * 0.75);
      tctx.moveTo(ox + TW * 0.25, oy + TH * 0.25); tctx.lineTo(ox - TW * 0.25, oy + TH * 0.75);
      tctx.moveTo(ox - TW * 0.38, oy + TH * 0.38); tctx.lineTo(ox + TW * 0.12, oy + TH * 0.88);
      tctx.moveTo(ox - TW * 0.12, oy + TH * 0.12); tctx.lineTo(ox + TW * 0.38, oy + TH * 0.62);
      tctx.stroke();
      tctx.fillStyle = 'rgba(226, 232, 240, 0.08)';
      for (let c = 0; c < 6; c++) {
        const cx = ox + (hash2(c + seedBase, 19) - 0.5) * TW * 0.62;
        const cy = oy + TH * 0.5 + (hash2(13, c + seedBase) - 0.5) * TH * 0.5;
        tctx.beginPath(); tctx.ellipse(cx, cy, 4.2, 2.1, 0, 0, Math.PI * 2); tctx.fill();
      }
    } else if (kind === 'CONCRETE') {
      // Dalles béton industriel + joints de dilatation + taches d'huile subtiles
      tctx.strokeStyle = 'rgba(15, 23, 42, 0.38)';
      tctx.lineWidth = 0.85;
      tctx.beginPath();
      tctx.moveTo(ox - TW * 0.25, oy + TH * 0.25);
      tctx.lineTo(ox + TW * 0.25, oy + TH * 0.75);
      tctx.stroke();
      tctx.fillStyle = variant === 2 ? 'rgba(10, 12, 16, 0.24)' : 'rgba(148, 163, 184, 0.09)';
      tctx.beginPath();
      tctx.ellipse(ox + (variant - 1.5) * 8, oy + TH * 0.5, 11, 5, 0, 0, Math.PI * 2);
      tctx.fill();
    } else if (kind === 'GRASS') {
      // Brins d'herbe multi-tons + feuilles mortes automnales
      for (let g = 0; g < 20; g++) {
        const gx = ox + (hash2(g + seedBase, 7) - 0.5) * (TW * 0.74);
        const gy = oy + TH * 0.5 + (hash2(5, g + seedBase) - 0.5) * (TH * 0.65);
        tctx.fillStyle = g % 3 === 0 ? 'rgba(110, 178, 82, 0.58)' : 'rgba(34, 80, 32, 0.58)';
        tctx.fillRect(gx, gy - 2, 1.5, 3.8);
      }
      if (variant === 1 || variant === 3) {
        for (let f = 0; f < 3; f++) {
          const fx = ox + (hash2(f + seedBase, 29) - 0.5) * TW * 0.56;
          const fy = oy + TH * 0.5 + (hash2(31, f + seedBase) - 0.5) * TH * 0.44;
          tctx.fillStyle = f === 0 ? 'rgba(180, 83, 9, 0.52)' : 'rgba(146, 64, 14, 0.48)';
          tctx.beginPath(); tctx.ellipse(fx, fy, 2.1, 1.1, f * 0.8, 0, Math.PI * 2); tctx.fill();
        }
      }
    } else if (kind === 'WATER') {
      // Eau profonde du bassin portuaire avec ondulations bleu-sarcelle
      for (let wv = 0; wv < 5; wv++) {
        const wy = oy + 5 + wv * 5.2 + (hash2(wv + seedBase, 7) - 0.5) * 2.2;
        const wx = ox + (hash2(13, wv + seedBase) - 0.5) * 18;
        tctx.strokeStyle = wv % 2 === 0 ? 'rgba(56, 189, 248, 0.16)' : 'rgba(7, 22, 36, 0.34)';
        tctx.lineWidth = 1.4;
        tctx.beginPath();
        tctx.moveTo(wx - 11, wy);
        tctx.quadraticCurveTo(wx, wy + (wv % 2 === 0 ? -1.4 : 1.4), wx + 11, wy);
        tctx.stroke();
      }
    } else if (kind === 'METAL_DECK') {
      // Plaques d'acier rivetées des quais et du pont cargo
      tctx.strokeStyle = 'rgba(10, 16, 26, 0.48)';
      tctx.lineWidth = 0.9;
      tctx.beginPath();
      tctx.moveTo(ox - TW * 0.25, oy + TH * 0.25); tctx.lineTo(ox + TW * 0.25, oy + TH * 0.75);
      tctx.moveTo(ox + TW * 0.25, oy + TH * 0.25); tctx.lineTo(ox - TW * 0.25, oy + TH * 0.75);
      tctx.stroke();
      tctx.fillStyle = 'rgba(203, 213, 225, 0.22)';
      const rivets = [[-14, 15], [14, 15], [0, 8], [0, 24], [-6, 12], [6, 18]];
      for (let r = 0; r < rivets.length; r++) {
        tctx.fillRect(ox + rivets[r][0], oy + rivets[r][1], 1.5, 1.5);
      }
    } else if (kind === 'DOCK_PLANK') {
      // Planches en bois marin des passerelles & ponton
      tctx.strokeStyle = 'rgba(24, 14, 6, 0.56)';
      tctx.lineWidth = 1.05;
      for (let s = 0.2; s <= 0.8; s += 0.2) {
        const ax = ox - TW * 0.5 * s;
        const ay = oy + TH * 0.5 * s;
        tctx.beginPath();
        tctx.moveTo(ax, ay);
        tctx.lineTo(ax + TW * 0.5, ay + TH * 0.5);
        tctx.stroke();
      }
      tctx.fillStyle = 'rgba(226, 232, 240, 0.08)';
      tctx.fillRect(ox - 12, oy + 12, 24, 3);
    }

    tctx.restore();
    return cv;
  }

  // === Sprites radiaux pré-calculés (zéro createRadialGradient par frame) ===
  let lightPunchSprite = null;
  const glowSprites = {};
  const sharedDrawList = [];
  let minimapBgCanvas = null;
  let minimapBgMapRef = null;
  let minimapBgSize = 0;

  function makeRadialSprite(size, stops) {
    const cv = document.createElement('canvas');
    cv.width = size;
    cv.height = size;
    const c = cv.getContext('2d');
    const half = size * 0.5;
    const g = c.createRadialGradient(half, half, size * 0.04, half, half, half);
    for (let i = 0; i < stops.length; i++) g.addColorStop(stops[i][0], stops[i][1]);
    c.fillStyle = g;
    c.fillRect(0, 0, size, size);
    return cv;
  }

  function ensureTextures() {
    if (texturesReady) return;
    const defs = {
      ASPHALT:  { rgb: [38, 43, 52],  amp: 14, kind: 'ASPHALT' },
      SIDEWALK: { rgb: [86, 89, 96],  amp: 14, kind: 'SIDEWALK' },
      COBBLE:   { rgb: [76, 73, 70],  amp: 16, kind: 'COBBLE' },
      WOOD:     { rgb: [104, 73, 47], amp: 14, kind: 'WOOD' },
      CONCRETE:   { rgb: [68, 73, 81],  amp: 12, kind: 'CONCRETE' },
      GRASS:      { rgb: [44, 84, 42],  amp: 18, kind: 'GRASS' },
      WATER:      { rgb: [14, 42, 68],  amp: 10, kind: 'WATER' },
      METAL_DECK: { rgb: [56, 68, 82],  amp: 11, kind: 'METAL_DECK' },
      DOCK_PLANK: { rgb: [88, 72, 56],  amp: 15, kind: 'DOCK_PLANK' }
    };
    const keys = Object.keys(defs);
    for (let i = 0; i < keys.length; i++) {
      const k = keys[i];
      tileTexCache[k] = [];
      for (let v = 0; v < 4; v++) {
        const shift = (v - 1.5) * 4;
        const rgb = [
          Math.max(12, Math.min(220, Math.round(defs[k].rgb[0] + shift))),
          Math.max(12, Math.min(220, Math.round(defs[k].rgb[1] + shift))),
          Math.max(12, Math.min(220, Math.round(defs[k].rgb[2] + shift)))
        ];
        tileTexCache[k].push(makeTileTexture(rgb, defs[k].amp, defs[k].kind, v));
      }
    }
    lightPunchSprite = makeRadialSprite(128, [
      [0, 'rgba(0,0,0,1)'],
      [0.62, 'rgba(0,0,0,0.48)'],
      [1, 'rgba(0,0,0,0)']
    ]);
    glowSprites.streetWarm = makeRadialSprite(128, [[0, 'rgba(253, 224, 140, 0.30)'], [1, 'rgba(253, 224, 140, 0)']]);
    glowSprites.intWarm    = makeRadialSprite(128, [[0, 'rgba(253, 200, 118, 0.26)'], [1, 'rgba(0,0,0,0)']]);
    glowSprites.intCool    = makeRadialSprite(128, [[0, 'rgba(186, 230, 253, 0.24)'], [1, 'rgba(0,0,0,0)']]);
    glowSprites.polBlue    = makeRadialSprite(128, [[0, 'rgba(59, 130, 246, 0.44)'],  [1, 'rgba(0,0,0,0)']]);
    glowSprites.polRed     = makeRadialSprite(128, [[0, 'rgba(239, 68, 68, 0.36)'],   [1, 'rgba(0,0,0,0)']]);
    glowSprites.insOrange  = makeRadialSprite(128, [[0, 'rgba(249, 115, 22, 0.38)'],  [1, 'rgba(0,0,0,0)']]);
    glowSprites.raidBlue   = makeRadialSprite(128, [[0, 'rgba(96, 165, 250, 0.52)'],  [1, 'rgba(0,0,0,0)']]);
    glowSprites.raidWhite  = makeRadialSprite(128, [[0, 'rgba(226, 232, 240, 0.26)'], [1, 'rgba(0,0,0,0)']]);
    glowSprites.mist       = makeRadialSprite(128, [[0, 'rgba(148, 163, 184, 0.045)'],[1, 'rgba(148, 163, 184, 0)']]);
    texturesReady = true;
  }

  // === Cache statique par tuile (supprime hash2 + getTile voisins par frame) ===
  const TF_CURB_N = 1, TF_CURB_S = 2, TF_CURB_W = 4, TF_CURB_E = 8;
  const TF_DRAIN = 16, TF_PUDDLE = 32, TF_CRACK = 64, TF_MANHOLE = 128;
  const TF_RUG_RED = 256, TF_RUG_BLUE = 512, TF_SAFETY = 1024, TF_WALL_SHADOW = 2048;

  function ensureMapMeta(gameMap) {
    if (gameMap._renderMeta) return gameMap._renderMeta;
    const sz = gameMap.size;
    const meta = new Array(sz * sz);
    const isCurbT = function (nt) { return nt === T.SIDEWALK || nt === T.COBBLESTONE; };
    for (let ty = 0; ty < sz; ty++) {
      for (let tx = 0; tx < sz; tx++) {
        const tile = gameMap.tiles[ty][tx];
        const h = hash2(tx, ty);
        const h2 = hash2(tx * 1.7 + 9, ty * 1.3 + 4);
        const v = Math.floor(h * 4) % 4;
        let texKey = 'ASPHALT';
        if (tile === T.SIDEWALK) texKey = 'SIDEWALK';
        else if (tile === T.COBBLESTONE) texKey = 'COBBLE';
        else if (tile === T.WOOD_FLOOR) texKey = 'WOOD';
        else if (tile === T.CONCRETE) texKey = 'CONCRETE';
        else if (tile === T.GRASS) texKey = 'GRASS';
        else if (tile === T.WATER) texKey = 'WATER';
        else if (tile === T.METAL_DECK) texKey = 'METAL_DECK';
        else if (tile === T.DOCK_PLANK) texKey = 'DOCK_PLANK';

        let flags = 0;
        let xwalk = 0;
        if (gameMap.id === 'SAINT_MARTIN') {
          if (tile === T.ASPHALT) {
            if (h > 0.88 && ((ty >= 14 && ty <= 17) || (ty >= 33 && ty <= 35) || (ty >= 45 && ty <= 51) || (tx >= 16 && tx <= 18) || (tx >= 35 && tx <= 38) || (tx >= 48 && tx <= 52))) {
              flags |= TF_PUDDLE;
            }
            if (h2 > 0.86) flags |= TF_CRACK;
            if ((tx === 17 && ty === 16) || (tx === 36 && ty === 16) || (tx === 17 && ty === 34) || (tx === 36 && ty === 34) || (tx === 50 && ty === 34) || (tx === 24 && ty === 47) || (tx === 42 && ty === 47)) {
              flags |= TF_MANHOLE;
            }
            if ((tx === 15 || tx === 19 || tx === 34 || tx === 39) && (ty >= 45 && ty <= 50)) xwalk = 1;
            else if ((tx === 15 || tx === 34 || tx === 47) && (ty >= 14 && ty <= 17)) xwalk = 2;
            else if ((tx === 15 || tx === 34) && (ty >= 33 && ty <= 35)) xwalk = 3;
            else if ((ty === 13 || ty === 18 || ty === 32 || ty === 36) && ((tx >= 16 && tx <= 18) || (tx >= 35 && tx <= 38))) xwalk = 4;
            else if ((ty === 48 || ty === 15 || ty === 34) && tx % 3 === 0) xwalk = 5;
            else if ((tx === 17 || tx === 36 || tx === 50) && ty % 3 === 0) xwalk = 6;
            if (isCurbT(gameMap.getTile(tx, ty - 1))) {
              flags |= TF_CURB_N;
              if (tx % 9 === 2) flags |= TF_DRAIN;
            }
            if (isCurbT(gameMap.getTile(tx, ty + 1))) flags |= TF_CURB_S;
            if (isCurbT(gameMap.getTile(tx - 1, ty))) flags |= TF_CURB_W;
            if (isCurbT(gameMap.getTile(tx + 1, ty))) flags |= TF_CURB_E;
          } else if (tile === T.WOOD_FLOOR && ((tx >= 21 && tx <= 24 && ty >= 5 && ty <= 6) || (tx >= 28 && tx <= 31 && ty >= 7 && ty <= 10) || (tx >= 22 && tx <= 25 && ty >= 21 && ty <= 23) || (tx >= 29 && tx <= 32 && ty >= 27 && ty <= 29))) {
            flags |= (tx >= 28 ? TF_RUG_BLUE : TF_RUG_RED);
          } else if (tile === T.CONCRETE && (((tx === 6 || tx === 7) && ty === 12) || (tx === 14 && (ty === 6 || ty === 7)) || ((tx === 42 || tx === 43) && (ty === 20 || ty === 28)))) {
            flags |= TF_SAFETY;
          }
        } else {
          // Terminal Portuaire (PORT_CARGO)
          if (tile === T.ASPHALT) {
            if (h > 0.87 && ((ty >= 45 && ty <= 51) || (tx >= 48 && tx <= 52) || ty === 12 || ty === 13 || ty === 33 || ty === 34)) {
              flags |= TF_PUDDLE;
            }
            if (h2 > 0.86) flags |= TF_CRACK;
            if ((tx === 24 && ty === 47) || (tx === 42 && ty === 47) || (tx === 50 && ty === 24) || (tx === 32 && ty === 12) || (tx === 28 && ty === 33)) {
              flags |= TF_MANHOLE;
            }
            if ((ty === 48 || ty === 12 || ty === 33) && tx % 3 === 0) xwalk = 5;
            else if (tx === 50 && ty % 3 === 0) xwalk = 6;
            if (gameMap.getTile(tx, ty - 1) === T.CONCRETE || isCurbT(gameMap.getTile(tx, ty - 1))) flags |= TF_CURB_N;
            if (gameMap.getTile(tx, ty + 1) === T.CONCRETE || isCurbT(gameMap.getTile(tx, ty + 1))) flags |= TF_CURB_S;
            if (gameMap.getTile(tx - 1, ty) === T.CONCRETE || isCurbT(gameMap.getTile(tx - 1, ty))) flags |= TF_CURB_W;
            if (gameMap.getTile(tx + 1, ty) === T.CONCRETE || isCurbT(gameMap.getTile(tx + 1, ty))) flags |= TF_CURB_E;
          } else if (tile === T.METAL_DECK) {
            if (gameMap.getTile(tx - 1, ty) === T.WATER || gameMap.getTile(tx + 1, ty) === T.WATER || gameMap.getTile(tx, ty - 1) === T.WATER || gameMap.getTile(tx, ty + 1) === T.WATER) {
              flags |= TF_SAFETY;
            }
          } else if (tile === T.CONCRETE && (((tx === 19 || tx === 20 || tx === 31 || tx === 32) && ty === 10) || ((tx === 7 || tx === 8) && (ty === 34 || ty === 42)))) {
            flags |= TF_SAFETY;
          }
        }
        if (!gameMap.isWallTile(tile) && (gameMap.isWallTile(gameMap.getTile(tx - 1, ty)) || gameMap.isWallTile(gameMap.getTile(tx, ty - 1)))) {
          flags |= TF_WALL_SHADOW;
        }
        meta[ty * sz + tx] = { tex: tileTexCache[texKey][v], flags: flags, xwalk: xwalk, h: h, h2: h2 };
      }
    }
    gameMap._renderMeta = meta;
    return meta;
  }

  function drawIsoDiamond(ctx, sx, sy, w, h) {
    const hw = w * 0.5;
    const hh = h * 0.5;
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.lineTo(sx + hw, sy + hh);
    ctx.lineTo(sx, sy + h);
    ctx.lineTo(sx - hw, sy + hh);
    ctx.closePath();
  }

  function drawIsoBox(ctx, cx, cy, sizeX, sizeY, baseZ, topZ, topColor, leftColor, rightColor, alpha, rimColor) {
    const hx = sizeX * 0.5;
    const hy = sizeY * 0.5;
    const pTop = C.worldToScreen(cx - hx, cy - hy, 0);
    const pRight = C.worldToScreen(cx + hx, cy - hy, 0);
    const pBot = C.worldToScreen(cx + hx, cy + hy, 0);
    const pLeft = C.worldToScreen(cx - hx, cy + hy, 0);

    const hasAlpha = alpha !== undefined && alpha < 1;
    if (hasAlpha) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
    }

    ctx.fillStyle = leftColor;
    ctx.beginPath();
    ctx.moveTo(pLeft.x, pLeft.y - baseZ);
    ctx.lineTo(pBot.x, pBot.y - baseZ);
    ctx.lineTo(pBot.x, pBot.y - topZ);
    ctx.lineTo(pLeft.x, pLeft.y - topZ);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = rightColor;
    ctx.beginPath();
    ctx.moveTo(pBot.x, pBot.y - baseZ);
    ctx.lineTo(pRight.x, pRight.y - baseZ);
    ctx.lineTo(pRight.x, pRight.y - topZ);
    ctx.lineTo(pBot.x, pBot.y - topZ);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = topColor;
    ctx.beginPath();
    ctx.moveTo(pTop.x, pTop.y - topZ);
    ctx.lineTo(pRight.x, pRight.y - topZ);
    ctx.lineTo(pBot.x, pBot.y - topZ);
    ctx.lineTo(pLeft.x, pLeft.y - topZ);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = rimColor || 'rgba(0,0,0,0.34)';
    ctx.lineWidth = rimColor ? 1.0 : 0.75;
    ctx.stroke();

    if (hasAlpha) ctx.restore();
    return { pTop: pTop, pRight: pRight, pBot: pBot, pLeft: pLeft };
  }

  function renderTile(ctx, tile, tx, ty, gameMap, time, qSpec, meta) {
    const p = C.worldToScreen(tx, ty, 0);
    const flags = meta.flags;
    ctx.drawImage(meta.tex, p.x - TW * 0.5 - 1, p.y - 1);

    if (tile === T.WATER) {
      const wave = Math.sin(time * 2.2 + tx * 0.9 + ty * 0.7);
      ctx.strokeStyle = 'rgba(125, 211, 252,' + (0.16 + 0.08 * wave).toFixed(2) + ')';
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      ctx.moveTo(p.x - 10 + wave * 3, p.y + TH * 0.42);
      ctx.lineTo(p.x + 2 + wave * 3, p.y + TH * 0.42 - 1.5);
      ctx.moveTo(p.x - 2 - wave * 2.5, p.y + TH * 0.66);
      ctx.lineTo(p.x + 11 - wave * 2.5, p.y + TH * 0.66 - 1.0);
      ctx.stroke();
      return;
    }

    if (tile === T.ASPHALT) {
      if (qSpec.puddles && (flags & TF_PUDDLE)) {
        let refl = 'rgba(186, 230, 253, 0.14)';
        const p1 = gameMap.policeCar1;
        const p2 = gameMap.policeCar2;
        const rv = gameMap.raidVan;
        const it = gameMap.insurgentTruck;
        if (p1.active && ((tx - p1.x) * (tx - p1.x) + (ty - p1.y) * (ty - p1.y)) < 49) {
          refl = Math.sin(time * 10) > 0 ? 'rgba(59, 130, 246, 0.28)' : 'rgba(239, 68, 68, 0.24)';
        } else if (p2.active && ((tx - p2.x) * (tx - p2.x) + (ty - p2.y) * (ty - p2.y)) < 49) {
          refl = Math.sin(time * 10 + 2) > 0 ? 'rgba(59, 130, 246, 0.28)' : 'rgba(239, 68, 68, 0.24)';
        } else if (rv.active && ((tx - rv.x) * (tx - rv.x) + (ty - rv.y) * (ty - rv.y)) < 64) {
          refl = Math.sin(time * 12) > 0 ? 'rgba(96, 165, 250, 0.30)' : 'rgba(226, 232, 240, 0.20)';
        } else if (it && it.active && ((tx - it.x) * (tx - it.x) + (ty - it.y) * (ty - it.y)) < 49) {
          refl = 'rgba(249, 115, 22, 0.24)';
        }
        ctx.fillStyle = 'rgba(10, 16, 26, 0.46)';
        ctx.beginPath();
        ctx.ellipse(p.x, p.y + TH * 0.5, 16.5, 7.8, 0.08, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = refl;
        ctx.beginPath();
        ctx.ellipse(p.x - 3, p.y + TH * 0.5 - 1, 10.5, 4.2, 0.08, 0, Math.PI * 2);
        ctx.fill();
        if (qSpec.rain) {
          const rp = ((time * 1.8 + meta.h * 7.3) % 1);
          ctx.strokeStyle = 'rgba(224, 242, 254,' + (0.28 * (1 - rp)).toFixed(2) + ')';
          ctx.lineWidth = 0.8;
          ctx.beginPath();
          ctx.ellipse(p.x + (meta.h2 - 0.5) * 10, p.y + TH * 0.5, 2 + rp * 8, 1 + rp * 3.8, 0, 0, Math.PI * 2);
          ctx.stroke();
        }
      }
      if (flags & TF_CRACK) {
        ctx.strokeStyle = 'rgba(8, 10, 16, 0.58)';
        ctx.lineWidth = 0.85;
        ctx.beginPath();
        ctx.moveTo(p.x - 11, p.y + 14);
        ctx.lineTo(p.x - 2, p.y + 17);
        ctx.lineTo(p.x + 8, p.y + 13);
        ctx.stroke();
      }
      if (flags & TF_MANHOLE) {
        ctx.fillStyle = '#242c38';
        ctx.strokeStyle = 'rgba(148,163,184,0.38)';
        ctx.lineWidth = 1.1;
        ctx.beginPath(); ctx.ellipse(p.x, p.y + TH * 0.5, 8.2, 4.3, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.strokeStyle = 'rgba(15,23,42,0.75)';
        ctx.lineWidth = 0.8;
        ctx.beginPath();
        ctx.moveTo(p.x - 5, p.y + TH * 0.5); ctx.lineTo(p.x + 5, p.y + TH * 0.5);
        ctx.moveTo(p.x, p.y + TH * 0.5 - 2.6); ctx.lineTo(p.x, p.y + TH * 0.5 + 2.6);
        ctx.stroke();
      }
      const xw = meta.xwalk;
      if (xw === 1) {
        ctx.fillStyle = 'rgba(226, 232, 240, 0.30)';
        const a = C.worldToScreen(tx + 0.14, ty + 0.22, 0);
        const b = C.worldToScreen(tx + 0.86, ty + 0.22, 0);
        const c = C.worldToScreen(tx + 0.86, ty + 0.62, 0);
        const d = C.worldToScreen(tx + 0.14, ty + 0.62, 0);
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.lineTo(c.x, c.y); ctx.lineTo(d.x, d.y); ctx.closePath(); ctx.fill();
      } else if (xw === 2 || xw === 3) {
        ctx.fillStyle = 'rgba(226, 232, 240, 0.28)';
        const a = C.worldToScreen(tx + 0.2, ty + 0.2, 0);
        const b = C.worldToScreen(tx + 0.8, ty + 0.2, 0);
        const c = C.worldToScreen(tx + 0.8, ty + 0.58, 0);
        const d = C.worldToScreen(tx + 0.2, ty + 0.58, 0);
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.lineTo(c.x, c.y); ctx.lineTo(d.x, d.y); ctx.closePath(); ctx.fill();
      } else if (xw === 4) {
        ctx.fillStyle = 'rgba(226, 232, 240, 0.26)';
        const a = C.worldToScreen(tx + 0.22, ty + 0.16, 0);
        const b = C.worldToScreen(tx + 0.62, ty + 0.16, 0);
        const c = C.worldToScreen(tx + 0.62, ty + 0.84, 0);
        const d = C.worldToScreen(tx + 0.22, ty + 0.84, 0);
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.lineTo(c.x, c.y); ctx.lineTo(d.x, d.y); ctx.closePath(); ctx.fill();
      } else if (xw === 5) {
        ctx.strokeStyle = 'rgba(226, 232, 240, 0.36)';
        ctx.lineWidth = 1.9;
        const a = C.worldToScreen(tx + 0.12, ty + 0.5, 0);
        const b = C.worldToScreen(tx + 0.88, ty + 0.5, 0);
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
      } else if (xw === 6) {
        ctx.strokeStyle = 'rgba(226, 232, 240, 0.30)';
        ctx.lineWidth = 1.7;
        const a = C.worldToScreen(tx + 0.5, ty + 0.12, 0);
        const b = C.worldToScreen(tx + 0.5, ty + 0.88, 0);
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
      }
      if (flags & TF_CURB_N) {
        const a = C.worldToScreen(tx, ty, 0);
        const b = C.worldToScreen(tx + 1, ty, 0);
        ctx.strokeStyle = 'rgba(203, 213, 225, 0.30)'; ctx.lineWidth = 2.6;
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
        if (flags & TF_DRAIN) {
          const g = C.worldToScreen(tx + 0.5, ty + 0.12, 0);
          ctx.fillStyle = '#0f172a'; ctx.fillRect(g.x - 4, g.y - 2, 8, 3.2);
        }
      }
      if (flags & TF_CURB_S) {
        const a = C.worldToScreen(tx, ty + 1, 0);
        const b = C.worldToScreen(tx + 1, ty + 1, 0);
        ctx.strokeStyle = 'rgba(148, 163, 184, 0.24)'; ctx.lineWidth = 2.2;
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
      }
      if (flags & TF_CURB_W) {
        const a = C.worldToScreen(tx, ty, 0);
        const b = C.worldToScreen(tx, ty + 1, 0);
        ctx.strokeStyle = 'rgba(203, 213, 225, 0.26)'; ctx.lineWidth = 2.3;
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
      }
      if (flags & TF_CURB_E) {
        const a = C.worldToScreen(tx + 1, ty, 0);
        const b = C.worldToScreen(tx + 1, ty + 1, 0);
        ctx.strokeStyle = 'rgba(148, 163, 184, 0.22)'; ctx.lineWidth = 2.1;
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
      }
    } else if (flags & (TF_RUG_RED | TF_RUG_BLUE)) {
      drawIsoDiamond(ctx, p.x, p.y + 1, TW * 0.9, TH * 0.9);
      ctx.fillStyle = (flags & TF_RUG_BLUE) ? 'rgba(30, 58, 95, 0.34)' : 'rgba(127, 29, 29, 0.30)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(251, 191, 36, 0.16)';
      ctx.lineWidth = 0.9;
      ctx.stroke();
    } else if (flags & TF_SAFETY) {
      const a = C.worldToScreen(tx, ty + 0.72, 0);
      const b = C.worldToScreen(tx + 1, ty + 0.72, 0);
      ctx.strokeStyle = 'rgba(250, 204, 21, 0.65)';
      ctx.lineWidth = 3.2;
      ctx.setLineDash([5, 4]);
      ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
      ctx.setLineDash([]);
    }

    if (flags & TF_WALL_SHADOW) {
      drawIsoDiamond(ctx, p.x, p.y, TW, TH);
      ctx.fillStyle = 'rgba(3, 6, 12, 0.34)';
      ctx.fill();
    }
  }

  function renderWallBloodForTile(ctx, box, tx, ty, wallBloodList, alpha, gameMap) {
    if (S_SET && !S_SET.get().gore) return;
    if (alpha < 0.35 || !wallBloodList.length) return;
    const list = (gameMap && gameMap.wallBloodByTile) ? gameMap.wallBloodByTile[ty * gameMap.size + tx] : wallBloodList;
    if (!list || !list.length) return;
    for (let i = 0; i < list.length; i++) {
      const wb = list[i];
      if (wb.tx !== tx || wb.ty !== ty) continue;
      let bx, by, footY;
      if (wb.side === 'SW') {
        bx = box.pLeft.x + (box.pBot.x - box.pLeft.x) * wb.u;
        footY = box.pLeft.y + (box.pBot.y - box.pLeft.y) * wb.u;
        by = footY - wb.z;
      } else {
        bx = box.pBot.x + (box.pRight.x - box.pBot.x) * wb.u;
        footY = box.pBot.y + (box.pRight.y - box.pBot.y) * wb.u;
        by = footY - wb.z;
      }
      const sc = wb.scale;
      // Impact principal + couronne sombre
      ctx.fillStyle = wb.dark ? 'rgba(68, 4, 4, 0.94)' : 'rgba(154, 16, 16, 0.9)';
      ctx.beginPath();
      ctx.ellipse(bx, by, 6.4 * sc, 4.6 * sc, 0.18, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(210, 28, 28, 0.52)';
      ctx.beginPath();
      ctx.ellipse(bx - 1.5, by - 0.8, 3.0 * sc, 2.0 * sc, 0, 0, Math.PI * 2);
      ctx.fill();
      // Longues coulures en cascade jusqu'au pied du mur + flaque
      const dripLen = Math.max(8, Math.min(footY - by, 14 * sc + (wb.z * 0.65)));
      ctx.fillStyle = wb.dark ? 'rgba(58, 3, 3, 0.92)' : 'rgba(128, 12, 12, 0.88)';
      ctx.fillRect(bx - 1.2, by, 2.2, dripLen);
      ctx.fillRect(bx + 2.4, by + 1, 1.4, dripLen * 0.72);
      ctx.fillRect(bx - 3.6, by + 1.5, 1.1, dripLen * 0.55);
      // Petite mare au pied du mur si la coulure atteint le sol
      if (by + dripLen >= footY - 2) {
        ctx.fillStyle = 'rgba(72, 4, 4, 0.85)';
        ctx.beginPath(); ctx.ellipse(bx, footY + 1.5, 6.2 * sc, 2.6 * sc, 0, 0, Math.PI * 2); ctx.fill();
      }
    }
  }

  function renderWall(ctx, tile, tx, ty, alpha, gameMap) {
    const cx = tx + 0.5;
    const cy = ty + 0.5;
    const h = hash2(tx, ty);
    if (tile === T.LOW_WALL) {
      drawIsoBox(ctx, cx, cy, 0.98, 0.98, 0, 15, '#7c8799', '#5a6372', '#424954', alpha, 'rgba(226,232,240,0.12)');
      drawIsoBox(ctx, cx, cy, 1.03, 1.03, 15, 18, '#a0abb9', '#6e7888', '#4c5462', alpha, 'rgba(226,232,240,0.22)');
      return;
    }
    // Reflet diagonal brillant sur la vitre + lueur chaude/froide variée selon l'immeuble
    if (tile === T.WINDOW) {
      drawIsoBox(ctx, cx, cy, 0.98, 0.98, 0, 14, '#7d6b5d', '#7c5545', '#5a3d31', alpha);
      const warmWin = h > 0.42;
      const wBox = drawIsoBox(
        ctx, cx, cy, 0.86, 0.86, 14, 33, '#bae6fd',
        warmWin ? 'rgba(245, 182, 92, 0.44)' : 'rgba(72, 158, 216, 0.54)',
        warmWin ? 'rgba(217, 130, 54, 0.36)' : 'rgba(56, 128, 188, 0.42)',
        alpha * 0.9, 'rgba(226,232,240,0.55)'
      );
      if (alpha > 0.45) {
        const mx = C.worldToScreen(cx, cy + 0.44, 0);
        ctx.save();
        ctx.globalAlpha = alpha;
        // Reflet oblique lumineux
        ctx.strokeStyle = 'rgba(224, 242, 254, 0.35)';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(wBox.pLeft.x + 3, wBox.pLeft.y - 28);
        ctx.lineTo(wBox.pLeft.x + 12, wBox.pLeft.y - 16);
        ctx.stroke();
        ctx.strokeStyle = 'rgba(24, 33, 48, 0.86)';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(mx.x, mx.y - 14); ctx.lineTo(mx.x, mx.y - 33);
        ctx.moveTo(wBox.pLeft.x, wBox.pLeft.y - 24); ctx.lineTo(wBox.pBot.x, wBox.pBot.y - 24);
        ctx.stroke();
        ctx.restore();
      }
      drawIsoBox(ctx, cx, cy, 1.03, 1.03, 33, WH, '#586577', '#3f4756', '#2c3340', alpha, 'rgba(226,232,240,0.22)');
      // Projection de lumière chaude/froide au sol sous la fenêtre
      if (alpha > 0.45) {
        const sp = C.worldToScreen(cx + 0.55, cy + 0.55, 0);
        const sg = ctx.createRadialGradient(sp.x, sp.y, 2, sp.x, sp.y, 34);
        sg.addColorStop(0, warmWin ? 'rgba(251, 191, 96, 0.24)' : 'rgba(96, 165, 250, 0.22)');
        sg.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = sg;
        ctx.beginPath(); ctx.ellipse(sp.x, sp.y, 34, 17, 0, 0, Math.PI * 2); ctx.fill();
      }
      return;
    }
    if (tile === T.WALL_BRICK) {
      const box = drawIsoBox(ctx, cx, cy, 1.0, 1.0, 0, WH - 3, '#526074', '#975e46', '#6c3f2e', alpha, 'rgba(226,232,240,0.1)');
      drawIsoBox(ctx, cx, cy, 1.04, 1.04, WH - 3, WH + 1, '#6f7e94', '#515e70', '#38424f', alpha, 'rgba(226,232,240,0.2)');
      if (alpha > 0.5) {
        // Patine humide en bas du mur + joints de brique
        ctx.fillStyle = 'rgba(15, 18, 24, 0.26)';
        ctx.beginPath();
        ctx.moveTo(box.pLeft.x, box.pLeft.y);
        ctx.lineTo(box.pBot.x, box.pBot.y);
        ctx.lineTo(box.pBot.x, box.pBot.y - 10);
        ctx.lineTo(box.pLeft.x, box.pLeft.y - 10);
        ctx.closePath(); ctx.fill();
        ctx.strokeStyle = 'rgba(42, 20, 14, 0.32)';
        ctx.lineWidth = 0.85;
        ctx.beginPath();
        for (let z = 9; z < WH - 3; z += 9) {
          ctx.moveTo(box.pLeft.x, box.pLeft.y - z);
          ctx.lineTo(box.pBot.x, box.pBot.y - z);
          ctx.lineTo(box.pRight.x, box.pRight.y - z);
        }
        ctx.stroke();
        // Gouttière zinc verticale parisienne
        if (h > 0.84 && h < 0.90) {
          ctx.strokeStyle = '#334155'; ctx.lineWidth = 2.6;
          ctx.beginPath();
          ctx.moveTo(box.pBot.x - 1, box.pBot.y);
          ctx.lineTo(box.pBot.x - 1, box.pBot.y - (WH + 1));
          ctx.stroke();
        }
        // Garde-corps fer forgé haussmannien
        if (h > 0.62 && h < 0.72) {
          ctx.strokeStyle = 'rgba(15, 23, 42, 0.82)'; ctx.lineWidth = 1.2;
          const r0x = box.pLeft.x + 3, r0y = box.pLeft.y - 31;
          const r1x = box.pBot.x - 3, r1y = box.pBot.y - 31;
          ctx.beginPath();
          ctx.moveTo(r0x, r0y); ctx.lineTo(r1x, r1y);
          ctx.moveTo(r0x, r0y - 7); ctx.lineTo(r1x, r1y - 7);
          for (let b = 0.15; b <= 0.85; b += 0.175) {
            const bx = r0x + (r1x - r0x) * b;
            const by = r0y + (r1y - r0y) * b;
            ctx.moveTo(bx, by); ctx.lineTo(bx, by - 7);
          }
          ctx.stroke();
        }
        // Affiche urbaine / graffiti discret
        if (h < 0.08 && tx > 2 && ty > 2) {
          ctx.fillStyle = h < 0.04 ? 'rgba(251, 191, 36, 0.42)' : 'rgba(56, 189, 248, 0.36)';
          ctx.fillRect(box.pLeft.x + 9, box.pLeft.y - 24, 9, 11);
        }
        if (h > 0.91 && tx > 2 && ty > 2 && tx < gameMap.size - 2 && ty < gameMap.size - 2) {
          drawIsoBox(ctx, cx, cy, 0.52, 0.44, WH + 1, WH + 8, '#64748b', '#475569', '#334155', alpha, 'rgba(226,232,240,0.16)');
        }
      }
      renderWallBloodForTile(ctx, box, tx, ty, gameMap.wallBlood, alpha, gameMap);
    } else if (tile === T.WALL_WAREHOUSE) {
      const box = drawIsoBox(ctx, cx, cy, 1.0, 1.0, 0, WH + 6, '#485669', '#64758b', '#414f60', alpha, 'rgba(226,232,240,0.14)');
      if (alpha > 0.5) {
        ctx.strokeStyle = 'rgba(15, 23, 42, 0.32)';
        ctx.lineWidth = 1.0;
        ctx.beginPath();
        for (let k = 0.2; k <= 0.8; k += 0.2) {
          const lx = box.pLeft.x + (box.pBot.x - box.pLeft.x) * k;
          const ly = box.pLeft.y + (box.pBot.y - box.pLeft.y) * k;
          ctx.moveTo(lx, ly); ctx.lineTo(lx, ly - (WH + 6));
          const rx = box.pBot.x + (box.pRight.x - box.pBot.x) * k;
          const ry = box.pBot.y + (box.pRight.y - box.pBot.y) * k;
          ctx.moveTo(rx, ry); ctx.lineTo(rx, ry - (WH + 6));
        }
        ctx.stroke();
        // Plaque danger industrielle / graffiti discret
        if (h < 0.12) {
          ctx.fillStyle = 'rgba(249, 115, 22, 0.48)';
          ctx.fillRect(box.pLeft.x + 8, box.pLeft.y - 26, 10, 6);
        }
        if (h > 0.85) {
          drawIsoBox(ctx, cx, cy, 0.54, 0.46, WH + 6, WH + 14, '#6b7a8f', '#475569', '#334155', alpha, 'rgba(226,232,240,0.16)');
        }
      }
      renderWallBloodForTile(ctx, box, tx, ty, gameMap.wallBlood, alpha, gameMap);
    } else if (tile === T.WALL_CONTAINER) {
      const palette = [
        ['#b91c1c', '#991b1b', '#691212'], // rouge cargo
        ['#2563eb', '#1e40af', '#142a72'], // bleu marine
        ['#0d9488', '#0f766e', '#094f4a'], // vert pétrole
        ['#d97706', '#b45309', '#78350f'], // ocre jaune
        ['#475569', '#334155', '#1e293b']  // gris acier
      ];
      const pal = palette[Math.abs((Math.floor(tx / 4) * 7 + Math.floor(ty / 3) * 13)) % palette.length];
      const box = drawIsoBox(ctx, cx, cy, 0.98, 0.98, 0, WH + 4, pal[0], pal[1], pal[2], alpha, 'rgba(226,232,240,0.18)');
      if (alpha > 0.45) {
        // Nervures verticales d'acier ondulé
        ctx.strokeStyle = 'rgba(0, 0, 0, 0.34)';
        ctx.lineWidth = 1.25;
        ctx.beginPath();
        for (let k = 0.16; k <= 0.85; k += 0.17) {
          const lx = box.pLeft.x + (box.pBot.x - box.pLeft.x) * k;
          const ly = box.pLeft.y + (box.pBot.y - box.pLeft.y) * k;
          ctx.moveTo(lx, ly - 3); ctx.lineTo(lx, ly - (WH + 1));
          const rx = box.pBot.x + (box.pRight.x - box.pBot.x) * k;
          const ry = box.pBot.y + (box.pRight.y - box.pBot.y) * k;
          ctx.moveTo(rx, ry - 3); ctx.lineTo(rx, ry - (WH + 1));
        }
        ctx.stroke();
        // Coins renforcés sombres & marquage blanc latéral
        ctx.fillStyle = 'rgba(15, 23, 42, 0.65)';
        ctx.fillRect(box.pLeft.x - 1, box.pLeft.y - (WH + 4), 3, 4);
        ctx.fillRect(box.pBot.x - 1.5, box.pBot.y - (WH + 4), 3, 4);
        ctx.fillStyle = 'rgba(248, 250, 252, 0.48)';
        ctx.fillRect(box.pLeft.x + 8, box.pLeft.y - 26, 9, 4);
      }
      renderWallBloodForTile(ctx, box, tx, ty, gameMap.wallBlood, alpha, gameMap);
    } else {
      const box = drawIsoBox(ctx, cx, cy, 1.0, 1.0, 0, WH - 2, '#566273', '#6e7786', '#4d5563', alpha, 'rgba(226,232,240,0.12)');
      drawIsoBox(ctx, cx, cy, 1.03, 1.03, WH - 2, WH + 1, '#717f92', '#525b69', '#3d4450', alpha, 'rgba(226,232,240,0.2)');
      if (alpha > 0.5 && h > 0.72) {
        ctx.strokeStyle = 'rgba(15, 23, 42, 0.34)'; ctx.lineWidth = 0.9;
        ctx.beginPath();
        ctx.moveTo(box.pLeft.x + 12, box.pLeft.y); ctx.lineTo(box.pLeft.x + 12, box.pLeft.y - (WH - 2));
        ctx.stroke();
      }
      renderWallBloodForTile(ctx, box, tx, ty, gameMap.wallBlood, alpha, gameMap);
    }
  }

  function renderHeadlightBeam(ctx, x, y, len, spread, color) {
    const o = C.worldToScreen(x, y, 7);
    const l1 = C.worldToScreen(x + len, y - spread, 0);
    const l2 = C.worldToScreen(x + len, y + spread, 0);
    const g = ctx.createLinearGradient(o.x, o.y, (l1.x + l2.x) * 0.5, (l1.y + l2.y) * 0.5);
    g.addColorStop(0, color);
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(o.x, o.y); ctx.lineTo(l1.x, l1.y); ctx.lineTo(l2.x, l2.y);
    ctx.closePath(); ctx.fill();
  }

  // === Roue isométrique 3D réaliste (pneu épais, bande de roulement, disque, étrier, 5 bâtons alliage) ===
  function drawIsoWheel(ctx, cx, cy, heading, radiusWorld, radiusZ, widthWorld, spinAngle, sideSign, zLift) {
    const lift = zLift || 0;
    const ch = Math.cos(heading);
    const sh = Math.sin(heading);
    const nx = -sh * sideSign;
    const ny = ch * sideSign;
    const camDot = nx + ny; // > 0 => face extérieure tournée vers la caméra
    const segs = 14;
    const outer = [];
    const inner = [];
    for (let i = 0; i < segs; i++) {
      const a = (i / segs) * Math.PI * 2;
      const ca = Math.cos(a) * radiusWorld;
      const sa = Math.sin(a) * radiusZ;
      const px = cx + ch * ca;
      const py = cy + sh * ca;
      const pz = radiusZ + sa + lift;
      outer.push(C.worldToScreen(px + nx * widthWorld * 0.5, py + ny * widthWorld * 0.5, pz));
      inner.push(C.worldToScreen(px - nx * widthWorld * 0.5, py - ny * widthWorld * 0.5, pz));
    }

    // Bande de roulement 3D (volume du pneu)
    for (let i = 0; i < segs; i++) {
      const j = (i + 1) % segs;
      const treadA = ((i / segs) * Math.PI * 2) + (spinAngle || 0);
      const rib = Math.sin(treadA * 5) > 0.15;
      ctx.fillStyle = rib ? '#191f2a' : '#0b0e14';
      ctx.beginPath();
      ctx.moveTo(outer[i].x, outer[i].y);
      ctx.lineTo(outer[j].x, outer[j].y);
      ctx.lineTo(inner[j].x, inner[j].y);
      ctx.lineTo(inner[i].x, inner[i].y);
      ctx.closePath();
      ctx.fill();
    }

    // Face arrière sombre si la roue est du côté opposé
    if (camDot <= -0.18) {
      ctx.fillStyle = '#090c12';
      ctx.beginPath();
      for (let i = 0; i < segs; i++) {
        if (i === 0) ctx.moveTo(inner[i].x, inner[i].y);
        else ctx.lineTo(inner[i].x, inner[i].y);
      }
      ctx.closePath();
      ctx.fill();
      return;
    }

    // Flanc caoutchouc extérieur
    ctx.fillStyle = '#141922';
    ctx.strokeStyle = '#2d3748';
    ctx.lineWidth = 1.0;
    ctx.beginPath();
    for (let i = 0; i < segs; i++) {
      if (i === 0) ctx.moveTo(outer[i].x, outer[i].y);
      else ctx.lineTo(outer[i].x, outer[i].y);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Repère local sur le flanc extérieur de la roue
    const wFace = function (radFrac, ang) {
      const ca = Math.cos(ang) * radiusWorld * radFrac;
      const sa = Math.sin(ang) * radiusZ * radFrac;
      return C.worldToScreen(
        cx + ch * ca + nx * widthWorld * 0.5,
        cy + sh * ca + ny * widthWorld * 0.5,
        radiusZ + sa + lift
      );
    };

    // Disque de frein sombre encastré
    ctx.fillStyle = '#1c2433';
    ctx.beginPath();
    for (let i = 0; i < 12; i++) {
      const pt = wFace(0.62, (i / 12) * Math.PI * 2);
      if (i === 0) ctx.moveTo(pt.x, pt.y); else ctx.lineTo(pt.x, pt.y);
    }
    ctx.closePath();
    ctx.fill();

    // Étrier de frein rouge
    const c1 = wFace(0.55, 0.35);
    const c2 = wFace(0.55, 1.05);
    ctx.strokeStyle = '#dc2626';
    ctx.lineWidth = 2.0;
    ctx.beginPath(); ctx.moveTo(c1.x, c1.y); ctx.lineTo(c2.x, c2.y); ctx.stroke();

    // Anneau jante alliage métallique
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 1.7;
    ctx.beginPath();
    for (let i = 0; i < 12; i++) {
      const pt = wFace(0.64, (i / 12) * Math.PI * 2);
      if (i === 0) ctx.moveTo(pt.x, pt.y); else ctx.lineTo(pt.x, pt.y);
    }
    ctx.closePath();
    ctx.stroke();

    // 5 bâtons en alliage qui tournent avec spinAngle
    const hub = wFace(0, 0);
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 1.5;
    for (let s = 0; s < 5; s++) {
      const a = (spinAngle || 0) + (s / 5) * Math.PI * 2;
      const tip = wFace(0.61, a);
      ctx.beginPath(); ctx.moveTo(hub.x, hub.y); ctx.lineTo(tip.x, tip.y); ctx.stroke();
    }

    // Moyeu central
    ctx.fillStyle = '#e2e8f0';
    ctx.beginPath(); ctx.arc(hub.x, hub.y, 1.9, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#334155';
    ctx.beginPath(); ctx.arc(hub.x, hub.y, 0.9, 0, Math.PI * 2); ctx.fill();
  }

  function shadeHex(hex, factor) {
    const r = Math.max(0, Math.min(255, Math.round(parseInt(hex.slice(1, 3), 16) * factor)));
    const g = Math.max(0, Math.min(255, Math.round(parseInt(hex.slice(3, 5), 16) * factor)));
    const b = Math.max(0, Math.min(255, Math.round(parseInt(hex.slice(5, 7), 16) * factor)));
    return 'rgb(' + r + ',' + g + ',' + b + ')';
  }

  function fillQuad(ctx, a, b, c, d, fill, stroke, lw) {
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(b.x, b.y);
    ctx.lineTo(c.x, c.y);
    ctx.lineTo(d.x, d.y);
    ctx.closePath();
    ctx.fill();
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = lw || 0.8;
      ctx.stroke();
    }
  }

  function drawOrientedBox(ctx, vPt, ch, sh, x0, x1, y0, y1, z0, z1, topCol, sideCol, endCol, strokeCol) {
    const b00 = vPt(x0, y0, z0), b10 = vPt(x1, y0, z0), b11 = vPt(x1, y1, z0), b01 = vPt(x0, y1, z0);
    const t00 = vPt(x0, y0, z1), t10 = vPt(x1, y0, z1), t11 = vPt(x1, y1, z1), t01 = vPt(x0, y1, z1);
    const faces = [
      { pts: [b10, b11, t11, t10], nx: ch,  ny: sh,  col: endCol  }, // avant (+x)
      { pts: [b01, b00, t00, t01], nx: -ch, ny: -sh, col: endCol  }, // arrière (-x)
      { pts: [b11, b01, t01, t11], nx: -sh, ny: ch,  col: sideCol }, // droite (+y)
      { pts: [b00, b10, t10, t00], nx: sh,  ny: -ch, col: sideCol }  // gauche (-y)
    ];
    for (let i = 0; i < faces.length; i++) {
      const f = faces[i];
      if (f.nx + f.ny > -0.02) {
        const sun = 0.78 + 0.28 * Math.max(-0.6, Math.min(0.8, (f.ny - f.nx) * 0.6));
        const col = f.col.charAt(0) === '#' ? shadeHex(f.col, sun) : f.col;
        fillQuad(ctx, f.pts[0], f.pts[1], f.pts[2], f.pts[3], col, strokeCol, 0.75);
      }
    }
    fillQuad(ctx, t00, t10, t11, t01, topCol, strokeCol, 0.8);
  }

  function renderCriminalVan(ctx, prop, time) {
    const h = prop.heading !== undefined ? prop.heading : -1.95;
    const ch = Math.cos(h);
    const sh = Math.sin(h);
    const bob = prop.moving ? Math.sin(time * 34) * 0.9 : 0;
    const pitch = prop.pitch || 0;
    const roll = prop.roll || 0;
    const steer = prop.steerAngle || 0;
    const spin = prop.wheelSpin || 0;
    const doorAng = prop.doorAngle || 0;
    const rightVisible = (-sh + ch) > 0;
    const leftVisible = (sh - ch) > 0;
    const rearVisible = (-ch - sh) > -0.06;
    const frontVisible = (ch + sh) > -0.02;

    const vPt = function (lx, ly, lz) {
      const wx = prop.x + lx * ch - ly * sh;
      const wy = prop.y + lx * sh + ly * ch;
      return C.worldToScreen(wx, wy, lz + bob + lx * pitch + ly * roll);
    };
    const wPos = function (lx, ly) {
      return { x: prop.x + lx * ch - ly * sh, y: prop.y + lx * sh + ly * ch };
    };

    // 1. Ombre portée orientée multi-couches
    const sh0 = C.worldToScreen(prop.x + (-1.28) * ch - (-0.64) * sh, prop.y + (-1.28) * sh + (-0.64) * ch, 0);
    const sh1 = C.worldToScreen(prop.x + (1.28) * ch - (-0.64) * sh, prop.y + (1.28) * sh + (-0.64) * ch, 0);
    const sh2 = C.worldToScreen(prop.x + (1.28) * ch - (0.64) * sh, prop.y + (1.28) * sh + (0.64) * ch, 0);
    const sh3 = C.worldToScreen(prop.x + (-1.28) * ch - (0.64) * sh, prop.y + (-1.28) * sh + (0.64) * ch, 0);
    fillQuad(ctx, sh0, sh1, sh2, sh3, 'rgba(0,0,0,0.48)');
    const cGnd = C.worldToScreen(prop.x, prop.y, 0);
    ctx.fillStyle = 'rgba(0,0,0,0.22)';
    ctx.beginPath(); ctx.ellipse(cGnd.x, cGnd.y + 2, 62, 29, 0.25, 0, Math.PI * 2); ctx.fill();

    // 2. Faisceaux de phares LED directionnels + halo de freinage & intérieur rouge
    if (prop.headlightsOn !== false) {
      const beamAlpha = prop.moving ? 0.26 : 0.13;
      const beamLen = prop.moving ? 4.4 : 2.6;
      const sides = [-0.33, 0.33];
      for (let i = 0; i < sides.length; i++) {
        const o = vPt(1.16, sides[i], 11);
        const l1 = C.worldToScreen(prop.x + (1.16 + beamLen) * ch - (sides[i] - 0.65) * sh, prop.y + (1.16 + beamLen) * sh + (sides[i] - 0.65) * ch, 0);
        const l2 = C.worldToScreen(prop.x + (1.16 + beamLen) * ch - (sides[i] + 0.65) * sh, prop.y + (1.16 + beamLen) * sh + (sides[i] + 0.65) * ch, 0);
        const g = ctx.createLinearGradient(o.x, o.y, (l1.x + l2.x) * 0.5, (l1.y + l2.y) * 0.5);
        g.addColorStop(0, 'rgba(254, 249, 200,' + beamAlpha + ')');
        g.addColorStop(1, 'rgba(254, 249, 200, 0)');
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.moveTo(o.x, o.y); ctx.lineTo(l1.x, l1.y); ctx.lineTo(l2.x, l2.y); ctx.closePath(); ctx.fill();
      }
    }

    if (prop.braking || prop.drifting) {
      const rb = vPt(-1.26, 0, 2);
      const rg = ctx.createRadialGradient(rb.x, rb.y, 4, rb.x, rb.y, 68);
      rg.addColorStop(0, 'rgba(239, 68, 68, 0.62)');
      rg.addColorStop(1, 'rgba(239, 68, 68, 0)');
      ctx.fillStyle = rg;
      ctx.beginPath(); ctx.ellipse(rb.x, rb.y, 68, 34, 0, 0, Math.PI * 2); ctx.fill();
    }

    if ((prop.interiorLight || 0) > 0.05) {
      const ig = vPt(-1.52, 0, 1);
      const gInt = ctx.createRadialGradient(ig.x, ig.y, 4, ig.x, ig.y, 56);
      gInt.addColorStop(0, 'rgba(220, 38, 38,' + (0.44 * prop.interiorLight).toFixed(2) + ')');
      gInt.addColorStop(1, 'rgba(220, 38, 38, 0)');
      ctx.fillStyle = gInt;
      ctx.beginPath(); ctx.ellipse(ig.x, ig.y, 56, 28, 0, 0, Math.PI * 2); ctx.fill();
    }

    // 3. Roues du côté opposé (dessinées sous le châssis)
    const wheelDefs = [
      { lx: -0.68, ly: -0.49, side: -1, front: false },
      { lx:  0.70, ly: -0.49, side: -1, front: true  },
      { lx: -0.68, ly:  0.49, side:  1, front: false },
      { lx:  0.70, ly:  0.49, side:  1, front: true  }
    ];
    for (let i = 0; i < wheelDefs.length; i++) {
      const wd = wheelDefs[i];
      const wnx = -sh * wd.side;
      const wny = ch * wd.side;
      if (wnx + wny <= 0) {
        const wp = wPos(wd.lx, wd.ly);
        drawIsoWheel(ctx, wp.x, wp.y, h + (wd.front ? steer : 0), 0.25, 7.6, 0.14, spin, wd.side, 0);
      }
    }

    // 4. Châssis inférieur & pot d'échappement
    drawOrientedBox(ctx, vPt, ch, sh, -1.18, 1.15, -0.46, 0.46, 5, 7.8, '#141923', '#0b0e14', '#080b10');
    const ex1 = vPt(-1.18, -0.34, 6.2), ex2 = vPt(-1.30, -0.34, 6.0);
    ctx.strokeStyle = '#64748b'; ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.moveTo(ex1.x, ex1.y); ctx.lineTo(ex2.x, ex2.y); ctx.stroke();

    // Caisse cargo blindée noir mat
    drawOrientedBox(ctx, vPt, ch, sh, -1.16, 0.42, -0.52, 0.52, 7.8, 33.5, '#2b3547', '#1a2333', '#131926', 'rgba(148,163,184,0.16)');
    // Capot avant incliné
    const hd0 = vPt(0.42, -0.50, 20.5), hd1 = vPt(1.16, -0.46, 17.5), hd2 = vPt(1.16, 0.46, 17.5), hd3 = vPt(0.42, 0.50, 20.5);
    drawOrientedBox(ctx, vPt, ch, sh, 0.42, 1.16, -0.49, 0.49, 7.8, 17.5, '#333f54', '#1d2638', '#141b28', 'rgba(148,163,184,0.16)');
    fillQuad(ctx, hd0, hd1, hd2, hd3, '#3b4861', 'rgba(148,163,184,0.22)', 0.8);

    // Pare-brise incliné teinté + reflet ciel diagonal
    const ws0 = vPt(0.40, -0.47, 32.0), ws1 = vPt(0.76, -0.47, 20.2), ws2 = vPt(0.76, 0.47, 20.2), ws3 = vPt(0.40, 0.47, 32.0);
    fillQuad(ctx, ws0, ws1, ws2, ws3, '#172536', 'rgba(148,163,184,0.34)', 1.0);
    if (frontVisible || rightVisible || leftVisible) {
      const g0 = vPt(0.48, -0.25, 29.5), g1 = vPt(0.68, -0.10, 22.8);
      ctx.strokeStyle = 'rgba(186, 230, 253, 0.34)'; ctx.lineWidth = 2.8;
      ctx.beginPath(); ctx.moveTo(g0.x, g0.y); ctx.lineTo(g1.x, g1.y); ctx.stroke();
    }

    // Détails latéraux (bande tactique rouge, vitres cabine, porte coulissante, marchepied, passages de roue)
    const drawFlank = function (sy) {
      // Bande tactique rouge mat
      fillQuad(ctx, vPt(-1.14, sy, 14.5), vPt(0.40, sy, 14.5), vPt(0.40, sy, 16.5), vPt(-1.14, sy, 16.5), '#b91c1c');
      fillQuad(ctx, vPt(-1.14, sy, 16.5), vPt(0.40, sy, 16.5), vPt(0.40, sy, 17.3), vPt(-1.14, sy, 17.3), '#94a3b8');
      // Vitre latérale cabine & custode
      fillQuad(ctx, vPt(0.16, sy, 21.8), vPt(0.56, sy, 21.5), vPt(0.40, sy, 30.2), vPt(0.16, sy, 30.2), '#162436', 'rgba(148,163,184,0.28)', 0.8);
      // Joint de porte coulissante + poignée chromée
      const sm0 = vPt(-0.34, sy, 8.2), sm1 = vPt(-0.34, sy, 30.8);
      ctx.strokeStyle = 'rgba(5, 8, 14, 0.72)'; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(sm0.x, sm0.y); ctx.lineTo(sm1.x, sm1.y); ctx.stroke();
      const ph0 = vPt(-0.28, sy, 18.8), ph1 = vPt(-0.18, sy, 18.8);
      ctx.strokeStyle = '#cbd5e1'; ctx.lineWidth = 1.9;
      ctx.beginPath(); ctx.moveTo(ph0.x, ph0.y); ctx.lineTo(ph1.x, ph1.y); ctx.stroke();
      // Marchepied acier entre les roues
      fillQuad(ctx, vPt(-0.36, sy, 6.2), vPt(0.36, sy, 6.2), vPt(0.36, sy + (sy > 0 ? 0.08 : -0.08), 6.2), vPt(-0.36, sy + (sy > 0 ? 0.08 : -0.08), 6.2), '#334155', '#0f172a', 0.7);
      // Rétroviseur latéral
      const mr0 = vPt(0.52, sy, 22.8), mr1 = vPt(0.52, sy + (sy > 0 ? 0.17 : -0.17), 23.2);
      ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.moveTo(mr0.x, mr0.y); ctx.lineTo(mr1.x, mr1.y); ctx.stroke();
      ctx.fillStyle = '#1e293b'; ctx.beginPath(); ctx.arc(mr1.x, mr1.y, 2.3, 0, Math.PI * 2); ctx.fill();
      // Passages de roue sombres encastrés
      const archCenters = [-0.68, 0.70];
      for (let k = 0; k < archCenters.length; k++) {
        const ax = archCenters[k];
        ctx.fillStyle = '#05070c';
        ctx.beginPath();
        for (let i = 0; i <= 8; i++) {
          const ang = (i / 8) * Math.PI;
          const ap = vPt(ax + Math.cos(ang) * 0.29, sy * 1.015, 7.6 + Math.sin(ang) * 8.6);
          if (i === 0) ctx.moveTo(ap.x, ap.y); else ctx.lineTo(ap.x, ap.y);
        }
        ctx.closePath();
        ctx.fill();
      }
    };
    if (rightVisible) drawFlank(0.522);
    if (leftVisible) drawFlank(-0.522);

    // Galerie de toit, caisse tactique sanglée & antenne radio
    drawOrientedBox(ctx, vPt, ch, sh, -0.96, 0.28, -0.44, -0.39, 33.5, 35.6, '#475569', '#1e293b', '#0f172a');
    drawOrientedBox(ctx, vPt, ch, sh, -0.96, 0.28,  0.39,  0.44, 33.5, 35.6, '#475569', '#1e293b', '#0f172a');
    drawOrientedBox(ctx, vPt, ch, sh, -0.62, 0.08, -0.30,  0.30, 33.5, 38.2, '#3c495e', '#263042', '#1a2230', 'rgba(148,163,184,0.2)');
    const ant0 = vPt(0.18, -0.32, 33.5), ant1 = vPt(0.08, -0.32, 49.0);
    ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 1.1;
    ctx.beginPath(); ctx.moveTo(ant0.x, ant0.y); ctx.lineTo(ant1.x, ant1.y); ctx.stroke();

    // Pare-buffle avant en acier, calandre & phares LED
    if (frontVisible) {
      fillQuad(ctx, vPt(1.165, -0.32, 9.5), vPt(1.165, 0.32, 9.5), vPt(1.165, 0.32, 14.5), vPt(1.165, -0.32, 14.5), '#0b0e14', '#334155', 0.8);
      // Pare-buffle tubulaire
      const bb0 = vPt(1.24, -0.44, 8.5), bb1 = vPt(1.24, 0.44, 8.5), bb2 = vPt(1.24, 0.42, 15.8), bb3 = vPt(1.24, -0.42, 15.8);
      ctx.strokeStyle = '#475569'; ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.moveTo(bb0.x, bb0.y); ctx.lineTo(bb3.x, bb3.y); ctx.lineTo(bb2.x, bb2.y); ctx.lineTo(bb1.x, bb1.y); ctx.stroke();
      // Phares LED blancs
      const hlL = vPt(1.17, -0.37, 13.5), hlR = vPt(1.17, 0.37, 13.5);
      ctx.fillStyle = '#fef9c3';
      ctx.beginPath(); ctx.arc(hlL.x, hlL.y, 2.8, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(hlR.x, hlR.y, 2.8, 0, Math.PI * 2); ctx.fill();
    }

    // 5. Roues du côté visible (avec jantes alliage, étriers rouges & bâtons rotatifs)
    for (let i = 0; i < wheelDefs.length; i++) {
      const wd = wheelDefs[i];
      const wnx = -sh * wd.side;
      const wny = ch * wd.side;
      if (wnx + wny > 0) {
        const wp = wPos(wd.lx, wd.ly);
        drawIsoWheel(ctx, wp.x, wp.y, h + (wd.front ? steer : 0), 0.25, 7.6, 0.14, spin, wd.side, 0);
      }
    }

    // 6. Baie arrière intérieure illuminée en rouge, feux stop, warnings & DOUBLE PORTE 3D
    if (rearVisible) {
      // Pare-chocs marchepied arrière
      drawOrientedBox(ctx, vPt, ch, sh, -1.24, -1.16, -0.50, 0.50, 5.2, 8.2, '#2d3748', '#141922', '#0f172a');
      // Intérieur cargo sombre baigné de rouge quand les portes s'ouvrent
      if (doorAng > 0.04) {
        fillQuad(ctx, vPt(-1.155, -0.45, 8.4), vPt(-1.155, 0.45, 8.4), vPt(-1.155, 0.45, 30.8), vPt(-1.155, -0.45, 30.8), '#0a070b');
        const ir = vPt(-1.14, 0, 22);
        const ig = ctx.createRadialGradient(ir.x, ir.y, 2, ir.x, ir.y, 26);
        ig.addColorStop(0, 'rgba(239, 68, 68,' + (0.68 * (prop.interiorLight || 0.7)).toFixed(2) + ')');
        ig.addColorStop(1, 'rgba(239, 68, 68, 0)');
        ctx.fillStyle = ig;
        ctx.beginPath(); ctx.arc(ir.x, ir.y, 26, 0, Math.PI * 2); ctx.fill();
      }
      // Feux stop & position arrière
      const tlCol = (prop.braking || prop.drifting) ? '#ff2a2a' : '#b91c1c';
      const tlL = vPt(-1.17, -0.47, 13.8), tlR = vPt(-1.17, 0.47, 13.8);
      ctx.fillStyle = tlCol;
      ctx.fillRect(tlL.x - 2.4, tlL.y - 4.5, 4.8, 9);
      ctx.fillRect(tlR.x - 2.4, tlR.y - 4.5, 4.8, 9);
      // 3e feu stop en haut
      const tlTop = vPt(-1.17, 0, 32.0);
      ctx.fillStyle = (prop.braking || prop.drifting) ? '#ff4444' : '#7f1d1d';
      ctx.fillRect(tlTop.x - 6, tlTop.y - 1.5, 12, 3);
    }

    // Double porte arrière 3D articulée
    const drawRearDoor = function (hingeY, side) {
      const a = doorAng * 2.15;
      const len = 0.47;
      const dx = -Math.sin(a) * len;
      const dy = (side < 0 ? Math.cos(a) : -Math.cos(a)) * len;
      const p0b = vPt(-1.16, hingeY, 8.6);
      const p1b = vPt(-1.16 + dx, hingeY + dy, 8.6);
      const p1t = vPt(-1.16 + dx, hingeY + dy, 30.8);
      const p0t = vPt(-1.16, hingeY, 30.8);
      fillQuad(ctx, p0b, p1b, p1t, p0t, doorAng > 0.35 ? '#1c2433' : '#182130', 'rgba(148,163,184,0.34)', 0.9);
      // Vitre arrière sombre sur chaque battant
      const w0b = vPt(-1.16 + dx * 0.2, hingeY + dy * 0.2, 20.5);
      const w1b = vPt(-1.16 + dx * 0.82, hingeY + dy * 0.82, 20.5);
      const w1t = vPt(-1.16 + dx * 0.82, hingeY + dy * 0.82, 28.4);
      const w0t = vPt(-1.16 + dx * 0.2, hingeY + dy * 0.2, 28.4);
      fillQuad(ctx, w0b, w1b, w1t, w0t, '#0d1826', 'rgba(148,163,184,0.22)', 0.7);
    };
    if (rearVisible || doorAng > 0.08) {
      drawRearDoor(-0.49, -1);
      drawRearDoor(0.49, 1);
    }

    // Feux de détresse (warnings) orange aux 4 coins
    if (prop.hazardsOn && Math.floor(time * 4.2) % 2 === 0) {
      const hz = [vPt(-1.17, -0.49, 11.2), vPt(-1.17, 0.49, 11.2), vPt(1.17, -0.47, 11.8), vPt(1.17, 0.47, 11.8)];
      ctx.fillStyle = '#fb923c';
      for (let i = 0; i < hz.length; i++) {
        ctx.beginPath(); ctx.arc(hz[i].x, hz[i].y, 3.6, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = 'rgba(251, 146, 60, 0.30)';
      for (let i = 0; i < hz.length; i++) {
        ctx.beginPath(); ctx.arc(hz[i].x, hz[i].y, 10, 0, Math.PI * 2); ctx.fill();
      }
    }

    // Gyrophare tactique discret sur le toit
    const pulse = (prop.braking || prop.drifting) ? 1.0 : (0.45 + 0.55 * Math.sin(time * 6.5));
    const bk = vPt(-0.25, 0, 39.2);
    ctx.fillStyle = 'rgba(239, 68, 68,' + (pulse * 0.45).toFixed(2) + ')';
    ctx.beginPath(); ctx.arc(bk.x, bk.y, 9, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(239, 68, 68,' + pulse.toFixed(2) + ')';
    ctx.beginPath(); ctx.arc(bk.x, bk.y, (prop.braking || prop.drifting) ? 3.8 : 2.8, 0, Math.PI * 2); ctx.fill();
  }

  // === Police Nationale Interceptor 3D orientée ===
  function renderPoliceCar(ctx, prop, time) {
    const h = prop.heading !== undefined ? prop.heading : -0.38;
    const ch = Math.cos(h);
    const sh = Math.sin(h);
    const bob = prop.moving ? Math.sin(time * 36) * 0.75 : 0;
    const pitch = prop.pitch || 0;
    const roll = prop.roll || 0;
    const steer = prop.steerAngle || 0;
    const spin = prop.wheelSpin || 0;
    const doorAng = prop.doorAngle || 0;
    const rightVisible = (-sh + ch) > 0;
    const leftVisible = (sh - ch) > 0;
    const rearVisible = (-ch - sh) > -0.06;
    const frontVisible = (ch + sh) > -0.02;

    const vPt = function (lx, ly, lz) {
      const wx = prop.x + lx * ch - ly * sh;
      const wy = prop.y + lx * sh + ly * ch;
      return C.worldToScreen(wx, wy, lz + bob + lx * pitch + ly * roll);
    };
    const wPos = function (lx, ly) {
      return { x: prop.x + lx * ch - ly * sh, y: prop.y + lx * sh + ly * ch };
    };

    // Ombre portée orientée
    fillQuad(ctx,
      C.worldToScreen(prop.x + (-1.08) * ch - (-0.58) * sh, prop.y + (-1.08) * sh + (-0.58) * ch, 0),
      C.worldToScreen(prop.x + (1.08) * ch - (-0.58) * sh, prop.y + (1.08) * sh + (-0.58) * ch, 0),
      C.worldToScreen(prop.x + (1.08) * ch - (0.58) * sh, prop.y + (1.08) * sh + (0.58) * ch, 0),
      C.worldToScreen(prop.x + (-1.08) * ch - (0.58) * sh, prop.y + (-1.08) * sh + (0.58) * ch, 0),
      'rgba(0,0,0,0.48)'
    );

    // Phares LED blanc-bleu
    if (prop.headlightsOn !== false) {
      const beamAlpha = prop.moving ? 0.28 : 0.14;
      const beamLen = prop.moving ? 4.1 : 2.5;
      const sides = [-0.30, 0.30];
      for (let i = 0; i < sides.length; i++) {
        const o = vPt(0.98, sides[i], 9.5);
        const l1 = C.worldToScreen(prop.x + (0.98 + beamLen) * ch - (sides[i] - 0.58) * sh, prop.y + (0.98 + beamLen) * sh + (sides[i] - 0.58) * ch, 0);
        const l2 = C.worldToScreen(prop.x + (0.98 + beamLen) * ch - (sides[i] + 0.58) * sh, prop.y + (0.98 + beamLen) * sh + (sides[i] + 0.58) * ch, 0);
        const g = ctx.createLinearGradient(o.x, o.y, (l1.x + l2.x) * 0.5, (l1.y + l2.y) * 0.5);
        g.addColorStop(0, 'rgba(224, 242, 254,' + beamAlpha + ')');
        g.addColorStop(1, 'rgba(224, 242, 254, 0)');
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.moveTo(o.x, o.y); ctx.lineTo(l1.x, l1.y); ctx.lineTo(l2.x, l2.y); ctx.closePath(); ctx.fill();
      }
    }

    if (prop.braking || prop.drifting) {
      const rb = vPt(-1.08, 0, 2);
      const rg = ctx.createRadialGradient(rb.x, rb.y, 4, rb.x, rb.y, 58);
      rg.addColorStop(0, 'rgba(239, 68, 68, 0.58)');
      rg.addColorStop(1, 'rgba(239, 68, 68, 0)');
      ctx.fillStyle = rg;
      ctx.beginPath(); ctx.ellipse(rb.x, rb.y, 58, 29, 0, 0, Math.PI * 2); ctx.fill();
    }

    const wheelDefs = [
      { lx: -0.62, ly: -0.46, side: -1, front: false },
      { lx:  0.62, ly: -0.46, side: -1, front: true  },
      { lx: -0.62, ly:  0.46, side:  1, front: false },
      { lx:  0.62, ly:  0.46, side:  1, front: true  }
    ];
    for (let i = 0; i < wheelDefs.length; i++) {
      const wd = wheelDefs[i];
      if ((-sh * wd.side) + (ch * wd.side) <= 0) {
        const wp = wPos(wd.lx, wd.ly);
        drawIsoWheel(ctx, wp.x, wp.y, h + (wd.front ? steer : 0), 0.22, 6.8, 0.13, spin, wd.side, 0);
      }
    }

    // Châssis blanc Police Nationale + bande bleu roi & liseré rouge
    drawOrientedBox(ctx, vPt, ch, sh, -0.98, 0.98, -0.46, 0.46, 5.2, 16.5, '#f1f5f9', '#dce6f5', '#cbd5e1', 'rgba(30,58,138,0.22)');
    // Habitacle blanc + vitres teintées
    drawOrientedBox(ctx, vPt, ch, sh, -0.56, 0.38, -0.41, 0.41, 16.5, 26.8, '#f8fafc', '#1e293b', '#0f172a', 'rgba(226,232,240,0.34)');

    // Pare-brise incliné + lunette arrière
    fillQuad(ctx, vPt(0.36, -0.39, 26.2), vPt(0.58, -0.40, 16.8), vPt(0.58, 0.40, 16.8), vPt(0.36, 0.39, 26.2), '#172840', 'rgba(186,230,253,0.45)', 0.9);
    const gl0 = vPt(0.42, -0.22, 24.4), gl1 = vPt(0.54, -0.05, 18.8);
    ctx.strokeStyle = 'rgba(224,242,254,0.38)'; ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.moveTo(gl0.x, gl0.y); ctx.lineTo(gl1.x, gl1.y); ctx.stroke();

    const drawSide = function (sy) {
      fillQuad(ctx, vPt(-0.96, sy, 10.6), vPt(0.96, sy, 10.6), vPt(0.96, sy, 14.0), vPt(-0.96, sy, 14.0), '#1d4ed8');
      fillQuad(ctx, vPt(-0.96, sy, 14.0), vPt(0.96, sy, 14.0), vPt(0.96, sy, 15.2), vPt(-0.96, sy, 15.2), '#dc2626');
      // Passages de roue
      const archCenters = [-0.62, 0.62];
      for (let k = 0; k < archCenters.length; k++) {
        const ax = archCenters[k];
        ctx.fillStyle = '#05070c';
        ctx.beginPath();
        for (let i = 0; i <= 8; i++) {
          const ang = (i / 8) * Math.PI;
          const ap = vPt(ax + Math.cos(ang) * 0.26, sy * 1.015, 6.8 + Math.sin(ang) * 7.8);
          if (i === 0) ctx.moveTo(ap.x, ap.y); else ctx.lineTo(ap.x, ap.y);
        }
        ctx.closePath(); ctx.fill();
      }
      // Portières avant battantes 3D lors du déploiement
      if (doorAng > 0.05) {
        const a = doorAng * 1.05;
        const dx = -Math.cos(a) * 0.44;
        const dy = (sy > 0 ? Math.sin(a) : -Math.sin(a)) * 0.44;
        fillQuad(ctx, vPt(0.32, sy, 6.6), vPt(0.32 + dx, sy + dy, 6.6), vPt(0.32 + dx, sy + dy, 16.5), vPt(0.32, sy, 16.5), '#e2e8f0', '#1d4ed8', 0.9);
      }
    };
    if (rightVisible) drawSide(0.464);
    if (leftVisible) drawSide(-0.464);

    if (frontVisible) {
      const hlL = vPt(0.99, -0.32, 11.2), hlR = vPt(0.99, 0.32, 11.2);
      ctx.fillStyle = '#e0f2fe';
      ctx.beginPath(); ctx.arc(hlL.x, hlL.y, 2.5, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(hlR.x, hlR.y, 2.5, 0, Math.PI * 2); ctx.fill();
    }
    if (rearVisible) {
      const tlL = vPt(-0.99, -0.34, 11.5), tlR = vPt(-0.99, 0.34, 11.5);
      ctx.fillStyle = (prop.braking || prop.drifting) ? '#ff2a2a' : '#b91c1c';
      ctx.fillRect(tlL.x - 2.2, tlL.y - 3, 4.4, 6);
      ctx.fillRect(tlR.x - 2.2, tlR.y - 3, 4.4, 6);
    }

    for (let i = 0; i < wheelDefs.length; i++) {
      const wd = wheelDefs[i];
      if ((-sh * wd.side) + (ch * wd.side) > 0) {
        const wp = wPos(wd.lx, wd.ly);
        drawIsoWheel(ctx, wp.x, wp.y, h + (wd.front ? steer : 0), 0.22, 6.8, 0.13, spin, wd.side, 0);
      }
    }

    // Rampe gyrophare bleu / rouge sur le toit
    drawOrientedBox(ctx, vPt, ch, sh, -0.18, 0.10, -0.32, 0.32, 26.8, 30.8, '#334155', '#1e293b', '#0f172a');
    const flash = Math.floor(time * 10) % 2 === 0;
    const lbL = vPt(-0.04, -0.18, 29.5), lbR = vPt(-0.04, 0.18, 29.5);
    ctx.fillStyle = flash ? 'rgba(96, 165, 250, 0.55)' : 'rgba(29, 78, 216, 0.2)';
    ctx.beginPath(); ctx.arc(lbL.x, lbL.y, 11, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = flash ? '#93c5fd' : '#1d4ed8';
    ctx.beginPath(); ctx.arc(lbL.x, lbL.y, 4.0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = flash ? 'rgba(153, 27, 27, 0.22)' : 'rgba(248, 113, 113, 0.55)';
    ctx.beginPath(); ctx.arc(lbR.x, lbR.y, 11, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = flash ? '#991b1b' : '#f87171';
    ctx.beginPath(); ctx.arc(lbR.x, lbR.y, 4.0, 0, Math.PI * 2); ctx.fill();

    if (prop.hazardsOn && Math.floor(time * 4.2) % 2 === 0) {
      const hz = [vPt(-0.99, -0.44, 9.8), vPt(-0.99, 0.44, 9.8), vPt(0.99, -0.42, 9.8), vPt(0.99, 0.42, 9.8)];
      ctx.fillStyle = '#fb923c';
      for (let i = 0; i < hz.length; i++) {
        ctx.beginPath(); ctx.arc(hz[i].x, hz[i].y, 3.0, 0, Math.PI * 2); ctx.fill();
      }
    }
  }

  // === Pick-up blindé Insurgés 3D orienté ===
  function renderInsurgentTruck(ctx, prop, time) {
    const h = prop.heading !== undefined ? prop.heading : -2.15;
    const ch = Math.cos(h);
    const sh = Math.sin(h);
    const bob = prop.moving ? Math.sin(time * 32) * 1.1 : 0;
    const pitch = prop.pitch || 0;
    const roll = prop.roll || 0;
    const steer = prop.steerAngle || 0;
    const spin = prop.wheelSpin || 0;
    const doorAng = prop.doorAngle || 0;
    const rightVisible = (-sh + ch) > 0;
    const leftVisible = (sh - ch) > 0;
    const rearVisible = (-ch - sh) > -0.06;
    const frontVisible = (ch + sh) > -0.02;

    const vPt = function (lx, ly, lz) {
      const wx = prop.x + lx * ch - ly * sh;
      const wy = prop.y + lx * sh + ly * ch;
      return C.worldToScreen(wx, wy, lz + bob + lx * pitch + ly * roll);
    };
    const wPos = function (lx, ly) {
      return { x: prop.x + lx * ch - ly * sh, y: prop.y + lx * sh + ly * ch };
    };

    fillQuad(ctx,
      C.worldToScreen(prop.x + (-1.32) * ch - (-0.64) * sh, prop.y + (-1.32) * sh + (-0.64) * ch, 0),
      C.worldToScreen(prop.x + (1.32) * ch - (-0.64) * sh, prop.y + (1.32) * sh + (-0.64) * ch, 0),
      C.worldToScreen(prop.x + (1.32) * ch - (0.64) * sh, prop.y + (1.32) * sh + (0.64) * ch, 0),
      C.worldToScreen(prop.x + (-1.32) * ch - (0.64) * sh, prop.y + (-1.32) * sh + (0.64) * ch, 0),
      'rgba(0,0,0,0.52)'
    );

    // Phares ambrés tout-terrain
    if (prop.headlightsOn !== false) {
      const beamAlpha = prop.moving ? 0.28 : 0.14;
      const beamLen = prop.moving ? 4.4 : 2.6;
      const sides = [-0.34, 0.34];
      for (let i = 0; i < sides.length; i++) {
        const o = vPt(1.20, sides[i], 12.5);
        const l1 = C.worldToScreen(prop.x + (1.20 + beamLen) * ch - (sides[i] - 0.68) * sh, prop.y + (1.20 + beamLen) * sh + (sides[i] - 0.68) * ch, 0);
        const l2 = C.worldToScreen(prop.x + (1.20 + beamLen) * ch - (sides[i] + 0.68) * sh, prop.y + (1.20 + beamLen) * sh + (sides[i] + 0.68) * ch, 0);
        const g = ctx.createLinearGradient(o.x, o.y, (l1.x + l2.x) * 0.5, (l1.y + l2.y) * 0.5);
        g.addColorStop(0, 'rgba(253, 224, 140,' + beamAlpha + ')');
        g.addColorStop(1, 'rgba(253, 224, 140, 0)');
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.moveTo(o.x, o.y); ctx.lineTo(l1.x, l1.y); ctx.lineTo(l2.x, l2.y); ctx.closePath(); ctx.fill();
      }
    }

    if (prop.braking || prop.drifting) {
      const rb = vPt(-1.30, 0, 2);
      const rg = ctx.createRadialGradient(rb.x, rb.y, 4, rb.x, rb.y, 66);
      rg.addColorStop(0, 'rgba(249, 115, 22, 0.58)');
      rg.addColorStop(1, 'rgba(249, 115, 22, 0)');
      ctx.fillStyle = rg;
      ctx.beginPath(); ctx.ellipse(rb.x, rb.y, 66, 33, 0, 0, Math.PI * 2); ctx.fill();
    }

    const wheelDefs = [
      { lx: -0.72, ly: -0.51, side: -1, front: false },
      { lx:  0.72, ly: -0.51, side: -1, front: true  },
      { lx: -0.72, ly:  0.51, side:  1, front: false },
      { lx:  0.72, ly:  0.51, side:  1, front: true  }
    ];
    for (let i = 0; i < wheelDefs.length; i++) {
      const wd = wheelDefs[i];
      if ((-sh * wd.side) + (ch * wd.side) <= 0) {
        const wp = wPos(wd.lx, wd.ly);
        drawIsoWheel(ctx, wp.x, wp.y, h + (wd.front ? steer : 0), 0.27, 8.2, 0.16, spin, wd.side, 0);
      }
    }

    // Châssis lourd & caisse troupe blindée kaki/charbon
    drawOrientedBox(ctx, vPt, ch, sh, -1.20, 1.18, -0.49, 0.49, 6, 9.0, '#181410', '#0e0c09', '#090705');
    // Benne blindée arrière
    drawOrientedBox(ctx, vPt, ch, sh, -1.20, 0.26, -0.52, 0.52, 9.0, 30.5, '#463c2e', '#322b20', '#211c15', 'rgba(234,88,12,0.22)');
    // Arceau de sécurité tubulaire sur le toit
    drawOrientedBox(ctx, vPt, ch, sh, -0.98, 0.10, -0.44, -0.39, 30.5, 34.0, '#57534e', '#292524', '#1c1917');
    drawOrientedBox(ctx, vPt, ch, sh, -0.98, 0.10,  0.39,  0.44, 30.5, 34.0, '#57534e', '#292524', '#1c1917');
    // Cabine avant & capot
    drawOrientedBox(ctx, vPt, ch, sh, 0.26, 0.66, -0.51, 0.51, 9.0, 32.5, '#4b4032', '#352d22', '#231e17', 'rgba(251,146,60,0.2)');
    drawOrientedBox(ctx, vPt, ch, sh, 0.66, 1.22, -0.49, 0.49, 9.0, 20.0, '#3c3428', '#29231b', '#1a1610', 'rgba(251,146,60,0.2)');
    // Pare-brise blindé étroit
    fillQuad(ctx, vPt(0.64, -0.46, 31.2), vPt(0.76, -0.46, 20.8), vPt(0.76, 0.46, 20.8), vPt(0.64, 0.46, 31.2), '#1e1b18', 'rgba(251,146,60,0.34)', 1.0);

    const drawSide = function (sy) {
      // Bande orange-rouge brèche
      fillQuad(ctx, vPt(-1.18, sy, 15.0), vPt(0.64, sy, 15.0), vPt(0.64, sy, 18.0), vPt(-1.18, sy, 18.0), '#ea580c');
      fillQuad(ctx, vPt(-1.18, sy, 18.0), vPt(0.64, sy, 18.0), vPt(0.64, sy, 19.0), vPt(-1.18, sy, 19.0), '#1c1917');
      const archCenters = [-0.72, 0.72];
      for (let k = 0; k < archCenters.length; k++) {
        const ax = archCenters[k];
        ctx.fillStyle = '#05070c';
        ctx.beginPath();
        for (let i = 0; i <= 8; i++) {
          const ang = (i / 8) * Math.PI;
          const ap = vPt(ax + Math.cos(ang) * 0.31, sy * 1.015, 8.2 + Math.sin(ang) * 9.2);
          if (i === 0) ctx.moveTo(ap.x, ap.y); else ctx.lineTo(ap.x, ap.y);
        }
        ctx.closePath(); ctx.fill();
      }
    };
    if (rightVisible) drawSide(0.522);
    if (leftVisible) drawSide(-0.522);

    if (frontVisible) {
      const bb0 = vPt(1.28, -0.48, 9.5), bb1 = vPt(1.28, 0.48, 9.5), bb2 = vPt(1.28, 0.44, 17.2), bb3 = vPt(1.28, -0.44, 17.2);
      ctx.strokeStyle = '#78716c'; ctx.lineWidth = 3.2;
      ctx.beginPath(); ctx.moveTo(bb0.x, bb0.y); ctx.lineTo(bb3.x, bb3.y); ctx.lineTo(bb2.x, bb2.y); ctx.lineTo(bb1.x, bb1.y); ctx.stroke();
      const hlL = vPt(1.23, -0.36, 14.2), hlR = vPt(1.23, 0.36, 14.2);
      ctx.fillStyle = '#fde68a';
      ctx.beginPath(); ctx.arc(hlL.x, hlL.y, 2.9, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(hlR.x, hlR.y, 2.9, 0, Math.PI * 2); ctx.fill();
    }

    for (let i = 0; i < wheelDefs.length; i++) {
      const wd = wheelDefs[i];
      if ((-sh * wd.side) + (ch * wd.side) > 0) {
        const wp = wPos(wd.lx, wd.ly);
        drawIsoWheel(ctx, wp.x, wp.y, h + (wd.front ? steer : 0), 0.27, 8.2, 0.16, spin, wd.side, 0);
      }
    }

    // Double porte arrière 3D + lueur orange intérieure
    if (rearVisible) {
      if (doorAng > 0.04) {
        fillQuad(ctx, vPt(-1.19, -0.45, 9.5), vPt(-1.19, 0.45, 9.5), vPt(-1.19, 0.45, 29.0), vPt(-1.19, -0.45, 29.0), '#120a05');
        const ir = vPt(-1.16, 0, 20);
        const ig = ctx.createRadialGradient(ir.x, ir.y, 2, ir.x, ir.y, 28);
        ig.addColorStop(0, 'rgba(249, 115, 22,' + (0.72 * (prop.interiorLight || 0.7)).toFixed(2) + ')');
        ig.addColorStop(1, 'rgba(249, 115, 22, 0)');
        ctx.fillStyle = ig;
        ctx.beginPath(); ctx.arc(ir.x, ir.y, 28, 0, Math.PI * 2); ctx.fill();
      }
      const tlL = vPt(-1.21, -0.46, 13.8), tlR = vPt(-1.21, 0.46, 13.8);
      ctx.fillStyle = (prop.braking || prop.drifting) ? '#ff5500' : '#c2410c';
      ctx.fillRect(tlL.x - 2.4, tlL.y - 4.2, 4.8, 8.4);
      ctx.fillRect(tlR.x - 2.4, tlR.y - 4.2, 4.8, 8.4);
    }

    const drawRearDoor = function (hingeY, side) {
      const a = doorAng * 2.1;
      const len = 0.47;
      const dx = -Math.sin(a) * len;
      const dy = (side < 0 ? Math.cos(a) : -Math.cos(a)) * len;
      fillQuad(ctx,
        vPt(-1.20, hingeY, 9.6),
        vPt(-1.20 + dx, hingeY + dy, 9.6),
        vPt(-1.20 + dx, hingeY + dy, 29.0),
        vPt(-1.20, hingeY, 29.0),
        '#2e271e', 'rgba(251,146,60,0.42)', 0.9
      );
    };
    if (rearVisible || doorAng > 0.08) {
      drawRearDoor(-0.49, -1);
      drawRearDoor(0.49, 1);
    }

    // Gyrophare / balise orange
    const bp = vPt(0.46, 0, 34.5);
    const pulse = 0.45 + 0.55 * Math.sin(time * 9);
    ctx.fillStyle = 'rgba(249, 115, 22,' + (pulse * 0.5).toFixed(2) + ')';
    ctx.beginPath(); ctx.arc(bp.x, bp.y, 11, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fdba74';
    ctx.beginPath(); ctx.arc(bp.x, bp.y, 3.6, 0, Math.PI * 2); ctx.fill();

    if (prop.hazardsOn && Math.floor(time * 4.2) % 2 === 0) {
      const hz = [vPt(-1.21, -0.49, 11.4), vPt(-1.21, 0.49, 11.4), vPt(1.21, -0.46, 12.0), vPt(1.21, 0.46, 12.0)];
      ctx.fillStyle = '#fb923c';
      for (let i = 0; i < hz.length; i++) {
        ctx.beginPath(); ctx.arc(hz[i].x, hz[i].y, 3.4, 0, Math.PI * 2); ctx.fill();
      }
    }
  }

  // === Camion blindé d'assaut du RAID 3D orienté ===
  function renderRaidVan(ctx, prop, time) {
    const h = prop.heading !== undefined ? prop.heading : 3.63;
    const ch = Math.cos(h);
    const sh = Math.sin(h);
    const bob = prop.moving ? Math.sin(time * 28) * 0.85 : 0;
    const pitch = prop.pitch || 0;
    const roll = prop.roll || 0;
    const steer = prop.steerAngle || 0;
    const spin = prop.wheelSpin || 0;
    const doorAng = prop.doorAngle || 0;
    const rightVisible = (-sh + ch) > 0;
    const leftVisible = (sh - ch) > 0;
    const rearVisible = (-ch - sh) > -0.06;
    const frontVisible = (ch + sh) > -0.02;

    const vPt = function (lx, ly, lz) {
      const wx = prop.x + lx * ch - ly * sh;
      const wy = prop.y + lx * sh + ly * ch;
      return C.worldToScreen(wx, wy, lz + bob + lx * pitch + ly * roll);
    };
    const wPos = function (lx, ly) {
      return { x: prop.x + lx * ch - ly * sh, y: prop.y + lx * sh + ly * ch };
    };

    fillQuad(ctx,
      C.worldToScreen(prop.x + (-1.48) * ch - (-0.70) * sh, prop.y + (-1.48) * sh + (-0.70) * ch, 0),
      C.worldToScreen(prop.x + (1.48) * ch - (-0.70) * sh, prop.y + (1.48) * sh + (-0.70) * ch, 0),
      C.worldToScreen(prop.x + (1.48) * ch - (0.70) * sh, prop.y + (1.48) * sh + (0.70) * ch, 0),
      C.worldToScreen(prop.x + (-1.48) * ch - (0.70) * sh, prop.y + (-1.48) * sh + (0.70) * ch, 0),
      'rgba(0,0,0,0.56)'
    );

    if (prop.headlightsOn !== false) {
      const beamAlpha = prop.moving ? 0.34 : 0.16;
      const beamLen = prop.moving ? 5.0 : 3.0;
      const sides = [-0.40, 0.40];
      for (let i = 0; i < sides.length; i++) {
        const o = vPt(1.36, sides[i], 13.5);
        const l1 = C.worldToScreen(prop.x + (1.36 + beamLen) * ch - (sides[i] - 0.72) * sh, prop.y + (1.36 + beamLen) * sh + (sides[i] - 0.72) * ch, 0);
        const l2 = C.worldToScreen(prop.x + (1.36 + beamLen) * ch - (sides[i] + 0.72) * sh, prop.y + (1.36 + beamLen) * sh + (sides[i] + 0.72) * ch, 0);
        const g = ctx.createLinearGradient(o.x, o.y, (l1.x + l2.x) * 0.5, (l1.y + l2.y) * 0.5);
        g.addColorStop(0, 'rgba(224, 242, 254,' + beamAlpha + ')');
        g.addColorStop(1, 'rgba(224, 242, 254, 0)');
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.moveTo(o.x, o.y); ctx.lineTo(l1.x, l1.y); ctx.lineTo(l2.x, l2.y); ctx.closePath(); ctx.fill();
      }
    }

    if (prop.braking || prop.drifting) {
      const rb = vPt(-1.42, 0, 2);
      const rg = ctx.createRadialGradient(rb.x, rb.y, 4, rb.x, rb.y, 72);
      rg.addColorStop(0, 'rgba(239, 68, 68, 0.62)');
      rg.addColorStop(1, 'rgba(239, 68, 68, 0)');
      ctx.fillStyle = rg;
      ctx.beginPath(); ctx.ellipse(rb.x, rb.y, 72, 36, 0, 0, Math.PI * 2); ctx.fill();
    }

    if ((prop.interiorLight || 0) > 0.05) {
      const ig = vPt(-1.72, 0, 1);
      const gInt = ctx.createRadialGradient(ig.x, ig.y, 4, ig.x, ig.y, 64);
      gInt.addColorStop(0, 'rgba(56, 189, 248,' + (0.48 * prop.interiorLight).toFixed(2) + ')');
      gInt.addColorStop(1, 'rgba(56, 189, 248, 0)');
      ctx.fillStyle = gInt;
      ctx.beginPath(); ctx.ellipse(ig.x, ig.y, 64, 32, 0, 0, Math.PI * 2); ctx.fill();
    }

    const wheelDefs = [
      { lx: -0.78, ly: -0.56, side: -1, front: false },
      { lx:  0.78, ly: -0.56, side: -1, front: true  },
      { lx: -0.78, ly:  0.56, side:  1, front: false },
      { lx:  0.78, ly:  0.56, side:  1, front: true  }
    ];
    for (let i = 0; i < wheelDefs.length; i++) {
      const wd = wheelDefs[i];
      if ((-sh * wd.side) + (ch * wd.side) <= 0) {
        const wp = wPos(wd.lx, wd.ly);
        drawIsoWheel(ctx, wp.x, wp.y, h + (wd.front ? steer : 0), 0.29, 8.8, 0.17, spin, wd.side, 0);
      }
    }

    // Châssis blindé massif & tourelle supérieure RAID
    drawOrientedBox(ctx, vPt, ch, sh, -1.36, 1.36, -0.55, 0.55, 6.2, 8.8, '#0f172a', '#070b12', '#03060a');
    drawOrientedBox(ctx, vPt, ch, sh, -1.36, 0.72, -0.60, 0.60, 8.8, 39.0, '#253247', '#131b2b', '#0a0f1a', 'rgba(148,163,184,0.28)');
    drawOrientedBox(ctx, vPt, ch, sh, 0.72, 1.36, -0.57, 0.57, 8.8, 22.5, '#2b3a52', '#172033', '#0d1422', 'rgba(148,163,184,0.26)');
    // Tourelle / trappe d'assaut sur le toit
    drawOrientedBox(ctx, vPt, ch, sh, -0.46, 0.44, -0.38, 0.38, 39.0, 45.5, '#3b4a62', '#1e293b', '#0f172a', 'rgba(147,197,253,0.34)');
    // Pare-brise blindé cyan
    fillQuad(ctx, vPt(0.70, -0.52, 37.0), vPt(0.94, -0.52, 23.0), vPt(0.94, 0.52, 23.0), vPt(0.70, 0.52, 37.0), '#1e3a5f', 'rgba(147,197,253,0.58)', 1.1);

    const drawSide = function (sy) {
      // Bande tricolore française + lettrage RAID
      fillQuad(ctx, vPt(-0.96, sy, 23.0), vPt(-0.66, sy, 23.0), vPt(-0.66, sy, 28.5), vPt(-0.96, sy, 28.5), '#2563eb');
      fillQuad(ctx, vPt(-0.66, sy, 23.0), vPt(-0.36, sy, 23.0), vPt(-0.36, sy, 28.5), vPt(-0.66, sy, 28.5), '#f8fafc');
      fillQuad(ctx, vPt(-0.36, sy, 23.0), vPt(-0.06, sy, 23.0), vPt(-0.06, sy, 28.5), vPt(-0.36, sy, 28.5), '#dc2626');
      const txtP = vPt(0.32, sy, 25.5);
      ctx.font = '900 10.5px Consolas, monospace';
      ctx.fillStyle = '#e0f2fe';
      ctx.textAlign = 'center';
      ctx.fillText('RAID', txtP.x, txtP.y);
      const archCenters = [-0.78, 0.78];
      for (let k = 0; k < archCenters.length; k++) {
        const ax = archCenters[k];
        ctx.fillStyle = '#03060a';
        ctx.beginPath();
        for (let i = 0; i <= 8; i++) {
          const ang = (i / 8) * Math.PI;
          const ap = vPt(ax + Math.cos(ang) * 0.33, sy * 1.015, 8.8 + Math.sin(ang) * 9.8);
          if (i === 0) ctx.moveTo(ap.x, ap.y); else ctx.lineTo(ap.x, ap.y);
        }
        ctx.closePath(); ctx.fill();
      }
    };
    if (rightVisible) drawSide(0.604);
    if (leftVisible) drawSide(-0.604);

    if (frontVisible) {
      const bb0 = vPt(1.44, -0.56, 10), bb1 = vPt(1.44, 0.56, 10), bb2 = vPt(1.44, 0.52, 18.5), bb3 = vPt(1.44, -0.52, 18.5);
      ctx.strokeStyle = '#64748b'; ctx.lineWidth = 3.5;
      ctx.beginPath(); ctx.moveTo(bb0.x, bb0.y); ctx.lineTo(bb3.x, bb3.y); ctx.lineTo(bb2.x, bb2.y); ctx.lineTo(bb1.x, bb1.y); ctx.stroke();
      const hlL = vPt(1.37, -0.40, 14.8), hlR = vPt(1.37, 0.40, 14.8);
      ctx.fillStyle = '#e0f2fe';
      ctx.beginPath(); ctx.arc(hlL.x, hlL.y, 3.2, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(hlR.x, hlR.y, 3.2, 0, Math.PI * 2); ctx.fill();
    }

    for (let i = 0; i < wheelDefs.length; i++) {
      const wd = wheelDefs[i];
      if ((-sh * wd.side) + (ch * wd.side) > 0) {
        const wp = wPos(wd.lx, wd.ly);
        drawIsoWheel(ctx, wp.x, wp.y, h + (wd.front ? steer : 0), 0.29, 8.8, 0.17, spin, wd.side, 0);
      }
    }

    if (rearVisible) {
      drawOrientedBox(ctx, vPt, ch, sh, -1.44, -1.36, -0.58, 0.58, 6.2, 9.2, '#334155', '#1e293b', '#0f172a');
      if (doorAng > 0.04) {
        fillQuad(ctx, vPt(-1.35, -0.52, 9.4), vPt(-1.35, 0.52, 9.4), vPt(-1.35, 0.52, 35.5), vPt(-1.35, -0.52, 35.5), '#040a14');
        const ir = vPt(-1.32, 0, 24);
        const ig = ctx.createRadialGradient(ir.x, ir.y, 2, ir.x, ir.y, 32);
        ig.addColorStop(0, 'rgba(56, 189, 248,' + (0.76 * (prop.interiorLight || 0.7)).toFixed(2) + ')');
        ig.addColorStop(1, 'rgba(56, 189, 248, 0)');
        ctx.fillStyle = ig;
        ctx.beginPath(); ctx.arc(ir.x, ir.y, 32, 0, Math.PI * 2); ctx.fill();
      }
      const tlL = vPt(-1.37, -0.52, 15.0), tlR = vPt(-1.37, 0.52, 15.0);
      ctx.fillStyle = (prop.braking || prop.drifting) ? '#ff2a2a' : '#b91c1c';
      ctx.fillRect(tlL.x - 2.6, tlL.y - 4.8, 5.2, 9.6);
      ctx.fillRect(tlR.x - 2.6, tlR.y - 4.8, 5.2, 9.6);
    }

    const drawRearDoor = function (hingeY, side) {
      const a = doorAng * 2.15;
      const len = 0.54;
      const dx = -Math.sin(a) * len;
      const dy = (side < 0 ? Math.cos(a) : -Math.cos(a)) * len;
      fillQuad(ctx,
        vPt(-1.36, hingeY, 9.5),
        vPt(-1.36 + dx, hingeY + dy, 9.5),
        vPt(-1.36 + dx, hingeY + dy, 35.5),
        vPt(-1.36, hingeY, 35.5),
        '#1a2538', 'rgba(147,197,253,0.45)', 1.0
      );
    };
    if (rearVisible || doorAng > 0.08) {
      drawRearDoor(-0.56, -1);
      drawRearDoor(0.56, 1);
    }

    // Gyrophare stroboscopique bleu / blanc RAID sur la tourelle
    const rf = Math.floor(time * 12) % 2 === 0;
    const rbL = vPt(-0.02, -0.22, 46.8), rbR = vPt(-0.02, 0.22, 46.8);
    ctx.fillStyle = rf ? 'rgba(96, 165, 250, 0.58)' : 'rgba(224, 242, 254, 0.24)';
    ctx.beginPath(); ctx.arc(rbL.x, rbL.y, 14, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = rf ? '#e0f2fe' : '#2563eb';
    ctx.beginPath(); ctx.arc(rbL.x, rbL.y, rf ? 5.2 : 3.6, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = rf ? 'rgba(37, 99, 235, 0.22)' : 'rgba(224, 242, 254, 0.55)';
    ctx.beginPath(); ctx.arc(rbR.x, rbR.y, 14, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = rf ? '#1d4ed8' : '#f8fafc';
    ctx.beginPath(); ctx.arc(rbR.x, rbR.y, rf ? 3.6 : 5.2, 0, Math.PI * 2); ctx.fill();

    if (prop.hazardsOn && Math.floor(time * 4.2) % 2 === 0) {
      const hz = [vPt(-1.37, -0.56, 12.2), vPt(-1.37, 0.56, 12.2), vPt(1.37, -0.54, 12.6), vPt(1.37, 0.54, 12.6)];
      ctx.fillStyle = '#fb923c';
      for (let i = 0; i < hz.length; i++) {
        ctx.beginPath(); ctx.arc(hz[i].x, hz[i].y, 3.6, 0, Math.PI * 2); ctx.fill();
      }
    }
  }

  // === Voiture civile 3D orientée (s'aligne proprement sur les rues verticales & horizontales) ===
  function renderCivilianCar(ctx, prop) {
    const h = prop.facing || 0;
    const ch = Math.cos(h);
    const sh = Math.sin(h);
    const col = prop.color || '#334155';
    const vPt = function (lx, ly, lz) {
      const wx = prop.x + lx * ch - ly * sh;
      const wy = prop.y + lx * sh + ly * ch;
      return C.worldToScreen(wx, wy, lz);
    };
    const wPos = function (lx, ly) {
      return { x: prop.x + lx * ch - ly * sh, y: prop.y + lx * sh + ly * ch };
    };

    fillQuad(ctx,
      C.worldToScreen(prop.x + (-0.98) * ch - (-0.54) * sh, prop.y + (-0.98) * sh + (-0.54) * ch, 0),
      C.worldToScreen(prop.x + (0.98) * ch - (-0.54) * sh, prop.y + (0.98) * sh + (-0.54) * ch, 0),
      C.worldToScreen(prop.x + (0.98) * ch - (0.54) * sh, prop.y + (0.98) * sh + (0.54) * ch, 0),
      C.worldToScreen(prop.x + (-0.98) * ch - (0.54) * sh, prop.y + (-0.98) * sh + (0.54) * ch, 0),
      'rgba(0,0,0,0.46)'
    );

    const wheelDefs = [
      { lx: -0.54, ly: -0.44, side: -1 },
      { lx:  0.54, ly: -0.44, side: -1 },
      { lx: -0.54, ly:  0.44, side:  1 },
      { lx:  0.54, ly:  0.44, side:  1 }
    ];
    for (let i = 0; i < wheelDefs.length; i++) {
      const wd = wheelDefs[i];
      if ((-sh * wd.side) + (ch * wd.side) <= 0) {
        const wp = wPos(wd.lx, wd.ly);
        drawIsoWheel(ctx, wp.x, wp.y, h, 0.21, 6.2, 0.12, 0, wd.side, 0);
      }
    }

    drawOrientedBox(ctx, vPt, ch, sh, -0.88, 0.88, -0.44, 0.44, 4.5, 14.5, col, col, shadeHex(col, 0.72), 'rgba(226,232,240,0.16)');
    drawOrientedBox(ctx, vPt, ch, sh, -0.48, 0.34, -0.39, 0.39, 14.5, 24.5, shadeHex(col, 1.15), '#1e293b', '#0f172a', 'rgba(226,232,240,0.28)');
    fillQuad(ctx, vPt(0.32, -0.36, 23.8), vPt(0.54, -0.38, 14.8), vPt(0.54, 0.38, 14.8), vPt(0.32, 0.36, 23.8), '#182b44', 'rgba(186,230,253,0.42)', 0.8);
    if (ch + sh > -0.02) {
      const hlL = vPt(0.89, -0.28, 10.0), hlR = vPt(0.89, 0.28, 10.0);
      ctx.fillStyle = 'rgba(254, 240, 138, 0.88)';
      ctx.beginPath(); ctx.arc(hlL.x, hlL.y, 2.2, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(hlR.x, hlR.y, 2.2, 0, Math.PI * 2); ctx.fill();
    }
    if (-ch - sh > -0.06) {
      const tlL = vPt(-0.89, -0.30, 10.2), tlR = vPt(-0.89, 0.30, 10.2);
      ctx.fillStyle = 'rgba(239, 68, 68, 0.9)';
      ctx.fillRect(tlL.x - 2, tlL.y - 2.4, 4, 4.8);
      ctx.fillRect(tlR.x - 2, tlR.y - 2.4, 4, 4.8);
    }

    for (let i = 0; i < wheelDefs.length; i++) {
      const wd = wheelDefs[i];
      if ((-sh * wd.side) + (ch * wd.side) > 0) {
        const wp = wPos(wd.lx, wd.ly);
        drawIsoWheel(ctx, wp.x, wp.y, h, 0.21, 6.2, 0.12, 0, wd.side, 0);
      }
    }
  }

  function renderProp(ctx, prop, time) {
    if (!prop.active) return;
    const p = C.worldToScreen(prop.x, prop.y, 0);

    // Anneau ambré pulsant au sol lorsqu'une IA ouvre / fouille cette cachette
    if (prop.isOpen && prop.hidingSpotId) {
      const pulse = 0.55 + 0.45 * Math.sin(time * 9.5 + prop.x);
      ctx.save();
      ctx.strokeStyle = 'rgba(251, 191, 36, ' + (0.45 + pulse * 0.45).toFixed(2) + ')';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.ellipse(p.x, p.y + 3, 22 + pulse * 4, 11 + pulse * 2, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = 'rgba(251, 191, 36, ' + (0.08 + pulse * 0.08).toFixed(2) + ')';
      ctx.fill();
      ctx.restore();
    }

    switch (prop.type) {
      case P.DUMPSTER: {
        ctx.fillStyle = 'rgba(0,0,0,0.42)';
        ctx.beginPath(); ctx.ellipse(p.x + 2, p.y + 4, 30, 14, 0, 0, Math.PI * 2); ctx.fill();
        // Petites roulettes sous la benne
        ctx.fillStyle = '#090c12';
        ctx.beginPath(); ctx.arc(p.x - 16, p.y + 3, 2.6, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(p.x + 12, p.y + 3, 2.6, 0, Math.PI * 2); ctx.fill();
        const db = drawIsoBox(ctx, prop.x, prop.y, 0.86, 0.66, 2, 22, '#2d5a43', '#1d4732', '#122f21');
        drawIsoBox(ctx, prop.x, prop.y, 0.92, 0.72, 22, 27, '#2b3648', '#17202e', '#0c1320', 1, 'rgba(148,163,184,0.28)');
        // Nervures acier verticales
        ctx.strokeStyle = 'rgba(0,0,0,0.42)';
        ctx.lineWidth = 1.2;
        for (let f = 0.28; f <= 0.74; f += 0.23) {
          const rx = db.pLeft.x + (db.pBot.x - db.pLeft.x) * f;
          const ry = db.pLeft.y + (db.pBot.y - db.pLeft.y) * f;
          ctx.beginPath(); ctx.moveTo(rx, ry - 2); ctx.lineTo(rx, ry - 22); ctx.stroke();
        }
        // Sac poubelle noir posé à côté
        ctx.fillStyle = '#0e131c';
        ctx.beginPath(); ctx.ellipse(p.x + 23, p.y + 2, 6.2, 4.6, 0.2, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = 'rgba(148,163,184,0.16)';
        ctx.beginPath(); ctx.arc(p.x + 21, p.y, 2.2, 0, Math.PI * 2); ctx.fill();
        break;
      }

      case P.LOCKER: {
        const lb = drawIsoBox(ctx, prop.x, prop.y, 0.56, 0.5, 0, 36, '#75859b', '#4e5c70', '#333f50', 1, 'rgba(226,232,240,0.24)');
        drawIsoBox(ctx, prop.x, prop.y, 0.60, 0.54, 36, 38, '#94a3b8', '#475569', '#293548', 1, 'rgba(226,232,240,0.28)');
        if (prop.isOpen) {
          // Cavité sombre intérieure + étagère
          const f0x = lb.pLeft.x + 2, f0y = lb.pLeft.y - 2;
          const f1x = lb.pBot.x - 2, f1y = lb.pBot.y - 2;
          ctx.fillStyle = '#090f1d';
          ctx.beginPath();
          ctx.moveTo(f0x, f0y);
          ctx.lineTo(f1x, f1y);
          ctx.lineTo(f1x, f1y - 31);
          ctx.lineTo(f0x, f0y - 31);
          ctx.closePath();
          ctx.fill();
          ctx.strokeStyle = 'rgba(148, 163, 184, 0.35)';
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(f0x + 1, f0y - 22);
          ctx.lineTo(f1x - 1, f1y - 22);
          ctx.stroke();
          // Porte métallique ouverte en angle depuis la charnière gauche
          const doorTipX = lb.pLeft.x - 14;
          const doorTipY = lb.pLeft.y + 8;
          ctx.fillStyle = '#5a6a80';
          ctx.strokeStyle = 'rgba(226,232,240,0.34)';
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(lb.pLeft.x, lb.pLeft.y - 1);
          ctx.lineTo(doorTipX, doorTipY - 1);
          ctx.lineTo(doorTipX, doorTipY - 35);
          ctx.lineTo(lb.pLeft.x, lb.pLeft.y - 35);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          // Fentes d'aération & poignée sur la porte ouverte
          ctx.strokeStyle = 'rgba(15, 23, 42, 0.72)';
          for (let z = 25; z <= 32; z += 3.2) {
            ctx.beginPath();
            ctx.moveTo(lb.pLeft.x - 3, lb.pLeft.y + 1.5 - z);
            ctx.lineTo(doorTipX + 2.5, doorTipY - 1.5 - z);
            ctx.stroke();
          }
          ctx.fillStyle = '#e2e8f0';
          ctx.fillRect(doorTipX + 1.5, doorTipY - 20, 2, 5);
        } else {
          ctx.strokeStyle = 'rgba(15, 23, 42, 0.72)';
          ctx.lineWidth = 1;
          for (let z = 25; z <= 32; z += 3.2) {
            ctx.beginPath();
            ctx.moveTo(lb.pLeft.x + 3, lb.pLeft.y - z);
            ctx.lineTo(lb.pBot.x - 3, lb.pBot.y - z);
            ctx.stroke();
          }
          // Poignée chromée & joint de porte
          const hx = lb.pLeft.x + (lb.pBot.x - lb.pLeft.x) * 0.78;
          const hy = lb.pLeft.y + (lb.pBot.y - lb.pLeft.y) * 0.78;
          ctx.fillStyle = '#cbd5e1'; ctx.fillRect(hx - 1, hy - 20, 2, 5);
        }
        break;
      }

      case P.CRATE: {
        const cb = drawIsoBox(ctx, prop.x, prop.y, 0.68, 0.68, 0, 22, '#b58b59', '#876138', '#5e4224', 1, 'rgba(40,24,10,0.52)');
        ctx.strokeStyle = 'rgba(58, 38, 18, 0.68)';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(cb.pLeft.x, cb.pLeft.y); ctx.lineTo(cb.pBot.x, cb.pBot.y - 22);
        ctx.moveTo(cb.pBot.x, cb.pBot.y); ctx.lineTo(cb.pRight.x, cb.pRight.y - 22);
        ctx.stroke();
        // Lignes de planches horizontales & équerres métal
        ctx.strokeStyle = 'rgba(38, 22, 10, 0.42)';
        ctx.lineWidth = 0.85;
        ctx.beginPath();
        ctx.moveTo(cb.pLeft.x, cb.pLeft.y - 11); ctx.lineTo(cb.pBot.x, cb.pBot.y - 11);
        ctx.lineTo(cb.pRight.x, cb.pRight.y - 11);
        ctx.stroke();
        ctx.fillStyle = '#334155';
        ctx.fillRect(cb.pBot.x - 1.5, cb.pBot.y - 23, 3, 3);
        ctx.fillRect(cb.pBot.x - 1.5, cb.pBot.y - 3, 3, 3);
        break;
      }

      case P.BENCH:
        drawIsoBox(ctx, prop.x, prop.y, 0.80, 0.34, 4, 8, '#8a5a3a', '#5e3d28', '#3e2719');
        drawIsoBox(ctx, prop.x, prop.y - 0.08, 0.80, 0.10, 8, 15, '#9d6b47', '#6c472f', '#49301f');
        drawIsoBox(ctx, prop.x - 0.28, prop.y, 0.07, 0.32, 0, 7, '#334155', '#1e293b', '#0f172a');
        drawIsoBox(ctx, prop.x + 0.28, prop.y, 0.07, 0.32, 0, 7, '#334155', '#1e293b', '#0f172a');
        break;

      case P.BARRICADE: {
        drawIsoBox(ctx, prop.x, prop.y, 0.88, 0.30, 2, 15, '#f8fafc', '#ea580c', '#c2410c', 1, 'rgba(255,255,255,0.28)');
        ctx.fillStyle = '#1e293b';
        ctx.fillRect(p.x - 14, p.y - 2, 4, 5);
        ctx.fillRect(p.x + 10, p.y - 2, 4, 5);
        ctx.fillStyle = '#f8fafc';
        ctx.fillRect(p.x - 10, p.y - 12, 6, 3.5);
        ctx.fillRect(p.x + 2, p.y - 10, 6, 3.5);
        const bp = 0.45 + 0.55 * Math.sin(time * 7 + prop.x);
        ctx.fillStyle = 'rgba(251, 191, 36,' + bp.toFixed(2) + ')';
        ctx.beginPath(); ctx.arc(p.x, p.y - 18, 2.8, 0, Math.PI * 2); ctx.fill();
        break;
      }

      case P.BUSH: {
        ctx.fillStyle = 'rgba(0,0,0,0.42)';
        ctx.beginPath(); ctx.ellipse(p.x + 2, p.y + 4, 26, 13.5, 0, 0, Math.PI * 2); ctx.fill();
        const layers = [
          [-12, -5, 12, '#13331d'], [11, -4, 11, '#173e24'], [-2, -8, 14, '#1c4a2b'],
          [-8, -13, 11, '#256038'], [7, -12, 11, '#2f7545'], [0, -19, 10, '#3e8c54'],
          [-3, -21, 5.5, '#5bb374']
        ];
        for (let i = 0; i < layers.length; i++) {
          ctx.fillStyle = layers[i][3];
          ctx.beginPath(); ctx.arc(p.x + layers[i][0], p.y + layers[i][1], layers[i][2], 0, Math.PI * 2); ctx.fill();
        }
        break;
      }

      case P.STREETLIGHT: {
        // Cône de lumière léger (zéro allocation gradient par frame)
        ctx.fillStyle = 'rgba(254, 240, 138, 0.08)';
        ctx.beginPath();
        ctx.moveTo(p.x + 6, p.y - 66);
        ctx.lineTo(p.x + 18, p.y - 66);
        ctx.lineTo(p.x + 42, p.y + 6);
        ctx.lineTo(p.x - 18, p.y + 6);
        ctx.closePath();
        ctx.fill();
        // Socle fonte parisien & mât fuselé
        ctx.fillStyle = '#1e293b';
        ctx.beginPath(); ctx.ellipse(p.x, p.y + 1, 5.5, 2.8, 0, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#1e293b'; ctx.lineWidth = 5.4;
        ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x, p.y - 20); ctx.stroke();
        ctx.strokeStyle = '#334155'; ctx.lineWidth = 3.2;
        ctx.beginPath(); ctx.moveTo(p.x, p.y - 18); ctx.lineTo(p.x, p.y - 72); ctx.lineTo(p.x + 11, p.y - 70); ctx.stroke();
        // Lanterne & halo chaud
        ctx.fillStyle = 'rgba(253, 224, 71, 0.30)';
        ctx.beginPath(); ctx.arc(p.x + 12, p.y - 69, 14, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#fefce8';
        ctx.beginPath(); ctx.arc(p.x + 12, p.y - 69, 4.2, 0, Math.PI * 2); ctx.fill();
        break;
      }

      case P.CAR: {
        renderCivilianCar(ctx, prop);
        break;
      }

      case P.VAN_HIDE: {
        ctx.fillStyle = 'rgba(0,0,0,0.50)';
        ctx.beginPath(); ctx.ellipse(p.x + 2, p.y + 5, 48, 22, 0.25, 0, Math.PI * 2); ctx.fill();
        // Roues arrière cachées
        drawIsoWheel(ctx, prop.x - 0.52, prop.y - 0.46, 0, 0.23, 6.8, 0.13, 0, -1, 0);
        drawIsoWheel(ctx, prop.x + 0.56, prop.y - 0.46, 0, 0.23, 6.8, 0.13, 0, -1, 0);
        // Caisse cargo blanche & galerie de toit
        const vb = drawIsoBox(ctx, prop.x - 0.16, prop.y, 1.44, 0.96, 5, 31, '#f8fafc', '#d5dde7', '#9aa7b8', 1, 'rgba(15,23,42,0.26)');
        drawIsoBox(ctx, prop.x - 0.16, prop.y - 0.36, 1.15, 0.08, 31, 34, '#64748b', '#334155', '#1e293b');
        drawIsoBox(ctx, prop.x - 0.16, prop.y + 0.36, 1.15, 0.08, 31, 34, '#64748b', '#334155', '#1e293b');
        // Joint porte latérale & poignée
        ctx.strokeStyle = 'rgba(15, 23, 42, 0.55)'; ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.moveTo(vb.pLeft.x + (vb.pBot.x - vb.pLeft.x) * 0.55, vb.pLeft.y + (vb.pBot.y - vb.pLeft.y) * 0.55 - 5);
        ctx.lineTo(vb.pLeft.x + (vb.pBot.x - vb.pLeft.x) * 0.55, vb.pLeft.y + (vb.pBot.y - vb.pLeft.y) * 0.55 - 29);
        ctx.stroke();
        // Cabine avant + pare-brise incliné + rétroviseurs
        drawIsoBox(ctx, prop.x + 0.66, prop.y, 0.58, 0.92, 5, 20, '#cbd5e1', '#b4c2d4', '#7f91a8', 1, 'rgba(15,23,42,0.25)');
        const w0 = C.worldToScreen(prop.x + 0.42, prop.y - 0.42, 30);
        const w1 = C.worldToScreen(prop.x + 0.88, prop.y - 0.42, 19);
        const w2 = C.worldToScreen(prop.x + 0.88, prop.y + 0.42, 19);
        const w3 = C.worldToScreen(prop.x + 0.42, prop.y + 0.42, 30);
        fillQuad(ctx, w0, w1, w2, w3, '#172840', 'rgba(186,230,253,0.45)', 0.9);
        // Rétroviseur visible
        const m0 = C.worldToScreen(prop.x + 0.68, prop.y + 0.46, 20);
        const m1 = C.worldToScreen(prop.x + 0.68, prop.y + 0.60, 21);
        ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 2.2;
        ctx.beginPath(); ctx.moveTo(m0.x, m0.y); ctx.lineTo(m1.x, m1.y); ctx.stroke();
        // Roues avant/arrière côté caméra
        drawIsoWheel(ctx, prop.x - 0.52, prop.y + 0.46, 0, 0.23, 6.8, 0.13, 0, 1, 0);
        drawIsoWheel(ctx, prop.x + 0.56, prop.y + 0.46, 0, 0.23, 6.8, 0.13, 0, 1, 0);
        renderHeadlightBeam(ctx, prop.x + 0.96, prop.y, 2.5, 0.78, 'rgba(254, 249, 195, 0.20)');
        break;
      }

      case P.TREE: {
        // Grille fonte au pied + ombre portée feuillage
        ctx.fillStyle = 'rgba(0,0,0,0.44)';
        ctx.beginPath(); ctx.ellipse(p.x + 4, p.y + 6, 30, 14, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#1e293b';
        ctx.beginPath(); ctx.ellipse(p.x, p.y + 1, 10, 5, 0, 0, Math.PI * 2); ctx.fill();
        // Tronc noueux brun sombre
        ctx.fillStyle = '#3b2618';
        ctx.beginPath();
        ctx.moveTo(p.x - 4.2, p.y + 1);
        ctx.lineTo(p.x + 4.2, p.y + 1);
        ctx.lineTo(p.x + 2.4, p.y - 38);
        ctx.lineTo(p.x - 2.4, p.y - 38);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = '#5c3c24'; ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.moveTo(p.x - 1.4, p.y); ctx.lineTo(p.x - 1.0, p.y - 34); ctx.stroke();
        // Houppier multi-couches avec léger balancement nocturne
        const sway = Math.sin(time * 1.4 + prop.x * 0.7) * 1.5;
        const crown = [
          [-16, -40, 15, '#102a1a'], [16, -39, 14, '#13331e'], [0, -45, 19, '#174024'],
          [-10, -52, 15, '#1f542f'], [11, -51, 14, '#276639'], [0, -61, 15, '#347d47'],
          [-5, -64, 8, '#4ea163']
        ];
        for (let i = 0; i < crown.length; i++) {
          ctx.fillStyle = crown[i][3];
          ctx.beginPath(); ctx.arc(p.x + crown[i][0] + sway * (i / 6), p.y + crown[i][1], crown[i][2], 0, Math.PI * 2); ctx.fill();
        }
        break;
      }

      case P.CAFE_TABLE: {
        ctx.fillStyle = 'rgba(0,0,0,0.40)';
        ctx.beginPath(); ctx.ellipse(p.x, p.y + 2, 18, 9, 0, 0, Math.PI * 2); ctx.fill();
        // Pied fonte + plateau rond bistrot parisien
        ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 2.6;
        ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x, p.y - 13); ctx.stroke();
        ctx.fillStyle = '#e2e8f0'; ctx.strokeStyle = '#b45309'; ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.ellipse(p.x, p.y - 13, 12, 6, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        // Bougie/tasse chaude
        ctx.fillStyle = '#fde68a';
        ctx.beginPath(); ctx.arc(p.x - 2, p.y - 14.5, 2.0, 0, Math.PI * 2); ctx.fill();
        // 2 chaises bistrot
        ctx.fillStyle = '#7c2d12';
        ctx.beginPath(); ctx.ellipse(p.x - 14, p.y - 5, 4.5, 2.5, 0, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.ellipse(p.x + 14, p.y - 5, 4.5, 2.5, 0, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#1e293b'; ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(p.x - 17, p.y - 5); ctx.lineTo(p.x - 17, p.y - 14);
        ctx.moveTo(p.x + 17, p.y - 5); ctx.lineTo(p.x + 17, p.y - 14);
        ctx.stroke();
        break;
      }

      case P.BOLLARD: {
        ctx.fillStyle = 'rgba(0,0,0,0.35)';
        ctx.beginPath(); ctx.ellipse(p.x + 1, p.y + 1, 5, 2.5, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#1e293b';
        ctx.fillRect(p.x - 2.4, p.y - 14, 4.8, 14);
        ctx.fillStyle = '#e2e8f0';
        ctx.fillRect(p.x - 2.4, p.y - 12, 4.8, 2.4);
        ctx.fillStyle = '#475569';
        ctx.beginPath(); ctx.arc(p.x, p.y - 14, 2.6, 0, Math.PI * 2); ctx.fill();
        break;
      }

      case P.HYDRANT: {
        ctx.fillStyle = 'rgba(0,0,0,0.38)';
        ctx.beginPath(); ctx.ellipse(p.x + 1, p.y + 1, 6, 3, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#b91c1c';
        ctx.fillRect(p.x - 3.6, p.y - 14, 7.2, 14);
        ctx.fillStyle = '#dc2626';
        ctx.beginPath(); ctx.arc(p.x, p.y - 14, 4.2, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#cbd5e1';
        ctx.fillRect(p.x - 5.5, p.y - 11, 11, 3);
        ctx.fillRect(p.x - 1.5, p.y - 18.5, 3, 2);
        break;
      }

      case P.SANDBAG: {
        ctx.fillStyle = 'rgba(0,0,0,0.40)';
        ctx.beginPath(); ctx.ellipse(p.x, p.y + 2, 20, 9, 0, 0, Math.PI * 2); ctx.fill();
        const bags = [[-9, -3], [0, -2], [9, -3], [-5, -8], [5, -8], [0, -13]];
        for (let i = 0; i < bags.length; i++) {
          ctx.fillStyle = i < 3 ? '#786646' : (i < 5 ? '#8f7a54' : '#a18c64');
          ctx.strokeStyle = 'rgba(30, 22, 10, 0.55)'; ctx.lineWidth = 0.8;
          ctx.beginPath(); ctx.ellipse(p.x + bags[i][0], p.y + bags[i][1], 7.4, 3.8, 0.08, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        }
        break;
      }

      case P.NEON_SIGN: {
        const col = prop.neonColor || prop.color || '#38bdf8';
        const txt = prop.text || prop.label || 'OPEN';
        const flicker = Math.sin(time * 17 + prop.x * 3) > -0.92 ? 1.0 : 0.38;
        ctx.save();
        ctx.font = 'bold 9.5px Consolas, monospace';
        const w = Math.max(38, ctx.measureText(txt).width + 14);
        const sx = p.x - w * 0.5;
        const sy = p.y - 54;
        ctx.globalAlpha = flicker * 0.25;
        ctx.strokeStyle = col;
        ctx.lineWidth = 4;
        ctx.beginPath(); ctx.roundRect(sx - 1, sy - 1, w + 2, 17, 4); ctx.stroke();
        ctx.globalAlpha = flicker;
        ctx.fillStyle = 'rgba(9, 14, 24, 0.92)';
        ctx.strokeStyle = col;
        ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.roundRect(sx, sy, w, 15, 3); ctx.fill(); ctx.stroke();
        ctx.fillStyle = col;
        ctx.textAlign = 'center';
        ctx.fillText(txt, p.x, sy + 11);
        ctx.restore();
        break;
      }

      case P.DESK: {
        drawIsoBox(ctx, prop.x - 0.32, prop.y, 0.14, 0.54, 0, 15, '#334155', '#1e293b', '#0f172a');
        drawIsoBox(ctx, prop.x + 0.32, prop.y, 0.14, 0.54, 0, 15, '#334155', '#1e293b', '#0f172a');
        drawIsoBox(ctx, prop.x, prop.y, 0.88, 0.56, 15, 19, '#9a7149', '#6e4e2e', '#4c341d', 1, 'rgba(30,18,8,0.4)');
        // Écran PC allumé + clavier
        const mp = C.worldToScreen(prop.x, prop.y - 0.1, 20);
        ctx.fillStyle = '#0f172a'; ctx.fillRect(mp.x - 7, mp.y - 10, 14, 9);
        ctx.fillStyle = 'rgba(56, 189, 248, 0.85)'; ctx.fillRect(mp.x - 5.5, mp.y - 8.5, 11, 6);
        ctx.fillStyle = '#475569'; ctx.fillRect(mp.x - 4, mp.y + 1, 8, 2.2);
        break;
      }

      case P.SERVER_RACK: {
        const sb = drawIsoBox(ctx, prop.x, prop.y, 0.62, 0.56, 0, 40, '#334155', '#1e293b', '#0f172a', 1, 'rgba(148,163,184,0.22)');
        for (let z = 7; z <= 35; z += 6) {
          const lx = sb.pLeft.x + 4;
          const ly = sb.pLeft.y - z;
          ctx.fillStyle = '#090d14'; ctx.fillRect(lx, ly, 12, 3.6);
          const blink = Math.floor(time * 6 + z + prop.y * 5) % 3;
          ctx.fillStyle = blink === 0 ? '#4ade80' : (blink === 1 ? '#38bdf8' : '#f59e0b');
          ctx.fillRect(lx + 2, ly + 1, 2, 1.6);
          ctx.fillStyle = '#38bdf8';
          ctx.fillRect(lx + 6, ly + 1, 2, 1.6);
        }
        break;
      }

      case P.SOFA: {
        const col = prop.color || '#7c2d12';
        drawIsoBox(ctx, prop.x, prop.y, 0.96, 0.52, 2, 11, shadeHex(col, 1.15), col, shadeHex(col, 0.68), 1, 'rgba(0,0,0,0.35)');
        drawIsoBox(ctx, prop.x, prop.y - 0.19, 0.96, 0.16, 11, 22, shadeHex(col, 1.25), shadeHex(col, 0.95), shadeHex(col, 0.62));
        drawIsoBox(ctx, prop.x - 0.42, prop.y, 0.12, 0.50, 10, 17, col, shadeHex(col, 0.8), shadeHex(col, 0.6));
        drawIsoBox(ctx, prop.x + 0.42, prop.y, 0.12, 0.50, 10, 17, col, shadeHex(col, 0.8), shadeHex(col, 0.6));
        break;
      }

      case P.BED: {
        const col = prop.color || '#7f1d1d';
        drawIsoBox(ctx, prop.x, prop.y, 0.98, 0.72, 2, 10, '#6e4c2e', '#4c341d', '#362414');
        drawIsoBox(ctx, prop.x, prop.y, 0.92, 0.66, 10, 16, '#e2e8f0', '#cbd5e1', '#94a3b8');
        // Couverture colorée
        drawIsoBox(ctx, prop.x + 0.12, prop.y, 0.64, 0.68, 12, 17.5, shadeHex(col, 1.15), col, shadeHex(col, 0.68));
        // Oreiller blanc & tête de lit
        drawIsoBox(ctx, prop.x - 0.30, prop.y, 0.22, 0.52, 16, 20, '#f8fafc', '#e2e8f0', '#cbd5e1');
        drawIsoBox(ctx, prop.x - 0.46, prop.y, 0.08, 0.72, 10, 26, '#5c3d22', '#3d2815', '#2a1b0e');
        break;
      }

      case P.SHELF: {
        drawIsoBox(ctx, prop.x, prop.y, 0.84, 0.38, 0, 38, '#64748b', '#475569', '#334155', 1, 'rgba(226,232,240,0.16)');
        // Cartons/boîtes rangées sur les étagères
        drawIsoBox(ctx, prop.x - 0.20, prop.y, 0.26, 0.32, 10, 19, '#c29760', '#966b3a', '#6e4c26');
        drawIsoBox(ctx, prop.x + 0.18, prop.y, 0.28, 0.32, 22, 31, '#a3b1c2', '#6e7c8f', '#4c5766');
        drawIsoBox(ctx, prop.x - 0.16, prop.y, 0.28, 0.30, 38, 45, '#b88652', '#8c5e32', '#634122');
        break;
      }

      case P.BARREL: {
        const col = prop.color || '#991b1b';
        ctx.fillStyle = 'rgba(0,0,0,0.42)';
        ctx.beginPath(); ctx.ellipse(p.x + 1, p.y + 2, 12, 6, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = shadeHex(col, 0.8);
        ctx.fillRect(p.x - 9, p.y - 23, 18, 23);
        ctx.fillStyle = shadeHex(col, 1.05);
        ctx.fillRect(p.x - 9, p.y - 23, 7, 23);
        ctx.strokeStyle = 'rgba(15, 23, 42, 0.72)'; ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(p.x - 9, p.y - 16); ctx.lineTo(p.x + 9, p.y - 16);
        ctx.moveTo(p.x - 9, p.y - 8); ctx.lineTo(p.x + 9, p.y - 8);
        ctx.stroke();
        ctx.fillStyle = shadeHex(col, 1.25); ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.ellipse(p.x, p.y - 23, 9, 4.6, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.ellipse(p.x, p.y, 9, 4.6, 0, 0, Math.PI * 2); ctx.fill();
        break;
      }

      case P.WORKBENCH: {
        drawIsoBox(ctx, prop.x - 0.36, prop.y, 0.10, 0.52, 0, 16, '#334155', '#1e293b', '#0f172a');
        drawIsoBox(ctx, prop.x + 0.36, prop.y, 0.10, 0.52, 0, 16, '#334155', '#1e293b', '#0f172a');
        drawIsoBox(ctx, prop.x, prop.y, 0.96, 0.58, 16, 20, '#a87d51', '#7d5935', '#523a22', 1, 'rgba(30,18,8,0.45)');
        // Boîte à outils rouge + lampe atelier
        drawIsoBox(ctx, prop.x - 0.22, prop.y, 0.32, 0.24, 20, 26, '#dc2626', '#991b1b', '#7f1d1d');
        const lp = C.worldToScreen(prop.x + 0.28, prop.y - 0.1, 20);
        ctx.strokeStyle = '#475569'; ctx.lineWidth = 1.8;
        ctx.beginPath(); ctx.moveTo(lp.x, lp.y); ctx.lineTo(lp.x + 3, lp.y - 12); ctx.lineTo(lp.x - 4, lp.y - 14); ctx.stroke();
        ctx.fillStyle = '#fef08a';
        ctx.beginPath(); ctx.arc(lp.x - 4, lp.y - 14, 2.4, 0, Math.PI * 2); ctx.fill();
        break;
      }

      case P.FORKLIFT: {
        ctx.fillStyle = 'rgba(0,0,0,0.46)';
        ctx.beginPath(); ctx.ellipse(p.x + 2, p.y + 4, 24, 11, 0, 0, Math.PI * 2); ctx.fill();
        // Châssis jaune industriel & contrepoids noir arrière
        drawIsoBox(ctx, prop.x - 0.16, prop.y, 0.72, 0.56, 3, 15, '#facc15', '#eab308', '#ca8a04', 1, 'rgba(15,23,42,0.35)');
        drawIsoBox(ctx, prop.x - 0.40, prop.y, 0.24, 0.54, 4, 18, '#334155', '#1e293b', '#0f172a');
        // Cage de protection noire
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 2.0;
        const c0 = C.worldToScreen(prop.x - 0.30, prop.y - 0.22, 15);
        const c1 = C.worldToScreen(prop.x + 0.14, prop.y - 0.22, 15);
        const c2 = C.worldToScreen(prop.x + 0.14, prop.y + 0.22, 15);
        const c3 = C.worldToScreen(prop.x - 0.30, prop.y + 0.22, 15);
        ctx.beginPath();
        ctx.moveTo(c0.x, c0.y); ctx.lineTo(c0.x, c0.y - 16);
        ctx.moveTo(c1.x, c1.y); ctx.lineTo(c1.x, c1.y - 16);
        ctx.moveTo(c2.x, c2.y); ctx.lineTo(c2.x, c2.y - 16);
        ctx.moveTo(c3.x, c3.y); ctx.lineTo(c3.x, c3.y - 16);
        ctx.moveTo(c0.x, c0.y - 16); ctx.lineTo(c1.x, c1.y - 16);
        ctx.lineTo(c2.x, c2.y - 16); ctx.lineTo(c3.x, c3.y - 16); ctx.closePath();
        ctx.stroke();
        // Mât vertical & fourches acier à l'avant
        drawIsoBox(ctx, prop.x + 0.28, prop.y - 0.16, 0.08, 0.08, 2, 34, '#64748b', '#334155', '#1e293b');
        drawIsoBox(ctx, prop.x + 0.28, prop.y + 0.16, 0.08, 0.08, 2, 34, '#64748b', '#334155', '#1e293b');
        drawIsoBox(ctx, prop.x + 0.56, prop.y - 0.14, 0.52, 0.08, 2, 4, '#cbd5e1', '#94a3b8', '#64748b');
        drawIsoBox(ctx, prop.x + 0.56, prop.y + 0.14, 0.52, 0.08, 2, 4, '#cbd5e1', '#94a3b8', '#64748b');
        // Gyrophare orange sur le toit
        const gp = C.worldToScreen(prop.x - 0.08, prop.y, 33);
        const blink = 0.45 + 0.55 * Math.sin(time * 8 + prop.x);
        ctx.fillStyle = 'rgba(251, 146, 60,' + blink.toFixed(2) + ')';
        ctx.beginPath(); ctx.arc(gp.x, gp.y, 2.8, 0, Math.PI * 2); ctx.fill();
        break;
      }

      case P.MOORING_BITT: {
        ctx.fillStyle = 'rgba(0,0,0,0.42)';
        ctx.beginPath(); ctx.ellipse(p.x + 1, p.y + 2, 9, 4.5, 0, 0, Math.PI * 2); ctx.fill();
        drawIsoBox(ctx, prop.x, prop.y, 0.36, 0.26, 0, 4, '#334155', '#1e293b', '#0f172a');
        drawIsoBox(ctx, prop.x, prop.y, 0.16, 0.16, 4, 13, '#facc15', '#eab308', '#a16207');
        drawIsoBox(ctx, prop.x, prop.y, 0.24, 0.20, 12, 15, '#fde047', '#ca8a04', '#854d0e');
        break;
      }

      case P.FOUNTAIN: {
        ctx.fillStyle = 'rgba(0,0,0,0.42)';
        ctx.beginPath(); ctx.ellipse(p.x + 2, p.y + 4, 34, 17, 0, 0, Math.PI * 2); ctx.fill();
        // Bassin en pierre claire
        drawIsoBox(ctx, prop.x, prop.y, 1.24, 1.24, 0, 10, '#cbd5e1', '#94a3b8', '#64748b', 1, 'rgba(226,232,240,0.34)');
        // Surface d'eau turquoise animée
        const w0 = C.worldToScreen(prop.x - 0.50, prop.y - 0.50, 9);
        const w1 = C.worldToScreen(prop.x + 0.50, prop.y - 0.50, 9);
        const w2 = C.worldToScreen(prop.x + 0.50, prop.y + 0.50, 9);
        const w3 = C.worldToScreen(prop.x - 0.50, prop.y + 0.50, 9);
        ctx.fillStyle = '#0284c7';
        ctx.beginPath();
        ctx.moveTo(w0.x, w0.y); ctx.lineTo(w1.x, w1.y); ctx.lineTo(w2.x, w2.y); ctx.lineTo(w3.x, w3.y);
        ctx.closePath(); ctx.fill();
        const rp = (time * 0.9 + prop.x) % 1;
        ctx.strokeStyle = 'rgba(186, 230, 253,' + (0.62 * (1 - rp)).toFixed(2) + ')';
        ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.ellipse(p.x, p.y - 9, 6 + rp * 18, 3 + rp * 9, 0, 0, Math.PI * 2); ctx.stroke();
        // Colonne centrale & vasque haute
        drawIsoBox(ctx, prop.x, prop.y, 0.30, 0.30, 8, 26, '#e2e8f0', '#94a3b8', '#64748b');
        drawIsoBox(ctx, prop.x, prop.y, 0.54, 0.54, 24, 28, '#cbd5e1', '#94a3b8', '#64748b');
        // Jets d'eau animés
        ctx.strokeStyle = 'rgba(224, 242, 254, 0.80)';
        ctx.lineWidth = 1.35;
        const jh = 7 + Math.sin(time * 7 + prop.y) * 2.2;
        for (let j = -1; j <= 1; j++) {
          ctx.beginPath();
          ctx.moveTo(p.x, p.y - 28);
          ctx.quadraticCurveTo(p.x + j * 8, p.y - 28 - jh, p.x + j * 14, p.y - 10);
          ctx.stroke();
        }
        break;
      }

      case P.KIOSK: {
        ctx.fillStyle = 'rgba(0,0,0,0.44)';
        ctx.beginPath(); ctx.ellipse(p.x + 2, p.y + 4, 24, 12, 0, 0, Math.PI * 2); ctx.fill();
        // Socle fonte & corps colonne Morris parisienne vert profond
        drawIsoBox(ctx, prop.x, prop.y, 0.72, 0.72, 0, 6, '#1e293b', '#0f172a', '#090d16');
        const kb = drawIsoBox(ctx, prop.x, prop.y, 0.62, 0.62, 6, 38, '#166534', '#14532d', '#064e3b', 1, 'rgba(226,232,240,0.22)');
        // Panneaux d'affiches lumineuses chaudes & bleues
        ctx.fillStyle = 'rgba(254, 240, 138, 0.82)';
        ctx.beginPath();
        ctx.moveTo(kb.pLeft.x + 3, kb.pLeft.y - 10); ctx.lineTo(kb.pBot.x - 3, kb.pBot.y - 10);
        ctx.lineTo(kb.pBot.x - 3, kb.pBot.y - 33); ctx.lineTo(kb.pLeft.x + 3, kb.pLeft.y - 33);
        ctx.closePath(); ctx.fill();
        ctx.fillStyle = 'rgba(56, 189, 248, 0.72)';
        ctx.beginPath();
        ctx.moveTo(kb.pBot.x + 3, kb.pBot.y - 10); ctx.lineTo(kb.pRight.x - 3, kb.pRight.y - 10);
        ctx.lineTo(kb.pRight.x - 3, kb.pRight.y - 33); ctx.lineTo(kb.pBot.x + 3, kb.pBot.y - 33);
        ctx.closePath(); ctx.fill();
        // Bandeau vert & coupole dôme + flèche
        drawIsoBox(ctx, prop.x, prop.y, 0.76, 0.76, 38, 43, '#15803d', '#14532d', '#052e16');
        ctx.fillStyle = '#0f766e';
        ctx.beginPath();
        ctx.moveTo(p.x - 16, p.y - 43);
        ctx.quadraticCurveTo(p.x, p.y - 59, p.x + 16, p.y - 43);
        ctx.closePath(); ctx.fill();
        ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.moveTo(p.x, p.y - 52); ctx.lineTo(p.x, p.y - 60); ctx.stroke();
        break;
      }

      case P.TRASH_BIN: {
        ctx.fillStyle = 'rgba(0,0,0,0.38)';
        ctx.beginPath(); ctx.ellipse(p.x + 1, p.y + 2, 10, 5, 0, 0, Math.PI * 2); ctx.fill();
        drawIsoBox(ctx, prop.x, prop.y, 0.34, 0.34, 0, 14, '#475569', '#334155', '#1e293b', 1, 'rgba(226,232,240,0.2)');
        drawIsoBox(ctx, prop.x, prop.y, 0.36, 0.36, 13, 16, '#0f172a', '#1e293b', '#090c12');
        break;
      }

      case P.PALLET_STACK: {
        ctx.fillStyle = 'rgba(0,0,0,0.40)';
        ctx.beginPath(); ctx.ellipse(p.x + 2, p.y + 3, 24, 11, 0, 0, Math.PI * 2); ctx.fill();
        // Palette bois EUR à la base
        drawIsoBox(ctx, prop.x, prop.y, 0.78, 0.66, 0, 4, '#a16207', '#854d0e', '#5c3409');
        // Cartons / caisses empilées
        const c1 = drawIsoBox(ctx, prop.x - 0.10, prop.y - 0.04, 0.56, 0.48, 4, 17, '#c29a6b', '#9a7248', '#735332', 1, 'rgba(40,24,10,0.45)');
        drawIsoBox(ctx, prop.x + 0.12, prop.y + 0.06, 0.42, 0.38, 17, 27, '#b58958', '#8c653e', '#634628', 1, 'rgba(40,24,10,0.45)');
        // Sangles de cerclage orange vif
        ctx.strokeStyle = '#f97316'; ctx.lineWidth = 1.6;
        const sx = c1.pLeft.x + (c1.pBot.x - c1.pLeft.x) * 0.5;
        const sy = c1.pLeft.y + (c1.pBot.y - c1.pLeft.y) * 0.5;
        ctx.beginPath();
        ctx.moveTo(sx, sy - 4); ctx.lineTo(sx, sy - 17);
        ctx.stroke();
        break;
      }

      case P.LIGHT_TOWER: {
        ctx.fillStyle = 'rgba(0,0,0,0.46)';
        ctx.beginPath(); ctx.ellipse(p.x + 2, p.y + 4, 16, 8, 0, 0, Math.PI * 2); ctx.fill();
        // Socle béton & mât treillis métallique élancé
        drawIsoBox(ctx, prop.x, prop.y, 0.46, 0.46, 0, 10, '#64748b', '#475569', '#334155');
        ctx.strokeStyle = '#475569'; ctx.lineWidth = 3.2;
        ctx.beginPath(); ctx.moveTo(p.x - 4, p.y - 8); ctx.lineTo(p.x - 1.5, p.y - 82); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(p.x + 4, p.y - 8); ctx.lineTo(p.x + 1.5, p.y - 82); ctx.stroke();
        ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 1.1;
        ctx.beginPath();
        for (let z = 18; z < 80; z += 12) {
          ctx.moveTo(p.x - 3, p.y - z); ctx.lineTo(p.x + 3, p.y - z - 6);
          ctx.moveTo(p.x + 3, p.y - z); ctx.lineTo(p.x - 3, p.y - z - 6);
        }
        ctx.stroke();
        // Traverse haute & 3 projecteurs blancs
        ctx.strokeStyle = '#1e293b'; ctx.lineWidth = 3.6;
        ctx.beginPath(); ctx.moveTo(p.x - 15, p.y - 82); ctx.lineTo(p.x + 15, p.y - 82); ctx.stroke();
        for (let lx = -10; lx <= 10; lx += 10) {
          ctx.fillStyle = 'rgba(224, 242, 254, 0.95)';
          ctx.fillRect(p.x + lx - 3, p.y - 85, 6, 4.5);
        }
        // Halo projecteur réutilisé (sprite pré-calculé)
        ctx.drawImage(glowSprites.intCool, p.x - 26, p.y - 108, 52, 52);
        // Balise aérienne rouge clignotante au sommet
        const redOn = Math.sin(time * 5.0 + prop.x) > 0.1;
        ctx.fillStyle = redOn ? '#ef4444' : '#7f1d1d';
        ctx.beginPath(); ctx.arc(p.x, p.y - 90, 2.8, 0, Math.PI * 2); ctx.fill();
        break;
      }

      case P.CONCRETE_BARRIER: {
        const horiz = Math.abs(Math.sin(prop.facing || 0)) < 0.5;
        const sx = horiz ? 1.15 : 0.34;
        const sy = horiz ? 0.34 : 1.15;
        drawIsoBox(ctx, prop.x, prop.y, sx, sy, 0, 12, '#94a3b8', '#64748b', '#475569', 1, 'rgba(226,232,240,0.2)');
        drawIsoBox(ctx, prop.x, prop.y, sx * 0.9, sy * 0.72, 12, 16, '#cbd5e1', '#7c8799', '#525e70');
        // Bandes jaune/noir haute visibilité
        ctx.fillStyle = '#facc15';
        if (horiz) {
          const b0 = C.worldToScreen(prop.x - 0.34, prop.y, 16);
          const b1 = C.worldToScreen(prop.x + 0.24, prop.y, 16);
          ctx.fillRect(b0.x - 3, b0.y - 1.5, 6, 3);
          ctx.fillRect(b1.x - 3, b1.y - 1.5, 6, 3);
        } else {
          const b0 = C.worldToScreen(prop.x, prop.y - 0.34, 16);
          const b1 = C.worldToScreen(prop.x, prop.y + 0.24, 16);
          ctx.fillRect(b0.x - 3, b0.y - 1.5, 6, 3);
          ctx.fillRect(b1.x - 3, b1.y - 1.5, 6, 3);
        }
        break;
      }

      case P.CRIMINAL_VAN: {
        renderCriminalVan(ctx, prop, time);
        break;
      }

      case P.POLICE_CAR: {
        renderPoliceCar(ctx, prop, time);
        break;
      }

      case P.INSURGENT_TRUCK: {
        renderInsurgentTruck(ctx, prop, time);
        break;
      }

      case P.RAID_VAN: {
        renderRaidVan(ctx, prop, time);
        break;
      }
    }
  }

  function renderCorpse(ctx, co) {
    const p = C.worldToScreen(co.x, co.y, 0);

    // 1. Grande mare de sang multi-lobes coagulée + bord écarlate frais + débris viscéraux
    const rx = co.poolRadius * TW * 0.62;
    const ry = co.poolRadius * TH * 0.62;
    ctx.fillStyle = 'rgba(63, 4, 4, 0.94)';
    ctx.beginPath();
    ctx.ellipse(p.x, p.y + 1, rx, ry, co.hitAngle * 0.25, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = 'rgba(153, 20, 20, 0.84)';
    ctx.beginPath();
    ctx.ellipse(p.x - 2, p.y, rx * 0.72, ry * 0.72, co.hitAngle * 0.25, 0, Math.PI * 2);
    ctx.fill();

    // Anneau frais tant que le cadavre saigne encore
    if (co.spurtTimer > 0) {
      ctx.strokeStyle = 'rgba(220, 38, 38, 0.55)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.ellipse(p.x, p.y + 1, rx * 0.94, ry * 0.94, co.hitAngle * 0.25, 0, Math.PI * 2);
      ctx.stroke();
    }

    for (let i = 0; i < co.bloodSpreads.length; i++) {
      const sp = co.bloodSpreads[i];
      const spP = C.worldToScreen(co.x + sp.ox, co.y + sp.oy, 0);
      ctx.fillStyle = sp.dark ? 'rgba(58, 3, 3, 0.92)' : 'rgba(170, 18, 18, 0.86)';
      ctx.beginPath();
      ctx.ellipse(spP.x, spP.y, sp.rx * TW * 0.5, sp.ry * TH * 0.5, co.hitAngle, 0, Math.PI * 2);
      ctx.fill();
    }

    if (co.visceraBits) {
      for (let i = 0; i < co.visceraBits.length; i++) {
        const vb = co.visceraBits[i];
        const vp = C.worldToScreen(co.x + vb.ox, co.y + vb.oy, 0);
        ctx.fillStyle = vb.isBone ? '#e7e5e4' : (i % 2 === 0 ? '#580606' : '#7f1d1d');
        ctx.strokeStyle = '#1f0202';
        ctx.lineWidth = 0.7;
        ctx.beginPath();
        ctx.ellipse(vp.x, vp.y, vb.r * 1.5, vb.r * 0.98, i * 0.9, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
    }

    // Membre/organe projeté dans sa propre mare secondaire + traînée de sang
    if (co.severedPart) {
      const sp = C.worldToScreen(co.severedPart.x, co.severedPart.y, 0);
      ctx.strokeStyle = 'rgba(110, 10, 10, 0.65)';
      ctx.lineWidth = 3.2;
      ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(sp.x, sp.y); ctx.stroke();
      ctx.fillStyle = 'rgba(63, 4, 4, 0.92)';
      ctx.beginPath(); ctx.ellipse(sp.x, sp.y + 1, 13, 6.5, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#580606';
      ctx.beginPath(); ctx.ellipse(sp.x, sp.y, 5.2, 3.0, co.hitAngle, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#e7e5e4';
      ctx.beginPath(); ctx.arc(sp.x + 3.2, sp.y - 0.5, 1.8, 0, Math.PI * 2); ctx.fill();
    }

    // Reflet humide sur le sang frais
    ctx.fillStyle = 'rgba(255, 190, 190, 0.20)';
    ctx.beginPath();
    ctx.ellipse(p.x - rx * 0.22, p.y - ry * 0.22, rx * 0.28, ry * 0.19, 0, 0, Math.PI * 2);
    ctx.fill();

    // 2. Corps effondré au sol avec le vrai skin du joueur/bot
    const dir = C.worldToScreen(Math.cos(co.angle), Math.sin(co.angle), 0);
    const len = Math.hypot(dir.x, dir.y) || 1;
    const ux = dir.x / len;
    const uy = dir.y / len;

    const skin = (P_CAT && co.skinId) ? P_CAT.getSkinById(co.skinId) : (P_CAT ? P_CAT.getSkinById(
      co.faction === 'CRIMINAL' ? 'crim_default' :
      (co.faction === 'POLICE' ? 'pol_default' :
      (co.faction === 'INSURGENT' ? 'ins_default' :
      (co.faction === 'RAID' ? 'raid_default' : 'surv_default')))
    ) : null);

    const torso = co.faction === 'SURVIVOR' && !co.skinId ? (co.outfitColor || '#475569') : (skin ? skin.torso : '#475569');
    const pants = skin ? skin.pants : '#18202d';
    const head = skin ? skin.skinTone : '#d9b594';

    ctx.strokeStyle = pants;
    ctx.lineWidth = 4.8;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(p.x, p.y); ctx.lineTo(p.x - ux * 13 + uy * 4, p.y - uy * 13 - ux * 4);
    ctx.moveTo(p.x, p.y); ctx.lineTo(p.x - ux * 11 - uy * 5, p.y - uy * 11 + ux * 5);
    ctx.stroke();

    ctx.save();
    ctx.translate(p.x + ux * 2, p.y + uy * 2 - 2);
    ctx.rotate(Math.atan2(uy, ux));
    ctx.fillStyle = torso;
    ctx.beginPath(); ctx.roundRect(-8.5, -6, 17, 12, 3.5); ctx.fill();
    if (skin && skin.vest) {
      ctx.fillStyle = skin.vest;
      ctx.fillRect(-5.5, -4.5, 11, 9);
    }
    // Plaie thoracique ouverte & côtes apparentes
    ctx.fillStyle = 'rgba(68, 4, 4, 0.96)';
    ctx.beginPath(); ctx.ellipse(1.0, 0, 5.6, 3.8, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(185, 22, 22, 0.92)';
    ctx.beginPath(); ctx.ellipse(1.0, 0, 3.6, 2.4, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(231, 229, 228, 0.88)';
    ctx.lineWidth = 0.95;
    for (let rb = -1; rb <= 1; rb++) {
      ctx.beginPath();
      ctx.arc(1.0 + rb * 2.1, 0, 2.4, -Math.PI * 0.42, Math.PI * 0.42);
      ctx.stroke();
    }
    ctx.restore();

    ctx.strokeStyle = torso;
    ctx.lineWidth = 3.6;
    ctx.beginPath();
    ctx.moveTo(p.x + ux * 4, p.y + uy * 4 - 2);
    ctx.lineTo(p.x + ux * 10 + uy * 9, p.y + uy * 10 - ux * 6);
    ctx.stroke();

    ctx.fillStyle = head;
    ctx.beginPath(); ctx.arc(p.x + ux * 12.5, p.y + uy * 12.5 - 2, 5.2, 0, Math.PI * 2); ctx.fill();

    // Casque / képi éjecté à côté du corps
    if (co.knockedGear) {
      const gp = C.worldToScreen(co.knockedGear.x, co.knockedGear.y, 0);
      ctx.fillStyle = co.knockedGear.faction === 'POLICE' ? '#1d4ed8'
        : (co.knockedGear.faction === 'INSURGENT' ? '#9a3412' : '#0f172a');
      ctx.beginPath(); ctx.ellipse(gp.x, gp.y, 5.2, 3.6, 0.4, 0, Math.PI * 2); ctx.fill();
      if (co.knockedGear.faction === 'RAID') {
        ctx.fillStyle = '#38bdf8';
        ctx.fillRect(gp.x - 3, gp.y - 1, 6, 1.8);
      }
    }

    // Arme lâchée à côté du corps
    if (co.hasWeapon) {
      const wp = C.worldToScreen(co.weaponDropX, co.weaponDropY, 0);
      ctx.save();
      ctx.translate(wp.x, wp.y);
      ctx.rotate(co.weaponAngle);
      ctx.strokeStyle = '#0b1220';
      ctx.lineWidth = 2.8;
      ctx.beginPath(); ctx.moveTo(-7, 0); ctx.lineTo(8, 0); ctx.stroke();
      ctx.restore();
    }
  }

  // === Modèle de personnage isométrique entièrement retravaillé (partagé jeu + Boutique) ===
  function resolveSkin(faction, skinId, outfitColor) {
    if (P_CAT) {
      if (skinId) return P_CAT.getSkinById(skinId);
      const defId = faction === 'CRIMINAL' ? 'crim_default'
        : (faction === 'POLICE' ? 'pol_default'
        : (faction === 'INSURGENT' ? 'ins_default'
        : (faction === 'RAID' ? 'raid_default' : 'surv_default')));
      const base = P_CAT.getSkinById(defId);
      if (faction === 'SURVIVOR' && outfitColor) {
        return Object.assign({}, base, { torso: outfitColor });
      }
      return base;
    }
    return {
      torso: outfitColor || '#475569', vest: null, pants: '#1e293b', boots: '#0f172a',
      accent: '#94a3b8', skinTone: '#e5c1a0', hair: '#3b281c', headgearType: 'HAIR',
      helmet: null, visor: null, scarf: null, weaponBody: '#1e293b', weaponAccent: '#64748b',
      laserColor: null, badgeTricolore: false
    };
  }

  function drawCharacterModel(ctx, x, y, opts) {
    const faction = opts.faction;
    const f = C.FACTIONS[faction];
    const skin = resolveSkin(faction, opts.skinId, opts.outfitColor);
    const scale = opts.scale || 1.0;
    const crouchOffset = opts.crouchOffset || 0;
    const stride = opts.stride || 0;
    const aimUx = opts.aimUx !== undefined ? opts.aimUx : 0.86;
    const aimUy = opts.aimUy !== undefined ? opts.aimUy : 0.32;
    const hurt = !!opts.hurt;
    const muzzleFlash = !!opts.muzzleFlash;
    const recoil = opts.recoil || 0;
    const t = opts.time || 0;
    const jumpZ = opts.jumpZ || 0;

    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);

    // Ombre portée contact au sol (rétrécit pendant un saut hors du fourgon)
    const shScale = Math.max(0.55, 1 - jumpZ / 42);
    ctx.fillStyle = 'rgba(0, 0, 0, 0.48)';
    ctx.beginPath(); ctx.ellipse(0.5, 1.5, 13.5 * shScale, 6.2 * shScale, 0, 0, Math.PI * 2); ctx.fill();

    if (jumpZ > 0.05) {
      ctx.translate(0, -jumpZ);
    }

    // Effets spéciaux Mythique & Secret (au-dessus de Légendaire)
    const secretHue = skin.secretFx ? ((t * 120) % 360) : 0;
    const secretColA = skin.secretFx ? ('hsl(' + secretHue.toFixed(0) + ',96%,62%)') : null;
    const secretColB = skin.secretFx ? ('hsl(' + ((secretHue + 180) % 360).toFixed(0) + ',96%,60%)') : null;

    if (skin.secretFx) {
      ctx.save();
      ctx.fillStyle = secretColA;
      ctx.globalAlpha = 0.14;
      ctx.beginPath(); ctx.arc(0, -18 + crouchOffset, 26, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = secretColB;
      ctx.globalAlpha = 0.24;
      ctx.beginPath(); ctx.arc(0, -18 + crouchOffset, 15, 0, Math.PI * 2); ctx.fill();
      // Anneaux prismatiques en rotation
      ctx.strokeStyle = secretColA;
      ctx.lineWidth = 1.4;
      ctx.globalAlpha = 0.78;
      ctx.beginPath();
      ctx.ellipse(0, -18 + crouchOffset, 18, 7.5, t * 1.4, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = secretColB;
      ctx.beginPath();
      ctx.ellipse(0, -18 + crouchOffset, 18, 7.5, -t * 1.2 + 1.1, 0, Math.PI * 2);
      ctx.stroke();
      // 4 éclats prismatiques orbitaux
      for (let i = 0; i < 4; i++) {
        const a = t * 2.8 + i * (Math.PI * 0.5);
        const sx = Math.cos(a) * 19;
        const sy = -18 + crouchOffset + Math.sin(a) * 9;
        ctx.fillStyle = i % 2 === 0 ? secretColA : secretColB;
        ctx.beginPath();
        ctx.moveTo(sx, sy - 3); ctx.lineTo(sx + 2.4, sy); ctx.lineTo(sx, sy + 3); ctx.lineTo(sx - 2.4, sy);
        ctx.closePath(); ctx.fill();
      }
      ctx.restore();
    } else if (skin.mythicFx) {
      const pulse = 0.74 + 0.26 * Math.sin(t * 5.2);
      ctx.save();
      ctx.fillStyle = skin.auraColor || 'rgba(255,46,99,0.58)';
      ctx.globalAlpha = 0.14 * pulse;
      ctx.beginPath(); ctx.arc(0, -18 + crouchOffset, 26, 0, Math.PI * 2); ctx.fill();
      ctx.globalAlpha = 0.24 * pulse;
      ctx.beginPath(); ctx.arc(0, -18 + crouchOffset, 15, 0, Math.PI * 2); ctx.fill();
      // 3 braises / étincelles orbitales
      ctx.globalAlpha = 0.92;
      for (let i = 0; i < 3; i++) {
        const a = t * 3.4 + i * 2.094;
        const ex = Math.cos(a) * 16;
        const ey = -18 + crouchOffset + Math.sin(a * 1.4) * 9;
        ctx.fillStyle = i === 0 ? '#fef08a' : (skin.accent || '#ff2e63');
        ctx.beginPath(); ctx.arc(ex, ey, 2.2, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
    } else if (skin.auraColor) {
      // Aura subtile pour les skins Épiques & Légendaires
      const pulse = 0.72 + 0.28 * Math.sin(t * 3.8);
      ctx.save();
      ctx.fillStyle = skin.auraColor;
      ctx.globalAlpha = 0.14 * pulse;
      ctx.beginPath(); ctx.arc(0, -18 + crouchOffset, 24, 0, Math.PI * 2); ctx.fill();
      ctx.globalAlpha = 0.22 * pulse;
      ctx.beginPath(); ctx.arc(0, -18 + crouchOffset, 14, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }

    // Cape / écharpe longue flottante derrière le dos
    if (skin.cape) {
      const sway = Math.sin(t * 4.2) * 2.0 + stride * 0.35;
      ctx.fillStyle = skin.cape;
      ctx.beginPath();
      ctx.moveTo(-7.5, -24 + crouchOffset);
      ctx.lineTo(7.5, -24 + crouchOffset);
      ctx.lineTo(9.5 + sway, -5 + crouchOffset);
      ctx.lineTo(-9.5 + sway, -4 + crouchOffset);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.12)';
      ctx.lineWidth = 0.8;
      ctx.stroke();
    }

    // Sac à dos tactique / breaching pack
    if (skin.backpack) {
      ctx.fillStyle = skin.backpack;
      ctx.beginPath(); ctx.roundRect(-10.8, -25 + crouchOffset, 4.5, 11.5, 2); ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.14)';
      ctx.lineWidth = 0.7;
      ctx.stroke();
    }

    // 1. Jambes articulées + genouillères + bottes tactiques
    const legTopY = -12 + crouchOffset;
    const lx = -3.8 + stride;
    const rx = 3.8 - stride;
    ctx.lineCap = 'round';
    // Jambe gauche
    ctx.strokeStyle = skin.pants;
    ctx.lineWidth = 4.6;
    ctx.beginPath(); ctx.moveTo(-3.8, legTopY); ctx.lineTo(lx, -1.5); ctx.stroke();
    // Jambe droite
    ctx.beginPath(); ctx.moveTo(3.8, legTopY); ctx.lineTo(rx, -1.5); ctx.stroke();
    // Bottes
    ctx.fillStyle = skin.boots;
    ctx.beginPath(); ctx.ellipse(lx + 0.6, -0.5, 3.3, 2.0, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(rx + 0.6, -0.5, 3.3, 2.0, 0, 0, Math.PI * 2); ctx.fill();
    // Genouillères tactiques (Police / Insurgé / RAID / skins blindés)
    if (faction === 'RAID' || faction === 'POLICE' || faction === 'INSURGENT') {
      ctx.fillStyle = skin.vest || '#0f172a';
      ctx.beginPath(); ctx.arc((-3.8 + lx) * 0.5, (legTopY - 1.5) * 0.5, 2.1, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc((3.8 + rx) * 0.5, (legTopY - 1.5) * 0.5, 2.1, 0, Math.PI * 2); ctx.fill();
    }

    // 2. Torse sculpté (veste + épaules larges + ombrage latéral)
    const torsoColor = hurt ? '#ef4444' : skin.torso;
    ctx.fillStyle = torsoColor;
    ctx.beginPath(); ctx.roundRect(-9.2, -27.5 + crouchOffset, 18.4, 17, 5); ctx.fill();
    // Ombrage droit subtil pour le volume 3D
    ctx.fillStyle = 'rgba(0, 0, 0, 0.22)';
    ctx.beginPath(); ctx.roundRect(1.5, -27 + crouchOffset, 7.5, 16, [0, 4, 4, 0]); ctx.fill();
    // Épaulières blindées sculptées
    if (skin.pauldrons) {
      ctx.fillStyle = skin.pauldrons;
      ctx.beginPath(); ctx.roundRect(-11.2, -27.2 + crouchOffset, 4.6, 6.2, 2); ctx.fill();
      ctx.beginPath(); ctx.roundRect(6.6, -27.2 + crouchOffset, 4.6, 6.2, 2); ctx.fill();
      ctx.strokeStyle = skin.trimGlow ? skin.accent : 'rgba(255,255,255,0.2)';
      ctx.lineWidth = 0.8;
      ctx.strokeRect(-11.0, -26.8 + crouchOffset, 4.2, 5.4);
      ctx.strokeRect(6.8, -26.8 + crouchOffset, 4.2, 5.4);
    }

    // Motif camouflage / carbone subtil sur le torse
    if (skin.camo === 'ARCTIC') {
      ctx.fillStyle = 'rgba(148, 163, 184, 0.35)';
      ctx.fillRect(-6, -24 + crouchOffset, 5, 3);
      ctx.fillRect(2, -19 + crouchOffset, 4.5, 3.2);
    } else if (skin.camo === 'DESERT') {
      ctx.fillStyle = 'rgba(92, 68, 38, 0.38)';
      ctx.fillRect(-6.5, -24 + crouchOffset, 5, 3);
      ctx.fillRect(1.5, -18.5 + crouchOffset, 5, 3);
    } else if (skin.camo === 'HEX') {
      ctx.strokeStyle = skin.trimGlow ? skin.accent : 'rgba(255,255,255,0.12)';
      ctx.globalAlpha = 0.28;
      ctx.lineWidth = 0.8;
      ctx.beginPath();
      ctx.moveTo(-7, -23 + crouchOffset); ctx.lineTo(7, -23 + crouchOffset);
      ctx.moveTo(-7, -18 + crouchOffset); ctx.lineTo(7, -18 + crouchOffset);
      ctx.stroke();
      ctx.globalAlpha = 1;
    }

    // Rebord lumineux épaule gauche
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.16)';
    ctx.lineWidth = 1.1;
    ctx.beginPath(); ctx.moveTo(-7.5, -26.5 + crouchOffset); ctx.lineTo(1.5, -26.5 + crouchOffset); ctx.stroke();

    // Ceinture tactique + boucle
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(-8.8, -13.5 + crouchOffset, 17.6, 2.6);
    ctx.fillStyle = skin.accent;
    ctx.fillRect(-2, -13.5 + crouchOffset, 4, 2.6);

    // Gilet pare-balles / porte-plaques / poches
    if (skin.vest) {
      ctx.fillStyle = skin.vest;
      ctx.beginPath(); ctx.roundRect(-7.2, -25.5 + crouchOffset, 14.4, 12.2, 2.5); ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.12)';
      ctx.lineWidth = 0.8;
      ctx.stroke();

      // Poches chargeurs en bas du gilet
      ctx.fillStyle = 'rgba(0,0,0,0.35)';
      ctx.fillRect(-5.8, -17.5 + crouchOffset, 3.2, 3.4);
      ctx.fillRect(-1.6, -17.5 + crouchOffset, 3.2, 3.4);
      ctx.fillRect(2.6, -17.5 + crouchOffset, 3.2, 3.4);

      // Liseré / insigne de faction
      if (faction === 'POLICE') {
        ctx.fillStyle = skin.accent;
        ctx.fillRect(-7.0, -21.5 + crouchOffset, 14.0, 2.4);
      } else if (faction === 'RAID') {
        ctx.fillStyle = skin.accent;
        ctx.fillRect(-6.0, -21.0 + crouchOffset, 12.0, 1.8);
      } else if (faction === 'INSURGENT') {
        ctx.fillStyle = skin.accent;
        ctx.fillRect(-5.8, -17.5 + crouchOffset, 3.2, 1.2);
        ctx.fillRect(-1.6, -17.5 + crouchOffset, 3.2, 1.2);
        ctx.fillRect(2.6, -17.5 + crouchOffset, 3.2, 1.2);
      }
    } else {
      // Fermeture éclair / col sweat pour Survivant
      ctx.strokeStyle = skin.accent;
      ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.moveTo(0, -26 + crouchOffset); ctx.lineTo(0, -13.5 + crouchOffset); ctx.stroke();
    }

    // Écusson tricolore français sur l'épaule (Police Nationale / RAID)
    if (skin.badgeTricolore) {
      ctx.fillStyle = '#2563eb'; ctx.fillRect(-8.8, -24.5 + crouchOffset, 2.2, 3.6);
      ctx.fillStyle = '#f8fafc'; ctx.fillRect(-6.6, -24.5 + crouchOffset, 2.2, 3.6);
      ctx.fillStyle = '#dc2626'; ctx.fillRect(-4.4, -24.5 + crouchOffset, 2.2, 3.6);
    }

    // Foulard / col montant
    if (skin.scarf) {
      ctx.fillStyle = skin.scarf;
      ctx.beginPath(); ctx.roundRect(-6.2, -28.8 + crouchOffset, 12.4, 4.2, 2); ctx.fill();
    }

    // 3. Tête, visage, cheveux ou casque balistique
    const headY = -32.8 + crouchOffset;
    ctx.fillStyle = skin.skinTone;
    ctx.beginPath(); ctx.arc(0, headY, 6.4, 0, Math.PI * 2); ctx.fill();

    // Yeux discrets pour les visages découverts
    if (skin.headgearType === 'HAIR' || skin.headgearType === 'HOOD' || skin.headgearType === 'BEANIE' || skin.headgearType === 'CAP') {
      ctx.fillStyle = 'rgba(15, 23, 42, 0.78)';
      ctx.fillRect(-2.6, headY - 0.8, 1.6, 1.6);
      ctx.fillRect(1.4, headY - 0.8, 1.6, 1.6);
    }

    if (skin.headgearType === 'HAIR') {
      ctx.fillStyle = skin.hair || '#2e1f14';
      ctx.beginPath(); ctx.arc(0, headY - 1.5, 6.7, Math.PI * 0.92, Math.PI * 2.08); ctx.fill();
    } else if (skin.headgearType === 'HOOD') {
      ctx.fillStyle = skin.helmet || skin.torso;
      ctx.beginPath(); ctx.arc(0, headY - 0.8, 7.6, Math.PI * 0.75, Math.PI * 2.25); ctx.fill();
      if (skin.visor) {
        ctx.fillStyle = skin.visor;
        ctx.fillRect(-4.2, headY - 1.2, 8.4, 2.2);
      }
    } else if (skin.headgearType === 'BEANIE') {
      ctx.fillStyle = skin.helmet || '#18181b';
      ctx.beginPath(); ctx.arc(0, headY - 1.8, 6.9, Math.PI * 0.9, Math.PI * 2.1); ctx.fill();
      ctx.fillStyle = skin.accent;
      ctx.fillRect(-6.5, headY - 2.6, 13, 1.8);
    } else if (skin.headgearType === 'CAP') {
      ctx.fillStyle = skin.helmet || '#1d4ed8';
      ctx.beginPath(); ctx.arc(0, headY - 1.6, 6.9, Math.PI * 0.95, Math.PI * 2.05); ctx.fill();
      ctx.fillRect(-6.8, headY - 2.0, 14.8, 2.2);
      ctx.fillStyle = '#e2e8f0';
      ctx.fillRect(-1.2, headY - 5.8, 2.4, 2.2); // cocarde/insigne
    } else if (skin.headgearType === 'BALACLAVA') {
      ctx.fillStyle = skin.helmet || '#18181b';
      ctx.beginPath(); ctx.arc(0, headY, 6.7, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = skin.visor || '#e5c1a0';
      ctx.fillRect(-3.6, headY - 1.5, 7.2, 2.4);
      ctx.fillStyle = skin.accent;
      ctx.fillRect(-3.8, headY + 1.2, 7.6, 1.1);
    } else if (skin.headgearType === 'SHEMAGH') {
      ctx.fillStyle = skin.helmet || '#7c2d12';
      ctx.beginPath(); ctx.arc(0, headY - 1.2, 7.0, Math.PI * 0.85, Math.PI * 2.15); ctx.fill();
      ctx.fillStyle = skin.scarf || '#f97316';
      ctx.fillRect(-6.2, headY + 0.4, 12.4, 5.2);
      ctx.fillStyle = skin.visor || '#111827';
      ctx.fillRect(-4.0, headY - 1.6, 8.0, 2.1);
    } else if (skin.headgearType === 'HELMET_VISOR') {
      // Casque lourd balistique + écouteurs latéraux + visière brillante
      ctx.fillStyle = skin.helmet || '#0f172a';
      ctx.beginPath(); ctx.arc(0, headY - 1.6, 7.4, Math.PI * 0.88, Math.PI * 2.12); ctx.fill();
      // Écouteurs radio
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(-8.2, headY - 1.8, 2.4, 5.0);
      ctx.fillRect(5.8, headY - 1.8, 2.4, 5.0);
      // Visière teintée lumineuse (avec halo sur les skins évolués si qualité Haute/Ultra)
      const allowVisorGlow = !S_SET || S_SET.getQualitySpec().visorGlow;
      const visCol = secretColA || skin.visor || '#38bdf8';
      if (skin.visorGlow && allowVisorGlow) {
        ctx.fillStyle = visCol;
        ctx.globalAlpha = 0.28;
        ctx.beginPath(); ctx.roundRect(-7, headY - 2.8, 14, 6, 2.5); ctx.fill();
        ctx.globalAlpha = 1;
        ctx.beginPath(); ctx.roundRect(-5.6, headY - 1.6, 11.2, 3.6, 1.4); ctx.fill();
      } else {
        ctx.fillStyle = visCol;
        ctx.beginPath(); ctx.roundRect(-5.6, headY - 1.6, 11.2, 3.6, 1.4); ctx.fill();
      }
      ctx.fillStyle = 'rgba(255,255,255,0.52)';
      ctx.fillRect(-4.2, headY - 1.2, 4.2, 1.1);
    }

    // 4. Bras articulés + Arme multi-pièces alignée sur la visée
    const shoulderX = aimUx * 2;
    const shoulderY = -19 + crouchOffset;
    if (f && f.weapon) {
      const barrelLen = (faction === 'POLICE' ? 14 : (faction === 'RAID' || faction === 'INSURGENT' ? 21 : 17)) - recoil;
      const gx = shoulderX + aimUx * barrelLen;
      const gy = shoulderY + aimUy * barrelLen;

      // Bras de soutien
      ctx.strokeStyle = torsoColor;
      ctx.lineWidth = 4.0;
      ctx.beginPath();
      ctx.moveTo(-4, shoulderY);
      ctx.lineTo(shoulderX + aimUx * 8, shoulderY + aimUy * 8 + 1);
      ctx.stroke();

      // Corps de l'arme (crosse + boîte culasse + canon)
      ctx.strokeStyle = skin.weaponBody || '#0f172a';
      ctx.lineWidth = faction === 'POLICE' ? 3.2 : 4.2;
      ctx.beginPath();
      ctx.moveTo(shoulderX - aimUx * 3, shoulderY - aimUy * 3);
      ctx.lineTo(gx, gy);
      ctx.stroke();

      // Accent / crosse bois AKM ou rails or/cyan HK416
      ctx.strokeStyle = skin.weaponAccent || '#64748b';
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.moveTo(shoulderX + aimUx * 3, shoulderY + aimUy * 3 - 1.2);
      ctx.lineTo(shoulderX + aimUx * (barrelLen * 0.58), shoulderY + aimUy * (barrelLen * 0.58) - 1.2);
      ctx.stroke();

      // Chargeur courbe (MP5 / AKM / HK416)
      if (faction !== 'POLICE') {
        const magX = shoulderX + aimUx * 9;
        const magY = shoulderY + aimUy * 9;
        ctx.strokeStyle = skin.weaponBody || '#1e293b';
        ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.moveTo(magX, magY); ctx.lineTo(magX - aimUy * 3.5, magY + Math.abs(aimUx) * 4.5 + 1.5); ctx.stroke();
      }

      // Gravure dorée sur les armes Légendaires
      if (skin.goldEngrave) {
        ctx.strokeStyle = '#fef08a';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(shoulderX + aimUx * 2, shoulderY + aimUy * 2 + 1.1);
        ctx.lineTo(shoulderX + aimUx * (barrelLen * 0.72), shoulderY + aimUy * (barrelLen * 0.72) + 1.1);
        ctx.stroke();
      }

      // Main gantée
      ctx.fillStyle = '#0f172a';
      ctx.beginPath(); ctx.arc(shoulderX + aimUx * 7.5, shoulderY + aimUy * 7.5, 2.2, 0, Math.PI * 2); ctx.fill();

      // Flamme de bouche lumineuse
      if (muzzleFlash) {
        ctx.fillStyle = 'rgba(253, 224, 71, 0.45)';
        ctx.beginPath(); ctx.arc(gx, gy, 18, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#fef08a';
        ctx.beginPath(); ctx.arc(gx + aimUx * 2, gy + aimUy * 2, 6, 0, Math.PI * 2); ctx.fill();
      }
    } else {
      // Bras naturels pour Survivant désarmé
      ctx.strokeStyle = torsoColor;
      ctx.lineWidth = 4.0;
      ctx.beginPath();
      ctx.moveTo(-8, shoulderY); ctx.lineTo(-9.5, shoulderY + 8 - stride * 0.5);
      ctx.moveTo(8, shoulderY); ctx.lineTo(9.5, shoulderY + 8 + stride * 0.5);
      ctx.stroke();
    }

    ctx.restore();
  }

  function renderAgent(ctx, agent, isWatched, time) {
    if (!agent.alive || agent.hiddenIn) return;
    const p = C.worldToScreen(agent.x, agent.y, 0);
    const f = C.FACTIONS[agent.faction];
    const skin = resolveSkin(agent.faction, agent.skinId, agent.outfitColor);

    if (f.flashlight) {
      const tip = C.worldToScreen(agent.x + Math.cos(agent.aimAngle) * 5.8, agent.y + Math.sin(agent.aimAngle) * 5.8, 0);
      const l1 = C.worldToScreen(agent.x + Math.cos(agent.aimAngle - 0.32) * 5.8, agent.y + Math.sin(agent.aimAngle - 0.32) * 5.8, 0);
      const l2 = C.worldToScreen(agent.x + Math.cos(agent.aimAngle + 0.32) * 5.8, agent.y + Math.sin(agent.aimAngle + 0.32) * 5.8, 0);
      const grad = ctx.createLinearGradient(p.x, p.y - 16, tip.x, tip.y);
      if (agent.faction === 'RAID') {
        grad.addColorStop(0, 'rgba(186, 230, 253, 0.30)');
        grad.addColorStop(1, 'rgba(186, 230, 253, 0.0)');
      } else if (agent.faction === 'CRIMINAL') {
        grad.addColorStop(0, 'rgba(254, 202, 202, 0.24)');
        grad.addColorStop(1, 'rgba(254, 202, 202, 0.0)');
      } else if (agent.faction === 'INSURGENT') {
        grad.addColorStop(0, 'rgba(254, 215, 170, 0.24)');
        grad.addColorStop(1, 'rgba(254, 215, 170, 0.0)');
      } else {
        grad.addColorStop(0, 'rgba(219, 234, 254, 0.24)');
        grad.addColorStop(1, 'rgba(219, 234, 254, 0.0)');
      }
      ctx.fillStyle = grad;
      ctx.beginPath(); ctx.moveTo(p.x, p.y - 14); ctx.lineTo(l1.x, l1.y); ctx.lineTo(l2.x, l2.y); ctx.closePath(); ctx.fill();
    }

    const laserCol = skin.secretFx
      ? ('hsl(' + ((time * 120) % 360).toFixed(0) + ',96%,62%)')
      : (skin.laserColor || (f.laser ? '#4ade80' : null));
    if (laserCol) {
      const lp = C.worldToScreen(agent.x + Math.cos(agent.aimAngle) * 8.0, agent.y + Math.sin(agent.aimAngle) * 8.0, 12);
      ctx.save();
      ctx.strokeStyle = laserCol;
      ctx.globalAlpha = 0.62;
      ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.moveTo(p.x, p.y - 18); ctx.lineTo(lp.x, lp.y); ctx.stroke();
      ctx.globalAlpha = 1;
      ctx.fillStyle = laserCol;
      ctx.beginPath(); ctx.arc(lp.x, lp.y, 2.8, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }

    if (isWatched) {
      ctx.strokeStyle = skin.accent || f.color;
      ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.ellipse(p.x, p.y + 1, 16, 8.2, 0, 0, Math.PI * 2); ctx.stroke();
    }

    const moving = Math.hypot(agent.vx, agent.vy) > 0.15;
    const breathe = moving ? 0 : Math.sin(time * 3.2 + agent.id) * 0.85;
    const crouchOffset = (agent.crouching ? 5 : 0) + breathe;
    const stride = moving ? Math.sin(agent.walkCycle) * 5.0 : 0;

    const aimDir = C.worldToScreen(Math.cos(agent.aimAngle), Math.sin(agent.aimAngle), 0);
    const len = Math.hypot(aimDir.x, aimDir.y) || 1;
    drawCharacterModel(ctx, p.x, p.y, {
      faction: agent.faction,
      skinId: agent.skinId,
      outfitColor: agent.outfitColor,
      crouchOffset: crouchOffset,
      stride: stride,
      aimUx: aimDir.x / len,
      aimUy: aimDir.y / len,
      hurt: agent.hurtFlashTimer > 0,
      muzzleFlash: agent.muzzleFlashTimer > 0,
      recoil: agent.muzzleFlashTimer > 0 ? 3 : 0,
      jumpZ: (agent.jumpZ || 0) + (agent.rappelZ || 0),
      time: time
    });

    // Icône d'ondes vocales lorsqu'un joueur/bot parle en chat vocal de proximité
    if (agent.speakingTimer > 0) {
      const spX = p.x + 15;
      const spY = p.y - 36 + crouchOffset;
      const wPulse = 0.55 + 0.45 * Math.sin(time * 16);
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 1.7;
      ctx.beginPath(); ctx.arc(spX, spY, 4 + wPulse * 2, -0.7, 0.7); ctx.stroke();
      ctx.beginPath(); ctx.arc(spX, spY, 7 + wPulse * 2.5, -0.8, 0.8); ctx.stroke();
    }

    if (agent.flashTimer > 0) {
      ctx.strokeStyle = '#fef08a'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(p.x, p.y - 44 + crouchOffset, 6, time * 8, time * 8 + Math.PI * 1.4); ctx.stroke();
    }
    if (agent.searchSpot && agent.searchProgress > 0) {
      ctx.fillStyle = 'rgba(0,0,0,0.68)'; ctx.fillRect(p.x - 16, p.y - 49, 32, 5);
      ctx.fillStyle = '#fbbf24'; ctx.fillRect(p.x - 15, p.y - 48, 30 * Math.min(1, agent.searchProgress), 3);
    }
    if (agent.hp < agent.maxHp) {
      const bw = 28;
      const by = p.y - 48 + crouchOffset;
      ctx.fillStyle = 'rgba(0,0,0,0.72)'; ctx.fillRect(p.x - bw / 2, by, bw, 4.5);
      ctx.fillStyle = f.color; ctx.fillRect(p.x - bw / 2 + 0.5, by + 0.5, (bw - 1) * Math.max(0, agent.hp / agent.maxHp), 3.5);
    }

    ctx.font = 'bold 10px "Segoe UI", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(0,0,0,0.78)';
    ctx.fillText(agent.name, p.x + 1, p.y - 53 + crouchOffset);
    ctx.fillStyle = isWatched ? '#f8fafc' : f.color;
    ctx.fillText(agent.name, p.x, p.y - 54 + crouchOffset);

    if (agent.speechBubble && agent.speechTimer > 0) {
      ctx.font = 'bold 10.5px "Segoe UI", sans-serif';
      const w = ctx.measureText(agent.speechBubble).width + 12;
      const bx = p.x - w / 2;
      const by = p.y - 73 + crouchOffset;
      ctx.fillStyle = 'rgba(9, 14, 24, 0.92)';
      ctx.strokeStyle = f.color; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.roundRect(bx, by, w, 17, 5); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#f8fafc'; ctx.fillText(agent.speechBubble, p.x, by + 12);
    }
  }

  function renderAgentPreview(canvas, faction, skinId, time) {
    if (!canvas) return;
    const pctx = canvas.getContext('2d');
    const w = canvas.width;
    const h = canvas.height;
    pctx.clearRect(0, 0, w, h);

    // Léger halo studio tactique derrière la silhouette
    const skin = resolveSkin(faction, skinId, null);
    const g = pctx.createRadialGradient(w * 0.5, h * 0.55, 6, w * 0.5, h * 0.55, w * 0.48);
    g.addColorStop(0, 'rgba(255,255,255,0.12)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    pctx.fillStyle = g;
    pctx.fillRect(0, 0, w, h);

    // Socle isométrique lumineux
    pctx.strokeStyle = skin.accent || '#60a5fa';
    pctx.lineWidth = 1.6;
    pctx.beginPath(); pctx.ellipse(w * 0.5, h * 0.84, 26, 9, 0, 0, Math.PI * 2); pctx.stroke();

    const t = time || 0;
    const breathe = Math.sin(t * 2.5) * 0.8;
    drawCharacterModel(pctx, w * 0.5, h * 0.83, {
      faction: faction,
      skinId: skinId,
      scale: 1.5,
      crouchOffset: breathe,
      stride: 0,
      aimUx: 0.88,
      aimUy: 0.25,
      hurt: false,
      muzzleFlash: false,
      time: t
    });
  }

  function renderCrosshair(ctx, width, height, state) {
    if (state.mode !== 'PLAYING' || !state.player || !state.player.alive || !state.mouse) return;
    const mx = state.mouse.x;
    const my = state.mouse.y;
    const p = state.player;
    const f = C.FACTIONS[p.faction];

    const sx = (mx - width * 0.5) / state.camera.zoom;
    const sy = (my - height * 0.5) / state.camera.zoom;
    const camS = C.worldToScreen(state.camera.x, state.camera.y, 0);
    const mw = C.screenToWorld(sx + camS.x, sy + camS.y);
    let overEnemy = false;
    if (f.weapon) {
      for (let i = 0; i < state.agents.length; i++) {
        const a = state.agents[i];
        if (!a.alive || a.hiddenIn || a.team === p.team) continue;
        if (Math.hypot(a.x - mw.x, a.y - mw.y) < 0.72) {
          if (state.gameMap.hasLineOfSight(p.x, p.y, a.x, a.y, state.smokes)) {
            overEnemy = true;
            break;
          }
        }
      }
    }

    const col = overEnemy ? '#ef4444' : (f.weapon ? '#f8fafc' : '#4ade80');
    ctx.save();
    ctx.translate(mx, my);
    if (p.reloading && f.weapon) {
      const prog = 1 - Math.max(0, p.reloadTimer / f.weapon.reloadTime);
      ctx.strokeStyle = 'rgba(15, 23, 42, 0.7)'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(0, 0, 12, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = '#fbbf24'; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.arc(0, 0, 12, -Math.PI * 0.5, -Math.PI * 0.5 + prog * Math.PI * 2); ctx.stroke();
    } else {
      ctx.strokeStyle = col; ctx.lineWidth = 1.65;
      const g = overEnemy ? 4 : 5;
      const l = overEnemy ? 12 : 10;
      ctx.beginPath();
      ctx.moveTo(-l, 0); ctx.lineTo(-g, 0);
      ctx.moveTo(g, 0); ctx.lineTo(l, 0);
      ctx.moveTo(0, -l); ctx.lineTo(0, -g);
      ctx.moveTo(0, g); ctx.lineTo(0, l);
      ctx.stroke();
      ctx.fillStyle = col; ctx.beginPath(); ctx.arc(0, 0, 1.5, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }

  function renderHostage(ctx, h, time) {
    if (!h || h.state === 'EXTRACTED') return;
    const p = C.worldToScreen(h.x, h.y, 0);
    const isFollow = h.state === 'FOLLOWING';
    const pulse = 0.55 + 0.45 * Math.sin(time * (isFollow ? 8 : 5) + h.id);

    // Anneau au sol ambré (captif) ou cyan (escorté)
    ctx.strokeStyle = isFollow
      ? ('rgba(56, 189, 248,' + (0.45 + pulse * 0.45).toFixed(2) + ')')
      : ('rgba(250, 204, 21,' + (0.45 + pulse * 0.45).toFixed(2) + ')');
    ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.ellipse(p.x, p.y + 1, 16 + pulse * 3, 8 + pulse * 1.5, 0, 0, Math.PI * 2); ctx.stroke();

    // Ombre portée
    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    ctx.beginPath(); ctx.ellipse(p.x, p.y + 2, 10, 5, 0, 0, Math.PI * 2); ctx.fill();

    // Modèle civil distinctif (gilet orange/jaune haute visibilité)
    const crouch = isFollow ? 0 : 7;
    const bob = isFollow ? Math.sin(h.walkCycle || 0) * 2.5 : 0;
    // Jambes
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(p.x - 4.5, p.y - 10 + crouch * 0.6, 3.6, 9 - crouch * 0.4 + bob * 0.4);
    ctx.fillRect(p.x + 1.0, p.y - 10 + crouch * 0.6, 3.6, 9 - crouch * 0.4 - bob * 0.4);
    // Torse + gilet otage
    ctx.fillStyle = h.outfitColor || '#f59e0b';
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 1.0;
    ctx.beginPath();
    ctx.roundRect(p.x - 6, p.y - 23 + crouch, 12, 14, 3);
    ctx.fill(); ctx.stroke();
    // Bandes réfléchissantes blanches
    ctx.fillStyle = 'rgba(248, 250, 252, 0.72)';
    ctx.fillRect(p.x - 5.5, p.y - 16 + crouch, 11, 2);
    // Tête
    ctx.fillStyle = '#f1c27d';
    ctx.beginPath(); ctx.arc(p.x, p.y - 28 + crouch, 5.2, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#334155';
    ctx.beginPath(); ctx.arc(p.x, p.y - 29.5 + crouch, 5.0, Math.PI, 0); ctx.fill();

    // Badge flottant OTAGE / ESCORTE
    const lbl = isFollow ? 'ESCORTE' : 'OTAGE';
    ctx.font = 'bold 9.5px Consolas, monospace';
    const tw = ctx.measureText(lbl).width + 10;
    ctx.fillStyle = isFollow ? 'rgba(8, 47, 73, 0.90)' : 'rgba(69, 26, 3, 0.90)';
    ctx.strokeStyle = isFollow ? '#38bdf8' : '#facc15';
    ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.roundRect(p.x - tw * 0.5, p.y - 47 + crouch, tw, 14, 4); ctx.fill(); ctx.stroke();
    ctx.fillStyle = isFollow ? '#e0f2fe' : '#fef08a';
    ctx.textAlign = 'center';
    ctx.fillText(lbl, p.x, p.y - 37 + crouch);

    // Bulle de dialogue otage
    if (h.speechBubble && h.speechTimer > 0) {
      ctx.font = 'bold 10px system-ui, sans-serif';
      const bw = ctx.measureText(h.speechBubble).width + 14;
      const by = p.y - 68 + crouch;
      ctx.fillStyle = 'rgba(15, 23, 42, 0.92)';
      ctx.strokeStyle = isFollow ? '#38bdf8' : '#facc15';
      ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.roundRect(p.x - bw * 0.5, by, bw, 18, 6); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#f8fafc';
      ctx.textAlign = 'center';
      ctx.fillText(h.speechBubble, p.x, by + 12.5);
    }
  }

  function renderRaidHelicopter(ctx, heli, time) {
    if (!heli) return;
    const z = Math.max(0, heli.z || 0);
    const ground = C.worldToScreen(heli.x, heli.y, 0);
    const pos = C.worldToScreen(heli.x, heli.y, z);

    // 1. Ombre portée elliptique & ondes de souffle rotor au sol
    const shScale = Math.max(0.45, 1.0 - z / 320);
    ctx.fillStyle = 'rgba(0, 0, 0,' + (0.42 * shScale).toFixed(2) + ')';
    ctx.beginPath(); ctx.ellipse(ground.x, ground.y, 76 * shScale, 34 * shScale, 0, 0, Math.PI * 2); ctx.fill();

    if (z < 160) {
      const wash = (time * 2.6) % 1;
      ctx.strokeStyle = 'rgba(203, 213, 225,' + (0.28 * (1 - wash) * (1 - z / 170)).toFixed(2) + ')';
      ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.ellipse(ground.x, ground.y, 26 + wash * 72, 13 + wash * 36, 0, 0, Math.PI * 2); ctx.stroke();
      const wash2 = (time * 2.6 + 0.5) % 1;
      ctx.strokeStyle = 'rgba(148, 163, 184,' + (0.22 * (1 - wash2) * (1 - z / 170)).toFixed(2) + ')';
      ctx.beginPath(); ctx.ellipse(ground.x, ground.y, 22 + wash2 * 64, 11 + wash2 * 32, 0, 0, Math.PI * 2); ctx.stroke();
    }

    // 2. Faisceau projecteur vers le sol
    const sg = ctx.createLinearGradient(pos.x, pos.y + 8, ground.x, ground.y);
    sg.addColorStop(0, 'rgba(224, 242, 254, 0.34)');
    sg.addColorStop(1, 'rgba(224, 242, 254, 0.03)');
    ctx.fillStyle = sg;
    ctx.beginPath();
    ctx.moveTo(pos.x - 10, pos.y + 8);
    ctx.lineTo(pos.x + 10, pos.y + 8);
    ctx.lineTo(ground.x + 58, ground.y + 20);
    ctx.lineTo(ground.x - 58, ground.y + 20);
    ctx.closePath(); ctx.fill();

    // 3. Cordes de rappel tendues jusqu'au sol (5 points RAID)
    if (heli.ropesDeployed && heli.ropes && heli.ropes.length > 0) {
      ctx.strokeStyle = '#e2e8f0';
      ctx.lineWidth = 2.1;
      for (let i = 0; i < heli.ropes.length; i++) {
        const rp = heli.ropes[i];
        const anchor = C.worldToScreen(heli.x + ((i - 2) * 0.18), heli.y + 0.18, z - 8);
        const end = C.worldToScreen(rp.x, rp.y, 0);
        ctx.beginPath();
        ctx.moveTo(anchor.x, anchor.y);
        ctx.quadraticCurveTo(end.x, (anchor.y + end.y) * 0.55, end.x, end.y);
        ctx.stroke();
        // Ancrage anneau au sol
        ctx.fillStyle = 'rgba(56, 189, 248, 0.65)';
        ctx.beginPath(); ctx.ellipse(end.x, end.y, 7, 3.5, 0, 0, Math.PI * 2); ctx.fill();
      }
    }

    // 4. Fuselage 3D hélicoptère tactique du RAID
    ctx.save();
    ctx.translate(pos.x, pos.y);
    const tilt = Math.sin(time * 2.1) * 0.025 + (heli.pitch || 0);
    ctx.rotate(tilt);

    // Patins d'atterrissage acier
    ctx.strokeStyle = '#334155'; ctx.lineWidth = 3.2; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-28, 18); ctx.lineTo(26, 20);
    ctx.moveTo(-16, 12); ctx.lineTo(-18, 19);
    ctx.moveTo(12, 12); ctx.lineTo(14, 20);
    ctx.stroke();

    // Poutre de queue & dérive arrière
    ctx.fillStyle = '#0f172a'; ctx.strokeStyle = '#475569'; ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(-34, -4); ctx.lineTo(-82, -14); ctx.lineTo(-86, -24);
    ctx.lineTo(-74, -26); ctx.lineTo(-68, -15); ctx.lineTo(-30, 4);
    ctx.closePath(); ctx.fill(); ctx.stroke();

    // Rotor de queue tournant
    ctx.save();
    ctx.translate(-81, -18);
    ctx.rotate(time * 36);
    ctx.strokeStyle = 'rgba(226, 232, 240, 0.78)'; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.moveTo(-11, 0); ctx.lineTo(11, 0); ctx.moveTo(0, -11); ctx.lineTo(0, 11); ctx.stroke();
    ctx.restore();

    // Cabine blindée principale
    const bodyGrad = ctx.createLinearGradient(0, -24, 0, 16);
    bodyGrad.addColorStop(0, '#1e3a5f');
    bodyGrad.addColorStop(0.55, '#0f172a');
    bodyGrad.addColorStop(1, '#090d16');
    ctx.fillStyle = bodyGrad;
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.45)';
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(-38, -8);
    ctx.quadraticCurveTo(-18, -26, 18, -22);
    ctx.quadraticCurveTo(46, -16, 48, 2);
    ctx.quadraticCurveTo(44, 15, 16, 14);
    ctx.lineTo(-30, 12);
    ctx.quadraticCurveTo(-40, 6, -38, -8);
    ctx.closePath(); ctx.fill(); ctx.stroke();

    // Bande tricolore française + marquage RAID
    ctx.fillStyle = '#2563eb'; ctx.fillRect(-20, 2, 10, 4.5);
    ctx.fillStyle = '#f8fafc'; ctx.fillRect(-10, 2, 10, 4.5);
    ctx.fillStyle = '#dc2626'; ctx.fillRect(0, 2, 10, 4.5);
    ctx.font = 'bold 10px Consolas, monospace'; ctx.fillStyle = '#e2e8f0'; ctx.textAlign = 'center';
    ctx.fillText('RAID', -4, -3);

    // Verrière cockpit teintée cyan
    ctx.fillStyle = 'rgba(56, 189, 248, 0.62)';
    ctx.strokeStyle = 'rgba(224, 242, 254, 0.55)'; ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(16, -18);
    ctx.quadraticCurveTo(38, -14, 43, -1);
    ctx.lineTo(18, -1);
    ctx.closePath(); ctx.fill(); ctx.stroke();

    // Feux de navigation & gyrophare bleu/blanc
    const strobe = Math.sin(time * 16) > 0;
    ctx.fillStyle = strobe ? '#60a5fa' : '#f8fafc';
    ctx.beginPath(); ctx.arc(-26, -14, 3.6, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ef4444';
    ctx.beginPath(); ctx.arc(-34, 6, 2.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#22c55e';
    ctx.beginPath(); ctx.arc(38, 6, 2.5, 0, Math.PI * 2); ctx.fill();

    // Disque de flou & 4 pales du rotor principal
    ctx.fillStyle = 'rgba(148, 163, 184, 0.14)';
    ctx.beginPath(); ctx.ellipse(0, -24, 96, 28, 0, 0, Math.PI * 2); ctx.fill();
    ctx.save();
    ctx.translate(0, -24);
    ctx.scale(1, 0.30);
    ctx.rotate(time * 28);
    ctx.strokeStyle = 'rgba(15, 23, 42, 0.92)'; ctx.lineWidth = 6.5;
    ctx.beginPath(); ctx.moveTo(-98, 0); ctx.lineTo(98, 0); ctx.moveTo(0, -98); ctx.lineTo(0, 98); ctx.stroke();
    ctx.strokeStyle = 'rgba(226, 232, 240, 0.55)'; ctx.lineWidth = 2.0;
    ctx.beginPath(); ctx.moveTo(-98, 0); ctx.lineTo(98, 0); ctx.moveTo(0, -98); ctx.lineTo(0, 98); ctx.stroke();
    ctx.restore();
    // Moyeu rotor
    ctx.fillStyle = '#334155';
    ctx.beginPath(); ctx.arc(0, -24, 5.5, 0, Math.PI * 2); ctx.fill();

    ctx.restore();
  }

  function renderFrame(ctx, width, height, state) {
    ensureTextures();
    const gameMap = state.gameMap;
    const cam = state.camera;
    const zoom = cam.zoom;
    const viewer = state.viewer;

    ctx.fillStyle = '#070b12';
    ctx.fillRect(0, 0, width, height);

    ctx.save();
    const shake = (state.screenShake || 0) * 14;
    const shakeX = shake > 0.1 ? (Math.random() - 0.5) * shake : 0;
    const shakeY = shake > 0.1 ? (Math.random() - 0.5) * shake : 0;
    ctx.translate(width * 0.5 + shakeX, height * 0.5 + shakeY);
    ctx.scale(zoom, zoom);
    const camScreen = C.worldToScreen(cam.x, cam.y, 0);
    ctx.translate(-camScreen.x, -camScreen.y);

    const halfW = (width * 0.5) / zoom + 120;
    const halfH = (height * 0.5) / zoom + 140;
    const cullW = halfW + 170;
    const cullH = halfH + 190;
    const viewerBuilding = viewer ? gameMap.getBuildingAt(Math.floor(viewer.x), Math.floor(viewer.y)) : 0;

    const qSpec = S_SET ? S_SET.getQualitySpec() : { outerCity: true, puddles: true, streetlightsGlow: true, visorGlow: true };
    const showGore = !S_SET || S_SET.get().gore;
    const metaArr = ensureMapMeta(gameMap);
    const gSize = gameMap.size;

    // Bornes isométriques exactes des tuiles visibles (O(visible) au lieu de 7396 tuiles)
    const pad = qSpec.outerCity ? 16 : 10;
    const c0 = C.screenToWorld(camScreen.x - halfW, camScreen.y - halfH);
    const c1 = C.screenToWorld(camScreen.x + halfW, camScreen.y - halfH);
    const c2 = C.screenToWorld(camScreen.x - halfW, camScreen.y + halfH);
    const c3 = C.screenToWorld(camScreen.x + halfW, camScreen.y + halfH);
    const minTx = Math.max(-pad, Math.floor(Math.min(c0.x, c1.x, c2.x, c3.x)) - 3);
    const maxTx = Math.min(gSize + pad - 1, Math.ceil(Math.max(c0.x, c1.x, c2.x, c3.x)) + 3);
    const minTy = Math.max(-pad, Math.floor(Math.min(c0.y, c1.y, c2.y, c3.y)) - 3);
    const maxTy = Math.min(gSize + pad - 1, Math.ceil(Math.max(c0.y, c1.y, c2.y, c3.y)) + 3);

    // 1. SOLS TEXTURÉS PRÉ-CALCULÉS + QUARTIER PÉRIPHÉRIQUE CONTINU
    for (let ty = minTy; ty <= maxTy; ty++) {
      for (let tx = minTx; tx <= maxTx; tx++) {
        const tp = C.worldToScreen(tx, ty, 0);
        if (Math.abs(tp.x - camScreen.x) > halfW || Math.abs(tp.y - camScreen.y) > halfH) continue;
        if (tx >= 0 && ty >= 0 && tx < gSize && ty < gSize) {
          renderTile(ctx, gameMap.tiles[ty][tx], tx, ty, gameMap, state.time, qSpec, metaArr[ty * gSize + tx]);
        } else if (gameMap.hasHarborWest && tx < 0 && ty < 34) {
          const outH = hash2(tx * 1.3 + 5, ty * 1.7 + 9);
          ctx.drawImage(tileTexCache.WATER[Math.floor(outH * 4) % 4], tp.x - TW * 0.5 - 1, tp.y - 1);
          drawIsoDiamond(ctx, tp.x, tp.y, TW + 0.6, TH + 0.6);
          ctx.fillStyle = 'rgba(4, 13, 22, 0.44)';
          ctx.fill();
        } else {
          const outH = hash2(tx * 1.3 + 5, ty * 1.7 + 9);
          const isStreet = (Math.abs(tx) % 7 === 0 || Math.abs(ty) % 7 === 0);
          const tex = isStreet ? tileTexCache.ASPHALT[Math.floor(outH * 4) % 4] : tileTexCache.SIDEWALK[Math.floor(outH * 4) % 4];
          ctx.drawImage(tex, tp.x - TW * 0.5 - 1, tp.y - 1);
          drawIsoDiamond(ctx, tp.x, tp.y, TW + 0.6, TH + 0.6);
          ctx.fillStyle = 'rgba(8, 12, 20, 0.42)';
          ctx.fill();
        }
      }
    }

    // 2. HALOS DE LUMIÈRE, INTÉRIEURS & GYROPHARES AU SOL (sprites pré-calculés + frustum culling)
    if (qSpec.streetlightsGlow) {
      for (let i = 0; i < gameMap.streetlights.length; i++) {
        const sl = gameMap.streetlights[i];
        const sp = C.worldToScreen(sl.x, sl.y, 0);
        if (Math.abs(sp.x - camScreen.x) > cullW || Math.abs(sp.y - camScreen.y) > cullH) continue;
        ctx.drawImage(glowSprites.streetWarm, sp.x - 134, sp.y - 72, 268, 144);
      }
      if (gameMap.interiorLights) {
        for (let i = 0; i < gameMap.interiorLights.length; i++) {
          const il = gameMap.interiorLights[i];
          const lp = C.worldToScreen(il.x, il.y, 0);
          if (Math.abs(lp.x - camScreen.x) > cullW || Math.abs(lp.y - camScreen.y) > cullH) continue;
          const flick = il.warmth === 'cool' ? (0.94 + 0.06 * Math.sin(state.time * 23 + i * 7)) : (0.92 + 0.08 * Math.sin(state.time * 4.5 + i));
          ctx.globalAlpha = flick;
          const spr = il.warmth === 'cool' ? glowSprites.intCool : glowSprites.intWarm;
          const rx = il.r || 150;
          const ry = rx * 0.56;
          ctx.drawImage(spr, lp.x - rx, lp.y - ry, rx * 2, ry * 2);
        }
        ctx.globalAlpha = 1;
      }
    }

    if (gameMap.policeCar1.active) {
      const pCars = [gameMap.policeCar1, gameMap.policeCar2];
      for (let i = 0; i < pCars.length; i++) {
        if (!pCars[i].active) continue;
        const pp = C.worldToScreen(pCars[i].x, pCars[i].y, 0);
        if (Math.abs(pp.x - camScreen.x) > cullW || Math.abs(pp.y - camScreen.y) > cullH) continue;
        const pulse = Math.sin(state.time * 10 + i * 2) > 0;
        ctx.drawImage(pulse ? glowSprites.polBlue : glowSprites.polRed, pp.x - 148, pp.y - 78, 296, 156);
      }
    }

    if (gameMap.insurgentTruck && gameMap.insurgentTruck.active) {
      const ip = C.worldToScreen(gameMap.insurgentTruck.x, gameMap.insurgentTruck.y, 0);
      if (Math.abs(ip.x - camScreen.x) <= cullW && Math.abs(ip.y - camScreen.y) <= cullH) {
        ctx.globalAlpha = 0.65 + 0.35 * Math.sin(state.time * 9);
        ctx.drawImage(glowSprites.insOrange, ip.x - 140, ip.y - 74, 280, 148);
        ctx.globalAlpha = 1;
      }
    }

    if (gameMap.raidVan.active) {
      const rp = C.worldToScreen(gameMap.raidVan.x, gameMap.raidVan.y, 0);
      if (Math.abs(rp.x - camScreen.x) <= cullW && Math.abs(rp.y - camScreen.y) <= cullH) {
        const pulse = Math.sin(state.time * 12) > 0;
        ctx.drawImage(pulse ? glowSprites.raidBlue : glowSprites.raidWhite, rp.x - 180, rp.y - 96, 360, 192);
      }
    }

    // Zone d'extraction RAID au sol (mode SIÈGE OTAGES)
    if (state.gameVariant === 'SIEGE' && state.extractionZone) {
      const ex = state.extractionZone;
      const ep = C.worldToScreen(ex.x, ex.y, 0);
      const pulse = 0.55 + 0.45 * Math.sin(state.time * 4.5);
      ctx.save();
      ctx.strokeStyle = 'rgba(56, 189, 248,' + (0.45 + pulse * 0.45).toFixed(2) + ')';
      ctx.fillStyle = 'rgba(14, 165, 233,' + (0.09 + pulse * 0.08).toFixed(2) + ')';
      ctx.lineWidth = 2.6;
      ctx.setLineDash([8, 6]);
      ctx.beginPath();
      ctx.ellipse(ep.x, ep.y, ex.radius * TW * 0.46, ex.radius * TH * 0.46, 0, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
      ctx.setLineDash([]);
      ctx.font = 'bold 11px Consolas, monospace';
      ctx.fillStyle = '#e0f2fe';
      ctx.textAlign = 'center';
      ctx.beginPath();
      ctx.moveTo(ep.x, ep.y - 16);
      ctx.lineTo(ep.x - 5, ep.y - 8);
      ctx.lineTo(ep.x + 5, ep.y - 8);
      ctx.closePath();
      ctx.fill();
      ctx.fillText('EXTRACTION RAID', ep.x, ep.y + 4);
      ctx.restore();
    }

    // Repères tactiques au sol pour barricader les portes (Criminels en mode Siège)
    if (viewer && state.gameVariant === 'SIEGE' && viewer.faction === 'CRIMINAL' && viewer.alive && (viewer.barricadeCharges || 0) > 0 && state.barricades) {
      const pulse = 0.42 + 0.34 * Math.sin(state.time * 4.5);
      ctx.save();
      ctx.strokeStyle = 'rgba(250, 204, 21,' + pulse.toFixed(2) + ')';
      ctx.lineWidth = 2.0;
      ctx.setLineDash([5, 4]);
      for (let i = 0; i < state.barricades.length; i++) {
        const b = state.barricades[i];
        if (b.built) continue;
        if (Math.hypot(b.x - viewer.x, b.y - viewer.y) > 9.0) continue;
        const bp = C.worldToScreen(b.x, b.y, 0);
        if (Math.abs(bp.x - camScreen.x) > halfW || Math.abs(bp.y - camScreen.y) > halfH) continue;
        ctx.beginPath();
        ctx.ellipse(bp.x, bp.y, b.tiles.length > 1 ? 26 : 16, 10, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    }

    // Repères de cachettes (Survivant)
    if (viewer && viewer.faction === 'SURVIVOR' && viewer.alive) {
      for (let i = 0; i < gameMap.hidingSpots.length; i++) {
        const s = gameMap.hidingSpots[i];
        if (s.occupantId !== null && s.occupantId !== viewer.id) continue;
        const sp = C.worldToScreen(s.enterX, s.enterY, 0);
        if (Math.abs(sp.x - camScreen.x) > halfW || Math.abs(sp.y - camScreen.y) > halfH) continue;
        const pulse = 0.45 + 0.35 * Math.sin(state.time * 4 + s.id);
        ctx.strokeStyle = 'rgba(74, 222, 128,' + pulse.toFixed(2) + ')';
        ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.ellipse(sp.x, sp.y, 14, 7.5, 0, 0, Math.PI * 2); ctx.stroke();
      }
    }

    // Marques au sol (frustum culled)
    for (let i = 0; i < gameMap.decals.length; i++) {
      const d = gameMap.decals[i];
      if (!showGore && (d.type === 'BLOOD_SPLAT' || d.type === 'BLOOD' || d.type === 'FOOTPRINT' || d.type === 'BLOOD_STREAK' || d.type === 'GORE_CHUNK' || d.type === 'BLOOD_DRIP' || d.type === 'BLOOD_SMEAR')) continue;
      const dp = C.worldToScreen(d.x, d.y, 0);
      if (Math.abs(dp.x - camScreen.x) > halfW + 40 || Math.abs(dp.y - camScreen.y) > halfH + 40) continue;
      if (d.type === 'SKID_MARK') {
        const dx = Math.cos(d.angle) * 0.24;
        const dy = Math.sin(d.angle) * 0.24;
        const p1 = C.worldToScreen(d.x - dx, d.y - dy, 0);
        const p2 = C.worldToScreen(d.x + dx, d.y + dy, 0);
        ctx.strokeStyle = d.color || 'rgba(10, 12, 18, 0.72)';
        ctx.lineWidth = 4.2;
        ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(p1.x, p1.y); ctx.lineTo(p2.x, p2.y); ctx.stroke();
        continue;
      }
      if (d.type === 'BLOOD_STREAK') {
        const sLen = 0.28 * (d.scale || 1);
        const p1 = C.worldToScreen(d.x - Math.cos(d.angle) * sLen, d.y - Math.sin(d.angle) * sLen, 0);
        const p2 = C.worldToScreen(d.x + Math.cos(d.angle) * sLen, d.y + Math.sin(d.angle) * sLen, 0);
        ctx.strokeStyle = d.color || 'rgba(127, 14, 14, 0.9)';
        ctx.lineWidth = 3.4 * (d.scale || 1);
        ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(p1.x, p1.y); ctx.lineTo(p2.x, p2.y); ctx.stroke();
        continue;
      }
      if (d.type === 'BLOOD_SMEAR') {
        const sLen = 0.44 * (d.scale || 1);
        const p1 = C.worldToScreen(d.x - Math.cos(d.angle) * sLen, d.y - Math.sin(d.angle) * sLen, 0);
        const p2 = C.worldToScreen(d.x + Math.cos(d.angle) * sLen, d.y + Math.sin(d.angle) * sLen, 0);
        ctx.strokeStyle = d.color || 'rgba(84, 5, 5, 0.78)';
        ctx.lineWidth = 10.5 * (d.scale || 1);
        ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(p1.x, p1.y); ctx.lineTo(p2.x, p2.y); ctx.stroke();
        continue;
      }
      if (d.type === 'BLOOD_SPLAT' || d.type === 'BLOOD') {
        ctx.fillStyle = d.color || 'rgba(138, 14, 14, 0.82)';
        ctx.beginPath();
        ctx.ellipse(dp.x, dp.y, 8 * d.scale, 3.8 * d.scale, d.angle * 0.4, 0, Math.PI * 2);
        ctx.fill();
      } else if (d.type === 'GORE_CHUNK') {
        ctx.fillStyle = d.color || '#4c0505';
        ctx.strokeStyle = 'rgba(20, 2, 2, 0.8)';
        ctx.lineWidth = 0.7;
        ctx.beginPath();
        ctx.ellipse(dp.x, dp.y, 3.8 * d.scale, 2.5 * d.scale, d.angle, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      } else if (d.type === 'BLOOD_DRIP') {
        ctx.fillStyle = d.color || 'rgba(153, 20, 20, 0.85)';
        ctx.beginPath();
        ctx.ellipse(dp.x, dp.y, 2.6 * d.scale, 1.5 * d.scale, 0, 0, Math.PI * 2);
        ctx.fill();
      } else if (d.type === 'FOOTPRINT') {
        ctx.fillStyle = d.color || 'rgba(118, 12, 12, 0.72)';
        ctx.beginPath();
        ctx.ellipse(dp.x, dp.y, 3.6, 2.0, d.angle * 0.5, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillStyle = 'rgba(251, 191, 36, 0.78)';
        ctx.fillRect(dp.x, dp.y, 3.2, 1.4);
      }
    }

    // Cadavres persistants (frustum culled)
    if (showGore) {
      for (let i = 0; i < gameMap.corpses.length; i++) {
        const co = gameMap.corpses[i];
        const cp = C.worldToScreen(co.x, co.y, 0);
        if (Math.abs(cp.x - camScreen.x) > halfW + 90 || Math.abs(cp.y - camScreen.y) > halfH + 90) continue;
        renderCorpse(ctx, co);
      }
    }

    // Ondes sonores tactiques (frustum culled)
    for (let i = 0; i < state.ripples.length; i++) {
      const r = state.ripples[i];
      const rp = C.worldToScreen(r.x, r.y, 0);
      if (Math.abs(rp.x - camScreen.x) > cullW || Math.abs(rp.y - camScreen.y) > cullH) continue;
      const t = 1 - r.life / r.maxLife;
      const rad = r.maxRadius * (0.2 + 0.8 * t);
      ctx.strokeStyle = r.color;
      ctx.globalAlpha = Math.max(0, (1 - t) * 0.62);
      ctx.lineWidth = r.sourceType === 'GUN' ? 2.4 : 1.5;
      ctx.beginPath(); ctx.ellipse(rp.x, rp.y, rad * TW * 0.5, rad * TH * 0.5, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.globalAlpha = 1;
    }

    // 3. OBJETS 3D TRIÉS EN PROFONDEUR (drawList réutilisé + bornes exactes + frustum culling)
    sharedDrawList.length = 0;
    const drawList = sharedDrawList;
    for (let ty = minTy; ty <= maxTy; ty++) {
      for (let tx = minTx; tx <= maxTx; tx++) {
        const wp = C.worldToScreen(tx + 0.5, ty + 0.5, 0);
        if (Math.abs(wp.x - camScreen.x) > halfW || Math.abs(wp.y - camScreen.y) > halfH) continue;
        if (tx < 0 || ty < 0 || tx >= gSize || ty >= gSize) {
          if (gameMap.hasHarborWest && tx < 0 && ty < 34) continue;
          if (qSpec.outerCity && Math.abs(tx) % 7 !== 0 && Math.abs(ty) % 7 !== 0 && (tx < -1 || ty < -1 || tx > gSize || ty > gSize)) {
            drawList.push({ depth: tx + ty + 1.0, kind: 'OUTER_BLDG', tx: tx, ty: ty });
          }
          continue;
        }
        const tile = gameMap.tiles[ty][tx];
        if (gameMap.isWallTile(tile) || tile === T.WINDOW || tile === T.LOW_WALL) {
          let alpha = 1;
          if (viewer) {
            const bId = gameMap.getBuildingAt(tx, ty);
            if (tile !== T.LOW_WALL && tx + ty > viewer.x + viewer.y - 0.1 && Math.hypot(tx + 0.5 - viewer.x, ty + 0.5 - viewer.y) < 3.8) {
              alpha = 0.28;
            } else if (viewerBuilding > 0 && bId === viewerBuilding && tx + ty > viewer.x + viewer.y) {
              alpha = 0.3;
            }
          }
          drawList.push({ depth: tx + ty + 1.0, kind: 'WALL', tile: tile, tx: tx, ty: ty, alpha: alpha });
        }
      }
    }

    for (let i = 0; i < gameMap.props.length; i++) {
      const pr = gameMap.props[i];
      if (!pr.active) continue;
      const pp = C.worldToScreen(pr.x, pr.y, 0);
      if (Math.abs(pp.x - camScreen.x) > cullW || Math.abs(pp.y - camScreen.y) > cullH) continue;
      drawList.push({ depth: pr.x + pr.y + 0.05, kind: 'PROP', prop: pr });
    }

    for (let i = 0; i < state.agents.length; i++) {
      const a = state.agents[i];
      if (!a.alive || a.hiddenIn || a.inVan) continue;
      if (viewer && state.mode === 'PLAYING' && !state.arrivalCut && !state.heliCut && a.team !== viewer.team) {
        const d = Math.hypot(a.x - viewer.x, a.y - viewer.y);
        const vf = C.FACTIONS[viewer.faction];
        if (d > vf.visionRange + 1.5) continue;
        if (!gameMap.hasLineOfSight(viewer.x, viewer.y, a.x, a.y, state.smokes)) continue;
      }
      drawList.push({ depth: a.x + a.y + 0.12, kind: 'AGENT', agent: a });
    }

    if (state.hostages && state.hostages.length > 0) {
      for (let i = 0; i < state.hostages.length; i++) {
        const h = state.hostages[i];
        if (h.state === 'EXTRACTED') continue;
        const hp = C.worldToScreen(h.x, h.y, 0);
        if (Math.abs(hp.x - camScreen.x) > cullW || Math.abs(hp.y - camScreen.y) > cullH) continue;
        drawList.push({ depth: h.x + h.y + 0.10, kind: 'HOSTAGE', hostage: h });
      }
    }

    if (state.barricades && state.barricades.length > 0) {
      for (let i = 0; i < state.barricades.length; i++) {
        const bar = state.barricades[i];
        if (!bar.built) continue;
        const bp = C.worldToScreen(bar.x, bar.y, 0);
        if (Math.abs(bp.x - camScreen.x) > cullW || Math.abs(bp.y - camScreen.y) > cullH) continue;
        drawList.push({ depth: bar.x + bar.y + 0.55, kind: 'BARRICADE_DOOR', bar: bar });
      }
    }

    for (let i = 0; i < state.smokes.length; i++) {
      const sm = state.smokes[i];
      const sp = C.worldToScreen(sm.x, sm.y, 0);
      if (Math.abs(sp.x - camScreen.x) > cullW || Math.abs(sp.y - camScreen.y) > cullH) continue;
      drawList.push({ depth: sm.x + sm.y + 0.4, kind: 'SMOKE', smoke: sm });
    }

    drawList.sort(function (a, b) { return a.depth - b.depth; });

    for (let i = 0; i < drawList.length; i++) {
      const item = drawList[i];
      if (item.kind === 'WALL') renderWall(ctx, item.tile, item.tx, item.ty, item.alpha, gameMap);
      else if (item.kind === 'OUTER_BLDG') {
        const oh = hash2(item.tx * 2.1, item.ty * 3.3);
        const bh = 38 + Math.floor(oh * 32);
        const ob = drawIsoBox(ctx, item.tx + 0.5, item.ty + 0.5, 0.98, 0.98, 0, bh, '#232c3b', '#1b2230', '#121824', 1, 'rgba(148,163,184,0.08)');
        // Quelques fenêtres allumées au loin pour rendre la ville vivante
        if (oh > 0.72) {
          ctx.fillStyle = oh > 0.86 ? 'rgba(251, 191, 110, 0.24)' : 'rgba(147, 197, 253, 0.16)';
          ctx.fillRect(ob.pLeft.x + 8, ob.pLeft.y - bh + 12, 4, 3);
          ctx.fillRect(ob.pBot.x + 6, ob.pBot.y - bh + 18, 4, 3);
        }
      }
      else if (item.kind === 'PROP') renderProp(ctx, item.prop, state.time);
      else if (item.kind === 'AGENT') renderAgent(ctx, item.agent, viewer && item.agent.id === viewer.id, state.time);
      else if (item.kind === 'HOSTAGE') renderHostage(ctx, item.hostage, state.time);
      else if (item.kind === 'BARRICADE_DOOR') renderBarricadeDoor(ctx, item.bar, state.time);
      else if (item.kind === 'SMOKE') {
        const sm = item.smoke;
        const sp = C.worldToScreen(sm.x, sm.y, 12);
        const fade = Math.min(1, sm.life / 2.2);
        for (let k = 0; k < 6; k++) {
          const ox = Math.sin(sm.seed + k * 2.1 + state.time * 0.6) * sm.radius * 12;
          const oy = Math.cos(sm.seed + k * 1.7 + state.time * 0.5) * sm.radius * 6;
          ctx.fillStyle = k < 2
            ? 'rgba(100, 116, 139,' + (0.36 * fade).toFixed(2) + ')'
            : 'rgba(203, 213, 225,' + (0.38 * fade).toFixed(2) + ')';
          ctx.beginPath(); ctx.ellipse(sp.x + ox, sp.y + oy - k * 3.5, sm.radius * 23, sm.radius * 15, 0, 0, Math.PI * 2); ctx.fill();
        }
      }
    }

    if (viewer && viewer.alive && viewer.hiddenIn) {
      const hs = viewer.hiddenIn;
      const hp = C.worldToScreen(hs.x, hs.y, 38);
      const pulse = 0.65 + 0.35 * Math.sin(state.time * 5);
      ctx.strokeStyle = 'rgba(74, 222, 128,' + pulse.toFixed(2) + ')';
      ctx.lineWidth = 2;
      const gp = C.worldToScreen(hs.x, hs.y, 0);
      ctx.beginPath(); ctx.ellipse(gp.x, gp.y, 24, 12, 0, 0, Math.PI * 2); ctx.stroke();

      ctx.font = 'bold 10px Consolas, monospace';
      const label = 'CACHÉ';
      const tw = ctx.measureText(label).width + 12;
      ctx.fillStyle = 'rgba(6, 78, 59, 0.9)'; ctx.strokeStyle = '#4ade80'; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.roundRect(hp.x - tw * 0.5, hp.y - 12, tw, 17, 5); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#dcfce7'; ctx.textAlign = 'center'; ctx.fillText(label, hp.x, hp.y);
    }

    // Hélicoptère RAID & cordes de rappel rendus au-dessus des bâtiments et des agents
    if (state.heliCut && state.heliCut.heli) {
      renderRaidHelicopter(ctx, state.heliCut.heli, state.time);
    }

    // Flèche directionnelle cyan vers la zone d'extraction quand le joueur escorte un otage
    if (viewer && viewer.alive && viewer.escortingHostageId && state.extractionZone) {
      const vp = C.worldToScreen(viewer.x, viewer.y, 12);
      const ep = C.worldToScreen(state.extractionZone.x, state.extractionZone.y, 0);
      const ang = Math.atan2(ep.y - vp.y, ep.x - vp.x);
      const ax = vp.x + Math.cos(ang) * 44;
      const ay = vp.y + Math.sin(ang) * 32;
      ctx.save();
      ctx.translate(ax, ay);
      ctx.rotate(ang);
      ctx.fillStyle = '#38bdf8';
      ctx.strokeStyle = '#082f49';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(10, 0); ctx.lineTo(-6, -6); ctx.lineTo(-3, 0); ctx.lineTo(-6, 6);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.restore();
    }

    // 4. PROJECTILES, GRENADES, PARTICULES & SIGNAUX (frustum culled)
    for (let i = 0; i < state.bullets.length; i++) {
      const b = state.bullets[i];
      const p2 = C.worldToScreen(b.x, b.y, 15);
      if (Math.abs(p2.x - camScreen.x) > halfW + 40 || Math.abs(p2.y - camScreen.y) > halfH + 40) continue;
      const p1 = C.worldToScreen(b.prevX, b.prevY, 15);
      ctx.strokeStyle = b.faction === 'RAID' ? '#93c5fd' : (b.faction === 'POLICE' ? '#fde047' : '#fb923c');
      ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.moveTo(p1.x, p1.y); ctx.lineTo(p2.x, p2.y); ctx.stroke();
    }

    for (let i = 0; i < state.throwables.length; i++) {
      const th = state.throwables[i];
      const shadow = C.worldToScreen(th.x, th.y, 0);
      const pos = C.worldToScreen(th.x, th.y, th.z * 22);
      ctx.fillStyle = 'rgba(0,0,0,0.34)'; ctx.beginPath(); ctx.ellipse(shadow.x, shadow.y, 4, 2, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = th.type === 'FLASHBANG' ? '#fef08a' : (th.type === 'SMOKE' ? '#cbd5e1' : '#94a3b8');
      ctx.beginPath(); ctx.arc(pos.x, pos.y, th.type === 'PEBBLE' ? 3 : 4.5, 0, Math.PI * 2); ctx.fill();
    }

    for (let i = 0; i < state.particles.length; i++) {
      const pt = state.particles[i];
      const pp = C.worldToScreen(pt.x, pt.y, pt.z * 20);
      if (Math.abs(pp.x - camScreen.x) > halfW + 24 || Math.abs(pp.y - camScreen.y) > halfH + 24) continue;
      ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
      ctx.fillStyle = pt.color;
      ctx.beginPath(); ctx.arc(pp.x, pp.y, pt.size, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;

    for (let i = 0; i < state.pings.length; i++) {
      const pg = state.pings[i];
      if (viewer && pg.team !== viewer.team) continue;
      const pp = C.worldToScreen(pg.x, pg.y, 0);
      const pulse = 1 + Math.sin(state.time * 10) * 0.18;
      ctx.strokeStyle = pg.color; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(pp.x, pp.y, 16 * pulse, 8 * pulse, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.font = 'bold 10px Consolas, monospace'; ctx.fillStyle = pg.color; ctx.textAlign = 'center';
      ctx.beginPath();
      ctx.moveTo(pp.x, pp.y - 35);
      ctx.lineTo(pp.x - 4.5, pp.y - 28);
      ctx.lineTo(pp.x + 4.5, pp.y - 28);
      ctx.closePath();
      ctx.fill();
      ctx.fillText(pg.label, pp.x, pp.y - 18);
    }

    ctx.restore();

    // 5. NAPPE D'OMBRE NOCTURNE DYNAMIQUE (lScale 0.35 + sprite radial = zéro gradient par frame)
    const qName = S_SET ? S_SET.get().quality : 'HIGH';
    if (qName !== 'LOW') {
      const lScale = 0.25;
      const lw = Math.max(1, Math.ceil(width * lScale));
      const lh = Math.max(1, Math.ceil(height * lScale));
      if (!lightCanvas) {
        lightCanvas = document.createElement('canvas');
        lightCtx = lightCanvas.getContext('2d');
      }
      if (lightCanvas.width !== lw || lightCanvas.height !== lh) {
        lightCanvas.width = lw;
        lightCanvas.height = lh;
      }
      const ambientAlpha = qName === 'MEDIUM' ? 0.36 : 0.48;
      lightCtx.globalCompositeOperation = 'source-over';
      lightCtx.globalAlpha = 1;
      lightCtx.clearRect(0, 0, lw, lh);
      lightCtx.fillStyle = (gameMap.ambientRgba || 'rgba(5, 8, 16,') + ambientAlpha + ')';
      lightCtx.fillRect(0, 0, lw, lh);

      const punch = function (wx, wy, wz, radPx, strength) {
        const sp = C.worldToScreen(wx, wy, wz || 0);
        const px = (width * 0.5 + shakeX + (sp.x - camScreen.x) * zoom) * lScale;
        const py = (height * 0.5 + shakeY + (sp.y - camScreen.y) * zoom) * lScale;
        const r = radPx * zoom * lScale;
        if (px < -r || py < -r || px > lw + r || py > lh + r) return;
        lightCtx.globalAlpha = strength !== undefined ? strength : 0.96;
        lightCtx.drawImage(lightPunchSprite, px - r, py - r, r * 2, r * 2);
      };

      lightCtx.globalCompositeOperation = 'destination-out';
      if (viewer) punch(viewer.x, viewer.y, 12, 220, 0.98);
      else punch(cam.x, cam.y, 0, 260, 0.85);
      for (let i = 0; i < gameMap.streetlights.length; i++) {
        punch(gameMap.streetlights[i].x, gameMap.streetlights[i].y, 0, 155, 0.94);
      }
      if (gameMap.interiorLights) {
        for (let i = 0; i < gameMap.interiorLights.length; i++) {
          const il = gameMap.interiorLights[i];
          punch(il.x, il.y, 0, il.r || 145, 0.9);
        }
      }
      const activeVehs = [gameMap.criminalVan, gameMap.policeCar1, gameMap.policeCar2, gameMap.insurgentTruck, gameMap.raidVan];
      for (let i = 0; i < activeVehs.length; i++) {
        const v = activeVehs[i];
        if (!v || !v.active) continue;
        punch(v.x, v.y, 8, 175, 0.92);
        const h = v.heading || 0;
        punch(v.x + Math.cos(h) * 2.4, v.y + Math.sin(h) * 2.4, 0, 145, 0.85);
      }
      for (let i = 0; i < state.agents.length; i++) {
        const a = state.agents[i];
        if (!a.alive || a.inVan || a.hiddenIn) continue;
        if (C.FACTIONS[a.faction].flashlight) {
          punch(a.x + Math.cos(a.aimAngle) * 2.6, a.y + Math.sin(a.aimAngle) * 2.6, 4, 125, 0.86);
        }
        if (a.muzzleFlashTimer > 0) {
          punch(a.x, a.y, 12, 260, 1.0);
        }
      }
      lightCtx.globalAlpha = 1;
      ctx.drawImage(lightCanvas, 0, 0, width, height);
    }

    // 6. BRUME NOCTURNE DISCRÈTE (sprite pré-calculé) & PLUIE PARISIENNE
    if (qSpec.rain) {
      ctx.save();
      const rt = state.time;
      for (let m = 0; m < 2; m++) {
        const mx = ((rt * (10 + m * 5) + m * 420) % (width + 520)) - 260;
        const my = height * (0.32 + m * 0.36);
        ctx.drawImage(glowSprites.mist, mx - 260, my - 95, 520, 190);
      }
      // Traits de pluie fins
      ctx.strokeStyle = 'rgba(186, 230, 253, 0.17)';
      ctx.lineWidth = 0.95;
      ctx.beginPath();
      for (let i = 0; i < 42; i++) {
        const rx = ((i * 193.7 + rt * 155) % (width + 140)) - 70;
        const ry = ((i * 97.3 + rt * 740) % (height + 90)) - 45;
        ctx.moveTo(rx, ry);
        ctx.lineTo(rx - 5, ry + 20);
      }
      ctx.stroke();
      // Petites éclaboussures au sol
      ctx.strokeStyle = 'rgba(224, 242, 254, 0.16)';
      ctx.lineWidth = 0.8;
      for (let s = 0; s < 8; s++) {
        const p = (rt * 2.4 + s * 0.71) % 1;
        const sx = ((s * 241.3 + Math.floor(rt * 2.4 + s * 0.71) * 73) % width);
        const sy = ((s * 137.7 + Math.floor(rt * 2.4 + s * 0.71) * 119) % height);
        ctx.beginPath(); ctx.ellipse(sx, sy, 1.5 + p * 6.5, 0.7 + p * 2.8, 0, 0, Math.PI * 2); ctx.stroke();
      }
      ctx.restore();
    }
    renderCrosshair(ctx, width, height, state);
  }

  function renderMinimap(mctx, size, state) {
    const gm = state.gameMap;
    const scale = size / gm.size;
    // Pré-rendu statique de la mini-carte (1 drawImage au lieu de 2916 fillRect/frame)
    if (!minimapBgCanvas || minimapBgMapRef !== gm || minimapBgSize !== size) {
      if (!minimapBgCanvas) minimapBgCanvas = document.createElement('canvas');
      minimapBgCanvas.width = size;
      minimapBgCanvas.height = size;
      const bctx = minimapBgCanvas.getContext('2d');
      bctx.fillStyle = '#0c1320';
      bctx.fillRect(0, 0, size, size);
      for (let ty = 0; ty < gm.size; ty++) {
        for (let tx = 0; tx < gm.size; tx++) {
          const t = gm.tiles[ty][tx];
          if (t === T.WALL_CONTAINER) {
            bctx.fillStyle = '#c27830';
            bctx.fillRect(tx * scale, ty * scale, scale + 0.4, scale + 0.4);
          } else if (gm.isWallTile(t)) {
            bctx.fillStyle = '#475569';
            bctx.fillRect(tx * scale, ty * scale, scale + 0.4, scale + 0.4);
          } else if (t === T.WATER) {
            bctx.fillStyle = '#0c3a5e';
            bctx.fillRect(tx * scale, ty * scale, scale + 0.4, scale + 0.4);
          } else if (t === T.METAL_DECK) {
            bctx.fillStyle = '#2c3e52';
            bctx.fillRect(tx * scale, ty * scale, scale + 0.4, scale + 0.4);
          } else if (t === T.DOCK_PLANK) {
            bctx.fillStyle = '#5a4635';
            bctx.fillRect(tx * scale, ty * scale, scale + 0.4, scale + 0.4);
          } else if (t === T.GRASS) {
            bctx.fillStyle = '#24472c';
            bctx.fillRect(tx * scale, ty * scale, scale + 0.4, scale + 0.4);
          } else if (t === T.WOOD_FLOOR || t === T.CONCRETE) {
            bctx.fillStyle = '#243041';
            bctx.fillRect(tx * scale, ty * scale, scale + 0.4, scale + 0.4);
          } else if (t === T.ASPHALT) {
            bctx.fillStyle = '#18202c';
            bctx.fillRect(tx * scale, ty * scale, scale + 0.4, scale + 0.4);
          }
        }
      }
      minimapBgMapRef = gm;
      minimapBgSize = size;
    }
    mctx.drawImage(minimapBgCanvas, 0, 0);

    mctx.fillStyle = 'rgba(185, 28, 28, 0.78)';
    for (let i = 0; i < gm.corpses.length; i++) {
      const co = gm.corpses[i];
      mctx.beginPath(); mctx.arc(co.x * scale, co.y * scale, 2.3, 0, Math.PI * 2); mctx.fill();
    }

    const viewer = state.viewer;
    if (viewer && viewer.faction === 'SURVIVOR' && viewer.alive) {
      mctx.fillStyle = 'rgba(74, 222, 128, 0.55)';
      for (let i = 0; i < gm.hidingSpots.length; i++) {
        const s = gm.hidingSpots[i];
        mctx.fillRect(s.x * scale - 1.5, s.y * scale - 1.5, 3, 3);
      }
    }

    for (let i = 0; i < state.ripples.length; i++) {
      const r = state.ripples[i];
      if (r.sourceType === 'GUN' || r.sourceType === 'PEBBLE') {
        mctx.strokeStyle = r.color;
        mctx.globalAlpha = Math.max(0, r.life / r.maxLife);
        mctx.beginPath(); mctx.arc(r.x * scale, r.y * scale, 5, 0, Math.PI * 2); mctx.stroke();
        mctx.globalAlpha = 1;
      }
    }

    for (let i = 0; i < state.pings.length; i++) {
      const pg = state.pings[i];
      if (viewer && pg.team !== viewer.team) continue;
      mctx.fillStyle = pg.color;
      mctx.beginPath(); mctx.arc(pg.x * scale, pg.y * scale, 3.8, 0, Math.PI * 2); mctx.fill();
    }

    for (let i = 0; i < state.agents.length; i++) {
      const a = state.agents[i];
      if (!a.alive || a.inVan) continue;
      if (viewer && a.team !== viewer.team) {
        if (a.hiddenIn) continue;
        const d = Math.hypot(a.x - viewer.x, a.y - viewer.y);
        if (d > C.FACTIONS[viewer.faction].visionRange + 1.5) continue;
        if (!gm.hasLineOfSight(viewer.x, viewer.y, a.x, a.y, state.smokes)) continue;
      }
      mctx.fillStyle = C.FACTIONS[a.faction].color;
      mctx.beginPath(); mctx.arc(a.x * scale, a.y * scale, viewer && a.id === viewer.id ? 3.5 : 2.5, 0, Math.PI * 2); mctx.fill();
    }

    // Marqueurs mode SIÈGE OTAGES sur la mini-carte
    if (state.gameVariant === 'SIEGE') {
      if (state.extractionZone) {
        const ex = state.extractionZone;
        mctx.strokeStyle = '#38bdf8';
        mctx.lineWidth = 1.8;
        mctx.beginPath(); mctx.arc(ex.x * scale, ex.y * scale, ex.radius * scale, 0, Math.PI * 2); mctx.stroke();
      }
      if (state.hostages) {
        for (let i = 0; i < state.hostages.length; i++) {
          const ho = state.hostages[i];
          if (ho.state === 'EXTRACTED') continue;
          const hx = ho.x * scale, hy = ho.y * scale;
          mctx.fillStyle = ho.state === 'FOLLOWING' ? '#38bdf8' : '#facc15';
          mctx.strokeStyle = '#0f172a';
          mctx.lineWidth = 1.2;
          mctx.beginPath();
          mctx.moveTo(hx, hy - 4.2); mctx.lineTo(hx + 4.2, hy);
          mctx.lineTo(hx, hy + 4.2); mctx.lineTo(hx - 4.2, hy);
          mctx.closePath(); mctx.fill(); mctx.stroke();
        }
      }
      if (state.barricades) {
        for (let i = 0; i < state.barricades.length; i++) {
          const bar = state.barricades[i];
          if (!bar.built) continue;
          const bx = bar.x * scale, by = bar.y * scale;
          const armBlink = bar.breachTimer > 0 && Math.sin(state.time * 22) > 0;
          mctx.strokeStyle = armBlink ? '#ef4444' : '#f59e0b';
          mctx.lineWidth = bar.breachTimer > 0 ? 3.2 : 2.6;
          const len = bar.tiles.length * scale * 0.55;
          mctx.beginPath();
          if (bar.orient === 'H') {
            mctx.moveTo(bx - len, by); mctx.lineTo(bx + len, by);
          } else {
            mctx.moveTo(bx, by - len); mctx.lineTo(bx, by + len);
          }
          mctx.stroke();
        }
      }
      if (state.heliCut && state.heliCut.heli) {
        const hl = state.heliCut.heli;
        mctx.fillStyle = '#e0f2fe';
        mctx.strokeStyle = '#2563eb';
        mctx.lineWidth = 1.6;
        mctx.beginPath(); mctx.arc(hl.x * scale, hl.y * scale, 5.2, 0, Math.PI * 2); mctx.fill(); mctx.stroke();
      }
    }

    // Marqueurs véhicules en approche sur la mini-carte
    const beaconList = [
      { v: gm.criminalVan,   fill: '#ef4444', stroke: '#fde047', show: viewer && viewer.faction === 'CRIMINAL' },
      { v: gm.policeCar1,    fill: '#3b82f6', stroke: '#f8fafc', show: true },
      { v: gm.policeCar2,    fill: '#3b82f6', stroke: '#f8fafc', show: true },
      { v: gm.insurgentTruck, fill: '#f97316', stroke: '#fde047', show: true },
      { v: gm.raidVan,       fill: '#e0f2fe', stroke: '#2563eb', show: true }
    ];
    for (let i = 0; i < beaconList.length; i++) {
      const b = beaconList[i];
      if (b.v && b.v.active && b.v.moving && b.show) {
        mctx.fillStyle = b.fill;
        mctx.strokeStyle = b.stroke;
        mctx.lineWidth = 1.4;
        mctx.beginPath(); mctx.arc(b.v.x * scale, b.v.y * scale, 4.5, 0, Math.PI * 2); mctx.fill(); mctx.stroke();
      }
    }
  }

  function renderBarricadeDoor(ctx, bar, time) {
    const span = (bar.tiles ? bar.tiles.length : 1) * 0.96;
    const thick = 0.22;
    const sx = bar.orient === 'H' ? span : thick;
    const sy = bar.orient === 'H' ? thick : span;
    const ratio = bar.maxHp > 0 ? Math.max(0, bar.hp / bar.maxHp) : 1;
    const planks = ratio > 0.66 ? 4 : (ratio > 0.33 ? 3 : 2);
    const zLevels = [[2, 9], [10, 17], [18, 25], [26, 34]];

    for (let i = 0; i < planks; i++) {
      const z0 = zLevels[i][0], z1 = zLevels[i][1];
      const topC = i % 2 === 0 ? '#b47b44' : '#a06a38';
      const lC = i % 2 === 0 ? '#8c5a2c' : '#7b4f26';
      const rC = i % 2 === 0 ? '#6e4520' : '#5e3a1a';
      drawIsoBox(ctx, bar.x, bar.y, sx, sy, z0, z1, topC, lC, rC, 1, 'rgba(20, 12, 6, 0.45)');
    }

    // Croix jaune tactique style Siège sur les planches
    const cTop = C.worldToScreen(bar.x, bar.y, 18);
    ctx.save();
    if (ratio > 0.33) {
      ctx.strokeStyle = '#facc15';
      ctx.lineWidth = 2.8;
      const dx = bar.orient === 'H' ? 12 : 9;
      ctx.beginPath();
      ctx.moveTo(cTop.x - dx, cTop.y - 9); ctx.lineTo(cTop.x + dx, cTop.y + 8);
      ctx.moveTo(cTop.x + dx, cTop.y - 9); ctx.lineTo(cTop.x - dx, cTop.y + 8);
      ctx.stroke();
    }
    // Fissures sombres si endommagée
    if (ratio <= 0.66) {
      ctx.strokeStyle = '#1e1208';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(cTop.x - 5, cTop.y - 10);
      ctx.lineTo(cTop.x + 2, cTop.y - 2);
      ctx.lineTo(cTop.x - 4, cTop.y + 6);
      ctx.stroke();
    }
    // Barre de vie si entamée
    if (ratio < 0.99) {
      const bw = 30;
      const by = cTop.y - 26;
      ctx.fillStyle = 'rgba(10, 14, 20, 0.85)';
      ctx.fillRect(cTop.x - bw * 0.5, by, bw, 4);
      ctx.fillStyle = ratio > 0.5 ? '#f59e0b' : '#ef4444';
      ctx.fillRect(cTop.x - bw * 0.5, by, bw * ratio, 4);
    }
    // Boîtier de charge de brèche C4 armée + LED clignotante
    if (bar.breachTimer > 0) {
      const blink = Math.sin(time * 24) > 0;
      ctx.fillStyle = '#0f172a';
      ctx.strokeStyle = '#475569';
      ctx.lineWidth = 1.2;
      ctx.fillRect(cTop.x - 7, cTop.y - 5, 14, 10);
      ctx.strokeRect(cTop.x - 7, cTop.y - 5, 14, 10);
      ctx.fillStyle = blink ? '#ef4444' : '#7f1d1d';
      ctx.beginPath(); ctx.arc(cTop.x, cTop.y, blink ? 3.2 : 2.0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = blink ? 'rgba(239,68,68,0.85)' : 'rgba(250,204,21,0.55)';
      ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.arc(cTop.x, cTop.y, 13 + Math.sin(time * 18) * 3, 0, Math.PI * 2); ctx.stroke();
      ctx.font = 'bold 10px Consolas, monospace';
      ctx.fillStyle = '#fef08a';
      ctx.textAlign = 'center';
      ctx.fillText(bar.breachTimer.toFixed(1) + 's', cTop.x, cTop.y - 16);
    }
    ctx.restore();
  }

  window.Traque.Renderer = {
    renderFrame: renderFrame,
    renderMinimap: renderMinimap,
    renderAgentPreview: renderAgentPreview
  };
})();
