import * as THREE from 'three';
import {
  createBrickTexture,
  createAsphaltTexture,
  createSidewalkTexture,
  createAwningTexture,
  createWoodTexture,
  createSignTexture,
  createVanGraphicTexture,
  createChalkboardMenuTexture,
  createSkyGradientTexture
} from './textures.js';

export function buildWorld(scene) {
  // --- Sky & Fog ---
  const skyTex = createSkyGradientTexture();
  const skyMat = new THREE.MeshBasicMaterial({ map: skyTex, side: THREE.BackSide, depthWrite: false });
  const skyDome = new THREE.Mesh(new THREE.SphereGeometry(95, 24, 16), skyMat);
  scene.add(skyDome);
  scene.fog = new THREE.Fog('#d9eeff', 38, 90);

  // --- Lighting ---
  const hemi = new THREE.HemisphereLight('#9bd4ff', '#8b7e68', 1.0);
  scene.add(hemi);

  const sun = new THREE.DirectionalLight('#fff5e0', 2.0);
  sun.position.set(16, 26, 14);
  sun.castShadow = true;
  sun.shadow.mapSize.width = 2048;
  sun.shadow.mapSize.height = 2048;
  sun.shadow.camera.near = 2;
  sun.shadow.camera.far = 75;
  const d = 22;
  sun.shadow.camera.left = -d;
  sun.shadow.camera.right = d;
  sun.shadow.camera.top = d;
  sun.shadow.camera.bottom = -d;
  sun.shadow.bias = -0.0005;
  scene.add(sun);

  // --- Fluffy 3D Clouds ---
  const clouds = [];
  const cloudMat = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.95 });
  const cloudCoords = [
    [-24, 24, -28], [14, 27, -32], [28, 22, -12], [-30, 23, 12], [6, 26, 28]
  ];
  for (const [cx, cy, cz] of cloudCoords) {
    const cg = new THREE.Group();
    const puffs = [[0, 0, 0, 2.2], [-1.8, -0.3, 0.4, 1.6], [1.9, -0.2, -0.3, 1.7], [0.4, 0.7, 0.2, 1.5]];
    for (const [px, py, pz, pr] of puffs) {
      const m = new THREE.Mesh(new THREE.SphereGeometry(pr, 12, 10), cloudMat);
      m.position.set(px, py, pz);
      cg.add(m);
    }
    cg.position.set(cx, cy, cz);
    cg.userData.baseX = cx;
    scene.add(cg);
    clouds.push(cg);
  }

  // --- Ground, Asphalt Roads & Sidewalks ---
  const asphaltTex = createAsphaltTexture(12, 12);
  const asphaltMat = new THREE.MeshStandardMaterial({ map: asphaltTex, roughness: 0.88 });
  const roadGround = new THREE.Mesh(new THREE.PlaneGeometry(110, 110), asphaltMat);
  roadGround.rotation.x = -Math.PI / 2;
  roadGround.receiveShadow = true;
  scene.add(roadGround);

  // Sidewalk blocks on 4 quadrants (outer |x| >= 4.0, |z| >= 4.0)
  const swTex = createSidewalkTexture(6, 6);
  const swMat = new THREE.MeshStandardMaterial({ map: swTex, roughness: 0.82 });
  const curbMat = new THREE.MeshStandardMaterial({ color: '#b8b2a6', roughness: 0.85 });

  const quadrants = [
    { x: -24, z: -24 },
    { x: 24, z: -24 },
    { x: -24, z: 24 },
    { x: 24, z: 24 }
  ];
  for (const q of quadrants) {
    const sw = new THREE.Mesh(new THREE.BoxGeometry(40, 0.16, 40), swMat);
    sw.position.set(q.x, 0.08, q.z);
    sw.receiveShadow = true;
    scene.add(sw);
    // Subtle raised curb border
    const curb = new THREE.Mesh(new THREE.BoxGeometry(40.12, 0.17, 40.12), curbMat);
    curb.position.set(q.x, 0.075, q.z);
    curb.receiveShadow = true;
    scene.add(curb);
  }

  // Painted Crosswalks & Lane Markings
  const paintWhite = new THREE.MeshStandardMaterial({ color: '#f3f4f6', roughness: 0.7 });
  const paintYellow = new THREE.MeshStandardMaterial({ color: '#f5b82e', roughness: 0.7 });

  // Crosswalk stripes on 4 sides of intersection
  for (let i = -3.0; i <= 3.0; i += 1.0) {
    for (const zPos of [-4.6, 4.6]) {
      const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.015, 1.35), paintWhite);
      stripe.position.set(i, 0.01, zPos);
      stripe.receiveShadow = true;
      scene.add(stripe);
    }
    for (const xPos of [-4.6, 4.6]) {
      const stripe = new THREE.Mesh(new THREE.BoxGeometry(1.35, 0.015, 0.48), paintWhite);
      stripe.position.set(xPos, 0.01, i);
      stripe.receiveShadow = true;
      scene.add(stripe);
    }
  }

  // Double-yellow center lines extending down all 4 approaches
  for (const dir of [-1, 1]) {
    for (const offset of [-0.11, 0.11]) {
      const zLine = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.014, 34), paintYellow);
      zLine.position.set(offset, 0.01, dir * 23);
      scene.add(zLine);
      const xLine = new THREE.Mesh(new THREE.BoxGeometry(34, 0.014, 0.1), paintYellow);
      xLine.position.set(dir * 23, 0.01, offset);
      scene.add(xLine);
    }
  }

  // Original white stop line on Northbound Oak Ave (x: 0.25..3.75, z: 5.55)
  const origStopLine = new THREE.Mesh(new THREE.BoxGeometry(3.5, 0.016, 0.28), paintWhite);
  origStopLine.position.set(2.0, 0.012, 5.55);
  origStopLine.receiveShadow = true;
  scene.add(origStopLine);

  // Leo's Dynamic Chalk Stop Line (6 feet / ~1.9m earlier at z = 7.45)
  const chalkGroup = new THREE.Group();
  chalkGroup.position.set(0.3, 0.015, 7.45);
  const chalkMat = new THREE.MeshStandardMaterial({
    color: '#fff6a8',
    emissive: '#3a3410',
    emissiveIntensity: 0.25,
    roughness: 0.9
  });
  const chalkBar = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.018, 0.26), chalkMat);
  chalkBar.position.set(1.7, 0, 0);
  chalkGroup.add(chalkBar);
  chalkGroup.scale.x = 0.001;
  chalkGroup.visible = false;
  scene.add(chalkGroup);

  // --- Architecture: SW Corner Maple Bakery & Café ---
  const bakeryGroup = buildBakery(scene);
  bakeryGroup.position.set(-9.6, 0.16, 9.6);
  scene.add(bakeryGroup);

  // Outdoor Café Patio (SW corner sidewalk, x: -5.4..-4.3, z: +6.3..+9.4)
  const patio = buildCafePatio();
  patio.group.position.set(-5.0, 0.16, 7.8);
  scene.add(patio.group);

  // Neighboring Corner Buildings
  const bookshop = buildCornerBuilding({
    brickColor: '#69a895',
    trimColor: '#f6efe4',
    awningA: '#2a6f7d',
    awningB: '#f7f1e3',
    signTitle: 'OAK BOOKS',
    signSub: 'OPEN DAILY',
    width: 8.2,
    depth: 8.2,
    height: 7.4
  });
  bookshop.position.set(-9.6, 0.16, -9.6);
  bookshop.rotation.y = Math.PI / 2;
  scene.add(bookshop);

  const market = buildCornerBuilding({
    brickColor: '#d97a54',
    trimColor: '#fff3df',
    awningA: '#f2b705',
    awningB: '#ffffff',
    signTitle: 'CORNER MARKET',
    signSub: 'FRESH PRODUCE',
    width: 8.4,
    depth: 8.4,
    height: 7.8
  });
  market.position.set(9.6, 0.16, -9.6);
  market.rotation.y = Math.PI;
  scene.add(market);

  const hardware = buildCornerBuilding({
    brickColor: '#e4c97d',
    trimColor: '#2c3e50',
    awningA: '#355c7d',
    awningB: '#f8f5ee',
    signTitle: 'MAPLE HARDWARE',
    signSub: 'TOOLS & PAINT',
    width: 8.4,
    depth: 8.4,
    height: 7.0
  });
  hardware.position.set(9.6, 0.16, 9.6);
  hardware.rotation.y = -Math.PI / 2;
  scene.add(hardware);

  // Background block buildings down the avenues for rich spatial depth
  const bgSpecs = [
    [-21, -9.5, '#9ab7d3', 8.5],
    [-21, 9.5, '#d88c7a', 7.6],
    [21, -9.5, '#b8c99a', 8.2],
    [21, 9.5, '#c7a2cb', 7.4],
    [-9.5, -21, '#e6b87d', 8.8],
    [9.5, -21, '#85b3a8', 7.9],
    [-9.5, 21, '#d39b8a', 7.5],
    [9.5, 21, '#98a6d4', 8.3]
  ];
  for (const [bx, bz, col, bh] of bgSpecs) {
    const b = buildSimpleBlockBuilding(col, 8.6, bh, 8.6);
    b.position.set(bx, 0.16, bz);
    scene.add(b);
  }

  // --- Street Furniture: Traffic Light, Streetlamps, Hydrant, Bench, Trees ---
  const trafficLight = buildTrafficLight();
  trafficLight.group.position.set(4.5, 0.16, -4.5);
  scene.add(trafficLight.group);

  const lampCoords = [[-4.5, -5.8], [4.5, 6.2], [-12.5, 4.5], [12.5, -4.5]];
  for (const [lx, lz] of lampCoords) {
    const lamp = buildStreetLamp();
    lamp.position.set(lx, 0.16, lz);
    scene.add(lamp);
  }

  const hydrant = buildFireHydrant();
  hydrant.position.set(4.4, 0.16, 5.6);
  scene.add(hydrant);

  const bench = buildParkBench();
  bench.position.set(-6.8, 0.16, -4.7);
  scene.add(bench);

  const treeCoords = [[-13.2, 4.6], [-4.8, -12.6], [12.8, 4.8], [4.7, -12.8], [13.2, -4.6]];
  for (const [tx, tz] of treeCoords) {
    const tree = buildStreetTree(1.0 + ((Math.abs(tx) + Math.abs(tz)) % 3) * 0.12);
    tree.position.set(tx, 0.16, tz);
    scene.add(tree);
  }

  // --- HERO OVERGROWN CORNER SIDEWALK BUSH (SW corner: x=-4.0, z=4.3) ---
  const heroBush = buildHeroBush();
  heroBush.group.position.set(-4.35, 0.16, 4.45);
  scene.add(heroBush.group);

  // --- HERO PROPS: Two Traffic Cones ---
  const cone1 = buildTrafficCone();
  const cone2 = buildTrafficCone();
  scene.add(cone1);
  scene.add(cone2);

  // --- 6 DETAILED 3D VEHICLES ---
  const vehBlueSedan = buildSedan('#2d7dd2', '#1d5696');
  const vehDeliveryVan = buildDeliveryVan();
  const vehGreenHatch = buildSedan('#4db380', '#338059', true);
  const vehYellowTaxi = buildSedan('#f5b82e', '#c99014', false, true);
  const vehRedCoupe = buildSedan('#d9483b', '#9e2e24');
  const vehScooter = buildScooter('#28a7a7');

  scene.add(vehBlueSedan.group);
  scene.add(vehDeliveryVan.group);
  scene.add(vehGreenHatch.group);
  scene.add(vehYellowTaxi.group);
  scene.add(vehRedCoupe.group);
  scene.add(vehScooter.group);

  return {
    clouds,
    chalkGroup,
    patio,
    trafficLight,
    heroBush,
    cones: [cone1, cone2],
    vehicles: {
      blueSedan: vehBlueSedan,
      deliveryVan: vehDeliveryVan,
      greenHatch: vehGreenHatch,
      yellowTaxi: vehYellowTaxi,
      redCoupe: vehRedCoupe,
      scooter: vehScooter
    }
  };
}

function buildBakery() {
  const g = new THREE.Group();
  const brickTex = createBrickTexture('#c95f46', '#eadac6', 3, 2);
  const brickMat = new THREE.MeshStandardMaterial({ map: brickTex, roughness: 0.8 });
  const trimMat = new THREE.MeshStandardMaterial({ color: '#fbf5ea', roughness: 0.65 });
  const darkWood = new THREE.MeshStandardMaterial({ map: createWoodTexture('#6b4428'), roughness: 0.7 });

  // Ground floor main structure (leaves recessed glass corner facing +x/-z)
  const body = new THREE.Mesh(new THREE.BoxGeometry(7.6, 3.6, 7.6), brickMat);
  body.position.set(0, 1.8, 0);
  body.castShadow = true;
  body.receiveShadow = true;
  g.add(body);

  // Upper story apartment floor
  const upperMat = new THREE.MeshStandardMaterial({ map: createBrickTexture('#e8c39e', '#f5eadc', 3, 2), roughness: 0.75 });
  const upper = new THREE.Mesh(new THREE.BoxGeometry(7.8, 3.2, 7.8), upperMat);
  upper.position.set(0, 5.2, 0);
  upper.castShadow = true;
  upper.receiveShadow = true;
  g.add(upper);

  // Roof cornice & slate top
  const cornice = new THREE.Mesh(new THREE.BoxGeometry(8.2, 0.35, 8.2), trimMat);
  cornice.position.set(0, 6.95, 0);
  cornice.castShadow = true;
  g.add(cornice);

  // Glass Display Window + Lit Interior Counter facing +x (toward street)
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: '#cceeff',
    transparent: true,
    opacity: 0.35,
    roughness: 0.12,
    metalness: 0.1
  });
  const winBox = new THREE.Mesh(new THREE.BoxGeometry(0.12, 2.2, 4.2), glassMat);
  winBox.position.set(3.82, 1.45, -0.5);
  g.add(winBox);

  // Warm glowing bakery interior backdrop & counter visible through glass
  const interiorBack = new THREE.Mesh(
    new THREE.BoxGeometry(0.08, 2.1, 4.0),
    new THREE.MeshBasicMaterial({ color: '#ffe6b8' })
  );
  interiorBack.position.set(3.65, 1.45, -0.5);
  g.add(interiorBack);
  const counter = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.9, 3.2), darkWood);
  counter.position.set(3.7, 0.75, -0.5);
  g.add(counter);

  // Window frame mullions
  const frame = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.12, 4.4), trimMat);
  frame.position.set(3.84, 2.6, -0.5);
  g.add(frame);

  // Striped Café Awning facing +x and -z
  const awningMat = new THREE.MeshStandardMaterial({ map: createAwningTexture('#d9483b', '#fff5e8'), roughness: 0.75 });
  const awningX = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.14, 5.8), awningMat);
  awningX.position.set(4.35, 2.85, -0.4);
  awningX.rotation.z = -0.32;
  awningX.castShadow = true;
  g.add(awningX);

  const awningZ = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.14, 1.4), awningMat);
  awningZ.position.set(0.3, 2.85, -4.35);
  awningZ.rotation.x = -0.32;
  awningZ.castShadow = true;
  g.add(awningZ);

  // Bakery Sign above awning
  const signMat = new THREE.MeshStandardMaterial({ map: createSignTexture('MAPLE BAKERY', 'COFFEE & PASTRIES'), roughness: 0.5 });
  const sign = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.05, 4.4), signMat);
  sign.position.set(3.92, 3.55, -0.4);
  g.add(sign);

  // Upper Story Windows with Shutters & Flower Boxes
  const shutterMat = new THREE.MeshStandardMaterial({ color: '#2f6d5d', roughness: 0.7 });
  const winGlassMat = new THREE.MeshStandardMaterial({ color: '#537ea8', roughness: 0.25, metalness: 0.2 });
  for (const wz of [-2.0, 1.6]) {
    const wPane = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.35, 1.1), winGlassMat);
    wPane.position.set(3.92, 5.2, wz);
    g.add(wPane);
    for (const sOff of [-0.72, 0.72]) {
      const sh = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.35, 0.34), shutterMat);
      sh.position.set(3.93, 5.2, wz + sOff);
      g.add(sh);
    }
    const fbox = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.24, 1.25), darkWood);
    fbox.position.set(4.02, 4.42, wz);
    g.add(fbox);
  }
  for (const wx of [-1.8, 1.8]) {
    const wPane = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.35, 0.14), winGlassMat);
    wPane.position.set(wx, 5.2, -3.92);
    g.add(wPane);
  }

  return g;
}

function buildCafePatio() {
  const group = new THREE.Group();
  const woodMat = new THREE.MeshStandardMaterial({ map: createWoodTexture('#a66d3f'), roughness: 0.68 });
  const metalMat = new THREE.MeshStandardMaterial({ color: '#2c313b', roughness: 0.4, metalness: 0.5 });

  // Bistro round table
  const tableTop = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.06, 20), woodMat);
  tableTop.position.set(0, 0.76, 0);
  tableTop.castShadow = true;
  tableTop.receiveShadow = true;
  group.add(tableTop);

  const tableLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 0.74, 12), metalMat);
  tableLeg.position.set(0, 0.37, 0);
  tableLeg.castShadow = true;
  group.add(tableLeg);

  const tableBase = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.32, 0.05, 16), metalMat);
  tableBase.position.set(0, 0.025, 0);
  group.add(tableBase);

  // Two Bistro Chairs
  for (const [cx, cz, rot] of [[-0.68, 0.15, Math.PI / 2], [0.68, -0.15, -Math.PI / 2]]) {
    const chair = new THREE.Group();
    const seat = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.05, 0.42), woodMat);
    seat.position.y = 0.45;
    seat.castShadow = true;
    chair.add(seat);
    const back = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.46, 0.05), woodMat);
    back.position.set(0, 0.70, -0.18);
    back.castShadow = true;
    chair.add(back);
    for (const lx of [-0.17, 0.17]) {
      for (const lz of [-0.17, 0.17]) {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.45, 8), metalMat);
        leg.position.set(lx, 0.225, lz);
        chair.add(leg);
      }
    }
    chair.position.set(cx, 0, cz);
    chair.rotation.y = rot;
    group.add(chair);
  }

  // Coffee Mug on table
  const mug = new THREE.Mesh(
    new THREE.CylinderGeometry(0.065, 0.055, 0.12, 14),
    new THREE.MeshStandardMaterial({ color: '#fbf8f1', roughness: 0.3 })
  );
  mug.position.set(-0.14, 0.85, 0.12);
  mug.castShadow = true;
  group.add(mug);

  // Croissant plate + notebook
  const plate = new THREE.Mesh(
    new THREE.CylinderGeometry(0.14, 0.12, 0.02, 16),
    new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.35 })
  );
  plate.position.set(0.18, 0.8, -0.08);
  group.add(plate);
  const croissant = new THREE.Mesh(
    new THREE.TorusGeometry(0.06, 0.028, 8, 12, Math.PI * 1.25),
    new THREE.MeshStandardMaterial({ color: '#d88e3a', roughness: 0.75 })
  );
  croissant.rotation.x = Math.PI / 2;
  croissant.position.set(0.18, 0.83, -0.08);
  group.add(croissant);

  // Chalkboard Menu Stand nearby
  const menuBoard = new THREE.Mesh(
    new THREE.BoxGeometry(0.08, 0.95, 0.62),
    new THREE.MeshStandardMaterial({ map: createChalkboardMenuTexture(), roughness: 0.75 })
  );
  menuBoard.position.set(-0.45, 0.48, -1.35);
  menuBoard.rotation.y = 0.35;
  menuBoard.castShadow = true;
  group.add(menuBoard);

  // Steam wisps above mug
  const steamGroup = new THREE.Group();
  steamGroup.position.set(-0.14, 0.96, 0.12);
  const steamMat = new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.45 });
  for (let i = 0; i < 3; i++) {
    const puff = new THREE.Mesh(new THREE.SphereGeometry(0.032, 8, 8), steamMat);
    puff.userData.idx = i;
    steamGroup.add(puff);
  }
  group.add(steamGroup);

  return { group, mug, steamGroup };
}

function buildCornerBuilding({ brickColor, trimColor, awningA, awningB, signTitle, signSub, width, depth, height }) {
  const g = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({ map: createBrickTexture(brickColor, '#ece4d8', 3, 3), roughness: 0.82 });
  const trimMat = new THREE.MeshStandardMaterial({ color: trimColor, roughness: 0.7 });
  const body = new THREE.Mesh(new THREE.BoxGeometry(width, height, depth), mat);
  body.position.y = height / 2;
  body.castShadow = true;
  body.receiveShadow = true;
  g.add(body);

  const roof = new THREE.Mesh(new THREE.BoxGeometry(width + 0.35, 0.35, depth + 0.35), trimMat);
  roof.position.y = height + 0.15;
  roof.castShadow = true;
  g.add(roof);

  const awning = new THREE.Mesh(
    new THREE.BoxGeometry(1.3, 0.14, depth * 0.7),
    new THREE.MeshStandardMaterial({ map: createAwningTexture(awningA, awningB), roughness: 0.75 })
  );
  awning.position.set(width / 2 + 0.55, 2.8, 0);
  awning.rotation.z = -0.3;
  awning.castShadow = true;
  g.add(awning);

  const sign = new THREE.Mesh(
    new THREE.BoxGeometry(0.14, 0.9, depth * 0.58),
    new THREE.MeshStandardMaterial({ map: createSignTexture(signTitle, signSub), roughness: 0.5 })
  );
  sign.position.set(width / 2 + 0.08, 3.45, 0);
  g.add(sign);

  const winMat = new THREE.MeshStandardMaterial({ color: '#618db8', roughness: 0.2, metalness: 0.25 });
  const frameMat = new THREE.MeshStandardMaterial({ color: trimColor, roughness: 0.65 });
  for (const wy of [1.5, 5.2]) {
    for (const wz of [-2.1, 2.1]) {
      const f = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.48, 1.32), frameMat);
      f.position.set(width / 2 + 0.04, wy, wz);
      g.add(f);
      const w = new THREE.Mesh(new THREE.BoxGeometry(0.18, 1.24, 1.08), winMat);
      w.position.set(width / 2 + 0.06, wy, wz);
      g.add(w);
    }
    for (const wx of [-2.1, 2.1]) {
      const f = new THREE.Mesh(new THREE.BoxGeometry(1.32, 1.48, 0.16), frameMat);
      f.position.set(wx, wy, depth / 2 + 0.04);
      g.add(f);
      const w = new THREE.Mesh(new THREE.BoxGeometry(1.08, 1.24, 0.18), winMat);
      w.position.set(wx, wy, depth / 2 + 0.06);
      g.add(w);
      const f2 = new THREE.Mesh(new THREE.BoxGeometry(1.32, 1.48, 0.16), frameMat);
      f2.position.set(wx, wy, -depth / 2 - 0.04);
      g.add(f2);
      const w2 = new THREE.Mesh(new THREE.BoxGeometry(1.08, 1.24, 0.18), winMat);
      w2.position.set(wx, wy, -depth / 2 - 0.06);
      g.add(w2);
    }
  }
  return g;
}

function buildSimpleBlockBuilding(color, w, h, d) {
  const g = new THREE.Group();
  const body = new THREE.Mesh(
    new THREE.BoxGeometry(w, h, d),
    new THREE.MeshStandardMaterial({ map: createBrickTexture(color, '#e6e0d6', 2, 2), roughness: 0.85 })
  );
  body.position.y = h / 2;
  body.castShadow = true;
  body.receiveShadow = true;
  g.add(body);
  const roof = new THREE.Mesh(
    new THREE.BoxGeometry(w + 0.3, 0.3, d + 0.3),
    new THREE.MeshStandardMaterial({ color: '#dcd5c8', roughness: 0.8 })
  );
  roof.position.y = h + 0.15;
  g.add(roof);
  return g;
}

function buildTrafficLight() {
  const group = new THREE.Group();
  const metal = new THREE.MeshStandardMaterial({ color: '#2b303a', roughness: 0.4, metalness: 0.6 });

  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, 5.2, 12), metal);
  pole.position.y = 2.6;
  pole.castShadow = true;
  group.add(pole);

  const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 4.2, 10), metal);
  arm.rotation.z = Math.PI / 2;
  arm.position.set(-2.0, 4.95, 0);
  arm.castShadow = true;
  group.add(arm);

  const box = new THREE.Mesh(new THREE.BoxGeometry(0.46, 1.25, 0.46), metal);
  box.position.set(-3.1, 4.5, 0);
  box.castShadow = true;
  group.add(box);

  const redMat = new THREE.MeshStandardMaterial({ color: '#ff3b30', emissive: '#ff2a1f', emissiveIntensity: 1.5 });
  const amberMat = new THREE.MeshStandardMaterial({ color: '#ffcc00', emissive: '#ffaa00', emissiveIntensity: 0.1 });
  const greenMat = new THREE.MeshStandardMaterial({ color: '#28cd41', emissive: '#1db935', emissiveIntensity: 0.1 });

  const positions = [
    [redMat, 4.86],
    [amberMat, 4.5],
    [greenMat, 4.14]
  ];
  for (const [mat, py] of positions) {
    for (const dir of [1, -1]) {
      const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.08, 16), mat);
      lens.rotation.x = Math.PI / 2;
      lens.position.set(-3.1, py, dir * 0.24);
      group.add(lens);
    }
  }

  function setState(color) {
    redMat.emissiveIntensity = color === 'red' ? 1.8 : 0.08;
    amberMat.emissiveIntensity = color === 'amber' ? 1.8 : 0.08;
    greenMat.emissiveIntensity = color === 'green' ? 1.8 : 0.08;
  }

  return { group, setState };
}

function buildStreetLamp() {
  const g = new THREE.Group();
  const darkMetal = new THREE.MeshStandardMaterial({ color: '#272c35', roughness: 0.45, metalness: 0.6 });
  const post = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.09, 3.8, 10), darkMetal);
  post.position.y = 1.9;
  post.castShadow = true;
  g.add(post);
  const globe = new THREE.Mesh(
    new THREE.SphereGeometry(0.24, 12, 10),
    new THREE.MeshStandardMaterial({ color: '#fff7d6', emissive: '#ffe49e', emissiveIntensity: 0.35, roughness: 0.3 })
  );
  globe.position.y = 3.95;
  g.add(globe);
  return g;
}

function buildFireHydrant() {
  const g = new THREE.Group();
  const red = new THREE.MeshStandardMaterial({ color: '#d93829', roughness: 0.45, metalness: 0.2 });
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 0.65, 12), red);
  body.position.y = 0.33;
  body.castShadow = true;
  g.add(body);
  const dome = new THREE.Mesh(new THREE.SphereGeometry(0.15, 12, 8), red);
  dome.position.y = 0.66;
  g.add(dome);
  const nozzles = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.42, 8), red);
  nozzles.rotation.z = Math.PI / 2;
  nozzles.position.y = 0.48;
  g.add(nozzles);
  return g;
}

function buildParkBench() {
  const g = new THREE.Group();
  const wood = new THREE.MeshStandardMaterial({ map: createWoodTexture('#9b6337'), roughness: 0.72 });
  const iron = new THREE.MeshStandardMaterial({ color: '#262b33', roughness: 0.5, metalness: 0.5 });
  const seat = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.08, 0.55), wood);
  seat.position.y = 0.45;
  seat.castShadow = true;
  g.add(seat);
  const back = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.45, 0.08), wood);
  back.position.set(0, 0.72, -0.24);
  back.rotation.x = -0.15;
  back.castShadow = true;
  g.add(back);
  for (const lx of [-0.7, 0.7]) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.45, 0.52), iron);
    leg.position.set(lx, 0.225, 0);
    g.add(leg);
  }
  return g;
}

function buildStreetTree(scale = 1) {
  const g = new THREE.Group();
  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.16, 0.24, 1.9, 10),
    new THREE.MeshStandardMaterial({ color: '#6b472b', roughness: 0.9 })
  );
  trunk.position.y = 0.95;
  trunk.castShadow = true;
  g.add(trunk);

  const leafColors = ['#4ea854', '#3f9347', '#62ba61'];
  const puffs = [[0, 2.5, 0, 1.05], [-0.65, 2.2, 0.35, 0.75], [0.65, 2.25, -0.3, 0.8], [0.1, 3.1, 0.1, 0.72]];
  puffs.forEach(([x, y, z, r], i) => {
    const leaf = new THREE.Mesh(
      new THREE.IcosahedronGeometry(r, 1),
      new THREE.MeshStandardMaterial({ color: leafColors[i % 3], roughness: 0.85, flatShading: true })
    );
    leaf.position.set(x, y, z);
    leaf.castShadow = true;
    leaf.receiveShadow = true;
    g.add(leaf);
  });
  g.scale.setScalar(scale);
  return g;
}

function buildHeroBush() {
  const group = new THREE.Group();
  // Stone planter box + wooden tie post
  const stoneMat = new THREE.MeshStandardMaterial({ color: '#9c9588', roughness: 0.85 });
  const planter = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.45, 1.5), stoneMat);
  planter.position.set(-0.25, 0.225, 0.25);
  planter.castShadow = true;
  planter.receiveShadow = true;
  group.add(planter);

  const post = new THREE.Mesh(
    new THREE.CylinderGeometry(0.06, 0.06, 1.5, 8),
    new THREE.MeshStandardMaterial({ color: '#6e492c', roughness: 0.85 })
  );
  post.position.set(-0.75, 0.75, 0.75);
  post.castShadow = true;
  group.add(post);

  // Stationary core foliage inside planter
  const coreLeafMat = new THREE.MeshStandardMaterial({ color: '#3b8b42', roughness: 0.85, flatShading: true });
  const corePuffs = [
    [-0.3, 0.85, 0.25, 0.62],
    [-0.55, 1.15, 0.45, 0.55],
    [-0.1, 1.25, 0.05, 0.52]
  ];
  for (const [x, y, z, r] of corePuffs) {
    const m = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 1), coreLeafMat);
    m.position.set(x, y, z);
    m.castShadow = true;
    m.receiveShadow = true;
    group.add(m);
  }

  // Overhanging corner branch cluster (blocks sightline before 34.9s, then cinches back!)
  const overhangPivot = new THREE.Group();
  overhangPivot.position.set(-0.35, 0.8, 0.25);
  const brightLeafMat = new THREE.MeshStandardMaterial({ color: '#4da84f', roughness: 0.82, flatShading: true });
  const overPuffs = [
    [0.55, 0.15, -0.45, 0.68],
    [0.95, 0.05, -0.75, 0.58],
    [0.75, 0.55, -0.35, 0.54],
    [1.15, 0.3, -0.45, 0.46]
  ];
  for (const [x, y, z, r] of overPuffs) {
    const m = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 1), brightLeafMat);
    m.position.set(x, y, z);
    m.castShadow = true;
    m.receiveShadow = true;
    overhangPivot.add(m);
  }
  group.add(overhangPivot);

  // Rope wrap mesh around the tied-back branches
  const ropeRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.46, 0.045, 8, 20),
    new THREE.MeshStandardMaterial({ color: '#d4a65a', roughness: 0.8 })
  );
  ropeRing.position.set(0.05, 0.98, 0.08);
  ropeRing.rotation.set(0.6, 0.7, 0.2);
  ropeRing.visible = false;
  group.add(ropeRing);

  function setTieProgress(p) {
    const clamped = Math.max(0, Math.min(1, p));
    overhangPivot.rotation.y = clamped * 1.15;
    overhangPivot.rotation.z = clamped * 0.28;
    overhangPivot.scale.setScalar(1 - clamped * 0.26);
    ropeRing.visible = clamped > 0.35;
  }

  return { group, overhangPivot, ropeRing, setTieProgress };
}

function buildTrafficCone() {
  const g = new THREE.Group();
  const base = new THREE.Mesh(
    new THREE.BoxGeometry(0.46, 0.05, 0.46),
    new THREE.MeshStandardMaterial({ color: '#22252b', roughness: 0.8 })
  );
  base.position.y = 0.025;
  base.castShadow = true;
  g.add(base);

  const orangeMat = new THREE.MeshStandardMaterial({ color: '#ff6d1f', roughness: 0.45 });
  const cone = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.19, 0.62, 16), orangeMat);
  cone.position.y = 0.35;
  cone.castShadow = true;
  g.add(cone);

  const stripe = new THREE.Mesh(
    new THREE.CylinderGeometry(0.105, 0.138, 0.15, 16),
    new THREE.MeshStandardMaterial({ color: '#ffffff', emissive: '#333333', roughness: 0.3 })
  );
  stripe.position.y = 0.40;
  g.add(stripe);

  return g;
}

function buildSedan(bodyColor, darkColor, isHatch = false, isTaxi = false) {
  const group = new THREE.Group();
  const bodyMat = new THREE.MeshStandardMaterial({ color: bodyColor, roughness: 0.35, metalness: 0.15 });
  const trimMat = new THREE.MeshStandardMaterial({ color: darkColor, roughness: 0.5 });
  const glassMat = new THREE.MeshPhysicalMaterial({ color: '#a8d8ff', transparent: true, opacity: 0.36, roughness: 0.1 });
  const interiorMat = new THREE.MeshStandardMaterial({ color: '#2f343d', roughness: 0.85 });

  // Lower chassis (length along Z, width along X)
  const len = isHatch ? 3.5 : 4.1;
  const chassis = new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.62, len), bodyMat);
  chassis.position.y = 0.56;
  chassis.castShadow = true;
  chassis.receiveShadow = true;
  group.add(chassis);

  // Interior cabin base & seats (visible through transparent windshield/side glass)
  const cabinFloor = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.12, 1.85), interiorMat);
  cabinFloor.position.set(0, 0.86, 0.1);
  group.add(cabinFloor);
  const seatL = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.52, 0.45), interiorMat);
  seatL.position.set(-0.36, 1.12, 0.35);
  group.add(seatL);

  // Cabin pillars & roof
  const roof = new THREE.Mesh(new THREE.BoxGeometry(1.54, 0.1, isHatch ? 1.95 : 1.75), bodyMat);
  roof.position.set(0, 1.48, isHatch ? 0.25 : 0.15);
  roof.castShadow = true;
  group.add(roof);

  // Pillars
  for (const px of [-0.71, 0.71]) {
    for (const pz of [-0.62, 0.95]) {
      const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.62, 0.12), trimMat);
      pillar.position.set(px, 1.16, pz);
      group.add(pillar);
    }
  }

  // Transparent glass wrap
  const glassWrap = new THREE.Mesh(new THREE.BoxGeometry(1.50, 0.56, isHatch ? 1.85 : 1.65), glassMat);
  glassWrap.position.set(0, 1.16, isHatch ? 0.24 : 0.15);
  group.add(glassWrap);

  // Bumpers & Lights
  const headlightMat = new THREE.MeshStandardMaterial({ color: '#fff8d6', emissive: '#ffec99', emissiveIntensity: 0.7 });
  const taillightMat = new THREE.MeshStandardMaterial({ color: '#ff3b30', emissive: '#d62218', emissiveIntensity: 0.6 });
  for (const lx of [-0.62, 0.62]) {
    const hl = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.16, 0.08), headlightMat);
    hl.position.set(lx, 0.62, -len / 2 - 0.02);
    group.add(hl);
    const tl = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.16, 0.08), taillightMat);
    tl.position.set(lx, 0.64, len / 2 + 0.02);
    group.add(tl);
  }

  if (isTaxi) {
    const sign = new THREE.Mesh(
      new THREE.BoxGeometry(0.62, 0.22, 0.28),
      new THREE.MeshStandardMaterial({ color: '#fff5b8', emissive: '#ffd24c', emissiveIntensity: 0.6 })
    );
    sign.position.set(0, 1.62, 0.1);
    group.add(sign);
  }

  const wheels = addWheels(group, 0.88, len * 0.31, 0.34);
  return { group, wheels };
}

function buildDeliveryVan() {
  const group = new THREE.Group();
  const whiteMat = new THREE.MeshStandardMaterial({ color: '#f6f7fa', roughness: 0.4 });
  const cabMat = new THREE.MeshStandardMaterial({ color: '#f28c28', roughness: 0.4 });
  const glassMat = new THREE.MeshPhysicalMaterial({ color: '#a8d8ff', transparent: true, opacity: 0.35, roughness: 0.1 });

  // Cargo box with MAPLE FRESH side artwork
  const sideGraphicMat = new THREE.MeshStandardMaterial({ map: createVanGraphicTexture(), roughness: 0.45 });
  const cargoMats = [sideGraphicMat, sideGraphicMat, whiteMat, whiteMat, whiteMat, whiteMat];
  const cargo = new THREE.Mesh(new THREE.BoxGeometry(2.1, 2.05, 3.6), cargoMats);
  cargo.position.set(0, 1.48, 0.8);
  cargo.castShadow = true;
  cargo.receiveShadow = true;
  group.add(cargo);

  // Front Cab (-z is front)
  const cabLower = new THREE.Mesh(new THREE.BoxGeometry(1.96, 0.85, 1.45), cabMat);
  cabLower.position.set(0, 0.86, -1.72);
  cabLower.castShadow = true;
  group.add(cabLower);

  const cabRoof = new THREE.Mesh(new THREE.BoxGeometry(1.92, 0.14, 1.35), whiteMat);
  cabRoof.position.set(0, 2.04, -1.65);
  cabRoof.castShadow = true;
  group.add(cabRoof);

  const windshield = new THREE.Mesh(new THREE.BoxGeometry(1.86, 0.72, 1.28), glassMat);
  windshield.position.set(0, 1.62, -1.68);
  group.add(windshield);

  const wheels = addWheels(group, 0.98, 1.55, 0.40);
  return { group, wheels };
}

function buildScooter(color) {
  const group = new THREE.Group();
  const bodyMat = new THREE.MeshStandardMaterial({ color, roughness: 0.4 });
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.55, 1.35), bodyMat);
  body.position.y = 0.55;
  body.castShadow = true;
  group.add(body);
  const handle = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.08, 0.08), new THREE.MeshStandardMaterial({ color: '#333' }));
  handle.position.set(0, 1.05, -0.45);
  group.add(handle);
  const wheels = addWheels(group, 0.0, 0.48, 0.25, true);
  return { group, wheels };
}

function addWheels(group, xOff, zOff, radius, singleTrack = false) {
  const tireMat = new THREE.MeshStandardMaterial({ color: '#1e2128', roughness: 0.85 });
  const rimMat = new THREE.MeshStandardMaterial({ color: '#cfd5df', roughness: 0.35, metalness: 0.5 });
  const wheels = [];
  const xs = singleTrack ? [0] : [-xOff, xOff];
  for (const wx of xs) {
    for (const wz of [-zOff, zOff]) {
      const wg = new THREE.Group();
      const tire = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, 0.24, 16), tireMat);
      tire.rotation.z = Math.PI / 2;
      tire.castShadow = true;
      wg.add(tire);
      const rim = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.55, radius * 0.55, 0.26, 12), rimMat);
      rim.rotation.z = Math.PI / 2;
      wg.add(rim);
      wg.position.set(wx, radius, wz);
      group.add(wg);
      wheels.push(wg);
    }
  }
  return wheels;
}
