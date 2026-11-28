import * as THREE from 'three';
import { HairStyle, KitColors } from '../types/football';

export interface ArticulatedHumanRig {
  root: THREE.Group;
  bodyPivot: THREE.Group;
  headGroup: THREE.Group;
  leftLeg: THREE.Group;
  rightLeg: THREE.Group;
  leftArm: THREE.Group;
  rightArm: THREE.Group;
  selectionRing?: THREE.Mesh;
  staminaArc?: THREE.Mesh;
  cardMesh?: THREE.Mesh;
  flagMesh?: THREE.Mesh;
}

const jerseyTexCache = new Map<string, THREE.CanvasTexture>();
let ballTexCache: THREE.CanvasTexture | null = null;
let shadowTexCache: THREE.CanvasTexture | null = null;

function getContactShadowTexture(): THREE.CanvasTexture {
  if (shadowTexCache) return shadowTexCache;
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(64, 64, 8, 64, 64, 60);
  grad.addColorStop(0, 'rgba(0,0,0,0.55)');
  grad.addColorStop(0.55, 'rgba(0,0,0,0.22)');
  grad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  shadowTexCache = tex;
  return tex;
}

function getJerseyTexture(kit: KitColors, number: number, isGk: boolean): THREE.CanvasTexture {
  const key = `${kit.primary}_${kit.secondary}_${kit.pattern}_${number}_${isGk ? 'gk' : 'out'}`;
  const cached = jerseyTexCache.get(key);
  if (cached) return cached;

  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  const primary = isGk ? (kit.primary === '#16a34a' ? '#f59e0b' : '#10b981') : kit.primary;
  const secondary = isGk ? '#0f172a' : kit.secondary;

  ctx.fillStyle = primary;
  ctx.fillRect(0, 0, 256, 256);

  if (kit.pattern === 'stripes') {
    ctx.fillStyle = secondary;
    for (let x = 0; x < 256; x += 42) {
      ctx.fillRect(x, 0, 20, 256);
    }
  } else if (kit.pattern === 'hoops') {
    ctx.fillStyle = secondary;
    ctx.fillRect(0, 96, 256, 22);
    ctx.fillRect(0, 132, 256, 12);
  } else if (kit.pattern === 'sash') {
    ctx.fillStyle = secondary;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(75, 0);
    ctx.lineTo(256, 200);
    ctx.lineTo(256, 256);
    ctx.lineTo(185, 256);
    ctx.lineTo(0, 56);
    ctx.closePath();
    ctx.fill();
  } else if (kit.pattern === 'halves') {
    ctx.fillStyle = secondary;
    ctx.fillRect(128, 0, 128, 256);
  }

  // Collar trim
  ctx.fillStyle = secondary;
  ctx.fillRect(0, 0, 256, 18);

  // Back number (rendered on back UV quadrant)
  const numColor = primary.toLowerCase() === '#ffffff' || primary.toLowerCase() === '#facc15' ? '#0f172a' : '#ffffff';
  ctx.fillStyle = numColor;
  ctx.font = 'bold 88px Barlow Condensed, Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(String(number), 128, 134);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  jerseyTexCache.set(key, tex);
  return tex;
}

export function createFootballBallMesh(): THREE.Group {
  const group = new THREE.Group();
  if (!ballTexCache) {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 256;
    const ctx = canvas.getContext('2d')!;
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(0, 0, 512, 256);
    ctx.fillStyle = '#0f172a';
    const patches = [
      [64, 64], [192, 64], [320, 64], [448, 64],
      [128, 160], [256, 160], [384, 160], [0, 160], [512, 160],
    ];
    for (const [px, py] of patches) {
      ctx.beginPath();
      for (let i = 0; i < 5; i++) {
        const a = (i * Math.PI * 2) / 5 - Math.PI / 2;
        const r = 28;
        const vx = px + Math.cos(a) * r;
        const vy = py + Math.sin(a) * r;
        if (i === 0) ctx.moveTo(vx, vy);
        else ctx.lineTo(vx, vy);
      }
      ctx.closePath();
      ctx.fill();
    }
    // High-contrast accent seams
    ctx.strokeStyle = '#10b981';
    ctx.lineWidth = 4;
    ctx.strokeRect(0, 124, 512, 8);
    ballTexCache = new THREE.CanvasTexture(canvas);
    ballTexCache.colorSpace = THREE.SRGBColorSpace;
  }

  const ballGeo = new THREE.SphereGeometry(0.24, 24, 20);
  const ballMat = new THREE.MeshStandardMaterial({
    map: ballTexCache,
    roughness: 0.34,
    metalness: 0.08,
  });
  const sphere = new THREE.Mesh(ballGeo, ballMat);
  sphere.castShadow = true;
  group.add(sphere);
  return group;
}

export function createFootballerRig(opts: {
  kit: KitColors;
  jerseyNumber: number;
  skinTone: string;
  hairStyle: HairStyle;
  hairColor: string;
  bootColor: string;
  heightScale?: number;
  isGk?: boolean;
  isReferee?: boolean;
  isAssistantRef?: boolean;
  isManager?: boolean;
  suitColor?: string;
}): ArticulatedHumanRig {
  const root = new THREE.Group();
  const scale = opts.heightScale ?? 1.0;

  // Grounded contact shadow
  const shadowGeo = new THREE.PlaneGeometry(1.1, 1.1);
  const shadowMat = new THREE.MeshBasicMaterial({
    map: getContactShadowTexture(),
    transparent: true,
    depthWrite: false,
    opacity: 0.5,
  });
  const shadow = new THREE.Mesh(shadowGeo, shadowMat);
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.025;
  root.add(shadow);

  const bodyPivot = new THREE.Group();
  bodyPivot.scale.setScalar(scale);
  root.add(bodyPivot);

  const skinMat = new THREE.MeshStandardMaterial({ color: opts.skinTone, roughness: 0.72, metalness: 0.02 });
  const hairMat = new THREE.MeshStandardMaterial({ color: opts.hairColor, roughness: 0.85, metalness: 0.04 });
  const bootMat = new THREE.MeshStandardMaterial({
    color: opts.isManager ? '#111827' : opts.bootColor,
    roughness: 0.28,
    metalness: 0.25,
  });

  let torsoMat: THREE.MeshStandardMaterial;
  let shortsMat: THREE.MeshStandardMaterial;
  let socksMat: THREE.MeshStandardMaterial;

  if (opts.isManager) {
    torsoMat = new THREE.MeshStandardMaterial({ color: opts.suitColor || '#1e293b', roughness: 0.65, metalness: 0.05 });
    shortsMat = new THREE.MeshStandardMaterial({ color: '#0f172a', roughness: 0.7, metalness: 0.04 });
    socksMat = new THREE.MeshStandardMaterial({ color: '#0f172a', roughness: 0.7, metalness: 0.04 });
  } else if (opts.isReferee) {
    torsoMat = new THREE.MeshStandardMaterial({ color: '#18181b', roughness: 0.6, metalness: 0.05 });
    shortsMat = new THREE.MeshStandardMaterial({ color: '#09090b', roughness: 0.65, metalness: 0.04 });
    socksMat = new THREE.MeshStandardMaterial({ color: '#09090b', roughness: 0.7, metalness: 0.04 });
  } else {
    const tex = getJerseyTexture(opts.kit, opts.jerseyNumber, !!opts.isGk);
    torsoMat = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.58, metalness: 0.04 });
    shortsMat = new THREE.MeshStandardMaterial({ color: opts.isGk ? '#0f172a' : opts.kit.shorts, roughness: 0.68, metalness: 0.04 });
    socksMat = new THREE.MeshStandardMaterial({ color: opts.isGk ? '#10b981' : opts.kit.socks, roughness: 0.72, metalness: 0.03 });
  }

  // Torso (primary silhouette)
  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.64, 0.28), torsoMat);
  torso.position.y = 1.24;
  torso.castShadow = true;
  bodyPivot.add(torso);

  // Pelvis / Shorts block
  const pelvis = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.24, 0.27), shortsMat);
  pelvis.position.y = 0.86;
  pelvis.castShadow = true;
  bodyPivot.add(pelvis);

  // Neck & Head Group
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 1.58, 0);
  bodyPivot.add(headGroup);

  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.09, 0.12, 10), skinMat);
  neck.position.y = 0.04;
  headGroup.add(neck);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.175, 16, 14), skinMat);
  head.position.y = 0.22;
  head.castShadow = true;
  headGroup.add(head);

  // Facial eyes (gives clear front facing read)
  const eyeMat = new THREE.MeshStandardMaterial({ color: '#0f172a', roughness: 0.3 });
  const eyeGeo = new THREE.SphereGeometry(0.022, 8, 8);
  const leftEye = new THREE.Mesh(eyeGeo, eyeMat);
  leftEye.position.set(-0.06, 0.23, 0.155);
  const rightEye = new THREE.Mesh(eyeGeo, eyeMat);
  rightEye.position.set(0.06, 0.23, 0.155);
  headGroup.add(leftEye, rightEye);

  // Hair styles
  if (opts.hairStyle !== 'bald') {
    if (opts.hairStyle === 'afro') {
      const afro = new THREE.Mesh(new THREE.SphereGeometry(0.215, 14, 12), hairMat);
      afro.position.set(0, 0.27, -0.02);
      headGroup.add(afro);
    } else if (opts.hairStyle === 'mohawk') {
      const mohawk = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.12, 0.26), hairMat);
      mohawk.position.set(0, 0.39, -0.01);
      headGroup.add(mohawk);
    } else if (opts.hairStyle === 'long') {
      const cap = new THREE.Mesh(new THREE.SphereGeometry(0.185, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.6), hairMat);
      cap.position.y = 0.23;
      const tail = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.22, 0.1), hairMat);
      tail.position.set(0, 0.12, -0.15);
      headGroup.add(cap, tail);
    } else {
      const cap = new THREE.Mesh(new THREE.SphereGeometry(0.186, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.56), hairMat);
      cap.position.y = 0.24;
      headGroup.add(cap);
    }
  }

  // Legs helper
  const makeLeg = (xOffset: number) => {
    const legGroup = new THREE.Group();
    legGroup.position.set(xOffset, 0.80, 0);

    const thigh = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.08, 0.36, 10), opts.isManager ? shortsMat : skinMat);
    thigh.position.y = -0.18;
    thigh.castShadow = true;
    legGroup.add(thigh);

    const sock = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.065, 0.34, 10), socksMat);
    sock.position.y = -0.52;
    sock.castShadow = true;
    legGroup.add(sock);

    const boot = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.10, 0.25), bootMat);
    boot.position.set(0, -0.74, 0.045);
    boot.castShadow = true;
    legGroup.add(boot);

    bodyPivot.add(legGroup);
    return legGroup;
  };

  const leftLeg = makeLeg(-0.14);
  const rightLeg = makeLeg(0.14);

  // Arms helper
  const makeArm = (xOffset: number) => {
    const armGroup = new THREE.Group();
    armGroup.position.set(xOffset, 1.50, 0);

    const sleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.062, 0.24, 10), torsoMat);
    sleeve.position.y = -0.12;
    sleeve.castShadow = true;
    armGroup.add(sleeve);

    const forearm = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.048, 0.26, 10), opts.isManager ? torsoMat : skinMat);
    forearm.position.y = -0.35;
    armGroup.add(forearm);

    const handMat = opts.isGk
      ? new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.45 })
      : skinMat;
    const hand = new THREE.Mesh(new THREE.SphereGeometry(opts.isGk ? 0.075 : 0.052, 8, 8), handMat);
    hand.position.y = -0.50;
    armGroup.add(hand);

    bodyPivot.add(armGroup);
    return armGroup;
  };

  const leftArm = makeArm(-0.34);
  const rightArm = makeArm(0.34);

  let selectionRing: THREE.Mesh | undefined;
  let cardMesh: THREE.Mesh | undefined;
  let flagMesh: THREE.Mesh | undefined;

  if (!opts.isManager && !opts.isReferee) {
    const ringGeo = new THREE.RingGeometry(0.55, 0.72, 28);
    const ringMat = new THREE.MeshBasicMaterial({
      color: '#10b981',
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.9,
      depthWrite: false,
    });
    selectionRing = new THREE.Mesh(ringGeo, ringMat);
    selectionRing.rotation.x = -Math.PI / 2;
    selectionRing.position.y = 0.04;
    selectionRing.visible = false;
    root.add(selectionRing);
  }

  if (opts.isReferee && !opts.isAssistantRef) {
    cardMesh = new THREE.Mesh(
      new THREE.BoxGeometry(0.11, 0.16, 0.015),
      new THREE.MeshBasicMaterial({ color: '#facc15' })
    );
    cardMesh.position.set(0, -0.55, 0.06);
    cardMesh.visible = false;
    rightArm.add(cardMesh);
  }

  if (opts.isAssistantRef) {
    const pole = new THREE.Mesh(
      new THREE.CylinderGeometry(0.014, 0.014, 0.55, 6),
      new THREE.MeshStandardMaterial({ color: '#e2e8f0', metalness: 0.6, roughness: 0.3 })
    );
    pole.position.set(0, -0.52, 0.22);
    pole.rotation.x = Math.PI / 2;
    flagMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(0.26, 0.20),
      new THREE.MeshBasicMaterial({ color: '#facc15', side: THREE.DoubleSide })
    );
    flagMesh.position.set(0, 0.18, 0.13);
    pole.add(flagMesh);
    rightArm.add(pole);
  }

  return {
    root,
    bodyPivot,
    headGroup,
    leftLeg,
    rightLeg,
    leftArm,
    rightArm,
    selectionRing,
    cardMesh,
    flagMesh,
  };
}

export type PlayerAnimState = 'idle' | 'run' | 'kick' | 'dive' | 'celebrate' | 'despair' | 'tackle' | 'card';

export function animateHumanRig(
  rig: ArticulatedHumanRig,
  state: PlayerAnimState,
  phase: number,
  speedRatio: number,
  dt: number
) {
  const damp = 1 - Math.exp(-14 * dt);

  let targetBodyY = 0;
  let targetBodyRotX = 0;
  let targetBodyRotZ = 0;
  let targetLLegX = 0;
  let targetRLegX = 0;
  let targetLArmX = 0;
  let targetRArmX = 0;
  let targetLArmZ = 0.08;
  let targetRArmZ = -0.08;

  if (state === 'run') {
    const stride = Math.sin(phase) * (0.45 + speedRatio * 0.45);
    targetLLegX = stride;
    targetRLegX = -stride;
    targetLArmX = -stride * 0.85;
    targetRArmX = stride * 0.85;
    targetBodyY = Math.abs(Math.cos(phase)) * 0.06 * speedRatio;
    targetBodyRotX = 0.12 * speedRatio;
  } else if (state === 'kick') {
    targetRLegX = -0.95;
    targetLLegX = 0.25;
    targetLArmX = -0.6;
    targetRArmX = 0.45;
    targetBodyRotX = -0.15;
  } else if (state === 'tackle') {
    targetBodyY = -0.45;
    targetBodyRotX = -1.1;
    targetRLegX = -0.8;
    targetLLegX = 0.2;
  } else if (state === 'dive') {
    targetBodyY = 0.35;
    targetBodyRotZ = Math.sin(phase) >= 0 ? 1.25 : -1.25;
    targetLArmZ = 2.4;
    targetRArmZ = -2.4;
  } else if (state === 'celebrate') {
    targetBodyY = Math.abs(Math.sin(phase * 1.4)) * 0.32;
    targetLArmZ = 2.55;
    targetRArmZ = -2.55;
    targetLLegX = Math.sin(phase * 1.4) * 0.35;
    targetRLegX = -Math.sin(phase * 1.4) * 0.35;
  } else if (state === 'despair') {
    targetBodyRotX = 0.28;
    targetLArmX = -2.3;
    targetRArmX = -2.3;
    targetLArmZ = -0.25;
    targetRArmZ = 0.25;
  } else if (state === 'card') {
    targetRArmX = -2.7;
    if (rig.cardMesh) rig.cardMesh.visible = true;
  } else {
    // subtle breathing idle
    targetBodyY = Math.sin(phase * 0.35) * 0.015;
    if (rig.cardMesh) rig.cardMesh.visible = false;
  }

  rig.bodyPivot.position.y = THREE.MathUtils.lerp(rig.bodyPivot.position.y, targetBodyY, damp);
  rig.bodyPivot.rotation.x = THREE.MathUtils.lerp(rig.bodyPivot.rotation.x, targetBodyRotX, damp);
  rig.bodyPivot.rotation.z = THREE.MathUtils.lerp(rig.bodyPivot.rotation.z, targetBodyRotZ, damp);

  rig.leftLeg.rotation.x = THREE.MathUtils.lerp(rig.leftLeg.rotation.x, targetLLegX, damp);
  rig.rightLeg.rotation.x = THREE.MathUtils.lerp(rig.rightLeg.rotation.x, targetRLegX, damp);
  rig.leftArm.rotation.x = THREE.MathUtils.lerp(rig.leftArm.rotation.x, targetLArmX, damp);
  rig.rightArm.rotation.x = THREE.MathUtils.lerp(rig.rightArm.rotation.x, targetRArmX, damp);
  rig.leftArm.rotation.z = THREE.MathUtils.lerp(rig.leftArm.rotation.z, targetLArmZ, damp);
  rig.rightArm.rotation.z = THREE.MathUtils.lerp(rig.rightArm.rotation.z, targetRArmZ, damp);
}
