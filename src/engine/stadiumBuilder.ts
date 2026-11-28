import * as THREE from 'three';
import { Club, SeasonType, Stadium, TimeOfDay, WeatherType } from '../types/football';

export const PITCH_HALF_W = 34; // Total width = 68m (along X)
export const PITCH_HALF_L = 52.5; // Total length = 105m (along Z)
export const GOAL_HALF_W = 3.66;
export const GOAL_HEIGHT = 2.44;
export const GOAL_DEPTH = 2.2;

export interface StadiumSceneHandle {
  group: THREE.Group;
  crowdMesh: THREE.InstancedMesh;
  crowdCount: number;
  crowdBasePositions: Float32Array;
  flagMeshes: THREE.Mesh[];
  adBoardTexture: THREE.CanvasTexture;
  scoreboardTexture: THREE.CanvasTexture;
  updateScoreboard: (homeShort: string, awayShort: string, homeScore: number, awayScore: number, minuteStr: string) => void;
  updateAtmosphere: (time: number, excitement: number, dt: number, weather: WeatherType) => void;
  triggerGoalNetRipple: (side: 'home' | 'away') => void;
  rainPoints?: THREE.Points;
  dispose: () => void;
}

function createPitchTexture(season: SeasonType, weather: WeatherType, maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 1536;
  const ctx = canvas.getContext('2d')!;

  let grassDark = '#156c35';
  let grassLight = '#1c8342';
  if (season === 'winter') {
    grassDark = '#145a30';
    grassLight = '#1a703b';
  } else if (season === 'autumn') {
    grassDark = '#1b6930';
    grassLight = '#257d3b';
  } else if (season === 'summer') {
    grassDark = '#177538';
    grassLight = '#208e46';
  }
  if (weather === 'rain') {
    grassDark = '#105429';
    grassLight = '#156633';
  }

  // Outer apron
  ctx.fillStyle = grassDark;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Mowing stripes across the pitch
  const padX = 54;
  const padY = 64;
  const fieldW = canvas.width - padX * 2;
  const fieldH = canvas.height - padY * 2;

  const stripes = 18;
  const stripeH = fieldH / stripes;
  for (let i = 0; i < stripes; i++) {
    ctx.fillStyle = i % 2 === 0 ? grassLight : grassDark;
    ctx.fillRect(padX, padY + i * stripeH, fieldW, stripeH + 1);
  }

  // Subtle turf grain noise
  ctx.fillStyle = 'rgba(255,255,255,0.02)';
  for (let i = 0; i < 4500; i++) {
    ctx.fillRect(Math.random() * canvas.width, Math.random() * canvas.height, 2, 2);
  }

  // Crisp FIFA white pitch lines
  ctx.strokeStyle = 'rgba(248, 250, 252, 0.94)';
  ctx.lineWidth = 5;

  // Touchlines & goal lines
  ctx.strokeRect(padX, padY, fieldW, fieldH);

  // Halfway line
  const midY = canvas.height / 2;
  const midX = canvas.width / 2;
  ctx.beginPath();
  ctx.moveTo(padX, midY);
  ctx.lineTo(padX + fieldW, midY);
  ctx.stroke();

  // Center circle & spot
  const scaleX = fieldW / (PITCH_HALF_W * 2);
  const scaleY = fieldH / (PITCH_HALF_L * 2);
  ctx.beginPath();
  ctx.arc(midX, midY, 9.15 * scaleX, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(midX, midY, 5, 0, Math.PI * 2);
  ctx.fill();

  // Penalty boxes & 6-yard boxes (top and bottom)
  const penW = 40.32 * scaleX;
  const penD = 16.5 * scaleY;
  const sixW = 18.32 * scaleX;
  const sixD = 5.5 * scaleY;
  const penSpotD = 11 * scaleY;

  // Top (-Z)
  ctx.strokeRect(midX - penW / 2, padY, penW, penD);
  ctx.strokeRect(midX - sixW / 2, padY, sixW, sixD);
  ctx.beginPath();
  ctx.arc(midX, padY + penSpotD, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(midX, padY + penSpotD, 9.15 * scaleX, 0.65, Math.PI - 0.65);
  ctx.stroke();

  // Bottom (+Z)
  ctx.strokeRect(midX - penW / 2, padY + fieldH - penD, penW, penD);
  ctx.strokeRect(midX - sixW / 2, padY + fieldH - sixD, sixW, sixD);
  ctx.beginPath();
  ctx.arc(midX, padY + fieldH - penSpotD, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(midX, padY + fieldH - penSpotD, 9.15 * scaleX, Math.PI + 0.65, Math.PI * 2 - 0.65);
  ctx.stroke();

  // Corner arcs
  const cr = 1.5 * scaleX;
  ctx.beginPath(); ctx.arc(padX, padY, cr, 0, Math.PI / 2); ctx.stroke();
  ctx.beginPath(); ctx.arc(padX + fieldW, padY, cr, Math.PI / 2, Math.PI); ctx.stroke();
  ctx.beginPath(); ctx.arc(padX + fieldW, padY + fieldH, cr, Math.PI, Math.PI * 1.5); ctx.stroke();
  ctx.beginPath(); ctx.arc(padX, padY + fieldH, cr, Math.PI * 1.5, Math.PI * 2); ctx.stroke();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function createNetTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, 64, 64);
  ctx.strokeStyle = 'rgba(255,255,255,0.85)';
  ctx.lineWidth = 3;
  for (let i = 0; i <= 64; i += 16) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, 64);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(64, i);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(8, 4);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createAdBoardTexture(homeClub: Club, awayClub: Club): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(0, 0, 1024, 128);

  const banners = [
    { bg: homeClub.homeKit.primary, fg: '#ffffff', text: homeClub.name.toUpperCase() },
    { bg: '#059669', fg: '#ffffff', text: 'ULTIMATE FOOTBALL CAREER' },
    { bg: '#f59e0b', fg: '#0f172a', text: 'CHAMPIONS STADIUM LIVE' },
    { bg: awayClub.homeKit.primary, fg: '#ffffff', text: awayClub.name.toUpperCase() },
  ];

  banners.forEach((b, idx) => {
    const x = idx * 256;
    ctx.fillStyle = b.bg;
    ctx.fillRect(x + 4, 8, 248, 112);
    ctx.fillStyle = b.fg;
    ctx.font = 'bold 24px Barlow Condensed, Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(b.text.slice(0, 22), x + 128, 64);
  });

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.repeat.set(4, 1);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function buildStadiumScene(opts: {
  scene: THREE.Scene;
  renderer: THREE.WebGLRenderer;
  stadium: Stadium;
  homeClub: Club;
  awayClub: Club;
  weather: WeatherType;
  timeOfDay: TimeOfDay;
  season: SeasonType;
}): StadiumSceneHandle {
  const { scene, renderer, stadium, homeClub, awayClub, weather, timeOfDay, season } = opts;
  const group = new THREE.Group();
  scene.add(group);

  const disposables: Array<{ dispose: () => void }> = [];
  const maxAniso = renderer.capabilities.getMaxAnisotropy ? renderer.capabilities.getMaxAnisotropy() : 4;

  // 1. Sky, Fog & Lighting Rig
  let skyColor = 0x7ec0ee;
  let fogColor = 0x9bd0f5;
  let sunColor = 0xfff6e0;
  let sunIntensity = 2.1;
  let hemiSky = 0x93c5fd;
  let hemiGround = 0x1e3a24;
  let hemiIntensity = 0.75;

  if (timeOfDay === 'sunset') {
    skyColor = 0xd97746;
    fogColor = 0xc26a48;
    sunColor = 0xffb36b;
    sunIntensity = 1.75;
    hemiSky = 0xfb923c;
    hemiGround = 0x1e293b;
    hemiIntensity = 0.65;
  } else if (timeOfDay === 'night') {
    skyColor = 0x091124;
    fogColor = 0x0b152c;
    sunColor = 0xe2ecff;
    sunIntensity = 2.25;
    hemiSky = 0x3b82f6;
    hemiGround = 0x0f172a;
    hemiIntensity = 0.72;
  }

  if (weather === 'fog') {
    fogColor = timeOfDay === 'night' ? 0x1e293b : 0x94a3b8;
    skyColor = fogColor;
  } else if (weather === 'rain') {
    skyColor = timeOfDay === 'night' ? 0x070d1c : 0x475569;
    fogColor = skyColor;
    sunIntensity *= 0.85;
  }

  scene.background = new THREE.Color(skyColor);
  scene.fog = new THREE.FogExp2(fogColor, weather === 'fog' ? 0.013 : 0.0032);

  const hemiLight = new THREE.HemisphereLight(hemiSky, hemiGround, hemiIntensity);
  hemiLight.position.set(0, 60, 0);
  group.add(hemiLight);

  const keyLight = new THREE.DirectionalLight(sunColor, sunIntensity);
  keyLight.position.set(timeOfDay === 'sunset' ? 65 : 38, timeOfDay === 'sunset' ? 28 : 58, 32);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.width = 2048;
  keyLight.shadow.mapSize.height = 2048;
  keyLight.shadow.camera.near = 5;
  keyLight.shadow.camera.far = 180;
  keyLight.shadow.camera.left = -62;
  keyLight.shadow.camera.right = 62;
  keyLight.shadow.camera.top = 62;
  keyLight.shadow.camera.bottom = -62;
  keyLight.shadow.bias = -0.0005;
  keyLight.shadow.normalBias = 0.02;
  group.add(keyLight);

  const rimLight = new THREE.DirectionalLight(timeOfDay === 'night' ? 0x60a5fa : 0xe0f2fe, 0.75);
  rimLight.position.set(-45, 36, -42);
  group.add(rimLight);

  // 2. Outer Stadium Grounds (Natural Horizon, Never Floating Void)
  const outerGroundGeo = new THREE.CircleGeometry(320, 48);
  const outerGroundMat = new THREE.MeshStandardMaterial({
    color: timeOfDay === 'night' ? '#0b1322' : '#1b2c20',
    roughness: 0.95,
    metalness: 0.0,
  });
  const outerGround = new THREE.Mesh(outerGroundGeo, outerGroundMat);
  outerGround.rotation.x = -Math.PI / 2;
  outerGround.position.y = -0.05;
  outerGround.receiveShadow = true;
  group.add(outerGround);
  disposables.push(outerGroundGeo, outerGroundMat);

  // Athletics track / perimeter apron
  const apronW = PITCH_HALF_W * 2 + (stadium.hasTrack ? 22 : 12);
  const apronL = PITCH_HALF_L * 2 + (stadium.hasTrack ? 26 : 14);
  const apronGeo = new THREE.PlaneGeometry(apronW, apronL);
  const apronMat = new THREE.MeshStandardMaterial({
    color: stadium.hasTrack ? (stadium.trackColor || '#b94a38') : '#14532d',
    roughness: 0.85,
  });
  const apron = new THREE.Mesh(apronGeo, apronMat);
  apron.rotation.x = -Math.PI / 2;
  apron.position.y = -0.01;
  apron.receiveShadow = true;
  group.add(apron);
  disposables.push(apronGeo, apronMat);

  // 3. Detailed 3D Grass Pitch
  const pitchTex = createPitchTexture(season, weather, maxAniso);
  disposables.push(pitchTex);
  const totalPitchW = PITCH_HALF_W * 2 + 7.5;
  const totalPitchL = PITCH_HALF_L * 2 + 9.5;
  const pitchGeo = new THREE.PlaneGeometry(totalPitchW, totalPitchL);
  const pitchMat = new THREE.MeshStandardMaterial({
    map: pitchTex,
    roughness: weather === 'rain' ? 0.32 : 0.82,
    metalness: weather === 'rain' ? 0.14 : 0.02,
  });
  const pitchMesh = new THREE.Mesh(pitchGeo, pitchMat);
  pitchMesh.rotation.x = -Math.PI / 2;
  pitchMesh.position.y = 0.01;
  pitchMesh.receiveShadow = true;
  group.add(pitchMesh);
  disposables.push(pitchGeo, pitchMat);

  // 4. Goals + Rippling Mesh Nets
  const netTex = createNetTexture();
  disposables.push(netTex);
  const postMat = new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.25, metalness: 0.4 });
  const netMat = new THREE.MeshStandardMaterial({
    map: netTex,
    transparent: true,
    opacity: 0.72,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  disposables.push(postMat, netMat);

  const netGroups: { home?: THREE.Mesh; away?: THREE.Mesh } = {};
  let homeNetRipple = 0;
  let awayNetRipple = 0;

  const buildGoal = (zSign: -1 | 1, side: 'home' | 'away') => {
    const g = new THREE.Group();
    const zLine = zSign * PITCH_HALF_L;
    g.position.set(0, 0, zLine);

    const postGeo = new THREE.CylinderGeometry(0.065, 0.065, GOAL_HEIGHT, 12);
    const crossGeo = new THREE.CylinderGeometry(0.065, 0.065, GOAL_HALF_W * 2 + 0.13, 12);
    disposables.push(postGeo, crossGeo);

    const leftPost = new THREE.Mesh(postGeo, postMat);
    leftPost.position.set(-GOAL_HALF_W, GOAL_HEIGHT / 2, 0);
    leftPost.castShadow = true;

    const rightPost = new THREE.Mesh(postGeo, postMat);
    rightPost.position.set(GOAL_HALF_W, GOAL_HEIGHT / 2, 0);
    rightPost.castShadow = true;

    const crossbar = new THREE.Mesh(crossGeo, postMat);
    crossbar.rotation.z = Math.PI / 2;
    crossbar.position.set(0, GOAL_HEIGHT, 0);
    crossbar.castShadow = true;

    g.add(leftPost, rightPost, crossbar);

    // Back stanchions
    const backPostGeo = new THREE.CylinderGeometry(0.04, 0.04, GOAL_HEIGHT, 8);
    const sideBarGeo = new THREE.CylinderGeometry(0.04, 0.04, GOAL_DEPTH, 8);
    disposables.push(backPostGeo, sideBarGeo);

    [-GOAL_HALF_W, GOAL_HALF_W].forEach((px) => {
      const bp = new THREE.Mesh(backPostGeo, postMat);
      bp.position.set(px, GOAL_HEIGHT / 2, zSign * GOAL_DEPTH);
      const topSide = new THREE.Mesh(sideBarGeo, postMat);
      topSide.rotation.x = Math.PI / 2;
      topSide.position.set(px, GOAL_HEIGHT, zSign * (GOAL_DEPTH / 2));
      g.add(bp, topSide);
    });

    // Net box (open front)
    const backNetGeo = new THREE.PlaneGeometry(GOAL_HALF_W * 2, GOAL_HEIGHT, 8, 4);
    const backNet = new THREE.Mesh(backNetGeo, netMat);
    backNet.position.set(0, GOAL_HEIGHT / 2, zSign * GOAL_DEPTH);
    netGroups[side] = backNet;

    const topNetGeo = new THREE.PlaneGeometry(GOAL_HALF_W * 2, GOAL_DEPTH);
    const topNet = new THREE.Mesh(topNetGeo, netMat);
    topNet.rotation.x = Math.PI / 2;
    topNet.position.set(0, GOAL_HEIGHT, zSign * (GOAL_DEPTH / 2));

    const sideNetGeo = new THREE.PlaneGeometry(GOAL_DEPTH, GOAL_HEIGHT);
    const leftNet = new THREE.Mesh(sideNetGeo, netMat);
    leftNet.rotation.y = Math.PI / 2;
    leftNet.position.set(-GOAL_HALF_W, GOAL_HEIGHT / 2, zSign * (GOAL_DEPTH / 2));

    const rightNet = new THREE.Mesh(sideNetGeo, netMat);
    rightNet.rotation.y = Math.PI / 2;
    rightNet.position.set(GOAL_HALF_W, GOAL_HEIGHT / 2, zSign * (GOAL_DEPTH / 2));

    disposables.push(backNetGeo, topNetGeo, sideNetGeo);
    g.add(backNet, topNet, leftNet, rightNet);
    group.add(g);
  };

  buildGoal(-1, 'home');
  buildGoal(1, 'away');

  // Corner Flags
  const flagPoleGeo = new THREE.CylinderGeometry(0.025, 0.025, 1.5, 6);
  const flagClothGeo = new THREE.PlaneGeometry(0.42, 0.28);
  const flagPoleMat = new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.3 });
  const flagClothMat = new THREE.MeshStandardMaterial({ color: homeClub.homeKit.primary, side: THREE.DoubleSide });
  disposables.push(flagPoleGeo, flagClothGeo, flagPoleMat, flagClothMat);
  const flagMeshes: THREE.Mesh[] = [];

  [
    [-PITCH_HALF_W, -PITCH_HALF_L],
    [PITCH_HALF_W, -PITCH_HALF_L],
    [-PITCH_HALF_W, PITCH_HALF_L],
    [PITCH_HALF_W, PITCH_HALF_L],
  ].forEach(([cx, cz]) => {
    const pole = new THREE.Mesh(flagPoleGeo, flagPoleMat);
    pole.position.set(cx, 0.75, cz);
    const cloth = new THREE.Mesh(flagClothGeo, flagClothMat);
    cloth.position.set(0.21, 0.58, 0);
    pole.add(cloth);
    flagMeshes.push(cloth);
    group.add(pole);
  });

  // 5. LED Perimeter Ad Boards
  const adBoardTexture = createAdBoardTexture(homeClub, awayClub);
  disposables.push(adBoardTexture);
  const adMat = new THREE.MeshStandardMaterial({
    map: adBoardTexture,
    emissiveMap: adBoardTexture,
    emissive: new THREE.Color(0xffffff),
    emissiveIntensity: timeOfDay === 'night' ? 0.85 : 0.35,
    roughness: 0.35,
  });
  disposables.push(adMat);

  const sideAdGeo = new THREE.BoxGeometry(0.35, 1.05, PITCH_HALF_L * 2 + 2);
  const endAdGeo = new THREE.BoxGeometry(PITCH_HALF_W * 2 + 2, 1.05, 0.35);
  disposables.push(sideAdGeo, endAdGeo);

  const leftAds = new THREE.Mesh(sideAdGeo, adMat);
  leftAds.position.set(-PITCH_HALF_W - 4.5, 0.52, 0);
  const rightAds = new THREE.Mesh(sideAdGeo, adMat);
  rightAds.position.set(PITCH_HALF_W + 4.5, 0.52, 0);
  const northAds = new THREE.Mesh(endAdGeo, adMat);
  northAds.position.set(0, 0.52, -PITCH_HALF_L - 5.5);
  const southAds = new THREE.Mesh(endAdGeo, adMat);
  southAds.position.set(0, 0.52, PITCH_HALF_L + 5.5);
  group.add(leftAds, rightAds, northAds, southAds);

  // 6. Player Entry Tunnel & Team Dugouts (Benches)
  const tunnelMat = new THREE.MeshStandardMaterial({ color: '#1e293b', roughness: 0.7 });
  const tunnelGeo = new THREE.BoxGeometry(4.5, 3.2, 6);
  const tunnel = new THREE.Mesh(tunnelGeo, tunnelMat);
  tunnel.position.set(-PITCH_HALF_W - 7.5, 1.6, 0);
  group.add(tunnel);
  disposables.push(tunnelGeo, tunnelMat);

  const dugoutRoofMat = new THREE.MeshStandardMaterial({ color: '#334155', roughness: 0.35, metalness: 0.5 });
  const dugoutGeo = new THREE.BoxGeometry(1.8, 2.2, 8.5);
  disposables.push(dugoutRoofMat, dugoutGeo);
  [-11, 11].forEach((zPos, i) => {
    const dugout = new THREE.Mesh(dugoutGeo, dugoutRoofMat);
    dugout.position.set(-PITCH_HALF_W - 6.2, 1.1, zPos);
    const benchMat = new THREE.MeshStandardMaterial({
      color: i === 0 ? homeClub.homeKit.primary : awayClub.homeKit.primary,
      roughness: 0.6,
    });
    const benchSeats = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.5, 7.6), benchMat);
    benchSeats.position.set(-PITCH_HALF_W - 5.9, 0.35, zPos);
    group.add(dugout, benchSeats);
    disposables.push(benchMat, benchSeats.geometry);
  });

  // 7. Architectural Stadium Stands & Roofs
  const standOffX = PITCH_HALF_W + (stadium.hasTrack ? 12.5 : 8.5);
  const standOffZ = PITCH_HALF_L + (stadium.hasTrack ? 13.5 : 9.5);
  const tierCount = stadium.capacity > 55000 ? 3 : 2;

  const concreteMat = new THREE.MeshStandardMaterial({ color: '#334155', roughness: 0.85 });
  const seatMatPrimary = new THREE.MeshStandardMaterial({ color: stadium.seatPrimary, roughness: 0.65 });
  const roofMat = new THREE.MeshStandardMaterial({ color: stadium.roofColor, roughness: 0.4, metalness: 0.35 });
  disposables.push(concreteMat, seatMatPrimary, roofMat);

  const buildStandSection = (w: number, d: number, x: number, z: number, rotY: number) => {
    const sGroup = new THREE.Group();
    sGroup.position.set(x, 0, z);
    sGroup.rotation.y = rotY;

    for (let t = 0; t < tierCount; t++) {
      const h = 5.5 + t * 5.8;
      const tierGeo = new THREE.BoxGeometry(w + t * 6, 4.8, d);
      const tier = new THREE.Mesh(tierGeo, seatMatPrimary);
      tier.position.set(0, h / 2 + t * 1.4, t * (d * 0.72));
      tier.castShadow = false;
      tier.receiveShadow = true;
      sGroup.add(tier);
      disposables.push(tierGeo);
    }

    // Outer stadium facade wall
    const wallGeo = new THREE.BoxGeometry(w + tierCount * 6.5, tierCount * 6.4 + 2, 1.5);
    const wall = new THREE.Mesh(wallGeo, concreteMat);
    wall.position.set(0, tierCount * 3.2, tierCount * d * 0.68);
    sGroup.add(wall);
    disposables.push(wallGeo);

    // Roof canopy
    if (stadium.architecture !== 'cairo_bowl' || tierCount > 2) {
      const roofGeo = new THREE.BoxGeometry(w + tierCount * 6.5, 0.8, d * 1.9);
      const roof = new THREE.Mesh(roofGeo, roofMat);
      roof.position.set(0, tierCount * 6.2 + 2.5, tierCount * d * 0.42);
      roof.rotation.x = 0.12;
      sGroup.add(roof);
      disposables.push(roofGeo);
    }

    group.add(sGroup);
  };

  // West, East, North, South grandstands
  buildStandSection(PITCH_HALF_L * 2 + 8, 9, -standOffX, 0, -Math.PI / 2);
  buildStandSection(PITCH_HALF_L * 2 + 8, 9, standOffX, 0, Math.PI / 2);
  buildStandSection(PITCH_HALF_W * 2 + 12, 9, 0, -standOffZ, Math.PI);
  buildStandSection(PITCH_HALF_W * 2 + 12, 9, 0, standOffZ, 0);

  // Borg El Arab / Modern Arch signature roof arch
  if (stadium.architecture === 'modern_arch' || stadium.architecture === 'gulf_oasis') {
    const archGeo = new THREE.TorusGeometry(PITCH_HALF_L + 18, 1.4, 10, 48, Math.PI);
    const arch = new THREE.Mesh(archGeo, roofMat);
    arch.rotation.y = Math.PI / 2;
    arch.position.set(0, 12, 0);
    group.add(arch);
    disposables.push(archGeo);
  }

  // 8. Giant Electronic Scoreboard (North End)
  const sbCanvas = document.createElement('canvas');
  sbCanvas.width = 512;
  sbCanvas.height = 192;
  const sbCtx = sbCanvas.getContext('2d')!;
  const scoreboardTexture = new THREE.CanvasTexture(sbCanvas);
  scoreboardTexture.colorSpace = THREE.SRGBColorSpace;
  disposables.push(scoreboardTexture);

  const updateScoreboard = (homeShort: string, awayShort: string, homeScore: number, awayScore: number, minuteStr: string) => {
    sbCtx.fillStyle = '#070b14';
    sbCtx.fillRect(0, 0, 512, 192);
    sbCtx.strokeStyle = '#10b981';
    sbCtx.lineWidth = 6;
    sbCtx.strokeRect(4, 4, 504, 184);

    sbCtx.fillStyle = '#94a3b8';
    sbCtx.font = 'bold 22px Barlow Condensed, Arial, sans-serif';
    sbCtx.textAlign = 'center';
    sbCtx.fillText(stadium.name.toUpperCase(), 256, 30);

    sbCtx.fillStyle = homeClub.homeKit.primary;
    sbCtx.fillRect(28, 56, 130, 88);
    sbCtx.fillStyle = awayClub.homeKit.primary;
    sbCtx.fillRect(354, 56, 130, 88);

    sbCtx.fillStyle = '#ffffff';
    sbCtx.font = 'bold 42px Barlow Condensed, Arial, sans-serif';
    sbCtx.fillText(homeShort, 93, 114);
    sbCtx.fillText(awayShort, 419, 114);

    sbCtx.fillStyle = '#f8fafc';
    sbCtx.font = 'bold 64px JetBrains Mono, monospace';
    sbCtx.fillText(`${homeScore} - ${awayScore}`, 256, 118);

    sbCtx.fillStyle = '#f59e0b';
    sbCtx.font = 'bold 26px JetBrains Mono, monospace';
    sbCtx.fillText(minuteStr, 256, 168);

    scoreboardTexture.needsUpdate = true;
  };
  updateScoreboard(homeClub.shortName, awayClub.shortName, 0, 0, '00:00');

  const sbGeo = new THREE.BoxGeometry(20, 7.5, 1.2);
  const sbMat = new THREE.MeshStandardMaterial({
    map: scoreboardTexture,
    emissiveMap: scoreboardTexture,
    emissive: new THREE.Color(0xffffff),
    emissiveIntensity: 0.75,
  });
  const scoreboard = new THREE.Mesh(sbGeo, sbMat);
  scoreboard.position.set(0, tierCount * 6.5 + 4, -standOffZ - 4);
  group.add(scoreboard);
  disposables.push(sbGeo, sbMat);

  // 9. Towering Floodlights (Illuminated at Night/Sunset)
  const pylonGeo = new THREE.CylinderGeometry(0.6, 1.0, 44, 8);
  const headBoxGeo = new THREE.BoxGeometry(7, 3.6, 1.2);
  const pylonMat = new THREE.MeshStandardMaterial({ color: '#475569', metalness: 0.6, roughness: 0.4 });
  const floodLampMat = new THREE.MeshBasicMaterial({
    color: timeOfDay === 'night' ? '#fef9c3' : '#cbd5e1',
  });
  disposables.push(pylonGeo, headBoxGeo, pylonMat, floodLampMat);

  [
    [-standOffX - 10, -standOffZ - 10],
    [standOffX + 10, -standOffZ - 10],
    [-standOffX - 10, standOffZ + 10],
    [standOffX + 10, standOffZ + 10],
  ].forEach(([fx, fz]) => {
    const pylon = new THREE.Mesh(pylonGeo, pylonMat);
    pylon.position.set(fx, 22, fz);
    const head = new THREE.Mesh(headBoxGeo, floodLampMat);
    head.position.set(0, 22, 0);
    head.lookAt(0, 0, 0);
    pylon.add(head);
    group.add(pylon);
  });

  // 10. Animated Instanced 3D Crowd (Thousands of Spectators in Home & Away Colors!)
  const crowdCount = 1800;
  const specGeo = new THREE.BoxGeometry(0.62, 1.05, 0.46);
  const specMat = new THREE.MeshStandardMaterial({ roughness: 0.78 });
  const crowdMesh = new THREE.InstancedMesh(specGeo, specMat, crowdCount);
  crowdMesh.frustumCulled = false;
  disposables.push(specGeo, specMat);

  const crowdBasePositions = new Float32Array(crowdCount * 3);
  const dummy = new THREE.Object3D();
  const cHome = new THREE.Color(homeClub.homeKit.primary);
  const cHomeSec = new THREE.Color(homeClub.homeKit.secondary);
  const cAway = new THREE.Color(awayClub.homeKit.primary);
  const cNeutral = new THREE.Color('#e2e8f0');

  for (let i = 0; i < crowdCount; i++) {
    const section = i % 4;
    const tier = Math.floor(Math.random() * tierCount);
    const row = Math.floor(Math.random() * 4);
    let sx = 0;
    let sz = 0;
    const sy = 3.8 + tier * 5.8 + row * 0.95;

    if (section === 0) {
      sx = -standOffX - tier * 5.8 - row * 1.4;
      sz = (Math.random() - 0.5) * (PITCH_HALF_L * 2 + 4);
    } else if (section === 1) {
      sx = standOffX + tier * 5.8 + row * 1.4;
      sz = (Math.random() - 0.5) * (PITCH_HALF_L * 2 + 4);
    } else if (section === 2) {
      sx = (Math.random() - 0.5) * (PITCH_HALF_W * 2 + 8);
      sz = -standOffZ - tier * 5.8 - row * 1.4;
    } else {
      sx = (Math.random() - 0.5) * (PITCH_HALF_W * 2 + 8);
      sz = standOffZ + tier * 5.8 + row * 1.4;
    }

    crowdBasePositions[i * 3] = sx;
    crowdBasePositions[i * 3 + 1] = sy;
    crowdBasePositions[i * 3 + 2] = sz;

    dummy.position.set(sx, sy, sz);
    dummy.lookAt(0, sy, 0);
    const s = 0.88 + Math.random() * 0.25;
    dummy.scale.set(s, s, s);
    dummy.updateMatrix();
    crowdMesh.setMatrixAt(i, dummy.matrix);

    const isAwaySection = section === 3 && Math.abs(sx) < 16;
    const col = isAwaySection ? cAway : Math.random() < 0.68 ? cHome : Math.random() < 0.5 ? cHomeSec : cNeutral;
    crowdMesh.setColorAt(i, col);
  }
  crowdMesh.instanceMatrix.needsUpdate = true;
  if (crowdMesh.instanceColor) crowdMesh.instanceColor.needsUpdate = true;
  crowdMesh.computeBoundingSphere();
  group.add(crowdMesh);

  // 11. Dynamic Rain Particles when weather === 'rain'
  let rainPoints: THREE.Points | undefined;
  let rainGeo: THREE.BufferGeometry | undefined;
  if (weather === 'rain') {
    const dropCount = 1200;
    const positions = new Float32Array(dropCount * 3);
    for (let i = 0; i < dropCount; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 110;
      positions[i * 3 + 1] = Math.random() * 42;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 140;
    }
    rainGeo = new THREE.BufferGeometry();
    rainGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const rainMat = new THREE.PointsMaterial({
      color: 0xcbd5e1,
      size: 0.22,
      transparent: true,
      opacity: 0.55,
    });
    rainPoints = new THREE.Points(rainGeo, rainMat);
    group.add(rainPoints);
    disposables.push(rainGeo, rainMat);
  }

  const updateAtmosphere = (time: number, excitement: number, dt: number, w: WeatherType) => {
    // Scroll LED ad boards smoothly
    adBoardTexture.offset.x = (time * 0.04) % 1;

    // Corner flags flutter in wind
    const windSpeed = w === 'wind' ? 8.5 : 3.2;
    for (let i = 0; i < flagMeshes.length; i++) {
      flagMeshes[i].rotation.y = Math.sin(time * windSpeed + i) * (w === 'wind' ? 0.55 : 0.22);
    }

    // Net ripple recovery
    if (homeNetRipple > 0 && netGroups.home) {
      homeNetRipple = Math.max(0, homeNetRipple - dt * 1.8);
      netGroups.home.position.z = -GOAL_DEPTH - Math.sin(time * 24) * 0.28 * homeNetRipple;
    }
    if (awayNetRipple > 0 && netGroups.away) {
      awayNetRipple = Math.max(0, awayNetRipple - dt * 1.8);
      netGroups.away.position.z = GOAL_DEPTH + Math.sin(time * 24) * 0.28 * awayNetRipple;
    }

    // Animate excited subset of crowd
    const jumpAmp = 0.08 + excitement * 0.38;
    const step = 4; // update 1/4 of crowd smoothly for 60fps
    const offset = Math.floor(time * 60) % step;
    for (let i = offset; i < crowdCount; i += step) {
      const bx = crowdBasePositions[i * 3];
      const by = crowdBasePositions[i * 3 + 1];
      const bz = crowdBasePositions[i * 3 + 2];
      const bounce = Math.abs(Math.sin(time * (4 + excitement * 6) + i * 0.7)) * jumpAmp;
      dummy.position.set(bx, by + bounce, bz);
      dummy.lookAt(0, by, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      crowdMesh.setMatrixAt(i, dummy.matrix);
    }
    crowdMesh.instanceMatrix.needsUpdate = true;

    // Rain fall
    if (rainPoints && rainGeo) {
      const attr = rainGeo.getAttribute('position') as THREE.BufferAttribute;
      const arr = attr.array as Float32Array;
      for (let i = 0; i < arr.length; i += 3) {
        arr[i + 1] -= dt * 32;
        if (w === 'wind') arr[i] += dt * 4.5;
        if (arr[i + 1] < 0) {
          arr[i + 1] = 40;
          arr[i] = (Math.random() - 0.5) * 110;
        }
      }
      attr.needsUpdate = true;
    }
  };

  return {
    group,
    crowdMesh,
    crowdCount,
    crowdBasePositions,
    flagMeshes,
    adBoardTexture,
    scoreboardTexture,
    updateScoreboard,
    updateAtmosphere,
    triggerGoalNetRipple: (side) => {
      if (side === 'home') homeNetRipple = 1;
      else awayNetRipple = 1;
    },
    rainPoints,
    dispose: () => {
      disposables.forEach((d) => d.dispose());
      scene.remove(group);
    },
  };
}
