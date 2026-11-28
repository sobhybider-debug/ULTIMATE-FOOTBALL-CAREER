import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { Pause, Play, RefreshCw, Shield, Volume2, VolumeX, Video, Users, Flag } from 'lucide-react';
import { soundEngine } from '../audio/soundEngine';
import { getClubById, getClubSquad, getStadiumById } from '../data/database';
import { FORMATIONS } from '../data/formations';
import {
  animateHumanRig,
  ArticulatedHumanRig,
  createFootballBallMesh,
  createFootballerRig,
  PlayerAnimState,
} from '../engine/playerModel';
import {
  buildStadiumScene,
  GOAL_DEPTH,
  GOAL_HALF_W,
  GOAL_HEIGHT,
  PITCH_HALF_L,
  PITCH_HALF_W,
} from '../engine/stadiumBuilder';
import {
  attachRoomEnvironment,
  createConfiguredRenderer,
  detectSoftwareWebGL,
  scheduleAfterDraw,
} from '../engine/webglSetup';
import {
  CameraMode,
  DifficultyLevel,
  FormationId,
  GameSettings,
  MatchConfig,
  MatchEvent,
  MatchResult,
  Player,
  PlayStyle,
  TeamMatchStats,
} from '../types/football';

interface MatchViewport3DProps {
  config: MatchConfig;
  settings: GameSettings;
  userProPlayer?: Player;
  onUpdateSettings: (next: GameSettings) => void;
  onFinishMatch: (result: MatchResult) => void;
  onExitMatch: () => void;
}

interface SimActor {
  id: string;
  team: 'home' | 'away';
  slotIdx: number;
  player: Player;
  rig: ArticulatedHumanRig;
  x: number;
  z: number;
  vx: number;
  vz: number;
  facing: number;
  homeX: number;
  homeZ: number;
  anim: PlayerAnimState;
  animTimer: number;
  phase: number;
  stamina: number;
  yellowCards: number;
  redCard: boolean;
  rating: number;
  goals: number;
  assists: number;
  distanceM: number;
}

interface ReplayFrame {
  bx: number;
  by: number;
  bz: number;
  actors: Array<{ x: number; z: number; facing: number }>;
}

const _camTarget = new THREE.Vector3();
const _camLook = new THREE.Vector3();

const DIFF_MULT: Record<DifficultyLevel, { aiSpeed: number; aiReaction: number; aiShotAcc: number }> = {
  beginner: { aiSpeed: 0.72, aiReaction: 0.45, aiShotAcc: 0.52 },
  amateur: { aiSpeed: 0.84, aiReaction: 0.65, aiShotAcc: 0.68 },
  professional: { aiSpeed: 0.96, aiReaction: 0.82, aiShotAcc: 0.80 },
  world_class: { aiSpeed: 1.06, aiReaction: 0.94, aiShotAcc: 0.90 },
  legendary: { aiSpeed: 1.15, aiReaction: 1.05, aiShotAcc: 0.97 },
};

export default function MatchViewport3D({
  config,
  settings,
  userProPlayer,
  onUpdateSettings,
  onFinishMatch,
  onExitMatch,
}: MatchViewport3DProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const isAr = settings.language === 'ar';

  const homeClub = getClubById(config.homeClubId);
  const awayClub = getClubById(config.awayClubId);
  const stadium = getStadiumById(config.stadiumId);

  const [hud, setHud] = useState({
    homeScore: 0,
    awayScore: 0,
    matchMinute: 0,
    stoppage: 0,
    phaseLabel: isAr ? 'الشوط الأول' : '1st Half',
    commentary: isAr
      ? `مرحبًا بكم في ${stadium.nameAr} لمتابعة قمة ${homeClub.nameAr} ضد ${awayClub.nameAr}`
      : `Welcome to ${stadium.name} for ${homeClub.name} vs ${awayClub.name}!`,
    bannerText: '',
    bannerSub: '',
    shotCharge: 0,
    controlledName: '',
    controlledNumber: 10,
    controlledStamina: 100,
    penHome: [] as Array<'G' | 'M'>,
    penAway: [] as Array<'G' | 'M'>,
    penTurn: 'home' as 'home' | 'away',
    penRound: 1,
    penAimX: 0,
    trainingScore: 0,
    trainingAttempts: 0,
    isReplay: false,
    subsLeft: 5,
    cameraMode: settings.cameraMode,
    formation: config.homeFormation || homeClub.formation,
    playStyle: config.homePlayStyle || homeClub.playStyle,
  });

  const [paused, setPaused] = useState(false);
  const [halfTimePrompt, setHalfTimePrompt] = useState(false);

  // Mutable simulation refs so React updates never disturb WebGL loop
  const pausedRef = useRef(false);
  const halfTimeRef = useRef(false);
  const cameraModeRef = useRef<CameraMode>(settings.cameraMode);
  const formationRef = useRef<FormationId>(config.homeFormation || homeClub.formation);
  const playStyleRef = useRef<PlayStyle>(config.homePlayStyle || homeClub.playStyle);
  const subsQueueRef = useRef<Array<{ outIdx: number; inPlayer: Player }>>([]);

  // Input state refs (held vs edge-triggered + touch joystick)
  const keysHeldRef = useRef<Set<string>>(new Set());
  const justPressedRef = useRef<Set<string>>(new Set());
  const touchStickRef = useRef({ active: false, dx: 0, dz: 0 });
  const touchActionRef = useRef({ shootHeld: false, sprintHeld: false });

  const finishCalledRef = useRef(false);
  const benchPlayersRef = useRef<Player[]>([]);
  const activeXiRef = useRef<Player[]>([]);

  useEffect(() => {
    pausedRef.current = paused;
  }, [paused]);

  useEffect(() => {
    cameraModeRef.current = hud.cameraMode;
  }, [hud.cameraMode]);

  useEffect(() => {
    soundEngine.setEnabled(settings.soundEnabled);
    soundEngine.setCrowdVolume(settings.crowdVolume);
  }, [settings.soundEnabled, settings.crowdVolume]);

  useEffect(() => {
    const el = mountRef.current;
    if (!el) return;

    const isSoftwareGl = detectSoftwareWebGL();
    const renderer = createConfiguredRenderer(el, isSoftwareGl, settings.graphicsQuality);
    const scene = new THREE.Scene();
    const envTex = attachRoomEnvironment(renderer, scene);

    const camera = new THREE.PerspectiveCamera(
      46,
      (el.clientWidth || window.innerWidth) / (el.clientHeight || window.innerHeight),
      0.5,
      480
    );

    const stadiumHandle = buildStadiumScene({
      scene,
      renderer,
      stadium,
      homeClub,
      awayClub,
      weather: config.weather,
      timeOfDay: config.timeOfDay,
      season: config.season,
    });

    // Build Squads
    const homeSquadAll = getClubSquad(homeClub.id);
    const awaySquadAll = getClubSquad(awayClub.id);
    const homeXI = homeSquadAll.slice(0, 11);
    const awayXI = awaySquadAll.slice(0, 11);

    if (config.mode === 'player_career' && userProPlayer) {
      const idxToReplace = config.controlledSide === 'home'
        ? (userProPlayer.position === 'GK' ? 0 : 9)
        : 9;
      if (config.controlledSide === 'home') homeXI[idxToReplace] = userProPlayer;
      else awayXI[idxToReplace] = userProPlayer;
    }

    activeXiRef.current = config.controlledSide === 'home' ? homeXI : awayXI;
    benchPlayersRef.current = (config.controlledSide === 'home' ? homeSquadAll : awaySquadAll).slice(11);

    // Ball
    const ballMesh = createFootballBallMesh();
    scene.add(ballMesh);

    // Training Targets / Cones (if training mode)
    const trainingProps: THREE.Mesh[] = [];
    let targetRingPos = { x: 0, z: PITCH_HALF_L - 1 };
    if (config.mode === 'training') {
      const targetGeo = new THREE.TorusGeometry(0.95, 0.12, 10, 24);
      const targetMat = new THREE.MeshStandardMaterial({ color: '#f59e0b', emissive: '#f59e0b', emissiveIntensity: 0.6 });
      const targetMesh = new THREE.Mesh(targetGeo, targetMat);
      targetMesh.position.set(2.1, 1.4, PITCH_HALF_L - 0.1);
      scene.add(targetMesh);
      trainingProps.push(targetMesh);
      targetRingPos = { x: 2.1, z: PITCH_HALF_L - 0.1 };

      // Slalom cones
      const coneGeo = new THREE.ConeGeometry(0.28, 0.65, 10);
      const coneMat = new THREE.MeshStandardMaterial({ color: '#fb923c', roughness: 0.4 });
      for (let i = 0; i < 5; i++) {
        const cone = new THREE.Mesh(coneGeo, coneMat);
        cone.position.set((i % 2 === 0 ? -1 : 1) * 3.2, 0.32, 12 + i * 5);
        scene.add(cone);
        trainingProps.push(cone);
      }
    }

    // Actors
    const actors: SimActor[] = [];
    const spawnTeam = (team: 'home' | 'away', xi: Player[], formId: FormationId) => {
      const slots = FORMATIONS[formId] || FORMATIONS['4-3-3'];
      const club = team === 'home' ? homeClub : awayClub;
      const kit = team === 'home'
        ? (config.homeKitType === 'home' ? club.homeKit : club.awayKit)
        : (config.awayKitType === 'home' ? club.homeKit : club.awayKit);

      xi.forEach((p, idx) => {
        const slot = slots[idx] || slots[6];
        const sign = team === 'home' ? 1 : -1;
        // Home team defends -Z and attacks +Z
        const px = slot.x * (PITCH_HALF_W - 3) * sign;
        const pz = slot.z * (PITCH_HALF_L - 4) * sign;
        const rig = createFootballerRig({
          kit,
          jerseyNumber: p.jerseyNumber,
          skinTone: p.appearance.skinTone,
          hairStyle: p.appearance.hairStyle,
          hairColor: p.appearance.hairColor,
          bootColor: p.appearance.bootColor,
          heightScale: (p.appearance.heightCm || 178) / 178,
          isGk: idx === 0,
        });
        rig.root.position.set(px, 0, pz);
        scene.add(rig.root);

        actors.push({
          id: `${team}_${idx}`,
          team,
          slotIdx: idx,
          player: p,
          rig,
          x: px,
          z: pz,
          vx: 0,
          vz: 0,
          facing: team === 'home' ? 0 : Math.PI,
          homeX: px,
          homeZ: pz,
          anim: 'idle',
          animTimer: 0,
          phase: Math.random() * 6,
          stamina: 100,
          yellowCards: 0,
          redCard: false,
          rating: 6.5,
          goals: 0,
          assists: 0,
          distanceM: 0,
        });
      });
    };

    const isPenaltyMode = config.mode === 'penalty_shootout';
    const isTrainingMode = config.mode === 'training';

    spawnTeam('home', homeXI, formationRef.current);
    spawnTeam('away', awayXI, config.awayFormation || awayClub.formation);

    // Hide outfield players in pure penalty shootout / training drills for clarity
    if (isPenaltyMode) {
      actors.forEach((a) => {
        const keep = (a.team === 'home' && a.slotIdx === 9) || (a.team === 'away' && a.slotIdx === 0) || (a.team === 'home' && a.slotIdx === 0) || (a.team === 'away' && a.slotIdx === 9);
        a.rig.root.visible = keep;
      });
    } else if (isTrainingMode) {
      actors.forEach((a) => {
        const keep = (a.team === 'home' && (a.slotIdx === 9 || a.slotIdx === 6)) || (a.team === 'away' && a.slotIdx === 0);
        a.rig.root.visible = keep;
      });
    }

    // Referee & 2 Assistant Referees & 2 Touchline Managers
    const refRig = createFootballerRig({
      kit: homeClub.homeKit,
      jerseyNumber: 0,
      skinTone: '#e0ac69',
      hairStyle: 'short',
      hairColor: '#111827',
      bootColor: '#111827',
      isReferee: true,
    });
    const lino1 = createFootballerRig({
      kit: homeClub.homeKit,
      jerseyNumber: 0,
      skinTone: '#c68642',
      hairStyle: 'fade',
      hairColor: '#111827',
      bootColor: '#111827',
      isReferee: true,
      isAssistantRef: true,
    });
    const lino2 = createFootballerRig({
      kit: homeClub.homeKit,
      jerseyNumber: 0,
      skinTone: '#c68642',
      hairStyle: 'short',
      hairColor: '#27272a',
      bootColor: '#111827',
      isReferee: true,
      isAssistantRef: true,
    });
    const homeCoachRig = createFootballerRig({
      kit: homeClub.homeKit,
      jerseyNumber: 0,
      skinTone: '#c68642',
      hairStyle: 'short',
      hairColor: '#374151',
      bootColor: '#111827',
      isManager: true,
      suitColor: '#0f172a',
    });
    const awayCoachRig = createFootballerRig({
      kit: awayClub.homeKit,
      jerseyNumber: 0,
      skinTone: '#e0ac69',
      hairStyle: 'short',
      hairColor: '#1f2937',
      bootColor: '#111827',
      isManager: true,
      suitColor: '#1e293b',
    });

    lino1.root.position.set(-PITCH_HALF_W - 0.8, 0, 15);
    lino2.root.position.set(PITCH_HALF_W + 0.8, 0, -15);
    homeCoachRig.root.position.set(-PITCH_HALF_W - 3.6, 0, -9);
    homeCoachRig.root.rotation.y = Math.PI / 2;
    awayCoachRig.root.position.set(-PITCH_HALF_W - 3.6, 0, 9);
    awayCoachRig.root.rotation.y = Math.PI / 2;

    scene.add(refRig.root, lino1.root, lino2.root, homeCoachRig.root, awayCoachRig.root);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Match Physics & State
    let bx = 0, by = 0.24, bz = 0;
    let bvx = 0, bvy = 0, bvz = 0;
    let bSpinX = 0;
    let owner: SimActor | null = null;
    let lastTouchActor: SimActor | null = null;
    let lastPasser: SimActor | null = null;
    let pickupLock = 0;

    let controlledActor: SimActor =
      config.mode === 'player_career' && userProPlayer
        ? actors.find((a) => a.player.id === userProPlayer.id) || actors[9]
        : actors.find((a) => a.team === config.controlledSide && a.slotIdx === 9) || actors[9];

    let homeScore = 0;
    let awayScore = 0;
    let matchClockSec = 0;
    const realMatchDurSec = Math.max(60, config.durationMinutes * 60);
    let halfPhase: '1H' | 'HT' | '2H' | 'ET1' | 'ET2' | 'PEN' | 'FT' = isPenaltyMode ? 'PEN' : '1H';
    let celebrationTimer = 0;
    let celebrateSide: 'home' | 'away' = 'home';
    let varTimer = 0;
    let shotCharge = 0;
    let isChargingShot = false;
    let cameraShake = 0;
    let hitstopTimer = 0;
    let crowdExcitement = 0.25;
    let subsLeft = 5;

    // Replay ring buffer
    const replayBuffer: ReplayFrame[] = [];
    let isPlayingReplay = false;
    let replayIdx = 0;

    // Penalty Shootout state
    let penTurn: 'home' | 'away' = 'home';
    let penRound = 1;
    const penHome: Array<'G' | 'M'> = [];
    const penAway: Array<'G' | 'M'> = [];
    let penAimX = 0;
    let penPhase: 'aim' | 'flight' | 'resolve' = 'aim';
    let penResolveTimer = 0;
    let penLastSideScored = false;

    // Training state
    let trainingScore = 0;
    let trainingAttempts = 0;

    // Stats tracking
    const events: MatchEvent[] = [];
    const heatMapPoints: Array<{ x: number; z: number }> = [];
    const stats: Record<'home' | 'away', TeamMatchStats> = {
      home: { possession: 50, shots: 0, shotsOnTarget: 0, corners: 0, fouls: 0, offsides: 0, passesAttempted: 0, passesCompleted: 0, tackles: 0, saves: 0, distanceKm: 0 },
      away: { possession: 50, shots: 0, shotsOnTarget: 0, corners: 0, fouls: 0, offsides: 0, passesAttempted: 0, passesCompleted: 0, tackles: 0, saves: 0, distanceKm: 0 },
    };
    let homePossTicks = 1;
    let awayPossTicks = 1;

    const resetPositionsForKickoff = (kickoffTeam: 'home' | 'away') => {
      bx = 0; by = 0.24; bz = 0;
      bvx = 0; bvy = 0; bvz = 0;
      bSpinX = 0;
      owner = null;
      pickupLock = 0.25;

      const hSlots = FORMATIONS[formationRef.current] || FORMATIONS['4-3-3'];
      const aSlots = FORMATIONS[config.awayFormation || awayClub.formation] || FORMATIONS['4-3-3'];
      actors.forEach((a) => {
        if (a.redCard) return;
        const sl = (a.team === 'home' ? hSlots : aSlots)[a.slotIdx] || hSlots[6];
        const sign = a.team === 'home' ? 1 : -1;
        a.x = sl.x * (PITCH_HALF_W - 4) * sign;
        a.z = Math.min(-1.5, sl.z * (PITCH_HALF_L - 6)) * sign;
        if (a.slotIdx === 9 && a.team === kickoffTeam) {
          a.x = 0;
          a.z = a.team === 'home' ? -0.9 : 0.9;
        }
        a.vx = 0;
        a.vz = 0;
      });
    };

    const setupPenaltyKick = (shooterTeam: 'home' | 'away') => {
      bx = 0; by = 0.24; bz = PITCH_HALF_L - 11;
      bvx = 0; bvy = 0; bvz = 0;
      owner = null;
      penPhase = 'aim';
      penAimX = 0;

      const shooter = actors.find((a) => a.team === shooterTeam && a.slotIdx === 9)!;
      const keeper = actors.find((a) => a.team !== shooterTeam && a.slotIdx === 0)!;
      shooter.rig.root.visible = true;
      keeper.rig.root.visible = true;
      actors.forEach((a) => {
        if (a !== shooter && a !== keeper) a.rig.root.visible = false;
      });

      shooter.x = 0; shooter.z = PITCH_HALF_L - 15.5; shooter.facing = 0;
      keeper.x = 0; keeper.z = PITCH_HALF_L - 0.6; keeper.facing = Math.PI;
      controlledActor = shooterTeam === config.controlledSide ? shooter : keeper;
    };

    const setupTrainingDrill = () => {
      bx = 0; by = 0.24; bz = 24;
      bvx = 0; bvy = 0; bvz = 0;
      owner = null;
      const shooter = actors.find((a) => a.team === 'home' && a.slotIdx === 9)!;
      const helper = actors.find((a) => a.team === 'home' && a.slotIdx === 6)!;
      const gk = actors.find((a) => a.team === 'away' && a.slotIdx === 0)!;
      shooter.x = 0; shooter.z = 22; shooter.facing = 0;
      helper.x = -8; helper.z = 26; helper.facing = Math.PI / 4;
      gk.x = 0; gk.z = PITCH_HALF_L - 1; gk.facing = Math.PI;
      controlledActor = shooter;
    };

    if (isPenaltyMode) {
      setupPenaltyKick('home');
    } else if (isTrainingMode) {
      setupTrainingDrill();
    } else {
      resetPositionsForKickoff('home');
      soundEngine.playWhistle('kickoff');
    }

    soundEngine.startCrowdAmbience();
    soundEngine.speakCommentary(
      isAr ? `صافرة البداية! ${homeClub.nameAr} في مواجهة ${awayClub.nameAr}` : `Kick off! ${homeClub.name} against ${awayClub.name}!`,
      settings.commentaryLanguage
    );

    const finalizeAndExit = () => {
      if (finishCalledRef.current) return;
      finishCalledRef.current = true;
      soundEngine.playWhistle('fulltime');
      soundEngine.stopCrowdAmbience();

      const totalPoss = Math.max(1, homePossTicks + awayPossTicks);
      stats.home.possession = Math.round((homePossTicks / totalPoss) * 100);
      stats.away.possession = 100 - stats.home.possession;
      stats.home.distanceKm = Number((actors.filter((a) => a.team === 'home').reduce((s, a) => s + a.distanceM, 0) / 1000).toFixed(1));
      stats.away.distanceKm = Number((actors.filter((a) => a.team === 'away').reduce((s, a) => s + a.distanceM, 0) / 1000).toFixed(1));

      let best = actors[0];
      actors.forEach((a) => {
        if (a.rating + a.goals * 0.9 + a.assists * 0.5 > best.rating + best.goals * 0.9 + best.assists * 0.5) {
          best = a;
        }
      });

      const userActor = userProPlayer ? actors.find((a) => a.player.id === userProPlayer.id) : undefined;

      onFinishMatch({
        homeScore,
        awayScore,
        penaltyHomeScore: penHome.filter((x) => x === 'G').length,
        penaltyAwayScore: penAway.filter((x) => x === 'G').length,
        wentToExtraTime: halfPhase === 'ET1' || halfPhase === 'ET2' || halfPhase === 'PEN',
        wentToPenalties: penHome.length > 0,
        homeStats: stats.home,
        awayStats: stats.away,
        events,
        manOfTheMatch: {
          name: best.player.name,
          nameAr: best.player.nameAr,
          team: best.team,
          rating: Number(Math.min(10, best.rating + best.goals * 0.7).toFixed(1)),
        },
        userPlayerRating: userActor ? Number(Math.min(10, userActor.rating + userActor.goals * 0.8).toFixed(1)) : undefined,
        userPlayerGoals: userActor?.goals,
        userPlayerAssists: userActor?.assists,
        heatMapPoints: heatMapPoints.slice(-160),
      });
    };

    // Keyboard & Window listeners
    const onKeyDown = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      if (k === 'escape') {
        setPaused((p) => !p);
        return;
      }
      if (!keysHeldRef.current.has(k)) {
        justPressedRef.current.add(k);
      }
      keysHeldRef.current.add(k);
    };
    const onKeyUp = (e: KeyboardEvent) => {
      keysHeldRef.current.delete(e.key.toLowerCase());
    };
    const onBlur = () => {
      keysHeldRef.current.clear();
      touchStickRef.current = { active: false, dx: 0, dz: 0 };
      touchActionRef.current = { shootHeld: false, sprintHeld: false };
    };
    const onResize = () => {
      if (!el) return;
      const w = el.clientWidth || window.innerWidth;
      const h = el.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);
    window.addEventListener('resize', onResize);

    // Helper: kick ball
    const kickBall = (actor: SimActor, dirX: number, dirZ: number, power: number, lift = 0.18, isShot = false) => {
      const len = Math.hypot(dirX, dirZ) || 1;
      const nx = dirX / len;
      const nz = dirZ / len;
      const speed = 13 + power * 24;
      bvx = nx * speed;
      bvz = nz * speed;
      bvy = lift * (8 + power * 11);
      bSpinX = (Math.random() - 0.5) * 1.4;
      owner = null;
      pickupLock = 0.24;
      lastPasser = isShot ? null : actor;
      lastTouchActor = actor;
      actor.anim = 'kick';
      actor.animTimer = 0.35;
      soundEngine.playKick(power);

      if (isShot) {
        stats[actor.team].shots += 1;
        crowdExcitement = Math.min(1, crowdExcitement + 0.35);
      } else {
        stats[actor.team].passesAttempted += 1;
      }
    };

    const getInputVector = () => {
      let ix = 0;
      let iz = 0;
      const keys = keysHeldRef.current;
      if (keys.has('w') || keys.has('arrowup')) iz -= 1;
      if (keys.has('s') || keys.has('arrowdown')) iz += 1;
      if (keys.has('a') || keys.has('arrowleft')) ix -= 1;
      if (keys.has('d') || keys.has('arrowright')) ix += 1;

      // Touch joystick
      if (touchStickRef.current.active) {
        ix += touchStickRef.current.dx;
        iz += touchStickRef.current.dz;
      }

      // Gamepad support
      const pads = navigator.getGamepads ? navigator.getGamepads() : [];
      const pad = pads && pads[0];
      if (pad) {
        if (Math.abs(pad.axes[0]) > 0.18) ix += pad.axes[0];
        if (Math.abs(pad.axes[1]) > 0.18) iz += pad.axes[1];
        if (pad.buttons[0]?.pressed) justPressedRef.current.add('j');
        if (pad.buttons[2]?.pressed) keysHeldRef.current.add('k');
      }

      const len = Math.hypot(ix, iz);
      if (len > 1) {
        ix /= len;
        iz /= len;
      }
      return { ix, iz, len: Math.min(1, len) };
    };

    const clock = new THREE.Clock();
    let frameId = 0;
    let timerId = 0;
    let disposed = false;
    let hudSyncAccum = 0;
    let bannerTimer = 0;
    let bannerText = '';
    let bannerSub = '';
    let commentaryText = hud.commentary;

    const showBanner = (title: string, sub: string, dur = 2.4) => {
      bannerText = title;
      bannerSub = sub;
      bannerTimer = dur;
    };

    const tick = () => {
      if (disposed) return;
      const rawDt = clock.getDelta();
      const dt = Math.min(rawDt, 0.05);
      const elapsed = clock.getElapsedTime();

      // Process pending substitutions
      if (subsQueueRef.current.length > 0) {
        const sub = subsQueueRef.current.shift()!;
        const targetActor = actors.find((a) => a.team === config.controlledSide && a.slotIdx === sub.outIdx);
        if (targetActor) {
          targetActor.player = sub.inPlayer;
          targetActor.stamina = 100;
          subsLeft = Math.max(0, subsLeft - 1);
          events.push({
            minute: Math.min(120, Math.round((matchClockSec / realMatchDurSec) * 90)),
            type: 'substitution',
            team: config.controlledSide,
            playerName: sub.inPlayer.name,
            playerNameAr: sub.inPlayer.nameAr,
          });
          showBanner(isAr ? 'تبديل تكتيكي' : 'Substitution', isAr ? `دخول ${sub.inPlayer.nameAr}` : `ON: ${sub.inPlayer.name}`, 2.2);
        }
      }

      if (!pausedRef.current && !halfTimeRef.current) {
        if (hitstopTimer > 0) {
          hitstopTimer -= dt;
        } else if (isPlayingReplay) {
          // Goal Replay Playback
          const rf = replayBuffer[replayIdx];
          if (rf) {
            ballMesh.position.set(rf.bx, rf.by, rf.bz);
            actors.forEach((a, idx) => {
              const p = rf.actors[idx];
              if (p) {
                a.rig.root.position.set(p.x, 0, p.z);
                a.rig.root.rotation.y = p.facing;
                animateHumanRig(a.rig, 'run', elapsed * 8, 0.7, dt);
              }
            });
            replayIdx += 1;
          } else {
            isPlayingReplay = false;
            resetPositionsForKickoff(celebrateSide === 'home' ? 'away' : 'home');
            soundEngine.playWhistle('kickoff');
          }
        } else {
          // Live Simulation Step
          if (pickupLock > 0) pickupLock -= dt;
          if (bannerTimer > 0) bannerTimer -= dt;
          if (cameraShake > 0) cameraShake = Math.max(0, cameraShake - dt * 2.5);
          crowdExcitement = THREE.MathUtils.lerp(crowdExcitement, 0.2, dt * 0.45);

          // VAR Review pause
          if (varTimer > 0) {
            varTimer -= dt;
            refRig.root.position.set(0, 0, 0);
            animateHumanRig(refRig, 'card', elapsed * 4, 0, dt);
            if (varTimer <= 0) {
              showBanner(isAr ? 'قرار الـ VAR: هدف صحيح!' : 'VAR CHECK: GOAL CONFIRMED!', '', 2.2);
              soundEngine.playWhistle('short');
            }
          } else if (celebrationTimer > 0) {
            celebrationTimer -= dt;
            actors.forEach((a) => {
              const isScorerSide = a.team === celebrateSide;
              a.anim = isScorerSide ? 'celebrate' : 'despair';
              animateHumanRig(a.rig, a.anim, elapsed * 7 + a.phase, 0, dt);
            });
            animateHumanRig(celebrateSide === 'home' ? homeCoachRig : awayCoachRig, 'celebrate', elapsed * 6, 0, dt);
            if (celebrationTimer <= 0) {
              if (replayBuffer.length > 25 && !isPenaltyMode && !isTrainingMode) {
                isPlayingReplay = true;
                replayIdx = 0;
              } else {
                resetPositionsForKickoff(celebrateSide === 'home' ? 'away' : 'home');
                soundEngine.playWhistle('kickoff');
              }
            }
          } else if (halfPhase === 'PEN') {
            // ================= PENALTY SHOOTOUT ENGINE =================
            const shooter = actors.find((a) => a.team === penTurn && a.slotIdx === 9)!;
            const keeper = actors.find((a) => a.team !== penTurn && a.slotIdx === 0)!;
            const { ix } = getInputVector();
            const isUserShooting = penTurn === config.controlledSide;

            if (penPhase === 'aim') {
              if (isUserShooting) {
                penAimX = THREE.MathUtils.clamp(penAimX + ix * dt * 4.5, -GOAL_HALF_W + 0.4, GOAL_HALF_W - 0.4);
                const shootHeld = keysHeldRef.current.has('k') || keysHeldRef.current.has(' ') || touchActionRef.current.shootHeld;
                if (shootHeld) {
                  isChargingShot = true;
                  shotCharge = Math.min(1, shotCharge + dt * 1.3);
                } else if (isChargingShot) {
                  isChargingShot = false;
                  const power = Math.max(0.35, shotCharge);
                  shotCharge = 0;
                  kickBall(shooter, penAimX - bx, PITCH_HALF_L - bz, power, 0.26, true);
                  const aiDiveX = (Math.random() - 0.5) * (GOAL_HALF_W * 1.7);
                  keeper.vx = Math.sign(aiDiveX) * 5.2;
                  keeper.anim = 'dive';
                  penPhase = 'flight';
                }
              } else {
                // User controls GK dive, AI shoots after short pause
                keeper.x = THREE.MathUtils.clamp(keeper.x + ix * dt * 5.5, -GOAL_HALF_W + 0.4, GOAL_HALF_W - 0.4);
                if (justPressedRef.current.has('k') || justPressedRef.current.has(' ')) {
                  keeper.anim = 'dive';
                }
                penResolveTimer += dt;
                if (penResolveTimer > 1.35) {
                  penResolveTimer = 0;
                  const aim = (Math.random() - 0.5) * (GOAL_HALF_W * 1.8);
                  kickBall(shooter, aim - bx, PITCH_HALF_L - bz, 0.65 + Math.random() * 0.25, 0.22, true);
                  penPhase = 'flight';
                }
              }
            } else if (penPhase === 'flight') {
              bx += bvx * dt;
              by += bvy * dt;
              bz += bvz * dt;
              bvy -= 14 * dt;
              if (by < 0.24) { by = 0.24; bvy = -bvy * 0.4; }
              keeper.x = THREE.MathUtils.clamp(keeper.x + (isUserShooting ? keeper.vx : ix * 6.5) * dt, -GOAL_HALF_W, GOAL_HALF_W);

              // Keeper save check
              if (Math.abs(bz - keeper.z) < 0.75 && Math.abs(bx - keeper.x) < 1.1 && by < 2.2) {
                bvz = -bvz * 0.45;
                bvx *= 0.6;
                penLastSideScored = false;
                penPhase = 'resolve';
                penResolveTimer = 1.6;
                soundEngine.triggerCrowdSurge('ooh');
                showBanner(isAr ? 'تصدٍ رائع للحارس!' : 'GREAT SAVE!', '', 1.6);
              } else if (bz > PITCH_HALF_L) {
                if (Math.abs(bx) < GOAL_HALF_W - 0.15 && by < GOAL_HEIGHT - 0.1) {
                  penLastSideScored = true;
                  stadiumHandle.triggerGoalNetRipple('away');
                  soundEngine.triggerCrowdSurge('roar');
                  showBanner(isAr ? 'هدف في المرمى!' : 'PENALTY SCORED!', '', 1.6);
                } else {
                  penLastSideScored = false;
                  soundEngine.triggerCrowdSurge('boo');
                  showBanner(isAr ? 'ضاعت الركلة!' : 'MISSED PENALTY!', '', 1.6);
                }
                penPhase = 'resolve';
                penResolveTimer = 1.6;
              }
            } else if (penPhase === 'resolve') {
              penResolveTimer -= dt;
              if (penResolveTimer <= 0) {
                if (penTurn === 'home') {
                  penHome.push(penLastSideScored ? 'G' : 'M');
                  if (penLastSideScored) homeScore += 1;
                  penTurn = 'away';
                } else {
                  penAway.push(penLastSideScored ? 'G' : 'M');
                  if (penLastSideScored) awayScore += 1;
                  penTurn = 'home';
                  penRound += 1;
                }

                // Check shootout winner (best of 5 or sudden death)
                const hg = penHome.filter((x) => x === 'G').length;
                const ag = penAway.filter((x) => x === 'G').length;
                const hRem = Math.max(0, 5 - penHome.length);
                const aRem = Math.max(0, 5 - penAway.length);
                const finishedRegular = (hg > ag + aRem) || (ag > hg + hRem);
                const finishedSudden = penHome.length >= 5 && penHome.length === penAway.length && hg !== ag;

                if (finishedRegular || finishedSudden) {
                  finalizeAndExit();
                  return;
                }
                setupPenaltyKick(penTurn);
              }
            }

            actors.forEach((a) => {
              if (!a.rig.root.visible) return;
              a.rig.root.position.set(a.x, 0, a.z);
              a.rig.root.rotation.y = a.facing;
              animateHumanRig(a.rig, a.anim, elapsed * 6, 0, dt);
            });
            ballMesh.position.set(bx, by, bz);
          } else {
            // ================= FULL 11v11 / TRAINING SIMULATION =================
            if (!isTrainingMode) {
              matchClockSec += dt;
            }

            // Half-time / Full-time transitions
            const halfLen = realMatchDurSec * 0.5;
            if (!isTrainingMode) {
              if (halfPhase === '1H' && matchClockSec >= halfLen) {
                halfPhase = 'HT';
                soundEngine.playWhistle('short');
                halfTimeRef.current = true;
                setHalfTimePrompt(true);
              } else if (halfPhase === '2H' && matchClockSec >= realMatchDurSec) {
                if (config.extraTimeEnabled && homeScore === awayScore) {
                  halfPhase = 'ET1';
                  showBanner(isAr ? 'أشواط إضافية!' : 'EXTRA TIME!', '', 2.5);
                  resetPositionsForKickoff('home');
                } else if (config.penaltiesEnabled && homeScore === awayScore) {
                  halfPhase = 'PEN';
                  showBanner(isAr ? 'ركلات الترجيح!' : 'PENALTY SHOOTOUT!', '', 2.5);
                  setupPenaltyKick('home');
                } else {
                  halfPhase = 'FT';
                  finalizeAndExit();
                  return;
                }
              } else if (halfPhase === 'ET1' && matchClockSec >= realMatchDurSec * 1.16) {
                halfPhase = 'ET2';
                resetPositionsForKickoff('away');
              } else if (halfPhase === 'ET2' && matchClockSec >= realMatchDurSec * 1.33) {
                if (config.penaltiesEnabled && homeScore === awayScore) {
                  halfPhase = 'PEN';
                  setupPenaltyKick('home');
                } else {
                  halfPhase = 'FT';
                  finalizeAndExit();
                  return;
                }
              }
            }

            // Switch active controlled player (in Team/Friendly/Manager modes)
            if (config.mode !== 'player_career' && (justPressedRef.current.has('e') || justPressedRef.current.has('tab'))) {
              let bestDist = Infinity;
              let candidate = controlledActor;
              actors.forEach((a) => {
                if (a.team === config.controlledSide && a !== controlledActor && a.slotIdx !== 0 && !a.redCard) {
                  const d = Math.hypot(a.x - bx, a.z - bz);
                  if (d < bestDist) {
                    bestDist = d;
                    candidate = a;
                  }
                }
              });
              controlledActor = candidate;
            }

            // Selection ring visibility
            actors.forEach((a) => {
              if (a.rig.selectionRing) {
                a.rig.selectionRing.visible = a === controlledActor;
              }
            });

            // Handle User Input on controlledActor
            const { ix, iz, len: inputMag } = getInputVector();
            const isSprinting = (keysHeldRef.current.has('shift') || touchActionRef.current.sprintHeld) && controlledActor.stamina > 8;
            const userMaxSpeed = (6.8 + (controlledActor.player.attributes.pace / 100) * 3.4) * (isSprinting ? 1.32 : 1.0) * (config.weather === 'rain' ? 0.94 : 1.0);

            if (inputMag > 0.05) {
              controlledActor.vx = ix * userMaxSpeed;
              controlledActor.vz = iz * userMaxSpeed;
              controlledActor.facing = Math.atan2(ix, iz);
              if (isSprinting) controlledActor.stamina = Math.max(0, controlledActor.stamina - dt * 11);
            } else {
              controlledActor.vx = THREE.MathUtils.lerp(controlledActor.vx, 0, dt * 10);
              controlledActor.vz = THREE.MathUtils.lerp(controlledActor.vz, 0, dt * 10);
              controlledActor.stamina = Math.min(100, controlledActor.stamina + dt * 6);
            }

            // Call for pass if AI teammate has the ball in Player Career
            if (justPressedRef.current.has('j') || justPressedRef.current.has('enter')) {
              if (owner === controlledActor) {
                // Find best open teammate in facing direction
                const fx = Math.sin(controlledActor.facing);
                const fz = Math.cos(controlledActor.facing);
                let bestTarget: SimActor | null = null;
                let bestScore = -Infinity;
                actors.forEach((mate) => {
                  if (mate.team === controlledActor.team && mate !== controlledActor && !mate.redCard) {
                    const dx = mate.x - controlledActor.x;
                    const dz = mate.z - controlledActor.z;
                    const dist = Math.hypot(dx, dz);
                    if (dist > 2 && dist < 48) {
                      const align = (dx * fx + dz * fz) / dist;
                      const score = align * 2 - dist * 0.02;
                      if (score > bestScore) {
                        bestScore = score;
                        bestTarget = mate;
                      }
                    }
                  }
                });
                if (bestTarget) {
                  const t = bestTarget as SimActor;
                  const dist = Math.hypot(t.x - controlledActor.x, t.z - controlledActor.z);
                  kickBall(controlledActor, t.x - bx, t.z - bz, Math.min(0.85, dist / 42), 0.08, false);
                } else {
                  kickBall(controlledActor, fx, fz, 0.55, 0.08, false);
                }
              } else if (owner && owner.team === controlledActor.team) {
                // Teammate passes to user!
                const dist = Math.hypot(controlledActor.x - owner.x, controlledActor.z - owner.z);
                kickBall(owner, controlledActor.x - bx, controlledActor.z - bz, Math.min(0.85, dist / 40), 0.1, false);
              } else if (!owner || owner.team !== controlledActor.team) {
                // Attempt tackle / press
                controlledActor.anim = 'tackle';
                controlledActor.animTimer = 0.35;
                if (Math.hypot(bx - controlledActor.x, bz - controlledActor.z) < 2.1) {
                  stats[controlledActor.team].tackles += 1;
                  owner = controlledActor;
                  pickupLock = 0.25;
                  soundEngine.playKick(0.35);
                }
              }
            }

            // Lob / Through pass
            if (justPressedRef.current.has('l') || justPressedRef.current.has('q')) {
              if (owner === controlledActor) {
                const fx = Math.sin(controlledActor.facing);
                const fz = Math.cos(controlledActor.facing);
                kickBall(controlledActor, fx, fz, 0.72, 0.42, false);
              }
            }

            // Shot charge & release
            const shootDown = keysHeldRef.current.has('k') || keysHeldRef.current.has(' ') || touchActionRef.current.shootHeld;
            if (shootDown && owner === controlledActor) {
              isChargingShot = true;
              shotCharge = Math.min(1, shotCharge + dt * 1.45);
            } else if (isChargingShot) {
              isChargingShot = false;
              const pwr = Math.max(0.35, shotCharge);
              shotCharge = 0;
              if (owner === controlledActor) {
                const goalZ = controlledActor.team === 'home' ? PITCH_HALF_L : -PITCH_HALF_L;
                const aimX = Math.sin(controlledActor.facing) * 3.2;
                const targetX = THREE.MathUtils.clamp(aimX, -GOAL_HALF_W + 0.3, GOAL_HALF_W - 0.3);
                kickBall(controlledActor, targetX - bx, goalZ - bz, pwr, 0.24, true);
              }
            }

            // Dynamic Tactical Formations & AI Movement
            const hSlots = FORMATIONS[formationRef.current] || FORMATIONS['4-3-3'];
            const aSlots = FORMATIONS[config.awayFormation || awayClub.formation] || FORMATIONS['4-3-3'];
            const diffCfg = DIFF_MULT[config.difficulty];
            const ballNormZ = bz / PITCH_HALF_L;

            // Find closest non-GK AI pursuer per team
            const closestPerTeam: Record<'home' | 'away', SimActor | null> = { home: null, away: null };
            (['home', 'away'] as const).forEach((tm) => {
              let best = Infinity;
              actors.forEach((a) => {
                if (a.team === tm && a.slotIdx !== 0 && !a.redCard && a !== controlledActor) {
                  const d = Math.hypot(a.x - bx, a.z - bz);
                  if (d < best) {
                    best = d;
                    closestPerTeam[tm] = a;
                  }
                }
              });
            });

            actors.forEach((a) => {
              if (a.redCard || !a.rig.root.visible) return;
              if (a.animTimer > 0) a.animTimer -= dt;

              // Update tactical home anchor
              const sl = (a.team === 'home' ? hSlots : aSlots)[a.slotIdx] || hSlots[6];
              const sign = a.team === 'home' ? 1 : -1;
              let styleShiftZ = 0;
              if (a.team === 'home') {
                if (playStyleRef.current === 'high_press') styleShiftZ = 10;
                else if (playStyleRef.current === 'park_the_bus') styleShiftZ = -12;
              } else {
                // AI adapts to scoreline!
                if (homeScore > awayScore) styleShiftZ = -9; // AI presses higher when trailing
                else if (awayScore > homeScore) styleShiftZ = 8; // AI sits deeper when leading
              }

              a.homeX = sl.x * (PITCH_HALF_W - 4) * sign;
              a.homeZ = THREE.MathUtils.clamp(
                sl.z * (PITCH_HALF_L - 5) * sign + ballNormZ * 16 + styleShiftZ,
                -PITCH_HALF_L + 3,
                PITCH_HALF_L - 3
              );

              if (a !== controlledActor) {
                const maxSpd = (5.8 + (a.player.attributes.pace / 100) * 2.8) * (a.team === config.controlledSide ? 0.95 : diffCfg.aiSpeed);

                if (a.slotIdx === 0) {
                  // Goalkeeper tracks ball across goal line
                  const gkZ = a.team === 'home' ? -PITCH_HALF_L + 2.2 : PITCH_HALF_L - 2.2;
                  const targetX = THREE.MathUtils.clamp(bx * 0.42, -GOAL_HALF_W + 0.5, GOAL_HALF_W - 0.5);
                  const dx = targetX - a.x;
                  const dz = gkZ - a.z;
                  const dist = Math.hypot(dx, dz);
                  if (dist > 0.15) {
                    a.vx = (dx / dist) * Math.min(maxSpd, dist * 4);
                    a.vz = (dz / dist) * Math.min(maxSpd, dist * 4);
                    a.facing = Math.atan2(bx - a.x, bz - a.z);
                  } else {
                    a.vx = 0; a.vz = 0;
                  }

                  // GK distribution when holding ball
                  if (owner === a) {
                    const dir = a.team === 'home' ? 1 : -1;
                    kickBall(a, (Math.random() - 0.5) * 0.6, dir, 0.72, 0.35, false);
                  }
                } else if (owner === a) {
                  // AI ball carrier dribbles toward opponent goal & passes/shoots
                  const goalZ = a.team === 'home' ? PITCH_HALF_L : -PITCH_HALF_L;
                  const dx = -a.x * 0.25;
                  const dz = goalZ - a.z;
                  const dGoal = Math.hypot(dx, dz) || 1;
                  a.vx = (dx / dGoal) * maxSpd * 0.88;
                  a.vz = (dz / dGoal) * maxSpd * 0.88;
                  a.facing = Math.atan2(a.vx, a.vz);

                  if (Math.abs(goalZ - a.z) < 23 && Math.random() < 0.055 * diffCfg.aiReaction) {
                    const spread = (1 - diffCfg.aiShotAcc) * 5.2;
                    kickBall(a, (Math.random() - 0.5) * spread - a.x * 0.8, goalZ - bz, 0.78, 0.22, true);
                  } else if (Math.random() < 0.028 * diffCfg.aiReaction) {
                    // Pass to forward teammate
                    const mates = actors.filter((m) => m.team === a.team && m !== a && m.slotIdx !== 0 && !m.redCard);
                    if (mates.length > 0) {
                      const mate = mates[Math.floor(Math.random() * mates.length)];
                      kickBall(a, mate.x - bx, mate.z - bz, 0.52, 0.1, false);
                    }
                  }
                } else if (closestPerTeam[a.team] === a && (!owner || owner.team !== a.team)) {
                  // Press ball
                  const dx = bx - a.x;
                  const dz = bz - a.z;
                  const dist = Math.hypot(dx, dz) || 1;
                  a.vx = (dx / dist) * maxSpd;
                  a.vz = (dz / dist) * maxSpd;
                  a.facing = Math.atan2(dx, dz);

                  // AI tackle chance
                  if (owner && dist < 1.35 && Math.random() < 0.06 * diffCfg.aiReaction) {
                    stats[a.team].tackles += 1;
                    owner = a;
                    pickupLock = 0.28;
                    a.anim = 'tackle';
                    a.animTimer = 0.3;
                    soundEngine.playKick(0.3);

                    // Occasional foul & yellow card
                    if (Math.random() < 0.09 && !isTrainingMode) {
                      stats[a.team].fouls += 1;
                      soundEngine.playWhistle('short');
                      if (Math.random() < 0.35) {
                        a.yellowCards += 1;
                        events.push({
                          minute: Math.min(120, Math.round((matchClockSec / realMatchDurSec) * 90)),
                          type: a.yellowCards >= 2 ? 'red_card' : 'yellow_card',
                          team: a.team,
                          playerName: a.player.name,
                          playerNameAr: a.player.nameAr,
                        });
                        if (a.yellowCards >= 2) {
                          a.redCard = true;
                          a.rig.root.visible = false;
                          showBanner(isAr ? 'بطاقة حمراء!' : 'RED CARD!', isAr ? a.player.nameAr : a.player.name, 2.5);
                        } else {
                          showBanner(isAr ? 'بطاقة صفراء' : 'YELLOW CARD', isAr ? a.player.nameAr : a.player.name, 2.0);
                        }
                      }
                    }
                  }
                } else {
                  // Hold tactical formation shape
                  const dx = a.homeX - a.x;
                  const dz = a.homeZ - a.z;
                  const dist = Math.hypot(dx, dz);
                  if (dist > 1.2) {
                    a.vx = (dx / dist) * maxSpd * 0.85;
                    a.vz = (dz / dist) * maxSpd * 0.85;
                    a.facing = Math.atan2(dx, dz);
                  } else {
                    a.vx *= 0.8;
                    a.vz *= 0.8;
                    a.facing = Math.atan2(bx - a.x, bz - a.z);
                  }
                }
              }

              // Integrate position
              const stepDist = Math.hypot(a.vx * dt, a.vz * dt);
              a.x = THREE.MathUtils.clamp(a.x + a.vx * dt, -PITCH_HALF_W + 0.5, PITCH_HALF_W - 0.5);
              a.z = THREE.MathUtils.clamp(a.z + a.vz * dt, -PITCH_HALF_L + 0.5, PITCH_HALF_L - 0.5);
              a.distanceM += stepDist;

              // Update animation
              const spd = Math.hypot(a.vx, a.vz);
              if (a.animTimer <= 0) {
                a.anim = spd > 0.6 ? 'run' : 'idle';
              }
              a.phase += dt * (4 + spd * 1.1);
              a.rig.root.position.set(a.x, 0, a.z);
              a.rig.root.rotation.y = a.facing;
              animateHumanRig(a.rig, a.anim, a.phase, Math.min(1, spd / 9), dt);
            });

            // Ball pickup & physics
            if (owner) {
              if (owner.team === 'home') homePossTicks += 1;
              else awayPossTicks += 1;

              const fx = Math.sin(owner.facing);
              const fz = Math.cos(owner.facing);
              bx = owner.x + fx * 0.68;
              bz = owner.z + fz * 0.68;
              by = 0.24;
              bvx = owner.vx;
              bvz = owner.vz;
              bvy = 0;
              ballMesh.rotation.x += Math.hypot(bvx, bvz) * dt * 2.5;
            } else {
              // Free ball flight + weather effects
              bx += bvx * dt;
              by += bvy * dt;
              bz += bvz * dt;
              bvy -= 18 * dt;
              if (config.weather === 'wind') {
                bvx += dt * 1.4;
              }
              // Magnus curve
              bvx += bSpinX * dt * 2.2;

              if (by <= 0.24) {
                by = 0.24;
                if (bvy < -1.5) bvy = -bvy * 0.52;
                else bvy = 0;
                const grassFriction = config.weather === 'rain' ? 0.992 : 0.982;
                bvx *= Math.pow(grassFriction, dt * 60);
                bvz *= Math.pow(grassFriction, dt * 60);
              }
              ballMesh.rotation.x += bvz * dt * 2.2;
              ballMesh.rotation.z -= bvx * dt * 2.2;

              // Pickup check
              if (pickupLock <= 0 && by < 1.35) {
                for (const a of actors) {
                  if (a.redCard || !a.rig.root.visible) continue;
                  const d = Math.hypot(a.x - bx, a.z - bz);
                  if (d < (a.slotIdx === 0 ? 1.45 : 1.05)) {
                    if (a.slotIdx === 0 && Math.hypot(bvx, bvz) > 14) {
                      // Goalkeeper diving save!
                      stats[a.team].saves += 1;
                      stats[a.team === 'home' ? 'away' : 'home'].shotsOnTarget += 1;
                      a.anim = 'dive';
                      a.animTimer = 0.6;
                      a.rating = Math.min(9.9, a.rating + 0.35);
                      crowdExcitement = 0.9;
                      soundEngine.triggerCrowdSurge('ooh');
                      showBanner(isAr ? 'تصدٍ خرافي!' : 'WORLD-CLASS SAVE!', isAr ? a.player.nameAr : a.player.name, 1.8);
                    } else if (lastPasser && lastPasser.team === a.team) {
                      stats[a.team].passesCompleted += 1;
                    }
                    owner = a;
                    lastTouchActor = a;
                    break;
                  }
                }
              }

              // Training target collision
              if (isTrainingMode && trainingProps.length > 0) {
                if (Math.hypot(bx - targetRingPos.x, bz - targetRingPos.z) < 1.25 && by > 0.5 && by < 2.4) {
                  trainingScore += 100;
                  trainingAttempts += 1;
                  targetRingPos.x = (Math.random() - 0.5) * 4.5;
                  trainingProps[0].position.x = targetRingPos.x;
                  soundEngine.triggerCrowdSurge('roar');
                  showBanner(isAr ? '+100 نقطة تدريب!' : '+100 DRILL POINTS!', '', 1.4);
                  setupTrainingDrill();
                } else if (Math.abs(bz) > PITCH_HALF_L + 1 || Math.abs(bx) > PITCH_HALF_W + 1) {
                  trainingAttempts += 1;
                  setupTrainingDrill();
                }
              }

              // Goalposts & Goal Detection
              if (!isTrainingMode && Math.abs(bz) >= PITCH_HALF_L) {
                const inGoalMouthX = Math.abs(bx) < GOAL_HALF_W - 0.14;
                const underBar = by < GOAL_HEIGHT - 0.1;
                const hitPost = Math.abs(Math.abs(bx) - GOAL_HALF_W) < 0.25 && by < GOAL_HEIGHT + 0.2;

                if (hitPost) {
                  bvx = -bvx * 0.65;
                  bvz = -bvz * 0.65;
                  bz = Math.sign(bz) * (PITCH_HALF_L - 0.3);
                  soundEngine.playPostHit();
                  soundEngine.triggerCrowdSurge('ooh');
                  hitstopTimer = 0.045;
                  cameraShake = 0.45;
                  showBanner(isAr ? 'في العارضة!' : 'OFF THE POST!', '', 1.5);
                } else if (inGoalMouthX && underBar) {
                  const scoringTeam: 'home' | 'away' = bz > 0 ? 'home' : 'away';
                  const scoringClub = scoringTeam === 'home' ? homeClub : awayClub;
                  if (scoringTeam === 'home') homeScore += 1;
                  else awayScore += 1;

                  const scorer = lastTouchActor && lastTouchActor.team === scoringTeam
                    ? lastTouchActor
                    : actors.find((a) => a.team === scoringTeam && a.slotIdx === 9)!;
                  scorer.goals += 1;
                  if (lastPasser && lastPasser !== scorer && lastPasser.team === scoringTeam) {
                    lastPasser.assists += 1;
                  }

                  stats[scoringTeam].shotsOnTarget += 1;
                  stadiumHandle.triggerGoalNetRipple(scoringTeam === 'home' ? 'away' : 'home');
                  soundEngine.playWhistle('short');
                  soundEngine.triggerCrowdSurge('roar');
                  hitstopTimer = 0.06;
                  cameraShake = 0.7;
                  crowdExcitement = 1.0;

                  const minNow = Math.min(120, Math.max(1, Math.round((matchClockSec / realMatchDurSec) * 90)));
                  events.push({
                    minute: minNow,
                    type: 'goal',
                    team: scoringTeam,
                    playerName: scorer.player.name,
                    playerNameAr: scorer.player.nameAr,
                  });

                  commentaryText = isAr
                    ? `جووول! هدف رائع لصالح ${scoringClub.nameAr} بتوقيع ${scorer.player.nameAr} في الدقيقة ${minNow}!`
                    : `GOAL! ${scorer.player.name} scores for ${scoringClub.name} in the ${minNow}th minute!`;
                  soundEngine.speakCommentary(commentaryText, settings.commentaryLanguage);

                  showBanner(
                    isAr ? `هدف! ${scoringClub.nameAr}` : `GOAL! ${scoringClub.name}`,
                    `${scorer.player.nameAr} · ${minNow}'`,
                    2.8
                  );

                  if (config.varEnabled && Math.random() < 0.16) {
                    varTimer = 2.0;
                    showBanner(isAr ? 'مراجعة تقنية الفيديو VAR...' : 'VAR CHECK IN PROGRESS...', '', 2.0);
                  }
                  celebrateSide = scoringTeam;
                  celebrationTimer = 2.6;
                } else {
                  // Goal kick or corner
                  const wentBehindByDef = (bz > PITCH_HALF_L && lastTouchActor?.team === 'away') || (bz < -PITCH_HALF_L && lastTouchActor?.team === 'home');
                  if (wentBehindByDef) {
                    const cornerTeam: 'home' | 'away' = bz > 0 ? 'home' : 'away';
                    stats[cornerTeam].corners += 1;
                    bx = (bx > 0 ? 1 : -1) * (PITCH_HALF_W - 1.5);
                    bz = Math.sign(bz) * (PITCH_HALF_L - 1.5);
                    by = 0.24; bvx = 0; bvz = 0; bvy = 0;
                    const taker = actors.find((a) => a.team === cornerTeam && a.slotIdx === 8)!;
                    taker.x = bx; taker.z = bz;
                    owner = taker;
                    showBanner(isAr ? 'ركلة ركنية' : 'CORNER KICK', '', 1.3);
                  } else {
                    const gkTeam: 'home' | 'away' = bz > 0 ? 'away' : 'home';
                    const gk = actors.find((a) => a.team === gkTeam && a.slotIdx === 0)!;
                    bx = gk.x; bz = gk.z; by = 0.24; bvx = 0; bvz = 0; bvy = 0;
                    owner = gk;
                  }
                }
              } else if (!isTrainingMode && Math.abs(bx) > PITCH_HALF_W + 0.4) {
                // Throw-in
                const throwTeam: 'home' | 'away' = lastTouchActor?.team === 'home' ? 'away' : 'home';
                bx = Math.sign(bx) * (PITCH_HALF_W - 0.6);
                bvx = 0; bvz = 0; bvy = 0;
                const taker = actors.find((a) => a.team === throwTeam && a.slotIdx === (bx > 0 ? 1 : 4))!;
                taker.x = bx; taker.z = bz;
                owner = taker;
              }
            }

            ballMesh.position.set(bx, by, bz);

            // Referee & Linesmen tracking
            const refTx = THREE.MathUtils.clamp(bx * 0.55 - 6, -PITCH_HALF_W + 4, PITCH_HALF_W - 4);
            const refTz = THREE.MathUtils.clamp(bz * 0.65, -PITCH_HALF_L + 8, PITCH_HALF_L - 8);
            refRig.root.position.x = THREE.MathUtils.lerp(refRig.root.position.x, refTx, dt * 3);
            refRig.root.position.z = THREE.MathUtils.lerp(refRig.root.position.z, refTz, dt * 3);
            refRig.root.rotation.y = Math.atan2(bx - refRig.root.position.x, bz - refRig.root.position.z);
            animateHumanRig(refRig, 'run', elapsed * 6, 0.4, dt);

            lino1.root.position.z = THREE.MathUtils.lerp(lino1.root.position.z, Math.max(0, bz), dt * 3.5);
            lino2.root.position.z = THREE.MathUtils.lerp(lino2.root.position.z, Math.min(0, bz), dt * 3.5);
            animateHumanRig(lino1, 'run', elapsed * 5, 0.3, dt);
            animateHumanRig(lino2, 'run', elapsed * 5, 0.3, dt);

            // Touchline Coach Animation
            animateHumanRig(homeCoachRig, crowdExcitement > 0.7 ? 'celebrate' : 'idle', elapsed * 3, 0, dt);
            animateHumanRig(awayCoachRig, 'idle', elapsed * 3 + 1, 0, dt);

            // Record replay & heatmap sample
            if (Math.random() < 0.35) {
              replayBuffer.push({
                bx,
                by,
                bz,
                actors: actors.map((a) => ({ x: a.x, z: a.z, facing: a.facing })),
              });
              if (replayBuffer.length > 130) replayBuffer.shift();
              heatMapPoints.push({ x: bx, z: bz });
            }
          }

          // Camera Choreography (Smooth Exponential Damping)
          const cMode = cameraModeRef.current;
          const shakeX = (Math.random() - 0.5) * cameraShake;
          const shakeY = (Math.random() - 0.5) * cameraShake * 0.6;

          if (halfPhase === 'PEN') {
            _camTarget.set(0, 4.2, PITCH_HALF_L - 23.5);
            _camLook.set(bx * 0.3, 1.3, PITCH_HALF_L);
          } else if (isPlayingReplay) {
            _camTarget.set(bx + 14, 7.5, bz + (bz > 0 ? -12 : 12));
            _camLook.set(bx, 1.0, bz);
          } else if (cMode === 'pro') {
            const p = controlledActor;
            _camTarget.set(p.x - Math.sin(p.facing) * 11, 5.8, p.z - Math.cos(p.facing) * 11);
            _camLook.set(bx, 1.0, bz);
          } else if (cMode === 'tele') {
            _camTarget.set(-38 * settings.cameraSensitivity, 23, bz * 0.65);
            _camLook.set(bx * 0.35, 0.8, bz * 0.85);
          } else if (cMode === 'action') {
            _camTarget.set(bx - 19, 10.5, bz * 0.75);
            _camLook.set(bx, 1.0, bz);
          } else if (cMode === 'overhead') {
            _camTarget.set(-22, 42, bz * 0.4);
            _camLook.set(0, 0, bz * 0.65);
          } else {
            // Classic Broadcast Cam
            _camTarget.set(-32, 18.5, bz * 0.72);
            _camLook.set(bx * 0.35, 0.8, bz * 0.88);
          }

          const camDamp = 1 - Math.exp(-5.5 * dt);
          camera.position.lerp(_camTarget, camDamp);
          camera.position.x += shakeX;
          camera.position.y += shakeY;
          camera.lookAt(_camLook);

          stadiumHandle.updateAtmosphere(elapsed, crowdExcitement, dt, config.weather);
        }
      }

      // Clear edge-triggered actions
      justPressedRef.current.clear();

      // Sync React HUD at ~12Hz so React never throttles 60fps WebGL loop
      hudSyncAccum += dt;
      if (hudSyncAccum >= 0.085) {
        hudSyncAccum = 0;
        const minuteDisplay = isPenaltyMode
          ? 120
          : Math.min(120, Math.floor((matchClockSec / realMatchDurSec) * 90));
        const minStr = `${String(minuteDisplay).padStart(2, '0')}:00`;
        stadiumHandle.updateScoreboard(homeClub.shortName, awayClub.shortName, homeScore, awayScore, minStr);

        setHud((prev) => ({
          ...prev,
          homeScore,
          awayScore,
          matchMinute: minuteDisplay,
          phaseLabel:
            halfPhase === '1H' ? (isAr ? 'الشوط الأول' : '1ST HALF')
            : halfPhase === '2H' ? (isAr ? 'الشوط الثاني' : '2ND HALF')
            : halfPhase === 'PEN' ? (isAr ? 'ركلات الترجيح' : 'PENALTIES')
            : (isAr ? 'أشواط إضافية' : 'EXTRA TIME'),
          commentary: commentaryText,
          bannerText: bannerTimer > 0 ? bannerText : '',
          bannerSub: bannerTimer > 0 ? bannerSub : '',
          shotCharge,
          controlledName: isAr ? controlledActor.player.nameAr : controlledActor.player.name,
          controlledNumber: controlledActor.player.jerseyNumber,
          controlledStamina: Math.round(controlledActor.stamina),
          penHome: [...penHome],
          penAway: [...penAway],
          penTurn,
          penRound,
          penAimX,
          trainingScore,
          trainingAttempts,
          isReplay: isPlayingReplay,
          subsLeft,
        }));
      }

      renderer.render(scene, camera);

      if (isSoftwareGl) {
        scheduleAfterDraw(renderer, tick, (id) => {
          timerId = id;
        });
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };

    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(timerId);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
      window.removeEventListener('resize', onResize);
      soundEngine.stopCrowdAmbience();
      stadiumHandle.dispose();
      envTex.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === el) {
        el.removeChild(renderer.domElement);
      }
    };
  }, [config]);

  const cycleCamera = () => {
    const order: CameraMode[] = ['broadcast', 'tele', 'pro', 'action', 'overhead'];
    const idx = (order.indexOf(hud.cameraMode) + 1) % order.length;
    const next = order[idx];
    setHud((p) => ({ ...p, cameraMode: next }));
    onUpdateSettings({ ...settings, cameraMode: next });
  };

  const handleTouchStick = (e: React.TouchEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const touch = e.touches[0];
    if (!touch) return;
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const dx = THREE.MathUtils.clamp((touch.clientX - cx) / (rect.width * 0.42), -1, 1);
    const dz = THREE.MathUtils.clamp((touch.clientY - cy) / (rect.height * 0.42), -1, 1);
    touchStickRef.current = { active: true, dx, dz };
  };

  return (
    <div className="relative w-full h-full overflow-hidden bg-slate-950">
      {/* Isolated WebGL Container */}
      <div ref={mountRef} className="w-full h-full" />

      {/* Low-Occlusion Broadcast HUD (pointer-events-none wrapper, solid/rgba surfaces, no backdrop-filter) */}
      <div className="fixed inset-0 pointer-events-none flex flex-col justify-between p-4 z-10">
        {/* Top Row: Broadcast Scorebug + Quick Controls */}
        <div className="flex items-start justify-between gap-4">
          {/* Scoreboard Pill-Free Broadcast Bug */}
          <div className="flex items-center bg-slate-950/90 border border-white/15 rounded-lg overflow-hidden shadow-lg">
            <div className="px-3 py-1.5 bg-emerald-600 text-white font-mono-nums text-sm font-bold">
              {config.mode === 'training' ? 'TRAIN' : `${hud.matchMinute}'`}
            </div>
            <div className="flex items-center gap-2 px-3 py-1.5">
              <span className="w-2.5 h-4 rounded-xs" style={{ backgroundColor: homeClub.homeKit.primary }} />
              <span className="font-display text-base font-bold tracking-wide text-white">{homeClub.shortName}</span>
            </div>
            <div className="px-3 py-1.5 bg-slate-900 font-mono-nums text-lg font-extrabold text-amber-400">
              {config.mode === 'training' ? hud.trainingScore : `${hud.homeScore} - ${hud.awayScore}`}
            </div>
            <div className="flex items-center gap-2 px-3 py-1.5">
              <span className="font-display text-base font-bold tracking-wide text-white">{awayClub.shortName}</span>
              <span className="w-2.5 h-4 rounded-xs" style={{ backgroundColor: awayClub.homeKit.primary }} />
            </div>
            <div className="px-2.5 py-1.5 bg-slate-900/90 border-s border-white/10 text-xs font-semibold text-slate-300">
              {hud.isReplay ? (isAr ? 'إعادة' : 'REPLAY') : hud.phaseLabel}
            </div>
          </div>

          {/* Top-Right Compact Interactive Controls */}
          <div className="flex items-center gap-2 pointer-events-auto">
            <button
              onClick={cycleCamera}
              className="px-3 py-2 rounded-lg bg-slate-950/90 border border-white/15 text-xs font-semibold text-slate-200 hover:bg-slate-800 flex items-center gap-1.5"
              title={isAr ? 'تبديل زاوية الكاميرا' : 'Switch Camera'}
            >
              <Video className="w-3.5 h-3.5 text-emerald-400" />
              <span className="uppercase">{hud.cameraMode}</span>
            </button>
            <button
              onClick={() => onUpdateSettings({ ...settings, soundEnabled: !settings.soundEnabled })}
              className="p-2 rounded-lg bg-slate-950/90 border border-white/15 text-slate-200 hover:bg-slate-800"
              aria-label="Toggle Audio"
            >
              {settings.soundEnabled ? <Volume2 className="w-4 h-4 text-emerald-400" /> : <VolumeX className="w-4 h-4 text-rose-400" />}
            </button>
            <button
              onClick={() => setPaused((p) => !p)}
              className="px-3 py-2 rounded-lg bg-slate-950/90 border border-white/15 text-xs font-semibold text-white hover:bg-slate-800 flex items-center gap-1.5"
            >
              <Pause className="w-3.5 h-3.5" />
              <span>{isAr ? 'إيقاف / تكتيك' : 'Pause / Tactics'}</span>
            </button>
          </div>
        </div>

        {/* Center Event Banner (Goal / Card / VAR / Save) */}
        {hud.bannerText && (
          <div className="self-center my-auto px-8 py-4 rounded-xl bg-slate-950/95 border-2 border-amber-400/80 text-center shadow-2xl">
            <div className="font-display text-3xl md:text-4xl font-extrabold text-amber-400 tracking-wide">
              {hud.bannerText}
            </div>
            {hud.bannerSub && (
              <div className="text-sm md:text-base font-semibold text-white mt-1">{hud.bannerSub}</div>
            )}
          </div>
        )}

        {/* Penalty Shootout Aim & Score Strip */}
        {config.mode === 'penalty_shootout' && (
          <div className="self-center bg-slate-950/90 border border-white/15 rounded-xl px-5 py-3 text-center">
            <div className="text-xs text-slate-400 mb-2">
              {hud.penTurn === config.controlledSide
                ? (isAr ? 'دورك للتسديد: حرّك يميناً/يساراً واضغط مطولاً على Space/K للتسديد' : 'YOUR SHOT: Steer Left/Right · Hold Space/K to Shoot')
                : (isAr ? 'دورك كحارس: تحرك لصد الركلة!' : 'GOALKEEPER: Move Left/Right to Save!')}
            </div>
            <div className="flex items-center justify-center gap-6 font-mono-nums text-sm">
              <div className="flex items-center gap-1.5">
                <span className="font-bold text-white">{homeClub.shortName}:</span>
                {[0, 1, 2, 3, 4].map((i) => (
                  <span
                    key={i}
                    className={`w-3.5 h-3.5 rounded-full border border-white/30 ${
                      hud.penHome[i] === 'G' ? 'bg-emerald-500' : hud.penHome[i] === 'M' ? 'bg-rose-500' : 'bg-slate-800'
                    }`}
                  />
                ))}
              </div>
              <div className="flex items-center gap-1.5">
                <span className="font-bold text-white">{awayClub.shortName}:</span>
                {[0, 1, 2, 3, 4].map((i) => (
                  <span
                    key={i}
                    className={`w-3.5 h-3.5 rounded-full border border-white/30 ${
                      hud.penAway[i] === 'G' ? 'bg-emerald-500' : hud.penAway[i] === 'M' ? 'bg-rose-500' : 'bg-slate-800'
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Bottom HUD Strip: Controlled Player & Commentary */}
        <div className="flex items-end justify-between gap-4">
          {/* Controlled Player Card */}
          <div className="bg-slate-950/90 border border-white/15 rounded-lg px-3.5 py-2 min-w-[200px]">
            <div className="flex items-center justify-between gap-3">
              <span className="text-xs font-mono-nums font-bold text-amber-400">#{hud.controlledNumber}</span>
              <span className="text-sm font-bold text-white truncate">{hud.controlledName}</span>
            </div>
            <div className="mt-1.5 h-1.5 w-full bg-slate-800 rounded-full overflow-hidden">
              <div className="h-full bg-emerald-500" style={{ width: `${hud.controlledStamina}%` }} />
            </div>
            {hud.shotCharge > 0.02 && (
              <div className="mt-1.5">
                <div className="text-[10px] text-amber-300 font-semibold mb-0.5">{isAr ? 'قوة التسديدة' : 'SHOT POWER'}</div>
                <div className="h-2 w-full bg-slate-800 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-emerald-400 via-amber-400 to-rose-500"
                    style={{ width: `${Math.round(hud.shotCharge * 100)}%` }}
                  />
                </div>
              </div>
            )}
          </div>

          {/* Live Commentary Ticker */}
          <div className="hidden md:block flex-1 max-w-xl bg-slate-950/90 border border-white/15 rounded-lg px-4 py-2 text-center">
            <p className="text-xs md:text-sm text-slate-200 truncate">{hud.commentary}</p>
            <p className="text-[11px] text-slate-400 mt-0.5">
              {isAr
                ? 'WASD/الأسهم حركة · J تمرير/ضغط · K/Space تسديد · L عرضية · Shift سرعة · E تبديل'
                : 'WASD/Arrows Move · J Pass/Tackle · K/Space Shoot · L Lob · Shift Sprint · E Switch'}
            </p>
          </div>

          {/* Quick Finish / Training Exit */}
          <div className="pointer-events-auto flex items-center gap-2">
            {config.mode === 'training' && (
              <button
                onClick={onExitMatch}
                className="px-3.5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-xs font-bold text-white"
              >
                {isAr ? 'إنهاء التدريب' : 'Finish Training'}
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Touch Controls Overlay (Mobile / Tablet / Enabled in Settings) */}
      {settings.touchControlsEnabled && !paused && !halfTimePrompt && (
        <div className="fixed inset-x-0 bottom-16 px-6 flex items-end justify-between pointer-events-none z-20">
          {/* Virtual Joystick */}
          <div
            className="w-28 h-28 rounded-full bg-slate-900/75 border-2 border-white/25 pointer-events-auto flex items-center justify-center touch-none"
            onTouchStart={handleTouchStick}
            onTouchMove={handleTouchStick}
            onTouchEnd={() => { touchStickRef.current = { active: false, dx: 0, dz: 0 }; }}
          >
            <div className="w-11 h-11 rounded-full bg-emerald-500/80 border border-white/40" />
          </div>

          {/* Action Buttons */}
          <div className="grid grid-cols-2 gap-2.5 pointer-events-auto">
            <button
              onTouchStart={() => { justPressedRef.current.add('j'); }}
              onClick={() => { justPressedRef.current.add('j'); }}
              className="w-14 h-14 rounded-full bg-sky-600/90 border border-white/30 text-xs font-bold text-white"
            >
              {isAr ? 'تمرير' : 'PASS'}
            </button>
            <button
              onTouchStart={() => { touchActionRef.current.shootHeld = true; }}
              onTouchEnd={() => { touchActionRef.current.shootHeld = false; }}
              onMouseDown={() => { touchActionRef.current.shootHeld = true; }}
              onMouseUp={() => { touchActionRef.current.shootHeld = false; }}
              className="w-14 h-14 rounded-full bg-rose-600/90 border border-white/30 text-xs font-bold text-white"
            >
              {isAr ? 'تسديد' : 'SHOOT'}
            </button>
            <button
              onTouchStart={() => { touchActionRef.current.sprintHeld = true; }}
              onTouchEnd={() => { touchActionRef.current.sprintHeld = false; }}
              className="w-14 h-14 rounded-full bg-amber-600/90 border border-white/30 text-xs font-bold text-white"
            >
              {isAr ? 'سرعة' : 'RUN'}
            </button>
            <button
              onClick={() => { justPressedRef.current.add('e'); }}
              className="w-14 h-14 rounded-full bg-emerald-600/90 border border-white/30 text-xs font-bold text-white"
            >
              {isAr ? 'تبديل' : 'SW'}
            </button>
          </div>
        </div>
      )}

      {/* Halftime Dressing Room Modal */}
      {halfTimePrompt && (
        <div className="fixed inset-0 bg-slate-950/85 z-30 flex items-center justify-center p-4">
          <div className="w-full max-w-lg bg-slate-900 border border-white/15 rounded-2xl p-6 text-center shadow-2xl">
            <div className="text-xs font-bold text-emerald-400 uppercase tracking-wider">
              {isAr ? 'استراحة بين الشوطين' : 'HALF-TIME BREAK'}
            </div>
            <div className="my-4 flex items-center justify-center gap-6 font-display text-4xl font-extrabold text-white">
              <span>{homeClub.shortName}</span>
              <span className="font-mono-nums text-amber-400">{hud.homeScore} - {hud.awayScore}</span>
              <span>{awayClub.shortName}</span>
            </div>
            <p className="text-sm text-slate-300 mb-6">
              {isAr
                ? 'يمكنك تعديل التشكيلة أو إجراء التبديلات من قائمة التكتيك أو بدء الشوط الثاني مباشرة.'
                : 'Adjust tactics or make substitutions before kicking off the second half.'}
            </p>
            <div className="flex items-center justify-center gap-3">
              <button
                onClick={() => {
                  halfTimeRef.current = false;
                  setHalfTimePrompt(false);
                  setPaused(true);
                }}
                className="px-4 py-2.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-sm font-semibold text-white"
              >
                {isAr ? 'غرفة الملابس والتكتيك' : 'Tactics & Subs'}
              </button>
              <button
                onClick={() => {
                  halfTimeRef.current = false;
                  setHalfTimePrompt(false);
                  soundEngine.playWhistle('kickoff');
                }}
                className="px-6 py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-sm font-bold text-white flex items-center gap-2"
              >
                <Play className="w-4 h-4" />
                {isAr ? 'بدء الشوط الثاني' : 'Start 2nd Half'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Pause & Live Tactical Management Modal */}
      {paused && (
        <div className="fixed inset-0 bg-slate-950/88 z-30 flex items-center justify-center p-4 overflow-y-auto">
          <div className="w-full max-w-2xl bg-slate-900 border border-white/15 rounded-2xl p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/10 pb-4 mb-5">
              <div>
                <h2 className="text-xl font-bold text-white flex items-center gap-2">
                  <Shield className="w-5 h-5 text-emerald-400" />
                  {isAr ? 'الإيقاف المؤقت وإدارة المباراة' : 'Match Pause & Tactical Board'}
                </h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  {homeClub.nameAr} vs {awayClub.nameAr} · {stadium.nameAr}
                </p>
              </div>
              <button
                onClick={() => setPaused(false)}
                className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-sm font-bold text-white flex items-center gap-1.5"
              >
                <Play className="w-4 h-4" />
                {isAr ? 'استئناف' : 'Resume'}
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {/* Formation & PlayStyle */}
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                    {isAr ? 'تغيير الخطة التكتيكية أثناء المباراة' : 'Live Formation'}
                  </label>
                  <div className="grid grid-cols-4 gap-1.5">
                    {(Object.keys(FORMATIONS) as FormationId[]).map((f) => (
                      <button
                        key={f}
                        onClick={() => {
                          formationRef.current = f;
                          setHud((p) => ({ ...p, formation: f }));
                        }}
                        className={`py-1.5 rounded text-xs font-mono-nums font-bold border ${
                          hud.formation === f
                            ? 'bg-emerald-600 border-emerald-400 text-white'
                            : 'bg-slate-800 border-white/10 text-slate-300 hover:bg-slate-700'
                        }`}
                      >
                        {f}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                    {isAr ? 'أسلوب اللعب' : 'Play Style'}
                  </label>
                  <select
                    value={hud.playStyle}
                    onChange={(e) => {
                      const val = e.target.value as PlayStyle;
                      playStyleRef.current = val;
                      setHud((p) => ({ ...p, playStyle: val }));
                    }}
                    className="w-full bg-slate-800 border border-white/15 rounded-lg px-3 py-2 text-sm text-white"
                  >
                    <option value="balanced">{isAr ? 'متوازن' : 'Balanced'}</option>
                    <option value="high_press">{isAr ? 'ضغط عالٍ (هجومي)' : 'High Press'}</option>
                    <option value="possession">{isAr ? 'استحواذ وتمرير' : 'Possession'}</option>
                    <option value="counter_attack">{isAr ? 'هجمات مرتدة' : 'Counter Attack'}</option>
                    <option value="park_the_bus">{isAr ? 'تكتل دفاعي' : 'Defensive Block'}</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                    {isAr ? 'التحكم باللمس للهواتف' : 'Touch Controls'}
                  </label>
                  <button
                    onClick={() => onUpdateSettings({ ...settings, touchControlsEnabled: !settings.touchControlsEnabled })}
                    className="w-full py-2 px-3 rounded-lg bg-slate-800 border border-white/15 text-xs font-semibold text-white flex items-center justify-between"
                  >
                    <span>{isAr ? 'عصا التحكم والأزرار الافتراضية' : 'On-Screen Virtual Joystick'}</span>
                    <span className={settings.touchControlsEnabled ? 'text-emerald-400' : 'text-slate-400'}>
                      {settings.touchControlsEnabled ? (isAr ? 'مفعل' : 'ON') : (isAr ? 'معطل' : 'OFF')}
                    </span>
                  </button>
                </div>
              </div>

              {/* Substitutions (Max 5) */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                    <Users className="w-4 h-4 text-amber-400" />
                    {isAr ? 'التبديلات المتاحة' : 'Substitutions'}
                  </span>
                  <span className="text-xs font-mono-nums font-bold text-amber-400">
                    {hud.subsLeft} / 5
                  </span>
                </div>
                <div className="space-y-1.5 max-h-48 overflow-y-auto pe-1">
                  {benchPlayersRef.current.slice(0, 6).map((subPlayer, i) => (
                    <div
                      key={subPlayer.id}
                      className="flex items-center justify-between bg-slate-800/80 border border-white/10 rounded-lg px-3 py-1.5 text-xs"
                    >
                      <div>
                        <span className="font-bold text-white">{isAr ? subPlayer.nameAr : subPlayer.name}</span>
                        <span className="text-slate-400 ms-2">{subPlayer.position} · OVR {subPlayer.overall}</span>
                      </div>
                      <button
                        disabled={hud.subsLeft <= 0}
                        onClick={() => {
                          if (hud.subsLeft <= 0) return;
                          subsQueueRef.current.push({ outIdx: Math.min(10, 6 + (i % 4)), inPlayer: subPlayer });
                          setPaused(false);
                        }}
                        className="px-2.5 py-1 rounded bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 text-white font-semibold"
                      >
                        {isAr ? 'إشراك' : 'Sub In'}
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between border-t border-white/10 pt-4 mt-6">
              <button
                onClick={onExitMatch}
                className="px-4 py-2 rounded-lg bg-rose-600/20 border border-rose-500/40 text-rose-300 hover:bg-rose-600/30 text-sm font-semibold flex items-center gap-1.5"
              >
                <Flag className="w-4 h-4" />
                {isAr ? 'الانسحاب / إنهاء الآن' : 'Exit Match'}
              </button>
              <button
                onClick={() => {
                  setPaused(false);
                }}
                className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-sm font-semibold text-white flex items-center gap-1.5"
              >
                <RefreshCw className="w-4 h-4" />
                {isAr ? 'متابعة اللعب' : 'Continue'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
