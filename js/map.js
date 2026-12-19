window.Traque = window.Traque || {};

(function () {
  const C = window.Traque.Config;
  const T = C.TILES;
  const P = C.PROPS;
  const SIZE = C.MAP_SIZE; // 54x54
  const TOTAL_TILES = SIZE * SIZE;

  // === Catalogue de cartes jouables (sélection aléatoire à chaque manche) ===
  const MAPS = {
    SAINT_MARTIN: {
      id: 'SAINT_MARTIN',
      name: 'Quartier Saint-Martin',
      shortLabel: 'SECTEUR ST-MARTIN (54×54)',
      badge: 'QUARTIER SAINT-MARTIN'
    },
    PORT_CARGO: {
      id: 'PORT_CARGO',
      name: 'Terminal Portuaire',
      shortLabel: 'TERMINAL PORTUAIRE (54×54)',
      badge: 'TERMINAL PORTUAIRE'
    }
  };
  const MAP_IDS = ['SAINT_MARTIN', 'PORT_CARGO'];

  function pickRandomMapId() {
    return MAP_IDS[Math.floor(Math.random() * MAP_IDS.length)];
  }

  function getMapIdBySeed(seed) {
    return MAP_IDS[Math.abs(Number(seed) || 0) % MAP_IDS.length];
  }

  // === Buffers A* réutilisés zéro-allocation + tas binaire min-heap ===
  const pfCameFrom = new Int32Array(TOTAL_TILES);
  const pfGScore = new Float32Array(TOTAL_TILES);
  const pfClosedStamp = new Uint32Array(TOTAL_TILES);
  const pfOpenStamp = new Uint32Array(TOTAL_TILES);
  let pfStamp = 0;
  const heapK = new Int32Array(1024);
  const heapF = new Float32Array(1024);
  let heapSize = 0;

  function heapPush(k, f) {
    let i = heapSize++;
    heapK[i] = k;
    heapF[i] = f;
    while (i > 0) {
      const p = (i - 1) >> 1;
      if (heapF[p] <= heapF[i]) break;
      const tk = heapK[p]; heapK[p] = heapK[i]; heapK[i] = tk;
      const tf = heapF[p]; heapF[p] = heapF[i]; heapF[i] = tf;
      i = p;
    }
  }

  function heapPop() {
    const top = heapK[0];
    const last = --heapSize;
    if (last > 0) {
      heapK[0] = heapK[last];
      heapF[0] = heapF[last];
      let i = 0;
      while (true) {
        const l = (i << 1) + 1;
        const r = l + 1;
        let m = i;
        if (l < last && heapF[l] < heapF[m]) m = l;
        if (r < last && heapF[r] < heapF[m]) m = r;
        if (m === i) break;
        const tk = heapK[m]; heapK[m] = heapK[i]; heapK[i] = tk;
        const tf = heapF[m]; heapF[m] = heapF[i]; heapF[i] = tf;
        i = m;
      }
    }
    return top;
  }

  const PF_DIRS = [
    [1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1],
    [1, 1, 1.414], [1, -1, 1.414], [-1, 1, 1.414], [-1, -1, 1.414]
  ];

  // === Grille spatiale pour collisions props O(1) ===
  const GRID_CELL = 4;
  const GRID_DIM = Math.ceil(SIZE / GRID_CELL);

  function initVehicle(prop, parkX, parkY, parkHeading) {
    prop.moving = false;
    prop.braking = false;
    prop.drifting = false;
    prop.doorsOpen = false;
    prop.parkX = parkX;
    prop.parkY = parkY;
    prop.parkHeading = parkHeading;
    prop.heading = parkHeading;
    prop.steerAngle = 0;
    prop.wheelSpin = 0;
    prop.speed = 0;
    prop.pitch = 0;
    prop.roll = 0;
    prop.doorAngle = 0;
    prop.hazardsOn = false;
    prop.headlightsOn = true;
    prop.interiorLight = 0;
    return prop;
  }

  function buildSaintMartin(h) {
    const { fillRect, addBuilding, addDoor, addWindow, addProp, addHidingSpot, addLight } = h;

    // === 1. VOIRIE PRINCIPALE (54x54) ===
    fillRect(1, 14, 52, 17, T.ASPHALT);
    fillRect(1, 45, 52, 51, T.ASPHALT);
    fillRect(1, 33, 52, 35, T.ASPHALT);
    fillRect(16, 1, 18, 45, T.ASPHALT);
    fillRect(35, 1, 38, 45, T.ASPHALT);
    fillRect(48, 1, 52, 45, T.ASPHALT);

    // === 2. BÂTIMENT 1 : ENTREPÔT INDUSTRIEL (NW, bId = 1) ===
    addBuilding(2, 2, 15, 13, T.WALL_WAREHOUSE, T.CONCRETE, 1);
    addDoor(6, 13, T.CONCRETE); addDoor(7, 13, T.CONCRETE);
    addDoor(15, 6, T.CONCRETE); addDoor(15, 7, T.CONCRETE);
    addDoor(15, 10, T.CONCRETE);
    addDoor(4, 2, T.CONCRETE); addDoor(5, 2, T.CONCRETE);
    addWindow(10, 13); addWindow(11, 13); addWindow(2, 6); addWindow(2, 7); addWindow(10, 2);
    fillRect(8, 5, 8, 9, T.WALL_CONCRETE, 1);
    addDoor(8, 7, T.CONCRETE);
    addProp(P.CRATE, 5.2, 6.2, { radius: 0.4 });
    addProp(P.CRATE, 5.8, 7.0, { radius: 0.4 });
    addProp(P.CRATE, 11.4, 9.5, { radius: 0.4 });
    addProp(P.CRATE, 12.2, 10.2, { radius: 0.4 });
    addProp(P.SHELF, 8.6, 3.52, { radius: 0.36 });
    addProp(P.SHELF, 7.1, 3.52, { radius: 0.36 });
    addProp(P.SHELF, 11.6, 3.52, { radius: 0.36 });
    addProp(P.PALLET_STACK, 4.2, 7.6, { radius: 0.40 });
    addProp(P.PALLET_STACK, 12.8, 5.2, { radius: 0.40 });
    addProp(P.BARREL, 10.0, 6.2, { radius: 0.28, color: '#991b1b' });
    addProp(P.BARREL, 10.6, 6.8, { radius: 0.28, color: '#334155' });
    addProp(P.BARREL, 4.2, 9.6, { radius: 0.28, color: '#9a3412' });
    addProp(P.WORKBENCH, 13.6, 8.2, { radius: 0.4 });
    addHidingSpot(P.LOCKER, 'Casier métallique', 3.2, 11.8, 4.1, 11.5, 0.34);
    addHidingSpot(P.LOCKER, 'Armoire atelier', 13.8, 3.2, 12.9, 3.8, 0.34);
    addHidingSpot(P.CRATE, 'Pile de caisses', 3.2, 4.4, 4.3, 4.4, 0.42);
    addHidingSpot(P.DUMPSTER, 'Benne entrepôt', 13.4, 11.8, 12.4, 11.8, 0.42);

    // === 3. BÂTIMENT 2 : RÉSIDENCE HAUSSMANNIENNE (Nord-Centre, bId = 2) ===
    addBuilding(19, 3, 33, 13, T.WALL_BRICK, T.WOOD_FLOOR, 2);
    fillRect(26, 3, 26, 13, T.WALL_BRICK, 2);
    addDoor(26, 7, T.WOOD_FLOOR); addDoor(26, 8, T.WOOD_FLOOR);
    fillRect(19, 8, 25, 8, T.WALL_BRICK, 2);
    addDoor(22, 8, T.WOOD_FLOOR);
    addDoor(21, 13, T.WOOD_FLOOR); addDoor(22, 13, T.WOOD_FLOOR);
    addDoor(29, 13, T.WOOD_FLOOR); addDoor(30, 13, T.WOOD_FLOOR);
    addDoor(19, 5, T.WOOD_FLOOR); addDoor(33, 5, T.WOOD_FLOOR);
    addWindow(24, 13); addWindow(31, 3); addWindow(21, 3); addWindow(33, 10);
    addHidingSpot(P.LOCKER, 'Placard chambre', 20.36, 4.36, 21.25, 4.8, 0.34);
    addHidingSpot(P.LOCKER, 'Penderie', 20.36, 11.64, 21.25, 11.2, 0.34);
    addHidingSpot(P.LOCKER, 'Vestiaire salon', 31.8, 4.36, 30.8, 4.9, 0.34);
    addHidingSpot(P.LOCKER, 'Cellier', 31.8, 11.8, 30.8, 11.4, 0.34);
    addProp(P.SHELF, 27.8, 11.6, { radius: 0.34 });
    addProp(P.CRATE, 28.4, 8.2, { radius: 0.38 });
    addProp(P.BED, 23.5, 4.3, { radius: 0.44, color: '#7f1d1d' });
    addProp(P.BED, 23.6, 11.4, { radius: 0.44, color: '#1e3a5f' });
    addProp(P.SOFA, 29.5, 5.2, { radius: 0.42, color: '#7c2d12' });
    addProp(P.SOFA, 29.5, 9.6, { radius: 0.42, color: '#334155' });
    addProp(P.DESK, 27.5, 4.2, { radius: 0.38 });

    // === 4. COUR NORD-EST & DÉPÔT CRIMINEL (bId = 3) ===
    fillRect(39, 2, 51, 13, T.COBBLESTONE);
    addBuilding(39, 2, 45, 6, T.WALL_BRICK, T.CONCRETE, 3);
    addDoor(41, 6, T.CONCRETE); addDoor(42, 6, T.CONCRETE);
    addDoor(45, 4, T.CONCRETE);
    addWindow(39, 4);
    addProp(P.DESK, 43.2, 3.3, { radius: 0.38 });
    addProp(P.BARREL, 44.0, 5.1, { radius: 0.28, color: '#7f1d1d' });
    addProp(P.SANDBAG, 45.8, 10.6, { radius: 0.36 });
    addProp(P.CONCRETE_BARRIER, 46.2, 12.6, { radius: 0.45, facing: 0 });
    addHidingSpot(P.LOCKER, 'Casier du dépôt', 40.36, 3.36, 41.2, 4.1, 0.34);

    const criminalVan = initVehicle(addProp(P.CRIMINAL_VAN, 47.4, 4.8, { radius: 0.9, solid: true }), 47.4, 4.8, -1.95);
    fillRect(42, 11, 45, 11, T.LOW_WALL);
    addHidingSpot(P.DUMPSTER, 'Benne cour NE', 40.2, 11.8, 41.2, 11.8, 0.42);

    // === 5. PARC SAINT-MARTIN (Ouest-Centre) ===
    fillRect(2, 18, 15, 32, T.COBBLESTONE);
    fillRect(4, 20, 13, 30, T.GRASS);
    fillRect(7, 20, 10, 30, T.COBBLESTONE);
    fillRect(4, 24, 13, 26, T.COBBLESTONE);
    addProp(P.BENCH, 6.2, 22.0, { radius: 0.34 });
    addProp(P.BENCH, 11.4, 22.0, { radius: 0.34 });
    addProp(P.BENCH, 6.2, 28.2, { radius: 0.34 });
    addProp(P.BENCH, 11.4, 28.2, { radius: 0.34 });
    addProp(P.TREE, 3.4, 21.0, { radius: 0.28 });
    addProp(P.TREE, 3.4, 28.0, { radius: 0.28 });
    addProp(P.TREE, 13.4, 20.0, { radius: 0.28 });
    addProp(P.TREE, 13.4, 30.2, { radius: 0.28 });
    addProp(P.TREE, 8.5, 19.2, { radius: 0.28 });
    addProp(P.TREE, 8.5, 31.0, { radius: 0.28 });
    addProp(P.FOUNTAIN, 8.5, 25.0, { radius: 0.62 });
    addProp(P.CAFE_TABLE, 6.6, 25.0, { radius: 0.32 });
    addProp(P.CAFE_TABLE, 10.4, 25.0, { radius: 0.32 });
    addProp(P.TRASH_BIN, 5.1, 22.0, { radius: 0.18 });
    addProp(P.TRASH_BIN, 12.5, 28.2, { radius: 0.18 });
    addProp(P.KIOSK, 14.5, 19.2, { radius: 0.38 });
    addProp(P.HYDRANT, 15.3, 19.0, { radius: 0.16, solid: false });
    fillRect(14, 21, 14, 22, T.LOW_WALL);
    fillRect(14, 27, 14, 28, T.LOW_WALL);
    addHidingSpot(P.BUSH, 'Buisson épais', 5.0, 21.0, 5.0, 21.0, 0.45);
    addHidingSpot(P.BUSH, 'Haie nord', 12.2, 21.0, 12.2, 21.0, 0.45);
    addHidingSpot(P.BUSH, 'Massif fleuri', 5.0, 29.0, 5.0, 29.0, 0.45);
    addHidingSpot(P.BUSH, 'Bosquet est', 12.2, 29.0, 12.2, 29.0, 0.45);
    addHidingSpot(P.BUSH, 'Arbuste central', 5.2, 25.0, 5.2, 25.0, 0.45);
    addHidingSpot(P.DUMPSTER, 'Benne du parc', 2.8, 19.2, 3.8, 19.2, 0.42);
    addHidingSpot(P.VAN_HIDE, 'Utilitaire du parc', 3.4, 31.6, 4.9, 31.6, 0.85);

    // === 6. BÂTIMENT 5 : COMPLEXE DE BUREAUX CENTRAL (bId = 4) ===
    addBuilding(20, 19, 34, 31, T.WALL_BRICK, T.WOOD_FLOOR, 4);
    fillRect(27, 19, 27, 31, T.WALL_BRICK, 4);
    fillRect(20, 25, 34, 25, T.WALL_BRICK, 4);
    addDoor(27, 22, T.WOOD_FLOOR); addDoor(27, 28, T.WOOD_FLOOR);
    addDoor(23, 25, T.WOOD_FLOOR); addDoor(31, 25, T.WOOD_FLOOR);
    addDoor(22, 19, T.WOOD_FLOOR); addDoor(23, 19, T.WOOD_FLOOR);
    addDoor(30, 19, T.WOOD_FLOOR); addDoor(31, 19, T.WOOD_FLOOR);
    addDoor(20, 22, T.WOOD_FLOOR); addDoor(20, 28, T.WOOD_FLOOR);
    addDoor(34, 22, T.WOOD_FLOOR); addDoor(34, 28, T.WOOD_FLOOR);
    addDoor(24, 31, T.WOOD_FLOOR); addDoor(25, 31, T.WOOD_FLOOR);
    addDoor(30, 31, T.WOOD_FLOOR); addDoor(31, 31, T.WOOD_FLOOR);
    addWindow(25, 19); addWindow(29, 19); addWindow(22, 31); addWindow(32, 31);
    addWindow(20, 24); addWindow(34, 26);
    addHidingSpot(P.LOCKER, 'Archives nord-ouest', 21.36, 20.36, 22.25, 20.85, 0.34);
    addHidingSpot(P.LOCKER, 'Placard direction', 32.64, 20.36, 31.75, 20.85, 0.34);
    addHidingSpot(P.LOCKER, 'Vestiaire sud-ouest', 21.36, 29.64, 22.25, 29.15, 0.34);
    addHidingSpot(P.LOCKER, 'Local serveur', 32.64, 29.64, 31.75, 29.15, 0.34);
    addProp(P.DESK, 30.4, 23.2, { radius: 0.36 });
    addProp(P.TRASH_BIN, 25.6, 21.2, { radius: 0.18 });
    addProp(P.CRATE, 29.5, 22.5, { radius: 0.38 });
    addProp(P.CRATE, 24.4, 27.6, { radius: 0.38 });
    addProp(P.DESK, 24.0, 21.2, { radius: 0.38 });
    addProp(P.DESK, 30.4, 21.2, { radius: 0.38 });
    addProp(P.DESK, 24.0, 28.2, { radius: 0.38 });
    addProp(P.SOFA, 21.4, 23.6, { radius: 0.42, color: '#1e3a5f' });
    addProp(P.SERVER_RACK, 32.5, 26.6, { radius: 0.34 });
    addProp(P.SERVER_RACK, 32.5, 27.8, { radius: 0.34 });
    addProp(P.SERVER_RACK, 30.0, 29.6, { radius: 0.34 });

    // === 7. BÂTIMENT 6 : ATELIERS EST & BRÈCHE INSURGÉS (bId = 5) ===
    addBuilding(39, 19, 47, 29, T.WALL_WAREHOUSE, T.CONCRETE, 5);
    addDoor(42, 19, T.CONCRETE); addDoor(43, 19, T.CONCRETE);
    addDoor(42, 29, T.CONCRETE); addDoor(43, 29, T.CONCRETE);
    addDoor(39, 24, T.CONCRETE); addDoor(47, 24, T.CONCRETE);
    addWindow(39, 21); addWindow(47, 21); addWindow(47, 27);
    addProp(P.CRATE, 44.8, 22.2, { radius: 0.4 });
    addProp(P.CRATE, 41.2, 26.2, { radius: 0.4 });
    addProp(P.WORKBENCH, 40.4, 22.8, { radius: 0.4 });
    addProp(P.SHELF, 45.6, 20.4, { radius: 0.36 });
    addProp(P.BARREL, 45.4, 25.2, { radius: 0.28, color: '#9a3412' });
    addProp(P.BARREL, 40.4, 27.4, { radius: 0.28, color: '#334155' });
    addProp(P.SANDBAG, 48.8, 22.4, { radius: 0.36 });
    addProp(P.SANDBAG, 48.8, 26.6, { radius: 0.36 });
    addProp(P.PALLET_STACK, 43.8, 25.0, { radius: 0.40 });
    addProp(P.CONCRETE_BARRIER, 47.4, 30.8, { radius: 0.45, facing: 0 });
    addHidingSpot(P.LOCKER, 'Vestiaire atelier', 40.2, 20.2, 41.2, 20.8, 0.34);
    addHidingSpot(P.DUMPSTER, 'Benne atelier est', 45.8, 27.6, 44.7, 27.6, 0.42);
    addProp(P.BARRICADE, 49.4, 21.5, { radius: 0.42 });
    addProp(P.BARRICADE, 49.4, 27.5, { radius: 0.42 });
    addHidingSpot(P.VAN_HIDE, 'Fourgon de livraison', 46.8, 32.0, 45.2, 32.0, 0.85);

    // === 8. BÂTIMENT 7 : GARAGES SUD-OUEST (bId = 6) ===
    addBuilding(3, 36, 13, 43, T.WALL_BRICK, T.CONCRETE, 6);
    addDoor(7, 36, T.CONCRETE); addDoor(8, 36, T.CONCRETE);
    addDoor(13, 39, T.CONCRETE); addDoor(13, 40, T.CONCRETE);
    addWindow(11, 36); addWindow(3, 39);
    addHidingSpot(P.LOCKER, 'Placard garage', 4.2, 41.8, 5.1, 41.2, 0.34);
    addHidingSpot(P.CRATE, 'Stock pneus', 11.4, 41.6, 10.2, 41.2, 0.42);
    addProp(P.CRATE, 5.8, 39.2, { radius: 0.38 });
    addProp(P.WORKBENCH, 4.4, 37.4, { radius: 0.4 });
    addProp(P.BARREL, 11.6, 37.6, { radius: 0.28, color: '#334155' });
    addProp(P.BARREL, 11.8, 38.5, { radius: 0.28, color: '#7f1d1d' });
    addProp(P.SHELF, 8.8, 41.8, { radius: 0.36 });
    addProp(P.PALLET_STACK, 9.2, 38.2, { radius: 0.40 });

    fillRect(21, 37, 33, 43, T.COBBLESTONE);
    fillRect(24, 39, 30, 39, T.LOW_WALL);
    addProp(P.CAFE_TABLE, 24.5, 41.2, { radius: 0.32 });
    addProp(P.CAFE_TABLE, 28.5, 41.2, { radius: 0.32 });
    addProp(P.TRASH_BIN, 23.2, 41.2, { radius: 0.18 });
    addProp(P.TRASH_BIN, 29.8, 41.2, { radius: 0.18 });
    addProp(P.KIOSK, 32.2, 37.8, { radius: 0.38 });
    addHidingSpot(P.DUMPSTER, 'Benne place sud', 22.0, 42.2, 23.0, 42.2, 0.42);
    addHidingSpot(P.BUSH, 'Haie place sud', 31.8, 41.8, 31.8, 41.8, 0.45);
    addHidingSpot(P.DUMPSTER, 'Benne avenue est', 42.0, 42.0, 41.0, 42.0, 0.42);
    addHidingSpot(P.VAN_HIDE, 'Camionnette sud-est', 47.4, 40.2, 46.1, 40.2, 0.85);

    const streetTrees = [[6.0, 44.2], [27.0, 44.2], [41.0, 44.2], [22.0, 32.4], [33.6, 32.4]];
    for (let i = 0; i < streetTrees.length; i++) {
      addProp(P.TREE, streetTrees[i][0], streetTrees[i][1], { radius: 0.28 });
    }
    const bollards = [
      [15.6, 14.3], [18.6, 14.3], [34.6, 14.3], [38.6, 14.3],
      [15.6, 44.7], [18.6, 44.7], [34.6, 44.7], [38.6, 44.7]
    ];
    for (let i = 0; i < bollards.length; i++) {
      addProp(P.BOLLARD, bollards[i][0], bollards[i][1], { radius: 0.14, solid: false });
    }
    const hydrants = [[34.6, 18.6], [19.4, 44.5], [47.6, 32.6]];
    for (let i = 0; i < hydrants.length; i++) {
      addProp(P.HYDRANT, hydrants[i][0], hydrants[i][1], { radius: 0.16, solid: false });
    }

    // === 9. VOITURES CIVILES ===
    addProp(P.CAR, 9.5, 15.5, { radius: 0.72, color: '#334155', facing: 0 });
    addProp(P.CAR, 26.5, 15.5, { radius: 0.72, color: '#475569', facing: 0 });
    addProp(P.CAR, 42.5, 15.5, { radius: 0.72, color: '#7f1d1d', facing: 0 });
    addProp(P.CAR, 12.2, 34.0, { radius: 0.72, color: '#1e3a5f', facing: 0 });
    addProp(P.CAR, 29.0, 34.0, { radius: 0.72, color: '#3f3f46', facing: 0 });
    addProp(P.CAR, 17.2, 26.0, { radius: 0.72, color: '#52525b', facing: Math.PI * 0.5 });
    addProp(P.CAR, 36.8, 37.5, { radius: 0.72, color: '#7c2d12', facing: Math.PI * 0.5 });
    addProp(P.CAR, 29.5, 49.4, { radius: 0.72, color: '#1e293b', facing: 0 });

    // === 10. VÉHICULES D'INTERVENTION ===
    const policeCar1 = initVehicle(addProp(P.POLICE_CAR, 17.2, 48.6, { radius: 0.92, solid: true, active: false }), 17.2, 48.6, -0.38);
    const policeCar2 = initVehicle(addProp(P.POLICE_CAR, 22.8, 48.8, { radius: 0.92, solid: true, active: false }), 22.8, 48.8, -0.24);
    const insurgentTruck = initVehicle(addProp(P.INSURGENT_TRUCK, 50.8, 25.4, { radius: 0.98, solid: true, active: false }), 50.8, 25.4, -2.15);
    const raidVan = initVehicle(addProp(P.RAID_VAN, 39.8, 48.4, { radius: 1.05, solid: true, active: false }), 39.8, 48.4, 3.63);
    const policeBarricades = [
      addProp(P.BARRICADE, 15.2, 46.2, { radius: 0.38, active: false }),
      addProp(P.BARRICADE, 25.0, 46.2, { radius: 0.38, active: false })
    ];

    // === 11. LAMPADAIRES URBAINS ===
    const lightCoords = [
      [15.4, 18.3], [4.2, 18.3], [27.0, 18.3], [39.3, 13.5], [47.5, 13.5],
      [10.8, 23.4], [15.4, 24.5], [19.2, 18.2], [34.6, 18.2], [39.0, 18.2],
      [15.4, 32.6], [27.0, 32.6], [43.0, 32.6], [46.5, 30.2], [47.4, 36.2],
      [11.0, 44.5], [20.0, 44.5], [32.0, 44.5], [42.0, 44.5], [47.4, 44.5],
      [15.4, 44.2], [34.4, 44.2], [46.3, 7.2]
    ];
    for (let i = 0; i < lightCoords.length; i++) addLight(lightCoords[i][0], lightCoords[i][1]);

    const interiorLights = [
      { x: 5.5, y: 6.5, r: 155, color: 'rgba(186, 230, 253, 0.24)', warmth: 'cool' },
      { x: 11.8, y: 7.5, r: 150, color: 'rgba(186, 230, 253, 0.22)', warmth: 'cool' },
      { x: 22.8, y: 5.8, r: 150, color: 'rgba(253, 198, 118, 0.28)', warmth: 'warm' },
      { x: 29.8, y: 7.8, r: 165, color: 'rgba(253, 198, 118, 0.26)', warmth: 'warm' },
      { x: 22.8, y: 10.8, r: 140, color: 'rgba(253, 198, 118, 0.24)', warmth: 'warm' },
      { x: 42.2, y: 4.2, r: 135, color: 'rgba(251, 146, 60, 0.24)', warmth: 'warm' },
      { x: 23.5, y: 22.2, r: 150, color: 'rgba(191, 219, 254, 0.24)', warmth: 'cool' },
      { x: 30.6, y: 22.2, r: 150, color: 'rgba(191, 219, 254, 0.24)', warmth: 'cool' },
      { x: 23.5, y: 28.0, r: 150, color: 'rgba(191, 219, 254, 0.22)', warmth: 'cool' },
      { x: 31.2, y: 28.0, r: 145, color: 'rgba(96, 165, 250, 0.26)', warmth: 'cool' },
      { x: 43.2, y: 24.0, r: 165, color: 'rgba(224, 242, 254, 0.22)', warmth: 'cool' },
      { x: 8.0, y: 39.5, r: 155, color: 'rgba(254, 240, 138, 0.22)', warmth: 'warm' },
      { x: 26.5, y: 41.2, r: 140, color: 'rgba(253, 210, 128, 0.26)', warmth: 'warm' },
      { x: 8.9, y: 25.0, r: 145, color: 'rgba(253, 224, 140, 0.22)', warmth: 'warm' }
    ];

    const spawns = {
      SURVIVOR: [
        { x: 8.5, y: 23.2 }, { x: 11.2, y: 26.8 }, { x: 23.0, y: 22.2 },
        { x: 30.8, y: 28.0 }, { x: 6.2, y: 9.2 }, { x: 12.0, y: 6.2 },
        { x: 23.5, y: 6.2 }, { x: 29.8, y: 10.6 }, { x: 42.2, y: 25.0 },
        { x: 8.2, y: 39.2 }, { x: 27.0, y: 41.2 }, { x: 7.4, y: 22.0 }
      ],
      CRIMINAL: [
        { x: 44.2, y: 8.8 }, { x: 46.2, y: 9.2 }, { x: 41.8, y: 9.4 },
        { x: 48.2, y: 8.2 }
      ],
      POLICE: [
        { x: 16.5, y: 46.2 }, { x: 18.8, y: 46.4 }, { x: 21.2, y: 46.4 },
        { x: 23.4, y: 46.2 }, { x: 14.2, y: 47.8 }, { x: 20.0, y: 47.6 }
      ],
      INSURGENT: [
        { x: 50.4, y: 20.2 }, { x: 50.4, y: 22.8 }, { x: 50.4, y: 25.2 },
        { x: 50.4, y: 27.6 }, { x: 50.2, y: 30.0 }
      ],
      RAID: [
        { x: 37.2, y: 46.4 }, { x: 39.4, y: 46.2 }, { x: 41.6, y: 46.4 },
        { x: 43.6, y: 46.6 }, { x: 36.2, y: 47.8 }, { x: 42.2, y: 48.0 }
      ]
    };

    const waypoints = [
      { x: 6.5, y: 8.5 }, { x: 12.2, y: 6.0 }, { x: 22.5, y: 6.0 },
      { x: 29.8, y: 10.6 }, { x: 44.5, y: 8.8 }, { x: 17.0, y: 15.5 },
      { x: 36.5, y: 15.5 }, { x: 8.5, y: 23.2 }, { x: 10.2, y: 28.0 },
      { x: 23.2, y: 22.2 }, { x: 30.5, y: 22.2 }, { x: 23.2, y: 28.2 },
      { x: 30.5, y: 28.2 }, { x: 43.0, y: 24.5 }, { x: 50.0, y: 24.5 },
      { x: 17.0, y: 34.0 }, { x: 36.5, y: 34.0 }, { x: 8.0, y: 39.2 },
      { x: 27.0, y: 41.5 }, { x: 42.5, y: 39.5 }, { x: 20.0, y: 46.2 },
      { x: 39.5, y: 46.2 }
    ];

    const cinematics = {
      criminalVan: {
        startX: 50.2, startY: 20.6,
        midX: 49.9, midY: 10.6,
        ctrlX: 49.6, ctrlY: 6.4,
        headingStart: -Math.PI * 0.5,
        headingPeak: -2.08,
        stageTargets: [
          { x: 46.2, y: 7.5 }, { x: 48.3, y: 7.3 },
          { x: 44.6, y: 8.3 }, { x: 47.2, y: 8.7 }
        ],
        dialogues: [
          'Corbeau : Préparez vos armes, on entre sur l\'avenue Saint-Martin…',
          'Vautour : Accrochez-vous, je tire le frein à main devant la cour !',
          'Chacal : Portes ouvertes ! Tout le monde saute !',
          'Équipage : En formation devant la cour… La traque démarre !'
        ]
      },
      arrivals: {
        POLICE: {
          routes: [
            { sx: 3.2, sy: 48.2, mx: 13.5, my: 48.4, cx: 15.6, cy: 48.2, hStart: 0, hPeak: -0.52, hEnd: -0.38 },
            { sx: 8.2, sy: 49.6, mx: 18.6, my: 49.4, cx: 21.0, cy: 49.2, hStart: 0, hPeak: -0.40, hEnd: -0.24 }
          ],
          targets: [
            { x: 16.5, y: 46.2 }, { x: 18.8, y: 46.4 }, { x: 21.2, y: 46.4 },
            { x: 23.4, y: 46.2 }, { x: 14.2, y: 47.8 }, { x: 20.0, y: 47.6 }
          ],
          dialogues: [
            'Brigade : Sirènes actives, on bloque le boulevard sud !',
            'Unité 2 : Frein à main ! On barre l\'accès aux suspects !',
            'Chef : Portières ouvertes ! Tout le monde sort en position !',
            'Police Nationale : En formation ! Sécurisez le quartier !'
          ]
        },
        INSURGENT: {
          routes: [
            { sx: 50.8, sy: 40.5, mx: 50.8, my: 30.8, cx: 51.0, cy: 27.2, hStart: -Math.PI * 0.5, hPeak: -2.32, hEnd: -2.15 }
          ],
          targets: [
            { x: 48.8, y: 23.4 }, { x: 48.8, y: 25.6 }, { x: 49.4, y: 28.6 },
            { x: 50.4, y: 29.8 }, { x: 49.2, y: 20.6 }
          ],
          smokeSpots: [{ x: 49.2, y: 22.8 }, { x: 49.2, y: 26.2 }],
          dialogues: [
            'Escouade : On force la brèche est à plein régime !',
            'Conducteur : Drift devant l\'atelier ! Fumigènes prêts !',
            'Chef : Portes arrière ouvertes ! Couverture fumigène !',
            'Insurgés : En position de combat ! Soutien aux Criminels !'
          ]
        },
        RAID: {
          routes: [
            { sx: 51.2, sy: 49.0, mx: 43.8, my: 48.8, cx: 41.2, cy: 48.9, hStart: Math.PI, hPeak: 3.78, hEnd: 3.63 }
          ],
          targets: [
            { x: 37.4, y: 46.4 }, { x: 39.6, y: 46.2 }, { x: 41.8, y: 46.4 },
            { x: 43.6, y: 46.8 }, { x: 36.2, y: 47.8 }, { x: 42.2, y: 48.0 }
          ],
          dialogues: [
            'Commandant : Blindé RAID en approche rapide sud-est !',
            'Pilote : Freins pneumatiques ! On verrouille l\'avenue !',
            'Équipe : Portes blindées ouvertes ! Lasers actifs !',
            'RAID : Unité d\'élite déployée ! Neutralisez la menace !'
          ]
        }
      }
    };

    return {
      spawns: spawns,
      waypoints: waypoints,
      interiorLights: interiorLights,
      policeCar1: policeCar1,
      policeCar2: policeCar2,
      insurgentTruck: insurgentTruck,
      raidVan: raidVan,
      criminalVan: criminalVan,
      policeBarricades: policeBarricades,
      cinematics: cinematics,
      siege: {
        strongholdBounds: { x1: 21, y1: 20, x2: 33, y2: 30 },
        hostages: [
          { x: 23.2, y: 22.8, name: 'Otage Claire' },
          { x: 31.8, y: 22.6, name: 'Otage Marc' },
          { x: 23.2, y: 27.6, name: 'Otage Sofia' }
        ],
        criminalSpawns: [
          { x: 24.8, y: 23.0 },
          { x: 28.8, y: 24.2 },
          { x: 25.4, y: 28.6 },
          { x: 29.2, y: 27.6 },
          { x: 31.8, y: 24.2 }
        ],
        heli: { startX: 10.0, startY: 7.5, hoverX: 26.5, hoverY: 15.6, exitX: 46.0, exitY: 2.0, heading: 0.35 },
        rappelTargets: [
          { x: 20.0, y: 15.4 },
          { x: 23.2, y: 15.4 },
          { x: 24.8, y: 16.8 },
          { x: 29.8, y: 15.4 },
          { x: 33.2, y: 15.4 }
        ],
        extractionZone: { x: 38.6, y: 46.6, radius: 2.8 },
        barricadeSlots: [
          { x: 23.0, y: 19.5, orient: 'H', exterior: true,  tiles: [{ x: 22, y: 19 }, { x: 23, y: 19 }] },
          { x: 31.0, y: 19.5, orient: 'H', exterior: true,  tiles: [{ x: 30, y: 19 }, { x: 31, y: 19 }] },
          { x: 20.5, y: 22.5, orient: 'V', exterior: true,  tiles: [{ x: 20, y: 22 }] },
          { x: 20.5, y: 28.5, orient: 'V', exterior: true,  tiles: [{ x: 20, y: 28 }] },
          { x: 34.5, y: 22.5, orient: 'V', exterior: true,  tiles: [{ x: 34, y: 22 }] },
          { x: 34.5, y: 28.5, orient: 'V', exterior: true,  tiles: [{ x: 34, y: 28 }] },
          { x: 25.0, y: 31.5, orient: 'H', exterior: true,  tiles: [{ x: 24, y: 31 }, { x: 25, y: 31 }] },
          { x: 31.0, y: 31.5, orient: 'H', exterior: true,  tiles: [{ x: 30, y: 31 }, { x: 31, y: 31 }] },
          { x: 27.5, y: 22.5, orient: 'V', exterior: false, tiles: [{ x: 27, y: 22 }] },
          { x: 27.5, y: 28.5, orient: 'V', exterior: false, tiles: [{ x: 27, y: 28 }] },
          { x: 23.5, y: 25.5, orient: 'H', exterior: false, tiles: [{ x: 23, y: 25 }] },
          { x: 31.5, y: 25.5, orient: 'H', exterior: false, tiles: [{ x: 31, y: 25 }] }
        ]
      },
      ambientRgba: null,
      hasHarborWest: false
    };
  }

  function buildPortCargo(h) {
    const { fillRect, addBuilding, addDoor, addWindow, addProp, addHidingSpot, addLight } = h;

    // Base béton portuaire intégrale
    fillRect(1, 1, 52, 52, T.CONCRETE);

    // === 1. VOIRIE PORTUAIRE (54x54) ===
    // Grande rocade sud (Police & RAID)
    fillRect(1, 45, 52, 51, T.ASPHALT);
    // Avenue portuaire est (Fourgon Criminel NE & Camion Insurgés)
    fillRect(48, 1, 52, 45, T.ASPHALT);
    // Voie de transit nord-est & tablier béton cour nord-est
    fillRect(38, 1, 52, 12, T.ASPHALT);
    fillRect(39, 2, 47, 11, T.CONCRETE);
    // Voies transversales centrales
    fillRect(16, 12, 47, 13, T.ASPHALT);
    fillRect(16, 33, 47, 34, T.ASPHALT);

    // === 2. ZONE A : BASSIN MARITIME & CARGO AMARRÉ (Ouest / NO, bId = 7) ===
    fillRect(1, 1, 11, 31, T.WATER);
    fillRect(11, 14, 15, 21, T.WATER);

    // Pont acier du cargo amarré
    fillRect(2, 6, 8, 25, T.METAL_DECK, 7);
    for (let x = 2; x <= 8; x++) {
      fillRect(x, 6, x, 6, T.LOW_WALL, 7);
      fillRect(x, 25, x, 25, T.LOW_WALL, 7);
    }
    for (let y = 6; y <= 25; y++) {
      fillRect(2, y, 2, y, T.LOW_WALL, 7);
      fillRect(8, y, 8, y, T.LOW_WALL, 7);
    }

    // Quais métalliques en bord d'eau
    fillRect(12, 2, 14, 13, T.METAL_DECK);
    fillRect(12, 22, 15, 32, T.METAL_DECK);

    // 2 passerelles d'embarquement + pont en bois sur la darse
    fillRect(8, 10, 12, 11, T.DOCK_PLANK);
    fillRect(8, 22, 12, 23, T.DOCK_PLANK);
    fillRect(13, 14, 14, 21, T.DOCK_PLANK);

    // Cabine passerelle du cargo
    addBuilding(3, 7, 7, 10, T.WALL_WAREHOUSE, T.METAL_DECK, 7);
    addDoor(5, 10, T.METAL_DECK);
    addDoor(6, 10, T.METAL_DECK);
    addWindow(4, 10);
    addProp(P.DESK, 5.5, 8.38, { radius: 0.36 });
    addProp(P.SERVER_RACK, 6.45, 8.38, { radius: 0.30 });
    addHidingSpot(P.LOCKER, 'Cabine capitaine', 4.38, 8.38, 4.8, 9.2, 0.32);

    // Conteneurs sur le pont du cargo
    fillRect(4, 14, 5, 16, T.WALL_CONTAINER, 7);
    fillRect(4, 20, 5, 21, T.WALL_CONTAINER, 7);
    addHidingSpot(P.CRATE, 'Cale avant', 6.8, 18.2, 5.8, 18.2, 0.38);
    addHidingSpot(P.LOCKER, 'Soute navire', 3.5, 23.8, 4.6, 23.4, 0.32);
    addProp(P.PALLET_STACK, 6.9, 15.2, { radius: 0.38 });
    addProp(P.BARREL, 6.9, 13.1, { radius: 0.26, color: '#991b1b' });
    addProp(P.BARREL, 3.6, 18.2, { radius: 0.26, color: '#334155' });
    addProp(P.MOORING_BITT, 7.5, 12.6, { radius: 0.16, solid: false });
    addProp(P.MOORING_BITT, 7.5, 19.6, { radius: 0.16, solid: false });

    // Bittes d'amarrage & équipement quai
    addProp(P.MOORING_BITT, 12.3, 4.5, { radius: 0.18, solid: false });
    addProp(P.MOORING_BITT, 12.3, 8.5, { radius: 0.18, solid: false });
    addProp(P.MOORING_BITT, 12.3, 13.4, { radius: 0.18, solid: false });
    addProp(P.MOORING_BITT, 12.3, 22.4, { radius: 0.18, solid: false });
    addProp(P.MOORING_BITT, 12.3, 25.0, { radius: 0.18, solid: false });
    addProp(P.MOORING_BITT, 12.3, 29.5, { radius: 0.18, solid: false });
    addProp(P.PALLET_STACK, 13.6, 5.5, { radius: 0.38 });
    addProp(P.CONCRETE_BARRIER, 15.2, 28.0, { radius: 0.42, facing: Math.PI * 0.5 });
    addProp(P.FORKLIFT, 14.5, 25.5, { radius: 0.50 });
    addHidingSpot(P.DUMPSTER, 'Benne du quai', 12.9, 28.5, 14.1, 28.5, 0.40);

    // === 3. ZONE B : TERMINAL DES DOUANES & HANGAR NORD (bId = 1) ===
    addBuilding(16, 2, 37, 11, T.WALL_WAREHOUSE, T.CONCRETE, 1);
    fillRect(26, 2, 26, 11, T.WALL_CONCRETE, 1);
    addDoor(26, 6, T.CONCRETE); addDoor(26, 7, T.CONCRETE);
    addDoor(19, 11, T.CONCRETE); addDoor(20, 11, T.CONCRETE);
    addDoor(31, 11, T.CONCRETE); addDoor(32, 11, T.CONCRETE);
    addDoor(16, 6, T.CONCRETE); addDoor(16, 7, T.CONCRETE);
    addDoor(37, 6, T.CONCRETE); addDoor(37, 7, T.CONCRETE);
    addWindow(22, 2); addWindow(23, 2); addWindow(30, 2); addWindow(31, 2);
    addWindow(23, 11); addWindow(28, 11);
    addProp(P.SHELF, 20.5, 3.2, { radius: 0.34 });
    addProp(P.SHELF, 22.5, 3.2, { radius: 0.34 });
    addProp(P.SHELF, 31.5, 3.2, { radius: 0.34 });
    addProp(P.SHELF, 33.5, 3.2, { radius: 0.34 });
    addProp(P.WORKBENCH, 29.0, 8.8, { radius: 0.38 });
    addProp(P.DESK, 21.0, 8.5, { radius: 0.36 });
    addProp(P.FORKLIFT, 34.4, 5.5, { radius: 0.50 });
    addProp(P.BARREL, 18.4, 8.9, { radius: 0.26, color: '#9a3412' });
    addProp(P.BARREL, 28.2, 5.3, { radius: 0.26, color: '#334155' });
    addProp(P.PALLET_STACK, 18.6, 5.2, { radius: 0.38 });
    addProp(P.PALLET_STACK, 30.5, 5.4, { radius: 0.38 });
    addProp(P.CONCRETE_BARRIER, 25.5, 14.2, { radius: 0.42, facing: 0 });
    addHidingSpot(P.LOCKER, 'Vestiaire douanes', 17.2, 3.2, 18.3, 3.9, 0.34);
    addHidingSpot(P.LOCKER, 'Archives transit', 24.8, 3.2, 23.7, 3.9, 0.34);
    addHidingSpot(P.CRATE, 'Palettes douanes', 27.6, 3.4, 28.9, 3.9, 0.40);
    addHidingSpot(P.LOCKER, 'Casier hangar nord', 35.8, 9.8, 34.7, 9.1, 0.34);

    // === 4. ZONE C : LABYRINTHE DE CONTENEURS CENTRAL ===
    fillRect(16, 22, 38, 23, T.METAL_DECK);
    fillRect(18, 15, 22, 16, T.WALL_CONTAINER);
    fillRect(25, 15, 26, 19, T.WALL_CONTAINER);
    fillRect(29, 15, 34, 16, T.WALL_CONTAINER);
    fillRect(18, 19, 21, 20, T.WALL_CONTAINER);
    fillRect(30, 19, 34, 20, T.WALL_CONTAINER);
    fillRect(18, 25, 19, 29, T.WALL_CONTAINER);
    fillRect(22, 25, 26, 26, T.WALL_CONTAINER);
    fillRect(29, 25, 33, 26, T.WALL_CONTAINER);
    fillRect(23, 29, 27, 30, T.WALL_CONTAINER);
    fillRect(31, 29, 35, 30, T.WALL_CONTAINER);

    addProp(P.FORKLIFT, 23.4, 22.6, { radius: 0.48 });
    addProp(P.FORKLIFT, 35.8, 22.6, { radius: 0.48 });
    addProp(P.PALLET_STACK, 22.8, 18.2, { radius: 0.38 });
    addProp(P.PALLET_STACK, 32.6, 22.8, { radius: 0.38 });
    addProp(P.BARREL, 28.0, 18.0, { radius: 0.26, color: '#991b1b' });
    addProp(P.BARREL, 21.0, 25.4, { radius: 0.26, color: '#9a3412' });
    addProp(P.BARREL, 34.8, 25.4, { radius: 0.26, color: '#334155' });
    addHidingSpot(P.LOCKER, 'Armoire portique', 16.8, 22.0, 17.9, 22.0, 0.34);
    addHidingSpot(P.CRATE, 'Caisse cargo centre', 27.8, 22.2, 26.7, 22.2, 0.38);
    addHidingSpot(P.DUMPSTER, 'Benne conteneurs', 21.0, 28.2, 21.0, 27.1, 0.40);
    addHidingSpot(P.CRATE, 'Stock palettes sud', 29.2, 29.8, 29.2, 28.5, 0.38);
    addHidingSpot(P.LOCKER, 'Poste pointage', 36.6, 17.8, 35.4, 17.8, 0.34);

    // === 5. ZONE D : TOUR DE CONTRÔLE MARITIME & SÉCURITÉ (bId = 2) ===
    addBuilding(39, 14, 47, 24, T.WALL_CONCRETE, T.WOOD_FLOOR, 2);
    fillRect(39, 19, 47, 19, T.WALL_CONCRETE, 2);
    addDoor(43, 19, T.WOOD_FLOOR);
    addDoor(39, 16, T.WOOD_FLOOR); addDoor(39, 21, T.WOOD_FLOOR);
    addDoor(43, 14, T.WOOD_FLOOR); addDoor(44, 14, T.WOOD_FLOOR);
    addDoor(43, 24, T.WOOD_FLOOR); addDoor(44, 24, T.WOOD_FLOOR);
    addDoor(47, 16, T.WOOD_FLOOR); addDoor(47, 21, T.WOOD_FLOOR);
    addWindow(39, 15); addWindow(39, 22);
    addWindow(41, 14); addWindow(46, 14);
    addWindow(41, 24); addWindow(46, 24);
    addProp(P.SERVER_RACK, 45.8, 20.6, { radius: 0.32 });
    addProp(P.SERVER_RACK, 45.8, 21.7, { radius: 0.32 });
    addProp(P.DESK, 42.0, 16.5, { radius: 0.36 });
    addProp(P.TRASH_BIN, 41.2, 17.8, { radius: 0.18 });
    addProp(P.SOFA, 41.2, 22.4, { radius: 0.40, color: '#1e3a5f' });
    addHidingSpot(P.LOCKER, 'Vestiaire capitainerie', 40.2, 15.2, 41.2, 16.0, 0.34);
    addHidingSpot(P.LOCKER, 'Local radio', 45.8, 15.2, 44.8, 16.0, 0.34);
    addHidingSpot(P.LOCKER, 'Salle serveurs port', 45.8, 23.0, 44.6, 22.6, 0.34);

    // === 6. ZONE E : CALE SÈCHE & HANGAR RÉPARATION NAVALE (bId = 3) ===
    addBuilding(2, 33, 15, 43, T.WALL_WAREHOUSE, T.CONCRETE, 3);
    addDoor(7, 33, T.CONCRETE); addDoor(8, 33, T.CONCRETE);
    addDoor(15, 37, T.CONCRETE); addDoor(15, 38, T.CONCRETE);
    addDoor(7, 43, T.CONCRETE); addDoor(8, 43, T.CONCRETE);
    addWindow(4, 33); addWindow(12, 33); addWindow(2, 37); addWindow(2, 38);
    addProp(P.WORKBENCH, 5.0, 38.0, { radius: 0.38 });
    addProp(P.WORKBENCH, 11.5, 38.0, { radius: 0.38 });
    addProp(P.SHELF, 10.0, 41.8, { radius: 0.34 });
    addProp(P.BARREL, 13.2, 41.2, { radius: 0.26, color: '#334155' });
    addProp(P.BARREL, 13.5, 40.2, { radius: 0.26, color: '#7f1d1d' });
    addProp(P.FORKLIFT, 8.2, 36.2, { radius: 0.48 });
    addProp(P.PALLET_STACK, 6.5, 41.2, { radius: 0.38 });
    addProp(P.PALLET_STACK, 12.6, 39.2, { radius: 0.38 });
    addHidingSpot(P.LOCKER, 'Vestiaire cale sèche', 3.2, 34.4, 4.3, 35.1, 0.34);
    addHidingSpot(P.CRATE, 'Caisse moteurs', 13.6, 34.4, 12.5, 35.1, 0.40);
    addHidingSpot(P.LOCKER, 'Armoire outillage', 3.2, 41.8, 4.3, 41.1, 0.34);

    // === 7. ZONE F : TRANSIT SUD, POSTE CONTRÔLE & BERGE (bId = 4) ===
    addBuilding(28, 36, 34, 41, T.WALL_CONCRETE, T.CONCRETE, 4);
    addDoor(31, 36, T.CONCRETE); addDoor(31, 41, T.CONCRETE);
    addDoor(28, 38, T.CONCRETE); addDoor(34, 38, T.CONCRETE);
    addProp(P.DESK, 32.6, 39.8, { radius: 0.36 });
    addProp(P.TRASH_BIN, 33.4, 37.2, { radius: 0.18 });
    addProp(P.CONCRETE_BARRIER, 26.4, 38.6, { radius: 0.42, facing: Math.PI * 0.5 });
    addProp(P.CONCRETE_BARRIER, 36.6, 38.6, { radius: 0.42, facing: Math.PI * 0.5 });
    addHidingSpot(P.LOCKER, 'Poste sécurité sud', 29.2, 40.0, 30.3, 39.4, 0.34);

    fillRect(18, 41, 25, 43, T.GRASS);
    fillRect(37, 41, 44, 43, T.GRASS);
    addProp(P.TREE, 18.6, 41.4, { radius: 0.28 });
    addProp(P.TREE, 25.0, 41.4, { radius: 0.28 });
    addProp(P.TREE, 37.8, 41.4, { radius: 0.28 });
    addProp(P.TREE, 43.8, 41.4, { radius: 0.28 });
    addHidingSpot(P.BUSH, 'Roseaux sud-ouest', 20.2, 42.3, 20.2, 42.3, 0.45);
    addHidingSpot(P.BUSH, 'Fourré du port', 23.6, 42.3, 23.6, 42.3, 0.45);
    addHidingSpot(P.BUSH, 'Buisson périmètre', 40.5, 42.3, 40.5, 42.3, 0.45);

    addHidingSpot(P.VAN_HIDE, 'Fourgon frigorifique', 21.5, 37.5, 23.1, 37.5, 0.85);
    addHidingSpot(P.VAN_HIDE, 'Camionnette portuaire', 41.2, 37.2, 39.6, 37.2, 0.85);
    addHidingSpot(P.DUMPSTER, 'Benne transit', 36.8, 36.2, 36.8, 37.3, 0.40);
    addProp(P.SANDBAG, 46.8, 27.0, { radius: 0.34 });
    addProp(P.SANDBAG, 46.8, 31.2, { radius: 0.34 });
    addProp(P.BARRICADE, 48.8, 26.2, { radius: 0.40 });
    addProp(P.BARRICADE, 48.8, 32.0, { radius: 0.40 });
    addProp(P.CONCRETE_BARRIER, 45.0, 26.8, { radius: 0.42, facing: 0 });
    // Mâts projecteurs portuaires (éclairage haut de zone)
    addProp(P.LIGHT_TOWER, 15.2, 13.4, { radius: 0.32 });
    addProp(P.LIGHT_TOWER, 37.4, 14.4, { radius: 0.32 });
    addProp(P.LIGHT_TOWER, 46.6, 25.6, { radius: 0.32 });
    addProp(P.LIGHT_TOWER, 16.4, 43.4, { radius: 0.32 });
    addProp(P.LIGHT_TOWER, 26.5, 35.6, { radius: 0.32 });

    // Bornes & bouches incendie portuaires
    const bollards = [
      [15.5, 11.6], [38.4, 11.6], [15.6, 44.5], [38.4, 44.5],
      [46.8, 11.6], [47.4, 35.3]
    ];
    for (let i = 0; i < bollards.length; i++) {
      addProp(P.BOLLARD, bollards[i][0], bollards[i][1], { radius: 0.14, solid: false });
    }
    addProp(P.HYDRANT, 37.8, 35.6, { radius: 0.16, solid: false });
    addProp(P.HYDRANT, 16.4, 44.4, { radius: 0.16, solid: false });

    // Véhicules civils garés (100% sur asphalte, hors trajectoires)
    addProp(P.CAR, 22.0, 12.9, { radius: 0.70, color: '#334155', facing: 0 });
    addProp(P.CAR, 34.0, 12.9, { radius: 0.70, color: '#1e3a5f', facing: 0 });
    addProp(P.CAR, 42.5, 33.8, { radius: 0.70, color: '#7f1d1d', facing: 0 });
    addProp(P.CAR, 26.0, 33.8, { radius: 0.70, color: '#475569', facing: 0 });

    // === 8. ZONE G : COUR NORD-EST CRIMINELS & VÉHICULES (bId = 5) ===
    addBuilding(39, 2, 44, 6, T.WALL_CONCRETE, T.CONCRETE, 5);
    addDoor(41, 6, T.CONCRETE); addDoor(42, 6, T.CONCRETE);
    addDoor(44, 4, T.CONCRETE);
    addProp(P.DESK, 42.6, 3.2, { radius: 0.36 });
    addProp(P.TRASH_BIN, 43.2, 5.0, { radius: 0.18 });
    addHidingSpot(P.LOCKER, 'Casier porte nord', 40.36, 3.36, 41.2, 4.1, 0.34);

    const criminalVan = initVehicle(addProp(P.CRIMINAL_VAN, 47.2, 5.2, { radius: 0.9, solid: true }), 47.2, 5.2, -1.95);
    const policeCar1 = initVehicle(addProp(P.POLICE_CAR, 17.2, 48.6, { radius: 0.92, solid: true, active: false }), 17.2, 48.6, -0.38);
    const policeCar2 = initVehicle(addProp(P.POLICE_CAR, 22.8, 48.8, { radius: 0.92, solid: true, active: false }), 22.8, 48.8, -0.24);
    const insurgentTruck = initVehicle(addProp(P.INSURGENT_TRUCK, 50.6, 29.2, { radius: 0.98, solid: true, active: false }), 50.6, 29.2, -2.15);
    const raidVan = initVehicle(addProp(P.RAID_VAN, 39.8, 48.4, { radius: 1.05, solid: true, active: false }), 39.8, 48.4, 3.63);
    const policeBarricades = [
      addProp(P.BARRICADE, 15.2, 46.2, { radius: 0.38, active: false }),
      addProp(P.BARRICADE, 25.0, 46.2, { radius: 0.38, active: false })
    ];

    // === 9. ÉCLAIRAGE PORTUAIRE SODIUM / CYAN ===
    const lightCoords = [
      [12.4, 5.2], [12.4, 11.4], [12.4, 24.4], [12.4, 30.8],
      [16.4, 14.3], [27.5, 14.3], [38.2, 14.3], [47.4, 11.4],
      [17.2, 22.8], [28.0, 22.8], [37.4, 22.8],
      [15.5, 32.3], [27.0, 35.3], [38.2, 35.3], [47.4, 28.4],
      [10.0, 44.5], [20.0, 44.5], [31.5, 44.5], [42.0, 44.5], [47.4, 44.5],
      [5.5, 12.0], [45.2, 7.2]
    ];
    for (let i = 0; i < lightCoords.length; i++) addLight(lightCoords[i][0], lightCoords[i][1]);

    const interiorLights = [
      { x: 5.5, y: 8.8, r: 135, color: 'rgba(186, 230, 253, 0.24)', warmth: 'cool' },
      { x: 6.2, y: 18.2, r: 140, color: 'rgba(253, 200, 118, 0.22)', warmth: 'warm' },
      { x: 21.0, y: 6.5, r: 175, color: 'rgba(186, 230, 253, 0.25)', warmth: 'cool' },
      { x: 31.8, y: 6.5, r: 175, color: 'rgba(186, 230, 253, 0.24)', warmth: 'cool' },
      { x: 27.6, y: 22.6, r: 165, color: 'rgba(253, 200, 118, 0.22)', warmth: 'warm' },
      { x: 43.0, y: 16.5, r: 145, color: 'rgba(253, 198, 118, 0.24)', warmth: 'warm' },
      { x: 43.4, y: 22.0, r: 145, color: 'rgba(96, 165, 250, 0.26)', warmth: 'cool' },
      { x: 8.6, y: 38.0, r: 180, color: 'rgba(186, 230, 253, 0.24)', warmth: 'cool' },
      { x: 31.0, y: 38.5, r: 135, color: 'rgba(253, 224, 140, 0.24)', warmth: 'warm' },
      { x: 41.8, y: 4.4, r: 125, color: 'rgba(251, 146, 60, 0.22)', warmth: 'warm' },
      { x: 13.5, y: 17.5, r: 135, color: 'rgba(125, 211, 252, 0.22)', warmth: 'cool' },
      { x: 22.5, y: 40.5, r: 135, color: 'rgba(253, 210, 128, 0.20)', warmth: 'warm' },
      // Halos des mâts projecteurs portuaires
      { x: 15.2, y: 13.4, r: 185, color: 'rgba(224, 242, 254, 0.22)', warmth: 'cool' },
      { x: 37.4, y: 14.4, r: 185, color: 'rgba(224, 242, 254, 0.22)', warmth: 'cool' },
      { x: 46.6, y: 25.6, r: 185, color: 'rgba(224, 242, 254, 0.22)', warmth: 'cool' },
      { x: 16.4, y: 43.4, r: 185, color: 'rgba(224, 242, 254, 0.22)', warmth: 'cool' },
      { x: 26.5, y: 35.6, r: 185, color: 'rgba(224, 242, 254, 0.22)', warmth: 'cool' }
    ];

    // === 10. POINTS D'APPARITION & PATROUILLE (54x54) ===
    const spawns = {
      SURVIVOR: [
        { x: 5.5, y: 12.0 }, { x: 6.2, y: 23.0 }, { x: 13.5, y: 17.5 },
        { x: 21.5, y: 6.4 }, { x: 31.5, y: 6.4 }, { x: 24.0, y: 17.5 },
        { x: 28.0, y: 23.0 }, { x: 36.2, y: 28.0 }, { x: 42.5, y: 17.6 },
        { x: 42.5, y: 21.8 }, { x: 8.5, y: 39.8 }, { x: 25.0, y: 38.2 }
      ],
      CRIMINAL: [
        { x: 44.2, y: 8.8 }, { x: 46.2, y: 9.2 }, { x: 41.8, y: 9.4 },
        { x: 48.2, y: 8.4 }
      ],
      POLICE: [
        { x: 16.5, y: 46.2 }, { x: 18.8, y: 46.4 }, { x: 21.2, y: 46.4 },
        { x: 23.4, y: 46.2 }, { x: 14.2, y: 47.8 }, { x: 20.0, y: 47.6 }
      ],
      INSURGENT: [
        { x: 50.2, y: 26.5 }, { x: 50.2, y: 28.0 }, { x: 49.0, y: 29.2 },
        { x: 50.2, y: 30.8 }, { x: 50.2, y: 32.0 }
      ],
      RAID: [
        { x: 37.2, y: 46.4 }, { x: 39.4, y: 46.2 }, { x: 41.6, y: 46.4 },
        { x: 43.6, y: 46.6 }, { x: 36.2, y: 47.8 }, { x: 42.2, y: 48.0 }
      ]
    };

    const waypoints = [
      { x: 5.5, y: 12.2 }, { x: 6.2, y: 22.8 }, { x: 10.5, y: 10.8 },
      { x: 10.5, y: 22.8 }, { x: 13.8, y: 17.5 }, { x: 13.8, y: 26.8 },
      { x: 21.5, y: 6.5 }, { x: 31.5, y: 6.5 }, { x: 44.5, y: 9.0 },
      { x: 19.5, y: 13.0 }, { x: 35.5, y: 13.0 }, { x: 23.8, y: 17.6 },
      { x: 28.0, y: 16.8 }, { x: 21.0, y: 22.8 }, { x: 28.2, y: 22.8 },
      { x: 34.4, y: 22.8 }, { x: 21.0, y: 31.2 }, { x: 29.0, y: 27.8 },
      { x: 36.5, y: 28.0 }, { x: 42.8, y: 17.6 }, { x: 42.8, y: 22.0 },
      { x: 8.5, y: 40.0 }, { x: 25.0, y: 38.2 }, { x: 20.0, y: 46.2 },
      { x: 39.5, y: 46.2 }
    ];

    const cinematics = {
      criminalVan: {
        startX: 50.4, startY: 20.6,
        midX: 50.0, midY: 10.8,
        ctrlX: 49.6, ctrlY: 6.8,
        headingStart: -Math.PI * 0.5,
        headingPeak: -2.08,
        stageTargets: [
          { x: 45.8, y: 7.8 }, { x: 48.0, y: 7.6 },
          { x: 44.2, y: 8.6 }, { x: 47.0, y: 9.0 }
        ],
        dialogues: [
          'Corbeau : Préparez vos armes, on longe les quais du Terminal Portuaire…',
          'Vautour : Accrochez-vous, drift devant la porte nord des conteneurs !',
          'Chacal : Portes ouvertes ! On investit les quais !',
          'Équipage : En formation près des douanes… La traque démarre !'
        ]
      },
      arrivals: {
        POLICE: {
          routes: [
            { sx: 3.2, sy: 48.2, mx: 13.5, my: 48.4, cx: 15.6, cy: 48.2, hStart: 0, hPeak: -0.52, hEnd: -0.38 },
            { sx: 8.2, sy: 49.6, mx: 18.6, my: 49.4, cx: 21.0, cy: 49.2, hStart: 0, hPeak: -0.40, hEnd: -0.24 }
          ],
          targets: [
            { x: 16.5, y: 46.2 }, { x: 18.8, y: 46.4 }, { x: 21.2, y: 46.4 },
            { x: 23.4, y: 46.2 }, { x: 14.2, y: 47.8 }, { x: 20.0, y: 47.6 }
          ],
          dialogues: [
            'Brigade : Sirènes actives, on boucle la rocade sud du port !',
            'Unité 2 : Frein à main ! On barre la sortie du terminal !',
            'Chef : Portières ouvertes ! Tout le monde en position !',
            'Police Nationale : Sécurisez les quais et la zone conteneurs !'
          ]
        },
        INSURGENT: {
          routes: [
            { sx: 50.6, sy: 42.5, mx: 50.6, my: 34.0, cx: 50.8, cy: 30.8, hStart: -Math.PI * 0.5, hPeak: -2.32, hEnd: -2.15 }
          ],
          targets: [
            { x: 48.6, y: 27.6 }, { x: 48.6, y: 29.8 }, { x: 49.4, y: 31.6 },
            { x: 50.2, y: 32.8 }, { x: 48.8, y: 25.4 }
          ],
          smokeSpots: [{ x: 48.8, y: 27.4 }, { x: 48.8, y: 30.8 }],
          dialogues: [
            'Escouade : On force la barrière est du Terminal Portuaire !',
            'Conducteur : Drift sous la tour de contrôle ! Fumigènes prêts !',
            'Chef : Portes arrière ouvertes ! Couverture fumigène !',
            'Insurgés : En position ! Soutien aux Criminels sur les docks !'
          ]
        },
        RAID: {
          routes: [
            { sx: 51.2, sy: 49.0, mx: 43.8, my: 48.8, cx: 41.2, cy: 48.9, hStart: Math.PI, hPeak: 3.78, hEnd: 3.63 }
          ],
          targets: [
            { x: 37.4, y: 46.4 }, { x: 39.6, y: 46.2 }, { x: 41.8, y: 46.4 },
            { x: 43.6, y: 46.8 }, { x: 36.2, y: 47.8 }, { x: 42.2, y: 48.0 }
          ],
          dialogues: [
            'Commandant : Blindé RAID en approche rapide sud-est du port !',
            'Pilote : Freins pneumatiques ! On verrouille l\'accès aux quais !',
            'Équipe : Portes blindées ouvertes ! Lasers actifs !',
            'RAID : Unité d\'élite déployée ! Fouillez les conteneurs !'
          ]
        }
      }
    };

    return {
      spawns: spawns,
      waypoints: waypoints,
      interiorLights: interiorLights,
      policeCar1: policeCar1,
      policeCar2: policeCar2,
      insurgentTruck: insurgentTruck,
      raidVan: raidVan,
      criminalVan: criminalVan,
      policeBarricades: policeBarricades,
      cinematics: cinematics,
      siege: {
        strongholdBounds: { x1: 17, y1: 3, x2: 36, y2: 10 },
        hostages: [
          { x: 20.6, y: 6.4, name: 'Otage Nadia' },
          { x: 24.4, y: 8.4, name: 'Otage Julien' },
          { x: 31.6, y: 6.8, name: 'Otage Élise' }
        ],
        criminalSpawns: [
          { x: 18.8, y: 7.4 },
          { x: 23.8, y: 5.6 },
          { x: 22.8, y: 9.2 },
          { x: 28.8, y: 6.8 },
          { x: 33.2, y: 8.0 }
        ],
        heli: { startX: 11.0, startY: 24.0, hoverX: 27.5, hoverY: 14.2, exitX: 48.0, exitY: 3.0, heading: -0.42 },
        rappelTargets: [
          { x: 18.2, y: 14.2 },
          { x: 23.4, y: 14.2 },
          { x: 27.6, y: 14.2 },
          { x: 31.0, y: 14.2 },
          { x: 35.8, y: 14.2 }
        ],
        extractionZone: { x: 38.6, y: 46.6, radius: 2.8 },
        barricadeSlots: [
          { x: 20.0, y: 11.5, orient: 'H', exterior: true,  tiles: [{ x: 19, y: 11 }, { x: 20, y: 11 }] },
          { x: 32.0, y: 11.5, orient: 'H', exterior: true,  tiles: [{ x: 31, y: 11 }, { x: 32, y: 11 }] },
          { x: 16.5, y: 7.0,  orient: 'V', exterior: true,  tiles: [{ x: 16, y: 6 },  { x: 16, y: 7 }] },
          { x: 37.5, y: 7.0,  orient: 'V', exterior: true,  tiles: [{ x: 37, y: 6 },  { x: 37, y: 7 }] },
          { x: 26.5, y: 7.0,  orient: 'V', exterior: false, tiles: [{ x: 26, y: 6 },  { x: 26, y: 7 }] }
        ]
      },
      ambientRgba: 'rgba(4, 13, 20,',
      hasHarborWest: true
    };
  }

  function createMap(requestedMapId) {
    const mapId = (requestedMapId && MAPS[requestedMapId]) ? requestedMapId : pickRandomMapId();
    const mapInfo = MAPS[mapId];
    const tiles = [];
    const buildingIds = [];
    for (let y = 0; y < SIZE; y++) {
      const row = [];
      const bRow = [];
      for (let x = 0; x < SIZE; x++) {
        row.push(T.SIDEWALK);
        bRow.push(0);
      }
      tiles.push(row);
      buildingIds.push(bRow);
    }

    const props = [];
    const hidingSpots = [];
    const streetlights = [];
    const decals = [];
    const corpses = [];
    const wallBlood = [];
    const wallBloodByTile = Object.create(null);
    let staticSolidGrid = null;
    let dynamicSolidProps = null;
    let nextSpotId = 1;

    function rebuildCollisionGrid() {
      staticSolidGrid = new Array(GRID_DIM * GRID_DIM);
      dynamicSolidProps = [];
      for (let i = 0; i < props.length; i++) {
        const p = props[i];
        if (p.type === P.CRIMINAL_VAN || p.type === P.POLICE_CAR || p.type === P.INSURGENT_TRUCK || p.type === P.RAID_VAN) {
          dynamicSolidProps.push(p);
          continue;
        }
        if (!p.solid) continue;
        const cx = Math.max(0, Math.min(GRID_DIM - 1, Math.floor(p.x / GRID_CELL)));
        const cy = Math.max(0, Math.min(GRID_DIM - 1, Math.floor(p.y / GRID_CELL)));
        const idx = cy * GRID_DIM + cx;
        let bucket = staticSolidGrid[idx];
        if (!bucket) {
          bucket = [];
          staticSolidGrid[idx] = bucket;
        }
        bucket.push(p);
      }
    }

    function inBounds(x, y) {
      return x >= 0 && y >= 0 && x < SIZE && y < SIZE;
    }

    function fillRect(x1, y1, x2, y2, tile, bId) {
      for (let y = y1; y <= y2; y++) {
        for (let x = x1; x <= x2; x++) {
          if (inBounds(x, y)) {
            tiles[y][x] = tile;
            if (bId !== undefined) buildingIds[y][x] = bId;
          }
        }
      }
    }

    function addBuilding(x1, y1, x2, y2, wallTile, floorTile, bId) {
      fillRect(x1, y1, x2, y2, floorTile, bId);
      for (let x = x1; x <= x2; x++) {
        tiles[y1][x] = wallTile;
        tiles[y2][x] = wallTile;
        buildingIds[y1][x] = bId;
        buildingIds[y2][x] = bId;
      }
      for (let y = y1; y <= y2; y++) {
        tiles[y][x1] = wallTile;
        tiles[y][x2] = wallTile;
        buildingIds[y][x1] = bId;
        buildingIds[y][x2] = bId;
      }
    }

    function addDoor(x, y, floorTile) {
      if (inBounds(x, y)) tiles[y][x] = floorTile !== undefined ? floorTile : T.DOOR_OPEN;
    }

    function addWindow(x, y) {
      if (inBounds(x, y)) tiles[y][x] = T.WINDOW;
    }

    function addProp(type, x, y, opts) {
      const o = opts || {};
      const prop = {
        type: type,
        x: x,
        y: y,
        radius: o.radius !== undefined ? o.radius : 0.42,
        solid: o.solid !== undefined ? o.solid : true,
        facing: o.facing || 0,
        color: o.color || null,
        label: o.label || null,
        text: o.text || o.label || null,
        neonColor: o.neonColor || o.color || null,
        active: o.active !== undefined ? o.active : true,
        hidingSpotId: null
      };
      props.push(prop);
      staticSolidGrid = null;
      return prop;
    }

    function addHidingSpot(type, label, x, y, enterX, enterY, radius) {
      const prop = addProp(type, x, y, {
        radius: radius || 0.38,
        solid: type !== P.BUSH,
        label: label
      });
      const spot = {
        id: nextSpotId++,
        type: type,
        label: label,
        x: x,
        y: y,
        enterX: enterX,
        enterY: enterY,
        occupantId: null,
        searchedById: null,
        cooldown: 0,
        prop: prop
      };
      prop.hidingSpotId = spot.id;
      hidingSpots.push(spot);
      return spot;
    }

    function addLight(x, y) {
      streetlights.push({ x: x, y: y });
      addProp(P.STREETLIGHT, x, y, { radius: 0.16, solid: false });
    }

    const builders = {
      fillRect: fillRect,
      addBuilding: addBuilding,
      addDoor: addDoor,
      addWindow: addWindow,
      addProp: addProp,
      addHidingSpot: addHidingSpot,
      addLight: addLight
    };

    const built = mapId === 'PORT_CARGO' ? buildPortCargo(builders) : buildSaintMartin(builders);

    // Bordure périmétrique commune
    for (let i = 0; i < SIZE; i++) {
      tiles[0][i] = T.WALL_CONCRETE;
      tiles[SIZE - 1][i] = T.WALL_CONCRETE;
      tiles[i][0] = T.WALL_CONCRETE;
      tiles[i][SIZE - 1] = T.WALL_CONCRETE;
    }

    function isWallTile(t) {
      return t === T.WALL_BRICK || t === T.WALL_WAREHOUSE || t === T.WALL_CONCRETE || t === T.WALL_CONTAINER;
    }

    const barricadeTileMap = new Array(SIZE * SIZE).fill(null);

    function setBarricadeTiles(bar, active) {
      if (!bar || !bar.tiles) return;
      for (let i = 0; i < bar.tiles.length; i++) {
        const t = bar.tiles[i];
        if (inBounds(t.x, t.y)) barricadeTileMap[t.y * SIZE + t.x] = active ? bar : null;
      }
    }

    function getBarricadeAtTile(tx, ty) {
      return inBounds(tx, ty) ? barricadeTileMap[ty * SIZE + tx] : null;
    }

    function isSolidTile(t) {
      return isWallTile(t) || t === T.WINDOW || t === T.LOW_WALL || t === T.WATER;
    }

    function getTile(tx, ty) {
      if (!inBounds(tx, ty)) return T.WALL_CONCRETE;
      return tiles[ty][tx];
    }

    function getBuildingAt(tx, ty) {
      if (!inBounds(tx, ty)) return 0;
      return buildingIds[ty][tx];
    }

    function isWalkable(wx, wy, radius) {
      const r = radius !== undefined ? radius : 0.28;
      if (wx - r < 1 || wy - r < 1 || wx + r > SIZE - 1 || wy + r > SIZE - 1) return false;
      const minX = Math.floor(wx - r);
      const maxX = Math.floor(wx + r);
      const minY = Math.floor(wy - r);
      const maxY = Math.floor(wy + r);
      for (let ty = minY; ty <= maxY; ty++) {
        for (let tx = minX; tx <= maxX; tx++) {
          if (isSolidTile(getTile(tx, ty)) || barricadeTileMap[ty * SIZE + tx]) {
            const cx = Math.max(tx, Math.min(wx, tx + 1));
            const cy = Math.max(ty, Math.min(wy, ty + 1));
            const dx = wx - cx;
            const dy = wy - cy;
            if (dx * dx + dy * dy < r * r) return false;
          }
        }
      }
      if (!staticSolidGrid) rebuildCollisionGrid();
      const pad = r + 1.0;
      const gMinX = Math.max(0, Math.floor((wx - pad) / GRID_CELL));
      const gMaxX = Math.min(GRID_DIM - 1, Math.floor((wx + pad) / GRID_CELL));
      const gMinY = Math.max(0, Math.floor((wy - pad) / GRID_CELL));
      const gMaxY = Math.min(GRID_DIM - 1, Math.floor((wy + pad) / GRID_CELL));
      for (let gy = gMinY; gy <= gMaxY; gy++) {
        const rowOff = gy * GRID_DIM;
        for (let gx = gMinX; gx <= gMaxX; gx++) {
          const bucket = staticSolidGrid[rowOff + gx];
          if (!bucket) continue;
          for (let i = 0; i < bucket.length; i++) {
            const p = bucket[i];
            if (!p.solid || !p.active) continue;
            const dx = wx - p.x;
            const dy = wy - p.y;
            const minDist = r + p.radius;
            if (dx * dx + dy * dy < minDist * minDist) return false;
          }
        }
      }
      for (let i = 0; i < dynamicSolidProps.length; i++) {
        const p = dynamicSolidProps[i];
        if (!p.solid || !p.active) continue;
        const dx = wx - p.x;
        const dy = wy - p.y;
        const minDist = r + p.radius;
        if (dx * dx + dy * dy < minDist * minDist) return false;
      }
      return true;
    }

    function findSafeSpawn(x, y, radius) {
      const r = (radius !== undefined ? radius : 0.27) + 0.08;
      if (isWalkable(x, y, r)) return { x: x, y: y };
      for (let dist = 0.25; dist <= 3.0; dist += 0.25) {
        const steps = 12;
        for (let i = 0; i < steps; i++) {
          const a = (i / steps) * Math.PI * 2;
          const nx = x + Math.cos(a) * dist;
          const ny = y + Math.sin(a) * dist;
          if (isWalkable(nx, ny, r)) return { x: nx, y: ny };
        }
      }
      return { x: x, y: y };
    }

    function blocksSight(tx, ty) {
      return isWallTile(getTile(tx, ty)) || !!getBarricadeAtTile(tx, ty);
    }

    function blocksBullets(tx, ty, targetCrouched) {
      const t = getTile(tx, ty);
      if (isWallTile(t) || !!getBarricadeAtTile(tx, ty)) return true;
      if (t === T.LOW_WALL && targetCrouched) return true;
      return false;
    }

    function hasLineOfSight(x1, y1, x2, y2, smokes) {
      const dx = x2 - x1;
      const dy = y2 - y1;
      const dist = Math.hypot(dx, dy);
      if (dist < 0.05) return true;
      const steps = Math.ceil(dist * 5);
      const sx = dx / steps;
      const sy = dy / steps;
      let cx = x1;
      let cy = y1;
      const smokeCount = smokes ? smokes.length : 0;
      for (let i = 1; i < steps; i++) {
        cx += sx;
        cy += sy;
        if (blocksSight(Math.floor(cx), Math.floor(cy))) return false;
        if (smokeCount > 0) {
          for (let s = 0; s < smokeCount; s++) {
            const sm = smokes[s];
            const dxs = cx - sm.x;
            const dys = cy - sm.y;
            if (dxs * dxs + dys * dys < sm.radius * sm.radius) return false;
          }
        }
      }
      return true;
    }

    function isTileNavigable(tx, ty) {
      if (tx < 1 || ty < 1 || tx >= SIZE - 1 || ty >= SIZE - 1) return false;
      return !isSolidTile(getTile(tx, ty));
    }

    function findPath(sx, sy, gx, gy) {
      const startX = Math.max(1, Math.min(SIZE - 2, Math.floor(sx)));
      const startY = Math.max(1, Math.min(SIZE - 2, Math.floor(sy)));
      let goalX = Math.max(1, Math.min(SIZE - 2, Math.floor(gx)));
      let goalY = Math.max(1, Math.min(SIZE - 2, Math.floor(gy)));

      if (!isTileNavigable(goalX, goalY)) {
        let found = false;
        for (let r = 1; r <= 2 && !found; r++) {
          for (let dy = -r; dy <= r && !found; dy++) {
            for (let dx = -r; dx <= r && !found; dx++) {
              if (isTileNavigable(goalX + dx, goalY + dy)) {
                goalX += dx; goalY += dy; found = true;
              }
            }
          }
        }
        if (!found) return [];
      }

      if (startX === goalX && startY === goalY) return [{ x: gx, y: gy }];

      pfStamp = (pfStamp + 1) | 0;
      if (pfStamp === 0) {
        pfClosedStamp.fill(0);
        pfOpenStamp.fill(0);
        pfStamp = 1;
      }
      const stamp = pfStamp;
      const startK = startY * SIZE + startX;
      const goalK = goalY * SIZE + goalX;
      heapSize = 0;
      pfGScore[startK] = 0;
      pfCameFrom[startK] = -1;
      pfOpenStamp[startK] = stamp;
      const startH = Math.hypot(goalX - startX, goalY - startY);
      heapPush(startK, startH);

      let expansions = 0;
      const maxExpansions = 720;
      let bestK = startK;
      let bestH = startH;

      while (heapSize > 0 && expansions < maxExpansions) {
        const ck = heapPop();
        if (pfClosedStamp[ck] === stamp) continue;
        pfClosedStamp[ck] = stamp;
        expansions++;

        const cx = ck % SIZE;
        const cy = (ck / SIZE) | 0;
        const h = Math.hypot(goalX - cx, goalY - cy);
        if (h < bestH) { bestH = h; bestK = ck; }
        if (ck === goalK) { bestK = ck; break; }

        const currG = pfGScore[ck];
        for (let d = 0; d < 8; d++) {
          const dir = PF_DIRS[d];
          const nx = cx + dir[0];
          const ny = cy + dir[1];
          if (nx < 1 || ny < 1 || nx >= SIZE - 1 || ny >= SIZE - 1) continue;
          if (isSolidTile(tiles[ny][nx])) continue;
          if (dir[0] !== 0 && dir[1] !== 0) {
            if (isSolidTile(tiles[cy][nx]) || isSolidTile(tiles[ny][cx])) continue;
          }
          const nk = ny * SIZE + nx;
          if (pfClosedStamp[nk] === stamp) continue;
          const barPen = barricadeTileMap[ny * SIZE + nx] ? 5.5 : 0;
          const tg = currG + dir[2] + barPen;
          if (pfOpenStamp[nk] !== stamp || tg < pfGScore[nk]) {
            pfOpenStamp[nk] = stamp;
            pfGScore[nk] = tg;
            pfCameFrom[nk] = ck;
            if (heapSize < 1023) {
              heapPush(nk, tg + Math.hypot(goalX - nx, goalY - ny));
            }
          }
        }
      }

      const path = [];
      let currK = bestK;
      let guard = 0;
      while (currK !== -1 && currK !== startK && guard < 180) {
        path.push({ x: (currK % SIZE) + 0.5, y: ((currK / SIZE) | 0) + 0.5 });
        currK = pfCameFrom[currK];
        guard++;
      }
      path.reverse();
      return path;
    }

    function activatePoliceUnits() {
      built.policeCar1.active = true;
      built.policeCar2.active = true;
      for (let i = 0; i < built.policeBarricades.length; i++) built.policeBarricades[i].active = true;
    }

    function activateInsurgentTruck() {
      built.insurgentTruck.active = true;
    }

    function activateRaidVan() {
      built.raidVan.active = true;
    }

    function addDecal(type, x, y, angle, scale, color) {
      decals.push({ type: type, x: x, y: y, angle: angle || 0, scale: scale || 1, color: color || null, alpha: 0.92 });
      if (decals.length > 260) decals.shift();
    }

    function addCorpse(corpse) {
      corpses.push(corpse);
      if (corpses.length > 36) corpses.shift();
    }

    function addWallBlood(tx, ty, side, z, scale) {
      const entry = {
        tx: tx, ty: ty, side: side,
        u: 0.25 + Math.random() * 0.5,
        z: z !== undefined ? z : (12 + Math.random() * 18),
        scale: scale || (0.8 + Math.random() * 0.65),
        dark: Math.random() < 0.45
      };
      wallBlood.push(entry);
      const tk = ty * SIZE + tx;
      let bucket = wallBloodByTile[tk];
      if (!bucket) {
        bucket = [];
        wallBloodByTile[tk] = bucket;
      }
      bucket.push(entry);
      if (wallBlood.length > 240) {
        const old = wallBlood.shift();
        const ok = old.ty * SIZE + old.tx;
        const ob = wallBloodByTile[ok];
        if (ob) {
          const idx = ob.indexOf(old);
          if (idx !== -1) ob.splice(idx, 1);
          if (ob.length === 0) delete wallBloodByTile[ok];
        }
      }
    }

    return {
      id: mapId,
      name: mapInfo.name,
      shortLabel: mapInfo.shortLabel,
      badge: mapInfo.badge,
      ambientRgba: built.ambientRgba,
      hasHarborWest: built.hasHarborWest,
      cinematics: built.cinematics,
      siege: built.siege,
      size: SIZE, tiles: tiles, buildingIds: buildingIds, props: props,
      hidingSpots: hidingSpots, streetlights: streetlights, interiorLights: built.interiorLights,
      decals: decals, corpses: corpses, wallBlood: wallBlood, wallBloodByTile: wallBloodByTile,
      spawns: built.spawns, waypoints: built.waypoints,
      policeCar1: built.policeCar1, policeCar2: built.policeCar2,
      insurgentTruck: built.insurgentTruck, raidVan: built.raidVan, criminalVan: built.criminalVan,
      getTile: getTile, getBuildingAt: getBuildingAt, isWallTile: isWallTile,
      isSolidTile: isSolidTile, isWalkable: isWalkable, findSafeSpawn: findSafeSpawn,
      blocksSight: blocksSight, blocksBullets: blocksBullets,
      setBarricadeTiles: setBarricadeTiles, getBarricadeAtTile: getBarricadeAtTile,
      hasLineOfSight: hasLineOfSight, findPath: findPath,
      activatePoliceUnits: activatePoliceUnits, activateInsurgentTruck: activateInsurgentTruck, activateRaidVan: activateRaidVan,
      addDecal: addDecal, addCorpse: addCorpse, addWallBlood: addWallBlood
    };
  }

  window.Traque.GameMap = {
    MAPS: MAPS,
    MAP_IDS: MAP_IDS,
    pickRandomMapId: pickRandomMapId,
    getMapIdBySeed: getMapIdBySeed,
    createMap: createMap
  };
})();
