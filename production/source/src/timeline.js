import * as THREE from 'three';
import { createCharacterRig } from './characters.js';

function clamp(v, a, b) {
  return Math.max(a, Math.min(b, v));
}

function smoothstep(t) {
  const x = clamp(t, 0, 1);
  return x * x * (3 - 2 * x);
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function lerpVec3(vA, vB, t) {
  return [lerp(vA[0], vB[0], t), lerp(vA[1], vB[1], t), lerp(vA[2], vB[2], t)];
}

const CAPTION_SEGMENTS = [
  { start: 0.0, end: 4.6, text: 'Every morning at eight, Maple Street froze into a solid wall of honking cars,' },
  { start: 5.0, end: 8.3, text: 'until one guy solved the whole jam in under a minute.' },
  { start: 8.84, end: 12.02, text: 'Drivers blamed the traffic light. The city blamed rush hour.' },
  { start: 12.6, end: 16.86, text: 'But Leo, sitting outside the corner bakery with his coffee, spotted the real clue.' },
  { start: 17.48, end: 19.94, text: 'That giant sidewalk bush blocked the turn view,' },
  { start: 20.34, end: 23.36, text: 'so every car crept past the white line just to peek.' },
  { start: 23.92, end: 27.52, text: "Once one car stuck its nose out, the delivery van couldn't swing wide," },
  { start: 27.52, end: 29.3, text: 'locking all four lanes.' },
  { start: 29.7, end: 34.4, text: 'Instead of complaining, Leo grabbed a rope, two stray traffic cones, and sidewalk chalk.' },
  { start: 34.88, end: 38.66, text: 'He tied back the low branches, drew a bright stop line six feet earlier,' },
  { start: 39.08, end: 41.14, text: 'and shifted the cones to widen the turn pocket.' },
  { start: 41.74, end: 43.96, text: 'Next green light? Everyone held their breath.' },
  { start: 44.58, end: 47.76, text: 'The blue sedan stopped at the new chalk line, saw the corner clearly,' },
  { start: 48.22, end: 51.24, text: 'and the delivery van glided right past with a foot to spare.' },
  { start: 51.86, end: 53.74, text: 'Within seconds, the gridlock vanished.' },
  { start: 54.34, end: 59.8, text: "Sometimes a giant problem doesn't need a new road, just a better look at what's blocking the view." }
];

function getCaptionChunk(t) {
  const seg = CAPTION_SEGMENTS.find((s) => t >= s.start && t <= s.end + 0.12);
  if (!seg) return null;
  const words = seg.text.split(' ');
  const chunkSize = 4;
  const chunks = [];
  for (let i = 0; i < words.length; i += chunkSize) {
    chunks.push(words.slice(i, i + chunkSize));
  }
  const progress = clamp((t - seg.start) / Math.max(0.2, seg.end - seg.start), 0, 0.999);
  const idx = Math.floor(progress * chunks.length);
  const chunkWords = chunks[idx];
  const localProg = (progress * chunks.length) - idx;
  const activeWordIdx = Math.floor(localProg * chunkWords.length);
  return { words: chunkWords, activeWordIdx };
}

export function createTimelineController(scene, camera, world, captionCanvas) {
  const rigs = {
    char_leo: createCharacterRig('char_leo'),
    char_driver_blue: createCharacterRig('char_driver_blue'),
    char_driver_van: createCharacterRig('char_driver_van'),
    char_barista: createCharacterRig('char_barista'),
    char_pedestrian_1: createCharacterRig('char_pedestrian_1'),
    char_pedestrian_2: createCharacterRig('char_pedestrian_2')
  };

  // Add outside characters to scene; attach drivers to vehicle groups!
  scene.add(rigs.char_leo.group);
  scene.add(rigs.char_barista.group);
  scene.add(rigs.char_pedestrian_1.group);
  scene.add(rigs.char_pedestrian_2.group);

  // Driver inside blue sedan
  rigs.char_driver_blue.group.scale.setScalar(0.55);
  rigs.char_driver_blue.group.position.set(-0.32, 0.36, 0.20);
  world.vehicles.blueSedan.group.add(rigs.char_driver_blue.group);

  // Driver inside delivery van cab
  rigs.char_driver_van.group.scale.setScalar(0.52);
  rigs.char_driver_van.group.position.set(-0.28, 0.72, -1.65);
  world.vehicles.deliveryVan.group.add(rigs.char_driver_van.group);

  const capCtx = captionCanvas ? captionCanvas.getContext('2d') : null;

  function renderAt(t) {
    // 1. Clouds & Steam wisps
    world.clouds.forEach((c, idx) => {
      c.position.x = c.userData.baseX + Math.sin(t * 0.08 + idx) * 1.6;
    });
    world.patio.steamGroup.children.forEach((puff, idx) => {
      const cycle = ((t * 0.6 + idx * 0.33) % 1);
      puff.position.y = cycle * 0.38;
      puff.position.x = Math.sin(cycle * Math.PI * 2 + idx) * 0.03;
      puff.scale.setScalar(0.7 + cycle * 0.9);
    });

    // 2. Traffic light state
    if (t < 11.2) {
      world.trafficLight.setState('red');
    } else if (t < 17.2) {
      world.trafficLight.setState('green');
    } else if (t < 41.2) {
      world.trafficLight.setState('red');
    } else if (t < 41.7) {
      world.trafficLight.setState('amber');
    } else {
      world.trafficLight.setState('green');
    }

    // 3. Hero Bush Tie Progress
    let tieProg = 0;
    if (t >= 34.8 && t < 36.2) {
      tieProg = smoothstep((t - 34.8) / 1.4);
    } else if (t >= 36.2) {
      tieProg = 1.0;
    }
    world.heroBush.setTieProgress(tieProg);

    // 4. Chalk Stop Line Draw Progress
    if (t < 36.6) {
      world.chalkGroup.visible = false;
      world.chalkGroup.scale.x = 0.001;
    } else if (t < 38.6) {
      world.chalkGroup.visible = true;
      world.chalkGroup.scale.x = Math.max(0.02, smoothstep((t - 36.6) / 2.0));
    } else {
      world.chalkGroup.visible = true;
      world.chalkGroup.scale.x = 1.0;
    }

    // 5. Two Traffic Cones Positions
    const strayC1 = [-2.55, 0.0, 3.25];
    const strayC2 = [-3.25, 0.0, 2.45];
    const neatC1 = [-4.25, 0.16, 4.15];
    const neatC2 = [-4.45, 0.16, 5.05];
    if (t < 39.0) {
      world.cones[0].position.set(...strayC1);
      world.cones[1].position.set(...strayC2);
    } else if (t < 40.6) {
      const p1 = smoothstep((t - 39.0) / 0.85);
      const p2 = smoothstep((t - 39.6) / 0.85);
      const pos1 = lerpVec3(strayC1, neatC1, p1);
      const pos2 = lerpVec3(strayC2, neatC2, p2);
      pos1[1] += Math.sin(p1 * Math.PI) * 0.45;
      pos2[1] += Math.sin(p2 * Math.PI) * 0.45;
      world.cones[0].position.set(...pos1);
      world.cones[1].position.set(...pos2);
    } else {
      world.cones[0].position.set(...neatC1);
      world.cones[1].position.set(...neatC2);
    }

    // 6. Vehicle Positions & Motions
    updateVehicles(t, world);

    // 7. Camera Shot Interpolation
    const camState = evaluateCamera(t);
    camera.position.set(...camState.pos);
    camera.fov = camState.fov;
    camera.updateProjectionMatrix();
    camera.lookAt(...camState.lookAt);

    // 8. Characters Update
    updateCharacters(t, rigs, camera.position);

    // 9. Captions Overlay
    if (capCtx && captionCanvas) {
      renderCaptions(capCtx, captionCanvas.width, captionCanvas.height, t);
    }
  }

  return { renderAt, rigs };
}

function updateVehicles(t, world) {
  const { blueSedan, deliveryVan, greenHatch, yellowTaxi, redCoupe, scooter } = world.vehicles;

  // --- BLUE SEDAN (Northbound x = +1.9, rotY = 0) ---
  let bsZ = 3.0;
  let bsBounce = 0;
  if (t < 17.2) {
    bsZ = 3.0;
    bsBounce = (t < 8.6) ? Math.abs(Math.sin(t * 14)) * 0.04 : 0;
  } else if (t < 20.5) {
    bsZ = 5.9;
  } else if (t < 23.8) {
    bsZ = lerp(5.9, 3.0, smoothstep((t - 20.5) / 3.3));
  } else if (t < 29.4) {
    bsZ = 3.0;
  } else if (t < 41.5) {
    // Parked further back on approach while Leo fixes corner & draws chalk line
    bsZ = 12.8;
  } else if (t < 46.6) {
    bsZ = lerp(12.8, 9.65, smoothstep((t - 44.3) / 2.2));
  } else if (t < 51.6) {
    bsZ = 9.65;
  } else {
    const p = smoothstep((t - 51.6) / 6.5);
    bsZ = lerp(9.65, -24.0, p);
  }
  blueSedan.group.position.set(1.9, bsBounce, bsZ);
  blueSedan.group.rotation.y = 0;

  // --- DELIVERY VAN (Eastbound z = +1.9, rotY = -PI/2) ---
  let dvX = -2.2;
  let dvZ = 1.9;
  let dvRot = -Math.PI / 2;
  if (t < 17.2) {
    dvX = -2.2;
  } else if (t < 23.8) {
    dvX = -8.5;
  } else if (t < 27.6) {
    dvX = lerp(-8.5, -1.6, smoothstep((t - 23.8) / 3.0));
  } else if (t < 29.4) {
    dvX = -1.6;
  } else if (t < 46.5) {
    dvX = -7.6;
  } else if (t < 51.6) {
    const p = smoothstep((t - 46.5) / 4.8);
    dvX = lerp(-7.6, 12.5, p);
  } else {
    const loop = ((t - 51.6) / 8.5);
    dvX = lerp(12.5, 34.0, loop);
  }
  deliveryVan.group.position.set(dvX, 0, dvZ);
  deliveryVan.group.rotation.y = dvRot;

  // --- OTHER TRAFFIC VEHICLES ---
  // Green Hatch behind Blue Sedan (Northbound x = +1.9)
  const ghZ = t < 29.4 ? 8.2 : t < 51.6 ? 15.2 : lerp(15.2, -16.0, smoothstep((t - 52.2) / 7.5));
  greenHatch.group.position.set(1.9, (t < 8.6 ? Math.abs(Math.sin(t * 11 + 1)) * 0.035 : 0), ghZ);
  greenHatch.group.rotation.y = 0;

  // Yellow Taxi (Southbound x = -1.9, rotY = PI)
  const ytZ = t < 29.4 ? -6.4 : t < 51.6 ? -9.5 : lerp(-9.5, 22.0, smoothstep((t - 51.8) / 7.8));
  yellowTaxi.group.position.set(-1.9, (t < 8.6 ? Math.abs(Math.sin(t * 12 + 2)) * 0.035 : 0), ytZ);
  yellowTaxi.group.rotation.y = Math.PI;

  // Red Coupe (Westbound z = -1.9, rotY = PI/2)
  const rcX = t < 29.4 ? 6.4 : t < 51.6 ? 9.6 : lerp(9.6, -24.0, smoothstep((t - 52.0) / 7.6));
  redCoupe.group.position.set(rcX, (t < 8.6 ? Math.abs(Math.sin(t * 13 + 3)) * 0.035 : 0), -1.9);
  redCoupe.group.rotation.y = Math.PI / 2;

  // Delivery Scooter parked by SE hardware store, then zips Westbound after 53s
  if (t < 53.0) {
    scooter.group.position.set(5.2, 0.16, 6.2);
    scooter.group.rotation.y = -0.35;
  } else {
    const sp = smoothstep((t - 53.0) / 6.5);
    scooter.group.position.set(lerp(16.0, -22.0, sp), 0, -1.9);
    scooter.group.rotation.y = Math.PI / 2;
  }

  // Spin wheels proportionally to position
  for (const v of [blueSedan, deliveryVan, greenHatch, yellowTaxi, redCoupe, scooter]) {
    const dist = v.group.position.x + v.group.position.z;
    for (const w of v.wheels) {
      w.rotation.x = dist * 1.4;
    }
  }
}

function evaluateCamera(t) {
  // Shot 1: 0.0 - 8.6 (Unobstructed aerial sweep straight down over the 4-way gridlock)
  if (t < 8.6) {
    const p = smoothstep(t / 8.6);
    return {
      pos: lerpVec3([3.8, 17.5, 13.5], [3.2, 7.6, 11.4], p),
      lookAt: lerpVec3([0.0, 0.6, 0.8], [-1.0, 1.0, 2.8], p),
      fov: lerp(46, 44, p)
    };
  }
  // Shot 2: 8.6 - 17.2 (Traffic light -> clean hero medium shot of Leo at bakery patio)
  if (t < 17.2) {
    if (t < 12.2) {
      const p = smoothstep((t - 8.6) / 3.6);
      return {
        pos: lerpVec3([0.5, 3.6, 6.2], [-1.2, 2.6, 9.8], p),
        lookAt: lerpVec3([1.8, 3.4, -3.5], [-4.8, 1.3, 7.6], p),
        fov: 40
      };
    }
    const p = smoothstep((t - 12.2) / 5.0);
    return {
      pos: lerpVec3([-1.2, 2.6, 9.8], [-1.8, 2.05, 8.6], p),
      lookAt: lerpVec3([-5.5, 1.15, 7.85], [-5.5, 1.2, 7.8], p),
      fov: lerp(40, 38, p)
    };
  }
  // Shot 3: 17.2 - 29.4 (Clear blind-corner framing: sedan creeping past line + hero bush + van)
  if (t < 29.4) {
    if (t < 23.6) {
      const p = smoothstep((t - 17.2) / 6.4);
      return {
        pos: lerpVec3([3.8, 3.2, 12.8], [2.4, 2.4, 10.6], p),
        lookAt: lerpVec3([-1.2, 1.0, 3.6], [0.2, 0.9, 3.2], p),
        fov: 44
      };
    }
    const p = smoothstep((t - 23.6) / 5.8);
    return {
      pos: lerpVec3([2.4, 2.4, 10.6], [4.5, 12.2, 12.4], p),
      lookAt: lerpVec3([-0.5, 1.0, 2.0], [0.0, 0.7, 1.0], p),
      fov: lerp(44, 46, p)
    };
  }
  // Shot 4: 29.4 - 36.3 (Leo walks to corner with props & ties back bush)
  if (t < 36.3) {
    const p = smoothstep((t - 29.4) / 6.9);
    return {
      pos: lerpVec3([-0.6, 2.35, 9.8], [0.2, 2.15, 7.9], p),
      lookAt: lerpVec3([-4.4, 1.1, 6.0], [-3.85, 1.1, 4.45], p),
      fov: 42
    };
  }
  // Shot 5: 36.3 - 41.5 (Unobstructed chalk draw + cone shift widening turn pocket)
  if (t < 41.5) {
    if (t < 38.8) {
      const p = smoothstep((t - 36.3) / 2.5);
      return {
        pos: lerpVec3([1.8, 2.9, 2.8], [2.4, 3.1, 3.4], p),
        lookAt: lerpVec3([1.6, 0.5, 7.6], [1.9, 0.5, 7.6], p),
        fov: 45
      };
    }
    const p = smoothstep((t - 38.8) / 2.7);
    return {
      pos: lerpVec3([2.6, 3.0, 9.6], [3.6, 4.2, 9.4], p),
      lookAt: lerpVec3([-2.6, 0.7, 4.2], [-1.8, 0.8, 3.8], p),
      fov: 44
    };
  }
  // Shot 6: 41.5 - 51.6 (Green light -> Blue sedan stops at chalk -> Van glides past!)
  if (t < 51.6) {
    if (t < 44.2) {
      const p = smoothstep((t - 41.5) / 2.7);
      return {
        pos: lerpVec3([0.8, 2.6, 4.8], [3.8, 3.2, 11.2], p),
        lookAt: lerpVec3([1.4, 4.4, -4.5], [1.4, 1.2, 4.5], p),
        fov: 44
      };
    }
    const p = smoothstep((t - 44.2) / 7.4);
    return {
      pos: lerpVec3([6.2, 3.8, 13.8], [7.8, 5.4, 13.2], p),
      lookAt: lerpVec3([0.8, 1.0, 5.0], [0.8, 1.1, 3.0], p),
      fov: 46
    };
  }
  // Shot 7: 51.6 - 60.03 (Flowing traffic -> Leo raises coffee -> Rising wide crane)
  if (t < 54.4) {
    const p = smoothstep((t - 51.6) / 2.8);
    return {
      pos: lerpVec3([7.8, 5.4, 13.2], [4.2, 6.2, 11.8], p),
      lookAt: lerpVec3([0.0, 1.0, 0.5], [-0.4, 1.0, 1.0], p),
      fov: 46
    };
  }
  const p = smoothstep((t - 54.4) / 5.6);
  return {
    pos: lerpVec3([-1.8, 2.1, 9.6], [4.5, 16.5, 14.5], p),
    lookAt: lerpVec3([-5.3, 1.2, 7.8], [-0.5, 1.1, 0.8], p),
    fov: lerp(38, 46, p)
  };
}

function updateCharacters(t, rigs, cameraPos) {
  const blink = (offset) => {
    const cycle = (t + offset) % 3.4;
    return cycle > 3.24;
  };

  // --- LEO ---
  let leoPos = [-4.8, 0.16, 6.2];
  let leoState = { view: 'three_quarter', pose: 'stand', expression: 'thinking', facing: 1, prop: 'none', phase: t * 0.5, blink: blink(0.2) };

  if (t < 8.6) {
    leoPos = [-4.7, 0.16, 6.0];
    leoState = { ...leoState, view: 'three_quarter', pose: 'stand', expression: 'thinking', facing: 1 };
  } else if (t < 17.2) {
    leoPos = [-5.48, 0.16, 7.92];
    leoState = {
      ...leoState,
      view: 'three_quarter',
      pose: 'sit',
      expression: t > 15.6 ? 'aha' : 'thinking',
      facing: 1
    };
  } else if (t < 29.4) {
    leoPos = [-4.9, 0.16, 6.4];
    leoState = { ...leoState, view: 'three_quarter', pose: 'stand', expression: 'focused', facing: 1 };
  } else if (t < 32.5) {
    const p = smoothstep((t - 29.4) / 3.1);
    leoPos = lerpVec3([-5.0, 0.16, 7.0], [-3.95, 0.16, 4.85], p);
    leoState = { ...leoState, view: 'three_quarter', pose: 'walk', expression: 'focused', facing: 1, prop: 'cones', phase: t * 1.8 };
  } else if (t < 34.7) {
    leoPos = [-3.95, 0.16, 4.75];
    leoState = { ...leoState, view: 'three_quarter', pose: 'stand', expression: 'focused', facing: -1, prop: 'rope', phase: t * 0.6 };
  } else if (t < 36.4) {
    leoPos = [-3.75, 0.16, 4.55];
    leoState = { ...leoState, view: 'profile', pose: 'tie', expression: 'focused', facing: -1, prop: 'rope', phase: t * 1.4 };
  } else if (t < 38.8) {
    const p = smoothstep((t - 36.6) / 2.0);
    leoPos = [lerp(0.5, 3.4, p), 0.0, 7.85];
    leoState = { ...leoState, view: 'profile', pose: 'kneel', expression: 'focused', facing: 1, prop: 'chalk', phase: t * 1.5 };
  } else if (t < 40.9) {
    const p = smoothstep((t - 38.8) / 2.1);
    leoPos = lerpVec3([2.2, 0.0, 6.2], [-3.85, 0.16, 4.85], p);
    leoState = { ...leoState, view: 'three_quarter', pose: 'walk', expression: 'smile', facing: -1, prop: 'cones', phase: t * 1.8 };
  } else if (t < 52.0) {
    leoPos = [-4.6, 0.16, 5.6];
    leoState = { ...leoState, view: 'three_quarter', pose: 'stand', expression: t > 48.0 ? 'smile' : 'focused', facing: 1 };
  } else {
    leoPos = [-5.45, 0.16, 7.85];
    leoState = { ...leoState, view: 'three_quarter', pose: 'raise_cup', expression: 'happy', facing: 1 };
  }
  rigs.char_leo.group.position.set(...leoPos);
  rigs.char_leo.update(leoState, cameraPos);

  // --- BLUE SEDAN DRIVER (inside cab) ---
  let dbExpr = 'annoyed';
  if (t >= 20.3 && t < 29.4) dbExpr = 'squint';
  else if (t >= 44.5 && t < 51.6) dbExpr = 'relieved';
  else if (t >= 51.6) dbExpr = 'happy';
  rigs.char_driver_blue.update({
    view: 'three_quarter',
    pose: 'in_car',
    expression: dbExpr,
    facing: 1,
    blink: blink(1.1),
    phase: t * 0.5
  }, cameraPos);

  // --- DELIVERY VAN DRIVER (inside cab) ---
  let dvExpr = 'frustrated';
  if (t >= 29.4 && t < 46.5) dvExpr = 'thinking';
  else if (t >= 46.5) dvExpr = 'happy';
  rigs.char_driver_van.update({
    view: 'three_quarter',
    pose: 'in_car',
    expression: dvExpr,
    facing: 1,
    blink: blink(2.0),
    phase: t * 0.5
  }, cameraPos);

  // --- BARISTA ON BAKERY DOORSTEP ---
  rigs.char_barista.group.position.set(-5.35, 0.16, 8.95);
  rigs.char_barista.update({
    view: 'three_quarter',
    pose: t > 49.0 ? 'wave' : 'stand',
    expression: t > 48.0 ? 'cheer' : 'curious',
    facing: 1,
    blink: blink(0.7),
    phase: t * 0.7
  }, cameraPos);

  // --- SIDEWALK PEDESTRIANS (strolling on sidewalks for lively world depth) ---
  const p1X = lerp(-12.5, 4.5, ((t * 0.045) % 1));
  rigs.char_pedestrian_1.group.position.set(p1X, 0.16, -4.85);
  rigs.char_pedestrian_1.update({
    view: 'profile',
    pose: 'walk',
    expression: t > 50 ? 'smile' : 'calm',
    facing: 1,
    blink: blink(1.5),
    phase: t * 1.4
  }, cameraPos);

  const p2Z = lerp(13.5, -10.5, ((t * 0.04 + 0.35) % 1));
  rigs.char_pedestrian_2.group.position.set(4.85, 0.16, p2Z);
  rigs.char_pedestrian_2.update({
    view: 'three_quarter',
    pose: 'walk',
    expression: t > 50 ? 'smile' : 'calm',
    facing: -1,
    blink: blink(2.6),
    phase: t * 1.4
  }, cameraPos);
}

function renderCaptions(ctx, width, height, t) {
  ctx.clearRect(0, 0, width, height);
  const chunk = getCaptionChunk(t);
  if (!chunk) return;

  ctx.save();
  ctx.font = '900 58px "DejaVu Sans", Arial, sans-serif';
  ctx.textBaseline = 'middle';

  const spaceW = 16;
  const wordWidths = chunk.words.map((w) => ctx.measureText(w).width);
  const totalW = wordWidths.reduce((a, b) => a + b, 0) + spaceW * (chunk.words.length - 1);

  // Lower-middle safe zone for 9:16 vertical shorts
  const y = height * 0.73;
  let x = (width - totalW) / 2;

  chunk.words.forEach((word, i) => {
    const isActive = i === chunk.activeWordIdx;
    const scale = isActive ? 1.07 : 1.0;
    const cx = x + wordWidths[i] / 2;

    ctx.save();
    ctx.translate(cx, y);
    ctx.scale(scale, scale);
    ctx.textAlign = 'center';
    ctx.lineJoin = 'round';
    ctx.lineWidth = 14;
    ctx.strokeStyle = '#111319';
    ctx.strokeText(word, 0, 0);
    ctx.fillStyle = isActive ? '#ffe052' : '#ffffff';
    ctx.fillText(word, 0, 0);
    ctx.restore();

    x += wordWidths[i] + spaceW;
  });

  ctx.restore();
}
