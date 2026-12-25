import * as THREE from 'three';

/**
 * Ricks Clips-inspired expressive 2D character rigs rendered onto world-space
 * depth-tested planes with contact shadows, pose swaps, view angles, and blinks.
 */
export const CHARACTER_SPECS = {
  char_leo: {
    name: 'Leo',
    shirt: '#2a9d8f',
    shirtShade: '#1f7a6f',
    pants: '#2c3340',
    shoes: '#f4f4f6',
    hair: '#3b2419',
    hairStyle: 'swept',
    hat: null,
    heightWorld: 1.78
  },
  char_driver_blue: {
    name: 'Sedan Driver',
    shirt: '#f2b705',
    shirtShade: '#c99304',
    pants: '#364156',
    shoes: '#e6e6ea',
    hair: '#4a3122',
    hairStyle: 'short',
    hat: { color: '#d93829', shade: '#a6261a', type: 'cap' },
    heightWorld: 1.72
  },
  char_driver_van: {
    name: 'Van Driver',
    shirt: '#e76f51',
    shirtShade: '#bf5439',
    pants: '#2e3c4f',
    shoes: '#333338',
    hair: '#2b221e',
    hairStyle: 'short',
    hat: { color: '#264653', shade: '#19303a', type: 'visor' },
    heightWorld: 1.76
  },
  char_barista: {
    name: 'Barista',
    shirt: '#faf6ef',
    shirtShade: '#ddd4c4',
    apron: '#4e8c6f',
    pants: '#2c303a',
    shoes: '#222429',
    hair: '#2f1e18',
    hairStyle: 'bun',
    hat: null,
    heightWorld: 1.72
  },
  char_pedestrian_1: {
    name: 'Pedestrian 1',
    shirt: '#e05d5d',
    shirtShade: '#b84242',
    pants: '#38465c',
    shoes: '#ffffff',
    hair: '#5c3824',
    hairStyle: 'bob',
    hat: null,
    heightWorld: 1.70
  },
  char_pedestrian_2: {
    name: 'Pedestrian 2',
    shirt: '#4a76a8',
    shirtShade: '#355880',
    pants: '#2c2f36',
    shoes: '#d9d9df',
    hair: '#2a201b',
    hairStyle: 'short',
    hat: { color: '#d9822b', shade: '#b3661c', type: 'beanie' },
    heightWorld: 1.74
  }
};

export function createCharacterRig(id) {
  const spec = CHARACTER_SPECS[id];
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 768;
  const ctx = canvas.getContext('2d');

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.minFilter = THREE.LinearFilter;
  texture.magFilter = THREE.LinearFilter;

  const group = new THREE.Group();
  const h = spec.heightWorld;
  const w = h * (512 / 768);

  const spriteMat = new THREE.MeshBasicMaterial({
    map: texture,
    transparent: false,
    alphaTest: 0.45,
    side: THREE.DoubleSide
  });
  const spriteGeo = new THREE.PlaneGeometry(w, h);
  const spriteMesh = new THREE.Mesh(spriteGeo, spriteMat);
  spriteMesh.position.y = h * 0.5;
  spriteMesh.castShadow = false;
  group.add(spriteMesh);

  // Soft ground contact shadow disc
  const shadowCanvas = document.createElement('canvas');
  shadowCanvas.width = 128;
  shadowCanvas.height = 128;
  const sctx = shadowCanvas.getContext('2d');
  const grad = sctx.createRadialGradient(64, 64, 8, 64, 64, 60);
  grad.addColorStop(0, 'rgba(18, 22, 30, 0.42)');
  grad.addColorStop(1, 'rgba(18, 22, 30, 0.0)');
  sctx.fillStyle = grad;
  sctx.fillRect(0, 0, 128, 128);
  const shadowTex = new THREE.CanvasTexture(shadowCanvas);
  const shadowMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(0.95, 0.65),
    new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false })
  );
  shadowMesh.rotation.x = -Math.PI / 2;
  shadowMesh.position.y = 0.02;
  group.add(shadowMesh);

  let lastKey = '';

  function update(state, cameraPos) {
    // Billboard smoothly around Y toward camera while preserving facing left/right flip
    if (cameraPos) {
      const dx = cameraPos.x - group.position.x;
      const dz = cameraPos.z - group.position.z;
      spriteMesh.rotation.y = Math.atan2(dx, dz);
    }

    const quantizedPhase = Math.round((state.phase || 0) * 18) / 18;
    const key = [
      state.view || 'three_quarter',
      state.pose || 'stand',
      state.expression || 'calm',
      state.blink ? 1 : 0,
      state.mouthOpen ? Math.round(state.mouthOpen * 4) : 0,
      state.facing || 1,
      state.prop || 'none',
      quantizedPhase
    ].join('|');

    if (key === lastKey) return;
    lastKey = key;

    drawCharacter(ctx, spec, {
      ...state,
      phase: quantizedPhase
    });
    texture.needsUpdate = true;

    // Shadow visibility (hide when seated inside vehicle)
    shadowMesh.visible = state.pose !== 'in_car';
  }

  return { id, group, spriteMesh, shadowMesh, update };
}

function drawCharacter(ctx, spec, st) {
  ctx.clearRect(0, 0, 512, 768);
  ctx.save();

  const facing = st.facing === -1 ? -1 : 1;
  ctx.translate(256, 0);
  ctx.scale(facing, 1);

  const view = st.view || 'three_quarter'; // front | three_quarter | profile | rear
  const pose = st.pose || 'stand'; // stand | walk | sit | kneel | tie | in_car | raise_cup | wave
  const phase = st.phase || 0;
  const ink = '#17171e';

  const walkSwing = pose === 'walk' ? Math.sin(phase * Math.PI * 2) : 0;
  const walkBounce = pose === 'walk' ? Math.abs(Math.cos(phase * Math.PI * 2)) * 12 : 0;
  const idleBreath = Math.sin(phase * Math.PI * 2) * 3;

  // Vertical anchor offsets
  let hipY = 535 - walkBounce;
  let torsoTopY = 365 - walkBounce + idleBreath;
  let headY = 215 - walkBounce + idleBreath;
  let torsoLean = 0;

  if (pose === 'kneel') {
    hipY = 620;
    torsoTopY = 460;
    headY = 315;
    torsoLean = 0.24;
  } else if (pose === 'sit') {
    hipY = 565;
    torsoTopY = 405 + idleBreath;
    headY = 258 + idleBreath;
  } else if (pose === 'in_car') {
    hipY = 540;
    torsoTopY = 390 + idleBreath;
    headY = 245 + idleBreath;
  } else if (pose === 'tie') {
    hipY = 535;
    torsoTopY = 375;
    headY = 230;
    torsoLean = 0.16;
  }

  // --- LEGS ---
  if (pose !== 'in_car') {
    if (pose === 'sit') {
      drawLimb(ctx, -26, hipY, -28, hipY + 35, 38, hipY + 95, spec.pants, spec.shoes, ink);
      drawLimb(ctx, 22, hipY, 44, hipY + 30, 88, hipY + 100, spec.pants, spec.shoes, ink);
    } else if (pose === 'kneel') {
      // Back knee on ground, front foot planted
      drawLimb(ctx, -22, hipY, -44, hipY + 80, -86, hipY + 105, spec.pants, spec.shoes, ink);
      drawLimb(ctx, 26, hipY, 68, hipY + 25, 62, hipY + 115, spec.pants, spec.shoes, ink);
    } else {
      const lAngle = walkSwing * 0.58;
      const rAngle = -walkSwing * 0.58;
      drawLeg(ctx, -24, hipY, lAngle, 185, spec.pants, spec.shoes, ink);
      drawLeg(ctx, 24, hipY, rAngle, 185, spec.pants, spec.shoes, ink);
    }
  }

  // --- BACK ARM ---
  const backArmShoulderX = view === 'profile' ? -8 : -44;
  if (pose === 'tie') {
    drawArm(ctx, backArmShoulderX, torsoTopY + 26, 65, -20, 128, -50, '#fff4e2', ink);
  } else if (pose === 'kneel') {
    drawArm(ctx, backArmShoulderX, torsoTopY + 28, -18, 45, 5, 92, '#fff4e2', ink);
  } else if (pose === 'raise_cup') {
    drawArm(ctx, backArmShoulderX, torsoTopY + 26, -34, 48, -22, 96, '#fff4e2', ink);
  } else if (pose === 'wave') {
    const waveOffset = Math.sin(phase * Math.PI * 4) * 18;
    drawArm(ctx, backArmShoulderX, torsoTopY + 26, -55, -20, -68 + waveOffset, -75, '#fff4e2', ink);
  } else if (pose === 'sit') {
    drawArm(ctx, backArmShoulderX, torsoTopY + 26, -15, 55, 20, 75, '#fff4e2', ink);
  } else {
    const bSwing = -walkSwing * 38;
    drawArm(ctx, backArmShoulderX, torsoTopY + 26, -24 + bSwing * 0.5, 52, -18 + bSwing, 102, '#fff4e2', ink);
  }

  // --- TORSO ---
  ctx.save();
  ctx.translate(0, hipY);
  ctx.rotate(torsoLean);
  ctx.translate(0, -hipY);

  const torsoW = view === 'profile' ? 68 : 98;
  const torsoH = hipY - torsoTopY + 20;
  roundRectPath(ctx, -torsoW / 2, torsoTopY, torsoW, torsoH, 32);
  ctx.fillStyle = spec.shirt;
  ctx.fill();
  // Subtle right-side shading
  ctx.save();
  ctx.clip();
  ctx.fillStyle = spec.shirtShade;
  ctx.fillRect(torsoW * 0.1, torsoTopY, torsoW * 0.5, torsoH);
  if (spec.apron) {
    ctx.fillStyle = spec.apron;
    ctx.fillRect(-torsoW * 0.36, torsoTopY + 34, torsoW * 0.72, torsoH - 30);
    ctx.strokeStyle = ink;
    ctx.lineWidth = 5;
    ctx.strokeRect(-torsoW * 0.36, torsoTopY + 34, torsoW * 0.72, torsoH - 30);
  }
  ctx.restore();

  roundRectPath(ctx, -torsoW / 2, torsoTopY, torsoW, torsoH, 32);
  ctx.lineWidth = 8;
  ctx.strokeStyle = ink;
  ctx.stroke();

  // Collar / shirt detail
  if (view !== 'rear') {
    ctx.beginPath();
    ctx.moveTo(-16, torsoTopY + 6);
    ctx.quadraticCurveTo(0, torsoTopY + 24, 16, torsoTopY + 6);
    ctx.lineWidth = 5;
    ctx.strokeStyle = ink;
    ctx.stroke();
  }
  ctx.restore();

  // --- HEAD (Oversized rounded off-white Ricks Clips head) ---
  ctx.save();
  const headCenterX = torsoLean * 120;
  ctx.translate(headCenterX, headY);

  const headR = 114;
  // Neck (overlaps torso top so head is never detached)
  ctx.fillStyle = '#f5e4ca';
  ctx.strokeStyle = ink;
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.roundRect(-17, headR - 18, 34, 52, 10);
  ctx.fill();
  ctx.stroke();

  // Main head sphere silhouette
  ctx.beginPath();
  ctx.ellipse(0, 0, headR * 1.03, headR, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#fff5e4';
  ctx.fill();

  // Soft cel shadow along lower-left/back edge
  ctx.save();
  ctx.clip();
  ctx.fillStyle = 'rgba(222, 196, 164, 0.45)';
  ctx.beginPath();
  ctx.ellipse(-28, 12, headR * 1.05, headR * 1.05, 0, 0, Math.PI * 2);
  ctx.rect(-140, -140, 280, 280);
  ctx.fill('evenodd');
  ctx.restore();

  ctx.beginPath();
  ctx.ellipse(0, 0, headR * 1.03, headR, 0, 0, Math.PI * 2);
  ctx.lineWidth = 8.5;
  ctx.strokeStyle = ink;
  ctx.stroke();

  // Ear
  if (view === 'three_quarter' || view === 'profile') {
    const earX = view === 'profile' ? -18 : -94;
    ctx.beginPath();
    ctx.ellipse(earX, 14, 15, 20, -0.15, 0, Math.PI * 2);
    ctx.fillStyle = '#fae8cf';
    ctx.fill();
    ctx.lineWidth = 6.5;
    ctx.strokeStyle = ink;
    ctx.stroke();
  }

  // Facial features (unless rear view)
  if (view !== 'rear') {
    const lookShiftX = view === 'front' ? 0 : view === 'three_quarter' ? 28 : 56;
    drawFace(ctx, lookShiftX, st.expression || 'calm', st.blink, st.mouthOpen || 0, view);
  }

  // Hair & optional hat
  drawHairAndHat(ctx, spec, view, headR, ink);

  ctx.restore();

  // --- FRONT ARM + PROPS ---
  const frontArmShoulderX = view === 'profile' ? 6 : 42;
  if (pose === 'tie') {
    drawArm(ctx, frontArmShoulderX, torsoTopY + 26, 75, -8, 134, -36, '#fff4e2', ink);
  } else if (pose === 'kneel') {
    const sweep = Math.sin(phase * Math.PI * 6) * 28;
    drawArm(ctx, frontArmShoulderX, torsoTopY + 28, 45, 58, 72 + sweep, 108, '#fff4e2', ink);
    // Chalk stick in hand
    if (st.prop === 'chalk') {
      ctx.save();
      ctx.translate(frontArmShoulderX + 76 + sweep, torsoTopY + 136);
      ctx.rotate(0.5);
      ctx.fillStyle = '#fff59d';
      ctx.strokeStyle = ink;
      ctx.lineWidth = 4;
      ctx.fillRect(-6, -14, 12, 28);
      ctx.strokeRect(-6, -14, 12, 28);
      ctx.restore();
    }
  } else if (pose === 'raise_cup') {
    drawArm(ctx, frontArmShoulderX, torsoTopY + 26, 48, -10, 74, -56, '#fff4e2', ink);
    // Coffee mug in hand
    ctx.save();
    ctx.translate(frontArmShoulderX + 78, torsoTopY - 34);
    ctx.fillStyle = '#f8f5ee';
    ctx.strokeStyle = ink;
    ctx.lineWidth = 4.5;
    ctx.fillRect(-14, -18, 28, 32);
    ctx.strokeRect(-14, -18, 28, 32);
    ctx.beginPath();
    ctx.arc(14, -2, 8, -Math.PI / 2, Math.PI / 2);
    ctx.stroke();
    ctx.restore();
  } else if (pose === 'sit') {
    drawArm(ctx, frontArmShoulderX, torsoTopY + 26, 18, 52, 42, 74, '#fff4e2', ink);
  } else {
    const fSwing = walkSwing * 40;
    if (st.prop === 'cones') {
      drawArm(ctx, frontArmShoulderX, torsoTopY + 26, 36, 42, 72, 26, '#fff4e2', ink);
      // Small orange cone held in hand
      drawMiniCone(ctx, frontArmShoulderX + 78, torsoTopY + 42, ink);
    } else if (st.prop === 'rope') {
      drawArm(ctx, frontArmShoulderX, torsoTopY + 26, 34, 46, 66, 36, '#fff4e2', ink);
      drawMiniRope(ctx, frontArmShoulderX + 68, torsoTopY + 66, ink);
    } else {
      drawArm(ctx, frontArmShoulderX, torsoTopY + 26, 20 + fSwing * 0.5, 52, 18 + fSwing, 102, '#fff4e2', ink);
    }
  }

  ctx.restore();
}

function drawFace(ctx, ox, expression, blink, mouthOpen, view) {
  const ink = '#17171e';
  const eyeDist = view === 'profile' ? 18 : 34;
  const eyeY = -6;

  // Eyes
  const eyePairs = view === 'profile' ? [ox + 16] : [ox - eyeDist, ox + eyeDist * 0.85];
  for (const ex of eyePairs) {
    if (blink) {
      ctx.beginPath();
      ctx.moveTo(ex - 11, eyeY);
      ctx.quadraticCurveTo(ex, eyeY + 6, ex + 11, eyeY);
      ctx.lineWidth = 6;
      ctx.strokeStyle = ink;
      ctx.stroke();
    } else if (expression === 'happy' || expression === 'relieved' || expression === 'cheer') {
      ctx.beginPath();
      ctx.moveTo(ex - 11, eyeY + 3);
      ctx.quadraticCurveTo(ex, eyeY - 12, ex + 11, eyeY + 3);
      ctx.lineWidth = 6;
      ctx.strokeStyle = ink;
      ctx.stroke();
    } else if (expression === 'squint') {
      ctx.beginPath();
      ctx.ellipse(ex, eyeY, 10, 5, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#ffffff';
      ctx.fill();
      ctx.lineWidth = 4.5;
      ctx.strokeStyle = ink;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(ex + 3, eyeY, 4, 0, Math.PI * 2);
      ctx.fillStyle = ink;
      ctx.fill();
    } else {
      const rY = expression === 'aha' || expression === 'surprised' ? 14 : 11;
      ctx.beginPath();
      ctx.ellipse(ex, eyeY, 9.5, rY, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#ffffff';
      ctx.fill();
      ctx.lineWidth = 4.5;
      ctx.strokeStyle = ink;
      ctx.stroke();
      // Pupil
      ctx.beginPath();
      ctx.arc(ex + 2.5, eyeY + 1, 5.2, 0, Math.PI * 2);
      ctx.fillStyle = ink;
      ctx.fill();
      ctx.beginPath();
      ctx.arc(ex + 4, eyeY - 2, 2.0, 0, Math.PI * 2);
      ctx.fillStyle = '#ffffff';
      ctx.fill();
    }
  }

  // Eyebrows
  const browPairs = view === 'profile' ? [{ x: ox + 14, side: 1 }] : [{ x: ox - eyeDist, side: -1 }, { x: ox + eyeDist * 0.85, side: 1 }];
  for (const b of browPairs) {
    let tilt = 0;
    let yOff = -24;
    if (expression === 'annoyed' || expression === 'frustrated') {
      tilt = b.side * -0.35;
      yOff = -20;
    } else if (expression === 'thinking' || expression === 'focused') {
      tilt = b.side * -0.18;
      yOff = -23;
    } else if (expression === 'aha' || expression === 'surprised' || expression === 'amazed') {
      yOff = -32;
    }
    ctx.save();
    ctx.translate(b.x, yOff);
    ctx.rotate(tilt);
    ctx.beginPath();
    ctx.moveTo(-12, 0);
    ctx.lineTo(12, 0);
    ctx.lineWidth = 5.5;
    ctx.lineCap = 'round';
    ctx.strokeStyle = ink;
    ctx.stroke();
    ctx.restore();
  }

  // Simple cute curved nose hint on 3/4 & profile
  if (view === 'three_quarter' || view === 'profile') {
    ctx.beginPath();
    ctx.arc(ox + (view === 'profile' ? 42 : 12), 14, 7, -Math.PI * 0.45, Math.PI * 0.45);
    ctx.lineWidth = 4.5;
    ctx.strokeStyle = ink;
    ctx.stroke();
  }

  // Mouth
  const mx = ox + (view === 'profile' ? 14 : 0);
  const my = 44;
  ctx.strokeStyle = ink;
  ctx.lineWidth = 5.5;
  ctx.lineCap = 'round';
  if (mouthOpen > 0.15) {
    ctx.beginPath();
    ctx.ellipse(mx, my + 2, 13, 6 + mouthOpen * 10, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#a83c3c';
    ctx.fill();
    ctx.stroke();
  } else if (expression === 'smile' || expression === 'happy' || expression === 'relieved' || expression === 'cheer') {
    ctx.beginPath();
    ctx.moveTo(mx - 18, my - 2);
    ctx.quadraticCurveTo(mx, my + 16, mx + 20, my - 4);
    ctx.stroke();
  } else if (expression === 'annoyed' || expression === 'frustrated') {
    ctx.beginPath();
    ctx.moveTo(mx - 16, my + 8);
    ctx.quadraticCurveTo(mx, my - 8, mx + 16, my + 8);
    ctx.stroke();
  } else if (expression === 'aha' || expression === 'surprised' || expression === 'amazed') {
    ctx.beginPath();
    ctx.ellipse(mx, my + 3, 10, 12, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#a83c3c';
    ctx.fill();
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.moveTo(mx - 13, my + 2);
    ctx.quadraticCurveTo(mx, my + 6, mx + 14, my + 1);
    ctx.stroke();
  }
}

function drawHairAndHat(ctx, spec, view, headR, ink) {
  ctx.fillStyle = spec.hair;
  ctx.strokeStyle = ink;
  ctx.lineWidth = 7;

  if (view === 'rear') {
    ctx.beginPath();
    ctx.arc(0, -10, headR * 1.05, Math.PI * 0.9, Math.PI * 2.1);
    ctx.quadraticCurveTo(60, 40, 0, 50);
    ctx.quadraticCurveTo(-60, 40, -headR * 1.0, -10);
    ctx.fill();
    ctx.stroke();
  } else if (spec.hairStyle === 'swept') {
    ctx.beginPath();
    ctx.moveTo(-108, -28);
    ctx.bezierCurveTo(-112, -118, 45, -145, 102, -62);
    ctx.quadraticCurveTo(55, -72, 18, -56);
    ctx.quadraticCurveTo(-30, -90, -76, -34);
    ctx.quadraticCurveTo(-96, -8, -108, -28);
    ctx.fill();
    ctx.stroke();
  } else if (spec.hairStyle === 'bun') {
    ctx.beginPath();
    ctx.arc(-88, -76, 34, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, -24, headR * 1.02, Math.PI * 1.05, Math.PI * 1.95);
    ctx.quadraticCurveTo(20, -70, -108, -24);
    ctx.fill();
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.arc(0, -26, headR * 1.02, Math.PI * 1.04, Math.PI * 1.96);
    ctx.quadraticCurveTo(0, -72, -headR * 1.0, -26);
    ctx.fill();
    ctx.stroke();
  }

  if (spec.hat) {
    ctx.fillStyle = spec.hat.color;
    ctx.strokeStyle = ink;
    ctx.lineWidth = 7;
    if (spec.hat.type === 'cap' || spec.hat.type === 'visor') {
      ctx.beginPath();
      ctx.arc(0, -48, headR * 0.96, Math.PI, Math.PI * 2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Brim
      ctx.beginPath();
      ctx.ellipse(54, -46, 58, 13, 0.08, 0, Math.PI * 2);
      ctx.fillStyle = spec.hat.shade;
      ctx.fill();
      ctx.stroke();
    } else if (spec.hat.type === 'beanie') {
      ctx.beginPath();
      ctx.arc(0, -56, headR * 0.92, Math.PI, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      roundRectPath(ctx, -104, -68, 208, 28, 14);
      ctx.fillStyle = spec.hat.shade;
      ctx.fill();
      ctx.stroke();
    }
  }
}

function drawLeg(ctx, x, y, angle, len, pantsColor, shoeColor, ink) {
  const kx = x + Math.sin(angle) * (len * 0.5);
  const ky = y + Math.cos(angle) * (len * 0.5);
  const fx = kx + Math.sin(angle * 0.85) * (len * 0.5);
  const fy = ky + Math.cos(angle * 0.85) * (len * 0.5);
  drawLimb(ctx, x, y, kx, ky, fx, fy, pantsColor, shoeColor, ink);
}

function drawLimb(ctx, x0, y0, x1, y1, x2, y2, pantsColor, shoeColor, ink) {
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(x0, y0);
  ctx.lineTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.strokeStyle = ink;
  ctx.lineWidth = 30;
  ctx.stroke();
  ctx.strokeStyle = pantsColor;
  ctx.lineWidth = 17;
  ctx.stroke();

  // Shoe
  ctx.beginPath();
  ctx.ellipse(x2 + 12, y2 + 6, 22, 11, 0, 0, Math.PI * 2);
  ctx.fillStyle = shoeColor;
  ctx.fill();
  ctx.lineWidth = 6;
  ctx.strokeStyle = ink;
  ctx.stroke();
}

function drawArm(ctx, sx, sy, exOff, eyOff, hxOff, hyOff, handColor, ink) {
  const ex = sx + exOff;
  const ey = sy + eyOff;
  const hx = sx + hxOff;
  const hy = sy + hyOff;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(sx, sy);
  ctx.lineTo(ex, ey);
  ctx.lineTo(hx, hy);
  ctx.strokeStyle = ink;
  ctx.lineWidth = 18;
  ctx.stroke();
  // Round hand
  ctx.beginPath();
  ctx.arc(hx, hy, 12, 0, Math.PI * 2);
  ctx.fillStyle = handColor;
  ctx.fill();
  ctx.lineWidth = 5;
  ctx.strokeStyle = ink;
  ctx.stroke();
}

function drawMiniCone(ctx, x, y, ink) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = '#ff6d1f';
  ctx.strokeStyle = ink;
  ctx.lineWidth = 4.5;
  ctx.beginPath();
  ctx.moveTo(-18, 22);
  ctx.lineTo(18, 22);
  ctx.lineTo(6, -24);
  ctx.lineTo(-6, -24);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(-10, -4, 20, 10);
  ctx.restore();
}

function drawMiniRope(ctx, x, y, ink) {
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = '#c89b54';
  ctx.lineWidth = 8;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.ellipse(0, i * 6 - 6, 18, 8, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.strokeStyle = ink;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(0, 0, 21, 14, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

function roundRectPath(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}
