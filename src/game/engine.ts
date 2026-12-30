import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { BokehPass } from 'three/addons/postprocessing/BokehPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import {
  AnimatedSpriteFlame,
  GothicColorGradeShader,
  SkinnedCloakHandle,
  VolumetricShaftHandle,
  buildAnimatedFlameSprites,
  buildBakedLightmapOverlay,
  buildInstancedCutoutFoliage,
  buildParallaxHorizonRing,
  buildPlanarReflectionFloor,
  buildSkinnedRoyalCloak,
  buildVolumetricLightShafts,
  getBiomeGradePreset,
} from './graphics';
import { DarkAudioEngine } from './audio';
import {
  ARMY_TACTICS,
  CRAFTING_MATERIALS,
  DEFAULT_TACTICS,
  computeDerivedStats,
  getRegionById,
  getWeaponById,
  getWeaponStrengths,
  rollMaterialDropForEnemy,
} from './data';
import {
  AllyRig,
  AnimatedProp,
  buildAllyRig,
  buildEnemyRig,
  buildFortressEnvironment,
  buildSovereignRig,
  buildSingleZoneEnvironment,
  buildWeaponMesh,
  buildZoneBuildingMeshes,
  buildZoneChestVisuals,
  buildZoneTrapVisuals,
  CharacterRig,
  ChestVisual,
  DoorVisual,
  EnemyRig,
  FortressDoorVisual,
  FortressInteractable,
  FortressNpcMotion,
  FortressWallCollider,
  ShrineVisual,
  TrapVisual,
  ZoneObstacleCollider,
} from './models';
import {
  buildJourneyLayout,
  clampPointToZone,
  FORTRESS_ZONE_DEF,
  getDoorsForZone,
  getZoneById,
  JourneyLayout,
  JourneyShrineSpec,
  sampleTerrainBaseY,
  sampleZoneElevationY,
} from './journey';
import { createBloodDecalTexture, createParticleGlowTexture } from './textures';
import {
  BattleResult,
  DerivedStats,
  EnemyKind,
  FloatingDamageNumber,
  HudNotification,
  HudSnapshot,
  MaterialId,
  MinimapDoorDot,
  MinimapEntityDot,
  MinimapShrineDot,
  PlayerSave,
  RegionDef,
  RegionId,
  WeaponDef,
  WeaponForm,
  WeaponId,
  ZoneBossConfig,
  ZoneBossKey,
  ZoneBuildingSpec,
  ZoneDoorDef,
} from './types';

// Reusable module-scope math helpers (zero GC in loop)
const _v1 = new THREE.Vector3();
const _v2 = new THREE.Vector3();
const _v3 = new THREE.Vector3();
const _proj = new THREE.Vector3();
const _camDesired = new THREE.Vector3();
const _camLook = new THREE.Vector3();

interface EnemyEntity {
  id: number;
  kind: EnemyKind;
  name: string;
  rig: EnemyRig;
  pos: THREE.Vector3;
  vel: THREE.Vector3;
  yaw: number;
  hp: number;
  maxHp: number;
  damage: number;
  speed: number;
  poise: number;
  maxPoise: number;
  staggerTimer: number;
  state: 'chase' | 'windup' | 'attack' | 'recover';
  stateTimer: number;
  attackCooldown: number;
  hitFlash: number;
  attackRange: number;
  bossPhase: number;
  bossAttackPattern: number;
  radius: number;
  essenceValue: number;
  xpValue: number;
  walkPhase: number;
  telegraphRing: THREE.Mesh | null;
  aggro: boolean;
  spawnPos: THREE.Vector3;
  slowTimer?: number;
  teleportCd?: number;
  chargeTimer?: number;
  chargeDirX?: number;
  chargeDirZ?: number;
  shieldActive?: boolean;
  shieldTimer?: number;
  trapCd?: number;
  burrowCd?: number;
  burrowTimer?: number;
  enemySkillCd?: number;
  bossSkillCd?: number;
  bossLeapTimer?: number;
  bossLeapDuration?: number;
  bossLeapStart?: THREE.Vector3;
  bossLeapTarget?: THREE.Vector3;
  burnTimer?: number;
  burnTick?: number;
  burnDps?: number;
  freezeTimer?: number;
  rootTimer?: number;
  shockTimer?: number;
  shockTick?: number;
  poisonTimer?: number;
  poisonTick?: number;
  poisonDps?: number;
  bleedTimer?: number;
  bleedTick?: number;
  bleedDps?: number;
}

interface Projectile {
  mesh: THREE.Mesh;
  pos: THREE.Vector3;
  vel: THREE.Vector3;
  damage: number;
  life: number;
  color: number;
  fromPlayer?: boolean;
  stagger?: number;
  piercing?: boolean;
  crit?: boolean;
  tone?: FloatingDamageNumber['tone'];
  hitIds?: Set<number>;
  slowDuration?: number;
  homing?: boolean;
  isBoomerang?: boolean;
  returning?: boolean;
  age?: number;
  spinSpeed?: number;
  hideHand?: boolean;
  isStealthStrike?: boolean;
}

interface ActiveExecution {
  enemy: EnemyEntity;
  styleName: string;
  archetype:
    | 'greatsword'
    | 'chakram'
    | 'scythe'
    | 'whip'
    | 'hammer'
    | 'claws'
    | 'katana'
    | 'spear'
    | 'cannon'
    | 'bow'
    | 'staff'
    | 'summon'
    | 'fan';
  elapsed: number;
  duration: number;
  killsTarget: boolean;
  execDmg: number;
  execEssence: number;
  heal: number;
  beats: Set<number>;
  startVictimY: number;
}

interface CorpseEntity {
  root: THREE.Group;
  life: number;
  bloodPool: THREE.Mesh | null;
}

interface DyingEnemyEntity {
  enemy: EnemyEntity;
  elapsed: number;
  duration: number;
  sideFall: number;
  startRootY: number;
  startBodyY: number;
  goreScale: number;
  beats: Set<number>;
}

interface Particle {
  mesh: THREE.Mesh;
  vel: THREE.Vector3;
  life: number;
  maxLife: number;
  gravity: number;
  scaleStart: number;
  scaleEnd: number;
}

interface ShockwaveRing {
  mesh: THREE.Mesh;
  life: number;
  maxLife: number;
  startScale: number;
  endScale: number;
}

interface VfxObject {
  mesh: THREE.Mesh;
  life: number;
  maxLife: number;
  kind: 'pillar' | 'ring' | 'spire' | 'bolt' | 'sigil';
  spinSpeed?: number;
  riseSpeed?: number;
  baseScale?: number;
}

interface SoulRemnant {
  mesh: THREE.Mesh;
  pos: THREE.Vector3;
  essence: number;
  sorrow: number;
  heal: number;
  life: number;
  bobPhase: number;
}

interface WorldDamageNumber {
  id: number;
  worldPos: THREE.Vector3;
  value: string;
  tone: FloatingDamageNumber['tone'];
  life: number;
  maxLife: number;
}

interface SavedEnemyState {
  kind: Exclude<EnemyKind, 'boss'>;
  x: number;
  z: number;
  yaw: number;
  hp: number;
  aggro: boolean;
}

interface AllyEntity {
  id: number;
  name: string;
  role: AllyRig['role'];
  rig: AllyRig;
  pos: THREE.Vector3;
  vel: THREE.Vector3;
  yaw: number;
  hp: number;
  maxHp: number;
  damage: number;
  speed: number;
  attackCooldown: number;
  attackAnim: number;
  walkPhase: number;
  slotIndex: number;
  alive: boolean;
}

interface EngineCallbacks {
  onHudUpdate: (snapshot: HudSnapshot) => void;
  onBattleEnd: (result: BattleResult) => void;
  onBossEncounter?: (regionId: RegionDef['id'], bossKey?: ZoneBossKey) => void;
  onMidBossDefeated?: (regionId: RegionDef['id'], bossKey: ZoneBossKey) => void;
  onZoneEnter?: (zoneId: string, regionId: RegionDef['id']) => void;
  onCheckpointSave?: (
    checkpoint: NonNullable<PlayerSave['lastSanctuary']>,
    litIds: string[],
  ) => void;
  onLootDrop?: (matId: MaterialId, qty: number) => void;
  onChestOpened?: (chestId: string, essence: number, materials: Partial<Record<MaterialId, number>>) => void;
  onFortressInteract?: (npcId: string) => void;
  onTacticCycled?: () => void;
}

export class SovereignEngine {
  private container: HTMLElement;
  private renderer: THREE.WebGLRenderer;
  private composer: EffectComposer | null = null;
  private bloomPass: UnrealBloomPass | null = null;
  private bokehPass: BokehPass | null = null;
  private colorGradePass: ShaderPass | null = null;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private isSoftwareGl: boolean;
  private maxAnisotropy: number;
  private audio = new DarkAudioEngine();
  private callbacks: EngineCallbacks;

  private arenaGroup: THREE.Group | null = null;
  private gfxDecorGroup: THREE.Group | null = null;
  private volumetricShafts: VolumetricShaftHandle | null = null;
  private flameSprites: AnimatedSpriteFlame[] = [];
  private parallaxRing: THREE.Mesh | null = null;
  private royalCloak: SkinnedCloakHandle | null = null;
  private skyDome: THREE.Mesh | null = null;
  private brazierLights: THREE.PointLight[] = [];
  private flames: THREE.Mesh[] = [];
  private mistPlanes: THREE.Mesh[] = [];
  private animatedProps: AnimatedProp[] = [];
  private playerLight: THREE.PointLight;
  private shrineVisuals: ShrineVisual[] = [];
  private doorVisuals: DoorVisual[] = [];
  private litShrines = new Set<string>();
  private claimedRelics = new Set<string>();
  private currentZoneId = 'forest';
  private visitedZoneIds = new Set<string>(['forest']);
  private initializedZones = new Set<string>();
  private savedZoneEnemies = new Map<string, SavedEnemyState[]>();
  private spawnedBossZones = new Set<string>();
  private aggroedBossZones = new Set<string>();
  private defeatedBossZones = new Set<string>();
  private activeZoneBoss: ZoneBossConfig | null = null;
  private doorCooldown = 0;
  private zoneFadeAlpha = 0;
  private transitionPhase: 'none' | 'out' | 'in' = 'none';
  private pendingTransitionDoor: ZoneDoorDef | null = null;
  private vfxObjects: VfxObject[] = [];
  private activeExec: ActiveExecution | null = null;
  private dyingEnemies: DyingEnemyEntity[] = [];
  private corpses: CorpseEntity[] = [];
  private thrownWeaponTimer = 0;
  private sanctuaryRitualTimer = 0;
  private sanctuaryRitualDuration = 3.4;
  private sanctuaryRitualTitle = '';
  private sanctuaryRitualSubtitle = '';
  private sanctuaryScreenAlpha = 0;
  private sanctuaryPos = new THREE.Vector3();
  private ashPoints: THREE.Points | null = null;
  private emberPoints: THREE.Points | null = null;
  private bloodDecals: THREE.Mesh[] = [];
  private bloodDecalTex: THREE.CanvasTexture;

  private notifications: HudNotification[] = [];
  private nextNotifId = 1;
  private isFortress = false;
  private currentBuildings: ZoneBuildingSpec[] = [];
  private buildingGroup: THREE.Group | null = null;
  private traps: TrapVisual[] = [];
  private chests: ChestVisual[] = [];
  private allies: AllyEntity[] = [];
  private nextAllyId = 1;
  private openedChests = new Set<string>();
  private fortressInteractables: FortressInteractable[] = [];
  private fortressDoors: FortressDoorVisual[] = [];
  private fortressWallColliders: FortressWallCollider[] = [];
  private zoneObstacles: ZoneObstacleCollider[] = [];
  private fortressNpcMotions: FortressNpcMotion[] = [];
  private fortressRetainerRigs: Array<{ id: string; rig: AllyRig; baseYaw: number }> = [];
  private trainingDummy: { root: THREE.Group; pivot: THREE.Group; x: number; y: number; z: number; shake: number } | null = null;
  private camDistTarget = 8.9;
  private lastTacticDoctrine = '';
  private fpWeaponGroup: THREE.Group;
  private fpWeaponGlowMat: THREE.MeshStandardMaterial;
  private fpSwingRecoil = 0;
  private roomRoofGroups: THREE.Object3D[] = [];
  private stealthTimer = 0;
  private isSittingOnThrone = false;
  private savedFortressState: { x: number; y: number; z: number; yaw: number; camYaw: number; camPitch: number } | null = null;
  private pendingBurstShots: Array<{
    delay: number;
    yaw: number;
    damage: number;
    color: number;
    speed: number;
    stagger: number;
    piercing: boolean;
    crit: boolean;
    tone: FloatingDamageNumber['tone'];
    slowDuration: number;
    homing: boolean;
    step: number;
    impale?: boolean;
  }> = [];
  private impaledBlades: Array<{
    mesh: THREE.Mesh;
    enemy: EnemyEntity | null;
    offset: THREE.Vector3;
    life: number;
    explodeDelay: number;
    exploded: boolean;
    color: number;
    damage: number;
  }> = [];

  private playerRig: CharacterRig;
  private save: PlayerSave;
  private region: RegionDef;
  private layout: JourneyLayout;
  private stats: DerivedStats;
  private weapon: WeaponDef;

  private mode: 'title' | 'playing' | 'paused' = 'title';
  private frameId = 0;
  private lastTime = 0;
  private elapsed = 0;
  private hudEmitAccum = 0;
  private hitstop = 0;
  private shakeStrength = 0;
  private playerHitFlash = 0;
  private destroyed = false;

  // Cinematic camera choreography & slow-motion time dilation
  private cinematicBars = 0;
  private cinematicTarget = 0;
  private cinematicType: 'none' | 'boss_intro' | 'execution' | 'phase_shift' | 'apocalypse' | 'parry' = 'none';
  private cinematicTimer = 0;
  private cinematicDuration = 1;
  private bossIntroTimer = 0;
  private bossIntroBeat = 0;
  private bossFocusPos = new THREE.Vector3(0, 2.4, -34);
  private execFocusPos = new THREE.Vector3(0, 1.6, 0);
  private executionCamTimer = 0;
  private executionStyle = 0;
  private executionBeats = new Set<number>();
  private invulnTimer = 0;
  private camRoll = 0;
  private timeScale = 1.0;
  private timeScaleTarget = 1.0;
  private bossRevealHeight = 0;

  // Player state
  private playerPos = new THREE.Vector3(0, 0, 21);
  private playerVel = new THREE.Vector3();
  private playerYaw = Math.PI;
  private camYaw = 0;
  private camPitch = 0.28;
  private camDist = 8.9;
  private camLookSmooth = new THREE.Vector3(0, 2.0, 21);
  private baseFov = 54;

  private hp = 250;
  private hpGhost = 250;
  private hpGhostDelay = 0;
  private sorrow = 35;
  private stamina = 120;
  private staminaGhost = 120;
  private staminaGhostDelay = 0;
  private bossHpGhost = 0;
  private bossHpGhostDelay = 0;
  private lastBossHp = 0;
  private flasks = 2;
  private form: WeaponForm = 'sorrow';
  private apocalypseActive = false;
  private apocalypseTime = 0;
  private apocalypseBeamTimer = 0;
  private apocalypseBeams: { mesh: THREE.Mesh; life: number; maxLife: number }[] = [];
  private apocalypseBonusHp = 0;
  private apocalypseBonusSorrow = 0;

  private isBlocking = false;
  private blockHeld = false;
  private sprintHeld = false;
  private isSprinting = false;
  private sprintDustAccum = 0;
  private parryWindow = 0;
  private parryFlash = 0;
  private guardBreakTimer = 0;

  private attackTimer = 0;
  private attackDuration = 0;
  private attackKind:
    | 'none'
    | 'light'
    | 'heavy'
    | 'drain'
    | 'execute'
    | 'ruin_shatter'
    | 'wailing_chains'
    | 'cataclysm_leap'
    | 'crimson_lance'
    | 'tempest'
    | 'veil_step'
    | 'hellfire'
    | 'sovereign_wrath'
    | 'ranged_bow'
    | 'ranged_crossbow'
    | 'ranged_staff'
    | 'ranged_deadeye'
    | 'weapon_cyclone'
    | 'weapon_slam'
    | 'weapon_transform'
    | 'weapon_lunge'
    | 'weapon_nova'
    | 'form_switch'
    | 'flask' = 'none';
  private comboStep = 0;
  private comboResetTimer = 0;
  private comboCount = 0;
  private comboDisplayTimer = 0;
  private attackHitApplied = false;
  private dodgeTimer = 0;
  private dodgeDuration = 0.3;
  private dodgeKind: 'none' | 'roll' = 'none';
  private dodgeCooldown = 0;
  private dodgeDir = new THREE.Vector3();
  private drainCooldown = 0;
  private skill2Cooldown = 0;
  private skill3Cooldown = 0;
  private skill4Cooldown = 0;
  private heavyCooldown = 0;
  private readonly drainMaxCd = 6.0;
  private readonly skill2MaxCd = 7.0;
  private readonly skill3MaxCd = 9.0;
  private readonly skill4MaxCd = 11.0;
  private readonly heavyMaxCd = 0.65;
  private dialogueOpen = false;
  private walkPhase = 0;
  private lastStrideSign = 1;
  private landingSquash = 0;
  private playerVy = 0;
  private isGrounded = true;
  private isFlying = false;
  private wingFlapAccum = 0;
  private lastSpaceTap = 0;
  private pullTethers: { mesh: THREE.Mesh; enemy: EnemyEntity; life: number; maxLife: number; color: number }[] = [];
  private activePullTargets: { enemy: EnemyEntity; timer: number }[] = [];
  private playerSlowTimer = 0;
  private delayedHazards: {
    ring: THREE.Mesh;
    x: number;
    z: number;
    radius: number;
    damage: number;
    timer: number;
    maxTimer: number;
    color: number;
    isPull?: boolean;
    isSnare?: boolean;
  }[] = [];
  private chainGeo = new THREE.CylinderGeometry(0.055, 0.055, 1, 6);
  private slashArcMesh: THREE.Mesh | null = null;
  private slashArcTimer = 0;
  private rangedAutoAim = true;
  private lockedEnemyId: number | null = null;
  private targetMarkerGroup: THREE.Group;

  // Wave / Combat State
  private waveIndex = 0;
  private enemies: EnemyEntity[] = [];
  private nextEnemyId = 1;
  private projectiles: Projectile[] = [];
  private particles: Particle[] = [];
  private shockwaves: ShockwaveRing[] = [];
  private remnants: SoulRemnant[] = [];
  private dmgNumbers: WorldDamageNumber[] = [];
  private nextDmgId = 1;
  private keyLight: THREE.DirectionalLight;
  private hemiLight: THREE.HemisphereLight;
  private rimLight: THREE.DirectionalLight;

  // Session tallies
  private sessionKills = 0;
  private sessionExecutions = 0;
  private sessionEssence = 0;
  private bannerText = '';
  private bannerSubtext = '';
  private bannerTone: HudSnapshot['bannerTone'] = 'neutral';
  private bannerTimer = 0;
  private combatLogEvent = '';
  private battleEnded = false;

  // Shared particle geometries
  private particleGeo = new THREE.BoxGeometry(0.14, 0.14, 0.14);
  private bloodDecalGeo = new THREE.PlaneGeometry(2.5, 2.5);
  private orbGeo = new THREE.OctahedronGeometry(0.24, 0);
  private projGeo = new THREE.SphereGeometry(0.28, 10, 10);
  private ringGeo = new THREE.RingGeometry(0.76, 1.0, 40);

  // Input state
  private keys = new Set<string>();
  private draggingCamera = false;
  private lastPointerX = 0;
  private lastPointerY = 0;
  private cursorNormX = 0;
  private cursorNormY = 0;
  private cursorActive = false;
  private cursorHidden = false;
  private overlayOpen = false;
  private cursorHiddenBeforeOverlay: boolean | null = null;
  private cursorYawOffset = 0;
  private cursorPitchOffset = 0;

  constructor(container: HTMLElement, initialSave: PlayerSave, callbacks: EngineCallbacks) {
    this.container = container;
    this.save = initialSave;
    this.region = getRegionById(initialSave.selectedRegion);
    this.layout = buildJourneyLayout(this.region);
    this.stats = computeDerivedStats(initialSave);
    this.weapon = getWeaponById(initialSave.weapon);
    this.callbacks = callbacks;

    this.isSoftwareGl = (() => {
      try {
        const probe = document.createElement('canvas').getContext('webgl2');
        if (!probe) return true;
        const ext = probe.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : probe.RENDERER;
        const gpu = String(probe.getParameter(param));
        probe.getExtension('WEBGL_lose_context')?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch {
        return true;
      }
    })();

    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.isSoftwareGl,
      powerPreference: 'high-performance',
    });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.08;
    this.renderer.setPixelRatio(this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = !this.isSoftwareGl;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.maxAnisotropy = this.renderer.capabilities.getMaxAnisotropy();

    const w = container.clientWidth || window.innerWidth;
    const h = container.clientHeight || window.innerHeight;
    this.renderer.setSize(w, h);
    this.renderer.domElement.style.display = 'block';
    this.renderer.domElement.style.width = '100%';
    this.renderer.domElement.style.height = '100%';
    container.appendChild(this.renderer.domElement);

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(this.region.skyColor);
    this.scene.fog = new THREE.FogExp2(this.region.fogColor, this.region.fogDensity * 0.72);

    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    this.scene.environmentIntensity = 0.24;
    pmrem.dispose();

    this.camera = new THREE.PerspectiveCamera(this.baseFov, w / Math.max(1, h), 0.12, 260);
    this.scene.add(this.camera);

    // First-person weapon viewmodel mounted directly on camera space
    this.fpWeaponGroup = new THREE.Group();
    this.fpWeaponGroup.visible = false;
    this.fpWeaponGlowMat = new THREE.MeshStandardMaterial({
      color: 0xb47bff,
      emissive: 0x7b33e6,
      emissiveIntensity: 1.05,
      metalness: 0.72,
      roughness: 0.24,
    });
    this.camera.add(this.fpWeaponGroup);
    this.rebuildFpWeapon(initialSave.weapon);

    // Post-processing Stack on GPU only: Emissive Bloom + Depth of Field + Color Grading + OutputPass
    if (!this.isSoftwareGl) {
      this.composer = new EffectComposer(this.renderer);
      this.composer.addPass(new RenderPass(this.scene, this.camera));
      this.bloomPass = new UnrealBloomPass(
        new THREE.Vector2(Math.max(1, w / 2), Math.max(1, h / 2)),
        0.28,
        0.24,
        0.86,
      );
      this.composer.addPass(this.bloomPass);
      this.bokehPass = new BokehPass(this.scene, this.camera, {
        focus: 10.0,
        aperture: 0.00018,
        maxblur: 0.0032,
      });
      this.composer.addPass(this.bokehPass);
      this.colorGradePass = new ShaderPass(GothicColorGradeShader);
      this.composer.addPass(this.colorGradePass);
      this.composer.addPass(new OutputPass());
    }

    // Bright readable warm/cool 3-point lighting with crisp shadows and highlights
    this.hemiLight = new THREE.HemisphereLight(this.region.hemiSky, this.region.hemiGround, 0.88);
    this.scene.add(this.hemiLight);

    this.keyLight = new THREE.DirectionalLight(this.region.keyLightColor, this.region.keyLightIntensity);
    this.keyLight.position.set(18, 28, 16);
    this.keyLight.castShadow = !this.isSoftwareGl;
    this.keyLight.shadow.mapSize.set(this.isSoftwareGl ? 512 : 2048, this.isSoftwareGl ? 512 : 2048);
    const d = 46;
    this.keyLight.shadow.camera.left = -d;
    this.keyLight.shadow.camera.right = d;
    this.keyLight.shadow.camera.top = d;
    this.keyLight.shadow.camera.bottom = -d;
    this.keyLight.shadow.camera.near = 2;
    this.keyLight.shadow.camera.far = 96;
    this.keyLight.shadow.bias = -0.0005;
    this.keyLight.shadow.normalBias = 0.03;
    this.scene.add(this.keyLight);
    this.scene.add(this.keyLight.target);

    this.rimLight = new THREE.DirectionalLight(0xb47bff, 0.34);
    this.rimLight.position.set(-14, 12, -22);
    this.scene.add(this.rimLight);

    this.bloodDecalTex = createBloodDecalTexture();

    // Detailed Sovereign Rig + subtle aura lantern light for PBR armor & stone depth
    this.playerRig = buildSovereignRig(this.save.weapon, this.maxAnisotropy);
    // Attach genuine GPU-skinned Skeletal Animation royal cloak
    this.royalCloak = buildSkinnedRoyalCloak(0x23122b, 0xb47bff);
    this.playerRig.bodyPivot.add(this.royalCloak.mesh);
    this.playerLight = new THREE.PointLight(0xb47bff, 2.6, 13, 1.9);
    this.playerLight.position.set(0, 2.2, 0.9);
    this.playerRig.root.add(this.playerLight);
    this.scene.add(this.playerRig.root);

    // Curved slash arc ribbon
    const arcGeo = new THREE.RingGeometry(1.15, 3.9, 24, 1, -1.1, 2.2);
    const arcMat = new THREE.MeshBasicMaterial({
      color: 0xb47bff,
      transparent: true,
      opacity: 0,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    this.slashArcMesh = new THREE.Mesh(arcGeo, arcMat);
    this.slashArcMesh.rotation.x = -Math.PI / 2;
    this.slashArcMesh.position.y = 1.4;
    this.scene.add(this.slashArcMesh);

    // 3D lock-on ground ring & orbiting chevrons for switchable ranged auto-aim
    this.targetMarkerGroup = new THREE.Group();
    const lockRing = new THREE.Mesh(
      new THREE.RingGeometry(1.15, 1.38, 32),
      new THREE.MeshBasicMaterial({
        color: 0x5ec2d4,
        transparent: true,
        opacity: 0.78,
        side: THREE.DoubleSide,
        depthWrite: false,
      }),
    );
    lockRing.rotation.x = -Math.PI / 2;
    lockRing.position.y = 0.09;
    this.targetMarkerGroup.add(lockRing);
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2;
      const tick = new THREE.Mesh(
        new THREE.ConeGeometry(0.14, 0.34, 4),
        new THREE.MeshBasicMaterial({ color: 0xf5be58 }),
      );
      tick.position.set(Math.cos(a) * 1.56, 0.14, Math.sin(a) * 1.56);
      tick.rotation.z = Math.PI * 0.5;
      tick.rotation.y = -a;
      this.targetMarkerGroup.add(tick);
    }
    this.targetMarkerGroup.visible = false;
    this.scene.add(this.targetMarkerGroup);

    this.buildAtmosphericParticles();
    // Title screen showcases the Sovereign inside the grand Boss Throne Sanctum
    this.loadActiveZone('sanctum', true);
    this.applyFormVisuals();

    this.renderer.domElement.addEventListener('webglcontextlost', this.handleContextLost, false);
    this.renderer.domElement.addEventListener('webglcontextrestored', this.handleContextRestored, false);

    if (!this.isSoftwareGl) {
      this.renderer.compile(this.scene, this.camera);
    }

    this.bindEvents();
    this.lastTime = performance.now();
    this.startLoop();
  }

  private handleContextLost = (e: Event) => {
    e.preventDefault();
  };

  private handleContextRestored = () => {
    this.loadActiveZone(this.mode === 'title' ? 'sanctum' : this.currentZoneId, false);
  };

  private buildAtmosphericParticles(): void {
    const tex = createParticleGlowTexture();

    // Falling ash
    const ashCount = 300;
    const ashPos = new Float32Array(ashCount * 3);
    for (let i = 0; i < ashCount; i++) {
      ashPos[i * 3] = (Math.random() - 0.5) * 62;
      ashPos[i * 3 + 1] = Math.random() * 22;
      ashPos[i * 3 + 2] = (Math.random() - 0.5) * 62;
    }
    const ashGeo = new THREE.BufferGeometry();
    ashGeo.setAttribute('position', new THREE.BufferAttribute(ashPos, 3));
    this.ashPoints = new THREE.Points(
      ashGeo,
      new THREE.PointsMaterial({
        map: tex,
        color: 0xd0c6b8,
        size: 0.22,
        transparent: true,
        opacity: 0.5,
        depthWrite: false,
      }),
    );
    this.scene.add(this.ashPoints);

    // Rising glowing embers
    const emberCount = 110;
    const embPos = new Float32Array(emberCount * 3);
    for (let i = 0; i < emberCount; i++) {
      embPos[i * 3] = (Math.random() - 0.5) * 52;
      embPos[i * 3 + 1] = Math.random() * 14;
      embPos[i * 3 + 2] = (Math.random() - 0.5) * 52;
    }
    const embGeo = new THREE.BufferGeometry();
    embGeo.setAttribute('position', new THREE.BufferAttribute(embPos, 3));
    this.emberPoints = new THREE.Points(
      embGeo,
      new THREE.PointsMaterial({
        map: tex,
        color: 0xff8038,
        size: 0.28,
        transparent: true,
        opacity: 0.82,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        toneMapped: false,
      }),
    );
    this.scene.add(this.emberPoints);
  }

  private disposeArenaGroup(): void {
    if (this.buildingGroup) {
      this.scene.remove(this.buildingGroup);
      this.buildingGroup.traverse((o) => {
        const m = o as THREE.Mesh;
        if (m.isMesh) {
          m.geometry.dispose();
          if (Array.isArray(m.material)) m.material.forEach((mm) => mm.dispose());
          else m.material.dispose();
        }
      });
      this.buildingGroup = null;
    }
    for (const tr of this.traps) this.scene.remove(tr.group);
    this.traps = [];
    for (const ch of this.chests) this.scene.remove(ch.group);
    this.chests = [];
    this.fortressInteractables = [];
    this.fortressDoors = [];
    this.fortressWallColliders = [];
    this.zoneObstacles = [];
    this.fortressNpcMotions = [];
    this.fortressRetainerRigs = [];
    this.trainingDummy = null;
    this.currentBuildings = [];

    if (!this.arenaGroup) return;
    this.scene.remove(this.arenaGroup);
    this.arenaGroup.traverse((o) => {
      const m = o as THREE.Mesh;
      if (m.isMesh) {
        m.geometry.dispose();
        if (Array.isArray(m.material)) m.material.forEach((mm) => mm.dispose());
        else m.material.dispose();
      }
    });
    this.arenaGroup = null;
  }

  private getActiveZoneDef() {
    return this.isFortress ? FORTRESS_ZONE_DEF : getZoneById(this.currentZoneId, this.layout);
  }

  private getGroundY(x: number, z: number, currentY = 0): number {
    const zone = this.getActiveZoneDef();
    if (this.isFortress) {
      return sampleTerrainBaseY(FORTRESS_ZONE_DEF, x, z);
    }
    return sampleZoneElevationY(zone, this.currentBuildings, x, z, currentY);
  }

  private pushNotification(
    title: string,
    detail: string,
    tone: HudNotification['tone'],
    maxAge = 4.2,
  ): void {
    this.notifications.push({
      id: this.nextNotifId++,
      title,
      detail,
      tone,
      age: 0,
      maxAge,
    });
    if (this.notifications.length > 5) {
      this.notifications.splice(0, this.notifications.length - 5);
    }
  }

  private loadActiveZone(zoneId: string, rebuildLayout = false): void {
    if (rebuildLayout) {
      this.layout = buildJourneyLayout(this.region);
    }
    this.disposeArenaGroup();

    const zone = getZoneById(zoneId, this.layout);
    this.scene.background = new THREE.Color(this.region.skyColor);
    this.scene.fog = new THREE.FogExp2(this.region.fogColor, this.region.fogDensity * 0.65);
    this.keyLight.color.setHex(this.region.keyLightColor);
    this.keyLight.intensity = this.region.keyLightIntensity;
    this.hemiLight.color.setHex(this.region.hemiSky);
    this.hemiLight.groundColor.setHex(this.region.hemiGround);
    this.hemiLight.intensity = 0.88;
    this.rimLight.color.setHex(this.region.brazierColor);
    this.rimLight.intensity = 0.55;
    this.applyKingdomWeather();

    const zoneShrines = this.layout.shrinesByZone[zone.id] ?? [];
    const built = buildSingleZoneEnvironment(
      this.region,
      zone,
      zoneShrines,
      this.maxAnisotropy,
      this.save.conqueredRegions.length,
    );
    this.arenaGroup = built.group;
    this.brazierLights = built.brazierLights;
    this.flames = built.flames;
    this.mistPlanes = built.mistPlanes;
    this.animatedProps = built.animatedProps ?? [];
    this.shrineVisuals = built.shrineVisuals;
    this.doorVisuals = built.doorVisuals;
    this.zoneObstacles = built.obstacles ?? [];
    this.skyDome = built.skyDome;
    this.audio.setRegion(this.region.id);
    this.scene.add(this.arenaGroup);
    this.collectRoomRoofs(this.arenaGroup);
    this.attachZoneGraphicsEnhancements(this.region.id, zone.halfWidth, zone.kind === 'sanctum');

    // Mount unique climbable buildings, interactive traps, and loot chests for this room
    const buildings = this.layout.buildingsByZone[zone.id] ?? [];
    this.currentBuildings = buildings;
    if (buildings.length > 0) {
      this.buildingGroup = buildZoneBuildingMeshes(zone, buildings, this.region, this.maxAnisotropy);
      this.scene.add(this.buildingGroup);
    }
    const trapSpecs = this.layout.trapsByZone[zone.id] ?? [];
    if (trapSpecs.length > 0) {
      this.traps = buildZoneTrapVisuals(zone, trapSpecs);
      for (const tr of this.traps) this.scene.add(tr.group);
    }
    const chestSpecs = this.layout.chestsByZone[zone.id] ?? [];
    if (chestSpecs.length > 0) {
      this.chests = buildZoneChestVisuals(zone, buildings, chestSpecs, Array.from(this.openedChests));
      for (const ch of this.chests) this.scene.add(ch.group);
    }

    // Restore lit sanctuaries & claimed relics visually inside this zone
    for (const sv of this.shrineVisuals) {
      if (this.litShrines.has(sv.id)) {
        (sv.flame.material as THREE.MeshBasicMaterial).opacity = 0.85;
        sv.flame.scale.setScalar(1.32);
        (sv.ring.material as THREE.MeshBasicMaterial).opacity = 0.44;
        sv.light.intensity = 4.8;
      } else if (this.claimedRelics.has(sv.id)) {
        sv.flame.visible = false;
        sv.ring.visible = false;
        sv.light.intensity = 0;
      }
    }
  }

  private clampToJourney(pos: THREE.Vector3, pad: number): void {
    const zone = this.getActiveZoneDef();
    if (this.isFortress) {
      const m = pad * 0.35;
      // Inside detached octagonal East Treasure Vault citadel
      if (pos.x >= 49.0) {
        const onBridgeAisle = Math.abs(pos.z) <= 3.6 - m * 0.4;
        pos.x = THREE.MathUtils.clamp(pos.x, onBridgeAisle ? 36.0 : 49.0, 68.4 - m);
        pos.z = THREE.MathUtils.clamp(pos.z, -9.2 + m, 9.2 - m);
        return;
      }
      // On East Causeway Bridge connecting Chapel to Treasure Vault
      if (pos.x > 36.4 - m) {
        if (Math.abs(pos.z) <= 3.6 - m * 0.4) {
          pos.x = THREE.MathUtils.clamp(pos.x, -36.4 + m, 68.4 - m);
          pos.z = THREE.MathUtils.clamp(pos.z, -3.5 + m * 0.4, 3.5 - m * 0.4);
          return;
        }
        pos.x = 36.4 - m;
      }
      pos.x = THREE.MathUtils.clamp(pos.x, -36.4 + m, 36.4 - m);
      pos.z = THREE.MathUtils.clamp(pos.z, -32.6 + m, 32.6 - m);
      return;
    }
    const c = clampPointToZone(pos.x, pos.z, zone, pad, this.region.id);
    pos.x = c.x;
    pos.z = c.z;
  }

  private pushOutOfAabb(
    pos: THREE.Vector3,
    pad: number,
    xMin: number,
    xMax: number,
    zMin: number,
    zMax: number,
  ): void {
    if (pos.x > xMin - pad && pos.x < xMax + pad && pos.z > zMin - pad && pos.z < zMax + pad) {
      const penLeft = pos.x - (xMin - pad);
      const penRight = xMax + pad - pos.x;
      const penTop = pos.z - (zMin - pad);
      const penBot = zMax + pad - pos.z;
      const minPen = Math.min(penLeft, penRight, penTop, penBot);
      if (minPen === penLeft) pos.x = xMin - pad;
      else if (minPen === penRight) pos.x = xMax + pad;
      else if (minPen === penTop) pos.z = zMin - pad;
      else pos.z = zMax + pad;
    }
  }

  private resolveObstacleCollisions(
    pos: THREE.Vector3,
    radius: number,
    entityY: number,
    isPlayer: boolean,
  ): void {
    if (this.isFortress) {
      for (let i = 0; i < this.fortressWallColliders.length; i++) {
        const wc = this.fortressWallColliders[i];
        this.pushOutOfAabb(pos, radius, wc.xMin, wc.xMax, wc.zMin, wc.zMax);
      }
      for (let i = 0; i < this.fortressDoors.length; i++) {
        const d = this.fortressDoors[i];
        if (d.isOpen) continue;
        this.pushOutOfAabb(pos, radius, d.x - d.colliderHalfW, d.x + d.colliderHalfW, d.z - d.colliderHalfD, d.z + d.colliderHalfD);
      }
      return;
    }

    if (isPlayer && this.isFlying) return;

    for (let i = 0; i < this.zoneObstacles.length; i++) {
      const obs = this.zoneObstacles[i];
      if (obs.maxY !== undefined && entityY > obs.maxY - 0.35) continue;
      if (obs.minY !== undefined && entityY < obs.minY) continue;
      this.pushOutOfAabb(pos, radius, obs.xMin, obs.xMax, obs.zMin, obs.zMax);
    }

    for (let i = 0; i < this.traps.length; i++) {
      const tr = this.traps[i];
      if (tr.destroyed) continue;
      if (tr.spec.kind !== 'oil_cask' && tr.spec.kind !== 'crumbling_pillar') continue;
      const minD = radius + (tr.spec.kind === 'crumbling_pillar' ? 1.05 : 0.72);
      const dx = pos.x - tr.spec.x;
      const dz = pos.z - tr.spec.z;
      const d = Math.hypot(dx, dz);
      if (d > 0.001 && d < minD) {
        pos.x = tr.spec.x + (dx / d) * minD;
        pos.z = tr.spec.z + (dz / d) * minD;
      }
    }

    const zone = this.getActiveZoneDef();
    for (let i = 0; i < this.currentBuildings.length; i++) {
      const b = this.currentBuildings[i];
      const baseY = sampleTerrainBaseY(zone, b.x, b.z);
      const roofY = baseY + b.height;
      if (entityY >= roofY - 1.35) continue;
      const hw = b.width * 0.5;
      const hd = b.depth * 0.5;
      const onRampLane =
        (b.rampSide === 'south' && Math.abs(pos.x - b.x) <= 2.15 && pos.z >= b.z + hd - 1.15) ||
        (b.rampSide === 'north' && Math.abs(pos.x - b.x) <= 2.15 && pos.z <= b.z - hd + 1.15) ||
        (b.rampSide === 'east' && Math.abs(pos.z - b.z) <= 2.15 && pos.x >= b.x + hw - 1.15) ||
        (b.rampSide === 'west' && Math.abs(pos.z - b.z) <= 2.15 && pos.x <= b.x - hw + 1.15);
      if (onRampLane) continue;
      this.pushOutOfAabb(pos, radius, b.x - hw, b.x + hw, b.z - hd, b.z + hd);
    }
  }

  private resolveCharacterSeparation(): void {
    const separatePair = (
      ax: number,
      az: number,
      bx: number,
      bz: number,
      minD: number,
    ): [number, number] | null => {
      const dx = ax - bx;
      const dz = az - bz;
      const d = Math.hypot(dx, dz);
      if (d <= 0.0001) {
        return [minD * 0.707, minD * 0.707];
      }
      if (d >= minD) return null;
      const overlap = minD - d;
      return [(dx / d) * overlap, (dz / d) * overlap];
    };

    if (this.isFortress) {
      if (this.trainingDummy) {
        const td = this.trainingDummy;
        const sep = separatePair(this.playerPos.x, this.playerPos.z, td.x, td.z, 1.05);
        if (sep) {
          this.playerPos.x += sep[0];
          this.playerPos.z += sep[1];
        }
      }
      for (let i = 0; i < this.fortressNpcMotions.length; i++) {
        const m = this.fortressNpcMotions[i];
        const sep = separatePair(this.playerPos.x, this.playerPos.z, m.x, m.z, 1.05);
        if (sep) {
          this.playerPos.x += sep[0] * 0.38;
          this.playerPos.z += sep[1] * 0.38;
          m.x -= sep[0] * 0.62;
          m.z -= sep[1] * 0.62;
        }
        for (let j = i + 1; j < this.fortressNpcMotions.length; j++) {
          const o = this.fortressNpcMotions[j];
          const s2 = separatePair(m.x, m.z, o.x, o.z, 1.12);
          if (s2) {
            m.x += s2[0] * 0.5;
            m.z += s2[1] * 0.5;
            o.x -= s2[0] * 0.5;
            o.z -= s2[1] * 0.5;
          }
        }
        _v1.set(m.x, 0, m.z);
        this.clampToJourney(_v1, 0.9);
        this.resolveObstacleCollisions(_v1, 0.48, 0, false);
        m.x = _v1.x;
        m.z = _v1.z;
        m.rig.root.position.set(m.x, sampleTerrainBaseY(FORTRESS_ZONE_DEF, m.x, m.z), m.z);
      }
      this.resolveObstacleCollisions(this.playerPos, 0.56, this.playerPos.y, true);
      this.clampToJourney(this.playerPos, 1.2);
      return;
    }

    // Field Mode: prevent Sovereign, Allies, and Enemies from walking through one another!
    for (let i = 0; i < this.enemies.length; i++) {
      const e = this.enemies[i];
      if (!e.rig.root.visible) continue;
      if (e.kind === 'boss' && (e.bossLeapTimer ?? 0) > 0) continue;
      const eWorldY = e.pos.y + e.rig.bodyPivot.position.y;
      if (Math.abs(eWorldY - this.playerPos.y) <= 2.3) {
        const minD = 0.65 + e.radius * 0.78;
        const sep = separatePair(this.playerPos.x, this.playerPos.z, e.pos.x, e.pos.z, minD);
        if (sep) {
          const pWeight = e.kind === 'boss' ? 0.78 : 0.45;
          const eWeight = 1 - pWeight;
          this.playerPos.x += sep[0] * pWeight;
          this.playerPos.z += sep[1] * pWeight;
          e.pos.x -= sep[0] * eWeight;
          e.pos.z -= sep[1] * eWeight;
        }
      }
      for (let ai = 0; ai < this.allies.length; ai++) {
        const a = this.allies[ai];
        if (!a.alive) continue;
        if (Math.abs(eWorldY - a.pos.y) > 2.3) continue;
        const minD = 0.62 + e.radius * 0.72;
        const sep = separatePair(a.pos.x, a.pos.z, e.pos.x, e.pos.z, minD);
        if (sep) {
          const aW = e.kind === 'boss' ? 0.75 : 0.5;
          a.pos.x += sep[0] * aW;
          a.pos.z += sep[1] * aW;
          e.pos.x -= sep[0] * (1 - aW);
          e.pos.z -= sep[1] * (1 - aW);
        }
      }
      this.resolveObstacleCollisions(e.pos, e.radius * 0.75, e.pos.y, false);
      this.clampToJourney(e.pos, 1.3);
      e.rig.root.position.copy(e.pos);
    }

    for (let ai = 0; ai < this.allies.length; ai++) {
      const a = this.allies[ai];
      if (!a.alive) continue;
      if (Math.abs(a.pos.y - this.playerPos.y) <= 2.2) {
        const sep = separatePair(this.playerPos.x, this.playerPos.z, a.pos.x, a.pos.z, 0.96);
        if (sep) {
          this.playerPos.x += sep[0] * 0.22;
          this.playerPos.z += sep[1] * 0.22;
          a.pos.x -= sep[0] * 0.78;
          a.pos.z -= sep[1] * 0.78;
        }
      }
      this.resolveObstacleCollisions(a.pos, 0.52, a.pos.y, false);
      this.clampToJourney(a.pos, 1.3);
      a.pos.y = this.getGroundY(a.pos.x, a.pos.z, a.pos.y);
      a.rig.root.position.copy(a.pos);
    }

    this.resolveObstacleCollisions(this.playerPos, 0.56, this.playerPos.y, true);
    this.clampToJourney(this.playerPos, 1.35);
    this.playerRig.root.position.copy(this.playerPos);
  }

  private clampCameraToWall(pos: THREE.Vector3, minHeight = 1.25): void {
    const zone = this.getActiveZoneDef();
    if (this.isFortress) {
      pos.x = THREE.MathUtils.clamp(pos.x, -120, 120);
      pos.z = THREE.MathUtils.clamp(pos.z, -120, 120);
      if (pos.y < minHeight) pos.y = minHeight;
      return;
    }
    const c = clampPointToZone(pos.x, pos.z, zone, 2.15, this.region.id);
    pos.x = c.x;
    pos.z = c.z;
    if (pos.y < minHeight) pos.y = minHeight;
  }

  private getNearbyInteractable(): JourneyShrineSpec | null {
    const zoneShrines = this.layout.shrinesByZone[this.currentZoneId] ?? [];
    let best: JourneyShrineSpec | null = null;
    let bestDist = 4.8;
    for (const s of zoneShrines) {
      if (s.type === 'relic' && this.claimedRelics.has(s.id)) continue;
      const d = Math.hypot(this.playerPos.x - s.x, this.playerPos.z - s.z);
      if (d < bestDist) {
        bestDist = d;
        best = s;
      }
    }
    return best;
  }

  private getNearbyDoor(radius = 4.8): ZoneDoorDef | null {
    const zone = getZoneById(this.currentZoneId, this.layout);
    let best: ZoneDoorDef | null = null;
    let bestDist = radius;
    for (const door of getDoorsForZone(zone)) {
      const d = Math.hypot(this.playerPos.x - door.x, this.playerPos.z - door.z);
      if (d < bestDist) {
        bestDist = d;
        best = door;
      }
    }
    return best;
  }

  private beginDoorTransition(door: ZoneDoorDef): void {
    if (this.transitionPhase !== 'none' || this.doorCooldown > 0 || this.battleEnded) return;
    const zoneBoss = this.layout.bossesByZone[this.currentZoneId];
    if (door.side === 'north' && zoneBoss && !this.defeatedBossZones.has(this.currentZoneId)) {
      if (!this.spawnedBossZones.has(this.currentZoneId)) {
        this.spawnBossForZone(zoneBoss, this.currentZoneId);
      }
      const boss = this.enemies.find((e) => e.kind === 'boss');
      if (boss && !this.aggroedBossZones.has(this.currentZoneId)) {
        this.awakenBoss(boss);
      }
      this.doorCooldown = 0.45;
      this.combatLogEvent = `Passage Sealed · Defeat ${zoneBoss.name}!`;
      this.showBanner('PASSAGE SEALED', `Vanquish ${zoneBoss.name} to unseal ${door.targetZoneName}`, 'destruction', 2.4);
      this.emitHud();
      return;
    }
    this.pendingTransitionDoor = door;
    this.transitionPhase = 'out';
    this.audio.playRoll();
  }

  private completeDoorSwap(door: ZoneDoorDef): void {
    // Save remaining alive enemies in the room we are leaving
    this.saveCurrentZoneEnemies();
    this.clearEntities();
    this.lockedEnemyId = null;
    this.targetMarkerGroup.visible = false;

    this.currentZoneId = door.targetZoneId;
    this.activeZoneBoss = this.layout.bossesByZone[this.currentZoneId] ?? null;
    this.visitedZoneIds.add(this.currentZoneId);
    this.loadActiveZone(this.currentZoneId, false);
    this.spawnEnemiesForZone(this.currentZoneId);

    const newZone = getZoneById(this.currentZoneId, this.layout);
    const spawnY = this.getGroundY(door.targetSpawn.x, door.targetSpawn.z, 0);
    this.playerPos.set(door.targetSpawn.x, spawnY, door.targetSpawn.z);
    this.playerVel.set(0, 0, 0);
    this.playerYaw = door.targetSpawn.yaw;
    this.playerRig.root.position.copy(this.playerPos);
    this.playerRig.root.rotation.y = this.playerYaw;
    this.camDistTarget = Math.min(this.camDistTarget, 7.6);
    this.camDist = this.camDistTarget;
    this.camLookSmooth.set(this.playerPos.x, spawnY + 1.95, this.playerPos.z);
    const doorCamPos = new THREE.Vector3(
      this.playerPos.x + Math.sin(this.camYaw) * 6.8 + 0.6,
      spawnY + 3.8,
      this.playerPos.z + Math.cos(this.camYaw) * 6.8,
    );
    this.clampCameraToWall(doorCamPos, spawnY + 2.0);
    this.camera.position.copy(doorCamPos);

    this.spawnAlliedArmy();
    this.showBanner(
      newZone.name,
      newZone.subtitle,
      newZone.kind === 'sanctum' ? 'gold' : 'neutral',
      2.6,
    );
    this.combatLogEvent = `Entered ${newZone.name}`;
    this.doorCooldown = 1.05;
    this.transitionPhase = 'in';
    this.pendingTransitionDoor = null;
    this.emitHud();
    this.callbacks.onZoneEnter?.(newZone.id, this.region.id);
  }

  public syncSave(save: PlayerSave): void {
    const prevWeapon = this.save.weapon;
    const prevRegion = this.save.selectedRegion;
    const prevDoctrine = this.save.tactics?.doctrine ?? DEFAULT_TACTICS.doctrine;
    this.save = save;
    this.openedChests = new Set<string>(save.openedChests ?? []);
    this.stats = computeDerivedStats(save);
    this.weapon = getWeaponById(save.weapon);
    if (prevWeapon !== save.weapon) {
      this.playerRig.setWeapon(save.weapon);
      this.rebuildFpWeapon(save.weapon);
    }
    this.region = getRegionById(save.selectedRegion);
    const nextDoctrine = save.tactics?.doctrine ?? DEFAULT_TACTICS.doctrine;
    if (nextDoctrine !== prevDoctrine && nextDoctrine !== this.lastTacticDoctrine && this.mode === 'playing' && !this.isFortress) {
      this.lastTacticDoctrine = nextDoctrine;
      const tDef = ARMY_TACTICS.find((t) => t.doctrine === nextDoctrine) ?? ARMY_TACTICS[0];
      this.pushNotification('ARMY TACTIC', `${tDef.name} · ${tDef.tagline}`, 'tactic', 3.4);
    }
    if (prevRegion !== save.selectedRegion && this.mode === 'title') {
      this.isFortress = false;
      this.loadActiveZone('sanctum', true);
    }
  }

  private syncCursorForUiState(): void {
    const el = this.renderer.domElement;
    const blocked = this.mode !== 'playing' || this.dialogueOpen || this.overlayOpen;
    if (blocked) {
      if (this.cursorHiddenBeforeOverlay === null) {
        this.cursorHiddenBeforeOverlay = this.cursorHidden;
      }
      el.style.cursor = '';
      if (document.pointerLockElement === el && document.exitPointerLock) {
        try {
          document.exitPointerLock();
        } catch {
          // Ignore pointer lock exit errors
        }
      }
      this.keys.clear();
      this.draggingCamera = false;
      this.blockHeld = false;
      this.isBlocking = false;
      this.sprintHeld = false;
      this.isSprinting = false;
      return;
    }
    if (this.cursorHiddenBeforeOverlay !== null) {
      this.cursorHidden = this.cursorHiddenBeforeOverlay;
      this.cursorHiddenBeforeOverlay = null;
    }
    el.style.cursor = this.cursorHidden ? 'none' : '';
    this.lastPointerX = -1;
    this.lastPointerY = -1;
    if (this.cursorHidden && el.requestPointerLock) {
      try {
        el.requestPointerLock();
      } catch {
        // Integrated delta mouse-look handles camera seamlessly even when pointer lock is unavailable
      }
    }
  }

  public setOverlayOpen(open: boolean): void {
    this.overlayOpen = open;
    this.syncCursorForUiState();
  }

  public setDialogueOpen(open: boolean): void {
    this.dialogueOpen = open;
    this.syncCursorForUiState();
  }

  public playDialogueTick(): void {
    this.audio.playDialogueTick();
  }

  public playPauseSfx(paused: boolean): void {
    this.audio.unlock();
    this.audio.playPauseSfx(paused);
  }

  private collectRoomRoofs(root: THREE.Object3D): void {
    this.roomRoofGroups = [];
    root.traverse((obj) => {
      if (obj.userData?.isRoof) {
        this.roomRoofGroups.push(obj);
      }
    });
  }

  private rebuildFpWeapon(weaponId: WeaponId): void {
    while (this.fpWeaponGroup.children.length > 0) {
      this.fpWeaponGroup.remove(this.fpWeaponGroup.children[0]);
    }
    const mesh = buildWeaponMesh(weaponId, this.fpWeaponGlowMat, false);
    mesh.scale.setScalar(0.56);
    mesh.position.set(0, -0.14, 0);
    // Slight inward combat angle for natural first-person silhouette
    mesh.rotation.set(0.28, -0.22, -0.18);
    this.fpWeaponGroup.add(mesh);
  }

  public setMode(mode: 'title' | 'playing' | 'paused'): void {
    this.mode = mode;
    this.syncCursorForUiState();
    if (mode === 'title') {
      this.audio.setMusicMode('title');
      this.clearEntities();
      this.loadActiveZone('sanctum', true);
    } else if (mode === 'playing') {
      this.audio.unlock();
      this.audio.setMusicMode(
        this.aggroedBossZones.has(this.currentZoneId) && !this.defeatedBossZones.has(this.currentZoneId)
          ? 'boss'
          : 'explore',
      );
    }
  }

  public toggleMute(): boolean {
    const muted = this.audio.toggleMute();
    this.emitHud();
    return muted;
  }

  public isInFortress(): boolean {
    return this.isFortress;
  }

  private cancelApocalypse(notify = false): void {
    if (!this.apocalypseActive) return;
    this.apocalypseActive = false;
    this.apocalypseTime = 0;
    this.stats.maxHp = Math.max(100, this.stats.maxHp - this.apocalypseBonusHp);
    this.stats.maxSorrow = Math.max(50, this.stats.maxSorrow - this.apocalypseBonusSorrow);
    this.hp = Math.min(this.hp, this.stats.maxHp);
    this.sorrow = Math.min(this.sorrow, this.stats.maxSorrow);
    this.apocalypseBonusHp = 0;
    this.apocalypseBonusSorrow = 0;
    this.applyFormVisuals();
    if (notify) {
      this.pushNotification('ASCENSION CANCELLED', 'Returned to standard stance', 'gold', 2.4);
      this.combatLogEvent = 'Ultimate cancelled';
    }
  }

  private queueProjectileBurst(
    count: number,
    intervalSec: number,
    buildShot: (i: number) => {
      yaw: number;
      damage: number;
      color: number;
      speed: number;
      stagger: number;
      piercing: boolean;
      crit: boolean;
      tone: FloatingDamageNumber['tone'];
      slowDuration?: number;
      homing?: boolean;
      impale?: boolean;
    },
  ): void {
    for (let i = 0; i < count; i++) {
      const s = buildShot(i);
      this.pendingBurstShots.push({
        delay: i * intervalSec,
        yaw: s.yaw,
        damage: s.damage,
        color: s.color,
        speed: s.speed,
        stagger: s.stagger,
        piercing: s.piercing,
        crit: s.crit,
        tone: s.tone,
        slowDuration: s.slowDuration ?? 0,
        homing: !!s.homing,
        step: i,
        impale: s.impale,
      });
    }
  }

  private spawnImpaledBlade(
    x: number,
    y: number,
    z: number,
    color: number,
    damage: number,
    enemy: EnemyEntity | null,
    rotZ: number,
  ): void {
    const mat = new THREE.MeshBasicMaterial({ color, toneMapped: false });
    const mesh = new THREE.Mesh(new THREE.ConeGeometry(0.11, 1.8, 4), mat);
    mesh.position.set(x, y, z);
    mesh.rotation.set(Math.PI * 0.42, (Math.random() - 0.5) * 0.4, rotZ);
    this.scene.add(mesh);
    const offset = enemy
      ? new THREE.Vector3(x - enemy.pos.x, y - enemy.rig.bodyPivot.position.y, z - enemy.pos.z)
      : new THREE.Vector3();
    this.impaledBlades.push({
      mesh,
      enemy,
      offset,
      life: 2.8,
      explodeDelay: 0.72,
      exploded: false,
      color,
      damage,
    });
    this.audio.playImpale();
    this.spawnBurst(x, y, z, color, 8, 5.4);
  }

  private updateBurstAndImpaled(dt: number): void {
    for (let i = this.pendingBurstShots.length - 1; i >= 0; i--) {
      const b = this.pendingBurstShots[i];
      b.delay -= dt;
      if (b.delay <= 0) {
        this.pendingBurstShots.splice(i, 1);
        this.firePlayerProjectile(
          b.yaw,
          b.damage,
          b.color,
          b.speed,
          b.stagger,
          b.piercing,
          b.crit,
          b.tone,
          b.slowDuration,
          b.homing,
        );
        this.audio.playSwordBurstLaunch(b.step);
      }
    }
    for (let i = this.impaledBlades.length - 1; i >= 0; i--) {
      const ib = this.impaledBlades[i];
      ib.life -= dt;
      ib.explodeDelay -= dt;
      if (ib.enemy && ib.enemy.hp > 0) {
        ib.mesh.position.set(
          ib.enemy.pos.x + ib.offset.x,
          ib.enemy.rig.bodyPivot.position.y + ib.offset.y,
          ib.enemy.pos.z + ib.offset.z,
        );
      }
      if (!ib.exploded && ib.explodeDelay <= 0) {
        ib.exploded = true;
        const px = ib.mesh.position.x;
        const py = ib.mesh.position.y;
        const pz = ib.mesh.position.z;
        this.spawnShockwave(px, pz, ib.color, 0.3, 4.2, 0.34);
        this.spawnBurst(px, py, pz, ib.color, 18, 9.2);
        this.spawnBurst(px, py, pz, 0xffaa44, 10, 7.0);
        this.audio.playExplosion(0.85);
        this.shakeStrength = Math.max(this.shakeStrength, 0.22);
        for (let ei = this.enemies.length - 1; ei >= 0; ei--) {
          const e = this.enemies[ei];
          if (Math.hypot(e.pos.x - px, e.pos.z - pz) <= 4.2 + e.radius) {
            this.damageEnemy(e, ib.damage * 0.55, 16, true, 'crit');
          }
        }
      }
      if (ib.life <= 0) {
        this.scene.remove(ib.mesh);
        this.impaledBlades.splice(i, 1);
      }
    }
  }

  public enterFortress(save: PlayerSave, forceResetPos = false): void {
    this.audio.unlock();
    this.syncSave(save);
    this.isFortress = true;
    this.battleEnded = false;
    this.dialogueOpen = false;
    this.notifications = [];
    this.cancelApocalypse(false);
    this.pendingBurstShots = [];
    this.hp = this.stats.maxHp;
    this.hpGhost = this.hp;
    this.sorrow = this.stats.maxSorrow;
    this.stamina = this.stats.maxStamina;
    this.staminaGhost = this.stamina;
    this.flasks = this.stats.flaskMax;
    this.attackTimer = 0;
    this.attackKind = 'none';
    this.dodgeTimer = 0;
    this.isBlocking = false;
    this.blockHeld = false;
    this.isSprinting = false;
    this.isFlying = false;
    this.isGrounded = true;
    this.playerVy = 0;
    this.stealthTimer = 0;
    this.isSittingOnThrone = false;
    this.setStealthVisual(false);
    this.bossIntroTimer = 0;
    this.executionCamTimer = 0;
    this.cinematicType = 'none';
    this.cinematicTimer = 0;
    this.cinematicBars = 0;
    this.cinematicTarget = 0;
    this.timeScale = 1.0;
    this.zoneFadeAlpha = 0;
    this.transitionPhase = 'none';
    this.pendingTransitionDoor = null;
    this.camDistTarget = 5.6;
    this.camDist = 4.9;
    this.playerRig.root.visible = true;

    this.clearEntities();
    this.disposeArenaGroup();

    const built = buildFortressEnvironment(this.maxAnisotropy);
    this.arenaGroup = built.group;
    this.skyDome = built.skyDome;
    this.flames = built.flames;
    this.animatedProps = built.animatedProps;
    this.fortressInteractables = built.interactables;
    this.fortressDoors = built.doors;
    this.fortressWallColliders = built.wallColliders;
    this.fortressNpcMotions = built.npcMotions;
    this.fortressRetainerRigs = built.retainerRigs;
    this.trainingDummy = { ...built.trainingDummy, shake: 0 };
    this.brazierLights = [];
    this.mistPlanes = [];
    this.shrineVisuals = [];
    this.doorVisuals = [];
    this.scene.background = new THREE.Color(0x1b2038);
    this.scene.fog = new THREE.FogExp2(0x2a2e4a, 0.0028);
    this.keyLight.color.setHex(0xd8d6ff);
    this.keyLight.intensity = 1.95;
    this.hemiLight.color.setHex(0x9a9ad8);
    this.hemiLight.groundColor.setHex(0x433b4a);
    this.hemiLight.intensity = 0.92;
    this.rimLight.color.setHex(0xf2b462);
    this.rimLight.intensity = 0.62;
    this.scene.add(this.arenaGroup);
    this.collectRoomRoofs(this.arenaGroup);
    this.attachZoneGraphicsEnhancements('fortress', 38, false);

    this.currentZoneId = 'fortress';
    if (!forceResetPos && this.savedFortressState) {
      this.playerPos.set(this.savedFortressState.x, this.savedFortressState.y, this.savedFortressState.z);
      this.playerYaw = this.savedFortressState.yaw;
      this.camYaw = this.savedFortressState.camYaw;
      this.camPitch = this.savedFortressState.camPitch;
    } else {
      this.playerPos.set(0, 0, 5.2);
      this.playerYaw = Math.PI;
      this.camYaw = 0;
      this.camPitch = 0.28;
    }
    this.playerVel.set(0, 0, 0);
    this.playerRig.root.position.copy(this.playerPos);
    this.playerRig.root.rotation.y = this.playerYaw;
    // Unarmed inside The Bastion
    this.playerRig.weaponMount.visible = false;
    if (this.playerRig.offhandMount) this.playerRig.offhandMount.visible = false;
    this.camLookSmooth.set(this.playerPos.x, 1.9, this.playerPos.z - 1.6);
    this.camera.position.set(this.playerPos.x + 0.25, 3.25, this.playerPos.z + 3.4);
    this.audio.setMusicMode('bastion');
    this.combatLogEvent = 'The Bastion · [V] Open Doors & Interact · [M] Map · Scroll up to pan above';
    this.pushNotification('THE BASTION', 'Power. Order. Eternity. · Press [M] for Map', 'gold', 4.5);
    this.mode = 'playing';
    this.emitHud();
  }

  public startBattle(save: PlayerSave): void {
    this.audio.unlock();
    this.isFortress = false;
    this.notifications = [];
    this.openedChests = new Set<string>(save.openedChests ?? []);
    this.syncSave(save);
    this.lastTacticDoctrine = save.tactics?.doctrine ?? DEFAULT_TACTICS.doctrine;
    this.audio.setRegion(this.region.id);

    this.hp = this.stats.maxHp;
    this.hpGhost = this.hp;
    this.hpGhostDelay = 0;
    this.sorrow = Math.round(this.stats.maxSorrow * 0.45);
    this.stamina = this.stats.maxStamina;
    this.staminaGhost = this.stamina;
    this.staminaGhostDelay = 0;
    this.bossHpGhost = 0;
    this.lastBossHp = 0;
    this.flasks = this.stats.flaskMax;
    this.form = 'sorrow';
    this.isBlocking = false;
    this.blockHeld = false;
    this.sprintHeld = false;
    this.isSprinting = false;
    this.sprintDustAccum = 0;
    this.parryWindow = 0;
    this.parryFlash = 0;
    this.guardBreakTimer = 0;
    this.apocalypseActive = false;
    this.apocalypseTime = 0;
    this.attackTimer = 0;
    this.attackKind = 'none';
    this.comboStep = 0;
    this.comboCount = 0;
    this.dodgeTimer = 0;
    this.dodgeKind = 'none';
    this.dodgeCooldown = 0;
    this.cursorYawOffset = 0;
    this.cursorPitchOffset = 0;
    this.drainCooldown = 0;
    this.skill2Cooldown = 0;
    this.skill3Cooldown = 0;
    this.skill4Cooldown = 0;
    this.heavyCooldown = 0;
    this.stealthTimer = 0;
    this.isSittingOnThrone = false;
    this.setStealthVisual(false);
    this.waveIndex = 0;
    this.spawnedBossZones.clear();
    this.aggroedBossZones.clear();
    this.defeatedBossZones.clear();
    this.activeZoneBoss = null;
    this.dialogueOpen = false;
    this.litShrines = new Set<string>(save.litSanctuaryIds ?? []);
    this.claimedRelics.clear();
    this.initializedZones.clear();
    this.savedZoneEnemies.clear();
    this.doorCooldown = 0.9;
    this.zoneFadeAlpha = 0;
    this.sanctuaryRitualTimer = 0;
    this.sanctuaryScreenAlpha = 0;
    this.sanctuaryRitualTitle = '';
    this.sanctuaryRitualSubtitle = '';
    this.transitionPhase = 'none';
    this.pendingTransitionDoor = null;
    this.audio.setMusicMode('explore');
    this.sessionKills = 0;
    this.sessionExecutions = 0;
    this.sessionEssence = 0;
    this.battleEnded = false;
    this.playerHitFlash = 0;
    this.bossIntroTimer = 0;
    this.executionCamTimer = 0;
    this.cinematicType = 'none';
    this.cinematicTimer = 0;
    this.cinematicDuration = 1;
    this.timeScale = 1.0;
    this.timeScaleTarget = 1.0;
    this.bossRevealHeight = 0;
    this.cinematicBars = 0;
    this.cinematicTarget = 0;
    this.camRoll = 0;
    this.playerRig.root.visible = true;

    this.clearEntities();
    this.layout = buildJourneyLayout(this.region);
    const cp = save.lastSanctuary;
    const resumeAtSanctuary =
      cp &&
      cp.regionId === this.region.id &&
      this.layout.zones.some((z) => z.id === cp.zoneId);
    this.currentZoneId = resumeAtSanctuary ? cp.zoneId : this.layout.startZoneId;
    this.activeZoneBoss = this.layout.bossesByZone[this.currentZoneId] ?? null;
    this.visitedZoneIds = new Set<string>([this.currentZoneId]);
    this.loadActiveZone(this.currentZoneId, false);

    if (resumeAtSanctuary) {
      this.playerPos.set(cp.x, 0, cp.z + 2.4);
      this.clampToJourney(this.playerPos, 1.5);
    } else {
      this.playerPos.set(this.layout.startPos.x, 0, this.layout.startPos.z);
    }
    this.playerPos.y = this.getGroundY(this.playerPos.x, this.playerPos.z, 0);
    this.playerVel.set(0, 0, 0);
    this.playerVy = 0;
    this.isGrounded = true;
    this.playerYaw = Math.PI;
    this.camYaw = 0;
    this.camDistTarget = 7.2;
    this.camDist = 7.2;
    this.playerRig.root.position.copy(this.playerPos);
    this.playerRig.root.rotation.y = this.playerYaw;
    this.camLookSmooth.set(this.playerPos.x, this.playerPos.y + 1.95, this.playerPos.z);
    const startCamPos = new THREE.Vector3(
      this.playerPos.x + 0.65,
      this.playerPos.y + 4.0,
      this.playerPos.z + 6.9,
    );
    this.clampCameraToWall(startCamPos, this.playerPos.y + 2.0);
    this.camera.position.copy(startCamPos);

    this.spawnEnemiesForZone(this.currentZoneId);
    this.spawnAlliedArmy();
    this.applyFormVisuals();

    const startZone = getZoneById(this.currentZoneId, this.layout);
    this.spawnShockwave(
      this.playerPos.x,
      this.playerPos.z,
      resumeAtSanctuary ? 0xffb85c : 0xb47bff,
      0.8,
      6.2,
      0.45,
    );
    if (resumeAtSanctuary) {
      this.pushNotification('SANCTUARY RESUMED', `${cp.name} · ${startZone.name}`, 'gold', 4.2);
      this.combatLogEvent = `Resumed at ${cp.name} · Press M for Map`;
    } else {
      this.pushNotification(startZone.name.toUpperCase(), `${this.region.name} · Ash Guard Deployed`, 'tactic', 4.5);
      this.combatLogEvent = 'Cross the Northern Passage · [B] Cycle Army Tactics';
    }

    this.mode = 'playing';
    this.emitHud();
  }

  private clearEntities(): void {
    for (const a of this.allies) {
      this.scene.remove(a.rig.root);
    }
    this.allies = [];
    for (const e of this.enemies) {
      this.scene.remove(e.rig.root);
      if (e.telegraphRing) this.scene.remove(e.telegraphRing);
    }
    this.enemies = [];
    for (const p of this.projectiles) this.scene.remove(p.mesh);
    this.projectiles = [];
    for (const pt of this.particles) this.scene.remove(pt.mesh);
    this.particles = [];
    for (const sw of this.shockwaves) this.scene.remove(sw.mesh);
    this.shockwaves = [];
    for (const rm of this.remnants) this.scene.remove(rm.mesh);
    this.remnants = [];
    for (const d of this.bloodDecals) this.scene.remove(d);
    this.bloodDecals = [];
    for (const t of this.pullTethers) {
      this.scene.remove(t.mesh);
      (t.mesh.material as THREE.Material).dispose();
    }
    this.pullTethers = [];
    this.activePullTargets = [];
    for (const h of this.delayedHazards) {
      this.scene.remove(h.ring);
      (h.ring.material as THREE.Material).dispose();
    }
    this.delayedHazards = [];
    for (const fx of this.vfxObjects) {
      this.scene.remove(fx.mesh);
      fx.mesh.geometry.dispose();
      (fx.mesh.material as THREE.Material).dispose();
    }
    this.vfxObjects = [];
    for (const c of this.corpses) {
      this.scene.remove(c.root);
      if (c.bloodPool) {
        this.scene.remove(c.bloodPool);
        (c.bloodPool.material as THREE.Material).dispose();
      }
    }
    this.corpses = [];
    for (const d of this.dyingEnemies) {
      this.scene.remove(d.enemy.rig.root);
    }
    this.dyingEnemies = [];
    if (this.activeExec) {
      this.scene.remove(this.activeExec.enemy.rig.root);
      this.activeExec = null;
    }
    this.pendingBurstShots = [];
    for (const ib of this.impaledBlades) {
      this.scene.remove(ib.mesh);
    }
    this.impaledBlades = [];
    this.thrownWeaponTimer = 0;
    this.playerRig.weaponMount.visible = !this.isFortress;
    this.dmgNumbers = [];
  }

  private applyKingdomWeather(): void {
    const rid = this.region.id;
    const ashMat = this.ashPoints?.material as THREE.PointsMaterial | undefined;
    const embMat = this.emberPoints?.material as THREE.PointsMaterial | undefined;
    if (!ashMat || !embMat) return;
    switch (rid) {
      case 'ashen_throne':
        ashMat.color.setHex(0xc8bfb2);
        ashMat.size = 0.24;
        ashMat.opacity = 0.62;
        embMat.color.setHex(0xff6b26);
        embMat.size = 0.34;
        embMat.opacity = 0.88;
        break;
      case 'weeping_forest':
        ashMat.color.setHex(0x6ad6c2);
        ashMat.size = 0.26;
        ashMat.opacity = 0.52;
        embMat.color.setHex(0x4bf0b8);
        embMat.size = 0.32;
        embMat.opacity = 0.78;
        break;
      case 'crimson_marches':
        ashMat.color.setHex(0xd96232);
        ashMat.size = 0.24;
        ashMat.opacity = 0.52;
        embMat.color.setHex(0xd93414);
        embMat.size = 0.32;
        embMat.opacity = 0.68;
        break;
      case 'hollow_dominion':
        ashMat.color.setHex(0xc8ad64);
        ashMat.size = 0.21;
        ashMat.opacity = 0.45;
        embMat.color.setHex(0xd8b85c);
        embMat.size = 0.28;
        embMat.opacity = 0.62;
        break;
      case 'pale_kingdom':
        ashMat.color.setHex(0xbcb6ac);
        ashMat.size = 0.24;
        ashMat.opacity = 0.42;
        embMat.color.setHex(0xc8b27c);
        embMat.size = 0.25;
        embMat.opacity = 0.48;
        break;
      case 'obsidian_depths':
        ashMat.color.setHex(0x9a75d8);
        ashMat.size = 0.23;
        ashMat.opacity = 0.48;
        embMat.color.setHex(0x8848db);
        embMat.size = 0.31;
        embMat.opacity = 0.64;
        break;
      case 'imperial_citadel':
        ashMat.color.setHex(0xc88d48);
        ashMat.size = 0.22;
        ashMat.opacity = 0.45;
        embMat.color.setHex(0xd6324a);
        embMat.size = 0.3;
        embMat.opacity = 0.62;
        break;
    }
  }

  private spawnBloodDecal(x: number, z: number, scale = 1.0): void {
    const mat = new THREE.MeshBasicMaterial({
      map: this.bloodDecalTex,
      transparent: true,
      opacity: 0.78,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
    });
    const m = new THREE.Mesh(this.bloodDecalGeo, mat);
    m.rotation.x = -Math.PI / 2;
    m.rotation.z = Math.random() * Math.PI * 2;
    m.scale.setScalar(scale * (0.85 + Math.random() * 0.4));
    m.position.set(x, 0.036, z);
    this.scene.add(m);
    this.bloodDecals.push(m);
    if (this.bloodDecals.length > 28) {
      const old = this.bloodDecals.shift()!;
      this.scene.remove(old);
      (old.material as THREE.Material).dispose();
    }
  }

  private spawnDamageNumber(
    pos: THREE.Vector3,
    value: string,
    tone: FloatingDamageNumber['tone'],
  ): void {
    this.dmgNumbers.push({
      id: this.nextDmgId++,
      worldPos: pos.clone().add(new THREE.Vector3((Math.random() - 0.5) * 0.9, 2.2, (Math.random() - 0.5) * 0.9)),
      value,
      tone,
      life: 0.85,
      maxLife: 0.85,
    });
    if (this.dmgNumbers.length > 16) this.dmgNumbers.shift();
  }

  private saveCurrentZoneEnemies(): void {
    const alive: SavedEnemyState[] = [];
    for (const e of this.enemies) {
      if (e.kind === 'boss') continue;
      alive.push({
        kind: e.kind,
        x: e.pos.x,
        z: e.pos.z,
        yaw: e.yaw,
        hp: e.hp,
        aggro: e.aggro,
      });
    }
    this.savedZoneEnemies.set(this.currentZoneId, alive);
  }

  private spawnEnemiesForZone(zoneId: string): void {
    const scaleMult = 1 + this.save.newGamePlus * 0.45;
    const regionScale = 1 + this.region.recommendedLevel * 0.14;

    const archetypeStats: Record<
      Exclude<EnemyKind, 'boss'>,
      { name: string; hp: number; dmg: number; spd: number; poise: number; range: number; radius: number; essence: number; xp: number }
    > = {
      thrall: { name: 'Hollow Thrall', hp: 62, dmg: 9, spd: 4.9, poise: 24, range: 2.3, radius: 0.72, essence: 11, xp: 16 },
      hound: { name: 'Infernal Hound', hp: 82, dmg: 14, spd: 6.1, poise: 30, range: 3.3, radius: 0.9, essence: 16, xp: 24 },
      infantry: { name: 'Vanguard Soldier', hp: 108, dmg: 13, spd: 3.85, poise: 44, range: 2.8, radius: 0.85, essence: 18, xp: 26 },
      archer: { name: 'Crossbow Hunter', hp: 86, dmg: 15, spd: 3.25, poise: 30, range: 14.5, radius: 0.78, essence: 20, xp: 28 },
      exorcist: { name: 'Demon Hunter', hp: 100, dmg: 17, spd: 2.85, poise: 36, range: 12.5, radius: 0.85, essence: 22, xp: 32 },
      knight: { name: 'Hollow Knight', hp: 155, dmg: 18, spd: 3.55, poise: 78, range: 3.8, radius: 0.95, essence: 28, xp: 40 },
      berserker: { name: 'Wrath Berserker', hp: 178, dmg: 22, spd: 4.35, poise: 90, range: 3.1, radius: 1.15, essence: 34, xp: 48 },
      warden: { name: 'Executioner Warden', hp: 420, dmg: 26, spd: 3.65, poise: 160, range: 4.3, radius: 1.38, essence: 85, xp: 110 },
      wraith: { name: 'Sorrow Wraith', hp: 120, dmg: 18, spd: 4.2, poise: 34, range: 13.5, radius: 0.85, essence: 28, xp: 38 },
      gargoyle: { name: 'Obsidian Gargoyle', hp: 195, dmg: 21, spd: 5.05, poise: 72, range: 5.2, radius: 1.1, essence: 38, xp: 52 },
      juggernaut: { name: 'Siege Juggernaut', hp: 360, dmg: 28, spd: 2.75, poise: 185, range: 4.0, radius: 1.45, essence: 72, xp: 94 },
      assassin: { name: 'Shadow Assassin', hp: 112, dmg: 21, spd: 6.3, poise: 32, range: 3.0, radius: 0.78, essence: 32, xp: 44 },
      necromancer: { name: 'Ash Necromancer', hp: 145, dmg: 19, spd: 2.9, poise: 42, range: 14.0, radius: 0.9, essence: 36, xp: 50 },
      pyromancer: { name: 'Ember Pyromancer', hp: 132, dmg: 22, spd: 3.0, poise: 34, range: 15.0, radius: 0.88, essence: 38, xp: 54 },
      executioner: { name: 'Hollow Executioner', hp: 310, dmg: 30, spd: 3.15, poise: 145, range: 4.4, radius: 1.28, essence: 66, xp: 88 },
      valkyrie: { name: 'Pale Valkyrie', hp: 210, dmg: 24, spd: 5.4, poise: 86, range: 5.4, radius: 1.02, essence: 54, xp: 74 },
      behemoth: { name: 'Abyssal Behemoth', hp: 580, dmg: 34, spd: 2.6, poise: 240, range: 4.8, radius: 1.65, essence: 110, xp: 145 },
      spore_stalker: { name: 'Spore Stalker', hp: 118, dmg: 19, spd: 5.8, poise: 34, range: 3.1, radius: 0.82, essence: 30, xp: 42 },
      plague_bearer: { name: 'Plague Bearer', hp: 265, dmg: 25, spd: 3.1, poise: 132, range: 4.0, radius: 1.24, essence: 62, xp: 82 },
      slag_brute: { name: 'Slag Brute', hp: 390, dmg: 30, spd: 2.85, poise: 190, range: 4.2, radius: 1.48, essence: 78, xp: 102 },
      chain_knight: { name: 'Chain Knight', hp: 215, dmg: 23, spd: 3.6, poise: 108, range: 3.9, radius: 1.08, essence: 46, xp: 64 },
      subjugator: { name: 'Iron Subjugator', hp: 280, dmg: 26, spd: 3.35, poise: 138, range: 4.5, radius: 1.28, essence: 64, xp: 86 },
      iron_arbiter: { name: 'Iron Arbiter', hp: 142, dmg: 21, spd: 3.2, poise: 48, range: 15.0, radius: 0.9, essence: 40, xp: 56 },
      rot_monk: { name: 'Penitent Monk', hp: 128, dmg: 20, spd: 3.1, poise: 40, range: 13.5, radius: 0.86, essence: 38, xp: 52 },
      penitent_templar: { name: 'Penitent Templar', hp: 245, dmg: 25, spd: 3.75, poise: 120, range: 4.3, radius: 1.16, essence: 58, xp: 78 },
      mirror_stalker: { name: 'Mirror Stalker', hp: 148, dmg: 24, spd: 6.1, poise: 42, range: 3.2, radius: 0.86, essence: 44, xp: 60 },
      sovereign_guard: { name: 'Imperial Guard', hp: 295, dmg: 28, spd: 3.9, poise: 148, range: 4.4, radius: 1.22, essence: 70, xp: 94 },
      imperial_cantor: { name: 'Imperial Cantor', hp: 168, dmg: 23, spd: 3.0, poise: 52, range: 15.5, radius: 0.92, essence: 50, xp: 68 },
      ash_maggot: { name: 'Ember Ash-Maggot', hp: 52, dmg: 9, spd: 6.4, poise: 16, range: 2.2, radius: 0.65, essence: 10, xp: 14 },
      briar_maw: { name: 'Weeping Briar-Maw', hp: 195, dmg: 22, spd: 0.01, poise: 96, range: 5.2, radius: 1.25, essence: 42, xp: 58 },
      cinder_scarab: { name: 'Cinder Scarab', hp: 270, dmg: 27, spd: 4.6, poise: 138, range: 3.8, radius: 1.25, essence: 56, xp: 76 },
      gilded_colossus: { name: 'Gilded Shield-Colossus', hp: 460, dmg: 30, spd: 2.55, poise: 210, range: 4.4, radius: 1.65, essence: 92, xp: 122 },
      seraph_moth: { name: 'Pale Seraph-Moth', hp: 165, dmg: 20, spd: 5.1, poise: 46, range: 14.0, radius: 1.0, essence: 44, xp: 62 },
      void_arachnid: { name: 'Mirror Void-Arachnid', hp: 182, dmg: 25, spd: 5.8, poise: 54, range: 3.3, radius: 1.02, essence: 52, xp: 72 },
      imperial_manticore: { name: 'Imperial Manticore', hp: 340, dmg: 32, spd: 5.2, poise: 145, range: 4.2, radius: 1.4, essence: 78, xp: 104 },
    };

    const wasInitialized = this.initializedZones.has(zoneId);
    const list: Array<{ kind: Exclude<EnemyKind, 'boss'>; x: number; z: number; yaw?: number; hp?: number; aggro?: boolean }> =
      wasInitialized
        ? this.savedZoneEnemies.get(zoneId) ?? []
        : (this.layout.spawnsByZone[zoneId] ?? []).map((sp) => ({ kind: sp.kind, x: sp.x, z: sp.z }));
    this.initializedZones.add(zoneId);

    const zone = getZoneById(zoneId, this.layout);
    const rooftopBuildings = (this.layout.buildingsByZone[zoneId] ?? []).filter((b) => b.hasRooftop);
    const rangedKinds: EnemyKind[] = [
      'archer', 'exorcist', 'wraith', 'pyromancer', 'necromancer',
      'iron_arbiter', 'imperial_cantor', 'seraph_moth',
    ];
    let roofCursor = 0;

    // Mass horde reinforcement wave on fresh non-sanctum rooms so hack-and-slash battles feel epic with your Ash Guard
    if (!wasInitialized && zone.kind !== 'sanctum' && list.length > 0 && list.length < 18) {
      const extraCount = Math.min(6, Math.max(3, 16 - list.length));
      const basePool: Array<Exclude<EnemyKind, 'boss'>> = ['thrall', 'infantry', 'hound'];
      for (let ex = 0; ex < extraCount; ex++) {
        const template = list[ex % list.length];
        const ang = (ex / extraCount) * Math.PI * 2 + 0.4;
        list.push({
          kind: basePool[ex % basePool.length],
          x: template.x + Math.cos(ang) * 4.8,
          z: template.z + Math.sin(ang) * 4.8,
        });
      }
    }

    for (const sp of list) {
      const cfg = archetypeStats[sp.kind];
      let spawnX = sp.x;
      let spawnZ = sp.z;
      let spawnY = 0;

      // Place ranged/caster foes on elevated building rooftops for tactical verticality
      if (!wasInitialized && rooftopBuildings.length > 0 && rangedKinds.includes(sp.kind) && roofCursor < rooftopBuildings.length * 2) {
        const b = rooftopBuildings[roofCursor % rooftopBuildings.length];
        const jitterX = ((roofCursor % 2) * 2 - 1) * Math.min(1.4, b.width * 0.22);
        spawnX = b.x + jitterX;
        spawnZ = b.z;
        spawnY = sampleTerrainBaseY(zone, b.x, b.z) + b.height;
        roofCursor++;
      } else {
        const clamped = clampPointToZone(spawnX, spawnZ, zone, 2.1, this.region.id);
        spawnX = clamped.x;
        spawnZ = clamped.z;
        spawnY = sampleZoneElevationY(zone, this.currentBuildings, spawnX, spawnZ, 0);
      }
      const pos = new THREE.Vector3(spawnX, spawnY, spawnZ);

      const rig = buildEnemyRig(sp.kind, this.region);
      rig.root.position.copy(pos);
      if (sp.yaw !== undefined) rig.root.rotation.y = sp.yaw;
      this.scene.add(rig.root);

      const maxHp = Math.round(cfg.hp * regionScale * scaleMult * 1.44);
      this.enemies.push({
        id: this.nextEnemyId++,
        kind: sp.kind,
        name: cfg.name,
        rig,
        pos,
        vel: new THREE.Vector3(),
        yaw: sp.yaw ?? 0,
        hp: sp.hp !== undefined ? Math.min(maxHp, sp.hp) : maxHp,
        maxHp,
        damage: Math.round(cfg.dmg * (1 + this.region.recommendedLevel * 0.09) * scaleMult * 1.46),
        speed: cfg.spd * 1.16,
        poise: Math.round(cfg.poise * 1.32),
        maxPoise: Math.round(cfg.poise * 1.32),
        staggerTimer: 0,
        state: 'chase',
        stateTimer: 0,
        attackCooldown: 0.25 + Math.random() * 0.45,
        enemySkillCd: 1.8 + Math.random() * 2.2,
        hitFlash: 0,
        attackRange: cfg.range,
        bossPhase: 0,
        bossAttackPattern: 0,
        radius: cfg.radius,
        essenceValue: cfg.essence,
        xpValue: cfg.xp,
        walkPhase: Math.random() * 6,
        telegraphRing: null,
        aggro: sp.aggro ?? false,
        spawnPos: pos.clone(),
      });
    }

    // Do not spawn any Sanctum boss immediately on zone entry — the player must advance into the chamber
    const zoneBoss = this.layout.bossesByZone[zoneId];
    this.activeZoneBoss = zoneBoss ?? null;
    if (zoneBoss && !this.defeatedBossZones.has(zoneId) && this.spawnedBossZones.has(zoneId)) {
      this.spawnBossForZone(zoneBoss, zoneId);
    }
  }

  private spawnBossForZone(zoneBoss: ZoneBossConfig, zoneId = this.currentZoneId): void {
    this.spawnedBossZones.add(zoneId);
    this.activeZoneBoss = zoneBoss;
    const scaleMult = 1 + this.save.newGamePlus * 0.5;
    const rig = buildEnemyRig('boss', this.region, zoneBoss.bossKey);
    const { x, z } = this.layout.bossSpawn;
    const groundY = this.getGroundY(x, z, 0);
    // Spawn boss grounded cleanly with zero drop-in cinematic
    this.bossRevealHeight = 0;
    rig.root.position.set(x, groundY, z);
    this.scene.add(rig.root);

    const maxHp = Math.round(zoneBoss.hp * scaleMult * 1.48 * 2.5);
    this.enemies.push({
      id: this.nextEnemyId++,
      kind: 'boss',
      name: zoneBoss.name,
      rig,
      pos: new THREE.Vector3(x, groundY, z),
      vel: new THREE.Vector3(),
      yaw: 0,
      hp: maxHp,
      maxHp,
      damage: Math.round(zoneBoss.damage * scaleMult * 1.42),
      speed: 5.15,
      poise: 420,
      maxPoise: 420,
      staggerTimer: 0,
      state: 'chase',
      stateTimer: 0,
      attackCooldown: 0.95,
      bossSkillCd: 1.6,
      hitFlash: 0,
      attackRange: 4.7,
      bossPhase: 0,
      bossAttackPattern: 0,
      radius: 1.6,
      essenceValue: zoneBoss.isFinalSanctumBoss ? this.region.essenceReward : Math.round(this.region.essenceReward * 0.45),
      xpValue: (zoneBoss.isFinalSanctumBoss ? 180 : 120) + this.region.recommendedLevel * 40,
      walkPhase: 0,
      telegraphRing: null,
      aggro: false,
      spawnPos: new THREE.Vector3(x, groundY, z),
    });
    this.bossFocusPos.set(x, groundY + 2.5, z);
  }

  private triggerCinematic(
    type: 'boss_intro' | 'execution' | 'phase_shift' | 'apocalypse' | 'parry',
    duration: number,
    slowMo = 1.0,
    roll = 0,
  ): void {
    // Cinematic boss intros & ultimates disabled for instant responsive hack-and-slash flow
    if (type === 'boss_intro' || type === 'apocalypse') return;
    this.cinematicType = type;
    this.cinematicTimer = duration;
    this.cinematicDuration = Math.max(0.01, duration);
    this.cinematicTarget = 1;
    this.cinematicBars = Math.max(this.cinematicBars, type === 'parry' ? 0.55 : 0.72);
    this.timeScale = Math.min(this.timeScale, slowMo);
    this.timeScaleTarget = 1.0;
    this.camRoll = roll;
    this.executionCamTimer = duration;
  }

  private awakenBoss(boss: EnemyEntity): void {
    if (this.aggroedBossZones.has(this.currentZoneId)) return;
    this.aggroedBossZones.add(this.currentZoneId);
    boss.aggro = true;
    this.bossIntroTimer = 0;
    this.bossIntroBeat = 0;
    this.bossRevealHeight = 0;
    this.bossFocusPos.set(boss.pos.x, boss.pos.y + 2.6, boss.pos.z);
    // Engage immediately — no cinematic boss intro lock or center boss-name banner
    this.audio.playBossRoar();
    this.audio.setMusicMode('boss');
    const accent = this.activeZoneBoss?.accent ?? this.region.bossAccent;
    this.spawnShockwave(boss.pos.x, boss.pos.z, accent, 1.8, 16, 0.85);
    this.spawnBurst(boss.pos.x, boss.pos.y + 2.6, boss.pos.z, accent, 32, 10.5);
    this.shakeStrength = 0.55;
    this.callbacks.onBossEncounter?.(this.region.id, this.activeZoneBoss?.bossKey);
  }

  private spawnAlliedArmy(): void {
    for (const a of this.allies) this.scene.remove(a.rig.root);
    this.allies = [];
    if (this.isFortress) return;

    const knightRank = this.save.retainerRanks?.first_knight ?? 0;
    const magisterRank = this.save.retainerRanks?.royal_magister ?? 0;
    // Expanded army composition with Commanders and Battle Mages
    const roles: AllyRig['role'][] = ['veydran', 'commander', 'mage'];
    const guardCount = Math.min(9, 5 + Math.floor((knightRank + magisterRank * 0.5) * 0.75));
    const pool: AllyRig['role'][] = ['vanguard', 'halberd', 'arbalest', 'mage', 'commander'];
    for (let i = 0; i < guardCount; i++) {
      roles.push(pool[i % pool.length]);
    }
    const levelMult = 1 + (this.save.level - 1) * 0.08 + knightRank * 0.18 + this.save.newGamePlus * 0.25;

    roles.forEach((role, idx) => {
      const isVeydran = role === 'veydran';
      const isCommander = role === 'commander';
      const isMage = role === 'mage';
      const rig = buildAllyRig(role);
      const offX = idx === 0 ? -3.0 : (idx % 2 === 1 ? 1 : -1) * (2.8 + Math.floor(idx / 2) * 1.9);
      const offZ = 3.0 + Math.floor(idx / 2) * 1.9;
      const sx = this.playerPos.x + offX;
      const sz = this.playerPos.z + offZ;
      const sy = this.getGroundY(sx, sz, 0);
      rig.root.position.set(sx, sy, sz);
      this.scene.add(rig.root);

      const baseHp = isVeydran ? 720 : isCommander ? 480 : role === 'halberd' ? 320 : isMage ? 260 : role === 'arbalest' ? 240 : 360;
      const baseDmg = isVeydran ? 58 : isCommander ? 42 : isMage ? 38 : role === 'halberd' ? 34 : role === 'arbalest' ? 30 : 28;
      const maxHp = Math.round(baseHp * levelMult);
      const damage = Math.round(baseDmg * levelMult);
      const unitLabel = isVeydran
        ? 'Lord Veydran'
        : isCommander
          ? 'Ash Commander'
          : isMage
            ? 'Battle Mage'
            : role === 'halberd'
              ? 'Ash Halberdier'
              : role === 'arbalest'
                ? 'Ash Arbalest'
                : 'Ash Vanguard';
      this.allies.push({
        id: this.nextAllyId++,
        name: unitLabel,
        role,
        rig,
        pos: new THREE.Vector3(sx, sy, sz),
        vel: new THREE.Vector3(),
        yaw: this.playerYaw,
        hp: maxHp,
        maxHp,
        damage,
        speed: isVeydran ? 7.8 : isCommander ? 7.4 : isMage ? 6.6 : role === 'arbalest' ? 6.6 : 7.2,
        attackCooldown: 0.35 + idx * 0.1,
        attackAnim: 0,
        walkPhase: idx * 0.9,
        slotIndex: idx,
        alive: true,
      });
    });
  }

  private getNearbyChest(radius = 3.8): ChestVisual | null {
    let best: ChestVisual | null = null;
    let bestDist = radius;
    for (const ch of this.chests) {
      if (ch.opened) continue;
      const d = Math.hypot(this.playerPos.x - ch.spec.x, this.playerPos.z - ch.spec.z);
      if (d < bestDist) {
        bestDist = d;
        best = ch;
      }
    }
    return best;
  }

  private getNearbyFortressInteractable(radius = 3.8): FortressInteractable | null {
    if (!this.isFortress) return null;
    let best: FortressInteractable | null = null;
    let bestDist = radius;
    for (const it of this.fortressInteractables) {
      const d = Math.hypot(this.playerPos.x - it.x, this.playerPos.z - it.z);
      if (d < bestDist) {
        bestDist = d;
        best = it;
      }
    }
    return best;
  }

  private detonateTrap(tr: TrapVisual, triggeredBy: string): void {
    if (tr.destroyed || tr.cooldownLeft > 0) return;
    const isReusable =
      tr.spec.kind === 'flame_grate' ||
      tr.spec.kind === 'flame_fissure' ||
      tr.spec.kind === 'spike_plate' ||
      tr.spec.kind === 'spore_vent' ||
      tr.spec.kind === 'vine_snare' ||
      tr.spec.kind === 'water_pool';
    if (isReusable) {
      tr.cooldownLeft = tr.spec.kind === 'water_pool' ? 4.5 : tr.spec.kind === 'vine_snare' ? 6.5 : tr.spec.cooldown;
    } else {
      tr.destroyed = true;
      tr.coreMesh.visible = false;
      tr.ringMesh.visible = false;
      if (tr.light) tr.light.intensity = 0;
    }

    const { x, z, radius, damage, kind } = tr.spec;
    const ty = this.getGroundY(x, z, 0);
    const col =
      kind === 'spore_vent' || kind === 'vine_snare'
        ? 0x5cd675
        : kind === 'water_pool'
          ? 0x4fb4f5
          : kind === 'spike_plate'
            ? 0xd8dce4
            : kind === 'crumbling_pillar'
              ? 0xd4a656
              : 0xf05c28;
    this.spawnShockwave(x, z, col, 0.8, radius * 1.4, 0.55);
    this.spawnBurst(x, ty + 1.0, z, col, 24, 8.8);
    this.shakeStrength = Math.max(this.shakeStrength, kind === 'water_pool' ? 0.22 : 0.42);
    this.audio.playShockwave();
    if (kind === 'oil_cask' || kind === 'flame_grate' || kind === 'flame_fissure' || kind === 'crumbling_pillar') {
      this.audio.playExplosion(kind === 'crumbling_pillar' ? 1.25 : 0.95);
    } else if (kind === 'spore_vent' || kind === 'vine_snare') {
      this.audio.playMagicCast('blight');
    } else if (kind === 'water_pool') {
      this.audio.playMagicCast('frost');
    }

    let hitEnemyCount = 0;
    let hitBoss = false;
    for (let i = this.enemies.length - 1; i >= 0; i--) {
      const e = this.enemies[i];
      if (Math.hypot(e.pos.x - x, e.pos.z - z) <= radius + e.radius) {
        const tone =
          kind === 'spore_vent' || kind === 'vine_snare'
            ? 'poison'
            : kind === 'water_pool'
              ? 'ice'
              : 'burn';
        const effDmg = (kind === 'water_pool' ? damage * 0.65 : damage) * (e.kind === 'boss' ? 2.4 : 1.5);
        this.damageEnemy(e, effDmg, kind === 'crumbling_pillar' || kind === 'flame_fissure' ? 120 : 82, true, tone);
        if (kind === 'spore_vent') {
          e.poisonTimer = 4.2;
          e.slowTimer = 3.2;
        } else if (kind === 'vine_snare') {
          // Grasping natural vines root foes in place and deal thorn poison
          e.slowTimer = 4.0;
          e.poisonTimer = 3.0;
          e.staggerTimer = Math.max(e.staggerTimer, e.kind === 'boss' ? 1.1 : 1.9);
        } else if (kind === 'water_pool') {
          // Chilling water slows foes and conducts shock/frost
          e.slowTimer = 4.6;
          e.staggerTimer = Math.max(e.staggerTimer, e.kind === 'boss' ? 0.55 : 0.95);
        } else if (kind === 'oil_cask' || kind === 'flame_grate' || kind === 'flame_fissure') {
          e.burnTimer = 4.5;
          if (kind === 'flame_fissure') {
            const dx = e.pos.x - x;
            const dz = e.pos.z - z;
            const len = Math.max(0.1, Math.hypot(dx, dz));
            e.pos.x += (dx / len) * 1.4;
            e.pos.z += (dz / len) * 1.4;
          }
        }
        if (e.kind === 'boss') hitBoss = true;
        hitEnemyCount++;
      }
    }

    // Player takes light danger/CC if standing directly in the activated trap
    if (this.invulnTimer <= 0 && Math.hypot(this.playerPos.x - x, this.playerPos.z - z) <= radius * 0.68) {
      if (kind !== 'water_pool') {
        this.damagePlayer(Math.round(damage * 0.24));
      }
    }

    if (hitEnemyCount > 0 || triggeredBy !== 'player') {
      const label = kind.replace('_', ' ').toUpperCase();
      this.pushNotification(
        hitBoss ? `BOSS HIT · ${label}` : `TRAP · ${label}`,
        `${hitEnemyCount} foe${hitEnemyCount === 1 ? '' : 's'} caught (${triggeredBy})`,
        'trap',
        3.2,
      );
    }
  }

  private updateTraps(dt: number): void {
    if (this.isFortress || this.traps.length === 0) return;
    for (const tr of this.traps) {
      if (tr.destroyed) continue;
      if (tr.cooldownLeft > 0) {
        tr.cooldownLeft = Math.max(0, tr.cooldownLeft - dt);
        (tr.ringMesh.material as THREE.MeshBasicMaterial).opacity = 0.14;
        continue;
      }
      const pulse = 0.3 + Math.sin(this.elapsed * 3.2 + tr.spec.x) * 0.1;
      (tr.ringMesh.material as THREE.MeshBasicMaterial).opacity = pulse;

      const isStepTrap =
        tr.spec.kind === 'spike_plate' ||
        tr.spec.kind === 'flame_grate' ||
        tr.spec.kind === 'flame_fissure' ||
        tr.spec.kind === 'spore_vent' ||
        tr.spec.kind === 'vine_snare' ||
        tr.spec.kind === 'water_pool';

      let triggeredBy = '';
      for (const e of this.enemies) {
        if (!e.aggro) continue;
        const d = Math.hypot(e.pos.x - tr.spec.x, e.pos.z - tr.spec.z);
        if (isStepTrap) {
          if (d < tr.spec.radius * 0.6) {
            triggeredBy = e.kind === 'boss' ? e.name : 'enemy';
            break;
          }
        } else if (e.kind === 'boss' && d < tr.spec.radius * 0.85) {
          triggeredBy = e.name;
          break;
        }
      }
      if (!triggeredBy && isStepTrap) {
        if (Math.hypot(this.playerPos.x - tr.spec.x, this.playerPos.z - tr.spec.z) < tr.spec.radius * 0.44) {
          triggeredBy = 'footstep';
        }
      }
      if (triggeredBy) {
        this.detonateTrap(tr, triggeredBy);
      }
    }
  }

  private updateAllies(dt: number): void {
    if (this.isFortress || this.allies.length === 0) return;
    const tacticCfg = this.save.tactics ?? DEFAULT_TACTICS;
    const tDef = ARMY_TACTICS.find((t) => t.doctrine === tacticCfg.doctrine) ?? ARMY_TACTICS[0];

    for (const a of this.allies) {
      if (!a.alive) continue;
      if (a.attackCooldown > 0) a.attackCooldown -= dt;
      if (a.attackAnim > 0) a.attackAnim = Math.max(0, a.attackAnim - dt * 3.8);

      // Select target according to customizable army tactics
      let target: EnemyEntity | null = null;
      let bestScore = Infinity;
      const rangedTypes: EnemyKind[] = [
        'archer', 'exorcist', 'wraith', 'pyromancer', 'necromancer', 'iron_arbiter', 'imperial_cantor', 'seraph_moth',
      ];
      for (const e of this.enemies) {
        const dPlayer = Math.hypot(e.pos.x - this.playerPos.x, e.pos.z - this.playerPos.z);
        if (dPlayer > tDef.guardRadius + 16 && !e.aggro) continue;
        let score = Math.hypot(e.pos.x - a.pos.x, e.pos.z - a.pos.z);
        if (tDef.doctrine === 'boss_hunter' && e.kind === 'boss') score *= 0.28;
        if ((tDef.doctrine === 'flank_suppress' || tacticCfg.prioritizeRanged) && rangedTypes.includes(e.kind)) {
          score *= 0.55;
        }
        if (tDef.doctrine === 'sovereign_bastion' && dPlayer < 7.5) score *= 0.45;
        if (score < bestScore) {
          bestScore = score;
          target = e;
        }
      }

      let desiredX = this.playerPos.x;
      let desiredZ = this.playerPos.z;
      // Formation offset behind/beside Sovereign when idle or regrouping
      const slot = a.slotIndex;
      const formX =
        tacticCfg.formation === 'line'
          ? ((slot % 2 === 0 ? -1 : 1) * (1.8 + Math.floor(slot / 2) * 1.4))
          : tacticCfg.formation === 'scatter'
            ? Math.sin(slot * 1.15) * 6.4
            : (slot % 2 === 0 ? -1 : 1) * (1.6 + Math.floor(slot / 2) * 1.8);
      const formZ =
        tacticCfg.formation === 'line'
          ? 2.4 + Math.floor(slot / 2) * 0.9
          : tacticCfg.formation === 'scatter'
            ? Math.cos(slot * 1.15) * 3.8 + 2.0
            : -0.6 + Math.floor(slot / 2) * 2.1;
      const sinY = Math.sin(this.playerYaw);
      const cosY = Math.cos(this.playerYaw);
      desiredX = this.playerPos.x - sinY * formZ + cosY * formX;
      desiredZ = this.playerPos.z - cosY * formZ - sinY * formX;

      let moving = false;
      if (target) {
        const dist = Math.hypot(target.pos.x - a.pos.x, target.pos.z - a.pos.z);
        const engageRange =
          a.role === 'arbalest' ? 15.5 : a.role === 'mage' ? 16.5 : a.role === 'halberd' ? 3.5 : 2.85;
        const kiteMin = a.role === 'arbalest' || a.role === 'mage' ? 4.4 : 0;
        if (kiteMin > 0 && dist < kiteMin) {
          // Ranged units kite backward & strafe laterally when closed in!
          const awayAng = Math.atan2(a.pos.x - target.pos.x, a.pos.z - target.pos.z) + (a.slotIndex % 2 === 0 ? 0.45 : -0.45);
          desiredX = a.pos.x + Math.sin(awayAng) * 4.5;
          desiredZ = a.pos.z + Math.cos(awayAng) * 4.5;
        } else if (dist > engageRange) {
          // Flanking surround spread angle so allies envelop enemies rather than stacking
          const toTargetAng = Math.atan2(a.pos.x - target.pos.x, a.pos.z - target.pos.z);
          const flankOff = ((a.slotIndex % 5) - 2) * 0.48;
          const standoff = Math.max(1.3, engageRange * 0.72);
          desiredX = target.pos.x + Math.sin(toTargetAng + flankOff) * standoff;
          desiredZ = target.pos.z + Math.cos(toTargetAng + flankOff) * standoff;
        } else {
          desiredX = a.pos.x;
          desiredZ = a.pos.z;
          a.yaw = Math.atan2(target.pos.x - a.pos.x, target.pos.z - a.pos.z);
          if (a.attackCooldown <= 0) {
            a.attackCooldown =
              a.role === 'arbalest'
                ? 1.5
                : a.role === 'mage'
                  ? 1.85
                  : a.role === 'veydran'
                    ? 0.85
                    : a.role === 'commander'
                      ? 1.05
                      : 1.12;
            a.attackAnim = 1.0;
            const hitDmg = Math.round(a.damage * tDef.damageMult);
            if (a.role === 'mage') {
              // Battle Mage casts frost-slow bolt + periodic AoE heal/ward for Sovereign & nearby allies
              this.damageEnemy(target, hitDmg, 32, false, 'ice');
              this.audio.playMagicCast('frost');
              target.slowTimer = Math.max(target.slowTimer ?? 0, 3.6);
              this.spawnBurst(target.pos.x, target.pos.y + 1.4, target.pos.z, 0x64d2ff, 12, 5.2);
              this.spawnShockwave(target.pos.x, target.pos.z, 0x64d2ff, 0.3, 2.8, 0.35);
              if (this.hp < this.stats.maxHp && this.hp > 0) {
                this.hp = Math.min(this.stats.maxHp, this.hp + Math.round(this.stats.maxHp * 0.015));
              }
              for (const injured of this.allies) {
                if (injured.alive && injured.hp < injured.maxHp && Math.hypot(injured.pos.x - a.pos.x, injured.pos.z - a.pos.z) < 9.5) {
                  injured.hp = Math.min(injured.maxHp, injured.hp + Math.round(injured.maxHp * 0.03));
                }
              }
            } else if (a.role === 'commander') {
              // Commander shock-slam staggers enemies and rallies nearby troops
              this.damageEnemy(target, hitDmg, 54, false, 'shock');
              this.audio.playSteelSlash(true, a.slotIndex % 4);
              if (Math.random() < 0.25) this.audio.playAllyBattleCry();
              target.slowTimer = Math.max(target.slowTimer ?? 0, 2.0);
              this.spawnShockwave(target.pos.x, target.pos.z, 0xf2b458, 0.4, 3.2, 0.36);
              this.spawnBurst(target.pos.x, target.pos.y + 1.2, target.pos.z, 0xf2b458, 8, 4.4);
            } else if (a.role === 'veydran') {
              // Veydran heavy shock cleave with knockback CC
              this.damageEnemy(target, hitDmg, 64, true, 'shock');
              this.audio.playSteelSlash(true, 3);
              if (Math.random() < 0.28) this.audio.playAllyBattleCry();
              target.staggerTimer = Math.max(target.staggerTimer, target.kind === 'boss' ? 0.55 : 1.0);
              this.spawnBurst(target.pos.x, target.pos.y + 1.2, target.pos.z, 0xffd27a, 9, 4.8);
            } else if (a.role === 'halberd') {
              // Halberdier snare sweep slows targets
              this.damageEnemy(target, hitDmg, 34, false, 'normal');
              this.audio.playSteelSlash(false, a.slotIndex % 4);
              target.slowTimer = Math.max(target.slowTimer ?? 0, 2.2);
            } else {
              this.damageEnemy(target, hitDmg, 22, false, 'normal');
              if (a.role === 'arbalest') {
                this.audio.playEnemyAttackSfx('arrow');
                target.slowTimer = Math.max(target.slowTimer ?? 0, 1.4);
                this.spawnBurst(target.pos.x, target.pos.y + 1.3, target.pos.z, 0x85d4e8, 5, 4.0);
              } else {
                this.audio.playSteelSlash(false, a.slotIndex % 4);
              }
            }
          }
        }
      }

      const dx = desiredX - a.pos.x;
      const dz = desiredZ - a.pos.z;
      const dMove = Math.hypot(dx, dz);
      if (dMove > 0.75) {
        const spd = a.speed * tDef.speedMult;
        a.pos.x += (dx / dMove) * Math.min(dMove, spd * dt);
        a.pos.z += (dz / dMove) * Math.min(dMove, spd * dt);
        a.yaw = Math.atan2(dx, dz);
        moving = true;
      }

      // Soft separation between allies so squads read clearly
      for (const other of this.allies) {
        if (other === a || !other.alive) continue;
        const ox = a.pos.x - other.pos.x;
        const oz = a.pos.z - other.pos.z;
        const od = Math.hypot(ox, oz);
        if (od > 0.01 && od < 1.45) {
          a.pos.x += (ox / od) * (1.45 - od) * dt * 3.4;
          a.pos.z += (oz / od) * (1.45 - od) * dt * 3.4;
        }
      }

      this.resolveObstacleCollisions(a.pos, 0.52, a.pos.y, false);
      this.clampToJourney(a.pos, 1.4);
      a.pos.y = this.getGroundY(a.pos.x, a.pos.z, a.pos.y);
      a.rig.root.position.copy(a.pos);
      a.rig.root.rotation.y = a.yaw;

      // Animate walk stride + attack swing
      if (moving) {
        a.walkPhase += dt * 10.5;
        a.rig.leftLeg.rotation.x = Math.sin(a.walkPhase) * 0.52;
        a.rig.rightLeg.rotation.x = -Math.sin(a.walkPhase) * 0.52;
      } else {
        a.rig.leftLeg.rotation.x = THREE.MathUtils.damp(a.rig.leftLeg.rotation.x, 0, 10, dt);
        a.rig.rightLeg.rotation.x = THREE.MathUtils.damp(a.rig.rightLeg.rotation.x, 0, 10, dt);
      }
      if (a.attackAnim > 0) {
        a.rig.rightArm.rotation.x = -1.6 + (1 - a.attackAnim) * 2.1;
      } else {
        a.rig.rightArm.rotation.x = THREE.MathUtils.damp(a.rig.rightArm.rotation.x, moving ? Math.sin(a.walkPhase + 3.1) * 0.3 : -0.25, 9, dt);
      }

      // Billboard HP strip + passive damage check from close enemies
      a.rig.hpBarGroup.lookAt(this.camera.position);
      const hpPct = Math.max(0.01, a.hp / Math.max(1, a.maxHp));
      a.rig.hpBarFill.scale.x = hpPct;
      a.rig.hpBarFill.position.x = -(1 - hpPct) * 0.57;

      // Subtle slow trickle damage if overwhelmed so allies feel alive in mass battles
      for (const e of this.enemies) {
        if (e.aggro && e.staggerTimer <= 0 && Math.hypot(e.pos.x - a.pos.x, e.pos.z - a.pos.z) < 2.2 + e.radius) {
          const dps = (e.damage * 0.22) * (1 - tDef.armorBonus);
          a.hp -= dps * dt;
        }
      }
      if (a.hp <= 0) {
        a.alive = false;
        a.rig.root.visible = false;
        this.pushNotification('ALLY FALLEN', `${a.name} withdrew to regroup`, 'trap', 3.0);
      }
    }
  }

  private applyFormVisuals(): void {
    const isApoc = this.apocalypseActive;
    // Reference sheet palette: Sorrow = Amethyst Violet, Destruction = Blood Crimson, Apocalypse = Crimson-Magenta & Gold
    const hex = isApoc ? 0xf52855 : this.form === 'sorrow' ? 0xb47bff : 0xe6294b;
    const emissiveHex = isApoc ? 0xe61c46 : this.form === 'sorrow' ? 0x8f4de6 : 0xc81f3d;
    // Unmasked Sovereign always keeps iconic glowing crimson eyes!
    this.playerRig.eyeMat.color.setHex(0xe6294b);
    this.playerRig.eyeMat.emissive.setHex(0xc81f3d);
    this.playerRig.eyeMat.emissiveIntensity = isApoc ? 1.5 : 1.0;
    this.playerRig.bladeGlowMat.color.setHex(hex);
    this.playerRig.bladeGlowMat.emissive.setHex(emissiveHex);
    this.playerRig.bladeGlowMat.emissiveIntensity = isApoc ? 1.2 : 0.72;
    this.playerRig.auraMat.color.setHex(hex);
    this.playerRig.auraMat.opacity = isApoc ? 0.34 : 0.16;
    this.playerRig.apocalypseHalo.visible = isApoc;
    this.playerRig.apocalypseMask.visible = isApoc;
    for (const sg of this.playerRig.apocalypseSigils) {
      sg.visible = isApoc;
    }
    for (const w of this.playerRig.apocalypseWings) {
      w.visible = isApoc;
    }
    this.playerRig.guardWardMat.color.setHex(hex);
    if (this.playerLight) {
      this.playerLight.color.setHex(hex);
      this.playerLight.intensity = isApoc ? 4.2 : 2.6;
    }
    if (this.slashArcMesh) {
      (this.slashArcMesh.material as THREE.MeshBasicMaterial).color.setHex(hex);
    }
  }

  private setStealthVisual(active: boolean): void {
    this.playerRig.root.traverse((obj) => {
      if (!(obj instanceof THREE.Mesh)) return;
      const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
      mats.forEach((m) => {
        if (!m || m === this.playerRig.auraMat || m === this.playerRig.guardWardMat) return;
        if (m.userData._origOpacity === undefined) {
          m.userData._origOpacity = m.opacity;
          m.userData._origTrans = m.transparent;
        }
        if (active) {
          m.transparent = true;
          m.opacity = Math.min(m.userData._origOpacity, 0.24);
        } else {
          m.opacity = m.userData._origOpacity;
          m.transparent = m.userData._origTrans;
        }
      });
    });
  }

  private showBanner(
    text: string,
    subtext: string,
    tone: HudSnapshot['bannerTone'],
    duration = 2.6,
  ): void {
    this.bannerText = text;
    this.bannerSubtext = subtext;
    this.bannerTone = tone;
    this.bannerTimer = duration;
  }

  public triggerLightAttack(): void {
    if (this.mode !== 'playing' || this.battleEnded) return;
    if (this.dodgeTimer > 0.04 || this.bossIntroTimer > 0.25) return;
    if (this.attackTimer > 0.09) return;
    this.audio.unlock();

    // True Ranged Weapons fire glowing arrows, heavy bolts, or arcane orbs toward forward / nearest aim!
    if (this.weapon.isRanged) {
      const style = this.weapon.rangedStyle ?? 'bow';
      const speedBoost = (this.apocalypseActive ? 1.4 : 1.0) * this.weapon.speedMult;
      this.comboStep = this.comboResetTimer > 0 ? (this.comboStep + 1) % 3 : 0;
      this.comboResetTimer = 1.1;
      this.attackKind =
        style === 'crossbow' || style === 'repeater' || style === 'cannon' || style === 'pistols' || style === 'shotgun' || style === 'railgun' || style === 'organ'
          ? 'ranged_crossbow'
          : style === 'staff' || style === 'orb' || style === 'harp' || style === 'flamethrower' || style === 'prism' || style === 'swarm'
          ? 'ranged_staff'
          : 'ranged_bow';
      this.attackDuration =
        (style === 'cannon' || style === 'railgun' || style === 'organ'
          ? 0.56
          : style === 'greatbow'
          ? 0.52
          : style === 'shotgun'
          ? 0.46
          : style === 'crossbow'
          ? 0.42
          : style === 'javelin'
          ? 0.3
          : style === 'flamethrower' || style === 'prism' || style === 'swarm'
          ? 0.28
          : style === 'twinblades' || style === 'repeater' || style === 'pistols'
          ? 0.22
          : style === 'staff' || style === 'orb'
          ? 0.34
          : 0.32) / speedBoost;
      this.attackTimer = this.attackDuration;
      this.attackHitApplied = true;

      const aimYaw = this.findRangedAimYaw();
      this.playerYaw = aimYaw;
      const projColor =
        this.weapon.projectileColor ?? (this.form === 'sorrow' ? 0xb47bff : 0xe6294b);
      const speed =
        this.weapon.projectileSpeed ??
        (style === 'railgun' ? 62 : style === 'prism' ? 42 : style === 'greatbow' ? 38 : style === 'shotgun' ? 30 : style === 'javelin' ? 34 : style === 'twinblades' ? 32 : style === 'flamethrower' ? 20 : 26);
      const isCrit = Math.random() < this.stats.critChance + (this.getWeaponElementEffect(this.weapon).critBonus ?? 0);
      const styleMult = style === 'railgun' ? 1.8 : style === 'greatbow' ? 1.55 : style === 'organ' ? 1.35 : style === 'javelin' ? 1.2 : style === 'flamethrower' ? 0.92 : 1.0;
      const dmg =
        this.stats.baseDamage *
        styleMult *
        (this.form === 'destruction' ? 1.14 : 1.0) *
        (this.apocalypseActive ? 1.85 : 1.0) *
        (isCrit ? 1.6 : 1.0);
      if (style === 'shotgun') {
        [-0.24, -0.16, -0.08, 0, 0.08, 0.16, 0.24].forEach((off) => {
          this.firePlayerProjectile(aimYaw + off, dmg * 0.34, projColor, speed, 11, false, isCrit, isCrit ? 'crit' : 'normal');
        });
        this.shakeStrength = Math.max(this.shakeStrength, 0.32);
        this.spawnShockwave(this.playerPos.x + Math.sin(aimYaw) * 1.5, this.playerPos.z + Math.cos(aimYaw) * 1.5, projColor, 0.4, 3.6, 0.24);
      } else if (style === 'railgun') {
        this.firePlayerProjectile(aimYaw, dmg, projColor, speed, 52 * this.weapon.staggerMult, true, true, 'crit');
        this.shakeStrength = Math.max(this.shakeStrength, 0.36);
        this.spawnShockwave(this.playerPos.x + Math.sin(aimYaw) * 1.8, this.playerPos.z + Math.cos(aimYaw) * 1.8, projColor, 0.4, 4.4, 0.28);
      } else if (style === 'flamethrower') {
        [-0.22, -0.11, 0, 0.11, 0.22].forEach((off) => {
          this.firePlayerProjectile(aimYaw + off, dmg * 0.44, projColor, speed, 10, true, isCrit, 'crit');
        });
        this.spawnShockwave(this.playerPos.x + Math.sin(aimYaw) * 2.2, this.playerPos.z + Math.cos(aimYaw) * 2.2, projColor, 0.5, 4.4, 0.28);
        this.spawnBurst(this.playerPos.x + Math.sin(aimYaw) * 1.8, this.playerPos.y + 1.35, this.playerPos.z + Math.cos(aimYaw) * 1.8, 0xffaa33, 18, 7.6);
      } else if (style === 'twinblades') {
        [-0.08, 0.08].forEach((off) => {
          this.firePlayerProjectile(aimYaw + off, dmg * 0.72, projColor, speed, 18, true, isCrit, isCrit ? 'crit' : 'sorrow');
        });
        this.triggerSlashArc((this.comboStep % 2 === 0 ? -1 : 1) * 0.35, 1.05);
      } else if (style === 'spellsword') {
        this.firePlayerProjectile(aimYaw, dmg * 1.25, projColor, speed, 28 * this.weapon.staggerMult, true, isCrit, 'sorrow');
        this.triggerSlashArc((this.comboStep % 2 === 0 ? -1 : 1) * 0.42, 1.38);
      } else if (style === 'cards') {
        const count = this.weapon.projectileCount ?? 3;
        const isHoming = this.weapon.id === 'phantom_deck';
        const spread = isHoming ? 0.24 : 0.16;
        for (let i = 0; i < count; i++) {
          const off = (i - (count - 1) * 0.5) * spread;
          this.firePlayerProjectile(
            aimYaw + off,
            dmg * 0.72,
            projColor,
            speed,
            18 * this.weapon.staggerMult,
            !isHoming,
            isCrit,
            isCrit ? 'crit' : isHoming ? 'sorrow' : 'normal',
            isHoming ? 2.2 : 0,
            isHoming,
          );
        }
        this.spawnBurst(this.playerPos.x + Math.sin(aimYaw) * 1.1, this.playerPos.y + 1.45, this.playerPos.z + Math.cos(aimYaw) * 1.1, projColor, 8, 5.2);
      } else if (style === 'summon_swords') {
        const count = Math.max(3, this.weapon.projectileCount ?? 3);
        this.queueProjectileBurst(count, 0.085, (i) => {
          const off = (i - (count - 1) * 0.5) * 0.17;
          return {
            yaw: aimYaw + off,
            damage: dmg * 0.68,
            color: projColor,
            speed,
            stagger: 22 * this.weapon.staggerMult,
            piercing: false,
            crit: isCrit,
            tone: isCrit ? 'crit' : 'sorrow',
            homing: true,
            impale: true,
          };
        });
        this.spawnShockwave(this.playerPos.x, this.playerPos.z, projColor, 0.4, 3.8, 0.25);
      } else {
        const count = this.weapon.projectileCount ?? 1;
        const spreadStep = count > 1 ? 0.09 : 0;
        for (let i = 0; i < count; i++) {
          const yawOffset = (i - (count - 1) * 0.5) * spreadStep;
          this.firePlayerProjectile(
            aimYaw + yawOffset,
            dmg / Math.max(1, count * 0.65),
            projColor,
            speed,
            (style === 'greatbow' ? 36 : 16) * this.weapon.staggerMult,
            style === 'cannon' || style === 'harp' || style === 'chakram' || style === 'greatbow' || style === 'javelin',
            isCrit || style === 'greatbow',
            isCrit || style === 'greatbow' ? 'crit' : style === 'staff' || style === 'orb' || style === 'harp' ? 'sorrow' : 'normal',
            0,
            style === 'swarm',
          );
        }
      }
      this.audio.playRangedShot(style);
      if (style === 'cannon' || style === 'greatbow' || style === 'railgun') {
        this.shakeStrength = Math.max(this.shakeStrength, style === 'greatbow' ? 0.26 : 0.22);
        this.spawnShockwave(
          this.playerPos.x + Math.sin(aimYaw) * 1.4,
          this.playerPos.z + Math.cos(aimYaw) * 1.4,
          projColor,
          0.4,
          style === 'greatbow' ? 3.8 : 3.2,
          0.26,
        );
      } else if (style === 'harp' || style === 'orb') {
        this.spawnShockwave(this.playerPos.x, this.playerPos.z, projColor, 0.5, 4.0, 0.3);
      }
      this.spawnBurst(
        this.playerPos.x + Math.sin(aimYaw) * 1.1,
        this.playerPos.y + 1.45,
        this.playerPos.z + Math.cos(aimYaw) * 1.1,
        projColor,
        style === 'cannon' || style === 'greatbow' || style === 'flamethrower' ? 16 : 9,
        style === 'cannon' ? 6.4 : 4.4,
      );
      return;
    }

    const speedBoost = (this.apocalypseActive ? 1.52 : this.form === 'sorrow' ? 1.2 : 1.04) * this.weapon.speedMult;
    this.comboStep = this.comboResetTimer > 0 ? (this.comboStep + 1) % 4 : 0;
    this.comboResetTimer = 1.45;
    this.attackKind = 'light';
    const isFinisher = this.comboStep === 3;
    // Fast-paced hack-and-slash swing cadence
    this.attackDuration = (isFinisher ? 0.39 : this.comboStep === 2 ? 0.3 : 0.24) / speedBoost;
    this.attackTimer = this.attackDuration;
    this.attackHitApplied = false;

    const fwdX = Math.sin(this.playerYaw);
    const fwdZ = Math.cos(this.playerYaw);
    const lunge = isFinisher ? 17.5 : this.comboStep === 2 ? 12.8 : 9.8;
    this.playerVel.x = fwdX * lunge;
    this.playerVel.z = fwdZ * lunge;

    this.audio.playWeaponAttack(this.weapon.id, isFinisher || this.comboStep === 2);
    const arcTilt = this.comboStep === 0 ? -0.45 : this.comboStep === 1 ? 0.45 : this.comboStep === 2 ? 0.88 : 0;
    this.triggerSlashArc(arcTilt, 1.0 + this.comboStep * 0.16);
  }

  private getWeaponRmbLabel(w: WeaponDef): string {
    return getWeaponStrengths(w).rmbName;
  }

  public triggerHeavyAttack(): void {
    if (this.mode !== 'playing' || this.battleEnded) return;
    if (this.heavyCooldown > 0 || this.attackTimer > 0.15 || this.dodgeTimer > 0.08 || this.bossIntroTimer > 0.3) return;
    const cost = this.apocalypseActive ? 0 : this.stats.destructionCost;
    if (this.sorrow < cost) {
      this.combatLogEvent = 'Insufficient Sorrow';
      return;
    }
    this.audio.unlock();
    this.sorrow = Math.max(0, this.sorrow - cost);
    this.heavyCooldown = this.heavyMaxCd;
    const wid = this.weapon.id;
    const projColor =
      this.weapon.projectileColor ?? (this.form === 'sorrow' ? 0xb47bff : 0xe6294b);
    const apocMult = this.apocalypseActive ? 1.85 : 1.0;
    const rmbLabel = this.getWeaponRmbLabel(this.weapon);
    const radialHit = (
      cx: number,
      cz: number,
      radius: number,
      dmgMult: number,
      stagger: number,
      tone: FloatingDamageNumber['tone'],
      breakShield = true,
      pullForce = 0,
      pushForce = 0,
      slowSec = 0,
    ): number => {
      let hits = 0;
      for (let i = this.enemies.length - 1; i >= 0; i--) {
        const e = this.enemies[i];
        const dx = e.pos.x - cx;
        const dz = e.pos.z - cz;
        const d = Math.hypot(dx, dz);
        if (d <= radius + e.radius) {
          if (breakShield && e.shieldActive) {
            e.shieldActive = false;
            e.shieldTimer = 4.2;
          }
          if (slowSec > 0) e.slowTimer = Math.max(e.slowTimer ?? 0, slowSec);
          if (pullForce > 0 && d > 0.25) {
            e.vel.addScaledVector(new THREE.Vector3(-dx / d, 0, -dz / d), e.kind === 'boss' ? pullForce * 0.35 : pullForce);
          }
          if (pushForce > 0 && d > 0.25) {
            e.vel.addScaledVector(new THREE.Vector3(dx / d, 0, dz / d), e.kind === 'boss' ? pushForce * 0.35 : pushForce);
          }
          if (this.stealthTimer > 0 && hits === 0) {
            this.stealthTimer = 0;
            this.setStealthVisual(false);
            const execCap = e.kind === 'boss' ? Math.round(e.maxHp * 0.2) : Math.max(e.maxHp, e.hp);
            this.damageEnemy(e, execCap, 999, true, 'execute');
            this.pushNotification(
              e.kind === 'boss' ? 'SHADOW STRIKE (BOSS)' : 'SHADOW EXECUTION',
              e.kind === 'boss' ? `${e.name} · 20% Max HP` : `${e.name} · 100% Max HP`,
              'execute',
              3.4,
            );
          } else {
            this.damageEnemy(e, this.stats.baseDamage * dmgMult * apocMult, stagger, true, tone);
          }
          hits++;
        }
      }
      return hits;
    };
    const dashForward = (dist: number, pad = 1.45) => {
      const y = this.findRangedAimYaw();
      this.playerYaw = y;
      this.playerPos.x += Math.sin(y) * dist;
      this.playerPos.z += Math.cos(y) * dist;
      this.clampToJourney(this.playerPos, pad);
      return y;
    };
    const healSelf = (pct: number) => {
      const heal = Math.max(8, Math.round(this.stats.maxHp * pct));
      this.hp = Math.min(this.stats.maxHp, this.hp + heal);
      this.spawnDamageNumber(this.playerPos, `+${heal}`, 'sorrow');
      return heal;
    };

    // EXHAUSTIVE 58-WEAPON UNIQUE RMB SKILLS — zero generic fallback!
    switch (wid) {
      case 'griefbringer': {
        this.attackKind = 'weapon_lunge';
        this.attackDuration = 0.5;
        this.attackTimer = 0.5;
        this.attackHitApplied = true;
        const y = dashForward(3.2);
        this.audio.playWeaponAttack(wid, true);
        this.triggerSlashArc(0.28, 1.9);
        this.firePlayerProjectile(y - 0.14, this.stats.baseDamage * 1.65 * apocMult, 0xb47bff, 34, 34, true, true, 'sorrow');
        this.firePlayerProjectile(y + 0.14, this.stats.baseDamage * 1.65 * apocMult, 0xe6294b, 34, 34, true, true, 'crit');
        this.spawnVfxObject('sigil', this.playerPos.x, 0.08, this.playerPos.z, 0xb47bff, 0.65, 4.2);
        this.spawnShockwave(this.playerPos.x, this.playerPos.z, 0xe6294b, 0.6, 8.8, 0.44);
        const h = radialHit(this.playerPos.x, this.playerPos.z, 8.4, 2.35, 86, 'execute', true);
        if (h > 0) healSelf(0.06);
        this.shakeStrength = Math.max(this.shakeStrength, 0.52);
        this.combatLogEvent = `${rmbLabel} · Twin Sorrow-Ruin Wave`;
        return;
      }
      case 'ashfangs': {
        this.attackKind = 'weapon_lunge';
        this.attackDuration = 0.36;
        this.attackTimer = 0.36;
        this.attackHitApplied = true;
        dashForward(6.4);
        this.audio.playWeaponAttack(wid, true);
        this.triggerSlashArc(-0.55, 1.45);
        this.triggerSlashArc(0.55, 1.45);
        this.spawnBurst(this.playerPos.x, 1.35, this.playerPos.z, 0xe6294b, 26, 9.8);
        const h = radialHit(this.playerPos.x, this.playerPos.z, 6.2, 2.3, 56, 'crit', true);
        if (h > 0) healSelf(0.05);
        this.shakeStrength = Math.max(this.shakeStrength, 0.4);
        this.combatLogEvent = `${rmbLabel} · Arterial Cross`;
        return;
      }
      case 'ruinbreaker': {
        this.attackKind = 'weapon_slam';
        this.attackDuration = 0.58;
        this.attackTimer = 0.58;
        this.attackHitApplied = true;
        const tp = this.getAbilityTargetPoint(8.5);
        this.playerPos.x = tp.x;
        this.playerPos.z = tp.z;
        this.clampToJourney(this.playerPos, 1.5);
        this.audio.playCataclysmLeap();
        this.spawnVfxObject('pillar', this.playerPos.x, 0, this.playerPos.z, 0xff5a26, 0.72, 1.65);
        this.spawnShockwave(this.playerPos.x, this.playerPos.z, 0xff5a26, 0.7, 10.6, 0.5);
        radialHit(this.playerPos.x, this.playerPos.z, 9.8, 2.7, 118, 'burn', true, 0, 8);
        this.shakeStrength = Math.max(this.shakeStrength, 0.72);
        this.combatLogEvent = `${rmbLabel} · Shield Split`;
        return;
      }
      case 'mourning_edge': {
        this.attackKind = 'weapon_cyclone';
        this.attackDuration = 0.54;
        this.attackTimer = 0.54;
        this.attackHitApplied = true;
        this.audio.playSorrowDrain();
        this.triggerSlashArc(0, 1.95);
        this.spawnShockwave(this.playerPos.x, this.playerPos.z, 0xb47bff, 12.2, 1.1, 0.5);
        this.spawnVfxObject('sigil', this.playerPos.x, 0.08, this.playerPos.z, 0x9f64ff, 0.75, 4.6);
        const h = radialHit(this.playerPos.x, this.playerPos.z, 11.4, 2.2, 74, 'sorrow', true, 16, 0, 2.0);
        if (h > 0) {
          healSelf(0.06);
          this.sorrow = Math.min(this.stats.maxSorrow, this.sorrow + h * 10);
        }
        this.shakeStrength = Math.max(this.shakeStrength, 0.48);
        this.combatLogEvent = `${rmbLabel} · Vacuum Reap`;
        return;
      }
      case 'cataclysm_maul': {
        this.attackKind = 'weapon_slam';
        this.attackDuration = 0.66;
        this.attackTimer = 0.66;
        this.attackHitApplied = true;
        const tp = this.getAbilityTargetPoint(10);
        this.playerPos.x = tp.x;
        this.playerPos.z = tp.z;
        this.clampToJourney(this.playerPos, 1.5);
        this.audio.playCataclysmLeap();
        this.spawnShockwave(tp.x, tp.z, 0xff5a26, 0.8, 12.4, 0.56);
        this.spawnShockwave(tp.x, tp.z, 0xf5be58, 0.5, 8.4, 0.42);
        this.spawnVfxObject('pillar', tp.x, 0, tp.z, 0xff7b39, 0.75, 2.0);
        this.spawnBurst(tp.x, 0.8, tp.z, 0xff7b39, 38, 11.6);
        radialHit(tp.x, tp.z, 11.2, 2.85, 132, 'execute', true, 0, 10);
        this.shakeStrength = Math.max(this.shakeStrength, 0.82);
        this.combatLogEvent = `${rmbLabel} · Double Quake`;
        return;
      }
      case 'hollow_fists': {
        this.attackKind = 'weapon_lunge';
        this.attackDuration = 0.4;
        this.attackTimer = 0.4;
        this.attackHitApplied = true;
        dashForward(6.2);
        this.audio.playWeaponAttack(wid, true);
        this.spawnVfxObject('bolt', this.playerPos.x, 0, this.playerPos.z, 0xffe066, 0.55, 1.6);
        this.spawnShockwave(this.playerPos.x, this.playerPos.z, 0xffe066, 0.6, 8.4, 0.4);
        radialHit(this.playerPos.x, this.playerPos.z, 7.6, 2.4, 96, 'shock', true, 0, 10);
        this.shakeStrength = Math.max(this.shakeStrength, 0.52);
        this.combatLogEvent = `${rmbLabel} · Thunder Uppercut`;
        return;
      }
      case 'thronepiercer': {
        this.attackKind = 'weapon_lunge';
        this.attackDuration = 0.46;
        this.attackTimer = 0.46;
        this.attackHitApplied = true;
        const y = dashForward(7.2);
        this.audio.playWeaponAttack(wid, true);
        this.firePlayerProjectile(y, this.stats.baseDamage * 2.1 * apocMult, 0xf5be58, 52, 82, true, true, 'crit');
        this.spawnVfxObject('pillar', this.playerPos.x, 0, this.playerPos.z, 0xf5be58, 0.65, 1.45);
        this.spawnShockwave(this.playerPos.x, this.playerPos.z, 0xf5be58, 0.5, 7.8, 0.38);
        radialHit(this.playerPos.x, this.playerPos.z, 7.2, 2.45, 92, 'execute', true);
        this.shakeStrength = Math.max(this.shakeStrength, 0.5);
        this.combatLogEvent = `${rmbLabel} · Royal Skewer`;
        return;
      }
      case 'soul_katana': {
        this.attackKind = 'weapon_lunge';
        this.attackDuration = 0.34;
        this.attackTimer = 0.34;
        this.attackHitApplied = true;
        const startX = this.playerPos.x;
        const startZ = this.playerPos.z;
        const y = dashForward(9.0);
        const midX = (startX + this.playerPos.x) * 0.5;
        const midZ = (startZ + this.playerPos.z) * 0.5;
        this.audio.playWeaponAttack(wid, true);
        this.triggerSlashArc(0.2, 1.72);
        this.spawnVfxObject('spire', midX, 0, midZ, 0x9ef0e8, 0.65, 1.3);
        this.firePlayerProjectile(y, this.stats.baseDamage * 1.65 * apocMult, 0x9ef0e8, 58, 48, true, true, 'crit');
        radialHit(midX, midZ, 5.8, 1.5, 48, 'crit', true);
        radialHit(this.playerPos.x, this.playerPos.z, 6.2, 2.25, 68, 'execute', true);
        this.shakeStrength = Math.max(this.shakeStrength, 0.44);
        this.combatLogEvent = `${rmbLabel} · Blink Sever`;
        return;
      }
      case 'plague_halberd': {
        this.attackKind = 'weapon_cyclone';
        this.attackDuration = 0.52;
        this.attackTimer = 0.52;
        this.attackHitApplied = true;
        this.audio.playWeaponAttack(wid, true);
        this.triggerSlashArc(0.1, 1.85);
        this.spawnShockwave(this.playerPos.x, this.playerPos.z, 0x72e864, 0.7, 10.6, 0.48);
        this.spawnBurst(this.playerPos.x, 1.3, this.playerPos.z, 0x72e864, 30, 8.8);
        const h = radialHit(this.playerPos.x, this.playerPos.z, 10.2, 2.3, 76, 'poison', true, 0, 0, 2.4);
        if (h > 0) healSelf(0.05);
        this.shakeStrength = Math.max(this.shakeStrength, 0.46);
        this.combatLogEvent = `${rmbLabel} · Venom Gale`;
        return;
      }
      case 'chain_whip': {
        this.attackKind = 'weapon_cyclone';
        this.attackDuration = 0.54;
        this.attackTimer = 0.54;
        this.attackHitApplied = true;
        this.audio.playWailingChains();
        this.spawnShockwave(this.playerPos.x, this.playerPos.z, 0x4fc46d, 13.0, 1.1, 0.48);
        this.spawnVfxObject('sigil', this.playerPos.x, 0.08, this.playerPos.z, 0x4fc46d, 0.75, 4.4);
        const h = radialHit(this.playerPos.x, this.playerPos.z, 12.8, 1.98, 92, 'poison', true, 18, 0, 3.0);
        this.combatLogEvent = `${rmbLabel} · ${h} Fettered`;
        return;
      }
      case 'dusk_claymore': {
        this.attackKind = 'weapon_lunge';
        this.attackDuration = 0.52;
        this.attackTimer = 0.52;
        this.attackHitApplied = true;
        const y = dashForward(3.6);
        this.audio.playWeaponAttack(wid, true);
        this.triggerSlashArc(0.32, 1.85);
        this.firePlayerProjectile(y, this.stats.baseDamage * 1.95 * apocMult, 0xb47bff, 36, 48, true, true, 'sorrow');
        this.spawnVfxObject('ring', this.playerPos.x + Math.sin(y) * 3.0, 1.35, this.playerPos.z + Math.cos(y) * 3.0, 0x9f64ff, 0.55, 2.2);
        radialHit(this.playerPos.x + Math.sin(y) * 3.0, this.playerPos.z + Math.cos(y) * 3.0, 7.6, 2.35, 86, 'crit', true);
        this.combatLogEvent = `${rmbLabel} · Dusk Resonance`;
        return;
      }
      case 'cinder_cleaver': {
        this.attackKind = 'weapon_slam';
        this.attackDuration = 0.56;
        this.attackTimer = 0.56;
        this.attackHitApplied = true;
        const y = this.findRangedAimYaw();
        this.playerYaw = y;
        this.audio.playCataclysmLeap();
        [-0.28, 0, 0.28].forEach((o) =>
          this.firePlayerProjectile(y + o, this.stats.baseDamage * 1.48 * apocMult, 0xff6224, 34, 42, true, true, 'burn'),
        );
        this.spawnShockwave(this.playerPos.x, this.playerPos.z, 0xff6224, 0.7, 9.2, 0.45);
        radialHit(this.playerPos.x, this.playerPos.z, 8.4, 2.4, 94, 'burn', true);
        this.shakeStrength = Math.max(this.shakeStrength, 0.62);
        this.combatLogEvent = `${rmbLabel} · Tri-Flame Rupture`;
        return;
      }
      case 'seraph_rapier': {
        this.attackKind = 'weapon_lunge';
        this.attackDuration = 0.42;
        this.attackTimer = 0.42;
        this.attackHitApplied = true;
        const y = dashForward(6.0);
        this.audio.playWeaponAttack(wid, true);
        for (let i = -2; i <= 2; i++) {
          this.firePlayerProjectile(y + i * 0.08, this.stats.baseDamage * 0.88 * apocMult, 0xf5be58, 52, 24, true, true, 'crit');
        }
        this.spawnVfxObject('pillar', this.playerPos.x, 0, this.playerPos.z, 0xf5be58, 0.5, 1.2);
        const h = radialHit(this.playerPos.x, this.playerPos.z, 6.8, 2.35, 68, 'crit', true);
        if (h > 0) healSelf(0.05);
        this.combatLogEvent = `${rmbLabel} · 5-Thrust Smite`;
        return;
      }
      case 'eclipse_bow': {
        this.attackKind = 'ranged_bow';
        this.attackDuration = 0.48;
        this.attackTimer = 0.48;
        this.attackHitApplied = true;
        const y = this.findRangedAimYaw();
        this.playerYaw = y;
        for (let i = -3; i <= 3; i++) {
          this.firePlayerProjectile(y + i * 0.13, this.stats.baseDamage * 1.18 * apocMult, projColor, 46, 30, true, true, 'sorrow');
        }
        this.spawnShockwave(this.playerPos.x, this.playerPos.z, projColor, 0.5, 6.2, 0.34);
        this.audio.playRangedShot('bow');
        this.combatLogEvent = `${rmbLabel} · 7-Arrow Eclipse`;
        return;
      }
      case 'obsidian_arbalest': {
        this.attackKind = 'ranged_crossbow';
        this.attackDuration = 0.5;
        this.attackTimer = 0.5;
        this.attackHitApplied = true;
        const y = this.findRangedAimYaw();
        this.playerYaw = y;
        [-0.14, 0, 0.14].forEach((o) =>
          this.firePlayerProjectile(y + o, this.stats.baseDamage * 1.9 * apocMult, 0xff5a26, 48, 62, true, true, 'burn'),
        );
        this.spawnShockwave(this.playerPos.x + Math.sin(y) * 1.6, this.playerPos.z + Math.cos(y) * 1.6, 0xff5a26, 0.5, 5.2, 0.3);
        this.audio.playRangedShot('crossbow');
        this.shakeStrength = Math.max(this.shakeStrength, 0.44);
        this.combatLogEvent = `${rmbLabel} · Explosive Siege Trio`;
        return;
      }
      case 'abyssal_scepter': {
        this.attackKind = 'weapon_nova';
        this.attackDuration = 0.54;
        this.attackTimer = 0.54;
        this.attackHitApplied = true;
        const tp = this.getAbilityTargetPoint(19);
        this.playerYaw = Math.atan2(tp.x - this.playerPos.x, tp.z - this.playerPos.z);
        this.audio.playRangedShot('staff');
        this.audio.playShockwave();
        this.spawnVfxObject('sigil', tp.x, 0.08, tp.z, 0xb47bff, 0.85, 4.8);
        this.spawnShockwave(tp.x, tp.z, 0xb47bff, 11.4, 1.0, 0.54);
        const h = radialHit(tp.x, tp.z, 10.6, 2.35, 72, 'sorrow', true, 16, 0, 2.6);
        if (h > 0) healSelf(0.05);
        this.combatLogEvent = `${rmbLabel} · Gravity Implosion`;
        return;
      }
      case 'phantom_chakram': {
        this.attackKind = 'weapon_cyclone';
        this.attackDuration = 0.46;
        this.attackTimer = 0.46;
        this.attackHitApplied = true;
        const y = this.findRangedAimYaw();
        this.playerYaw = y;
        [-0.32, 0.32].forEach((o) =>
          this.firePlayerProjectile(y + o, this.stats.baseDamage * 1.55 * apocMult, 0x7fd8ff, 38, 34, true, true, 'ice', 3.4),
        );
        this.spawnShockwave(this.playerPos.x, this.playerPos.z, 0x7fd8ff, 0.5, 6.8, 0.34);
        this.audio.playRangedShot('chakram');
        this.combatLogEvent = `${rmbLabel} · Frost Boomerangs`;
        return;
      }
      case 'ashen_handcannon': {
        this.attackKind = 'ranged_deadeye';
        this.attackDuration = 0.54;
        this.attackTimer = 0.54;
        this.attackHitApplied = true;
        const tp = this.getAbilityTargetPoint(22);
        this.playerYaw = Math.atan2(tp.x - this.playerPos.x, tp.z - this.playerPos.z);
        this.audio.playRangedShot('cannon');
        this.audio.playShockwave();
        this.spawnShockwave(tp.x, tp.z, 0xff5a26, 0.8, 10.8, 0.48);
        this.spawnVfxObject('pillar', tp.x, 0, tp.z, 0xff6e2a, 0.55, 1.5);
        this.spawnBurst(tp.x, 1.2, tp.z, 0xff6e2a, 34, 11.4);
        radialHit(tp.x, tp.z, 9.6, 2.65, 105, 'burn', true, 0, 14);
        this.shakeStrength = Math.max(this.shakeStrength, 0.68);
        this.combatLogEvent = `${rmbLabel} · Siege Slug`;
        return;
      }
      case 'requiem_harp': {
        this.attackKind = 'ranged_staff';
        this.attackDuration = 0.48;
        this.attackTimer = 0.48;
        this.attackHitApplied = true;
        const y = this.findRangedAimYaw();
        this.playerYaw = y;
        [-0.28, -0.14, 0, 0.14, 0.28].forEach((o) =>
          this.firePlayerProjectile(y + o, this.stats.baseDamage * 1.18 * apocMult, 0xf5be58, 36, 28, true, true, 'sorrow'),
        );
        this.spawnShockwave(this.playerPos.x, this.playerPos.z, 0xf5be58, 0.6, 8.0, 0.42);
        healSelf(0.08);
        this.audio.playRangedShot('harp');
        this.combatLogEvent = `${rmbLabel} · Harmonic Mend`;
        return;
      }
      case 'iron_glaive': {
        this.attackKind = 'weapon_cyclone';
        this.attackDuration = 0.48;
        this.attackTimer = 0.48;
        this.attackHitApplied = true;
        const y = dashForward(4.4);
        this.audio.playWeaponAttack(wid, true);
        this.triggerSlashArc(0, 1.85);
        [-0.22, 0, 0.22].forEach((o) =>
          this.firePlayerProjectile(y + o, this.stats.baseDamage * 1.35 * apocMult, 0x9ef0e8, 40, 32, true, true, 'crit'),
        );
        radialHit(this.playerPos.x, this.playerPos.z, 8.8, 2.15, 76, 'crit', true);
        this.combatLogEvent = `${rmbLabel} · Whirlwind Crescents`;
        return;
      }
      case 'eclipse_twinaxes': {
        this.attackKind = 'weapon_lunge';
        this.attackDuration = 0.46;
        this.attackTimer = 0.46;
        this.attackHitApplied = true;
        dashForward(5.8);
        this.audio.playWeaponAttack(wid, true);
        this.triggerSlashArc(-0.6, 1.65);
        this.triggerSlashArc(0.6, 1.65);
        this.spawnBurst(this.playerPos.x, 1.3, this.playerPos.z, 0xe6294b, 30, 9.6);
        const h = radialHit(this.playerPos.x, this.playerPos.z, 8.2, 2.55, 86, 'execute', true);
        if (h > 0) healSelf(0.05);
        this.shakeStrength = Math.max(this.shakeStrength, 0.54);
        this.combatLogEvent = `${rmbLabel} · Crimson X-Chop`;
        return;
      }
      case 'starfall_lance': {
        this.attackKind = 'weapon_lunge';
        this.attackDuration = 0.5;
        this.attackTimer = 0.5;
        this.attackHitApplied = true;
        const startX = this.playerPos.x;
        const startZ = this.playerPos.z;
        const y = dashForward(8.8);
        this.audio.playWeaponAttack(wid, true);
        this.firePlayerProjectile(y, this.stats.baseDamage * 2.0 * apocMult, 0xf5be58, 56, 90, true, true, 'crit');
        this.spawnShockwave(this.playerPos.x, this.playerPos.z, 0xf5be58, 0.7, 9.2, 0.44);
        radialHit((startX + this.playerPos.x) * 0.5, (startZ + this.playerPos.z) * 0.5, 6.2, 1.55, 60, 'crit', true);
        radialHit(this.playerPos.x, this.playerPos.z, 8.0, 2.5, 108, 'execute', true);
        this.shakeStrength = Math.max(this.shakeStrength, 0.6);
        this.combatLogEvent = `${rmbLabel} · Impaling Charge`;
        return;
      }
      case 'blood_crossbow': {
        this.attackKind = 'ranged_crossbow';
        this.attackDuration = 0.44;
        this.attackTimer = 0.44;
        this.attackHitApplied = true;
        const y = this.findRangedAimYaw();
        this.playerYaw = y;
        [-0.25, -0.15, -0.05, 0.05, 0.15, 0.25].forEach((o) =>
          this.firePlayerProjectile(y + o, this.stats.baseDamage * 0.96 * apocMult, 0xe6294b, 48, 22, false, true, 'crit'),
        );
        healSelf(0.04);
        this.audio.playRangedShot('repeater');
        this.combatLogEvent = `${rmbLabel} · 6-Bolt Hemorrhage`;
        return;
      }
      case 'storm_orb': {
        this.attackKind = 'weapon_nova';
        this.attackDuration = 0.52;
        this.attackTimer = 0.52;
        this.attackHitApplied = true;
        const tp = this.getAbilityTargetPoint(20);
        this.playerYaw = Math.atan2(tp.x - this.playerPos.x, tp.z - this.playerPos.z);
        this.audio.playRangedShot('orb');
        this.spawnVfxObject('bolt', tp.x, 0, tp.z, 0xffe066, 0.62, 1.9);
        for (let k = 0; k < 3; k++) {
          const a = (k / 3) * Math.PI * 2;
          this.spawnVfxObject('bolt', tp.x + Math.cos(a) * 3.4, 0, tp.z + Math.sin(a) * 3.4, 0x7fd8ff, 0.5, 1.4);
        }
        this.spawnShockwave(tp.x, tp.z, 0xffe066, 0.7, 11.4, 0.5);
        radialHit(tp.x, tp.z, 10.8, 2.45, 90, 'shock', true);
        this.shakeStrength = Math.max(this.shakeStrength, 0.58);
        this.combatLogEvent = `${rmbLabel} · Forked Voltage`;
        return;
      }
      case 'soul_flintlock': {
        this.attackKind = 'ranged_deadeye';
        this.attackDuration = 0.52;
        this.attackTimer = 0.52;
        this.attackHitApplied = true;
        const targets = this.enemies
          .filter((e) => Math.hypot(e.pos.x - this.playerPos.x, e.pos.z - this.playerPos.z) <= 28)
          .slice(0, 8);
        if (targets.length > 0) {
          for (const t of targets) {
            const y = Math.atan2(t.pos.x - this.playerPos.x, t.pos.z - this.playerPos.z);
            this.firePlayerProjectile(y - 0.05, this.stats.baseDamage * 1.15 * apocMult, projColor, 48, 22, false, true, 'crit', 0, true);
            this.firePlayerProjectile(y + 0.05, this.stats.baseDamage * 0.95 * apocMult, 0xffd268, 46, 18, false, true, 'crit', 0, true);
          }
          this.playerYaw = Math.atan2(targets[0].pos.x - this.playerPos.x, targets[0].pos.z - this.playerPos.z);
        } else {
          const y = this.findRangedAimYaw();
          [-0.14, 0, 0.14].forEach((o) =>
            this.firePlayerProjectile(y + o, this.stats.baseDamage * 1.15 * apocMult, projColor, 48, 20, true, true, 'crit'),
          );
        }
        this.audio.playRangedShot('pistols');
        this.spawnShockwave(this.playerPos.x, this.playerPos.z, projColor, 0.5, 6.2, 0.34);
        this.shakeStrength = Math.max(this.shakeStrength, 0.3);
        this.combatLogEvent = `${rmbLabel} · ${Math.max(1, targets.length)} Locked`;
        return;
      }
      case 'nightmare_claws': {
        this.attackKind = 'weapon_lunge';
        this.attackDuration = 0.4;
        this.attackTimer = 0.4;
        this.attackHitApplied = true;
        const y = dashForward(6.8);
        this.audio.playWeaponAttack(wid, true);
        this.triggerSlashArc(0.5, 1.55);
        [-0.2, 0, 0.2].forEach((o) =>
          this.firePlayerProjectile(y + o, this.stats.baseDamage * 1.1 * apocMult, 0xe6294b, 38, 26, true, true, 'crit'),
        );
        const h = radialHit(this.playerPos.x, this.playerPos.z, 6.8, 2.35, 64, 'crit', true);
        if (h > 0) healSelf(0.06);
        this.combatLogEvent = `${rmbLabel} · Triple Talon Rend`;
        return;
      }
      case 'seraph_fan': {
        this.attackKind = 'weapon_cyclone';
        this.attackDuration = 0.44;
        this.attackTimer = 0.44;
        this.attackHitApplied = true;
        const y = this.findRangedAimYaw();
        this.playerYaw = y;
        this.audio.playRangedShot('twinblades');
        [-0.24, 0, 0.24].forEach((o) =>
          this.firePlayerProjectile(y + o, this.stats.baseDamage * 1.38 * apocMult, 0x9ef0e8, 42, 34, true, true, 'crit'),
        );
        this.spawnShockwave(this.playerPos.x, this.playerPos.z, 0x9ef0e8, 0.6, 8.8, 0.36);
        radialHit(this.playerPos.x, this.playerPos.z, 8.4, 1.95, 58, 'crit', true, 0, 12);
        this.combatLogEvent = `${rmbLabel} · Zephyr Push`;
        return;
      }
      case 'blight_censer': {
        this.attackKind = 'weapon_slam';
        this.attackDuration = 0.56;
        this.attackTimer = 0.56;
        this.attackHitApplied = true;
        this.audio.playShockwave();
        for (let k = 0; k < 4; k++) {
          this.firePlayerProjectile((k / 4) * Math.PI * 2 + this.playerYaw, this.stats.baseDamage * 1.15 * apocMult, 0x72e864, 28, 30, true, false, 'poison', 3.2);
        }
        this.spawnShockwave(this.playerPos.x, this.playerPos.z, 0x72e864, 0.7, 10.2, 0.48);
        const h = radialHit(this.playerPos.x, this.playerPos.z, 9.6, 2.45, 110, 'poison', true, 0, 0, 3.0);
        if (h > 0) healSelf(0.05);
        this.shakeStrength = Math.max(this.shakeStrength, 0.62);
        this.combatLogEvent = `${rmbLabel} · Plague Incense`;
        return;
      }
      case 'void_kusarigama': {
        this.attackKind = 'weapon_cyclone';
        this.attackDuration = 0.5;
        this.attackTimer = 0.5;
        this.attackHitApplied = true;
        const tp = this.getAbilityTargetPoint(14);
        this.audio.playWailingChains();
        this.spawnShockwave(tp.x, tp.z, 0x9f64ff, 9.5, 1.0, 0.42);
        this.spawnShockwave(this.playerPos.x, this.playerPos.z, 0x4fc46d, 0.5, 7.6, 0.38);
        const h1 = radialHit(tp.x, tp.z, 9.0, 1.45, 64, 'sorrow', true, 20, 0, 2.6);
        const h2 = radialHit(this.playerPos.x, this.playerPos.z, 7.8, 1.95, 72, 'execute', true);
        if (h1 + h2 > 0) healSelf(0.04);
        this.combatLogEvent = `${rmbLabel} · Hook & Reap`;
        return;
      }
      case 'spine_greatbow': {
        this.attackKind = 'ranged_bow';
        this.attackDuration = 0.54;
        this.attackTimer = 0.54;
        this.attackHitApplied = true;
        const y = this.findRangedAimYaw();
        this.playerYaw = y;
        this.firePlayerProjectile(y, this.stats.baseDamage * 3.15 * apocMult, 0x4fc46d, 58, 108, true, true, 'poison', 3.5);
        this.spawnShockwave(this.playerPos.x + Math.sin(y) * 1.5, this.playerPos.z + Math.cos(y) * 1.5, 0x4fc46d, 0.4, 5.2, 0.32);
        this.audio.playRangedShot('greatbow');
        this.shakeStrength = Math.max(this.shakeStrength, 0.48);
        this.combatLogEvent = `${rmbLabel} · Bone Skewer`;
        return;
      }
      case 'solar_javelin': {
        this.attackKind = 'weapon_nova';
        this.attackDuration = 0.52;
        this.attackTimer = 0.52;
        this.attackHitApplied = true;
        const tp = this.getAbilityTargetPoint(22);
        this.playerYaw = Math.atan2(tp.x - this.playerPos.x, tp.z - this.playerPos.z);
        this.audio.playRangedShot('javelin');
        for (let k = 0; k < 3; k++) {
          const ox = (k - 1) * 2.2;
          this.spawnVfxObject('bolt', tp.x + ox, 0, tp.z, 0xf5be58, 0.6, 1.7);
        }
        this.spawnShockwave(tp.x, tp.z, 0xf5be58, 0.7, 10.2, 0.48);
        radialHit(tp.x, tp.z, 9.4, 2.5, 92, 'crit', true);
        this.shakeStrength = Math.max(this.shakeStrength, 0.58);
        this.combatLogEvent = `${rmbLabel} · Golden Spearfall`;
        return;
      }
      case 'blood_scythe': {
        this.attackKind = 'weapon_cyclone';
        this.attackDuration = 0.56;
        this.attackTimer = 0.56;
        this.attackHitApplied = true;
        this.audio.playWeaponAttack(wid, true);
        this.triggerSlashArc(0, 1.88);
        this.spawnShockwave(this.playerPos.x, this.playerPos.z, 0xe6294b, 0.8, 10.8, 0.48);
        const h = radialHit(this.playerPos.x, this.playerPos.z, 10.2, 2.48, 76, 'execute', true);
        if (h > 0) healSelf(0.1);
        this.shakeStrength = Math.max(this.shakeStrength, 0.56);
        this.combatLogEvent = `${rmbLabel} · 10% Life Harvest`;
        return;
      }
      case 'iron_tonfa': {
        this.attackKind = 'weapon_lunge';
        this.attackDuration = 0.38;
        this.attackTimer = 0.38;
        this.attackHitApplied = true;
        dashForward(5.4);
        this.audio.playWeaponAttack(wid, true);
        this.spawnVfxObject('ring', this.playerPos.x, 1.35, this.playerPos.z, 0xffe066, 0.44, 2.1);
        this.spawnShockwave(this.playerPos.x, this.playerPos.z, 0xffe066, 0.5, 7.6, 0.36);
        radialHit(this.playerPos.x, this.playerPos.z, 7.0, 2.25, 118, 'shock', true, 0, 8);
        this.shakeStrength = Math.max(this.shakeStrength, 0.48);
        this.combatLogEvent = `${rmbLabel} · Shock Ram`;
        return;
      }
      case 'eclipse_trident': {
        this.attackKind = 'weapon_lunge';
        this.attackDuration = 0.48;
        this.attackTimer = 0.48;
        this.attackHitApplied = true;
        const y = dashForward(4.2);
        this.audio.playWeaponAttack(wid, true);
        [-0.2, 0, 0.2].forEach((o) =>
          this.firePlayerProjectile(y + o, this.stats.baseDamage * 1.48 * apocMult, 0x7fd8ff, 38, 42, true, true, 'ice', 3.4),
        );
        this.spawnShockwave(this.playerPos.x, this.playerPos.z, 0x7fd8ff, 0.6, 8.2, 0.4);
        radialHit(this.playerPos.x, this.playerPos.z, 7.4, 2.1, 82, 'ice', true, 0, 10, 3.0);
        this.combatLogEvent = `${rmbLabel} · Frost Trident`;
        return;
      }
      case 'cinder_brazier': {
        this.attackKind = 'ranged_staff';
        this.attackDuration = 0.48;
        this.attackTimer = 0.48;
        this.attackHitApplied = true;
        const y = this.findRangedAimYaw();
        this.playerYaw = y;
        for (let i = -4; i <= 4; i++) {
          this.firePlayerProjectile(y + i * 0.11, this.stats.baseDamage * 0.85 * apocMult, 0xff6224, 28, 18, true, i % 2 === 0, 'burn');
        }
        this.spawnShockwave(this.playerPos.x + Math.sin(y) * 2.4, this.playerPos.z + Math.cos(y) * 2.4, 0xff6224, 0.6, 7.4, 0.4);
        this.audio.playRangedShot('flamethrower');
        this.combatLogEvent = `${rmbLabel} · 9-Ember Cone`;
        return;
      }
      case 'astral_blades': {
        this.attackKind = 'weapon_cyclone';
        this.attackDuration = 0.44;
        this.attackTimer = 0.44;
        this.attackHitApplied = true;
        const y = this.findRangedAimYaw();
        this.playerYaw = y;
        [-0.42, -0.14, 0.14, 0.42].forEach((o) =>
          this.firePlayerProjectile(y + o, this.stats.baseDamage * 1.28 * apocMult, 0xb47bff, 40, 26, true, true, 'crit'),
        );
        this.spawnShockwave(this.playerPos.x, this.playerPos.z, 0xb47bff, 0.5, 7.6, 0.36);
        this.audio.playRangedShot('chakram');
        this.combatLogEvent = `${rmbLabel} · 4 Saw-Rings`;
        return;
      }
      case 'thorn_whip': {
        this.attackKind = 'weapon_cyclone';
        this.attackDuration = 0.54;
        this.attackTimer = 0.54;
        this.attackHitApplied = true;
        this.audio.playWailingChains();
        this.spawnVfxObject('sigil', this.playerPos.x, 0.08, this.playerPos.z, 0x4fc46d, 0.85, 5.0);
        this.spawnShockwave(this.playerPos.x, this.playerPos.z, 0x4fc46d, 0.8, 12.2, 0.5);
        const h = radialHit(this.playerPos.x, this.playerPos.z, 11.6, 2.05, 86, 'poison', true, 12, 0, 3.6);
        if (h > 0) healSelf(0.06);
        this.combatLogEvent = `${rmbLabel} · Briar Root`;
        return;
      }
      case 'grave_anchor': {
        this.attackKind = 'weapon_slam';
        this.attackDuration = 0.66;
        this.attackTimer = 0.66;
        this.attackHitApplied = true;
        const tp = this.getAbilityTargetPoint(9);
        this.playerPos.x = tp.x;
        this.playerPos.z = tp.z;
        this.clampToJourney(this.playerPos, 1.5);
        this.audio.playCataclysmLeap();
        this.spawnVfxObject('spire', tp.x, 0, tp.z, 0x7fd8ff, 0.85, 1.65);
        this.spawnShockwave(tp.x, tp.z, 0x7fd8ff, 0.8, 12.4, 0.56);
        radialHit(tp.x, tp.z, 11.6, 2.8, 152, 'ice', true, 0, 6, 3.6);
        this.shakeStrength = Math.max(this.shakeStrength, 0.82);
        this.combatLogEvent = `${rmbLabel} · Glacial Anchor Drop`;
        return;
      }
      case 'eclipse_halberd': {
        this.attackKind = 'weapon_slam';
        this.attackDuration = 0.52;
        this.attackTimer = 0.52;
        this.attackHitApplied = true;
        const y = dashForward(4.4);
        this.audio.playWeaponAttack(wid, true);
        this.triggerSlashArc(0.2, 1.9);
        this.firePlayerProjectile(y, this.stats.baseDamage * 1.95 * apocMult, 0xff6224, 38, 62, true, true, 'burn');
        this.spawnShockwave(this.playerPos.x, this.playerPos.z, 0xff6224, 0.7, 9.8, 0.46);
        radialHit(this.playerPos.x, this.playerPos.z, 9.0, 2.45, 96, 'burn', true);
        this.shakeStrength = Math.max(this.shakeStrength, 0.58);
        this.combatLogEvent = `${rmbLabel} · Solar Pole-Wave`;
        return;
      }
      case 'bone_shotgun': {
        this.attackKind = 'ranged_crossbow';
        this.attackDuration = 0.5;
        this.attackTimer = 0.5;
        this.attackHitApplied = true;
        const y = this.findRangedAimYaw();
        this.playerYaw = y;
        for (let i = 0; i < 10; i++) {
          const off = (i - 4.5) * 0.085;
          this.firePlayerProjectile(y + off, this.stats.baseDamage * 0.72 * apocMult, 0xff5a26, 34, 24, false, i % 2 === 0, 'burn');
        }
        this.spawnShockwave(this.playerPos.x + Math.sin(y) * 1.8, this.playerPos.z + Math.cos(y) * 1.8, 0xe6294b, 0.5, 6.2, 0.34);
        this.audio.playRangedShot('shotgun');
        this.shakeStrength = Math.max(this.shakeStrength, 0.56);
        this.combatLogEvent = `${rmbLabel} · 10-Shard Cone`;
        return;
      }
      case 'soul_lance_rail': {
        this.attackKind = 'ranged_deadeye';
        this.attackDuration = 0.54;
        this.attackTimer = 0.54;
        this.attackHitApplied = true;
        const y = this.findRangedAimYaw();
        this.playerYaw = y;
        this.firePlayerProjectile(y, this.stats.baseDamage * 3.65 * apocMult, 0xb47bff, 68, 112, true, true, 'shock');
        this.spawnVfxObject('bolt', this.playerPos.x + Math.sin(y) * 5, 0, this.playerPos.z + Math.cos(y) * 5, 0xb47bff, 0.55, 1.5);
        this.spawnShockwave(this.playerPos.x + Math.sin(y) * 2.0, this.playerPos.z + Math.cos(y) * 2.0, 0xb47bff, 0.5, 6.8, 0.36);
        this.audio.playRangedShot('railgun');
        this.shakeStrength = Math.max(this.shakeStrength, 0.56);
        this.combatLogEvent = `${rmbLabel} · Supersonic Beam`;
        return;
      }
      case 'ribcage_flail': {
        this.attackKind = 'weapon_cyclone';
        this.attackDuration = 0.56;
        this.attackTimer = 0.56;
        this.attackHitApplied = true;
        this.audio.playWailingChains();
        this.spawnShockwave(this.playerPos.x, this.playerPos.z, 0x4fc46d, 12.6, 1.2, 0.5);
        this.spawnBurst(this.playerPos.x, 1.3, this.playerPos.z, 0xe8dfd0, 28, 8.8);
        const h = radialHit(this.playerPos.x, this.playerPos.z, 12.0, 2.2, 108, 'execute', true, 16, 0, 2.6);
        if (h > 0) healSelf(0.04);
        this.shakeStrength = Math.max(this.shakeStrength, 0.54);
        this.combatLogEvent = `${rmbLabel} · Marrow Cyclone`;
        return;
      }
      case 'clockwork_saw': {
        this.attackKind = 'weapon_transform';
        this.attackDuration = 0.52;
        this.attackTimer = 0.52;
        this.attackHitApplied = true;
        const y = dashForward(7.2);
        this.audio.playWeaponAttack(wid, true);
        [-0.24, -0.12, 0, 0.12, 0.24].forEach((o) =>
          this.firePlayerProjectile(y + o, this.stats.baseDamage * 0.92 * apocMult, 0xffe066, 42, 26, false, true, 'shock'),
        );
        this.spawnShockwave(this.playerPos.x, this.playerPos.z, 0xffaa33, 0.6, 8.4, 0.4);
        radialHit(this.playerPos.x, this.playerPos.z, 8.2, 2.38, 92, 'shock', true);
        this.shakeStrength = Math.max(this.shakeStrength, 0.52);
        this.combatLogEvent = `${rmbLabel} · Turbine Shred`;
        return;
      }
      case 'parasite_symbiote': {
        this.attackKind = 'weapon_nova';
        this.attackDuration = 0.52;
        this.attackTimer = 0.52;
        this.attackHitApplied = true;
        this.audio.playAbilitySfx('sorrow', 1);
        this.spawnShockwave(this.playerPos.x, this.playerPos.z, 0xe6294b, 0.6, 11.4, 0.52);
        this.spawnBurst(this.playerPos.x, 1.3, this.playerPos.z, 0xff2848, 36, 9.2);
        const h = radialHit(this.playerPos.x, this.playerPos.z, 11.2, 2.02, 54, 'poison', true);
        healSelf(h > 0 ? 0.14 : 0.06);
        this.combatLogEvent = `${rmbLabel} · Parasitic Feast`;
        return;
      }
      case 'organ_pipe_cannon': {
        this.attackKind = 'weapon_nova';
        this.attackDuration = 0.6;
        this.attackTimer = 0.6;
        this.attackHitApplied = true;
        this.audio.playRangedShot('organ');
        this.audio.playShockwave();
        this.spawnShockwave(this.playerPos.x, this.playerPos.z, projColor, 0.8, 14.5, 0.56);
        this.spawnShockwave(this.playerPos.x, this.playerPos.z, 0xf5be58, 0.6, 10.5, 0.42);
        this.spawnBurst(this.playerPos.x, 1.4, this.playerPos.z, projColor, 34, 10.5);
        const h = radialHit(this.playerPos.x, this.playerPos.z, 14.0, 2.25, 108, 'crit', true, 0, 16);
        if (h > 0) healSelf(0.05);
        this.shakeStrength = Math.max(this.shakeStrength, 0.66);
        this.combatLogEvent = `${rmbLabel} · Sonic Push`;
        return;
      }
      case 'prism_kaleidoscope': {
        this.attackKind = 'weapon_nova';
        this.attackDuration = 0.48;
        this.attackTimer = 0.48;
        this.attackHitApplied = true;
        const y = this.findRangedAimYaw();
        this.playerYaw = y;
        for (let i = 0; i < 8; i++) {
          const ang = y + (i - 3.5) * 0.24;
          this.firePlayerProjectile(ang, this.stats.baseDamage * 1.18 * apocMult, i % 2 === 0 ? 0x6ef0ff : 0xd96bff, 44, 26, true, true, 'ice', 3.2);
        }
        this.audio.playRangedShot('prism');
        this.spawnShockwave(this.playerPos.x, this.playerPos.z, 0x6ef0ff, 0.6, 8.8, 0.42);
        this.combatLogEvent = `${rmbLabel} · 8-Beam Prism`;
        return;
      }
      case 'swarm_urn': {
        this.attackKind = 'weapon_transform';
        this.attackDuration = 0.5;
        this.attackTimer = 0.5;
        this.attackHitApplied = true;
        const y = this.findRangedAimYaw();
        this.playerYaw = y;
        for (let i = -4; i <= 5; i++) {
          this.firePlayerProjectile(y + i * 0.22, this.stats.baseDamage * 0.88 * apocMult, 0x72e864, 34, 22, false, true, 'poison', 2.8, true);
        }
        healSelf(0.05);
        this.audio.playRangedShot('swarm');
        this.spawnShockwave(this.playerPos.x, this.playerPos.z, 0x72e864, 0.5, 6.8, 0.36);
        this.combatLogEvent = `${rmbLabel} · 10 Plague Moths`;
        return;
      }
      case 'astral_spellsword': {
        this.attackKind = 'weapon_lunge';
        this.attackDuration = 0.44;
        this.attackTimer = 0.44;
        this.attackHitApplied = true;
        const y = dashForward(3.4);
        this.audio.playWeaponAttack(wid, true);
        this.triggerSlashArc(-0.35, 1.75);
        this.triggerSlashArc(0.35, 1.75);
        [-0.14, 0.14].forEach((o) =>
          this.firePlayerProjectile(y + o, this.stats.baseDamage * 1.65 * apocMult, 0x7fd8ff, 44, 38, true, true, 'ice', 3.4),
        );
        radialHit(this.playerPos.x, this.playerPos.z, 7.6, 2.2, 74, 'ice', true, 0, 0, 3.0);
        this.combatLogEvent = `${rmbLabel} · Twin Moonwaves`;
        return;
      }
      case 'sovereign_arsenal': {
        this.attackKind = 'weapon_transform';
        this.attackDuration = 0.52;
        this.attackTimer = 0.52;
        this.attackHitApplied = true;
        const y = this.findRangedAimYaw();
        this.playerYaw = y;
        this.queueProjectileBurst(6, 0.085, (i) => ({
          yaw: y + (i - 2.5) * 0.22,
          damage: this.stats.baseDamage * 1.28 * apocMult,
          color: 0xf5be58,
          speed: 48,
          stagger: 36,
          piercing: false,
          crit: true,
          tone: 'crit',
          homing: true,
          impale: true,
        }));
        this.audio.playRangedShot('summon_swords');
        this.spawnVfxObject('ring', this.playerPos.x, 1.9, this.playerPos.z, 0xf5be58, 0.5, 2.4);
        this.combatLogEvent = `${rmbLabel} · 6-Sword Burst`;
        return;
      }
      case 'eclipse_bladeswarm': {
        this.attackKind = 'weapon_transform';
        this.attackDuration = 0.5;
        this.attackTimer = 0.5;
        this.attackHitApplied = true;
        const y = this.findRangedAimYaw();
        this.playerYaw = y;
        this.queueProjectileBurst(8, 0.07, (i) => ({
          yaw: y + (i / 8) * Math.PI * 2,
          damage: this.stats.baseDamage * 1.15 * apocMult,
          color: 0xb47bff,
          speed: 50,
          stagger: 32,
          piercing: false,
          crit: true,
          tone: 'sorrow',
          homing: true,
          impale: true,
        }));
        healSelf(0.04);
        this.audio.playRangedShot('summon_swords');
        this.spawnShockwave(this.playerPos.x, this.playerPos.z, 0xb47bff, 0.5, 7.6, 0.36);
        this.combatLogEvent = `${rmbLabel} · 8-Blade Burst`;
        return;
      }
      case 'tarot_of_ash': {
        this.attackKind = 'ranged_deadeye';
        this.attackDuration = 0.42;
        this.attackTimer = 0.42;
        this.attackHitApplied = true;
        const y = this.findRangedAimYaw();
        this.playerYaw = y;
        for (let i = 0; i < 7; i++) {
          const ang = y + (i - 3) * 0.14;
          this.firePlayerProjectile(ang, this.stats.baseDamage * 1.18 * apocMult, projColor, 46, 26, true, true, 'crit');
        }
        const tp = this.getAbilityTargetPoint(14);
        this.spawnVfxObject('sigil', tp.x, 0.08, tp.z, projColor, 0.85, 3.8);
        this.spawnShockwave(this.playerPos.x, this.playerPos.z, projColor, 0.6, 8.2, 0.42);
        this.audio.playRangedShot('cards');
        this.shakeStrength = Math.max(this.shakeStrength, 0.36);
        this.combatLogEvent = `${rmbLabel} · 7-Card Fan`;
        return;
      }
      case 'phantom_deck': {
        this.attackKind = 'ranged_deadeye';
        this.attackDuration = 0.42;
        this.attackTimer = 0.42;
        this.attackHitApplied = true;
        const y = this.findRangedAimYaw();
        this.playerYaw = y;
        for (let i = 0; i < 10; i++) {
          this.firePlayerProjectile(y + (i / 10) * Math.PI * 2, this.stats.baseDamage * 1.05 * apocMult, projColor, 36, 26, false, true, 'sorrow', 2.8, true);
        }
        const tp = this.getAbilityTargetPoint(14);
        this.spawnVfxObject('sigil', tp.x, 0.08, tp.z, projColor, 0.85, 3.8);
        this.spawnShockwave(this.playerPos.x, this.playerPos.z, projColor, 0.6, 8.2, 0.42);
        this.audio.playRangedShot('cards');
        this.shakeStrength = Math.max(this.shakeStrength, 0.36);
        this.combatLogEvent = `${rmbLabel} · 10 Homing Arcana`;
        return;
      }
      case 'gilded_kunai_fan': {
        this.attackKind = 'weapon_cyclone';
        this.attackDuration = 0.36;
        this.attackTimer = 0.36;
        this.attackHitApplied = true;
        for (let i = 0; i < 12; i++) {
          this.firePlayerProjectile((i / 12) * Math.PI * 2 + this.playerYaw, this.stats.baseDamage * 0.92 * apocMult, projColor, 46, 18, true, true, 'crit');
        }
        this.spawnShockwave(this.playerPos.x, this.playerPos.z, projColor, 0.4, 9.2, 0.35);
        this.audio.playRangedShot('twinblades');
        this.combatLogEvent = `${rmbLabel} · 12-Kunai Ring`;
        return;
      }
      case 'requiem_warbell': {
        this.attackKind = 'weapon_slam';
        this.attackDuration = 0.56;
        this.attackTimer = 0.56;
        this.attackHitApplied = true;
        this.audio.playShockwave();
        this.spawnShockwave(this.playerPos.x, this.playerPos.z, 0xf5be58, 0.9, 13.5, 0.62);
        this.spawnVfxObject('ring', this.playerPos.x, 1.8, this.playerPos.z, 0xf5be58, 0.78, 3.6);
        this.spawnVfxObject('sigil', this.playerPos.x, 0.08, this.playerPos.z, 0xffe066, 0.95, 5.2);
        this.spawnBurst(this.playerPos.x, 1.4, this.playerPos.z, 0xf5be58, 36, 11.2);
        radialHit(this.playerPos.x, this.playerPos.z, 12.6, 2.85, 140, 'execute', true);
        this.shakeStrength = Math.max(this.shakeStrength, 0.78);
        this.combatLogEvent = `${rmbLabel} · Cathedral Bell`;
        return;
      }
      case 'astral_grimoire': {
        this.attackKind = 'weapon_nova';
        this.attackDuration = 0.48;
        this.attackTimer = 0.48;
        this.attackHitApplied = true;
        const tp = this.getAbilityTargetPoint(19);
        this.playerYaw = Math.atan2(tp.x - this.playerPos.x, tp.z - this.playerPos.z);
        this.spawnVfxObject('sigil', tp.x, 0.08, tp.z, 0xffe066, 0.95, 4.6);
        this.spawnVfxObject('pillar', tp.x, 0, tp.z, 0xffe066, 0.75, 2.2);
        for (let k = 0; k < 4; k++) {
          const a = (k / 4) * Math.PI * 2;
          this.spawnVfxObject('bolt', tp.x + Math.cos(a) * 3.2, 0, tp.z + Math.sin(a) * 3.2, 0xffe066, 0.6, 1.7);
        }
        this.spawnShockwave(tp.x, tp.z, 0xffe066, 0.6, 11.2, 0.52);
        radialHit(tp.x, tp.z, 10.2, 2.65, 88, 'shock', true);
        this.audio.playAbilitySfx('destruction', 4);
        this.shakeStrength = Math.max(this.shakeStrength, 0.62);
        this.combatLogEvent = `${rmbLabel} · Lightning Decree`;
        return;
      }
      case 'mirror_parasol': {
        this.attackKind = 'weapon_cyclone';
        this.attackDuration = 0.48;
        this.attackTimer = 0.48;
        this.attackHitApplied = true;
        this.spawnShockwave(this.playerPos.x, this.playerPos.z, 0x7fd8ff, 0.6, 10.8, 0.46);
        this.spawnVfxObject('ring', this.playerPos.x, 1.4, this.playerPos.z, 0x7fd8ff, 0.68, 2.9);
        radialHit(this.playerPos.x, this.playerPos.z, 10.0, 2.2, 62, 'ice', true, 12, 0, 3.6);
        this.audio.playSorrowDrain();
        this.combatLogEvent = `${rmbLabel} · Frost Cyclone`;
        return;
      }
      case 'chain_chakram_twin': {
        this.attackKind = 'weapon_cyclone';
        this.attackDuration = 0.44;
        this.attackTimer = 0.44;
        this.attackHitApplied = true;
        const y = this.findRangedAimYaw();
        this.playerYaw = y;
        [-0.45, -0.15, 0.15, 0.45].forEach((o) =>
          this.firePlayerProjectile(y + o, this.stats.baseDamage * 1.15 * apocMult, projColor, 36, 30, true, true, 'burn'),
        );
        this.spawnShockwave(this.playerPos.x, this.playerPos.z, projColor, 0.5, 7.6, 0.36);
        this.audio.playRangedShot('chakram');
        this.combatLogEvent = `${rmbLabel} · Twin Boomerangs`;
        return;
      }
      case 'executioner_halberd': {
        this.attackKind = 'weapon_slam';
        this.attackDuration = 0.48;
        this.attackTimer = 0.48;
        this.attackHitApplied = true;
        const y = dashForward(5.2);
        this.firePlayerProjectile(y, this.stats.baseDamage * 1.8 * apocMult, 0xd92638, 34, 65, true, true, 'execute');
        this.spawnShockwave(this.playerPos.x, this.playerPos.z, 0xd92638, 0.6, 9.6, 0.44);
        const h = radialHit(this.playerPos.x, this.playerPos.z, 8.8, 2.55, 92, 'execute', true);
        if (h > 0) healSelf(0.05);
        this.audio.playWeaponAttack(wid, true);
        this.combatLogEvent = `${rmbLabel} · Guard Break`;
        return;
      }
      default: {
        const exhaustive: never = wid;
        throw new Error(`Unhandled weapon RMB skill: ${String(exhaustive)}`);
      }
    }
  }

  public toggleAutoAim(): void {
    this.rangedAutoAim = !this.rangedAutoAim;
    if (!this.rangedAutoAim) {
      this.lockedEnemyId = null;
      this.targetMarkerGroup.visible = false;
    } else {
      const t = this.getActiveRangedTarget();
      this.lockedEnemyId = t ? t.id : null;
    }
    this.combatLogEvent = this.rangedAutoAim ? 'Auto-Aim: ON' : 'Auto-Aim: MANUAL';
  }

  public toggleCursorVisibility(): void {
    this.cursorHidden = !this.cursorHidden;
    const el = this.renderer.domElement;
    if (this.cursorHidden) {
      el.style.cursor = 'none';
      this.lastPointerX = -1;
      this.lastPointerY = -1;
      if (this.mode === 'playing' && !this.dialogueOpen && el.requestPointerLock) {
        try {
          el.requestPointerLock();
        } catch {
          // Integrated delta mouse-look handles camera seamlessly even when pointer lock is unavailable
        }
      }
      this.combatLogEvent = 'Cursor Integrated [H]';
    } else {
      el.style.cursor = '';
      if (document.pointerLockElement === el && document.exitPointerLock) {
        try {
          document.exitPointerLock();
        } catch {
          // Ignore exit errors
        }
      }
      this.combatLogEvent = 'Cursor Visible [H]';
    }
    this.emitHud();
  }

  public cycleRangedTarget(): void {
    if (!this.rangedAutoAim) {
      this.rangedAutoAim = true;
    }
    const candidates = this.enemies
      .filter((e) => {
        const d = Math.hypot(e.pos.x - this.playerPos.x, e.pos.z - this.playerPos.z);
        return d <= 34 && d > 0.5;
      })
      .sort((a, b) => {
        const da = Math.hypot(a.pos.x - this.playerPos.x, a.pos.z - this.playerPos.z);
        const db = Math.hypot(b.pos.x - this.playerPos.x, b.pos.z - this.playerPos.z);
        return da - db;
      });
    if (candidates.length === 0) {
      this.lockedEnemyId = null;
      return;
    }
    const idx = candidates.findIndex((e) => e.id === this.lockedEnemyId);
    const next = candidates[(idx + 1) % candidates.length];
    this.lockedEnemyId = next.id;
    this.combatLogEvent = `Target: ${next.name}`;
  }

  private getActiveRangedTarget(): EnemyEntity | null {
    if (!this.rangedAutoAim || this.enemies.length === 0) return null;
    if (this.lockedEnemyId !== null) {
      const existing = this.enemies.find((e) => e.id === this.lockedEnemyId);
      if (existing) {
        const d = Math.hypot(existing.pos.x - this.playerPos.x, existing.pos.z - this.playerPos.z);
        if (d <= 36) return existing;
      }
      this.lockedEnemyId = null;
    }
    // Auto-select closest living enemy within 32m
    let best: EnemyEntity | null = null;
    let bestDist = 32;
    for (const e of this.enemies) {
      const d = Math.hypot(e.pos.x - this.playerPos.x, e.pos.z - this.playerPos.z);
      if (d < bestDist && d > 0.5) {
        bestDist = d;
        best = e;
      }
    }
    if (best) this.lockedEnemyId = best.id;
    return best;
  }

  private findRangedAimYaw(): number {
    if (!this.rangedAutoAim) return this.playerYaw;
    const target = this.getActiveRangedTarget();
    if (!target) return this.playerYaw;
    return Math.atan2(target.pos.x - this.playerPos.x, target.pos.z - this.playerPos.z);
  }

  public setBlocking(active: boolean): void {
    if (this.mode !== 'playing' || this.battleEnded) {
      this.blockHeld = false;
      this.isBlocking = false;
      return;
    }
    if (active && !this.blockHeld) {
      this.audio.unlock();
      // Fresh guard raise grants a generous 0.28s Perfect Parry window!
      if (this.guardBreakTimer <= 0 && this.dodgeTimer <= 0.05) {
        this.parryWindow = 0.28;
      }
    }
    this.blockHeld = active;
  }

  public triggerRoll(): void {
    if (this.mode !== 'playing' || this.battleEnded || this.guardBreakTimer > 0) return;
    if (this.dodgeCooldown > 0 || this.stamina < 22) return;
    this.audio.unlock();
    this.stamina -= 22;
    this.staminaGhostDelay = 0.35;
    this.dodgeKind = 'roll';
    this.dodgeDuration = 0.44;
    this.dodgeTimer = this.dodgeDuration;
    this.dodgeCooldown = 0.52;
    this.attackTimer = 0;
    this.isBlocking = false;

    const move = this.getInputDirection();
    if (move.lengthSq() > 0.01) {
      this.dodgeDir.copy(move).normalize();
      this.playerYaw = Math.atan2(this.dodgeDir.x, this.dodgeDir.z);
    } else {
      this.dodgeDir.set(Math.sin(this.playerYaw), 0, Math.cos(this.playerYaw));
    }
    this.audio.playRoll();
    this.spawnBurst(this.playerPos.x, 0.25, this.playerPos.z, 0x8d8274, 14, 4.2);
  }

  public setSprinting(held: boolean): void {
    if (this.mode !== 'playing' || this.battleEnded || this.dialogueOpen) {
      this.sprintHeld = false;
      this.isSprinting = false;
      return;
    }
    this.sprintHeld = held;
    if (held) {
      this.audio.unlock();
    }
  }

  public triggerJump(): void {
    if (this.mode !== 'playing' || this.battleEnded || this.dialogueOpen || this.guardBreakTimer > 0) return;
    if (this.isSittingOnThrone) {
      this.isSittingOnThrone = false;
      this.playerPos.set(0, 0, -26.8);
      this.playerVy = 0;
      this.isGrounded = true;
      this.audio.playFootstep(false);
      this.combatLogEvent = 'Stood from Sovereign Throne';
      return;
    }
    if (this.dodgeTimer > 0.06) return;
    this.audio.unlock();
    const now = performance.now();
    // Double-tap Space (or press Space while airborne) spreads the Sovereign's wings to FLY!
    if (!this.isGrounded) {
      if (this.isFlying && now - this.lastSpaceTap < 360) {
        this.isFlying = false;
        this.playerVy = -2.5;
        this.combatLogEvent = 'Wings Folded';
      } else if (!this.isFlying) {
        this.isFlying = true;
        this.playerVy = 6.2;
        this.audio.playWingFlap();
        this.spawnShockwave(this.playerPos.x, this.playerPos.z, this.form === 'sorrow' ? 0xb47bff : 0xe6294b, 0.5, 4.4, 0.34);
        this.combatLogEvent = 'Winged Flight [Space Up · Look Down Dive]';
      }
      this.lastSpaceTap = now;
      return;
    }
    this.lastSpaceTap = now;
    this.isGrounded = false;
    this.playerVy = 12.6;
    this.landingSquash = 0;
    this.isBlocking = false;
    this.audio.playRoll();
    this.spawnBurst(this.playerPos.x, 0.18, this.playerPos.z, this.apocalypseActive ? 0xf52855 : 0x9c9286, 10, 3.6);
  }

  public triggerDodge(): void {
    this.triggerRoll();
  }

  public triggerSwitchForm(): void {
    if (this.mode !== 'playing') return;
    this.audio.unlock();
    this.form = this.form === 'sorrow' ? 'destruction' : 'sorrow';
    this.applyFormVisuals();
    // Crisp flourish animation & dual aura burst when switching stances
    if (this.attackTimer <= 0.08 && this.dodgeTimer <= 0) {
      this.attackKind = 'form_switch';
      this.attackDuration = 0.34;
      this.attackTimer = 0.34;
      this.attackHitApplied = true;
    }
    const burstHex = this.form === 'sorrow' ? 0xb47bff : 0xe6294b;
    this.spawnShockwave(this.playerPos.x, this.playerPos.z, burstHex, 0.7, 5.6, 0.42);
    this.spawnShockwave(this.playerPos.x, this.playerPos.z, 0xf5d6a2, 0.4, 3.2, 0.28);
    this.spawnBurst(this.playerPos.x, 1.35, this.playerPos.z, burstHex, 20, 6.2);
    this.combatLogEvent = this.form === 'sorrow' ? 'Sorrow Form' : 'Destruction Form';
  }

  public triggerSorrowDrain(): void {
    this.triggerFormSkill1();
  }

  /** Determines the targetable ground/enemy position along aim or locked enemy so AoE skills strike where aimed! */
  private getAbilityTargetPoint(maxRange = 16): THREE.Vector3 {
    const locked = this.rangedAutoAim ? this.getActiveRangedTarget() : null;
    if (locked && Math.hypot(locked.pos.x - this.playerPos.x, locked.pos.z - this.playerPos.z) <= maxRange + 4) {
      return new THREE.Vector3(locked.pos.x, 0, locked.pos.z);
    }
    const aimYaw = this.camYaw + Math.PI + this.cursorYawOffset;
    const dist = THREE.MathUtils.clamp(9.5 - this.cursorPitchOffset * 12, 4.5, maxRange);
    const p = new THREE.Vector3(
      this.playerPos.x + Math.sin(aimYaw) * dist,
      0,
      this.playerPos.z + Math.cos(aimYaw) * dist,
    );
    this.clampToJourney(p, 1.5);
    return p;
  }

  public triggerFormSkill1(): void {
    if (this.mode !== 'playing' || this.battleEnded || this.dialogueOpen || this.drainCooldown > 0) return;
    this.audio.unlock();

    if (this.form === 'sorrow') {
      // SORROW [1] · HEAL: Soul Drain (life siphon + Sorrow gain + purple drain tethers)
      this.drainCooldown = 6.0;
      this.attackKind = 'drain';
      this.attackDuration = 0.52;
      this.attackTimer = 0.52;
      this.attackHitApplied = false;
      this.audio.playAbilitySfx('sorrow', 1);
      this.spawnShockwave(this.playerPos.x, this.playerPos.z, 0xb47bff, 0.8, 11.4, 0.6);
      this.spawnShockwave(this.playerPos.x, this.playerPos.z, 0x7fd4ff, 1.2, 7.2, 0.44);
      this.spawnVfxObject('ring', this.playerPos.x, 1.15, this.playerPos.z, 0xb47bff, 0.65, 2.2);
      this.spawnVfxObject('sigil', this.playerPos.x, 0.08, this.playerPos.z, 0x7fd4ff, 0.85, 3.6);
      this.spawnBurst(this.playerPos.x, 1.4, this.playerPos.z, 0xb47bff, 24, 7.4);
      this.combatLogEvent = 'Soul Drain · Life Siphon';
    } else {
      // RUIN [1] · DIRECT: Crimson Lance (piercing high-damage single-target execution thrust)
      const cost = this.apocalypseActive ? 0 : 18;
      if (this.sorrow < cost) {
        this.combatLogEvent = 'Requires 18 Sorrow';
        return;
      }
      this.sorrow = Math.max(0, this.sorrow - cost);
      this.drainCooldown = 3.2;
      this.attackKind = 'crimson_lance';
      this.attackDuration = 0.4;
      this.attackTimer = 0.4;
      this.attackHitApplied = true;
      const aimYaw = this.findRangedAimYaw();
      this.playerYaw = aimYaw;
      this.audio.playRuinShatter();
      this.triggerSlashArc(0, 1.85);
      const dmg = this.stats.baseDamage * 4.15 * (this.apocalypseActive ? 1.55 : 1.0);
      [-0.08, 0, 0.08].forEach((off, idx) => {
        this.firePlayerProjectile(aimYaw + off, idx === 1 ? dmg : dmg * 0.55, idx === 1 ? 0xff1e3c : 0xf5be58, 48.0, idx === 1 ? 95 : 42, true, true, 'execute');
      });
      this.spawnShockwave(
        this.playerPos.x + Math.sin(aimYaw) * 1.8,
        this.playerPos.z + Math.cos(aimYaw) * 1.8,
        0xff1e3c,
        0.5,
        8.6,
        0.42,
      );
      this.spawnBurst(
        this.playerPos.x + Math.sin(aimYaw) * 2.8,
        this.playerPos.y + 1.4,
        this.playerPos.z + Math.cos(aimYaw) * 2.8,
        0xff3855,
        42,
        13.5,
      );
      this.spawnVfxObject('bolt', this.playerPos.x + Math.sin(aimYaw) * 3.4, 0, this.playerPos.z + Math.cos(aimYaw) * 3.4, 0xff2848, 0.58, 2.2);
      this.spawnVfxObject('ring', this.playerPos.x + Math.sin(aimYaw) * 2.2, 1.45, this.playerPos.z + Math.cos(aimYaw) * 2.2, 0xf5be58, 0.5, 2.1);
      this.shakeStrength = Math.max(this.shakeStrength, 0.72);
      this.hitstop = 0.048;
      this.combatLogEvent = 'Crimson Lance · Triple Obliteration!';
    }
  }

  public triggerFormSkill2(): void {
    if (this.mode !== 'playing' || this.battleEnded || this.dialogueOpen || this.skill2Cooldown > 0) return;
    this.audio.unlock();

    if (this.form === 'sorrow') {
      // SORROW [2] · CC · PULL: Wailing Chains (TRUE PULL with visible glowing chains + grounds flying foes!)
      this.skill2Cooldown = 7.0;
      this.attackKind = 'wailing_chains';
      this.attackDuration = 0.52;
      this.attackTimer = 0.52;
      this.attackHitApplied = true;
      this.audio.playWailingChains();
      this.spawnShockwave(this.playerPos.x, this.playerPos.z, 0x8f4de6, 15.5, 1.4, 0.58);
      this.spawnShockwave(this.playerPos.x, this.playerPos.z, 0xb47bff, 0.9, 13.0, 0.48);
      this.spawnVfxObject('ring', this.playerPos.x, 1.4, this.playerPos.z, 0xc292ff, 0.62, 2.8);
      this.spawnVfxObject('sigil', this.playerPos.x, 0.08, this.playerPos.z, 0x8f4de6, 0.78, 4.4);
      this.spawnBurst(this.playerPos.x, this.playerPos.y + 1.25, this.playerPos.z, 0x8f4de6, 28, 9.2);
      this.shakeStrength = Math.max(this.shakeStrength, 0.36);
      let pulled = 0;
      for (let i = this.enemies.length - 1; i >= 0; i--) {
        const e = this.enemies[i];
        const d = Math.hypot(e.pos.x - this.playerPos.x, e.pos.z - this.playerPos.z);
        if (d <= 16.0) {
          const dmg = this.stats.baseDamage * 1.25 * this.stats.sorrowBonus;
          this.damageEnemy(e, dmg, 66, false, 'sorrow');
          _v2.subVectors(this.playerPos, e.pos).setY(0);
          if (_v2.lengthSq() > 0.01) _v2.normalize();
          if (e.kind !== 'boss') {
            e.vel.copy(_v2).multiplyScalar(19.5);
            e.staggerTimer = Math.max(e.staggerTimer, 0.85);
            e.rig.bodyPivot.position.y = Math.min(e.rig.bodyPivot.position.y, 0.55);
            this.activePullTargets = this.activePullTargets.filter((p) => p.enemy.id !== e.id);
            this.activePullTargets.push({ enemy: e, timer: 0.45 });
          } else {
            e.vel.copy(_v2).multiplyScalar(7.2);
          }
          e.attackCooldown = Math.max(e.attackCooldown, 1.7);
          const mat = new THREE.MeshBasicMaterial({
            color: 0xc292ff,
            transparent: true,
            opacity: 0.95,
            toneMapped: false,
          });
          const chainMesh = new THREE.Mesh(this.chainGeo, mat);
          this.scene.add(chainMesh);
          this.pullTethers.push({ mesh: chainMesh, enemy: e, life: 0.56, maxLife: 0.56, color: 0xc292ff });
          this.spawnBurst(e.pos.x, e.rig.bodyPivot.position.y + 1.4, e.pos.z, 0xc292ff, 14, 5.8);
          pulled++;
        }
      }
      if (pulled > 0) {
        this.sorrow = Math.min(this.stats.maxSorrow, this.sorrow + pulled * 18 * this.stats.sorrowBonus);
        const wardHeal = Math.round(this.stats.maxHp * Math.min(0.22, 0.08 + pulled * 0.04));
        this.hp = Math.min(this.stats.maxHp, this.hp + wardHeal);
        this.spawnDamageNumber(this.playerPos, `+${wardHeal}`, 'sorrow');
        this.comboCount += pulled;
        this.comboDisplayTimer = 3.8;
      }
      this.combatLogEvent = pulled > 0 ? `Wailing Chains · ${pulled} Bound & Healed!` : 'Wailing Chains';
    } else {
      // RUIN [2] · TARGETABLE AOE · BREAK: Ruin Shatter (3 erupting crimson-gold destruction pillars!)
      const cost = this.apocalypseActive ? 0 : 16;
      if (this.sorrow < cost) {
        this.combatLogEvent = 'Requires 16 Sorrow';
        return;
      }
      this.sorrow = Math.max(0, this.sorrow - cost);
      this.skill2Cooldown = 4.6;
      this.attackKind = 'ruin_shatter';
      this.attackDuration = 0.46;
      this.attackTimer = 0.46;
      this.attackHitApplied = true;
      const targetPt = this.getAbilityTargetPoint(18);
      this.playerYaw = Math.atan2(targetPt.x - this.playerPos.x, targetPt.z - this.playerPos.z);
      this.audio.playRuinShatter();
      this.triggerSlashArc(0.22, 1.75);
      this.spawnShockwave(targetPt.x, targetPt.z, 0xe6294b, 0.9, 13.6, 0.65);
      this.spawnShockwave(targetPt.x, targetPt.z, 0xffaa33, 0.6, 9.8, 0.5);
      this.spawnVfxObject('pillar', targetPt.x, 0, targetPt.z, 0xe6294b, 0.85, 2.5);
      this.spawnVfxObject('sigil', targetPt.x, 0.08, targetPt.z, 0xff7b39, 0.95, 5.4);
      for (let pi = 0; pi < 3; pi++) {
        const ang = (pi / 3) * Math.PI * 2 + 0.3;
        this.spawnVfxObject('pillar', targetPt.x + Math.cos(ang) * 3.8, 0, targetPt.z + Math.sin(ang) * 3.8, 0xff5a22, 0.68, 1.65);
      }
      this.spawnBurst(targetPt.x, 1.2, targetPt.z, 0xe6294b, 52, 13.8);
      this.shakeStrength = Math.max(this.shakeStrength, 0.85);
      this.hitstop = 0.056;
      let hitCount = 0;
      for (let i = this.enemies.length - 1; i >= 0; i--) {
        const e = this.enemies[i];
        if (Math.hypot(e.pos.x - targetPt.x, e.pos.z - targetPt.z) <= 12.2 + e.radius) {
          const dmg = this.stats.baseDamage * 3.15 * (this.apocalypseActive ? 1.55 : 1.0);
          this.damageEnemy(e, dmg, 125, true, 'execute');
          hitCount++;
        }
      }
      if (hitCount > 0) {
        this.comboCount += hitCount;
        this.comboDisplayTimer = 4.2;
      }
      this.combatLogEvent = 'Ruin Shatter · Cataclysmic Blast!';
    }
  }

  public triggerFormSkill3(): void {
    if (this.mode !== 'playing' || this.battleEnded || this.dialogueOpen || this.skill3Cooldown > 0) return;
    this.audio.unlock();

    if (this.form === 'sorrow') {
      // SORROW [3] · TARGETABLE AOE · SLOW: Frost Tempest (strikes aimed/locked zone & launches 8 radial frost blades!)
      this.skill3Cooldown = this.skill3MaxCd;
      this.attackKind = 'tempest';
      this.attackDuration = 0.54;
      this.attackTimer = 0.54;
      this.attackHitApplied = true;
      const targetPt = this.getAbilityTargetPoint(18);
      this.playerYaw = Math.atan2(targetPt.x - this.playerPos.x, targetPt.z - this.playerPos.z);
      this.audio.playSorrowDrain();
      this.spawnShockwave(targetPt.x, targetPt.z, 0x67d8ff, 0.8, 12.6, 0.66);
      this.spawnShockwave(targetPt.x, targetPt.z, 0xb47bff, 0.5, 8.2, 0.48);
      this.spawnVfxObject('sigil', targetPt.x, 0.08, targetPt.z, 0x7fd8ff, 0.95, 4.8);
      for (let si = 0; si < 5; si++) {
        const ang = (si / 5) * Math.PI * 2;
        this.spawnVfxObject(
          'spire',
          targetPt.x + Math.cos(ang) * 3.4,
          0,
          targetPt.z + Math.sin(ang) * 3.4,
          0x7fd8ff,
          0.92,
          1.35,
        );
      }
      this.spawnBurst(targetPt.x, 1.4, targetPt.z, 0x7fd4ff, 36, 10.2);
      const dmg = this.stats.baseDamage * 1.4 * this.stats.sorrowBonus * (this.apocalypseActive ? 1.4 : 1.0);
      for (let i = 0; i < 8; i++) {
        const ang = (i / 8) * Math.PI * 2 + this.playerYaw;
        this.firePlayerProjectile(ang, dmg, 0x7fd4ff, 22.0, 28, true, false, 'ice', 3.6);
      }
      for (const e of this.enemies) {
        if (Math.hypot(e.pos.x - targetPt.x, e.pos.z - targetPt.z) <= 10.8 + e.radius) {
          e.slowTimer = Math.max(e.slowTimer ?? 0, 3.8);
          e.freezeTimer = Math.max(e.freezeTimer ?? 0, e.kind === 'boss' ? 1.2 : 2.1);
          this.damageEnemy(e, dmg * 0.85, 36, false, 'ice', true);
        }
      }
      this.combatLogEvent = 'Frost Tempest · Target Frozen!';
    } else {
      // RUIN [3] · GAP · SLAM: Meteor Leap (soaring forward leap slam with fiery crater shockwave)
      const cost = this.apocalypseActive ? 0 : 22;
      if (this.sorrow < cost) {
        this.combatLogEvent = 'Requires 22 Sorrow';
        return;
      }
      this.sorrow = Math.max(0, this.sorrow - cost);
      this.skill3Cooldown = this.skill3MaxCd;
      this.attackKind = 'cataclysm_leap';
      this.attackDuration = 0.58;
      this.attackTimer = 0.58;
      this.attackHitApplied = true;
      const fwdX = Math.sin(this.playerYaw);
      const fwdZ = Math.cos(this.playerYaw);
      this.playerPos.x += fwdX * 8.2;
      this.playerPos.z += fwdZ * 8.2;
      this.clampToJourney(this.playerPos, 1.4);

      this.audio.playCataclysmLeap();
      this.triggerSlashArc(0.08, 1.6);
      this.spawnShockwave(this.playerPos.x, this.playerPos.z, 0xe6294b, 0.8, 10.2, 0.58);
      this.spawnShockwave(this.playerPos.x, this.playerPos.z, 0xffaa44, 0.5, 6.8, 0.44);
      this.spawnVfxObject('pillar', this.playerPos.x, 0, this.playerPos.z, 0xff7b39, 0.62, 1.6);
      this.spawnVfxObject('sigil', this.playerPos.x, 0.08, this.playerPos.z, 0xe6294b, 0.78, 3.8);
      this.spawnBurst(this.playerPos.x, 0.8, this.playerPos.z, 0xff7b39, 36, 10.6);
      this.spawnBloodDecal(this.playerPos.x, this.playerPos.z, 1.35);
      this.shakeStrength = Math.max(this.shakeStrength, 0.64);
      this.hitstop = 0.064;
      let hitCount = 0;
      for (let i = this.enemies.length - 1; i >= 0; i--) {
        const e = this.enemies[i];
        if (e.pos.distanceTo(this.playerPos) <= 9.2 + e.radius) {
          const dmg = this.stats.baseDamage * 2.55 * (this.apocalypseActive ? 1.45 : 1.0);
          this.damageEnemy(e, dmg, 72, true, 'execute');
          hitCount++;
        }
      }
      if (hitCount > 0) {
        this.comboCount += hitCount;
        this.comboDisplayTimer = 4.0;
      }
      this.combatLogEvent = 'Meteor Leap · Crater Slam';
    }
  }

  public triggerFormSkill4(): void {
    if (this.mode !== 'playing' || this.battleEnded || this.dialogueOpen || this.skill4Cooldown > 0) return;
    this.audio.unlock();

    if (this.form === 'sorrow') {
      // SORROW [4] · STEALTH: Shadow Veil (hidden from foes yet STILL vulnerable to damage; next strike/execute deals 100% HP!)
      this.skill4Cooldown = this.skill4MaxCd;
      this.stealthTimer = 8.0;
      this.attackKind = 'veil_step';
      this.attackDuration = 0.34;
      this.attackTimer = 0.34;
      this.attackHitApplied = true;
      this.setStealthVisual(true);
      this.audio.playAbilitySfx('sorrow', 4);
      this.spawnShockwave(this.playerPos.x, this.playerPos.z, 0x9f74ff, 0.5, 6.4, 0.45);
      this.spawnVfxObject('ring', this.playerPos.x, 1.25, this.playerPos.z, 0xc4b0ff, 0.48, 1.8);
      this.spawnBurst(this.playerPos.x, 1.2, this.playerPos.z, 0x45287a, 32, 7.6);
      for (const e of this.enemies) {
        if (e.kind !== 'boss' && e.state !== 'windup' && e.state !== 'attack') {
          e.aggro = false;
        }
      }
      this.pushNotification('SHADOW VEIL', 'Stealthed · Executions deal 100% HP (20% to bosses)', 'execute', 3.4);
      this.combatLogEvent = 'Shadow Veil · Stealthed (Still vulnerable · 20% boss cap)';
    } else {
      // RUIN [4] · TARGETABLE AOE · APOCALYPTIC JUDGMENT: 7-pillar crimson-gold storm!
      const cost = this.apocalypseActive ? 0 : 26;
      if (this.sorrow < cost) {
        this.combatLogEvent = 'Requires 26 Sorrow';
        return;
      }
      this.sorrow = Math.max(0, this.sorrow - cost);
      this.skill4Cooldown = this.skill4MaxCd;
      this.attackKind = 'sovereign_wrath';
      this.attackDuration = 0.62;
      this.attackTimer = 0.62;
      this.attackHitApplied = true;
      const targetPt = this.getAbilityTargetPoint(22);
      this.playerYaw = Math.atan2(targetPt.x - this.playerPos.x, targetPt.z - this.playerPos.z);
      this.audio.playAbilitySfx('destruction', 4);
      this.spawnShockwave(targetPt.x, targetPt.z, 0xc82442, 1.0, 17.6, 0.82);
      this.spawnShockwave(targetPt.x, targetPt.z, 0xd4a24a, 0.6, 13.0, 0.68);
      this.spawnShockwave(targetPt.x, targetPt.z, 0xc9b48a, 0.4, 8.8, 0.42);
      this.spawnVfxObject('pillar', targetPt.x, 0, targetPt.z, 0xf5be58, 1.05, 3.4);
      this.spawnVfxObject('ring', targetPt.x, 2.5, targetPt.z, 0xe6294b, 0.92, 4.6);
      this.spawnVfxObject('sigil', targetPt.x, 0.08, targetPt.z, 0xf5be58, 1.15, 7.2);
      for (let bi = 0; bi < 6; bi++) {
        const ang = (bi / 6) * Math.PI * 2;
        this.spawnVfxObject('pillar', targetPt.x + Math.cos(ang) * 5.2, 0, targetPt.z + Math.sin(ang) * 5.2, bi % 2 === 0 ? 0xe6294b : 0xffaa33, 0.78, 1.9);
        this.spawnVfxObject('bolt', targetPt.x + Math.cos(ang) * 4.4, 0, targetPt.z + Math.sin(ang) * 4.4, 0xf5be58, 0.72, 2.1);
      }
      this.spawnBurst(targetPt.x, 2.0, targetPt.z, 0xf5be58, 68, 16.0);
      this.shakeStrength = Math.max(this.shakeStrength, 1.02);
      this.hitstop = 0.072;
      let hitCount = 0;
      for (let i = this.enemies.length - 1; i >= 0; i--) {
        const e = this.enemies[i];
        if (Math.hypot(e.pos.x - targetPt.x, e.pos.z - targetPt.z) <= 15.2 + e.radius) {
          const dmg = this.stats.baseDamage * 4.25 * (this.apocalypseActive ? 1.65 : 1.0);
          this.damageEnemy(e, dmg, 155, true, 'execute');
          e.staggerTimer = Math.max(e.staggerTimer, e.kind === 'boss' ? 2.1 : 2.8);
          if (e.telegraphRing) {
            this.scene.remove(e.telegraphRing);
            e.telegraphRing = null;
          }
          hitCount++;
        }
      }
      if (hitCount > 0) {
        this.comboCount += hitCount;
        this.comboDisplayTimer = 5.0;
      }
      this.combatLogEvent = 'Sovereign Wrath · Sevenfold Ruin!';
    }
  }

  public triggerExecuteOrHarvest(): void {
    if (this.mode !== 'playing' || this.battleEnded) return;
    this.audio.unlock();

    // Cinder Bastion interactive doors, Throne sitting, Court members, War Room, Armory, & Library
    if (this.isFortress) {
      if (this.isSittingOnThrone) {
        this.audio.playHarvest();
        this.callbacks.onFortressInteract?.('throne_room');
        return;
      }
      const it = this.getNearbyFortressInteractable(4.2);
      if (it) {
        if (it.kind === 'door' && it.doorId) {
          const door = this.fortressDoors.find((d) => d.id === it.doorId);
          if (door) {
            door.isOpen = !door.isOpen;
            this.audio.playDoorCreak(door.isOpen);
            this.pushNotification(
              door.isOpen ? `OPENED · ${door.label.toUpperCase()}` : `CLOSED · ${door.label.toUpperCase()}`,
              door.isOpen ? 'Step inside' : 'Door latched',
              'gold',
              2.0,
            );
          }
          return;
        }
        if (it.id === 'station_throne') {
          this.isSittingOnThrone = true;
          this.playerPos.set(0, 1.38, -29.35);
          this.playerYaw = 0;
          this.playerVel.set(0, 0, 0);
          this.isGrounded = true;
          this.isFlying = false;
          this.isBlocking = false;
          this.audio.playFootstep(false);
          this.pushNotification('SOVEREIGN THRONE', 'Press [V] for Royal Court · [Space] to Stand', 'gold', 3.4);
          return;
        }
        this.audio.playHarvest();
        let targetId = it.id;
        if (it.id === 'station_war_table') targetId = 'war_table';
        else if (it.id === 'station_forge') targetId = 'armory';
        else if (it.id === 'station_codex' || it.id === 'station_codex_vizier') targetId = 'library';
        else if (it.id === 'station_sanctuary') targetId = 'war_table';
        else if (it.retainerId) targetId = it.retainerId;
        else if (it.id.startsWith('npc_guard_')) targetId = 'ash_soldier';
        this.callbacks.onFortressInteract?.(targetId);
      }
      return;
    }

    // Loot Chests interactable with [V]
    const chest = this.getNearbyChest(3.9);
    if (chest) {
      chest.opened = true;
      chest.lidPivot.rotation.x = -1.15;
      chest.glowMesh.visible = false;
      chest.light.intensity = 0;
      this.openedChests.add(chest.spec.id);
      this.sessionEssence += chest.spec.essence;
      this.audio.playVictoryBell();
      this.spawnShockwave(chest.spec.x, chest.spec.z, 0xf2c66d, 0.5, 5.4, 0.6);
      this.spawnBurst(chest.spec.x, chest.group.position.y + 1.0, chest.spec.z, 0xf2c66d, 26, 7.2);
      const matSummary = Object.entries(chest.spec.materials)
        .map(([k, v]) => {
          const def = CRAFTING_MATERIALS.find((m) => m.id === k);
          return `+${v} ${def?.name ?? k}`;
        })
        .join(', ');
      this.pushNotification('CHEST OPENED', `+${chest.spec.essence} Essence${matSummary ? ` · ${matSummary}` : ''}`, 'chest', 5.0);
      this.combatLogEvent = `Opened ${chest.spec.name}`;
      this.callbacks.onChestOpened?.(chest.spec.id, chest.spec.essence, chest.spec.materials);
      this.emitHud();
      return;
    }

    let harvested = 0;
    for (let i = this.remnants.length - 1; i >= 0; i--) {
      const r = this.remnants[i];
      if (r.pos.distanceTo(this.playerPos) < 13) {
        this.collectRemnant(i);
        harvested++;
      }
    }

    const target = this.findExecutableEnemy();
    if (target && !this.activeExec) {
      const execInfo = this.getWeaponExecutionInfo(this.weapon);
      const execDuration = execInfo.duration;

      this.invulnTimer = execDuration + 0.45;
      this.attackKind = 'execute';
      this.attackDuration = execDuration;
      this.attackTimer = execDuration;
      this.attackHitApplied = true;
      this.executionStyle = (this.executionStyle + 1) % 4;

      this.execFocusPos.set(target.pos.x, 1.55, target.pos.z);
      this.triggerCinematic('execution', execDuration, 0.36, 0.08);

      const dirX = target.pos.x - this.playerPos.x;
      const dirZ = target.pos.z - this.playerPos.z;
      this.playerYaw = Math.atan2(dirX, dirZ);
      this.playerPos.set(
        target.pos.x - Math.sin(this.playerYaw) * 2.05,
        0,
        target.pos.z - Math.cos(this.playerYaw) * 2.05,
      );
      target.yaw = Math.atan2(this.playerPos.x - target.pos.x, this.playerPos.z - target.pos.z);
      target.rig.root.rotation.y = target.yaw;
      target.staggerTimer = Math.max(target.staggerTimer, execDuration + 0.5);
      if (target.telegraphRing) {
        this.scene.remove(target.telegraphRing);
        target.telegraphRing = null;
      }

      const hasSov4 = this.save.unlockedSkills.includes('sov_4');
      const heal = Math.round(this.stats.maxHp * (hasSov4 ? 0.26 : 0.18));
      this.hp = Math.min(this.stats.maxHp, this.hp + heal);
      this.sorrow = Math.min(this.stats.maxSorrow, this.sorrow + 42);
      const execEssence = Math.round(target.essenceValue * 0.72 * this.stats.harvestBonus);
      this.sessionEssence += execEssence;
      this.sessionExecutions++;
      this.comboCount += 4;
      this.comboDisplayTimer = 5.2;

      const wasStealthed = this.stealthTimer > 0;
      if (wasStealthed) {
        this.stealthTimer = 0;
        this.setStealthVisual(false);
      }
      const execDmg =
        target.kind === 'boss'
          ? Math.max(Math.round(target.maxHp * 0.2), target.hp + 1)
          : wasStealthed
          ? Math.max(target.maxHp, target.hp)
          : target.hp + 9999;
      const killsTarget = target.hp - execDmg <= 0;

      // Remove from active combat AI ONLY while keeping the victim rig VISIBLE in the scene!
      const ei = this.enemies.indexOf(target);
      if (ei !== -1) this.enemies.splice(ei, 1);

      this.activeExec = {
        enemy: target,
        styleName: execInfo.label,
        archetype: execInfo.archetype,
        elapsed: 0,
        duration: execDuration,
        killsTarget,
        execDmg,
        execEssence,
        heal,
        beats: new Set<number>(),
        startVictimY: target.rig.bodyPivot.position.y,
      };
      this.audio.playHarvest();
      this.pushNotification('EXECUTION', `${execInfo.label} · ${this.weapon.name}`, 'execute', 3.6);
      this.combatLogEvent = `${execInfo.label} · ${this.weapon.name}`;
      return;
    }

    const interactable = this.getNearbyInteractable();
    if (interactable) {
      const vis = this.shrineVisuals.find((v) => v.id === interactable.id);
      if (interactable.type === 'sanctuary') {
        if (this.enemies.length > 0) {
          this.showBanner(
            'CLEAR ROOM FIRST',
            `${this.enemies.length} foe${this.enemies.length > 1 ? 's' : ''} remain in this chamber`,
            'destruction',
            2.1,
          );
          this.spawnBurst(interactable.x, 1.1, interactable.z, 0xc8382b, 10, 4.2);
          this.combatLogEvent = `Sanctuary sealed · Defeat ${this.enemies.length} remaining foes`;
          this.emitHud();
          return;
        }
        const firstLight = !this.litShrines.has(interactable.id);
        this.litShrines.add(interactable.id);
        this.hp = this.stats.maxHp;
        this.hpGhost = this.hp;
        this.stamina = this.stats.maxStamina;
        this.flasks = this.stats.flaskMax;
        if (vis) {
          (vis.flame.material as THREE.MeshBasicMaterial).opacity = 0.98;
          vis.flame.scale.setScalar(1.38);
          (vis.ring.material as THREE.MeshBasicMaterial).opacity = 0.72;
          vis.light.intensity = 28;
        }
        this.audio.playVictoryBell();
        this.spawnShockwave(interactable.x, interactable.z, 0xffaa44, 0.9, 9.6, 0.85);
        this.spawnVfxObject('pillar', interactable.x, 0, interactable.z, 0xffc86b, 1.1, 1.25);
        this.spawnVfxObject('sigil', interactable.x, 0.08, interactable.z, 0xffaa44, 1.4, 3.8);
        this.spawnBurst(interactable.x, 1.4, interactable.z, 0xffb85c, 28, 6.8);

        // Save checkpoint so the player resumes from this sanctuary instead of stage 1
        this.callbacks.onCheckpointSave?.(
          {
            regionId: this.region.id,
            zoneId: this.currentZoneId,
            shrineId: interactable.id,
            x: interactable.x,
            z: interactable.z,
            name: interactable.name,
          },
          Array.from(this.litShrines),
        );

        // Sit by the sanctuary -> fade to black screen -> rise back up
        this.sanctuaryPos.set(interactable.x, 0, interactable.z);
        this.playerYaw = Math.atan2(interactable.x - this.playerPos.x, interactable.z - this.playerPos.z);
        this.isFlying = false;
        this.isGrounded = true;
        this.playerPos.y = 0;
        this.playerVy = 0;
        this.playerVel.set(0, 0, 0);
        this.attackTimer = 0;
        this.dodgeTimer = 0;
        this.isBlocking = false;
        this.blockHeld = false;
        this.sprintHeld = false;
        this.sanctuaryRitualDuration = 3.4;
        this.sanctuaryRitualTimer = 3.4;
        this.sanctuaryRitualTitle = firstLight ? 'SANCTUARY LIT' : 'RESTED AT SANCTUARY';
        this.sanctuaryRitualSubtitle = `${interactable.name} · Checkpoint Saved · Vitality & Flasks Restored`;
        this.combatLogEvent = `Checkpoint Saved · ${interactable.name}`;
      } else if (!this.claimedRelics.has(interactable.id)) {
        this.claimedRelics.add(interactable.id);
        const bonus = interactable.essenceBonus ?? 100;
        this.sessionEssence += bonus;
        this.sorrow = this.stats.maxSorrow;
        if (vis) {
          vis.flame.visible = false;
          vis.ring.visible = false;
          vis.light.intensity = 0;
        }
        this.audio.playHarvest();
        this.spawnShockwave(interactable.x, interactable.z, 0xb47bff, 0.9, 7.6, 0.65);
        this.spawnBurst(interactable.x, 1.6, interactable.z, 0xb47bff, 24, 6.8);
        this.showBanner('RELIC CLAIMED', `${interactable.name} · +${bonus} Essence`, 'sorrow', 2.8);
        this.combatLogEvent = `Claimed ${interactable.name} (+${bonus} Essence)`;
      }
      this.emitHud();
      return;
    }

    const door = this.getNearbyDoor(7.0);
    if (door && this.doorCooldown <= 0) {
      this.beginDoorTransition(door);
      return;
    }

    if (harvested > 0) {
      this.audio.playHarvest();
      this.combatLogEvent = `Harvested ${harvested} remnant${harvested > 1 ? 's' : ''}`;
    }
  }

  public triggerApocalypse(): void {
    if (this.mode !== 'playing' || this.battleEnded) return;
    if (this.apocalypseActive) {
      // Pressing G while active cleanly cancels Mourning Apocalypse
      this.cancelApocalypse(true);
      return;
    }
    if (this.sorrow < this.stats.maxSorrow * 0.75) {
      this.combatLogEvent = 'Requires 75% Sorrow';
      return;
    }
    this.audio.unlock();
    this.apocalypseActive = true;
    this.apocalypseTime = this.stats.apocalypseDuration;
    this.apocalypseBeamTimer = 0.25;
    // Massive Ultimate Empowerment: +35% Max HP & Sorrow, Instant Surge, 1.85x DMG, 55% Armor Reduction, 1.42x Speed!
    this.apocalypseBonusHp = Math.round(this.stats.maxHp * 0.35);
    this.apocalypseBonusSorrow = Math.round(this.stats.maxSorrow * 0.35);
    this.stats.maxHp += this.apocalypseBonusHp;
    this.stats.maxSorrow += this.apocalypseBonusSorrow;
    this.hp = Math.min(this.stats.maxHp, this.hp + Math.round(this.stats.maxHp * 0.45));
    this.sorrow = this.stats.maxSorrow;
    this.applyFormVisuals();
    this.execFocusPos.set(this.playerPos.x, this.playerPos.y + 1.85, this.playerPos.z);
    // No cinematic ultimate lock or center ultimate-name banner
    this.audio.playApocalypse();
    this.spawnShockwave(this.playerPos.x, this.playerPos.z, 0xf5be58, 1.2, 16.0, 0.85);
    this.spawnShockwave(this.playerPos.x, this.playerPos.z, 0xc8382b, 0.8, 12.2, 0.68);
    this.pushNotification('ASCENDED', '+35% Power · Damage Surge Active', 'gold', 3.8);
    this.shakeStrength = 0.6;

    for (let i = this.enemies.length - 1; i >= 0; i--) {
      const e = this.enemies[i];
      if (e.pos.distanceTo(this.playerPos) < 13) {
        this.damageEnemy(e, this.stats.baseDamage * 2.6, 70, true, 'crit');
      }
    }
  }

  public triggerFlask(): void {
    if (this.mode !== 'playing' || this.battleEnded || this.flasks <= 0) return;
    if (this.hp >= this.stats.maxHp) return;
    this.audio.unlock();
    this.flasks--;
    this.attackKind = 'flask';
    this.attackDuration = 0.5;
    this.attackTimer = 0.5;
    this.attackHitApplied = true;
    const heal = Math.round(this.stats.maxHp * this.stats.flaskHeal);
    this.hp = Math.min(this.stats.maxHp, this.hp + heal);
    this.audio.playHarvest();
    this.spawnShockwave(this.playerPos.x, this.playerPos.z, 0x8fa8ff, 0.5, 4.2, 0.52);
    this.spawnBurst(this.playerPos.x, 1.25, this.playerPos.z, 0xb47bff, 22, 5.8);
    this.spawnDamageNumber(this.playerPos, `+${heal}`, 'sorrow');
    this.combatLogEvent = `Vitality Restored (+${heal})`;
  }

  private triggerSlashArc(tilt: number, scale: number): void {
    if (!this.slashArcMesh) return;
    this.slashArcTimer = 0.28;
    this.fpSwingRecoil = 1.0;
    this.slashArcMesh.position.set(this.playerPos.x, this.playerPos.y + 1.38, this.playerPos.z);
    this.slashArcMesh.rotation.set(-Math.PI / 2, tilt, -this.playerYaw + Math.PI / 2);
    this.slashArcMesh.scale.setScalar(scale * (this.weapon.reach / 3.9));
    const colHex = this.apocalypseActive ? 0xf52855 : this.form === 'destruction' ? 0xff6b44 : 0xb47bff;
    (this.slashArcMesh.material as THREE.MeshBasicMaterial).color.setHex(colHex);
    (this.slashArcMesh.material as THREE.MeshBasicMaterial).opacity = 0.96;
    // Steel slash resonance + secondary inner shock crescent + swept blade sparks
    this.audio.playSteelSlash(scale > 1.35, this.comboStep);
    const fwdX = this.playerPos.x + Math.sin(this.playerYaw) * 2.25;
    const fwdZ = this.playerPos.z + Math.cos(this.playerYaw) * 2.25;
    this.spawnShockwave(fwdX, fwdZ, colHex, 0.35, 2.2 * scale, 0.22);
    this.spawnBurst(fwdX, this.playerPos.y + 1.42, fwdZ, colHex, 11, 6.8);
  }

  private findExecutableEnemy(): EnemyEntity | null {
    let best: EnemyEntity | null = null;
    let bestDist = this.stealthTimer > 0 ? 8.8 : 7.4;
    for (const e of this.enemies) {
      const canExec =
        e.kind === 'boss'
          ? e.hp / e.maxHp <= 0.2
          : this.stealthTimer > 0 || e.staggerTimer > 0 || e.hp / e.maxHp <= 0.34;
      if (!canExec) continue;
      const d = e.pos.distanceTo(this.playerPos);
      if (d < bestDist) {
        bestDist = d;
        best = e;
      }
    }
    return best;
  }

  private getInputDirection(): THREE.Vector3 {
    _v1.set(0, 0, 0);
    if (this.keys.has('KeyW') || this.keys.has('ArrowUp')) _v1.z -= 1;
    if (this.keys.has('KeyS') || this.keys.has('ArrowDown')) _v1.z += 1;
    if (this.keys.has('KeyA') || this.keys.has('ArrowLeft')) _v1.x -= 1;
    if (this.keys.has('KeyD') || this.keys.has('ArrowRight')) _v1.x += 1;
    if (_v1.lengthSq() > 0) {
      _v1.normalize();
      const s = Math.sin(this.camYaw);
      const c = Math.cos(this.camYaw);
      const rx = _v1.x * c + _v1.z * s;
      const rz = -_v1.x * s + _v1.z * c;
      _v1.set(rx, 0, rz);
    }
    return _v1;
  }

  private resolveAttackHit(): void {
    const has = (id: string) => this.save.unlockedSkills.includes(id);

    // Allow striking the Cinder Bastion Training Dummy for live damage feedback
    if (this.isFortress && this.trainingDummy) {
      const td = this.trainingDummy;
      const d = Math.hypot(td.x - this.playerPos.x, td.z - this.playerPos.z);
      if (d <= this.weapon.reach + 1.8) {
        const isCrit = Math.random() < this.stats.critChance;
        const dmg = Math.round(this.stats.baseDamage * (this.attackKind === 'heavy' ? 1.8 : 1.0) * (isCrit ? 1.65 : 1.0));
        this.spawnDamageNumber(new THREE.Vector3(td.x, td.y + 1.9, td.z), `${dmg}`, isCrit ? 'crit' : 'normal');
        this.spawnBurst(td.x, td.y + 1.4, td.z, 0xe8b45c, 8, 5.2);
        td.shake = 1.0;
        this.audio.playHit(isCrit, false);
        this.comboCount++;
        this.comboDisplayTimer = 3.2;
      }
      return;
    }

    // Allow player attacks near destructible oil casks or crumbling pillars to detonate traps onto foes!
    for (const tr of this.traps) {
      if (tr.destroyed || tr.cooldownLeft > 0) continue;
      if (tr.spec.kind === 'oil_cask' || tr.spec.kind === 'crumbling_pillar') {
        if (Math.hypot(tr.spec.x - this.playerPos.x, tr.spec.z - this.playerPos.z) <= this.weapon.reach + 2.4) {
          this.detonateTrap(tr, 'your strike');
        }
      }
    }

    if (this.attackKind === 'light') {
      const reach = this.weapon.reach + (this.apocalypseActive ? 1.15 : 0);
      const isFinisher = this.comboStep === 3;
      const dmgMult =
        (isFinisher ? 1.62 : this.comboStep === 2 ? 1.24 : 1.0) *
        (this.form === 'destruction' ? 1.16 : 0.96) *
        (this.apocalypseActive ? 1.55 : 1.0);
      const hits: EnemyEntity[] = [];
      for (const e of this.enemies) {
        _v2.subVectors(e.pos, this.playerPos).setY(0);
        const dist = _v2.length();
        const verticalReachOk = Math.abs(e.rig.bodyPivot.position.y - this.playerPos.y) <= 3.1;
        if (verticalReachOk && dist <= reach + e.radius) {
          const angle = Math.atan2(_v2.x, _v2.z);
          let diff = angle - this.playerYaw;
          while (diff > Math.PI) diff -= Math.PI * 2;
          while (diff < -Math.PI) diff += Math.PI * 2;
          if (Math.abs(diff) <= this.weapon.arcAngle * (isFinisher ? 1.0 : 0.68) || dist < 2.2) {
            hits.push(e);
          }
        }
      }
      if (hits.length > 0) {
        this.comboCount += hits.length;
        this.comboDisplayTimer = 3.8;
        this.hitstop = isFinisher ? 0.062 : this.comboStep === 2 ? 0.044 : 0.03;
        this.shakeStrength = Math.max(this.shakeStrength, isFinisher ? 0.42 : this.comboStep === 2 ? 0.28 : 0.18);
        for (let hi = 0; hi < hits.length; hi++) {
          const e = hits[hi];
          if (this.stealthTimer > 0 && hi === 0) {
            this.stealthTimer = 0;
            this.setStealthVisual(false);
            const execCap = e.kind === 'boss' ? Math.round(e.maxHp * 0.2) : Math.max(e.maxHp, e.hp);
            this.damageEnemy(e, execCap, 999, true, 'execute');
            this.pushNotification(
              e.kind === 'boss' ? 'SHADOW STRIKE (BOSS)' : 'SHADOW EXECUTION',
              e.kind === 'boss' ? `${e.name} · 20% Max HP` : `${e.name} · 100% Max HP`,
              'execute',
              3.4,
            );
          } else {
            const isCrit = Math.random() < this.stats.critChance + (this.getWeaponElementEffect(this.weapon).critBonus ?? 0);
            const dmg =
              this.stats.baseDamage *
              dmgMult *
              (isCrit ? 1.65 : 1.0) *
              (has('dest_4') && (e.staggerTimer > 0 || e.kind === 'boss') ? 1.25 : 1.0);
            const stagger = (isFinisher ? 34 : this.comboStep === 2 ? 22 : 16) * this.weapon.staggerMult * (1 + this.save.retainerRanks.first_knight * 0.1);
            this.damageEnemy(e, dmg, stagger, isCrit, isCrit ? 'crit' : 'normal');
          }
          const sorrowGain =
            (this.form === 'sorrow' ? 11 : 7) *
            this.stats.sorrowBonus *
            (has('sorrow_3') ? 1.18 : 1.0);
          this.sorrow = Math.min(this.stats.maxSorrow, this.sorrow + sorrowGain);
          if (this.apocalypseActive && has('sorrow_4')) {
            this.hp = Math.min(this.stats.maxHp, this.hp + 9);
          }
        }
        this.audio.playHit(isFinisher || this.comboStep === 2, hits.length > 1);
        this.audio.playWeaponResonance(isFinisher || this.comboStep === 2, hits.length > 1);
      }
    } else if (this.attackKind === 'heavy') {
      const wid = this.weapon.id;
      const isWhipReap = wid === 'thorn_whip' || wid === 'blood_scythe' || wid === 'void_kusarigama' || wid === 'parasite_symbiote';
      const isSeismic = wid === 'grave_anchor' || wid === 'cataclysm_maul' || wid === 'blight_censer' || wid === 'ruinbreaker' || wid === 'ribcage_flail';
      const isPounce = wid === 'nightmare_claws' || wid === 'ashfangs' || wid === 'hollow_fists' || wid === 'iron_tonfa' || wid === 'clockwork_saw';
      const isStorm = wid === 'eclipse_halberd' || wid === 'plague_halberd' || wid === 'soul_katana';
      const isCyclone = wid === 'seraph_fan';
      const radius = (this.weapon.reach + (isSeismic ? 4.4 : isWhipReap ? 5.2 : 3.0)) * (has('dest_3') ? 1.3 : 1.0);
      const airBonus = !this.isGrounded ? 1.35 : 1.0;
      const dmgMult =
        (isSeismic ? 2.85 : isStorm ? 2.6 : 2.35) *
        airBonus *
        (this.form === 'destruction' ? 1.28 : 1.0) *
        (has('dest_1') ? 1.15 : 1.0) *
        (this.apocalypseActive ? 1.85 : 1.0);
      const ringColor = this.apocalypseActive ? 0xf52855 : this.form === 'destruction' ? 0xe6294b : 0xb47bff;
      // Forward lunge for Pounce / Storm / Wave weapons
      if (isPounce || isStorm) {
        this.playerVel.x = Math.sin(this.playerYaw) * (isStorm ? 16 : 19);
        this.playerVel.z = Math.cos(this.playerYaw) * (isStorm ? 16 : 19);
      } else if (!isWhipReap && !isSeismic && !isCyclone) {
        // Greatswords launch a traveling sorrow/ruin blade wave!
        this.firePlayerProjectile(this.playerYaw, this.stats.baseDamage * 1.45, ringColor, 28, 36, true, true, 'sorrow');
      }
      this.spawnShockwave(this.playerPos.x, this.playerPos.z, ringColor, 0.9, radius, isSeismic ? 0.62 : 0.5);
      this.audio.playShockwave();
      this.shakeStrength = isSeismic ? 0.72 : 0.56;
      this.hitstop = isSeismic ? 0.095 : 0.072;

      let count = 0;
      for (let i = this.enemies.length - 1; i >= 0; i--) {
        const e = this.enemies[i];
        if (e.pos.distanceTo(this.playerPos) <= radius + e.radius) {
          // Whip/Scythe/Cyclone yank enemies inward!
          if ((isWhipReap || isCyclone) && e.kind !== 'boss') {
            this.activePullTargets.push({ enemy: e, timer: 0.35 });
          }
          // Heavy RMB always breaks active enemy shields!
          if (e.shieldActive) {
            e.shieldActive = false;
            e.shieldTimer = 4.5;
            e.staggerTimer = Math.max(e.staggerTimer, 1.8);
            this.spawnDamageNumber(e.pos, 'GUARD BREAK', 'crit');
          }
          if (this.stealthTimer > 0 && count === 0) {
            this.stealthTimer = 0;
            this.setStealthVisual(false);
            const execCap = e.kind === 'boss' ? Math.round(e.maxHp * 0.2) : Math.max(e.maxHp, e.hp);
            this.damageEnemy(e, execCap, 999, true, 'execute');
            this.pushNotification(
              e.kind === 'boss' ? 'SHADOW STRIKE (BOSS)' : 'SHADOW EXECUTION',
              e.kind === 'boss' ? `${e.name} · 20% Max HP` : `${e.name} · 100% Max HP`,
              'execute',
              3.4,
            );
          } else {
            const isCrit = Math.random() < this.stats.critChance + (this.getWeaponElementEffect(this.weapon).critBonus ?? 0) + (isStorm ? 0.25 : 0.12);
            const dmg =
              this.stats.baseDamage *
              dmgMult *
              (isCrit ? 1.55 : 1.0) *
              (has('dest_4') && (e.staggerTimer > 0 || e.kind === 'boss') ? 1.25 : 1.0);
            const stagger = (isSeismic ? 88 : 54) * this.weapon.staggerMult * (has('dest_2') ? 1.35 : 1.0);
            this.damageEnemy(e, dmg, stagger, isCrit, 'crit');
          }
          count++;
        }
      }
      if (count > 0) {
        this.comboCount += count;
        this.comboDisplayTimer = 4.0;
        this.combatLogEvent = isSeismic ? 'Seismic Drop!' : isWhipReap ? 'Reaper Lash!' : isPounce ? 'Predator Pounce!' : isStorm ? 'Storm Pierce!' : isCyclone ? 'Tempest Cyclone!' : 'Sovereign Cleave!';
      }
    } else if (this.attackKind === 'drain') {
      const hasSorrow2 = has('sorrow_2');
      let totalHeal = 0;
      let totalSorrow = 0;
      for (let i = this.enemies.length - 1; i >= 0; i--) {
        const e = this.enemies[i];
        if (e.pos.distanceTo(this.playerPos) <= 11.4 + e.radius) {
          const dmg = this.stats.baseDamage * 1.05 * this.stats.sorrowBonus;
          this.damageEnemy(e, dmg, 14, false, 'sorrow');
          totalHeal += hasSorrow2 ? 38 : 28;
          totalSorrow += 18 * this.stats.sorrowBonus;
          this.spawnBurst(e.pos.x, e.rig.bodyPivot.position.y + 1.3, e.pos.z, 0xb47bff, 10, 5.8);
          const sMat = new THREE.MeshBasicMaterial({ color: 0xd09eff, transparent: true, opacity: 0.92, toneMapped: false });
          const sMesh = new THREE.Mesh(this.chainGeo, sMat);
          this.scene.add(sMesh);
          this.pullTethers.push({ mesh: sMesh, enemy: e, life: 0.48, maxLife: 0.48, color: 0xd09eff });
        }
      }
      if (totalHeal > 0) {
        this.hp = Math.min(this.stats.maxHp, this.hp + totalHeal);
        this.sorrow = Math.min(this.stats.maxSorrow, this.sorrow + totalSorrow);
        this.spawnDamageNumber(this.playerPos, `+${totalHeal}`, 'sorrow');
        this.combatLogEvent = `Soul Drain · +${totalHeal} Vitality`;
      }
    }
  }

  private getWeaponExecutionInfo(w: WeaponDef): {
    archetype: ActiveExecution['archetype'];
    label: string;
    duration: number;
  } {
    const id = w.id;
    const style = w.rangedStyle;
    if (style === 'chakram' || id === 'phantom_chakram') {
      return { archetype: 'chakram', label: 'CHAKRAM DECAPITATION', duration: 2.65 };
    }
    if (id === 'blood_scythe') {
      return { archetype: 'scythe', label: 'SCYTHE SOUL-REAP', duration: 2.7 };
    }
    if (id === 'thorn_whip' || id === 'void_kusarigama' || id === 'parasite_symbiote') {
      return { archetype: 'whip', label: 'CHAIN STRANGULATION', duration: 2.65 };
    }
    if (id === 'grave_anchor' || id === 'cataclysm_maul' || id === 'ruinbreaker' || id === 'ribcage_flail' || id === 'blight_censer') {
      return { archetype: 'hammer', label: 'COLOSSAL SKULL-CRUSH', duration: 2.85 };
    }
    if (id === 'nightmare_claws' || id === 'ashfangs' || id === 'hollow_fists' || id === 'iron_tonfa' || id === 'clockwork_saw') {
      return { archetype: 'claws', label: 'SAVAGE EVISCERATION', duration: 2.55 };
    }
    if (id === 'soul_katana' || id === 'astral_blades') {
      return { archetype: 'katana', label: 'IAIDO SEVER', duration: 2.55 };
    }
    if (id === 'eclipse_halberd' || id === 'plague_halberd' || id === 'solar_javelin' || style === 'javelin') {
      return { archetype: 'spear', label: 'SKY-NAIL IMPALEMENT', duration: 2.7 };
    }
    if (style === 'cannon' || style === 'shotgun' || style === 'railgun' || style === 'pistols') {
      return { archetype: 'cannon', label: 'POINT-BLANK EXECUTION', duration: 2.45 };
    }
    if (style === 'bow' || style === 'greatbow' || style === 'crossbow' || style === 'repeater') {
      return { archetype: 'bow', label: 'PINNING VOLLEY', duration: 2.5 };
    }
    if (style === 'summon_swords') {
      return { archetype: 'summon', label: 'THOUSAND-BLADE STORM', duration: 2.8 };
    }
    if (id === 'seraph_fan') {
      return { archetype: 'fan', label: 'GALE SHREDDER', duration: 2.6 };
    }
    if (style === 'staff' || style === 'orb' || style === 'harp' || style === 'organ' || style === 'prism' || style === 'swarm' || style === 'flamethrower') {
      return { archetype: 'staff', label: 'ASTRAL IMPLOSION', duration: 2.7 };
    }
    return { archetype: 'greatsword', label: 'SOVEREIGN GUILLOTINE', duration: 2.8 };
  }

  private getWeaponElementEffect(w: WeaponDef): {
    element: 'fire' | 'ice' | 'lightning' | 'poison' | 'bleed' | 'root' | 'void' | 'holy' | 'wind';
    color: number;
    label: string;
    dmgBonus: number;
    critBonus: number;
    staggerBonus: number;
    lifestealPct: number;
  } {
    const s = getWeaponStrengths(w);
    return {
      element: s.element,
      color: s.color,
      label: s.label,
      dmgBonus: s.dmgBonus,
      critBonus: s.critBonus,
      staggerBonus: s.staggerBonus,
      lifestealPct: s.lifestealPct,
    };
  }

  private applyWeaponElement(e: EnemyEntity, w: WeaponDef, scale = 1): void {
    if (e.hp <= 0) return;
    const fx = this.getWeaponElementEffect(w);
    const isBoss = e.kind === 'boss';
    switch (fx.element) {
      case 'fire':
        e.burnTimer = Math.max(e.burnTimer ?? 0, (isBoss ? 2.6 : 4.0) * scale);
        e.burnDps = Math.max(e.burnDps ?? 0, Math.round(this.stats.baseDamage * 0.24));
        this.spawnBurst(e.pos.x, 1.35, e.pos.z, fx.color, 5, 4.4);
        break;
      case 'ice':
        e.slowTimer = Math.max(e.slowTimer ?? 0, (isBoss ? 2.2 : 3.8) * scale);
        if (Math.random() < (isBoss ? 0.14 : 0.32) * scale) {
          e.freezeTimer = Math.max(e.freezeTimer ?? 0, isBoss ? 0.95 : 1.85);
          this.spawnVfxObject('spire', e.pos.x, 0, e.pos.z, fx.color, 0.72, 0.75);
          this.spawnDamageNumber(e.pos, 'FROZEN', 'ice');
        }
        break;
      case 'lightning':
        e.shockTimer = Math.max(e.shockTimer ?? 0, (isBoss ? 1.8 : 2.8) * scale);
        e.poise -= 12 * scale;
        if (Math.random() < 0.35) {
          this.spawnVfxObject('bolt', e.pos.x, 0.2, e.pos.z, fx.color, 0.28, 0.85);
        }
        break;
      case 'poison':
        e.poisonTimer = Math.max(e.poisonTimer ?? 0, (isBoss ? 3.2 : 4.8) * scale);
        e.poisonDps = Math.max(e.poisonDps ?? 0, Math.round(this.stats.baseDamage * 0.2));
        this.spawnBurst(e.pos.x, 1.2, e.pos.z, fx.color, 4, 3.6);
        break;
      case 'bleed':
        e.bleedTimer = Math.max(e.bleedTimer ?? 0, (isBoss ? 2.6 : 4.0) * scale);
        e.bleedDps = Math.max(e.bleedDps ?? 0, Math.round(this.stats.baseDamage * 0.22));
        break;
      case 'root':
        if (Math.random() < (isBoss ? 0.18 : 0.38) * scale) {
          e.rootTimer = Math.max(e.rootTimer ?? 0, isBoss ? 1.15 : 2.4);
          this.spawnVfxObject('sigil', e.pos.x, 0.06, e.pos.z, fx.color, 0.9, 1.5);
          this.spawnDamageNumber(e.pos, 'ROOTED', 'poison');
        }
        break;
      case 'holy':
        if (Math.random() < 0.28 * scale) {
          const smite = Math.round(this.stats.baseDamage * 0.28);
          e.hp -= smite;
          this.spawnVfxObject('pillar', e.pos.x, 0, e.pos.z, fx.color, 0.42, 0.52);
          this.spawnDamageNumber(e.pos, `${smite}`, 'crit');
        }
        break;
      case 'wind':
        e.slowTimer = Math.max(e.slowTimer ?? 0, 1.6 * scale);
        if (!isBoss) e.vel.y = 0;
        break;
      case 'void':
        e.slowTimer = Math.max(e.slowTimer ?? 0, 1.4 * scale);
        this.sorrow = Math.min(this.stats.maxSorrow, this.sorrow + 3 * scale);
        break;
    }
  }

  private damageEnemy(
    e: EnemyEntity,
    rawDmg: number,
    stagger: number,
    crit: boolean,
    tone: FloatingDamageNumber['tone'] = 'normal',
    skipElement = false,
  ): void {
    const wStrength = this.getWeaponElementEffect(this.weapon);
    let amount = Math.round(rawDmg * (skipElement ? 1.0 : wStrength.dmgBonus));
    if (!e.aggro) {
      if (e.kind === 'boss') this.awakenBoss(e);
      else e.aggro = true;
    }
    // Shield-blocking enemies mitigate light frontal strikes with metallic sparks & clang!
    if (e.shieldActive && tone !== 'execute' && tone !== 'crit' && stagger < 45) {
      const toPlayerX = this.playerPos.x - e.pos.x;
      const toPlayerZ = this.playerPos.z - e.pos.z;
      const dot = (Math.sin(e.yaw) * toPlayerX + Math.cos(e.yaw) * toPlayerZ) / Math.max(0.01, Math.hypot(toPlayerX, toPlayerZ));
      if (dot > 0.25) {
        amount = Math.max(1, Math.round(amount * 0.38));
        this.audio.playShieldClang();
        this.spawnBurst(e.pos.x + Math.sin(e.yaw) * 0.7, 1.4, e.pos.z + Math.cos(e.yaw) * 0.7, 0xffd27a, 10, 6.2);
      }
    }
    e.hp -= amount;
    e.hitFlash = 0.14;
    e.poise -= stagger * (skipElement ? 1.0 : wStrength.staggerBonus);
    if (!skipElement && wStrength.lifestealPct > 0) {
      this.hp = Math.min(this.stats.maxHp, this.hp + Math.max(1, Math.round(amount * wStrength.lifestealPct)));
    }
    this.spawnDamageNumber(e.pos, `${amount}`, tone);
    if (!skipElement && e.hp > 0) {
      this.applyWeaponElement(e, this.weapon, crit ? 1.3 : 1.0);
    }

    if (e.poise <= 0 && e.staggerTimer <= 0 && e.hp > 0) {
      e.staggerTimer = e.kind === 'boss' ? 3.2 : 2.8;
      e.poise = e.maxPoise;
      if (e.telegraphRing) {
        this.scene.remove(e.telegraphRing);
        e.telegraphRing = null;
      }
      e.state = 'recover';
      this.spawnBurst(e.pos.x, 1.75, e.pos.z, 0xf5be58, 16, 6.5);
    }

    _v3.subVectors(e.pos, this.playerPos).setY(0).normalize();
    const kb = e.kind === 'boss' ? 2.0 : 5.4;
    e.vel.addScaledVector(_v3, kb);

    this.spawnBurst(e.pos.x, 1.3, e.pos.z, crit ? 0xf5be58 : 0xa31412, crit ? 16 : 9, 7.2);
    this.audio.playArmorImpact(stagger >= 45 || tone === 'execute', crit);
    if (crit || tone === 'execute') {
      this.spawnBloodDecal(e.pos.x, e.pos.z, 0.78);
    }

    // Multi-phase Demon Emperor / Final Boss progression
    if (e.kind === 'boss' && this.activeZoneBoss?.isFinalBoss && this.activeZoneBoss.phases && e.hp > 0) {
      const ratio = e.hp / e.maxHp;
      const targetPhase = ratio < 0.25 ? 3 : ratio < 0.5 ? 2 : ratio < 0.75 ? 1 : 0;
      if (targetPhase > e.bossPhase) {
        e.bossPhase = targetPhase;
        this.audio.playBossRoar();
        this.spawnShockwave(e.pos.x, e.pos.z, targetPhase === 3 ? 0xc8382b : 0xf5be58, 1.6, 16, 0.9);
        this.bossFocusPos.set(e.pos.x, 2.5, e.pos.z);
        this.triggerCinematic('phase_shift', 1.55, 0.36, 0.045);
        this.shakeStrength = 0.8;
        this.showBanner(
          e.name,
          this.activeZoneBoss.phases[targetPhase] ?? this.activeZoneBoss.title,
          targetPhase === 3 ? 'destruction' : 'gold',
          3.6,
        );
        if (targetPhase === 3) {
          e.rig.accentMat.color.setHex(0xe84026);
          e.rig.accentMat.emissive.setHex(0xc8382b);
          e.rig.accentMat.emissiveIntensity = 0.85;
          this.sorrow = this.stats.maxSorrow;
          this.combatLogEvent = 'The Mourning Apocalypse is ready';
        }
      }
    }

    if (e.hp <= 0) {
      this.killEnemy(e);
    }
  }

  private turnIntoCorpse(e: EnemyEntity, goreScale = 1.0, sideFallOverride?: number): void {
    // Keep victim's physical body GROUNDED FLAT & drenched in blood — NEVER floating weapons or hovering rigs!
    if (e.telegraphRing) {
      this.scene.remove(e.telegraphRing);
      e.telegraphRing = null;
    }
    e.rig.hpBarGroup.visible = false;
    if (e.rig.shieldGuard) e.rig.shieldGuard.visible = false;
    if (e.rig.bossHalo) e.rig.bossHalo.visible = false;
    e.rig.bodyMat.emissive.setHex(0x280306);
    e.rig.bodyMat.emissiveIntensity = 0.18;
    e.rig.bodyMat.color.lerp(new THREE.Color(0x4a080c), 0.65);

    const sideFall = sideFallOverride ?? (Math.random() > 0.5 ? 1 : -1);
    // Detach any weapon/tool child (index >= 1) from rightArm and drop it FLAT on the stone floor beside the corpse!
    const arm = e.rig.rightArm;
    while (arm.children.length > 1) {
      const weap = arm.children[1];
      arm.remove(weap);
      e.rig.root.add(weap);
      const dropAngle = Math.random() * Math.PI * 2;
      weap.position.set(Math.cos(dropAngle) * (e.kind === 'boss' ? 1.85 : 1.05), 0.09, Math.sin(dropAngle) * (e.kind === 'boss' ? 1.85 : 1.05));
      weap.rotation.set(Math.PI / 2, dropAngle, 0.25);
    }

    // Ground the root flat at y = 0 (fixes flying/hovering enemies turning into floating corpses!)
    e.rig.root.position.set(e.pos.x, 0, e.pos.z);
    e.rig.bodyPivot.position.set(0, e.kind === 'boss' ? 0.34 : 0.16, 0);
    // Sprawl corpse naturally flat onto its back/side with limp arms, legs, and folded wings
    e.rig.bodyPivot.rotation.set(-Math.PI * 0.49, (Math.random() - 0.5) * 0.35, sideFall * 0.22);
    e.rig.rightArm.rotation.set(0.25, 0.15, 1.35 * sideFall);
    e.rig.leftArm.rotation.set(0.18, -0.2, -1.25 * sideFall);
    e.rig.leftLeg.rotation.set(0.08, 0, -0.28);
    e.rig.rightLeg.rotation.set(-0.08, 0, 0.24);
    if (e.rig.wings) {
      e.rig.wings.forEach((w, idx) => {
        const s = idx % 2 === 0 ? -1 : 1;
        w.rotation.set(0.18, s * 0.28, s * -1.05);
      });
    }
    this.scene.add(e.rig.root);

    // Thick crimson gore pool + splatter satellites beneath the fallen body
    const poolMat = new THREE.MeshBasicMaterial({
      map: this.bloodDecalTex,
      color: 0x6e060b,
      transparent: true,
      opacity: 0.92,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -3,
      polygonOffsetUnits: -3,
    });
    const bloodPool = new THREE.Mesh(this.bloodDecalGeo, poolMat);
    bloodPool.rotation.x = -Math.PI / 2;
    bloodPool.rotation.z = Math.random() * Math.PI * 2;
    bloodPool.position.set(e.pos.x, 0.055, e.pos.z);
    bloodPool.scale.setScalar((e.kind === 'boss' ? 3.1 : 1.65) * goreScale);
    bloodPool.renderOrder = 4;
    this.scene.add(bloodPool);

    this.spawnBloodDecal(e.pos.x + (Math.random() - 0.5) * 1.4, e.pos.z + (Math.random() - 0.5) * 1.4, 0.95 * goreScale);
    this.spawnBloodDecal(e.pos.x + (Math.random() - 0.5) * 1.6, e.pos.z + (Math.random() - 0.5) * 1.6, 0.78 * goreScale);

    this.corpses.push({ root: e.rig.root, life: 120, bloodPool });
    while (this.corpses.length > 28) {
      const oldest = this.corpses.shift();
      if (oldest) {
        this.scene.remove(oldest.root);
        if (oldest.bloodPool) {
          this.scene.remove(oldest.bloodPool);
          (oldest.bloodPool.material as THREE.Material).dispose();
        }
      }
    }
  }

  private killEnemy(e: EnemyEntity, skipRemnantRemove = false): void {
    const idx = this.enemies.indexOf(e);
    if (idx !== -1) this.enemies.splice(idx, 1);
    else if (!skipRemnantRemove) return;

    if (e.telegraphRing) {
      this.scene.remove(e.telegraphRing);
      e.telegraphRing = null;
    }
    e.rig.hpBarGroup.visible = false;
    if (e.rig.shieldGuard) e.rig.shieldGuard.visible = false;

    // Launch choreographed multi-stage dying animation before settling as a grounded corpse!
    this.dyingEnemies.push({
      enemy: e,
      elapsed: 0,
      duration: e.kind === 'boss' ? 2.4 : 0.92,
      sideFall: Math.random() > 0.5 ? 1 : -1,
      startRootY: e.rig.root.position.y,
      startBodyY: e.rig.bodyPivot.position.y,
      goreScale: skipRemnantRemove ? 1.45 : 1.0,
      beats: new Set<number>(),
    });

    this.sessionKills++;
    const ess = Math.round(e.essenceValue * this.stats.harvestBonus);
    this.sessionEssence += ess;
    this.sorrow = Math.min(this.stats.maxSorrow, this.sorrow + (e.kind === 'boss' ? 40 : 12));

    // Enemy & Boss Material Loot Drops for Forging / Upgrades
    const drop = rollMaterialDropForEnemy(this.region.id, e.kind);
    if (drop) {
      const mDef = CRAFTING_MATERIALS.find((m) => m.id === drop.materialId);
      this.pushNotification('LOOT DROPPED', `+${drop.amount} ${mDef?.name ?? drop.materialId}`, 'loot', 3.8);
      this.callbacks.onLootDrop?.(drop.materialId, drop.amount);
    }

    this.spawnBloodDecal(e.pos.x, e.pos.z, e.kind === 'boss' ? 2.2 : 1.15);
    this.spawnBurst(e.pos.x, 1.25, e.pos.z, 0xb01512, e.kind === 'boss' ? 56 : 26, 9.8);
    this.spawnBurst(e.pos.x, 1.45, e.pos.z, 0x70060a, e.kind === 'boss' ? 36 : 16, 7.6);
    this.spawnBurst(e.pos.x, 1.45, e.pos.z, 0xb47bff, e.kind === 'boss' ? 28 : 11, 6.5);

    const orb = new THREE.Mesh(
      this.orbGeo,
      new THREE.MeshBasicMaterial({
        color: e.kind === 'boss' ? 0xf5be58 : 0xb47bff,
        toneMapped: false,
      }),
    );
    orb.position.set(e.pos.x, 0.9, e.pos.z);
    this.scene.add(orb);
    this.remnants.push({
      mesh: orb,
      pos: orb.position,
      essence: Math.round(e.essenceValue * 0.45 * this.stats.harvestBonus),
      sorrow: 18,
      heal: 22,
      life: 16,
      bobPhase: Math.random() * 6,
    });

    if (e.kind === 'boss') {
      this.defeatedBossZones.add(this.currentZoneId);
      this.cancelApocalypse(false);
      this.cinematicBars = 1.0;
      this.hitstop = 0.14;
      this.shakeStrength = 0.85;
      const isFinalSanctum = this.activeZoneBoss ? this.activeZoneBoss.isFinalSanctumBoss : true;
      if (isFinalSanctum) {
        this.finishBattle(true);
      } else {
        const healBonus = Math.round(this.stats.maxHp * 0.4);
        this.hp = Math.min(this.stats.maxHp, this.hp + healBonus);
        this.flasks = Math.min(this.stats.flaskMax, this.flasks + 1);
        this.sorrow = this.stats.maxSorrow;
        this.audio.setMusicMode('explore');
        this.audio.playVictoryBell();
        const nextDoor = getZoneById(this.currentZoneId, this.layout).northDoor;
        this.pushNotification(
          'BOSS VANQUISHED',
          nextDoor ? `Northern Passage Unsealed · ${nextDoor.targetZoneName}` : 'Sanctum Guardian Defeated',
          'gold',
          4.8,
        );
        this.combatLogEvent = `Passage Unsealed · +${healBonus} HP & +1 Flask`;
        if (this.activeZoneBoss?.bossKey) {
          this.callbacks.onMidBossDefeated?.(this.region.id, this.activeZoneBoss.bossKey);
        }
      }
    }
  }

  private collectRemnant(index: number): void {
    const r = this.remnants[index];
    this.remnants.splice(index, 1);
    this.scene.remove(r.mesh);
    this.sessionEssence += r.essence;
    this.sorrow = Math.min(this.stats.maxSorrow, this.sorrow + r.sorrow);
    this.hp = Math.min(this.stats.maxHp, this.hp + r.heal);
  }

  private finishBattle(victory: boolean): void {
    if (this.battleEnded) return;
    this.battleEnded = true;
    this.mode = 'paused';
    this.keys.clear();

    if (victory) {
      this.audio.playVictoryBell();
    }

    const firstClear = victory && !this.save.conqueredRegions.includes(this.region.id);
    const totalEssence = Math.round(
      this.sessionEssence + (victory ? this.region.essenceReward * (firstClear ? 1.0 : 0.45) : 0),
    );
    const xpEarned = victory
      ? Math.round(160 + this.region.recommendedLevel * 65 + this.sessionKills * 12)
      : Math.round(this.sessionKills * 10);

    this.callbacks.onBattleEnd({
      regionId: this.region.id,
      victory,
      kills: this.sessionKills,
      executions: this.sessionExecutions,
      essenceEarned: totalEssence,
      xpEarned,
      firstClear,
      fragmentEarned: firstClear ? this.region.fragmentName : null,
      leveledUp: false,
      levelsGained: 0,
      isFinalVictory: victory && !!(this.activeZoneBoss?.isFinalBoss ?? this.region.isFinalBoss),
    });
  }

  private spawnShockwave(
    x: number,
    z: number,
    color: number,
    startScale: number,
    endScale: number,
    duration: number,
  ): void {
    const mat = new THREE.MeshBasicMaterial({
      color,
      transparent: true,
      opacity: 0.72,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const mesh = new THREE.Mesh(this.ringGeo, mat);
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.set(x, 0.14, z);
    mesh.scale.setScalar(startScale);
    this.scene.add(mesh);
    this.shockwaves.push({ mesh, life: duration, maxLife: duration, startScale, endScale });
  }

  private spawnBurst(x: number, y: number, z: number, color: number, count: number, speed: number): void {
    const mat = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 1 });
    for (let i = 0; i < count; i++) {
      const m = new THREE.Mesh(this.particleGeo, mat);
      m.position.set(x, y, z);
      const ang = Math.random() * Math.PI * 2;
      const spd = (0.35 + Math.random() * 0.8) * speed;
      this.scene.add(m);
      this.particles.push({
        mesh: m,
        vel: new THREE.Vector3(Math.cos(ang) * spd, 2.4 + Math.random() * 5.2, Math.sin(ang) * spd),
        life: 0.35 + Math.random() * 0.45,
        maxLife: 0.8,
        gravity: 14.2,
        scaleStart: 0.72 + Math.random() * 0.95,
        scaleEnd: 0.05,
      });
    }
  }

  private damagePlayer(raw: number): void {
    if (this.dodgeTimer > 0.04 || this.invulnTimer > 0 || this.battleEnded) return;

    // 1. PERFECT PARRY (timed guard raise)
    if ((this.isBlocking || this.blockHeld) && this.parryWindow > 0 && this.guardBreakTimer <= 0) {
      this.parryWindow = 0;
      this.parryFlash = 1.0;
      this.hitstop = 0.11;
      this.shakeStrength = Math.max(this.shakeStrength, 0.58);
      this.stamina = Math.min(this.stats.maxStamina, this.stamina + 26);
      this.sorrow = Math.min(this.stats.maxSorrow, this.sorrow + 22);
      this.execFocusPos.set(this.playerPos.x, 1.55, this.playerPos.z);
      this.triggerCinematic('parry', 0.56, 0.32, 0.04);
      this.audio.playParry();
      this.spawnShockwave(this.playerPos.x, this.playerPos.z, 0xf5be58, 0.8, 7.6, 0.46);
      this.spawnBurst(this.playerPos.x, 1.45, this.playerPos.z, 0xf5be58, 28, 9.8);
      this.spawnDamageNumber(this.playerPos, 'PARRY', 'crit');
      this.showBanner('PARRIED', 'Poise Shattered', 'gold', 1.3);
      this.combatLogEvent = 'Perfect Parry · Enemy Staggered (V)';

      // Stagger closest enemy within counter range
      let closest: EnemyEntity | null = null;
      let bestDist = 7.5;
      for (const e of this.enemies) {
        const d = e.pos.distanceTo(this.playerPos);
        if (d < bestDist) {
          bestDist = d;
          closest = e;
        }
      }
      if (closest) {
        closest.staggerTimer = closest.kind === 'boss' ? 2.6 : 3.2;
        closest.poise = closest.maxPoise;
        closest.state = 'recover';
        if (closest.telegraphRing) {
          this.scene.remove(closest.telegraphRing);
          closest.telegraphRing = null;
        }
        this.spawnBurst(closest.pos.x, 1.5, closest.pos.z, 0xf5be58, 18, 7.2);
      }
      return;
    }

    // 2. STANDARD BLOCK (absorbs 80% damage at cost of stamina)
    if (this.isBlocking && this.guardBreakTimer <= 0) {
      const chipDmg = Math.max(2, Math.round(raw * 0.2));
      const stamCost = Math.min(this.stamina, Math.max(14, raw * 1.15));
      this.stamina = Math.max(0, this.stamina - stamCost);
      this.staminaGhostDelay = 0.35;
      this.hp = Math.max(1, this.hp - chipDmg);
      this.hpGhostDelay = 0.45;
      this.shakeStrength = Math.max(this.shakeStrength, 0.26);
      this.audio.playBlock();
      this.spawnBurst(
        this.playerPos.x + Math.sin(this.playerYaw) * 0.7,
        1.42,
        this.playerPos.z + Math.cos(this.playerYaw) * 0.7,
        0xffe4b3,
        16,
        7.5,
      );
      this.spawnDamageNumber(this.playerPos, `BLOCK -${chipDmg}`, 'sorrow');
      this.combatLogEvent = 'Attack Blocked';

      if (this.stamina <= 0) {
        this.guardBreakTimer = 0.85;
        this.isBlocking = false;
        this.blockHeld = false;
        this.showBanner('GUARD BROKEN', 'Recover Your Stance', 'destruction', 1.4);
      }
      return;
    }

    // 3. Direct Hit (Apocalypse empowers defense heavily: 55% reduced damage taken!)
    const mitigation = this.stats.armorReduction + (this.apocalypseActive ? 0.55 : 0);
    const dmg = Math.max(2, Math.round(raw * (1 - Math.min(0.85, mitigation))));
    this.hp = Math.max(0, this.hp - dmg);
    this.hpGhostDelay = 0.55;
    this.sorrow = Math.min(this.stats.maxSorrow, this.sorrow + 9);
    this.playerHitFlash = 0.3;
    this.shakeStrength = Math.max(this.shakeStrength, 0.48);
    this.spawnDamageNumber(this.playerPos, `-${dmg}`, 'player');
    this.audio.playPlayerHurt();
    this.spawnBurst(this.playerPos.x, 1.3, this.playerPos.z, 0xb81d18, 12, 6.0);

    if (this.hp <= 0) {
      this.finishBattle(false);
    }
  }

  private stepSimulation(dt: number): void {
    // True freeze while ESC/menu/dialogue is active — nothing advances in the world!
    if (this.mode === 'paused' || (this.mode === 'playing' && this.dialogueOpen)) {
      return;
    }
    this.elapsed += dt;

    // Animate storm sky shader
    if (this.skyDome) {
      (this.skyDome.material as THREE.ShaderMaterial).uniforms.uTime.value = this.elapsed;
    }

    // Flicker braziers
    for (let i = 0; i < this.flames.length; i++) {
      const f = this.flames[i];
      const s = 0.88 + Math.sin(this.elapsed * 10 + i * 2.1) * 0.16;
      f.scale.set(1, s, 1);
    }
    for (let i = 0; i < this.brazierLights.length; i++) {
      this.brazierLights[i].intensity = 3.8 + Math.sin(this.elapsed * 8 + i * 1.9) * 1.0;
    }

    // Drift haunted ground mist sheets
    for (let i = 0; i < this.mistPlanes.length; i++) {
      const m = this.mistPlanes[i];
      m.position.x = m.userData.baseX + Math.sin(this.elapsed * m.userData.speed + m.userData.phase) * 3.2;
      m.rotation.z = Math.sin(this.elapsed * 0.08 + i) * 0.14;
    }

    // Sway banners, cages, censers & floating orbs
    for (let i = 0; i < this.animatedProps.length; i++) {
      const ap = this.animatedProps[i];
      if (ap.kind === 'banner') {
        ap.obj.rotation.x = (ap.baseRotX ?? 0) + Math.sin(this.elapsed * 1.9 + ap.phase) * 0.085;
      } else if (ap.kind === 'cage' || ap.kind === 'censer') {
        ap.obj.rotation.z = (ap.baseRotZ ?? 0) + Math.sin(this.elapsed * 1.15 + ap.phase) * 0.075;
        ap.obj.rotation.x = (ap.baseRotX ?? 0) + Math.cos(this.elapsed * 0.9 + ap.phase) * 0.04;
      } else if (ap.kind === 'orb' || ap.kind === 'bob') {
        ap.obj.position.y = (ap.baseY ?? ap.obj.position.y) + Math.sin(this.elapsed * 2.2 + ap.phase) * (ap.amp ?? 0.24);
        ap.obj.rotation.y += dt * 1.1;
      } else if (ap.kind === 'spin') {
        ap.obj.rotation.z += dt * (ap.amp ?? 0.6);
        ap.obj.rotation.y += dt * 0.45;
      } else if (ap.kind === 'sway') {
        ap.obj.rotation.z = (ap.baseRotZ ?? 0) + Math.sin(this.elapsed * 1.85 + ap.phase) * (ap.amp ?? 0.08);
        ap.obj.rotation.x = (ap.baseRotX ?? 0) + Math.cos(this.elapsed * 1.4 + ap.phase) * (ap.amp ?? 0.05);
      }
    }

    // Animate shrine flames & rings
    for (let i = 0; i < this.shrineVisuals.length; i++) {
      const sv = this.shrineVisuals[i];
      if (!sv.flame.visible) continue;
      const isLit = this.litShrines.has(sv.id);
      sv.flame.rotation.y += dt * (isLit ? 2.4 : 1.1);
      sv.flame.position.y =
        (sv.id.startsWith('shrine_') ? 1.05 : 1.72) + Math.sin(this.elapsed * 3.4 + i) * 0.11;
      sv.ring.scale.setScalar(1 + Math.sin(this.elapsed * 2.8 + i) * 0.06);
    }

    // Animate Passage / Door portals (crimson sealed while undefeated boss occupies current Sanctum, unlocked gold once beaten)
    const bossLockedHere = !!this.layout.bossesByZone[this.currentZoneId] && !this.defeatedBossZones.has(this.currentZoneId);
    for (let i = 0; i < this.doorVisuals.length; i++) {
      const dv = this.doorVisuals[i];
      const veilMat = dv.veil.material as THREE.MeshBasicMaterial;
      const ringMat = dv.ring.material as THREE.MeshBasicMaterial;
      const isSealedNorth = bossLockedHere && dv.door.side === 'north';
      const doorHex = isSealedNorth ? 0xe6294b : dv.door.isBossGate ? 0xf5be58 : 0xb47bff;
      veilMat.color.setHex(doorHex);
      ringMat.color.setHex(doorHex);
      dv.light.color.setHex(doorHex);
      const pulse = 0.5 + Math.sin(this.elapsed * 3.1 + i * 1.4) * 0.5;
      veilMat.opacity = isSealedNorth ? 0.24 + pulse * 0.12 : 0.14 + pulse * 0.1;
      ringMat.opacity = 0.42 + pulse * 0.24;
      dv.ring.scale.setScalar(0.96 + pulse * 0.06);
      dv.light.intensity = (dv.door.isBossGate || isSealedNorth ? 4.2 : 3.2) + pulse * 1.6;
    }

    // Center atmospheric sky/parallax ring around the player & animate sprite flames/shafts/cloak
    if (this.skyDome) {
      this.skyDome.position.set(this.playerPos.x, 0, this.playerPos.z);
    }
    if (this.parallaxRing) {
      this.parallaxRing.position.set(this.playerPos.x, 14, this.playerPos.z);
      // Subtle horizon parallax drift opposite camera yaw
      this.parallaxRing.rotation.y = this.camYaw * 0.14;
    }
    if (this.volumetricShafts) {
      for (const m of this.volumetricShafts.materials) {
        m.uniforms.uTime.value = this.elapsed;
      }
    }
    if (this.flameSprites.length > 0) {
      for (const fs of this.flameSprites) {
        const frame = Math.floor((this.elapsed * fs.speed + fs.phase) % 16);
        const col = frame % 4;
        const row = Math.floor(frame / 4);
        fs.tex.offset.set(col / 4, 1 - (row + 1) / 4);
      }
    }
    if (this.royalCloak) {
      const horizSpeed = Math.hypot(this.playerVel.x, this.playerVel.z);
      const speedWave = Math.min(1, horizSpeed / 9.5);
      for (let b = 1; b < this.royalCloak.bones.length; b++) {
        const bone = this.royalCloak.bones[b];
        const amp = 0.08 + speedWave * 0.16 + b * 0.015;
        bone.rotation.x =
          0.06 + speedWave * 0.22 + Math.sin(this.elapsed * (3.2 + speedWave * 5.0) - b * 0.72) * amp;
        bone.rotation.z = Math.cos(this.elapsed * 2.1 - b * 0.55) * (0.04 + speedWave * 0.05);
      }
    }
    if (this.bokehPass && !this.isSoftwareGl) {
      const targetFocus = THREE.MathUtils.clamp(this.camDist + 1.4, 2.5, 42.0);
      const uniforms = this.bokehPass.uniforms as Record<string, { value: number }>;
      if (uniforms.focus) {
        uniforms.focus.value = THREE.MathUtils.damp(uniforms.focus.value, targetFocus, 5.0, dt);
      }
    }
    if (this.ashPoints) {
      this.ashPoints.position.set(this.playerPos.x, 0, this.playerPos.z);
      const attr = this.ashPoints.geometry.attributes.position as THREE.BufferAttribute;
      const rid = this.region.id;
      const fallSpeed =
        rid === 'crimson_marches' ? 3.2 : rid === 'pale_kingdom' ? 0.55 : rid === 'hollow_dominion' ? 0.45 : rid === 'weeping_forest' ? 1.55 : 1.05;
      const driftX =
        rid === 'crimson_marches' ? 2.4 : rid === 'obsidian_depths' ? -0.6 : 0.45;
      for (let i = 0; i < attr.count; i++) {
        let y = attr.getY(i) - dt * fallSpeed;
        let x = attr.getX(i) + (driftX + Math.sin(this.elapsed * 0.9 + i) * 0.45) * dt;
        if (y < 0) y = 20;
        if (x > 31) x = -31;
        if (x < -31) x = 31;
        attr.setXY(i, x, y);
      }
      attr.needsUpdate = true;
    }
    if (this.emberPoints) {
      this.emberPoints.position.set(this.playerPos.x, 0, this.playerPos.z);
      const attr = this.emberPoints.geometry.attributes.position as THREE.BufferAttribute;
      const riseMult = this.region.id === 'obsidian_depths' ? 0.85 : this.region.id === 'pale_kingdom' ? 0.65 : 1.35;
      for (let i = 0; i < attr.count; i++) {
        let y = attr.getY(i) + dt * (riseMult + (i % 5) * 0.28);
        let x = attr.getX(i) + Math.cos(this.elapsed * 1.2 + i) * dt * 0.55;
        if (y > 14) y = 0.2;
        if (x > 26) x = -26;
        if (x < -26) x = 26;
        attr.setXY(i, x, y);
      }
      attr.needsUpdate = true;
    }
    // Restore thrown chakram/javelin weapon mesh back into Sovereign's hand on catch!
    if (this.thrownWeaponTimer > 0) {
      this.thrownWeaponTimer = Math.max(0, this.thrownWeaponTimer - dt);
      this.playerRig.weaponMount.visible = false;
      if (this.thrownWeaponTimer === 0) {
        this.playerRig.weaponMount.visible = true;
        this.spawnBurst(this.playerPos.x, this.playerPos.y + 1.45, this.playerPos.z, this.form === 'sorrow' ? 0xb47bff : 0xf5be58, 6, 3.6);
      }
    }

    // Keep shadow map frustum tightly centered on the Sovereign across the whole expedition
    this.keyLight.position.set(this.playerPos.x + 14, 24, this.playerPos.z + 15);
    this.keyLight.target.position.copy(this.playerPos);

    if (this.mode === 'title') {
      // Dramatic framing inside circular Throne Sanctum showcasing face, crown, crimson eyes, armor & chains
      const orbitA = Math.sin(this.elapsed * 0.16) * 0.85;
      this.playerPos.set(0, 0, 8);
      this.playerRig.root.position.copy(this.playerPos);
      this.playerRig.root.rotation.y = 0.28 + Math.sin(this.elapsed * 0.18) * 0.22;
      this.animatePlayerPose(dt, 0);

      this.camera.position.set(
        Math.sin(orbitA) * 5.2 + 1.6,
        2.15 + Math.sin(this.elapsed * 0.35) * 0.14,
        8 + Math.cos(orbitA) * 5.2,
      );
      this.camera.lookAt(0.35, 1.88, 7.8);
      return;
    }

    if (this.mode !== 'playing' || this.dialogueOpen) return;

    // Smooth cinematic letterbox, slow-motion timeScale damping & boss intro timers (unscaled real time)
    const rawDt = dt;
    if (this.cinematicTimer > 0) {
      this.cinematicTimer = Math.max(0, this.cinematicTimer - rawDt);
      if (this.cinematicTimer === 0) {
        this.cinematicType = 'none';
        this.cinematicTarget = 0;
      }
    }
    if (this.invulnTimer > 0) {
      this.invulnTimer = Math.max(0, this.invulnTimer - rawDt);
    }
    if (this.bossIntroTimer > 0) {
      this.bossIntroTimer = Math.max(0, this.bossIntroTimer - rawDt);
      const bp = 1 - this.bossIntroTimer / Math.max(0.01, this.cinematicDuration);
      const introBoss = this.enemies.find((e) => e.kind === 'boss');
      if (introBoss) {
        const rid = this.region.id;
        const br = introBoss.rig;
        // 7 Unique Demon King Intro Choreographies!
        if (rid === 'weeping_forest') {
          // Briar Emergence: rise out of twisting emerald roots with open crooked embrace
          const rise = Math.min(1, bp / 0.58);
          br.root.position.y = THREE.MathUtils.lerp(-2.8, 0, rise * rise * (3 - 2 * rise));
          br.bodyPivot.rotation.x = -0.35 * (1 - rise) + Math.sin(bp * Math.PI * 3) * 0.08;
          br.rightArm.rotation.set(-2.0 * rise, 0.45, 0.9 * rise);
          br.leftArm.rotation.set(-2.0 * rise, -0.45, -0.9 * rise);
          br.bodyPivot.rotation.y = Math.sin(bp * Math.PI) * 0.4;
        } else if (rid === 'crimson_marches') {
          // Forge War-Leap: beat chest, coil down, leap skyward, slam crater!
          if (bp < 0.38) {
            const p1 = bp / 0.38;
            br.rightArm.rotation.set(-1.35 + Math.sin(p1 * Math.PI * 4) * 0.4, -0.5, 0.4);
            br.leftArm.rotation.set(-1.35 - Math.sin(p1 * Math.PI * 4) * 0.4, 0.5, -0.4);
            br.bodyPivot.rotation.x = 0.25 * p1;
          } else if (bp < 0.68) {
            const p2 = (bp - 0.38) / 0.3;
            br.root.position.y = Math.sin(p2 * Math.PI) * 6.5;
            br.rightArm.rotation.set(-2.7, 0.1, 0.3);
            br.leftArm.rotation.set(-2.7, -0.1, -0.3);
            br.bodyPivot.rotation.x = -0.32 + p2 * 0.68;
          } else {
            br.root.position.y = 0;
            br.rightArm.rotation.set(0.35, 0.1, 0.2);
            br.leftArm.rotation.set(0.35, -0.1, -0.2);
            br.bodyPivot.rotation.x = 0.48 * (1 - (bp - 0.68) / 0.32);
          }
        } else if (rid === 'hollow_dominion') {
          // Gilded Ascension: regal spinning levitation halo & sweeping golden bow
          br.root.position.y = Math.sin(bp * Math.PI) * 3.8;
          br.bodyPivot.rotation.y = bp * Math.PI * 2;
          br.rightArm.rotation.set(-1.65, 0.65, 1.15);
          br.leftArm.rotation.set(-1.65, -0.65, -1.15);
          if (br.bossHalo) br.bossHalo.rotation.z += rawDt * 4.5;
        } else if (rid === 'pale_kingdom') {
          // Seraphic Descent: wide slow wingbeats descending gracefully into radiant stillness
          br.root.position.y = Math.max(0, (1 - bp / 0.72) * 7.8);
          br.bodyPivot.rotation.x = -0.15 * (1 - bp);
          br.rightArm.rotation.set(-1.8 + bp * 0.5, 0.4, 1.2);
          br.leftArm.rotation.set(-1.8 + bp * 0.5, -0.4, -1.2);
          if (br.wings) {
            br.wings.forEach((w, idx) => {
              const s = idx % 2 === 0 ? -1 : 1;
              w.rotation.y = s * (0.2 + Math.sin(bp * Math.PI * 6) * 0.45);
            });
          }
        } else if (rid === 'obsidian_depths') {
          // Void Rift Manifest: rapid phase jitter + vertical rise with spinning halo
          br.root.position.y = Math.sin(bp * Math.PI) * 2.8;
          br.bodyPivot.position.x = bp < 0.55 ? Math.sin(bp * 45) * 0.45 * (1 - bp / 0.55) : 0;
          br.bodyPivot.rotation.z = Math.sin(bp * Math.PI * 4) * 0.14;
          br.rightArm.rotation.set(-2.2, 0.35, 0.85);
          br.leftArm.rotation.set(-2.2, -0.35, -0.85);
        } else if (rid === 'imperial_citadel') {
          // Sovereign Cataclysm: twin-phase levitation roar & world-shaking hammer drop
          if (bp < 0.65) {
            br.root.position.y = Math.sin((bp / 0.65) * Math.PI * 0.5) * 4.6;
            br.bodyPivot.rotation.x = -0.34;
            br.bodyPivot.rotation.y = bp * Math.PI * 2;
            br.rightArm.rotation.set(-2.6, 0.25, 0.9);
            br.leftArm.rotation.set(-2.6, -0.25, -0.9);
          } else {
            const drop = Math.min(1, (bp - 0.65) / 0.16);
            br.root.position.y = 4.6 * (1 - drop * drop);
            br.bodyPivot.rotation.x = -0.34 + drop * 0.86;
            br.rightArm.rotation.set(-2.6 + drop * 3.1, 0.1, 0.2);
            br.leftArm.rotation.set(-2.6 + drop * 3.1, -0.1, -0.2);
          }
        } else {
          // ashen_throne: Ash-Crowned Descent crashing from blazing skies
          br.root.position.y = bp < 0.64 ? Math.max(0, (1 - bp / 0.64) * 8.4) : 0;
          br.rightArm.rotation.set(bp < 0.64 ? -2.45 : -2.45 + Math.min(1, (bp - 0.64) / 0.15) * 2.95, 0.2, 0.65);
          br.leftArm.rotation.set(bp < 0.64 ? -2.45 : -2.45 + Math.min(1, (bp - 0.64) / 0.15) * 2.95, -0.2, -0.65);
          br.bodyPivot.rotation.x = bp < 0.64 ? -0.26 : 0.42;
        }
        const accentHex = this.activeZoneBoss?.accent ?? this.region.bossAccent;
        if (bp >= 0.36 && this.bossIntroBeat < 1) {
          this.bossIntroBeat = 1;
          this.audio.playBossRoar();
          this.spawnShockwave(introBoss.pos.x, introBoss.pos.z, accentHex, 1.5, 20, 0.95);
          this.spawnVfxObject('sigil', introBoss.pos.x, 0.08, introBoss.pos.z, accentHex, 1.4, 6.2);
          this.spawnVfxObject('pillar', introBoss.pos.x, 0, introBoss.pos.z, accentHex, 1.1, 2.8);
          this.shakeStrength = Math.max(this.shakeStrength, 0.55);
        }
        if (bp >= 0.68 && this.bossIntroBeat < 2) {
          this.bossIntroBeat = 2;
          introBoss.rig.root.position.y = 0;
          introBoss.rig.bodyPivot.position.x = 0;
          this.audio.playShockwave();
          this.spawnShockwave(introBoss.pos.x, introBoss.pos.z, 0xf5be58, 1.4, 24, 1.05);
          this.spawnBurst(introBoss.pos.x, 1.2, introBoss.pos.z, accentHex, 60, 14.5);
          this.shakeStrength = Math.max(this.shakeStrength, 1.05);
          this.hitstop = 0.06;
        }
      }
    }
    // Choreographed Dying Animations for every enemy & boss -> settles cleanly into flat grounded corpse!
    for (let i = this.dyingEnemies.length - 1; i >= 0; i--) {
      const d = this.dyingEnemies[i];
      d.elapsed += rawDt;
      const dp = THREE.MathUtils.clamp(d.elapsed / Math.max(0.01, d.duration), 0, 1);
      const r = d.enemy.rig;
      const ep = d.enemy.pos;
      const isBoss = d.enemy.kind === 'boss';

      // Drop hovering/flying bodies swiftly down to floor y = 0
      r.root.position.y = THREE.MathUtils.lerp(d.startRootY, 0, Math.min(1, dp * 1.45));

      if (dp < 0.34) {
        // Beat 1: violent recoil stagger backward
        const b = dp / 0.34;
        r.bodyPivot.rotation.x = -0.35 * b;
        r.bodyPivot.rotation.z = d.sideFall * 0.14 * b;
        r.rightArm.rotation.set(-0.9 - b * 0.6, 0.25, d.sideFall * 0.45 * b);
        r.leftArm.rotation.set(-0.8 - b * 0.5, -0.25, -d.sideFall * 0.4 * b);
        r.bodyPivot.position.y = THREE.MathUtils.lerp(d.startBodyY, isBoss ? 1.15 : 0.72, b * 0.35);
      } else if (dp < 0.68) {
        // Beat 2: buckle to knees & gasp skyward
        const b = (dp - 0.34) / 0.34;
        r.bodyPivot.position.y = THREE.MathUtils.lerp(isBoss ? 1.15 : 0.72, isBoss ? 0.68 : 0.36, b);
        r.bodyPivot.rotation.x = THREE.MathUtils.lerp(-0.35, isBoss ? -0.65 : -0.78, b);
        r.leftLeg.rotation.x = 0.85 * b;
        r.rightLeg.rotation.x = 0.65 * b;
        if (isBoss && !d.beats.has(1)) {
          d.beats.add(1);
          this.audio.playBossRoar();
          this.spawnShockwave(ep.x, ep.z, this.activeZoneBoss?.accent ?? this.region.bossAccent, 0.8, 12.0, 0.75);
          this.spawnBurst(ep.x, 2.0, ep.z, 0xc8121c, 32, 10.5);
        }
      } else {
        // Beat 3: thunderous collapse flat onto stone floor
        const b = (dp - 0.68) / 0.32;
        const ease = b * b;
        r.bodyPivot.position.y = THREE.MathUtils.lerp(isBoss ? 0.68 : 0.36, isBoss ? 0.34 : 0.16, ease);
        r.bodyPivot.rotation.x = THREE.MathUtils.lerp(isBoss ? -0.65 : -0.78, -Math.PI * 0.49, ease);
        r.bodyPivot.rotation.z = THREE.MathUtils.lerp(d.sideFall * 0.14, d.sideFall * 0.22, ease);
        r.rightArm.rotation.set(0.25 * ease, 0.15, 1.35 * d.sideFall * ease);
        r.leftArm.rotation.set(0.18 * ease, -0.2, -1.25 * d.sideFall * ease);
        if (r.wings) {
          r.wings.forEach((w, idx) => {
            const s = idx % 2 === 0 ? -1 : 1;
            w.rotation.z = THREE.MathUtils.lerp(w.rotation.z, s * -1.05, ease);
          });
        }
        if (b >= 0.82 && !d.beats.has(2)) {
          d.beats.add(2);
          this.spawnBloodDecal(ep.x, ep.z, isBoss ? 2.4 : 1.15);
          this.spawnBurst(ep.x, 0.45, ep.z, 0x8f0810, isBoss ? 36 : 12, isBoss ? 9.5 : 4.8);
          if (isBoss) {
            this.shakeStrength = Math.max(this.shakeStrength, 0.95);
            this.spawnShockwave(ep.x, ep.z, 0xf5be58, 1.0, 18.0, 0.95);
          }
        }
      }
      if (dp >= 1) {
        this.dyingEnemies.splice(i, 1);
        this.turnIntoCorpse(d.enemy, d.goreScale, d.sideFall);
      }
    }
    // Active Weapon-Specific Execution Choreographer — keeps VICTIM BODY VISIBLE, gushing blood, then leaves persistent corpse!
    if (this.activeExec) {
      const ex = this.activeExec;
      ex.elapsed += rawDt;
      const ep = THREE.MathUtils.clamp(ex.elapsed / Math.max(0.01, ex.duration), 0, 1);
      const vr = ex.enemy.rig;
      const vp = ex.enemy.pos;
      const sColor = ex.archetype === 'staff' || ex.archetype === 'summon' ? 0xb47bff : 0xd91826;
      // Animate the visible victim reacting violently to each weapon archetype!
      if (ex.archetype === 'hammer' || ex.archetype === 'greatsword') {
        vr.bodyPivot.position.y = ex.startVictimY + (ep < 0.42 ? Math.sin(ep * Math.PI * 1.2) * 0.25 : -0.25 * (ep - 0.42));
        vr.bodyPivot.rotation.x = ep < 0.48 ? -0.22 : -0.22 + ((ep - 0.48) / 0.52) * 1.1;
      } else if (ex.archetype === 'chakram' || ex.archetype === 'fan') {
        vr.bodyPivot.rotation.y = ep * Math.PI * 5.2;
        vr.bodyPivot.position.y = ex.startVictimY + Math.sin(ep * Math.PI) * 1.15;
      } else if (ex.archetype === 'spear' || ex.archetype === 'whip' || ex.archetype === 'staff') {
        vr.bodyPivot.position.y = ex.startVictimY + Math.sin(ep * Math.PI) * 2.25;
        vr.bodyPivot.rotation.x = -0.35 * Math.sin(ep * Math.PI);
      } else {
        vr.bodyPivot.rotation.z = Math.sin(ep * Math.PI * 6) * 0.24;
        vr.bodyPivot.position.y = ex.startVictimY + Math.sin(ep * Math.PI) * 0.55;
      }
      if (ep >= 0.25 && !ex.beats.has(1)) {
        ex.beats.add(1);
        this.audio.playHit(true, false);
        this.spawnShockwave(vp.x, vp.z, sColor, 0.5, 7.6, 0.44);
        this.spawnBurst(vp.x, 1.55, vp.z, 0xc8121c, 36, 11.4);
        this.spawnBloodDecal(vp.x + (Math.random() - 0.5) * 0.8, vp.z + (Math.random() - 0.5) * 0.8, 1.15);
        this.shakeStrength = Math.max(this.shakeStrength, 0.62);
        this.hitstop = 0.045;
      }
      if (ep >= 0.55 && !ex.beats.has(2)) {
        ex.beats.add(2);
        this.audio.playShockwave();
        this.spawnBloodDecal(vp.x, vp.z, 2.05);
        this.spawnShockwave(vp.x, vp.z, 0xf5be58, 0.8, 11.8, 0.62);
        this.spawnBurst(vp.x, 1.75, vp.z, 0xd40c18, 52, 14.2);
        this.spawnVfxObject(
          ex.archetype === 'staff' || ex.archetype === 'summon' ? 'pillar' : 'ring',
          vp.x,
          ex.archetype === 'staff' ? 0 : 1.5,
          vp.z,
          sColor,
          0.7,
          1.9,
        );
        this.shakeStrength = Math.max(this.shakeStrength, 0.94);
        this.hitstop = 0.068;
      }
      if (ep >= 0.82 && !ex.beats.has(3)) {
        ex.beats.add(3);
        this.audio.playHarvest();
        this.spawnShockwave(vp.x, vp.z, sColor, 1.0, 14.0, 0.72);
        this.spawnBurst(vp.x, 1.85, vp.z, 0x8f0810, 48, 13.0);
        this.spawnBloodDecal(vp.x + (Math.random() - 0.5) * 1.1, vp.z + (Math.random() - 0.5) * 1.1, 1.4);
        this.shakeStrength = Math.max(this.shakeStrength, 0.82);
      }
      if (ep >= 1) {
        this.activeExec = null;
        ex.enemy.hp -= ex.execDmg;
        this.spawnDamageNumber(ex.enemy.pos, `${ex.execDmg}`, 'execute');
        if (ex.killsTarget || ex.enemy.hp <= 0) {
          this.killEnemy(ex.enemy, true);
          this.pushNotification('EXECUTED', `${ex.enemy.name} · +${ex.execEssence} Essence · +${ex.heal} HP`, 'execute', 4.0);
        } else {
          // Surviving boss rises back enraged and bloody!
          ex.enemy.rig.bodyPivot.position.y = ex.startVictimY;
          ex.enemy.rig.bodyPivot.rotation.set(0, 0, 0);
          ex.enemy.staggerTimer = 0.4;
          ex.enemy.attackCooldown = 1.1;
          this.enemies.push(ex.enemy);
          this.spawnBloodDecal(vp.x, vp.z, 1.8);
          this.pushNotification('BOSS WOUNDED', `${ex.styleName} · -${ex.execDmg} HP`, 'gold', 3.6);
        }
      }
    }
    if (this.bossRevealHeight > 0) {
      this.bossRevealHeight = Math.max(0, this.bossRevealHeight - rawDt * 0.24);
      const boss = this.enemies.find((e) => e.kind === 'boss');
      if (boss) {
        const eased = Math.pow(this.bossRevealHeight, 2);
        boss.rig.root.position.y = eased * 5.2;
        if (this.bossRevealHeight === 0) {
          boss.rig.root.position.y = 0;
          this.spawnShockwave(boss.pos.x, boss.pos.z, this.activeZoneBoss?.accent ?? this.region.bossAccent, 1.5, 18, 0.8);
          this.shakeStrength = Math.max(this.shakeStrength, 0.75);
        }
      }
    }
    this.timeScale = THREE.MathUtils.damp(this.timeScale, this.timeScaleTarget, 3.8, rawDt);
    this.cinematicBars = THREE.MathUtils.damp(this.cinematicBars, this.cinematicTarget, 6.2, rawDt);
    this.camRoll = THREE.MathUtils.damp(this.camRoll, 0, 4.8, rawDt);

    const simDt = rawDt * THREE.MathUtils.clamp(this.timeScale, 0.18, 1.0);

    if (this.hitstop > 0) {
      this.hitstop = Math.max(0, this.hitstop - rawDt);
      this.updateCamera(rawDt);
      return;
    }

    dt = simDt;

    if (this.bannerTimer > 0) this.bannerTimer = Math.max(0, this.bannerTimer - rawDt);
    if (this.comboResetTimer > 0) this.comboResetTimer = Math.max(0, this.comboResetTimer - dt);
    if (this.comboDisplayTimer > 0) {
      this.comboDisplayTimer = Math.max(0, this.comboDisplayTimer - dt);
      if (this.comboDisplayTimer === 0) this.comboCount = 0;
    }
    if (this.dodgeCooldown > 0) this.dodgeCooldown -= dt;
    if (this.drainCooldown > 0) this.drainCooldown = Math.max(0, this.drainCooldown - dt);
    if (this.skill2Cooldown > 0) this.skill2Cooldown = Math.max(0, this.skill2Cooldown - dt);
    if (this.skill3Cooldown > 0) this.skill3Cooldown = Math.max(0, this.skill3Cooldown - dt);
    if (this.skill4Cooldown > 0) this.skill4Cooldown = Math.max(0, this.skill4Cooldown - dt);
    if (this.heavyCooldown > 0) this.heavyCooldown = Math.max(0, this.heavyCooldown - dt);
    if (this.stealthTimer > 0) {
      this.stealthTimer = Math.max(0, this.stealthTimer - dt);
      if (this.stealthTimer === 0) {
        this.setStealthVisual(false);
        this.combatLogEvent = 'Shadow Veil Faded · Visible';
      }
    }
    if (this.playerHitFlash > 0) this.playerHitFlash = Math.max(0, this.playerHitFlash - dt);

    if (this.doorCooldown > 0) this.doorCooldown = Math.max(0, this.doorCooldown - dt);

    // Handle smooth black zone fade transition between connected rooms/doors
    if (this.transitionPhase === 'out' && this.pendingTransitionDoor) {
      this.zoneFadeAlpha = Math.min(1, this.zoneFadeAlpha + dt * 4.0);
      if (this.zoneFadeAlpha >= 1) {
        this.completeDoorSwap(this.pendingTransitionDoor);
      }
      this.emitHud();
      return;
    } else if (this.transitionPhase === 'in') {
      this.zoneFadeAlpha = Math.max(0, this.zoneFadeAlpha - dt * 3.0);
      if (this.zoneFadeAlpha <= 0) {
        this.transitionPhase = 'none';
      }
    }

    // Sanctuary Lit / Rested sitting -> black screen -> standing ritual
    if (this.sanctuaryRitualTimer > 0) {
      this.sanctuaryRitualTimer = Math.max(0, this.sanctuaryRitualTimer - rawDt);
      const p = 1 - this.sanctuaryRitualTimer / Math.max(0.01, this.sanctuaryRitualDuration);
      if (p < 0.22) {
        this.sanctuaryScreenAlpha = 0;
      } else if (p < 0.4) {
        this.sanctuaryScreenAlpha = (p - 0.22) / 0.18;
      } else if (p < 0.68) {
        this.sanctuaryScreenAlpha = 1;
      } else if (p < 0.88) {
        this.sanctuaryScreenAlpha = 1 - (p - 0.68) / 0.2;
      } else {
        this.sanctuaryScreenAlpha = 0;
      }
      if (this.sanctuaryRitualTimer === 0) {
        this.sanctuaryScreenAlpha = 0;
        this.spawnShockwave(this.playerPos.x, this.playerPos.z, 0xffb85c, 0.4, 4.4, 0.48);
      }
    }

    // Dedicated Bastion music inside Cinder Bastion; consistent kingdom soundtrack elsewhere
    if (this.isFortress) {
      this.audio.setMusicMode('bastion');
    } else {
      const musicBoss = this.enemies.find((e) => e.kind === 'boss' && e.aggro);
      this.audio.setMusicMode(
        this.apocalypseActive
          ? 'apocalypse'
          : this.aggroedBossZones.has(this.currentZoneId) && !this.defeatedBossZones.has(this.currentZoneId)
          ? musicBoss && musicBoss.bossPhase >= 2
            ? 'boss_phase2'
            : 'boss'
          : 'explore',
      );
    }

    if (!this.isSprinting && !this.isBlocking) {
      this.stamina = Math.min(this.stats.maxStamina, this.stamina + this.stats.staminaRegen * dt);
    }
    if (this.stats.hpRegen > 0 && this.hp > 0) {
      this.hp = Math.min(this.stats.maxHp, this.hp + this.stats.hpRegen * dt);
    }

    if (this.apocalypseActive) {
      this.apocalypseTime -= dt;
      this.playerRig.apocalypseHalo.rotation.z += dt * 2.4;
      // Orbit 7 glowing sigil circles around the Sovereign!
      const sigils = this.playerRig.apocalypseSigils;
      for (let si = 0; si < sigils.length; si++) {
        const sg = sigils[si];
        const ang = this.elapsed * 1.45 + (si / 7) * Math.PI * 2;
        const rad = 2.65 + Math.sin(this.elapsed * 3.1 + si) * 0.22;
        sg.position.set(Math.cos(ang) * rad, 2.15 + Math.sin(this.elapsed * 2.6 + si * 0.9) * 0.42, Math.sin(ang) * rad);
        sg.lookAt(this.camera.position);
        sg.rotation.z += dt * 2.2;
      }
      // Automatically fire 7 targeting energy beams from the orbiting sigils!
      this.apocalypseBeamTimer -= dt;
      if (this.apocalypseBeamTimer <= 0 && this.enemies.length > 0) {
        this.apocalypseBeamTimer = 0.92;
        this.audio.playApocalypseBeam();
        const beamColors = [0xf5be58, 0xf52855, 0xc47bff, 0xff6238, 0x7ef2ff, 0xf5be58, 0xe6294b];
        for (let si = 0; si < sigils.length; si++) {
          const target = this.enemies[si % this.enemies.length];
          if (!target) continue;
          const origin = new THREE.Vector3();
          sigils[si].getWorldPosition(origin);
          const end = new THREE.Vector3(target.pos.x, target.rig.bodyPivot.position.y + 1.4, target.pos.z);
          const delta = new THREE.Vector3().subVectors(end, origin);
          const len = Math.max(0.5, delta.length());
          const bGeo = new THREE.CylinderGeometry(0.085, 0.12, len, 6);
          const bMat = new THREE.MeshBasicMaterial({ color: beamColors[si % beamColors.length], transparent: true, opacity: 0.94, blending: THREE.AdditiveBlending, toneMapped: false });
          const beam = new THREE.Mesh(bGeo, bMat);
          beam.position.copy(origin).addScaledVector(delta, 0.5);
          beam.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), delta.clone().normalize());
          this.scene.add(beam);
          this.apocalypseBeams.push({ mesh: beam, life: 0.24, maxLife: 0.24 });
          this.damageEnemy(target, this.stats.baseDamage * 0.58, 12, si === 0, 'sorrow');
          this.spawnBurst(end.x, end.y, end.z, beamColors[si % beamColors.length], 4, 4.8);
        }
      }
      if (this.apocalypseTime <= 0) {
        this.apocalypseActive = false;
        this.stats.maxHp = Math.max(100, this.stats.maxHp - this.apocalypseBonusHp);
        this.stats.maxSorrow = Math.max(50, this.stats.maxSorrow - this.apocalypseBonusSorrow);
        this.hp = Math.min(this.hp, this.stats.maxHp);
        this.sorrow = Math.min(this.sorrow, this.stats.maxSorrow);
        this.apocalypseBonusHp = 0;
        this.apocalypseBonusSorrow = 0;
        this.applyFormVisuals();
      }
    }
    // Fade & dispose active Apocalypse beams
    for (let bi = this.apocalypseBeams.length - 1; bi >= 0; bi--) {
      const b = this.apocalypseBeams[bi];
      b.life -= dt;
      if (b.life <= 0) {
        this.scene.remove(b.mesh);
        b.mesh.geometry.dispose();
        (b.mesh.material as THREE.Material).dispose();
        this.apocalypseBeams.splice(bi, 1);
      } else {
        (b.mesh.material as THREE.MeshBasicMaterial).opacity = b.life / b.maxLife;
        b.mesh.scale.set(b.life / b.maxLife, 1, b.life / b.maxLife);
      }
    }

    if (this.parryWindow > 0) this.parryWindow = Math.max(0, this.parryWindow - dt);
    if (this.parryFlash > 0) this.parryFlash = Math.max(0, this.parryFlash - dt * 2.4);
    if (this.guardBreakTimer > 0) this.guardBreakTimer = Math.max(0, this.guardBreakTimer - dt);

    // Delayed Soulsborne damage drain ghost bars
    if (this.hpGhost > this.hp) {
      if (this.hpGhostDelay > 0) this.hpGhostDelay -= dt;
      else this.hpGhost = Math.max(this.hp, this.hpGhost - this.stats.maxHp * 0.48 * dt);
    } else {
      this.hpGhost = this.hp;
    }
    if (this.staminaGhost > this.stamina) {
      if (this.staminaGhostDelay > 0) this.staminaGhostDelay -= dt;
      else this.staminaGhost = Math.max(this.stamina, this.staminaGhost - this.stats.maxStamina * 0.65 * dt);
    } else {
      this.staminaGhost = this.stamina;
    }
    const activeBoss = this.enemies.find((e) => e.kind === 'boss') || null;
    if (activeBoss) {
      if (this.bossHpGhost === 0 || activeBoss.hp > this.bossHpGhost) {
        this.bossHpGhost = activeBoss.hp;
        this.lastBossHp = activeBoss.hp;
      } else {
        if (activeBoss.hp < this.lastBossHp) this.bossHpGhostDelay = 0.45;
        this.lastBossHp = activeBoss.hp;
        if (this.bossHpGhostDelay > 0) this.bossHpGhostDelay -= dt;
        else this.bossHpGhost = Math.max(activeBoss.hp, this.bossHpGhost - activeBoss.maxHp * 0.34 * dt);
      }
    }

    this.isBlocking =
      this.blockHeld && this.guardBreakTimer <= 0 && this.dodgeTimer <= 0.04 && this.attackTimer <= 0.04;

    if (this.isBlocking) {
      this.stamina = Math.min(this.stats.maxStamina, this.stamina + this.stats.staminaRegen * 0.25 * dt);
    }

    if (this.keys.has('KeyQ')) this.camYaw += dt * 2.2;
    if (this.keys.has('KeyE')) this.camYaw -= dt * 2.2;

    // Comfortable, accurate cursor-driven camera look with central deadzone (zero jitter)
    if (
      this.cursorActive &&
      !this.draggingCamera &&
      document.pointerLockElement !== this.renderer.domElement &&
      this.bossIntroTimer <= 0
    ) {
      const dz = 0.14;
      const nx =
        Math.abs(this.cursorNormX) <= dz
          ? 0
          : Math.sign(this.cursorNormX) * ((Math.abs(this.cursorNormX) - dz) / (1 - dz));
      const ny =
        Math.abs(this.cursorNormY) <= dz
          ? 0
          : Math.sign(this.cursorNormY) * ((Math.abs(this.cursorNormY) - dz) / (1 - dz));
      const targetYawOffset = -nx * 0.52;
      const targetPitchOffset = ny * 0.18;
      this.cursorYawOffset = THREE.MathUtils.damp(this.cursorYawOffset, targetYawOffset, 7.2, dt);
      this.cursorPitchOffset = THREE.MathUtils.damp(this.cursorPitchOffset, targetPitchOffset, 7.2, dt);
      // Smooth continuous turn near screen edges
      if (Math.abs(this.cursorNormX) > 0.72) {
        const edgeStrength = (Math.abs(this.cursorNormX) - 0.72) / 0.28;
        this.camYaw -= Math.sign(this.cursorNormX) * edgeStrength * edgeStrength * 1.55 * dt;
      }
    } else {
      this.cursorYawOffset = THREE.MathUtils.damp(this.cursorYawOffset, 0, 5.2, dt);
      this.cursorPitchOffset = THREE.MathUtils.damp(this.cursorPitchOffset, 0, 5.2, dt);
    }

    let moveMag = 0;
    this.isSprinting = false;
    if (this.isSittingOnThrone) {
      this.playerVel.set(0, 0, 0);
      this.playerPos.set(0, 1.38, -29.35);
      this.playerYaw = 0;
      moveMag = 0;
    } else if (this.sanctuaryRitualTimer > 0) {
      this.playerVel.set(0, 0, 0);
      moveMag = 0;
    } else if (this.dodgeTimer > 0) {
      this.dodgeTimer = Math.max(0, this.dodgeTimer - dt);
      this.playerPos.addScaledVector(this.dodgeDir, 17.8 * dt);
      if (this.dodgeTimer === 0) this.dodgeKind = 'none';
      moveMag = 1;
    } else if (this.attackTimer > 0) {
      this.attackTimer = Math.max(0, this.attackTimer - dt);
      const progress = 1 - this.attackTimer / Math.max(0.01, this.attackDuration);
      if (!this.attackHitApplied && progress >= 0.34) {
        this.attackHitApplied = true;
        this.resolveAttackHit();
      }
      if (
        this.attackTimer === 0 &&
        (this.attackKind === 'ruin_shatter' ||
          this.attackKind === 'cataclysm_leap' ||
          this.attackKind === 'sovereign_wrath')
      ) {
        this.landingSquash = 1.0;
      }
      this.playerPos.addScaledVector(this.playerVel, dt);
      this.playerVel.multiplyScalar(Math.exp(-9 * dt));
    } else if (this.guardBreakTimer <= 0) {
      const move = this.getInputDirection();
      if (move.lengthSq() > 0.001) {
        const canSprint = this.sprintHeld && !this.isBlocking && this.stamina > 2;
        this.isSprinting = canSprint;
        if (canSprint) {
          const drain = this.apocalypseActive ? 10 : 20;
          this.stamina = Math.max(0, this.stamina - drain * dt);
          this.staminaGhostDelay = 0.28;
          this.sprintDustAccum += dt;
          if (this.sprintDustAccum >= 0.11) {
            this.sprintDustAccum = 0;
            this.spawnBurst(
              this.playerPos.x - Math.sin(this.playerYaw) * 0.45,
              0.18,
              this.playerPos.z - Math.cos(this.playerYaw) * 0.45,
              this.apocalypseActive ? 0xf52855 : 0x7c7268,
              3,
              2.6,
            );
          }
        }
        if (this.playerSlowTimer > 0) this.playerSlowTimer = Math.max(0, this.playerSlowTimer - dt);
        const blockSlow = this.isBlocking ? 0.56 : 1.0;
        const trapSlow = this.playerSlowTimer > 0 ? 0.45 : 1.0;
        const sprintMult = this.isSprinting ? 1.58 : 1.0;
        const spd =
          this.stats.moveSpeed *
          blockSlow *
          trapSlow *
          sprintMult *
          (this.apocalypseActive ? 1.42 : this.form === 'sorrow' ? 1.08 : 0.96);
        // Smooth organic acceleration & inertia (faster ramp when sprinting)
        const targetVx = move.x * spd;
        const targetVz = move.z * spd;
        const accel = this.isSprinting ? 9.5 : 10.5;
        this.playerVel.x = THREE.MathUtils.damp(this.playerVel.x, targetVx, accel, dt);
        this.playerVel.z = THREE.MathUtils.damp(this.playerVel.z, targetVz, accel, dt);
        const targetYaw = Math.atan2(move.x, move.z);
        let diff = targetYaw - this.playerYaw;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        const turnResponsiveness = this.isSprinting ? 10.0 : 12.0;
        this.playerYaw += diff * Math.min(1, dt * turnResponsiveness);
        // Organic turn banking roll into corners
        const bankScale = this.isSprinting ? 0.34 : 0.24;
        this.playerRig.bodyPivot.rotation.z = THREE.MathUtils.damp(
          this.playerRig.bodyPivot.rotation.z,
          THREE.MathUtils.clamp(-diff * bankScale, -0.24, 0.24),
          10,
          dt,
        );
        moveMag = Math.min(1.35, Math.hypot(this.playerVel.x, this.playerVel.z) / Math.max(1, this.stats.moveSpeed));
      } else {
        this.playerVel.x = THREE.MathUtils.damp(this.playerVel.x, 0, 10.5, dt);
        this.playerVel.z = THREE.MathUtils.damp(this.playerVel.z, 0, 10.5, dt);
        this.playerRig.bodyPivot.rotation.z = THREE.MathUtils.damp(this.playerRig.bodyPivot.rotation.z, 0, 8, dt);
        moveMag = Math.min(1.35, Math.hypot(this.playerVel.x, this.playerVel.z) / Math.max(1, this.stats.moveSpeed));
      }
      this.playerPos.addScaledVector(this.playerVel, dt);
    }

    const groundYHere = this.isSittingOnThrone
      ? 1.38
      : this.getGroundY(this.playerPos.x, this.playerPos.z, this.playerPos.y);
    if (this.isSittingOnThrone) {
      this.playerPos.set(0, 1.38, -29.35);
      this.playerVy = 0;
      this.isGrounded = true;
    } else if (this.isFlying) {
      const ascend = this.keys.has('Space');
      const effPitchNow = this.camPitch + this.cursorPitchOffset;
      const diveStrength = effPitchNow > 0.62 ? THREE.MathUtils.clamp((effPitchNow - 0.62) / 0.42, 0, 1) : 0;
      const dive = diveStrength > 0.15;
      const targetVy = ascend
        ? 8.8
        : dive
        ? THREE.MathUtils.lerp(-5.5, -18.5, diveStrength)
        : Math.sin(this.elapsed * 3.1) * 0.65;
      this.playerVy = THREE.MathUtils.damp(this.playerVy, targetVy, 8.5, dt);
      this.playerPos.y = THREE.MathUtils.clamp(this.playerPos.y + this.playerVy * dt, groundYHere, groundYHere + 12.5);
      // Fast airborne glide boost
      if (this.sprintHeld) {
        this.playerPos.x += this.playerVel.x * 0.48 * dt;
        this.playerPos.z += this.playerVel.z * 0.48 * dt;
      }
      this.playerRig.bodyPivot.rotation.x = THREE.MathUtils.damp(
        this.playerRig.bodyPivot.rotation.x,
        dive ? 0.48 + diveStrength * 0.46 : ascend ? -0.18 : 0.12,
        8,
        dt,
      );
      this.wingFlapAccum += dt;
      if (this.wingFlapAccum >= (ascend ? 0.34 : 0.62)) {
        this.wingFlapAccum = 0;
        this.audio.playWingFlap();
        this.spawnBurst(this.playerPos.x, this.playerPos.y + 1.0, this.playerPos.z, this.form === 'sorrow' ? 0xb47bff : 0xe6294b, 4, 3.2);
      }
      if (this.playerPos.y <= groundYHere + 0.02) {
        this.playerPos.y = groundYHere;
        const wasDiveSlam = dive && this.playerVy < -7.5;
        this.isFlying = false;
        this.isGrounded = true;
        this.playerVy = 0;
        this.landingSquash = 1.0;
        if (wasDiveSlam) {
          this.shakeStrength = Math.max(this.shakeStrength, 0.55);
          this.audio.playShockwave();
          this.spawnShockwave(this.playerPos.x, this.playerPos.z, this.form === 'sorrow' ? 0xb47bff : 0xe6294b, 0.8, 6.2, 0.48);
          this.spawnVfxObject('sigil', this.playerPos.x, groundYHere + 0.08, this.playerPos.z, this.form === 'sorrow' ? 0xb47bff : 0xe6294b, 0.7, 3.0);
          for (const e of this.enemies) {
            if (e.pos.distanceTo(this.playerPos) <= 6.2 + e.radius) {
              this.damageEnemy(e, this.stats.baseDamage * 1.9, 55, true, 'crit');
            }
          }
          this.combatLogEvent = 'WING SLAM!';
        } else {
          this.audio.playFootstep(false);
        }
      }
    } else if (!this.isGrounded || this.playerVy !== 0 || this.playerPos.y > groundYHere + 0.25) {
      this.playerVy -= 30.5 * dt;
      this.playerPos.y += this.playerVy * dt;
      if (this.playerPos.y <= groundYHere) {
        this.playerPos.y = groundYHere;
        if (!this.isGrounded) {
          this.isGrounded = true;
          this.landingSquash = 0.9;
          this.audio.playFootstep(false);
          this.spawnBurst(this.playerPos.x, groundYHere + 0.14, this.playerPos.z, 0x857b70, 9, 3.2);
        }
        this.playerVy = 0;
      }
    } else {
      // Smoothly walk up/down steep terrain slopes, stairs & climbable building ramps
      this.playerPos.y = THREE.MathUtils.damp(this.playerPos.y, groundYHere, 18, dt);
    }

    if (!this.isSittingOnThrone) {
      this.resolveObstacleCollisions(this.playerPos, 0.56, this.playerPos.y, true);
      this.clampToJourney(this.playerPos, 1.35);
    }

    // Tick HUD notifications queue (shown below the Hits box)
    for (let ni = this.notifications.length - 1; ni >= 0; ni--) {
      this.notifications[ni].age += rawDt;
      if (this.notifications[ni].age >= this.notifications[ni].maxAge) {
        this.notifications.splice(ni, 1);
      }
    }

    // Animate Cinder Bastion retainers & attackable training dummy
    if (this.isFortress) {
      for (const rr of this.fortressRetainerRigs) {
        rr.rig.bodyPivot.position.y = Math.sin(this.elapsed * 2.2 + rr.baseYaw) * 0.025;
      }
      if (this.trainingDummy && this.trainingDummy.shake > 0) {
        this.trainingDummy.shake = Math.max(0, this.trainingDummy.shake - dt * 4.2);
        this.trainingDummy.pivot.rotation.z = Math.sin(this.elapsed * 32) * this.trainingDummy.shake * 0.34;
        this.trainingDummy.pivot.rotation.x = Math.cos(this.elapsed * 26) * this.trainingDummy.shake * 0.22;
      } else if (this.trainingDummy) {
        this.trainingDummy.pivot.rotation.z = THREE.MathUtils.damp(this.trainingDummy.pivot.rotation.z, 0, 10, dt);
        this.trainingDummy.pivot.rotation.x = THREE.MathUtils.damp(this.trainingDummy.pivot.rotation.x, 0, 10, dt);
      }
    }

    // Deferred Sanctum Boss Reveal: works seamlessly across twin-boss sanctums and final Sanctums!
    if (!this.isFortress) {
      const zoneBoss = this.layout.bossesByZone[this.currentZoneId];
      const curZone = getZoneById(this.currentZoneId, this.layout);
      const bossTriggerZ = curZone.northDoor ? 8 : -4;
      if (
        zoneBoss &&
        !this.defeatedBossZones.has(this.currentZoneId) &&
        !this.aggroedBossZones.has(this.currentZoneId) &&
        this.playerPos.z < bossTriggerZ
      ) {
        if (!this.spawnedBossZones.has(this.currentZoneId)) {
          this.spawnBossForZone(zoneBoss, this.currentZoneId);
        }
        const boss = this.enemies.find((e) => e.kind === 'boss');
        if (boss) this.awakenBoss(boss);
      }
    }

    this.playerRig.root.position.copy(this.playerPos);
    this.playerRig.root.rotation.y = this.playerYaw;
    this.animatePlayerPose(dt, moveMag);

    // Update 3D lock-on ring marker around the auto-aimed enemy when using ranged weapons
    if (this.weapon.isRanged && this.rangedAutoAim && !this.battleEnded) {
      const t = this.getActiveRangedTarget();
      if (t) {
        this.targetMarkerGroup.visible = true;
        this.targetMarkerGroup.position.set(t.pos.x, t.pos.y + 0.04, t.pos.z);
        this.targetMarkerGroup.rotation.y += dt * 1.9;
        const sc = Math.max(0.85, t.radius * 0.92);
        this.targetMarkerGroup.scale.setScalar(sc);
      } else {
        this.targetMarkerGroup.visible = false;
      }
    } else {
      this.targetMarkerGroup.visible = false;
    }

    if (this.slashArcMesh && this.slashArcTimer > 0) {
      this.slashArcTimer = Math.max(0, this.slashArcTimer - dt);
      const t = this.slashArcTimer / 0.28;
      (this.slashArcMesh.material as THREE.MeshBasicMaterial).opacity = t * 0.96;
      const expand = 1.0 + (1.0 - t) * 0.24;
      this.slashArcMesh.scale.multiplyScalar(1 + dt * 0.35 * expand);
    }

    for (let i = this.dmgNumbers.length - 1; i >= 0; i--) {
      const dn = this.dmgNumbers[i];
      dn.life -= rawDt;
      dn.worldPos.y += rawDt * 1.6;
      if (dn.life <= 0) this.dmgNumbers.splice(i, 1);
    }

    this.updateEnemies(dt);
    // Keep all enemies & rooftop archers cleanly seated on terrain slopes & building roofs
    if (!this.isFortress) {
      for (const e of this.enemies) {
        const gy = this.getGroundY(e.pos.x, e.pos.z, e.pos.y);
        e.pos.y = THREE.MathUtils.damp(e.pos.y, gy, 16, dt);
        e.rig.root.position.y = e.pos.y;
      }
    }
    this.updateTraps(dt);
    this.updateAllies(dt);
    if (this.isFortress) {
      // Smooth hinged Bastion room doors (automatically close once player walks away)
      for (const d of this.fortressDoors) {
        if (d.isOpen && Math.hypot(this.playerPos.x - d.x, this.playerPos.z - d.z) > 6.2) {
          d.isOpen = false;
          this.audio.playDoorCreak(false);
        }
        const target = d.isOpen ? d.openAngle : d.closedAngle;
        d.currentAngle = THREE.MathUtils.damp(d.currentAngle, target, 7.5, dt);
        d.pivot.rotation.y = d.currentAngle;
      }
      // Natural NPC wandering, pacing, facing player, & per-role idle animations inside Bastion rooms
      for (const m of this.fortressNpcMotions) {
        const distPlayer = Math.hypot(this.playerPos.x - m.x, this.playerPos.z - m.z);
        const wp = m.waypoints[m.wpIdx];
        let isWalking = false;
        if (distPlayer < 4.2 && m.id !== 'soldier') {
          // Turn respectfully toward Sovereign when player visits their room
          const targetYaw = Math.atan2(this.playerPos.x - m.x, this.playerPos.z - m.z);
          m.rig.root.rotation.y = THREE.MathUtils.damp(m.rig.root.rotation.y, targetYaw, 6, dt);
        } else if (m.waitTimer > 0) {
          m.waitTimer -= dt;
        } else if (wp) {
          const dx = wp.x - m.x;
          const dz = wp.z - m.z;
          const dd = Math.hypot(dx, dz);
          if (dd > 0.25) {
            m.x += (dx / dd) * Math.min(dd, m.speed * dt);
            m.z += (dz / dd) * Math.min(dd, m.speed * dt);
            m.rig.root.rotation.y = THREE.MathUtils.damp(m.rig.root.rotation.y, Math.atan2(dx, dz), 7, dt);
            isWalking = true;
          } else {
            m.wpIdx = (m.wpIdx + 1) % m.waypoints.length;
            m.waitTimer = 2.2 + ((m.phase * 1.7) % 2.4);
          }
        }
        const t = this.elapsed + m.phase;
        if (isWalking) {
          const stride = Math.sin(t * 7.2) * 0.44;
          m.rig.leftLeg.rotation.x = stride;
          m.rig.rightLeg.rotation.x = -stride;
          m.rig.leftArm.rotation.x = -stride * 0.55;
          m.rig.rightArm.rotation.x = stride * 0.45;
          m.rig.bodyPivot.position.y = Math.abs(Math.cos(t * 7.2)) * 0.05;
        } else {
          m.rig.leftLeg.rotation.x = THREE.MathUtils.damp(m.rig.leftLeg.rotation.x, 0, 8, dt);
          m.rig.rightLeg.rotation.x = THREE.MathUtils.damp(m.rig.rightLeg.rotation.x, 0, 8, dt);
          m.rig.bodyPivot.position.y = Math.sin(t * 1.9) * 0.032;
          if (m.idleKind === 'weapon_flourish') {
            m.rig.rightArm.rotation.x = -0.35 + Math.sin(t * 1.7) * 0.28;
            m.rig.leftArm.rotation.x = -0.15 + Math.cos(t * 1.2) * 0.08;
          } else if (m.idleKind === 'cast_orb') {
            m.rig.rightArm.rotation.x = -0.78 + Math.sin(t * 2.1) * 0.14;
            if (m.rig.staffOrb) m.rig.staffOrb.rotation.y += dt * 2.4;
          } else if (m.idleKind === 'read_tome') {
            m.rig.leftArm.rotation.x = -0.62 + Math.sin(t * 1.3) * 0.06;
            m.rig.rightArm.rotation.x = -0.42 + Math.cos(t * 1.1) * 0.08;
          } else if (m.idleKind === 'pray') {
            m.rig.rightArm.rotation.x = -0.88 + Math.sin(t * 1.4) * 0.06;
            m.rig.leftArm.rotation.x = -0.88 + Math.sin(t * 1.4) * 0.06;
          } else if (m.idleKind === 'look_around') {
            m.rig.bodyPivot.rotation.y = Math.sin(t * 0.85) * 0.22;
            m.rig.rightArm.rotation.x = -0.12 + Math.sin(t * 1.6) * 0.06;
          } else {
            m.rig.rightArm.rotation.x = Math.sin(t * 1.6) * 0.06;
            m.rig.leftArm.rotation.x = -Math.sin(t * 1.6) * 0.05;
          }
        }
        // Keep interactable ring synced to moving NPC
        if (m.id !== 'soldier') {
          const ring = this.fortressInteractables.find((it) => it.retainerId === m.id);
          if (ring) {
            ring.x = m.x;
            ring.z = m.z;
            ring.ringMesh.position.set(m.x, m.rig.root.position.y + 0.06, m.z);
          }
        }
      }
    }
    // Non-pass-through collision separation across all active characters & obstacles
    this.resolveCharacterSeparation();
    this.updatePullTethersAndHazards(dt);
    this.updateBurstAndImpaled(dt);
    this.updateProjectiles(dt);
    if (this.isFortress) {
      this.savedFortressState = {
        x: this.playerPos.x,
        y: this.playerPos.y,
        z: this.playerPos.z,
        yaw: this.playerYaw,
        camYaw: this.camYaw,
        camPitch: this.camPitch,
      };
      this.playerRig.weaponMount.visible = false;
      if (this.playerRig.offhandMount) this.playerRig.offhandMount.visible = false;
    } else if (this.thrownWeaponTimer <= 0) {
      this.playerRig.weaponMount.visible = true;
      if (this.playerRig.offhandMount) this.playerRig.offhandMount.visible = true;
    }
    this.updateRemnants(dt);
    this.updateParticles(dt);
    this.updateShockwaves(dt);
    this.updateVfxObjects(dt);
    this.updateCamera(rawDt);

    this.hudEmitAccum += rawDt;
    if (this.hudEmitAccum >= 0.055) {
      this.hudEmitAccum = 0;
      this.emitHud();
    }
  }

  private animatePlayerPose(dt: number, moveMag: number): void {
    const r = this.playerRig;
    const isMoving = moveMag > 0.08;
    const clampedMag = Math.min(1.4, moveMag);
    const cadence = this.isSprinting ? 15.8 : isMoving ? 10.6 : 2.05;
    this.walkPhase += dt * cadence;
    if (this.landingSquash > 0) this.landingSquash = Math.max(0, this.landingSquash - dt * 4.5);

    // Synced grounded footstep audio & ash puffs on actual stride zero-crossings
    if (isMoving && this.dodgeTimer <= 0 && this.attackTimer <= 0) {
      const sSign = Math.sin(this.walkPhase) >= 0 ? 1 : -1;
      if (sSign !== this.lastStrideSign) {
        this.lastStrideSign = sSign;
        this.audio.playFootstep(this.isSprinting);
        if (this.isSprinting) {
          this.spawnBurst(
            this.playerPos.x + Math.cos(this.playerYaw) * sSign * 0.28,
            0.08,
            this.playerPos.z - Math.sin(this.playerYaw) * sSign * 0.28,
            this.apocalypseActive ? 0xf52855 : 0x857b70,
            2,
            2.1,
          );
        }
      }
    }

    r.cloakPanels.forEach((panel, idx) => {
      const wave =
        Math.sin(this.elapsed * (this.isSprinting ? 7.6 : 4.1) + idx * 0.85) *
        (0.065 + clampedMag * 0.13);
      const targetX =
        0.18 +
        clampedMag * 0.44 +
        wave +
        (this.isSprinting ? 0.34 : 0) +
        (this.dodgeTimer > 0 ? 0.25 : 0);
      panel.rotation.x = THREE.MathUtils.damp(panel.rotation.x, targetX, 11, dt);
      panel.rotation.z = THREE.MathUtils.damp(
        panel.rotation.z,
        Math.sin(this.elapsed * 3.1 + idx * 1.1) * (0.04 + clampedMag * 0.06),
        8,
        dt,
      );
    });

    // Flowing jet-black hair strands stream organically behind motion
    r.hairStrands.forEach((strand, idx) => {
      const hairTarget =
        0.14 +
        clampedMag * 0.36 +
        Math.sin(this.elapsed * (this.isSprinting ? 6.8 : 3.6) + idx * 0.72) *
          (0.05 + clampedMag * 0.085) +
        (this.isSprinting ? 0.28 : 0);
      strand.rotation.x = THREE.MathUtils.damp(strand.rotation.x, hairTarget, 12, dt);
    });

    // Sculpted Sovereign Wings spread during Flight, Jumps & The Mourning Apocalypse!
    if (r.apocalypseWings.length === 2) {
      const showWings = this.apocalypseActive || this.isFlying || !this.isGrounded;
      r.apocalypseWings[0].visible = showWings;
      r.apocalypseWings[1].visible = showWings;
      if (showWings) {
        const wingSpeed = this.isFlying ? 8.8 : this.apocalypseActive ? (this.isSprinting ? 6.2 : 4.4) : 5.2;
        const wingAmp = this.isFlying ? 0.56 : 0.32;
        const flap = 0.24 + Math.sin(this.elapsed * wingSpeed) * wingAmp;
        const wScale = this.apocalypseActive ? 1.12 : this.isFlying ? 1.0 : 0.78;
        r.apocalypseWings[0].scale.setScalar(wScale);
        r.apocalypseWings[1].scale.setScalar(wScale);
        r.apocalypseWings[0].rotation.y = flap;
        r.apocalypseWings[1].rotation.y = -flap;
      }
    }

    // Update spectral guard/parry ward visibility & color
    const showWard = this.isBlocking || this.parryFlash > 0.04;
    r.guardWard.visible = showWard;
    if (showWard) {
      const wardHex = this.parryFlash > 0.08 ? 0xf5be58 : this.form === 'sorrow' ? 0xb47bff : 0xe6294b;
      r.guardWardMat.color.setHex(wardHex);
      r.guardWardMat.opacity = this.parryFlash > 0.08 ? 0.95 : 0.62;
      r.guardWard.scale.setScalar(this.parryFlash > 0.08 ? 1.25 + this.parryFlash * 0.25 : 1.0);
      r.guardWard.rotation.z += dt * (this.parryFlash > 0.08 ? 6.5 : 1.2);
      const coreMesh = r.guardWard.children.find((c) => c.userData.isCore) as THREE.Mesh | undefined;
      if (coreMesh) {
        const cm = coreMesh.material as THREE.MeshBasicMaterial;
        cm.color.setHex(wardHex);
        cm.opacity = this.parryFlash > 0.08 ? 0.35 : 0.14;
      }
    }

    // Sitting regally upon the Sovereign Throne
    if (this.isSittingOnThrone) {
      r.bodyPivot.position.y = -0.36 + Math.sin(this.elapsed * 1.5) * 0.015;
      r.bodyPivot.rotation.set(0.04, 0, 0);
      r.leftLeg.rotation.set(-1.45, 0.08, -0.06);
      r.rightLeg.rotation.set(-1.45, -0.08, 0.06);
      r.leftArm.rotation.set(-0.92, 0.14, -0.18);
      r.rightArm.rotation.set(-0.92, -0.14, 0.18);
      r.auraRing.rotation.z += dt * 0.9;
      return;
    }

    // Sanctuary Sit/Kneel -> Rest -> Rise Up Animation
    if (this.sanctuaryRitualTimer > 0) {
      const p = 1 - this.sanctuaryRitualTimer / Math.max(0.01, this.sanctuaryRitualDuration);
      const sit =
        p < 0.24
          ? p / 0.24
          : p < 0.72
          ? 1.0
          : Math.max(0, 1 - (p - 0.72) / 0.28);
      const smooth = sit * sit * (3 - 2 * sit);
      r.bodyPivot.position.y = -0.58 * smooth;
      r.bodyPivot.rotation.x = 0.34 * smooth;
      r.bodyPivot.rotation.y = 0;
      r.bodyPivot.rotation.z = 0;
      r.leftLeg.rotation.x = -1.18 * smooth;
      r.rightLeg.rotation.x = 0.72 * smooth;
      r.leftArm.rotation.set(-0.92 * smooth, 0.25 * smooth, -0.22 * smooth);
      r.rightArm.rotation.set(-0.88 * smooth, -0.25 * smooth, 0.22 * smooth);
      r.auraRing.rotation.z += dt * 1.4;
      return;
    }

    // Combat Roll (360-degree tucked somersault)
    if (this.dodgeTimer > 0) {
      const p = 1 - this.dodgeTimer / Math.max(0.01, this.dodgeDuration);
      r.bodyPivot.rotation.x = p * Math.PI * 2;
      r.bodyPivot.position.y = Math.sin(p * Math.PI) * 0.32 - 0.18;
      r.bodyPivot.position.x = THREE.MathUtils.damp(r.bodyPivot.position.x, 0, 14, dt);
      r.leftLeg.rotation.x = -0.9;
      r.rightLeg.rotation.x = -0.9;
      r.leftArm.rotation.set(-0.9, 0, -0.35);
      r.rightArm.rotation.set(-0.9, 0, 0.35);
      return;
    }

    // Smooth forward posture lean (deeper during sprint!)
    const targetLean = this.guardBreakTimer > 0
      ? -0.32
      : this.isSprinting
      ? 0.3
      : Math.min(1, clampedMag) * 0.11;
    r.bodyPivot.rotation.x = THREE.MathUtils.damp(r.bodyPivot.rotation.x, targetLean, 10, dt);

    // Guard / Block Stance
    if (this.isBlocking) {
      r.bodyPivot.rotation.y = THREE.MathUtils.damp(r.bodyPivot.rotation.y, -0.38, 14, dt);
      r.bodyPivot.position.x = THREE.MathUtils.damp(r.bodyPivot.position.x, 0, 12, dt);
      r.rightArm.rotation.set(-1.35, -0.55, -0.92);
      r.leftArm.rotation.set(-1.18, 0.35, 0.42);
      r.leftLeg.rotation.x = Math.sin(this.walkPhase) * 0.32 * clampedMag;
      r.rightLeg.rotation.x = -Math.sin(this.walkPhase) * 0.32 * clampedMag;
      r.bodyPivot.position.y = -0.08 + Math.abs(Math.sin(this.walkPhase)) * 0.045 * clampedMag;
      return;
    }

    if (this.attackTimer > 0 && this.attackKind !== 'none') {
      const p = 1 - this.attackTimer / Math.max(0.01, this.attackDuration);
      const swing = Math.sin(p * Math.PI);
      r.bodyPivot.position.x = THREE.MathUtils.damp(r.bodyPivot.position.x, 0, 12, dt);

      if (this.attackKind === 'heavy') {
        // Coiled overhead rend with deep forward commit
        const lift = p < 0.35 ? -2.65 * (p / 0.35) : -2.65 + ((p - 0.35) / 0.65) * 3.85;
        r.rightArm.rotation.set(lift, -0.35 + p * 0.55, -0.22);
        r.leftArm.rotation.set(lift * 0.55, 0.3, 0.42);
        r.bodyPivot.rotation.y = Math.sin(p * Math.PI) * 0.72;
        r.bodyPivot.rotation.x = THREE.MathUtils.damp(r.bodyPivot.rotation.x, -0.24 + p * 0.62, 16, dt);
        r.bodyPivot.position.y = Math.sin(p * Math.PI) * 0.24;
      } else if (this.attackKind === 'drain') {
        // Sorrow Skill 1 (Soul Drain): levitating siphon arch with outstretched arms drawing power inward
        const gather = Math.sin(p * Math.PI);
        r.leftArm.rotation.set(-1.55 - gather * 0.35, -0.55 + p * 0.85, -1.15 + p * 0.65);
        r.rightArm.rotation.set(-1.55 - gather * 0.35, 0.55 - p * 0.85, 1.15 - p * 0.65);
        r.bodyPivot.rotation.x = -0.28 * gather;
        r.bodyPivot.rotation.y = Math.sin(p * Math.PI * 2) * 0.22;
        r.bodyPivot.position.y = 0.42 * gather;
        r.leftLeg.rotation.x = 0.22 * gather;
        r.rightLeg.rotation.x = -0.18 * gather;
      } else if (this.attackKind === 'wailing_chains') {
        // Sorrow Skill 2 (Wailing Chains): crossed-chest whip cast snapping both arms wide
        const snap = Math.min(1, p * 2.2);
        const whip = p < 0.3 ? -p / 0.3 : (p - 0.3) / 0.7;
        r.leftArm.rotation.set(-1.45, -0.9 + whip * 1.4, -0.25 - snap * 1.1);
        r.rightArm.rotation.set(-1.45, 0.9 - whip * 1.4, 0.25 + snap * 1.1);
        r.bodyPivot.rotation.x = p < 0.3 ? -0.24 : 0.32 * swing;
        r.bodyPivot.rotation.y = 0;
        r.bodyPivot.position.y = 0.16 * swing;
      } else if (this.attackKind === 'ruin_shatter') {
        // Destruction Skill 1 (Ruin Shatter): leaping crown-raise slam detonating the stone floor
        const slam = p < 0.42 ? -2.75 * (p / 0.42) : -2.75 + ((p - 0.42) / 0.58) * 3.9;
        r.rightArm.rotation.set(slam, 0.18, -0.22);
        r.leftArm.rotation.set(slam * 0.85, -0.18, 0.22);
        r.bodyPivot.rotation.x = p < 0.42 ? -0.35 * (p / 0.42) : 0.48 * Math.sin(((p - 0.42) / 0.58) * Math.PI);
        r.bodyPivot.position.y = p < 0.5 ? Math.sin(p * Math.PI * 1.6) * 1.05 : Math.max(0, (1 - p) * 0.28);
        r.leftLeg.rotation.x = p < 0.5 ? -0.45 : 0.55;
        r.rightLeg.rotation.x = p < 0.5 ? 0.35 : -0.45;
      } else if (this.attackKind === 'cataclysm_leap') {
        // Destruction Skill 2 (Cataclysm Leap): soaring aerial arc + spinning meteor cleave
        r.bodyPivot.position.y = Math.sin(p * Math.PI) * 2.15;
        r.bodyPivot.rotation.y = p * Math.PI * 2;
        r.bodyPivot.rotation.x = -0.3 + p * 0.85;
        r.rightArm.rotation.set(-2.4 + p * 3.4, 0, -0.35);
        r.leftArm.rotation.set(-1.7 + p * 1.8, 0, 0.55);
        r.leftLeg.rotation.x = -0.65 * swing;
        r.rightLeg.rotation.x = 0.5 * swing;
      } else if (this.attackKind === 'form_switch') {
        // Form Switch Flourish: sleek 360-degree mantle & stance spin
        r.bodyPivot.rotation.y = p * Math.PI * 2;
        r.bodyPivot.position.y = 0.26 * swing;
        r.rightArm.rotation.set(-0.95 - 0.65 * swing, 0.8 * swing, 0.9 * swing);
        r.leftArm.rotation.set(-0.95, -0.6 * swing, -0.85 * swing);
      } else if (this.attackKind === 'flask') {
        // Vitality Flask: lift flask with left hand while lowering greatsword in guard
        const drink = Math.sin(p * Math.PI);
        r.leftArm.rotation.set(-2.15 * drink, 0.55 * drink, 0.25 * drink);
        r.rightArm.rotation.set(0.32, 0.18, 0.38);
        r.bodyPivot.rotation.x = -0.18 * drink;
        r.bodyPivot.position.y = 0.04 * drink;
      } else if (this.attackKind === 'tempest') {
        // Sorrow Skill 3 (Phantom Tempest): floating whirlwind spin releasing spectral blades
        r.bodyPivot.rotation.y = p * Math.PI * 4;
        r.bodyPivot.position.y = 0.65 * swing;
        r.leftArm.rotation.set(-1.55, 0, -1.25 * swing);
        r.rightArm.rotation.set(-1.55, 0, 1.25 * swing);
      } else if (this.attackKind === 'veil_step') {
        // Sorrow Skill 4 (Veil Step): sleek forward phantom blink lunge
        r.bodyPivot.rotation.x = 0.36 * swing;
        r.bodyPivot.position.y = 0.35 * swing;
        r.rightArm.rotation.set(-0.4, 0.3, 0.9 * swing);
        r.leftArm.rotation.set(-0.8, -0.4, -0.8 * swing);
      } else if (this.attackKind === 'hellfire') {
        // Destruction Skill 3 (Hellfire Barrage): recoil palm thrust launching scorching meteors
        r.rightArm.rotation.set(-1.62, 0.15, -0.2);
        r.leftArm.rotation.set(-1.62, -0.15, 0.2);
        r.bodyPivot.rotation.x = -0.24 * swing;
        r.bodyPivot.position.y = 0.18 * swing;
      } else if (this.attackKind === 'sovereign_wrath') {
        // Destruction Skill 4 (Sovereign Wrath): dramatic ascension roar & apocalyptic ground drop
        const rise = p < 0.45 ? p / 0.45 : 1 - (p - 0.45) / 0.55;
        r.bodyPivot.position.y = rise * 2.2;
        r.rightArm.rotation.set(-2.55 * rise, 0.2, 0.72 * rise);
        r.leftArm.rotation.set(-2.55 * rise, -0.2, -0.72 * rise);
        r.bodyPivot.rotation.x = p < 0.45 ? -0.3 * rise : 0.45 * (1 - rise);
      } else if (this.attackKind === 'ranged_bow') {
        // Draw & loose recurve longbow with smooth torso twist
        const draw = p < 0.55 ? p / 0.55 : 1 - (p - 0.55) / 0.45;
        r.leftArm.rotation.set(-1.55, 0.28, -0.1);
        r.rightArm.rotation.set(-1.42, -0.45 - draw * 0.42, 0.18);
        r.bodyPivot.rotation.y = -0.38 * draw;
      } else if (this.attackKind === 'ranged_crossbow') {
        // Two-handed leveled arbalest snap recoil
        const kick = p < 0.35 ? p / 0.35 : 0;
        r.rightArm.rotation.set(-1.52 - kick * 0.2, -0.12, 0);
        r.leftArm.rotation.set(-1.48 - kick * 0.16, 0.25, 0);
        r.bodyPivot.rotation.x = -0.12 * kick;
      } else if (this.attackKind === 'ranged_staff') {
        // Elevated catalytic scepter sweep
        const pulse = Math.sin(p * Math.PI);
        r.rightArm.rotation.set(-2.0 + pulse * 0.65, 0.18, -0.16);
        r.leftArm.rotation.set(-0.95 * pulse, -0.35, -0.28);
        r.bodyPivot.position.y = 0.22 * pulse;
      } else if (this.attackKind === 'ranged_deadeye') {
        // Gunslinger twin-draw fan sweep auto-locking targets in 360° arc
        const fan = Math.sin(p * Math.PI * 2);
        const aim = Math.sin(p * Math.PI);
        r.rightArm.rotation.set(-1.55 + Math.cos(p * Math.PI * 4) * 0.12, -0.45 + fan * 0.65, 0.14);
        r.leftArm.rotation.set(-1.52 - Math.cos(p * Math.PI * 4) * 0.12, 0.45 + fan * 0.65, -0.14);
        r.bodyPivot.rotation.y = fan * 0.52;
        r.bodyPivot.rotation.x = -0.1 * aim;
        r.bodyPivot.position.y = 0.16 * aim;
      } else if (this.attackKind === 'weapon_cyclone') {
        // High-speed 720° pulling cyclone whirling weapon outward
        r.bodyPivot.rotation.y = p * Math.PI * 4;
        r.bodyPivot.rotation.x = 0.18 * swing;
        r.bodyPivot.position.y = Math.sin(p * Math.PI) * 0.42;
        r.rightArm.rotation.set(-1.35, 0.55, 1.18);
        r.leftArm.rotation.set(-1.25, -0.48, -1.05);
      } else if (this.attackKind === 'weapon_slam') {
        // Sky-high aerial rise followed by meteoric ground-shattering weapon crater slam
        const air = p < 0.46 ? Math.sin((p / 0.46) * (Math.PI / 2)) : Math.max(0, 1 - (p - 0.46) / 0.34);
        r.bodyPivot.position.y = air * 2.15;
        if (p < 0.48) {
          const raise = p / 0.48;
          r.rightArm.rotation.set(-2.78 * raise, 0.12, -0.22);
          r.leftArm.rotation.set(-2.52 * raise, -0.12, 0.22);
          r.bodyPivot.rotation.x = -0.34 * raise;
        } else {
          const drop = Math.min(1, (p - 0.48) / 0.26);
          r.rightArm.rotation.set(-2.78 + drop * 3.85, 0.06, -0.12);
          r.leftArm.rotation.set(-2.52 + drop * 3.5, -0.06, 0.12);
          r.bodyPivot.rotation.x = -0.34 + drop * 0.88;
        }
      } else if (this.attackKind === 'weapon_transform') {
        // Clockwork / Arsenal metamorphosis: crouch-charge, unfurl arms wide, resonant surge
        const flare = Math.sin(p * Math.PI);
        r.bodyPivot.position.y = flare * 0.65;
        r.bodyPivot.rotation.y = p * Math.PI * 2;
        r.bodyPivot.rotation.x = -0.22 * flare;
        r.rightArm.rotation.set(-1.65 - flare * 0.35, -0.45, 0.85 + flare * 0.4);
        r.leftArm.rotation.set(-1.65 - flare * 0.35, 0.45, -0.85 - flare * 0.4);
      } else if (this.attackKind === 'weapon_lunge') {
        // Razor-fast blink-pierce dash with deep horizontal skewering extension
        const dash = Math.sin(p * Math.PI);
        r.bodyPivot.rotation.x = 0.52 * dash;
        r.bodyPivot.rotation.y = -0.38 * dash;
        r.bodyPivot.position.y = 0.28 * dash;
        r.rightArm.rotation.set(-1.62, -0.18, 0.32 * dash);
        r.leftArm.rotation.set(-0.65, 0.55, -0.62);
      } else if (this.attackKind === 'weapon_nova') {
        // Levitating sovereign channel bursting arms outward for elemental/siphon nova
        const swell = p < 0.42 ? p / 0.42 : 1 - (p - 0.42) / 0.58;
        r.bodyPivot.position.y = swell * 1.15;
        r.bodyPivot.rotation.x = p < 0.42 ? -0.28 * swell : 0.24 * (1 - p);
        r.rightArm.rotation.set(-1.85 + (1 - swell) * 0.6, 0.25, 1.15 * swell);
        r.leftArm.rotation.set(-1.85 + (1 - swell) * 0.6, -0.25, -1.15 * swell);
      } else if (this.attackKind === 'crimson_lance') {
        // Ruin [1] (Crimson Lance): piercing forward sniper-lunge thrust
        const jab = Math.sin(p * Math.PI);
        r.rightArm.rotation.set(-1.58, -0.05, 0.08);
        r.leftArm.rotation.set(-1.28, 0.25, -0.2);
        r.bodyPivot.rotation.x = 0.4 * jab;
        r.bodyPivot.rotation.y = -0.25 * jab;
        r.bodyPivot.position.y = 0.14 * jab;
      } else if (this.attackKind === 'execute') {
        // Weapon-Specific Execution Choreography matching the 13 activeExec archetypes
        const arch = this.activeExec?.archetype ?? 'greatsword';
        if (arch === 'chakram') {
          // Whip-throw spinning chakram through victim, twirl low, snatch return catch
          const toss = p < 0.36 ? p / 0.36 : 1;
          r.bodyPivot.rotation.y = p * Math.PI * 3.0;
          r.bodyPivot.position.y = Math.sin(p * Math.PI) * 0.65;
          r.rightArm.rotation.set(-1.55 + (p > 0.72 ? 0.4 : 0), 1.65 - toss * 3.1, 0.75);
          r.leftArm.rotation.set(-1.25, -0.55 + Math.sin(p * Math.PI * 2) * 0.4, -0.65);
          r.bodyPivot.rotation.x = 0.2 * swing;
        } else if (arch === 'scythe') {
          // Wide sinister low-to-high soul-reaping double harvest arc
          const reap = Math.sin(p * Math.PI * 2);
          r.bodyPivot.rotation.y = p < 0.5 ? -0.95 + p * 3.8 : 0.95 - (p - 0.5) * 4.2;
          r.rightArm.rotation.set(-1.4 + reap * 0.55, 1.85 - p * 3.7, 0.52);
          r.leftArm.rotation.set(-1.15, -0.95 + p * 1.9, -0.45);
          r.bodyPivot.rotation.x = 0.28 * swing;
          r.bodyPivot.position.y = Math.sin(p * Math.PI) * 0.48;
        } else if (arch === 'whip') {
          // Snap lash outward, choke-yank hard backward, finish with brutal overhead crack
          const yank = p > 0.45 && p < 0.75 ? Math.sin(((p - 0.45) / 0.3) * Math.PI) : 0;
          r.rightArm.rotation.set(p < 0.7 ? -1.65 + yank * 1.15 : -2.65 + ((p - 0.7) / 0.3) * 3.5, 0.45 - p * 0.9, 0.65);
          r.leftArm.rotation.set(-1.05, 0.35, -0.5);
          r.bodyPivot.rotation.x = -0.32 * yank + (p >= 0.7 ? 0.42 * (p - 0.7) * 3.3 : 0.22);
          r.bodyPivot.rotation.y = (p - 0.5) * 1.1;
          r.bodyPivot.position.y = yank * 0.28;
        } else if (arch === 'hammer') {
          // Seismic overhead sky-rise and brutal skull-crushing slam
          const lift = p < 0.46 ? p / 0.46 : 1 - (p - 0.46) / 0.54;
          r.bodyPivot.position.y = p < 0.52 ? Math.sin(p * Math.PI * 1.9) * 1.85 : 0;
          r.rightArm.rotation.set(p < 0.48 ? -2.9 * lift : -2.9 + ((p - 0.48) / 0.52) * 4.2, 0.05, -0.15);
          r.leftArm.rotation.set(p < 0.48 ? -2.65 * lift : -2.65 + ((p - 0.48) / 0.52) * 3.85, -0.05, 0.15);
          r.bodyPivot.rotation.x = p < 0.48 ? -0.38 * lift : 0.64 * (1 - p * 0.4);
        } else if (arch === 'claws') {
          // Savage rapid cross-shred flurry finishing in twin X-rip leap
          const flurry = Math.sin(p * Math.PI * 8);
          r.rightArm.rotation.set(-1.6 + flurry * 0.85, -0.45 + flurry * 1.15, 0.42);
          r.leftArm.rotation.set(-1.6 - flurry * 0.85, 0.45 + flurry * 1.15, -0.42);
          r.bodyPivot.rotation.y = flurry * 0.55;
          r.bodyPivot.rotation.x = 0.28 + (p > 0.78 ? 0.26 : 0);
          r.bodyPivot.position.y = p > 0.72 ? Math.sin(((p - 0.72) / 0.28) * Math.PI) * 0.9 : Math.abs(flurry) * 0.14;
        } else if (arch === 'katana') {
          // Iaido crouch draw, lightning vanish slash, slow blood-flick sheath
          if (p < 0.35) {
            r.bodyPivot.position.y = -0.22 * (p / 0.35);
            r.bodyPivot.rotation.x = 0.32;
            r.bodyPivot.rotation.y = -0.65;
            r.rightArm.rotation.set(-0.65, -0.85, 0.25);
            r.leftArm.rotation.set(-0.85, 0.65, -0.25);
          } else if (p < 0.65) {
            const cut = (p - 0.35) / 0.3;
            r.bodyPivot.position.y = Math.sin(cut * Math.PI) * 0.32;
            r.bodyPivot.rotation.y = -0.65 + cut * 2.25;
            r.bodyPivot.rotation.x = 0.18;
            r.rightArm.rotation.set(-1.45, 1.55 - cut * 3.1, 0.65);
            r.leftArm.rotation.set(-1.1, -0.4, -0.45);
          } else {
            const res = (p - 0.65) / 0.35;
            r.bodyPivot.position.y = 0;
            r.bodyPivot.rotation.y = 1.6 - res * 1.6;
            r.bodyPivot.rotation.x = 0.08 * (1 - res);
            r.rightArm.rotation.set(-1.1 + res * 0.5, -1.2 + res * 0.9, 0.2);
            r.leftArm.rotation.set(-0.9, 0.4, -0.2);
          }
        } else if (arch === 'spear') {
          // Vaulting skewer impale, skyward hoist, violent ground slam
          const hoist = p > 0.32 && p < 0.72 ? Math.sin(((p - 0.32) / 0.4) * Math.PI) : 0;
          r.rightArm.rotation.set(-1.55 - hoist * 1.05 + (p > 0.75 ? 1.8 : 0), -0.05, 0.1);
          r.leftArm.rotation.set(-1.35 - hoist * 0.85, 0.25, -0.18);
          r.bodyPivot.rotation.x = 0.4 * (1 - hoist) - 0.28 * hoist;
          r.bodyPivot.position.y = hoist * 0.85 + Math.sin(p * Math.PI) * 0.2;
        } else if (arch === 'cannon') {
          // Braced point-blank execution blast with heavy shoulder recoil kickback
          const kick = p > 0.45 ? Math.exp(-(p - 0.45) * 6.5) : 0;
          r.rightArm.rotation.set(-1.52 - kick * 0.55, 0.08, 0.12);
          r.leftArm.rotation.set(-1.42 - kick * 0.45, 0.35, -0.25);
          r.bodyPivot.rotation.x = 0.16 - kick * 0.52;
          r.bodyPivot.position.y = -0.12 * kick;
          r.leftLeg.rotation.x = -0.42;
          r.rightLeg.rotation.x = 0.45;
        } else if (arch === 'bow') {
          // Kneeling sky-pierce pin shot with serene draw and crisp release recoil
          const rel = p > 0.58 ? (p - 0.58) / 0.42 : 0;
          r.bodyPivot.position.y = -0.26 * (1 - rel * 0.6);
          r.leftArm.rotation.set(-1.62, 0.15, -0.18);
          r.rightArm.rotation.set(-1.55, -0.65 - (1 - rel) * 0.55, 0.32);
          r.bodyPivot.rotation.y = -0.58 + rel * 0.45;
          r.bodyPivot.rotation.x = -0.12 * rel;
        } else if (arch === 'staff' || arch === 'summon') {
          // Levitating twin-palm arcane/summon implosion and shattering snap
          const rise = p < 0.56 ? p / 0.56 : 1 - (p - 0.56) / 0.44;
          r.bodyPivot.position.y = rise * 1.35;
          r.rightArm.rotation.set(-1.72, 0.42 - rise * 0.55, 1.05 - rise * 0.72);
          r.leftArm.rotation.set(-1.72, -0.42 + rise * 0.55, -1.05 + rise * 0.72);
          r.bodyPivot.rotation.x = p < 0.56 ? -0.3 * rise : 0.48 * (1 - rise);
          r.bodyPivot.rotation.y = arch === 'summon' ? p * Math.PI * 2 : 0;
        } else if (arch === 'fan') {
          // Graceful high-RPM cyclone ribbon dance slicing the victim mid-air
          r.bodyPivot.rotation.y = p * Math.PI * 6;
          r.bodyPivot.position.y = Math.sin(p * Math.PI) * 1.05;
          r.rightArm.rotation.set(-1.45, 0.72, 1.15);
          r.leftArm.rotation.set(-1.45, -0.72, -1.15);
          r.bodyPivot.rotation.x = 0.2 * swing;
        } else {
          // Greatsword IMPALE & REND: skewer straight through, pause, rip violently across
          const thrust = p < 0.45 ? p / 0.45 : 1 - (p - 0.45) / 0.55;
          const rip = p > 0.52 ? Math.sin(((p - 0.52) / 0.48) * Math.PI) : 0;
          r.rightArm.rotation.set(-1.55 + rip * 0.85, -0.25 - rip * 1.45, 0.15 + rip * 0.9);
          r.leftArm.rotation.set(-1.15, 0.45, -0.35);
          r.bodyPivot.rotation.x = 0.42 * thrust - rip * 0.25;
          r.bodyPivot.rotation.y = rip * 1.45;
          r.bodyPivot.position.y = 0.18 * swing;
        }
      } else {
        // Weapon-specific organic melee combo choreography (including new weapons!)
        const wid = this.weapon.id;
        const step = this.comboStep % 4;
        if (wid === 'mirror_parasol') {
          // Graceful aristocratic twirl slashes & spinning umbrella shield thrust
          const dir = step % 2 === 0 ? 1 : -1;
          r.bodyPivot.rotation.y = step === 3 ? p * Math.PI * 3 : dir * (p * 1.9 - 0.95);
          r.rightArm.rotation.set(-1.35 + Math.sin(p * Math.PI) * 0.6, dir * (1.2 - p * 2.4), 0.72 * dir);
          r.leftArm.rotation.set(-0.9, -dir * 0.45, -0.55 * dir);
          r.bodyPivot.position.y = Math.sin(p * Math.PI) * (step === 3 ? 0.55 : 0.22);
        } else if (wid === 'requiem_warbell') {
          // Thunderous bell toll overhead heave and resounding bell-lip slam
          const heave = p < 0.42 ? p / 0.42 : 1 - (p - 0.42) / 0.58;
          r.rightArm.rotation.set(p < 0.42 ? -2.75 * heave : -2.75 + ((p - 0.42) / 0.58) * 3.85, 0.12, 0.15);
          r.leftArm.rotation.set(p < 0.42 ? -2.35 * heave : -2.35 + ((p - 0.42) / 0.58) * 3.4, -0.12, -0.15);
          r.bodyPivot.rotation.x = p < 0.42 ? -0.34 * heave : 0.48 * (1 - p);
          r.bodyPivot.position.y = p < 0.48 ? Math.sin(p * Math.PI * 2) * 0.45 : 0;
        } else if (wid === 'executioner_halberd') {
          // Sweeping cavalry poleaxe lunges with heavy rear counterbalance
          const dir = step % 2 === 0 ? 1 : -1;
          r.bodyPivot.rotation.y = step === 3 ? p * Math.PI * 2.2 : dir * (p * 1.75 - 0.88);
          r.rightArm.rotation.set(-1.42 + swing * 0.9, dir * (1.65 - p * 3.3), 0.48 * dir);
          r.leftArm.rotation.set(-1.18, -dir * 0.72, -0.35 * dir);
          r.bodyPivot.rotation.x = 0.26 * swing;
          r.bodyPivot.position.y = Math.sin(p * Math.PI) * (step === 3 ? 0.44 : 0.14);
        } else if (wid === 'nightmare_claws' || wid === 'ashfangs' || wid === 'hollow_fists' || wid === 'iron_tonfa') {
          // Savage dual-claw / fist / tonfa cross-shred combo
          const dir = step % 2 === 0 ? 1 : -1;
          if (step === 3) {
            r.rightArm.rotation.set(-1.95 + swing * 2.1, -0.5, 0.45);
            r.leftArm.rotation.set(-1.95 + swing * 2.1, 0.5, -0.45);
            r.bodyPivot.rotation.x = 0.34 * swing;
            r.bodyPivot.position.y = Math.sin(p * Math.PI) * 0.42;
          } else {
            r.rightArm.rotation.set(-1.45 + swing * 1.4, dir * (1.2 - p * 2.4), 0.38);
            r.leftArm.rotation.set(-1.45 + swing * 1.4, -dir * (1.2 - p * 2.4), -0.38);
            r.bodyPivot.rotation.y = dir * (p * 1.25 - 0.62);
            r.bodyPivot.rotation.x = 0.22 * swing;
          }
        } else if (wid === 'blood_scythe') {
          // Wide sinister reaping scythe sweeps & full circular harvest finisher
          const dir = step % 2 === 0 ? 1 : -1;
          r.bodyPivot.rotation.y = step === 3 ? p * Math.PI * 2.5 : dir * (p * 1.85 - 0.92);
          r.rightArm.rotation.set(-1.35 + swing * 0.55, dir * (1.75 - p * 3.5), 0.55 * dir);
          r.leftArm.rotation.set(-1.12, -dir * 0.85, -0.35 * dir);
          r.bodyPivot.position.y = Math.sin(p * Math.PI) * (step === 3 ? 0.52 : 0.16);
          r.bodyPivot.rotation.x = 0.22 * swing;
        } else if (wid === 'eclipse_trident') {
          // Precision deep lunging trident thrusts & sweeping skewer
          const thrust = Math.sin(p * Math.PI);
          r.rightArm.rotation.set(-1.55 + thrust * 0.2, 0.12 * (step % 2 === 0 ? 1 : -1), 0.08);
          r.leftArm.rotation.set(-1.3, 0.35, -0.22);
          r.bodyPivot.rotation.x = 0.36 * thrust;
          r.bodyPivot.rotation.y = (step % 2 === 0 ? -0.25 : 0.25) * thrust;
          r.bodyPivot.position.y = step === 3 ? 0.36 * thrust : 0.06 * thrust;
        } else if (wid === 'seraph_fan' || wid === 'void_kusarigama' || wid === 'blight_censer') {
          // Sweeping acrobatic gale / whip / chain arcs
          const dir = step % 2 === 0 ? 1 : -1;
          r.bodyPivot.rotation.y = step === 3 ? p * Math.PI * 2 : dir * (p * 1.55 - 0.78);
          r.rightArm.rotation.set(-1.25 + Math.cos(p * Math.PI) * 0.7, dir * (1.6 - p * 3.1), 0.62 * dir);
          r.leftArm.rotation.set(-0.95, -dir * 0.55, -0.55 * dir);
          r.bodyPivot.position.y = Math.sin(p * Math.PI) * (step === 3 ? 0.52 : 0.2);
          r.bodyPivot.rotation.x = 0.14 * swing;
        } else if (step === 3) {
          r.bodyPivot.rotation.y = p * Math.PI * 2;
          r.bodyPivot.rotation.x = -0.18 + swing * 0.5;
          r.rightArm.rotation.set(-1.55 + swing * 1.05, 1.45 - p * 2.9, 0.58);
          r.leftArm.rotation.set(-1.05, -0.5, -0.65 * swing);
          r.bodyPivot.position.y = Math.sin(p * Math.PI) * 0.58;
          r.leftLeg.rotation.x = -0.35 * swing;
          r.rightLeg.rotation.x = 0.42 * swing;
        } else if (step === 2) {
          // Rising uppercut slash with strong knee drive
          const rise = Math.sin(p * Math.PI);
          r.rightArm.rotation.set(0.65 - p * 2.85, -0.45 + p * 0.9, 0.28);
          r.leftArm.rotation.set(-0.75 * rise, 0.45, -0.35);
          r.bodyPivot.rotation.x = 0.16 - rise * 0.34;
          r.bodyPivot.rotation.y = -0.35 + p * 0.72;
          r.bodyPivot.position.y = 0.22 * rise;
        } else {
          const dir = step === 0 ? 1 : -1;
          r.rightArm.rotation.set(-1.55 + swing * 1.32, dir * (1.42 - p * 2.84), 0.42 * dir);
          r.leftArm.rotation.set(-0.62 * swing, dir * -0.48, -0.38 * dir);
          r.bodyPivot.rotation.y = dir * (p * 0.98 - 0.49);
          r.bodyPivot.rotation.x = 0.14 * swing;
        }
      }
      return;
    }

    // Dynamic airborne jump pose
    if (!this.isGrounded) {
      const ascending = this.playerVy > 0;
      r.bodyPivot.rotation.x = THREE.MathUtils.damp(r.bodyPivot.rotation.x, ascending ? 0.12 : 0.28, 12, dt);
      r.bodyPivot.position.y = THREE.MathUtils.damp(r.bodyPivot.position.y, 0.08, 12, dt);
      r.leftLeg.rotation.x = THREE.MathUtils.damp(r.leftLeg.rotation.x, ascending ? -0.78 : -0.42, 12, dt);
      r.rightLeg.rotation.x = THREE.MathUtils.damp(r.rightLeg.rotation.x, ascending ? 0.56 : 0.34, 12, dt);
      r.leftArm.rotation.set(ascending ? -1.15 : -0.65, 0, -0.48);
      r.rightArm.rotation.set(ascending ? -1.25 : -0.72, 0, 0.52);
      return;
    }

    // Stagger / guard-break reeling recoil pose
    if (this.guardBreakTimer > 0) {
      const shudder = Math.sin(this.elapsed * 22) * 0.08;
      r.bodyPivot.position.y = THREE.MathUtils.damp(r.bodyPivot.position.y, -0.18, 12, dt);
      r.bodyPivot.rotation.y = THREE.MathUtils.damp(r.bodyPivot.rotation.y, shudder, 12, dt);
      r.rightArm.rotation.set(-0.4, 0.3, 0.85);
      r.leftArm.rotation.set(-0.5, -0.25, -0.78);
      return;
    }

    // Organic double-harmonic breathing, figure-8 hip sway, weapon-archetype stance & sprint pump
    const breathe = Math.sin(this.elapsed * 2.05) * 0.026 + Math.sin(this.elapsed * 4.1) * 0.009;
    const idleShift = Math.sin(this.elapsed * 0.95) * 0.022;
    const stride = Math.sin(this.walkPhase);
    const hipWeight = Math.min(1, clampedMag);
    const squashDip = -Math.sin(this.landingSquash * Math.PI) * 0.24;
    const hipSwayX =
      Math.cos(this.walkPhase) * (this.isSprinting ? 0.048 : 0.03) * hipWeight +
      idleShift * (1 - hipWeight);
    const hipBob =
      Math.abs(Math.sin(this.walkPhase)) * (this.isSprinting ? 0.14 : 0.092) * hipWeight +
      breathe * (1 - hipWeight) +
      squashDip;
    const legAmp = this.isSprinting ? 0.96 : 0.68;
    const armAmp = this.isSprinting ? 0.92 : 0.56;
    const targetTorsoTwist =
      stride * (this.isSprinting ? 0.28 : 0.19) * hipWeight +
      Math.sin(this.elapsed * 0.65) * 0.03 * (1 - hipWeight);

    // Weapon-archetype ready STANCES — every weapon class has a distinct badass silhouette & guard!
    const wid = this.weapon.id;
    const isHeavyWep = wid === 'cataclysm_maul' || wid === 'ruinbreaker' || wid === 'grave_anchor' || wid === 'griefbringer' || wid === 'blight_censer' || wid === 'blood_scythe';
    const isPolearmWep = wid === 'eclipse_halberd' || wid === 'plague_halberd' || wid === 'eclipse_trident';
    const isWhipWep = wid === 'thorn_whip' || wid === 'void_kusarigama';
    const isAgileWep = wid === 'ashfangs' || wid === 'hollow_fists' || wid === 'soul_katana' || wid === 'nightmare_claws' || wid === 'seraph_fan' || wid === 'iron_tonfa';
    const isSummonWep = this.weapon.rangedStyle === 'summon_swords';
    const isSpellswordWep = this.weapon.rangedStyle === 'spellsword';
    const isRangedWep = Boolean(this.weapon.isRanged);
    const isFirearm = this.weapon.rangedStyle === 'shotgun' || this.weapon.rangedStyle === 'railgun' || this.weapon.rangedStyle === 'cannon' || this.weapon.rangedStyle === 'crossbow' || this.weapon.rangedStyle === 'repeater';
    const rArmBaseX = isSummonWep
      ? -1.48
      : isSpellswordWep
      ? -0.32
      : isFirearm
      ? -1.12
      : isRangedWep
      ? -0.78
      : isPolearmWep
      ? -0.58
      : isWhipWep
      ? 0.42
      : isHeavyWep
      ? this.isSprinting ? 0.72 : -0.45
      : isAgileWep
      ? this.isSprinting ? 0.62 : 0.28
      : 0.22;
    const lArmBaseX = isSummonWep
      ? -1.24
      : isSpellswordWep
      ? -0.72
      : isFirearm ? -1.04 : isRangedWep ? -0.92 : isPolearmWep ? -0.48 : isAgileWep ? -0.35 : isHeavyWep ? -0.22 : 0.05;
    const rArmBaseZ = isSummonWep ? 0.54 : isSpellswordWep ? 0.34 : isHeavyWep ? 0.42 : isPolearmWep ? 0.14 : isWhipWep ? 0.56 : isAgileWep ? 0.12 : 0.16;

    r.bodyPivot.position.x = THREE.MathUtils.damp(r.bodyPivot.position.x, hipSwayX, 12, dt);
    r.bodyPivot.position.y = THREE.MathUtils.damp(r.bodyPivot.position.y, hipBob, 14, dt);
    r.bodyPivot.rotation.y = THREE.MathUtils.damp(r.bodyPivot.rotation.y, targetTorsoTwist, 10, dt);
    r.bodyPivot.rotation.x = THREE.MathUtils.damp(
      r.bodyPivot.rotation.x,
      this.isFlying ? 0.36 : this.isSprinting ? 0.24 * hipWeight : 0.08 * hipWeight,
      9,
      dt,
    );

    r.leftLeg.rotation.x = THREE.MathUtils.damp(
      r.leftLeg.rotation.x,
      this.isFlying ? -0.38 : stride * legAmp * hipWeight,
      14,
      dt,
    );
    r.rightLeg.rotation.x = THREE.MathUtils.damp(
      r.rightLeg.rotation.x,
      this.isFlying ? -0.22 : -stride * legAmp * hipWeight,
      14,
      dt,
    );
    r.leftArm.rotation.set(
      THREE.MathUtils.damp(
        r.leftArm.rotation.x,
        lArmBaseX * (1 - hipWeight * 0.4) - stride * armAmp * hipWeight + breathe * 1.4 - (this.isSprinting ? 0.26 : 0),
        13,
        dt,
      ),
      0,
      isRangedWep ? 0.18 : -0.06 - Math.abs(breathe) * 1.3,
    );
    r.rightArm.rotation.set(
      THREE.MathUtils.damp(
        r.rightArm.rotation.x,
        rArmBaseX + stride * (this.isSprinting ? 0.56 : 0.3) * hipWeight + breathe * 1.25,
        13,
        dt,
      ),
      isAgileWep ? -0.18 : 0,
      rArmBaseZ + Math.abs(breathe),
    );
    r.auraRing.rotation.z += dt * (this.apocalypseActive ? 2.8 : this.isSprinting ? 1.45 : 0.78);
    // Spin mechanical weapons like Chrono-Shredder clockwork saw!
    r.weaponMount.traverse((o) => {
      if (o.userData.spinSaw) {
        o.rotation.x += dt * (this.attackTimer > 0 ? 28.0 : 9.5);
      }
    });
  }

  private updateEnemies(dt: number): void {
    for (let i = 0; i < this.enemies.length; i++) {
      const e = this.enemies[i];
      if (e.slowTimer && e.slowTimer > 0) {
        e.slowTimer = Math.max(0, e.slowTimer - dt);
      }
      if (e.freezeTimer && e.freezeTimer > 0) {
        e.freezeTimer = Math.max(0, e.freezeTimer - dt);
      }
      if (e.rootTimer && e.rootTimer > 0) {
        e.rootTimer = Math.max(0, e.rootTimer - dt);
      }
      // Elemental Damage-Over-Time ticks: Burn, Poison, Bleed, Lightning Shock
      if (e.burnTimer && e.burnTimer > 0) {
        e.burnTimer = Math.max(0, e.burnTimer - dt);
        e.burnTick = (e.burnTick ?? 0.45) - dt;
        if (e.burnTick <= 0 && e.hp > 0) {
          e.burnTick = 0.55;
          const dot = Math.max(2, e.burnDps ?? Math.round(this.stats.baseDamage * 0.22));
          e.hp -= dot;
          this.spawnDamageNumber(e.pos, `${dot}`, 'burn');
          this.spawnBurst(e.pos.x, 1.35, e.pos.z, 0xff7a24, 3, 2.8);
          if (e.hp <= 0) { this.killEnemy(e); i--; continue; }
        }
      }
      if (e.poisonTimer && e.poisonTimer > 0) {
        e.poisonTimer = Math.max(0, e.poisonTimer - dt);
        e.poisonTick = (e.poisonTick ?? 0.5) - dt;
        if (e.poisonTick <= 0 && e.hp > 0) {
          e.poisonTick = 0.65;
          const dot = Math.max(2, e.poisonDps ?? Math.round(this.stats.baseDamage * 0.2));
          e.hp -= dot;
          this.spawnDamageNumber(e.pos, `${dot}`, 'poison');
          this.spawnBurst(e.pos.x, 1.15, e.pos.z, 0x78e86e, 3, 2.2);
          if (e.hp <= 0) { this.killEnemy(e); i--; continue; }
        }
      }
      if (e.bleedTimer && e.bleedTimer > 0) {
        e.bleedTimer = Math.max(0, e.bleedTimer - dt);
        e.bleedTick = (e.bleedTick ?? 0.55) - dt;
        if (e.bleedTick <= 0 && e.hp > 0) {
          e.bleedTick = 0.7;
          const dot = Math.max(2, e.bleedDps ?? Math.round(this.stats.baseDamage * 0.22));
          e.hp -= dot;
          this.spawnDamageNumber(e.pos, `${dot}`, 'execute');
          this.spawnBurst(e.pos.x, 1.25, e.pos.z, 0xd92638, 3, 2.6);
          if (e.hp <= 0) { this.killEnemy(e); i--; continue; }
        }
      }
      if (e.shockTimer && e.shockTimer > 0) {
        e.shockTimer = Math.max(0, e.shockTimer - dt);
        e.shockTick = (e.shockTick ?? 0.4) - dt;
        if (e.shockTick <= 0 && e.hp > 0) {
          e.shockTick = 0.62;
          const dot = Math.max(2, Math.round(this.stats.baseDamage * 0.16));
          e.hp -= dot;
          this.spawnDamageNumber(e.pos, `${dot}`, 'shock');
          this.spawnBurst(e.pos.x, 1.5, e.pos.z, 0xffe96e, 3, 3.8);
          if (e.hp <= 0) { this.killEnemy(e); i--; continue; }
        }
      }
      const isFrozen = !!(e.freezeTimer && e.freezeTimer > 0);
      const isRooted = !!(e.rootTimer && e.rootTimer > 0);
      const isSlowed = !!(e.slowTimer && e.slowTimer > 0);
      if (e.hitFlash > 0) {
        e.hitFlash -= dt;
        e.rig.bodyMat.emissive.setHex(0xd4a288);
        e.rig.bodyMat.emissiveIntensity = e.hitFlash * 1.4;
      } else if (isFrozen) {
        e.rig.bodyMat.emissive.setHex(0x6ee7ff);
        e.rig.bodyMat.emissiveIntensity = 0.72;
      } else if (e.burnTimer && e.burnTimer > 0) {
        e.rig.bodyMat.emissive.setHex(0xff5a18);
        e.rig.bodyMat.emissiveIntensity = 0.52;
      } else if (e.poisonTimer && e.poisonTimer > 0) {
        e.rig.bodyMat.emissive.setHex(0x52d65a);
        e.rig.bodyMat.emissiveIntensity = 0.42;
      } else if (isSlowed) {
        e.rig.bodyMat.emissive.setHex(0x4cb8ff);
        e.rig.bodyMat.emissiveIntensity = 0.55;
      } else if (e.shockTimer && e.shockTimer > 0) {
        e.rig.bodyMat.emissive.setHex(0xffe96e);
        e.rig.bodyMat.emissiveIntensity = 0.45 + Math.sin(this.elapsed * 32 + e.id) * 0.25;
      } else {
        e.rig.bodyMat.emissiveIntensity = 0;
      }

      if (e.rig.bossHalo) {
        e.rig.bossHalo.rotation.z += dt * (e.bossPhase === 3 ? 2.6 : 0.9);
      }

      // Wing flap animation for bosses, obsidian gargoyles & pale valkyries
      if (e.rig.wings && e.rig.wings.length === 2) {
        const flapSpeed =
          e.kind === 'gargoyle' || e.kind === 'valkyrie' ? 6.2 : e.bossPhase >= 3 ? 5.2 : 3.2;
        const flap =
          Math.sin(this.elapsed * flapSpeed + e.id) *
          (e.kind === 'gargoyle' || e.kind === 'valkyrie' ? 0.38 : 0.28);
        e.rig.wings[0].rotation.y = flap;
        e.rig.wings[1].rotation.y = -flap;
      }

      // Whip tail wag for infernal hounds & gargoyles
      if (e.rig.tail) {
        e.rig.tail.rotation.y = Math.sin(this.elapsed * (e.kind === 'gargoyle' ? 5.5 : 9.5) + e.id) * 0.34;
      }

      if (e.rig.hpBarGroup.visible) {
        e.rig.hpBarGroup.lookAt(this.camera.position);
        const ratio = Math.max(0.01, e.hp / e.maxHp);
        e.rig.hpBarFill.scale.x = ratio;
        e.rig.hpBarFill.position.x =
          -(1 - ratio) *
          (e.kind === 'behemoth'
            ? 0.96
            : e.kind === 'warden' || e.kind === 'juggernaut' || e.kind === 'executioner'
            ? 0.82
            : 0.57);
      }

      // Winged bosses & flying creatures ALWAYS fly airborne during combat!
      const isWingedBoss = e.kind === 'boss' && Boolean(e.rig.wings && e.rig.wings.length === 2);
      const isHovering =
        isWingedBoss ||
        e.kind === 'wraith' ||
        e.kind === 'gargoyle' ||
        e.kind === 'valkyrie' ||
        e.kind === 'seraph_moth';
      const baseHoverY = isWingedBoss
        ? 3.35 + Math.sin(this.elapsed * 2.8 + e.id) * 0.46
        : e.kind === 'valkyrie' || e.kind === 'seraph_moth'
        ? 4.15 + Math.sin(this.elapsed * 3.4 + e.id) * 0.38
        : e.kind === 'gargoyle'
        ? 3.15 + Math.sin(this.elapsed * 3.9 + e.id) * 0.34
        : e.kind === 'wraith'
        ? 2.45 + Math.sin(this.elapsed * 2.8 + e.id) * 0.28
        : Math.sin(this.elapsed * 1.9 + e.id) * 0.025;

      if (isFrozen) {
        e.rig.root.position.copy(e.pos);
        continue;
      }
      if (e.staggerTimer > 0) {
        e.staggerTimer -= dt;
        e.rig.bodyPivot.rotation.x = THREE.MathUtils.damp(e.rig.bodyPivot.rotation.x, 0.32, 12, dt);
        e.rig.root.position.copy(e.pos);
        continue;
      }

      _v2.subVectors(this.playerPos, e.pos).setY(0);
      const dist = _v2.length();

      // Proximity aggro: enemies breathe/hover organically while holding garrison (stealthed Sovereign stays hidden)
      if (this.stealthTimer > 0 && e.aggro && e.kind !== 'boss' && e.state !== 'windup' && e.state !== 'attack') {
        e.aggro = false;
      }
      if (!e.aggro) {
        const wakeDist =
          this.stealthTimer > 0
            ? 0
            : e.kind === 'archer' ||
              e.kind === 'exorcist' ||
              e.kind === 'wraith' ||
              e.kind === 'necromancer' ||
              e.kind === 'pyromancer'
            ? 27
            : e.kind === 'boss'
            ? 32
            : 22;
        if (dist < wakeDist) {
          if (e.kind === 'boss') {
            this.awakenBoss(e);
          } else {
            e.aggro = true;
            const gTier =
              e.kind === 'hound' || e.kind === 'briar_maw' || e.kind === 'void_arachnid' || e.kind === 'cinder_scarab' || e.kind === 'imperial_manticore' || e.kind === 'ash_maggot'
                ? 'beast'
                : e.kind === 'wraith' || e.kind === 'necromancer' || e.kind === 'thrall' || e.kind === 'rot_monk'
                ? 'undead'
                : e.kind === 'behemoth' || e.kind === 'gilded_colossus' || e.kind === 'slag_brute' || e.kind === 'juggernaut'
                ? 'colossus'
                : 'demon';
            if (Math.random() < 0.48) this.audio.playEnemyGrowl(gTier);
          }
        } else {
          // Organic idle breathing & subtle sentry weight shift before aggro
          e.rig.bodyPivot.position.y = baseHoverY;
          e.rig.bodyPivot.rotation.z = Math.sin(this.elapsed * 1.25 + e.id) * 0.028;
          e.rig.bodyPivot.rotation.x = Math.sin(this.elapsed * 1.7 + e.id) * 0.022;
          e.rig.rightArm.rotation.x = Math.sin(this.elapsed * 1.5 + e.id) * 0.04;
          e.rig.leftArm.rotation.x = -Math.sin(this.elapsed * 1.5 + e.id) * 0.04;
          e.rig.root.position.copy(e.pos);
          continue;
        }
      }

      // Smooth organic yaw turning (never snaps robotically!)
      const targetYaw = Math.atan2(_v2.x, _v2.z);
      let yawDiff = targetYaw - e.yaw;
      while (yawDiff > Math.PI) yawDiff -= Math.PI * 2;
      while (yawDiff < -Math.PI) yawDiff += Math.PI * 2;
      const turnRate = e.kind === 'juggernaut' || e.kind === 'behemoth' ? 3.9 : e.kind === 'boss' ? 5.5 : 8.5;
      e.yaw += yawDiff * Math.min(1, dt * turnRate);
      e.rig.root.rotation.y = e.yaw;

      if (e.attackCooldown > 0) e.attackCooldown -= dt;
      if (e.bossSkillCd && e.bossSkillCd > 0) e.bossSkillCd -= dt;
      if (e.enemySkillCd && e.enemySkillCd > 0) e.enemySkillCd -= dt;

      // Active Parabolic Boss Sky-Leap Arc (melee bosses soar across the arena & slam down!)
      if (e.kind === 'boss' && e.bossLeapTimer && e.bossLeapTimer > 0 && e.bossLeapStart && e.bossLeapTarget) {
        const dur = e.bossLeapDuration ?? 0.78;
        e.bossLeapTimer = Math.max(0, e.bossLeapTimer - dt);
        const t = 1 - e.bossLeapTimer / dur;
        e.pos.lerpVectors(e.bossLeapStart, e.bossLeapTarget, t);
        this.clampToJourney(e.pos, e.radius + 0.5);
        const arcH = Math.sin(t * Math.PI) * 7.8;
        e.rig.root.position.copy(e.pos);
        e.rig.bodyPivot.position.y = (isWingedBoss ? baseHoverY : 0) + arcH;
        // Dramatic airborne dive pose: weapon raised overhead then crashing down
        const raise = t < 0.55 ? t / 0.55 : 1 - (t - 0.55) / 0.45;
        e.rig.rightArm.rotation.x = -2.45 * raise - 0.35 * (1 - raise);
        e.rig.leftArm.rotation.x = -1.65 * raise;
        e.rig.bodyPivot.rotation.x = t < 0.55 ? -0.35 * raise : 0.62 * (t - 0.55) / 0.45;
        const bAccent = this.activeZoneBoss?.accent ?? this.region.bossAccent;
        if (Math.random() < 0.55) {
          this.spawnBurst(e.pos.x, e.rig.bodyPivot.position.y + 1.0, e.pos.z, bAccent, 2, 2.8);
        }
        if (e.bossLeapTimer <= 0) {
          // Explosive landing impact!
          e.rig.bodyPivot.rotation.x = 0.25;
          e.attackCooldown = Math.min(e.attackCooldown, 0.75);
          this.spawnShockwave(e.pos.x, e.pos.z, bAccent, 0.8, 8.6, 0.52);
          this.spawnShockwave(e.pos.x, e.pos.z, 0xf5be58, 0.5, 5.2, 0.36);
          this.spawnBurst(e.pos.x, 0.9, e.pos.z, bAccent, 26, 11.5);
          this.audio.playShockwave();
          this.shakeStrength = Math.max(this.shakeStrength, 0.68);
          if (Math.hypot(e.pos.x - this.playerPos.x, e.pos.z - this.playerPos.z) < 7.2) {
            this.damagePlayer(e.damage * 1.18);
          }
        }
        continue;
      }

      // Proactive Long-Range Boss Leaps & Signature Skills BEFORE reaching melee range!
      if (
        e.kind === 'boss' &&
        e.state === 'chase' &&
        (e.bossSkillCd ?? 0) <= 0 &&
        dist > e.attackRange * 0.82 &&
        dist < 29.0
      ) {
        const bAccent = this.activeZoneBoss?.accent ?? this.region.bossAccent;
        e.bossSkillCd = e.bossPhase >= 3 ? 2.65 : 3.55;
        e.bossAttackPattern = (e.bossAttackPattern + 1) % 3;
        if (e.bossAttackPattern === 0 || (dist > 9.5 && Math.random() < 0.58)) {
          // Launch parabolic sky-leap onto the player!
          const landAng = Math.atan2(this.playerPos.x - e.pos.x, this.playerPos.z - e.pos.z);
          const leapDist = Math.min(dist - 1.6, 20.0);
          e.bossLeapStart = e.pos.clone();
          e.bossLeapTarget = new THREE.Vector3(
            e.pos.x + Math.sin(landAng) * leapDist,
            0,
            e.pos.z + Math.cos(landAng) * leapDist,
          );
          this.clampToJourney(e.bossLeapTarget, e.radius + 0.6);
          e.bossLeapDuration = 0.72 + Math.min(0.28, leapDist * 0.012);
          e.bossLeapTimer = e.bossLeapDuration;
          this.spawnShockwave(e.pos.x, e.pos.z, bAccent, 0.6, 4.4, 0.3);
          this.spawnBurst(e.pos.x, 1.0, e.pos.z, bAccent, 16, 7.2);
          this.spawnDelayedHazard(
            e.bossLeapTarget.x,
            e.bossLeapTarget.z,
            5.8,
            e.damage * 0.35,
            e.bossLeapDuration,
            bAccent,
          );
          continue;
        } else {
          // Fire signature kingdom boss ability from mid/long range!
          this.executeBossSignatureAttack(e, targetYaw, dist);
          this.spawnShockwave(e.pos.x, e.pos.z, bAccent, 0.5, 4.8, 0.34);
        }
      }

      // Distinct Enemy Abilities: Teleporters, Active Shield-Blockers & Bull-Rush Chargers!
      const isTeleporter = e.kind === 'void_arachnid' || e.kind === 'mirror_stalker' || e.kind === 'assassin' || e.kind === 'wraith';
      if (isTeleporter) {
        e.teleportCd = (e.teleportCd ?? 4.8) - dt;
        if (e.teleportCd <= 0 && dist > 3.5 && dist < 18 && e.state === 'chase') {
          e.teleportCd = 5.4 + Math.random() * 2.2;
          this.spawnBurst(e.pos.x, 1.2, e.pos.z, 0xa86eff, 14, 5.8);
          const behindAng = this.playerYaw + Math.PI + (Math.random() - 0.5) * 1.2;
          e.pos.set(this.playerPos.x + Math.sin(behindAng) * 3.2, 0, this.playerPos.z + Math.cos(behindAng) * 3.2);
          this.clampToJourney(e.pos, e.radius + 0.5);
          this.spawnBurst(e.pos.x, 1.2, e.pos.z, 0xa86eff, 14, 6.4);
          this.audio.playTeleport();
        }
      }
      const isShielder = e.kind === 'gilded_colossus' || e.kind === 'juggernaut' || e.kind === 'chain_knight' || e.kind === 'penitent_templar' || e.kind === 'sovereign_guard' || e.kind === 'knight';
      if (isShielder) {
        e.shieldTimer = (e.shieldTimer ?? 1.8) - dt;
        if (e.shieldTimer <= 0) {
          e.shieldActive = !e.shieldActive;
          e.shieldTimer = e.shieldActive ? 3.2 : 2.6;
        }
        if (e.rig.shieldGuard) {
          e.rig.shieldGuard.scale.setScalar(e.shieldActive ? 1.12 : 0.92);
        }
      }
      const isCharger = e.kind === 'cinder_scarab' || e.kind === 'imperial_manticore' || e.kind === 'slag_brute';
      if (isCharger && e.state === 'chase') {
        if (e.chargeTimer && e.chargeTimer > 0) {
          e.chargeTimer -= dt;
          e.pos.x += (e.chargeDirX ?? 0) * e.speed * 2.65 * dt;
          e.pos.z += (e.chargeDirZ ?? 0) * e.speed * 2.65 * dt;
          if (Math.random() < 0.35) this.spawnBurst(e.pos.x, 0.35, e.pos.z, 0xff5a26, 2, 2.4);
          if (Math.hypot(e.pos.x - this.playerPos.x, e.pos.z - this.playerPos.z) < e.radius + 1.15) {
            this.damagePlayer(e.damage * 1.15);
            e.chargeTimer = 0;
            e.attackCooldown = 1.8;
          }
          this.clampToJourney(e.pos, e.radius + 0.4);
          e.rig.root.position.copy(e.pos);
          continue;
        } else if (dist > 6.5 && dist < 15.5 && e.attackCooldown <= 0) {
          e.chargeTimer = 0.68;
          e.chargeDirX = _v2.x / Math.max(0.01, dist);
          e.chargeDirZ = _v2.z / Math.max(0.01, dist);
          e.attackCooldown = 2.95;
          this.spawnShockwave(e.pos.x, e.pos.z, 0xff5228, 0.5, 2.6, 0.25);
        }
      }
      // Enemy ground snare/trap creators (slows + damages player when sprung!)
      const isTrapper =
        e.kind === 'briar_maw' ||
        e.kind === 'rot_monk' ||
        e.kind === 'necromancer' ||
        e.kind === 'imperial_cantor' ||
        e.kind === 'exorcist';
      if (isTrapper && e.state === 'chase') {
        e.trapCd = (e.trapCd ?? 3.8 + Math.random() * 2.2) - dt;
        if (e.trapCd <= 0 && dist < 19) {
          e.trapCd = 6.2 + Math.random() * 2.4;
          this.spawnDelayedHazard(
            this.playerPos.x + (Math.random() - 0.5) * 2.2,
            this.playerPos.z + (Math.random() - 0.5) * 2.2,
            2.9,
            e.damage * 0.72,
            0.95,
            e.kind === 'briar_maw' || e.kind === 'rot_monk' ? 0x3ed97a : 0x9b5bff,
            false,
            true,
          );
        }
      }
      // Burrowing pop-up ambush enemies emerge explosively beside the player!
      const isBurrower = e.kind === 'ash_maggot' || e.kind === 'spore_stalker';
      if (isBurrower && e.state === 'chase') {
        if (e.burrowTimer && e.burrowTimer > 0) {
          e.burrowTimer -= dt;
          e.rig.root.visible = false;
          if (e.burrowTimer <= 0) {
            e.rig.root.visible = true;
            const ambAng = Math.random() * Math.PI * 2;
            e.pos.set(this.playerPos.x + Math.sin(ambAng) * 2.8, 0, this.playerPos.z + Math.cos(ambAng) * 2.8);
            this.clampToJourney(e.pos, e.radius + 0.5);
            this.spawnShockwave(e.pos.x, e.pos.z, 0xc87a3b, 0.4, 3.8, 0.34);
            this.spawnBurst(e.pos.x, 0.5, e.pos.z, 0x8a5d32, 18, 7.6);
            if (Math.hypot(e.pos.x - this.playerPos.x, e.pos.z - this.playerPos.z) < 3.6) {
              this.damagePlayer(e.damage * 0.95);
              this.playerSlowTimer = Math.max(this.playerSlowTimer, 1.4);
            }
          }
          continue;
        }
        e.burrowCd = (e.burrowCd ?? 4.6 + Math.random() * 2.8) - dt;
        if (e.burrowCd <= 0 && dist > 4.2 && dist < 17) {
          e.burrowCd = 7.4 + Math.random() * 2.6;
          e.burrowTimer = 0.95;
          this.spawnBurst(e.pos.x, 0.3, e.pos.z, 0x8a5d32, 14, 5.2);
          continue;
        }
      }

      // Unique Combat Skill Dispatch for EVERY Non-Boss Enemy (all 35 kingdom creatures!)
      if (e.kind !== 'boss' && e.state === 'chase' && (e.enemySkillCd ?? 0) <= 0 && dist < 21) {
        const nx = _v2.x / Math.max(0.01, dist);
        const nz = _v2.z / Math.max(0.01, dist);
        switch (e.kind) {
          case 'thrall':
            // Frenzied leaping lunge
            e.enemySkillCd = 4.2 + Math.random() * 1.5;
            e.vel.x += nx * 16.5;
            e.vel.z += nz * 16.5;
            this.spawnBurst(e.pos.x, 0.9, e.pos.z, 0xc85232, 8, 4.2);
            break;
          case 'infantry':
            // Spear-wall phalanx burst thrust
            e.enemySkillCd = 4.6 + Math.random() * 1.5;
            e.vel.x += nx * 14.0;
            e.vel.z += nz * 14.0;
            this.spawnShockwave(e.pos.x + nx * 1.6, e.pos.z + nz * 1.6, 0xd8a86b, 0.4, 3.2, 0.25);
            if (dist < 4.5) this.damagePlayer(e.damage * 0.9);
            break;
          case 'warden':
            // Ashfall shockwave stomp with erupting pillar
            if (dist < 10.5) {
              e.enemySkillCd = 5.4 + Math.random() * 1.6;
              this.spawnShockwave(e.pos.x, e.pos.z, 0xe84a27, 0.6, 6.2, 0.42);
              this.spawnVfxObject('pillar', e.pos.x, 0, e.pos.z, 0xff5a18, 0.56, 0.9);
              this.audio.playShockwave();
              if (dist < 5.6) this.damagePlayer(e.damage * 1.05);
            }
            break;
          case 'hound':
            // Pack pounce jump
            if (dist > 3.2 && dist < 13) {
              e.enemySkillCd = 3.8 + Math.random() * 1.4;
              e.vel.x += nx * 21.0;
              e.vel.z += nz * 21.0;
              this.spawnBurst(e.pos.x, 0.5, e.pos.z, 0x74d4c8, 10, 4.8);
            }
            break;
          case 'archer':
            // 3-arrow fan volley
            e.enemySkillCd = 4.4 + Math.random() * 1.4;
            for (let p = -1; p <= 1; p++) {
              this.fireProjectile(e.pos, targetYaw + p * 0.18, e.damage * 0.72, 0x9ef0b8, 17.5);
            }
            break;
          case 'plague_bearer':
            // Toxic miasma nova (slows + deals area damage)
            if (dist < 12) {
              e.enemySkillCd = 5.2 + Math.random() * 1.6;
              this.spawnShockwave(e.pos.x, e.pos.z, 0x5ed45e, 0.5, 6.4, 0.48);
              this.spawnVfxObject('sigil', e.pos.x, 0.08, e.pos.z, 0x5ed45e, 0.88, 3.2);
              this.spawnBurst(e.pos.x, 1.2, e.pos.z, 0x4db854, 16, 6.0);
              if (dist < 6.0) {
                this.damagePlayer(e.damage * 0.85);
                this.playerSlowTimer = Math.max(this.playerSlowTimer, 2.2);
              }
            }
            break;
          case 'berserker':
            // Whirlwind rush spin
            e.enemySkillCd = 4.5 + Math.random() * 1.4;
            e.vel.x += nx * 18.5;
            e.vel.z += nz * 18.5;
            this.spawnShockwave(e.pos.x, e.pos.z, 0xff4224, 0.5, 4.8, 0.32);
            this.spawnVfxObject('ring', e.pos.x, 1.1, e.pos.z, 0xff4224, 0.42, 1.8);
            break;
          case 'pyromancer':
            // Delayed flame pillar under player
            e.enemySkillCd = 4.8 + Math.random() * 1.4;
            this.spawnDelayedHazard(this.playerPos.x, this.playerPos.z, 3.2, e.damage * 0.95, 0.88, 0xff5a18);
            this.spawnVfxObject('sigil', this.playerPos.x, 0.07, this.playerPos.z, 0xff5a18, 0.88, 2.2);
            break;
          case 'executioner':
            // Guillotine jump-slam toward player
            if (dist > 3.5 && dist < 14) {
              e.enemySkillCd = 5.4 + Math.random() * 1.6;
              e.vel.x += nx * 20.0;
              e.vel.z += nz * 20.0;
              this.spawnDelayedHazard(
                this.playerPos.x,
                this.playerPos.z,
                4.0,
                e.damage * 1.15,
                0.78,
                0xe6294b,
              );
            }
            break;
          case 'chain_knight':
            // Hook-chain pull toward knight!
            if (dist > 4.0 && dist < 14.5) {
              e.enemySkillCd = 5.5 + Math.random() * 1.6;
              this.spawnShockwave(e.pos.x, e.pos.z, 0xf0c264, 11.0, 1.0, 0.44);
              this.audio.playWailingChains();
              this.playerVel.x -= nx * 15.5;
              this.playerVel.z -= nz * 15.5;
              this.damagePlayer(e.damage * 0.6);
            }
            break;
          case 'subjugator':
            // Golden snare ring beneath player
            e.enemySkillCd = 5.0 + Math.random() * 1.5;
            this.spawnDelayedHazard(this.playerPos.x, this.playerPos.z, 3.4, e.damage * 0.78, 0.85, 0xf5be58, false, true);
            break;
          case 'iron_arbiter':
            // Twin radiant judgment bolts
            e.enemySkillCd = 4.1 + Math.random() * 1.3;
            this.fireProjectile(e.pos, targetYaw - 0.14, e.damage * 0.78, 0xf5be58, 16.5);
            this.fireProjectile(e.pos, targetYaw + 0.14, e.damage * 0.78, 0xf5be58, 16.5);
            break;
          case 'juggernaut':
            // Fortress quake stomp
            if (dist < 11) {
              e.enemySkillCd = 5.8 + Math.random() * 1.6;
              this.spawnShockwave(e.pos.x, e.pos.z, 0xd4a45a, 0.8, 7.2, 0.5);
              this.audio.playShockwave();
              if (dist < 6.4) this.damagePlayer(e.damage * 1.15);
            }
            break;
          case 'gilded_colossus':
            // Triple vault tremor hazards
            e.enemySkillCd = 6.0 + Math.random() * 1.6;
            for (let k = 0; k < 3; k++) {
              const ang = (k / 3) * Math.PI * 2 + Math.random();
              this.spawnDelayedHazard(
                this.playerPos.x + Math.cos(ang) * (k === 0 ? 0 : 4.2),
                this.playerPos.z + Math.sin(ang) * (k === 0 ? 0 : 4.2),
                3.2,
                e.damage * 0.9,
                0.82 + k * 0.16,
                0xf5be58,
              );
            }
            break;
          case 'valkyrie':
            // Sky-lance dive bomb toward player
            if (dist > 3.5 && dist < 17) {
              e.enemySkillCd = 4.8 + Math.random() * 1.4;
              e.vel.x += nx * 22.0;
              e.vel.z += nz * 22.0;
              this.spawnDelayedHazard(this.playerPos.x, this.playerPos.z, 3.6, e.damage * 1.05, 0.72, 0xf0e0a2);
            }
            break;
          case 'penitent_templar':
            // Radiant smite dash
            e.enemySkillCd = 4.8 + Math.random() * 1.4;
            e.vel.x += nx * 19.0;
            e.vel.z += nz * 19.0;
            this.spawnShockwave(e.pos.x, e.pos.z, 0xfff0b8, 0.5, 4.6, 0.34);
            break;
          case 'seraph_moth':
            // Radiant pollen spiral (6 glowing orbs)
            e.enemySkillCd = 4.9 + Math.random() * 1.4;
            for (let k = 0; k < 6; k++) {
              this.fireProjectile(e.pos, targetYaw + (k / 6) * Math.PI * 2, e.damage * 0.62, 0xffeeb8, 10.5);
            }
            break;
          case 'behemoth':
            // Cataclysm leap-quake!
            if (dist < 16) {
              e.enemySkillCd = 6.2 + Math.random() * 1.6;
              e.vel.x += nx * 18.0;
              e.vel.z += nz * 18.0;
              this.spawnDelayedHazard(this.playerPos.x, this.playerPos.z, 5.2, e.damage * 1.25, 0.85, 0xa86eff);
              this.spawnShockwave(e.pos.x, e.pos.z, 0x7b3fff, 0.8, 7.6, 0.52);
            }
            break;
          case 'knight':
            // Vanguard lunge cleave
            e.enemySkillCd = 4.5 + Math.random() * 1.3;
            e.vel.x += nx * 17.5;
            e.vel.z += nz * 17.5;
            this.spawnBurst(e.pos.x, 1.4, e.pos.z, 0xf5be58, 10, 5.2);
            break;
          case 'gargoyle':
            // Stone-drop dive bomb
            if (dist < 15) {
              e.enemySkillCd = 5.0 + Math.random() * 1.4;
              e.vel.x += nx * 19.5;
              e.vel.z += nz * 19.5;
              this.spawnDelayedHazard(this.playerPos.x, this.playerPos.z, 3.8, e.damage * 1.0, 0.78, 0xc8a86b);
            }
            break;
          case 'sovereign_guard':
            // Imperial crescent wave
            e.enemySkillCd = 4.6 + Math.random() * 1.4;
            for (let p = -1; p <= 1; p++) {
              this.fireProjectile(e.pos, targetYaw + p * 0.22, e.damage * 0.78, 0xf5be58, 14.5);
            }
            this.spawnShockwave(e.pos.x, e.pos.z, 0xf5be58, 0.5, 4.4, 0.34);
            break;
          case 'imperial_cantor':
            // Resonant choir wave + pull
            e.enemySkillCd = 5.2 + Math.random() * 1.5;
            this.spawnShockwave(e.pos.x, e.pos.z, 0xe8b8ff, 9.2, 0.8, 0.44);
            for (let k = 0; k < 4; k++) {
              this.fireProjectile(e.pos, targetYaw + (k - 1.5) * 0.3, e.damage * 0.68, 0xd8a8ff, 12.0);
            }
            break;
          case 'imperial_manticore':
            // Tail venom barrage
            e.enemySkillCd = 4.6 + Math.random() * 1.4;
            for (let p = -2; p <= 2; p++) {
              this.fireProjectile(e.pos, targetYaw + p * 0.16, e.damage * 0.72, 0x8eff48, 15.0);
            }
            break;
          case 'assassin':
          case 'mirror_stalker':
            // Shadow blink-strike wave
            e.enemySkillCd = 4.6 + Math.random() * 1.4;
            this.fireProjectile(e.pos, targetYaw, e.damage * 0.74, 0xa86eff, 17.5);
            break;
          case 'wraith':
            // Soul-shriek ring
            e.enemySkillCd = 5.0 + Math.random() * 1.5;
            for (let k = 0; k < 5; k++) {
              this.fireProjectile(e.pos, targetYaw + (k / 5) * Math.PI * 2, e.damage * 0.62, 0x7fd4ff, 10.5);
            }
            break;
          case 'void_arachnid':
            // Web-snare bolt
            e.enemySkillCd = 4.8 + Math.random() * 1.5;
            this.spawnDelayedHazard(this.playerPos.x, this.playerPos.z, 3.3, e.damage * 0.65, 0.76, 0x9b5bff, false, true);
            break;
          case 'briar_maw':
            // Thorn lash pull
            e.enemySkillCd = 5.2 + Math.random() * 1.5;
            this.spawnDelayedHazard(this.playerPos.x, this.playerPos.z, 3.5, e.damage * 0.78, 0.85, 0x3ed97a, true);
            break;
          case 'slag_brute':
            // Molten ground rupture
            if (dist < 11) {
              e.enemySkillCd = 5.4 + Math.random() * 1.5;
              this.spawnShockwave(e.pos.x, e.pos.z, 0xff5a26, 0.6, 5.8, 0.44);
              if (dist < 5.2) this.damagePlayer(e.damage * 0.95);
            }
            break;
          case 'cinder_scarab':
            // Ember trail burst
            e.enemySkillCd = 4.5 + Math.random() * 1.3;
            for (let k = -1; k <= 1; k++) {
              this.fireProjectile(e.pos, targetYaw + k * 0.35, e.damage * 0.65, 0xff6a18, 12.5);
            }
            break;
          case 'ash_maggot':
          case 'spore_stalker':
            // Spore/ash spit bolt when above ground
            e.enemySkillCd = 4.2 + Math.random() * 1.4;
            this.fireProjectile(
              e.pos,
              targetYaw,
              e.damage * 0.72,
              e.kind === 'ash_maggot' ? 0xe87a38 : 0x5ed45e,
              13.5,
            );
            break;
          case 'rot_monk':
          case 'exorcist':
          case 'necromancer':
            // Cursed orb trio
            e.enemySkillCd = 5.0 + Math.random() * 1.5;
            for (let p = -1; p <= 1; p++) {
              this.fireProjectile(
                e.pos,
                targetYaw + p * 0.24,
                e.damage * 0.68,
                e.kind === 'rot_monk' ? 0x62d95e : e.kind === 'exorcist' ? 0xffe088 : 0xa86eff,
                13.0,
              );
            }
            break;
        }
      }

      if (e.state === 'chase') {
        const isRanged =
          e.kind === 'exorcist' ||
          e.kind === 'archer' ||
          e.kind === 'wraith' ||
          e.kind === 'necromancer' ||
          e.kind === 'pyromancer' ||
          e.kind === 'iron_arbiter' ||
          e.kind === 'rot_monk' ||
          e.kind === 'imperial_cantor' ||
          e.kind === 'seraph_moth';
        const dir = _v2.clone().normalize();
        const perpX = -dir.z;
        const perpZ = dir.x;

        if (isRanged) {
          const desiredMin = e.kind === 'archer' ? 8.5 : 6.8;
          const desiredMax = e.kind === 'archer' ? 14.5 : 12.2;
          const spdMult = isRooted ? 0 : isSlowed ? 0.48 : 1.0;
          if (dist > desiredMax) {
            e.pos.addScaledVector(dir, e.speed * spdMult * dt);
            e.walkPhase += dt * 7.5 * spdMult;
          } else if (dist < desiredMin) {
            e.pos.addScaledVector(dir, -e.speed * 0.72 * spdMult * dt);
            e.walkPhase += dt * 6.5 * spdMult;
          }
          // Spectral/ranged strafing drift so enemies feel alive & evasive
          const strafeSign = e.id % 2 === 0 ? 1 : -1;
          const strafeSpd = (e.kind === 'wraith' ? 2.4 : 1.15) * spdMult;
          e.pos.x += perpX * Math.sin(this.elapsed * 1.4 + e.id) * strafeSign * strafeSpd * dt;
          e.pos.z += perpZ * Math.sin(this.elapsed * 1.4 + e.id) * strafeSign * strafeSpd * dt;

          if (e.attackCooldown <= 0 && dist < 21) {
            e.state = 'windup';
            e.stateTimer = e.kind === 'archer' ? 0.52 : e.kind === 'wraith' ? 0.62 : 0.78;
          }
        } else {
          const spdMult = isRooted ? 0 : isSlowed ? 0.48 : 1.0;
          if (dist > e.attackRange * 0.85) {
            // Coordinated horde flanking: assign angular sector spread around Sovereign so foes surround rather than conga-line
            const spreadRad = ((e.id % 5) - 2) * 0.42;
            const surroundMix = dist < 8.5 && e.kind !== 'boss' ? Math.sin(spreadRad) * 0.55 : 0;
            const weave =
              e.kind === 'assassin' || e.kind === 'hound' || e.kind === 'mirror_stalker'
                ? Math.sin(this.elapsed * 3.1 + e.id) * 0.45 + surroundMix
                : e.kind === 'gargoyle'
                ? Math.sin(this.elapsed * 2.2 + e.id) * 0.3 + surroundMix
                : surroundMix;
            e.pos.x += (dir.x + perpX * weave) * e.speed * spdMult * dt;
            e.pos.z += (dir.z + perpZ * weave) * e.speed * spdMult * dt;
            e.walkPhase +=
              dt *
              (e.kind === 'hound' || e.kind === 'assassin'
                ? 13.5
                : e.kind === 'thrall'
                ? 11.2
                : e.kind === 'juggernaut'
                ? 5.6
                : 8.2);
          }
          if (dist <= e.attackRange && e.attackCooldown <= 0) {
            e.state = 'windup';
            e.stateTimer =
              e.kind === 'boss'
                ? 0.68
                : e.kind === 'warden' || e.kind === 'juggernaut'
                ? 0.76
                : e.kind === 'hound' || e.kind === 'assassin'
                ? 0.34
                : e.kind === 'gargoyle'
                ? 0.54
                : e.kind === 'thrall'
                ? 0.4
                : 0.56;
            e.bossAttackPattern = (e.bossAttackPattern + 1) % 3;

            if (
              e.kind === 'boss' ||
              e.kind === 'berserker' ||
              e.kind === 'warden' ||
              e.kind === 'juggernaut' ||
              e.kind === 'executioner' ||
              e.kind === 'behemoth' ||
              e.kind === 'valkyrie' ||
              e.kind === 'gargoyle'
            ) {
              const rSize =
                e.kind === 'boss' && e.bossAttackPattern === 1
                  ? 6.4
                  : e.kind === 'behemoth'
                  ? 6.8
                  : e.kind === 'warden' || e.kind === 'juggernaut' || e.kind === 'executioner'
                  ? 5.4
                  : e.kind === 'valkyrie' || e.kind === 'gargoyle'
                  ? 3.8
                  : 3.9;
              const ringColor =
                e.kind === 'juggernaut'
                  ? 0xd4a45a
                  : e.kind === 'behemoth' || e.kind === 'gargoyle'
                  ? 0xff5a26
                  : e.kind === 'valkyrie'
                  ? 0xf0e0a2
                  : e.kind === 'boss'
                  ? this.activeZoneBoss?.accent ?? this.region.bossAccent
                  : 0xe84026;
              const ring = new THREE.Mesh(
                new THREE.RingGeometry(rSize * 0.78, rSize, 28),
                new THREE.MeshBasicMaterial({
                  color: ringColor,
                  transparent: true,
                  opacity: 0.56,
                  side: THREE.DoubleSide,
                  depthWrite: false,
                  toneMapped: false,
                }),
              );
              ring.rotation.x = -Math.PI / 2;
              ring.position.set(
                e.kind === 'valkyrie' || e.kind === 'gargoyle' ? this.playerPos.x : e.pos.x,
                0.08,
                e.kind === 'valkyrie' || e.kind === 'gargoyle' ? this.playerPos.z : e.pos.z,
              );
              this.scene.add(ring);
              e.telegraphRing = ring;
            }
          }
        }

        if (e.kind === 'hound') {
          const stride = Math.sin(e.walkPhase) * 0.74;
          e.rig.leftArm.rotation.x = stride;
          e.rig.rightArm.rotation.x = -stride;
          e.rig.leftLeg.rotation.x = -stride;
          e.rig.rightLeg.rotation.x = stride;
          e.rig.bodyPivot.position.y = Math.abs(Math.sin(e.walkPhase)) * 0.2;
          e.rig.bodyPivot.rotation.x = Math.cos(e.walkPhase) * 0.14;
        } else if (e.kind === 'behemoth') {
          // Thunderous heavy stomp stride with deep shoulder roll
          const stomp = Math.sin(e.walkPhase * 0.75);
          e.rig.leftLeg.rotation.x = stomp * 0.42;
          e.rig.rightLeg.rotation.x = -stomp * 0.42;
          e.rig.leftArm.rotation.x = -stomp * 0.34;
          e.rig.rightArm.rotation.x = stomp * 0.34;
          e.rig.bodyPivot.position.y = Math.abs(stomp) * 0.15;
          e.rig.bodyPivot.rotation.z = stomp * 0.085;
          e.rig.bodyPivot.rotation.x = 0.09;
        } else if (e.kind === 'valkyrie') {
          e.rig.bodyPivot.position.y = THREE.MathUtils.damp(e.rig.bodyPivot.position.y, baseHoverY, 6, dt);
          e.rig.bodyPivot.rotation.x = THREE.MathUtils.damp(e.rig.bodyPivot.rotation.x, 0.3, 9, dt);
          e.rig.bodyPivot.rotation.z = THREE.MathUtils.damp(e.rig.bodyPivot.rotation.z, yawDiff * 0.3, 8, dt);
          e.rig.rightArm.rotation.x = -1.25 + Math.sin(this.elapsed * 3.8 + e.id) * 0.12;
          e.rig.leftArm.rotation.x = -0.35;
        } else if (isHovering) {
          e.rig.bodyPivot.position.y = THREE.MathUtils.damp(e.rig.bodyPivot.position.y, baseHoverY, 6, dt);
          e.rig.bodyPivot.rotation.x = THREE.MathUtils.damp(e.rig.bodyPivot.rotation.x, 0.2, 8, dt);
          e.rig.rightArm.rotation.x = -0.35 + Math.sin(this.elapsed * 3.5 + e.id) * 0.14;
          e.rig.leftArm.rotation.x = -0.25 - Math.sin(this.elapsed * 3.5 + e.id) * 0.14;
        } else {
          const legSwing = Math.sin(e.walkPhase) * (e.kind === 'assassin' ? 0.68 : 0.48);
          e.rig.leftLeg.rotation.x = legSwing;
          e.rig.rightLeg.rotation.x = -legSwing;
          e.rig.rightArm.rotation.x =
            e.kind === 'archer'
              ? -0.62
              : e.kind === 'pyromancer' || e.kind === 'necromancer'
              ? -0.82 + Math.sin(this.elapsed * 2.6 + e.id) * 0.12
              : -0.15 + legSwing * 0.34;
          e.rig.leftArm.rotation.x =
            e.kind === 'pyromancer' || e.kind === 'necromancer'
              ? -0.78 - Math.sin(this.elapsed * 2.6 + e.id) * 0.12
              : -legSwing * 0.48;
          e.rig.bodyPivot.position.y = Math.abs(Math.sin(e.walkPhase)) * 0.095;
          e.rig.bodyPivot.rotation.y = Math.sin(e.walkPhase) * (e.kind === 'berserker' || e.kind === 'executioner' ? 0.16 : 0.1);
          e.rig.bodyPivot.rotation.z = Math.cos(e.walkPhase) * 0.045;
          e.rig.bodyPivot.rotation.x = THREE.MathUtils.damp(
            e.rig.bodyPivot.rotation.x,
            e.kind === 'assassin' ? 0.28 : e.kind === 'berserker' ? 0.14 : 0.04,
            8,
            dt,
          );
        }
      } else if (e.state === 'windup') {
        e.stateTimer -= dt;
        if (e.kind === 'valkyrie' || e.kind === 'gargoyle') {
          // Rise slightly higher in sky before diving downward
          e.rig.bodyPivot.position.y = THREE.MathUtils.damp(e.rig.bodyPivot.position.y, baseHoverY + 1.1, 8, dt);
          e.rig.bodyPivot.rotation.x = THREE.MathUtils.damp(e.rig.bodyPivot.rotation.x, -0.38, 12, dt);
          if (e.telegraphRing) {
            e.telegraphRing.position.set(this.playerPos.x, 0.08, this.playerPos.z);
          }
        } else if (e.kind === 'hound') {
          e.rig.bodyPivot.rotation.x = THREE.MathUtils.damp(e.rig.bodyPivot.rotation.x, -0.32, 12, dt);
        } else if (e.kind === 'behemoth') {
          e.rig.rightArm.rotation.x = THREE.MathUtils.damp(e.rig.rightArm.rotation.x, -2.55, 10, dt);
          e.rig.leftArm.rotation.x = THREE.MathUtils.damp(e.rig.leftArm.rotation.x, -2.45, 10, dt);
          e.rig.bodyPivot.rotation.x = THREE.MathUtils.damp(e.rig.bodyPivot.rotation.x, -0.26, 10, dt);
          e.rig.bodyPivot.position.y = THREE.MathUtils.damp(e.rig.bodyPivot.position.y, 0.35, 8, dt);
        } else if (e.kind === 'pyromancer' || e.kind === 'necromancer' || e.kind === 'exorcist') {
          e.rig.rightArm.rotation.x = THREE.MathUtils.damp(e.rig.rightArm.rotation.x, -2.25, 12, dt);
          e.rig.leftArm.rotation.x = THREE.MathUtils.damp(e.rig.leftArm.rotation.x, -2.25, 12, dt);
          e.rig.bodyPivot.position.y = THREE.MathUtils.damp(e.rig.bodyPivot.position.y, baseHoverY + 0.32, 10, dt);
        } else if (e.kind === 'executioner' || e.kind === 'berserker') {
          e.rig.rightArm.rotation.x = THREE.MathUtils.damp(e.rig.rightArm.rotation.x, -1.65, 12, dt);
          e.rig.bodyPivot.rotation.y = THREE.MathUtils.damp(e.rig.bodyPivot.rotation.y, -0.78, 12, dt);
        } else if (e.kind === 'boss' && e.bossAttackPattern === 1) {
          e.rig.rightArm.rotation.x = THREE.MathUtils.damp(e.rig.rightArm.rotation.x, -2.65, 10, dt);
          e.rig.leftArm.rotation.x = THREE.MathUtils.damp(e.rig.leftArm.rotation.x, -2.15, 10, dt);
          e.rig.bodyPivot.position.y = THREE.MathUtils.damp(e.rig.bodyPivot.position.y, 0.85, 8, dt);
        } else {
          e.rig.rightArm.rotation.x = THREE.MathUtils.damp(
            e.rig.rightArm.rotation.x,
            e.kind === 'archer' ? -1.35 : -2.15,
            14,
            dt,
          );
        }
        if (e.stateTimer <= 0) {
          e.state = 'attack';
          e.stateTimer = e.kind === 'valkyrie' || e.kind === 'gargoyle' ? 0.36 : 0.26;
          if (e.telegraphRing) {
            this.scene.remove(e.telegraphRing);
            e.telegraphRing = null;
          }
          if (e.kind === 'exorcist') {
            this.fireProjectile(e.pos, targetYaw, e.damage, 0xe8d08e, 11.5);
            this.audio.playEnemyAttackSfx('magic');
          } else if (e.kind === 'archer') {
            this.fireProjectile(e.pos, targetYaw, e.damage, 0xe6a844, 16.5);
            this.audio.playEnemyAttackSfx('arrow');
          } else if (e.kind === 'wraith') {
            // Aerial downward triple spectral sorrow orb fan
            this.audio.playEnemyAttackSfx('magic');
            const shotOriginY = e.rig.bodyPivot.position.y + 1.45;
            [-0.18, 0, 0.18].forEach((spread) => {
              this.fireProjectile(e.pos, targetYaw + spread, e.damage * 0.72, 0x7fd4ff, 11.0, shotOriginY, this.playerPos.y + 1.15);
            });
          } else if (e.kind === 'necromancer') {
            // Five-orb dark curse fan
            this.audio.playEnemyAttackSfx('magic');
            [-0.36, -0.18, 0, 0.18, 0.36].forEach((spread) => {
              this.fireProjectile(e.pos, targetYaw + spread, e.damage * 0.68, 0x9b5bff, 9.8);
            });
          } else if (e.kind === 'pyromancer') {
            // Triple scorching fireball fan
            this.audio.playMagicCast('fire');
            [-0.2, 0, 0.2].forEach((spread) => {
              this.fireProjectile(e.pos, targetYaw + spread, e.damage * 0.85, 0xff7a24, 13.5);
            });
          } else if (e.kind === 'iron_arbiter') {
            // Twin heavy repeating crossbow bolts
            this.audio.playEnemyAttackSfx('arrow');
            [-0.08, 0.08].forEach((spread) => {
              this.fireProjectile(e.pos, targetYaw + spread, e.damage * 0.82, 0xe3bc68, 17.5);
            });
          } else if (e.kind === 'rot_monk') {
            // Twin blight hymn orbs
            this.audio.playMagicCast('blight');
            [-0.14, 0.14].forEach((spread) => {
              this.fireProjectile(e.pos, targetYaw + spread, e.damage * 0.78, 0xb8d48c, 11.2);
            });
          } else if (e.kind === 'imperial_cantor') {
            // Triple golden choir lance bolts
            this.audio.playMagicCast('holy');
            [-0.2, 0, 0.2].forEach((spread) => {
              this.fireProjectile(e.pos, targetYaw + spread, e.damage * 0.82, 0xffcf6a, 14.5);
            });
          } else if (e.kind === 'valkyrie') {
            // Swooping aerial dive-bomb lance strike from the sky!
            e.vel.x += Math.sin(targetYaw) * 21.5;
            e.vel.z += Math.cos(targetYaw) * 21.5;
            e.rig.bodyPivot.position.y = 0.45;
            this.audio.playEnemyAttackSfx('heavy');
            this.spawnShockwave(e.pos.x, e.pos.z, 0xf0e0a2, 0.6, 5.4, 0.42);
            this.spawnBurst(e.pos.x, 0.5, e.pos.z, 0xf0e0a2, 12, 5.8);
            if (dist <= e.attackRange + 1.4) this.damagePlayer(e.damage);
          } else if (e.kind === 'gargoyle') {
            // Swooping winged gargoyle dive slam
            e.vel.x += Math.sin(targetYaw) * 19.5;
            e.vel.z += Math.cos(targetYaw) * 19.5;
            e.rig.bodyPivot.position.y = 0.3;
            this.audio.playEnemyGrowl('beast');
            this.audio.playEnemyAttackSfx('heavy');
            this.spawnShockwave(e.pos.x, e.pos.z, 0xff6b38, 0.8, 5.0, 0.42);
            this.spawnBurst(e.pos.x, 0.4, e.pos.z, 0xff6b38, 12, 5.2);
            if (dist <= e.attackRange + 1.4) this.damagePlayer(e.damage);
          } else if (e.kind === 'hound') {
            // Forward lunge leap
            e.vel.x += Math.sin(targetYaw) * 14.5;
            e.vel.z += Math.cos(targetYaw) * 14.5;
            this.audio.playEnemyGrowl('beast');
            if (dist <= e.attackRange + 1.2) this.damagePlayer(e.damage);
          } else if (e.kind === 'assassin') {
            // Fast flanking shadow lunge
            e.vel.x += Math.sin(targetYaw) * 18.0;
            e.vel.z += Math.cos(targetYaw) * 18.0;
            this.audio.playEnemyAttackSfx('slash');
            if (dist <= e.attackRange + 1.0) this.damagePlayer(e.damage);
          } else if (e.kind === 'knight') {
            e.vel.x += Math.sin(targetYaw) * 8.5;
            e.vel.z += Math.cos(targetYaw) * 8.5;
            this.audio.playEnemyAttackSfx('slash');
            if (dist <= e.attackRange + 0.9) this.damagePlayer(e.damage);
          } else if (
            e.kind === 'warden' ||
            e.kind === 'juggernaut' ||
            e.kind === 'executioner' ||
            e.kind === 'behemoth'
          ) {
            const rad = e.kind === 'behemoth' ? 7.6 : e.kind === 'juggernaut' ? 6.4 : 5.8;
            const col = e.kind === 'behemoth' ? 0xff5428 : e.kind === 'juggernaut' ? 0xd4a45a : 0xd94e2a;
            this.spawnShockwave(e.pos.x, e.pos.z, col, 0.9, rad, 0.48);
            this.audio.playShockwave();
            this.audio.playEnemyAttackSfx('heavy');
            this.audio.playEnemyGrowl('colossus');
            if (e.kind === 'behemoth') {
              this.shakeStrength = Math.max(this.shakeStrength, 0.55);
            }
            if (dist < rad - 0.8) this.damagePlayer(e.damage * (e.kind === 'behemoth' ? 1.2 : 1.12));
          } else if (e.kind === 'boss') {
            this.audio.playEnemyGrowl('boss');
            this.executeBossSignatureAttack(e, targetYaw, dist);
          } else {
            this.audio.playEnemyAttackSfx('slash');
            if (dist <= e.attackRange + 0.9) this.damagePlayer(e.damage);
            if (e.kind === 'berserker') {
              this.spawnShockwave(e.pos.x, e.pos.z, 0xe0482a, 0.7, 4.4, 0.36);
            }
          }
        }
      } else if (e.state === 'attack') {
        e.stateTimer -= dt;
        if (e.kind === 'valkyrie' || e.kind === 'gargoyle') {
          e.rig.bodyPivot.position.y = THREE.MathUtils.damp(e.rig.bodyPivot.position.y, 0.35, 16, dt);
          e.rig.bodyPivot.rotation.x = THREE.MathUtils.damp(e.rig.bodyPivot.rotation.x, 0.55, 14, dt);
        } else if (e.kind === 'hound') {
          e.rig.bodyPivot.rotation.x = THREE.MathUtils.damp(e.rig.bodyPivot.rotation.x, 0.38, 14, dt);
        } else if (e.kind === 'behemoth') {
          e.rig.rightArm.rotation.x = THREE.MathUtils.damp(e.rig.rightArm.rotation.x, 0.95, 18, dt);
          e.rig.leftArm.rotation.x = THREE.MathUtils.damp(e.rig.leftArm.rotation.x, 0.95, 18, dt);
          e.rig.bodyPivot.rotation.x = THREE.MathUtils.damp(e.rig.bodyPivot.rotation.x, 0.34, 16, dt);
          e.rig.bodyPivot.position.y = THREE.MathUtils.damp(e.rig.bodyPivot.position.y, -0.14, 16, dt);
        } else if (e.kind === 'executioner' || e.kind === 'berserker') {
          e.rig.rightArm.rotation.x = THREE.MathUtils.damp(e.rig.rightArm.rotation.x, 0.42, 16, dt);
          e.rig.bodyPivot.rotation.y = THREE.MathUtils.damp(e.rig.bodyPivot.rotation.y, 0.92, 18, dt);
        } else if (e.kind === 'assassin') {
          e.rig.bodyPivot.rotation.y += dt * 16.0;
          e.rig.rightArm.rotation.x = THREE.MathUtils.damp(e.rig.rightArm.rotation.x, 0.52, 18, dt);
        } else if (e.kind === 'pyromancer' || e.kind === 'necromancer' || e.kind === 'exorcist') {
          e.rig.rightArm.rotation.x = THREE.MathUtils.damp(e.rig.rightArm.rotation.x, -1.42, 14, dt);
          e.rig.leftArm.rotation.x = THREE.MathUtils.damp(e.rig.leftArm.rotation.x, -1.42, 14, dt);
        } else {
          e.rig.rightArm.rotation.x = THREE.MathUtils.damp(e.rig.rightArm.rotation.x, 0.72, 16, dt);
        }
        if (e.stateTimer <= 0) {
          e.state = 'recover';
          e.stateTimer =
            e.kind === 'boss'
              ? 0.5
              : e.kind === 'warden' || e.kind === 'juggernaut' || e.kind === 'behemoth'
              ? 0.72
              : e.kind === 'assassin' || e.kind === 'thrall'
              ? 0.26
              : 0.45;
        }
      } else {
        e.stateTimer -= dt;
        e.rig.rightArm.rotation.x = THREE.MathUtils.damp(e.rig.rightArm.rotation.x, 0, 10, dt);
        e.rig.leftArm.rotation.x = THREE.MathUtils.damp(e.rig.leftArm.rotation.x, 0, 10, dt);
        e.rig.bodyPivot.rotation.x = THREE.MathUtils.damp(e.rig.bodyPivot.rotation.x, 0, 10, dt);
        e.rig.bodyPivot.rotation.y = THREE.MathUtils.damp(e.rig.bodyPivot.rotation.y, 0, 10, dt);
        e.rig.bodyPivot.rotation.z = THREE.MathUtils.damp(e.rig.bodyPivot.rotation.z, 0, 10, dt);
        e.rig.bodyPivot.position.y = THREE.MathUtils.damp(e.rig.bodyPivot.position.y, baseHoverY, 10, dt);
        if (e.stateTimer <= 0) {
          e.state = 'chase';
          e.attackCooldown =
            e.kind === 'boss'
              ? e.bossPhase >= 2
                ? 0.72
                : 1.02
              : e.kind === 'assassin'
              ? 0.54 + Math.random() * 0.32
              : e.kind === 'thrall'
              ? 0.64 + Math.random() * 0.36
              : e.kind === 'hound' || e.kind === 'gargoyle'
              ? 0.78 + Math.random() * 0.38
              : 0.96 + Math.random() * 0.56;
        }
      }

      e.pos.addScaledVector(e.vel, dt);
      e.vel.multiplyScalar(Math.exp(-8 * dt));
      for (let j = i + 1; j < this.enemies.length; j++) {
        const o = this.enemies[j];
        _v3.subVectors(e.pos, o.pos).setY(0);
        const d2 = _v3.length();
        const minD = e.radius + o.radius;
        if (d2 > 0.001 && d2 < minD) {
          const push = (minD - d2) * 0.5;
          _v3.normalize();
          e.pos.addScaledVector(_v3, push);
          o.pos.addScaledVector(_v3, -push);
        }
      }

      if (!isHovering && !(e.kind === 'boss' && (e.bossLeapTimer ?? 0) > 0)) {
        this.resolveObstacleCollisions(e.pos, e.radius * 0.75, e.pos.y, false);
      }
      this.clampToJourney(e.pos, 1.4);
      e.rig.root.position.copy(e.pos);
    }
  }

  private spawnDelayedHazard(
    x: number,
    z: number,
    radius: number,
    damage: number,
    delay: number,
    color: number,
    isPull = false,
    isSnare = false,
  ): void {
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(radius * (isSnare ? 0.55 : 0.12), radius, 28),
      new THREE.MeshBasicMaterial({
        color,
        transparent: true,
        opacity: isSnare ? 0.52 : 0.35,
        side: THREE.DoubleSide,
        depthWrite: false,
        toneMapped: false,
      }),
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(x, 0.09, z);
    this.scene.add(ring);
    this.delayedHazards.push({ ring, x, z, radius, damage, timer: delay, maxTimer: delay, color, isPull, isSnare });
  }

  private executeBossSignatureAttack(e: EnemyEntity, targetYaw: number, dist: number): void {
    const rid = this.region.id;
    const pat = e.bossAttackPattern;

    if (rid === 'ashen_throne') {
      // Vaelor — The Traitor King: Phantom Dash, Traitor Sword-Arc Volley, Ashfall Oathbreakers
      if (pat === 0) {
        e.vel.x += Math.sin(targetYaw) * 26.0;
        e.vel.z += Math.cos(targetYaw) * 26.0;
        this.spawnShockwave(e.pos.x, e.pos.z, 0xe84a27, 0.8, 6.2, 0.44);
        this.spawnBurst(e.pos.x, 1.4, e.pos.z, 0xff6e38, 16, 6.5);
        if (dist <= e.attackRange + 2.2) this.damagePlayer(e.damage * 1.15);
      } else if (pat === 1) {
        for (let p = -2; p <= 2; p++) {
          this.fireProjectile(e.pos, targetYaw + p * 0.19, e.damage * 0.78, 0xff5a26, 15.5);
        }
        this.spawnShockwave(e.pos.x, e.pos.z, 0xff7a24, 0.8, 7.2, 0.45);
      } else {
        for (let i = 0; i < 3; i++) {
          const ox = this.playerPos.x + (i === 0 ? 0 : (Math.random() - 0.5) * 7.5);
          const oz = this.playerPos.z + (i === 0 ? 0 : (Math.random() - 0.5) * 7.5);
          this.spawnDelayedHazard(ox, oz, 3.6, e.damage * 0.95, 0.85 + i * 0.18, 0xff4a1f);
        }
      }
      return;
    }

    if (rid === 'weeping_forest') {
      const bKey = this.activeZoneBoss?.bossKey ?? 'vyra';
      if (bKey === 'vyra') {
        // Vyra the Blighted — Sovereign of Pestilence: Mire Surge, Spore Cyclone, Plague Pool Snare
        if (pat === 0) {
          this.spawnShockwave(e.pos.x, e.pos.z, 0x84d957, 1.0, 9.2, 0.54);
          this.spawnBurst(e.pos.x, 1.6, e.pos.z, 0x72e864, 26, 8.8);
          this.audio.playShockwave();
          if (dist < 7.5) this.damagePlayer(e.damage * 1.15);
        } else if (pat === 1) {
          for (let i = 0; i < 12; i++) {
            this.fireProjectile(e.pos, targetYaw + (i / 12) * Math.PI * 2, e.damage * 0.72, 0x84d957, 11.4);
          }
          this.spawnShockwave(e.pos.x, e.pos.z, 0x5ec27e, 0.8, 10.2, 0.58);
        } else {
          for (let i = 0; i < 4; i++) {
            const ang = (i / 4) * Math.PI * 2 + this.elapsed;
            this.spawnDelayedHazard(
              this.playerPos.x + Math.cos(ang) * (i === 0 ? 0 : 4.6),
              this.playerPos.z + Math.sin(ang) * (i === 0 ? 0 : 4.6),
              4.0,
              e.damage * 0.88,
              0.9 + i * 0.14,
              0x84d957,
              true,
              true,
            );
          }
        }
        return;
      }
      // Korrath — Lantern Warden: Scythe Cleave, Blinding Lantern Nova, Snare Roots
      if (pat === 0) {
        this.spawnShockwave(e.pos.x, e.pos.z, 0x5ed4d4, 0.9, 6.8, 0.48);
        this.audio.playShockwave();
        if (dist < 6.0) this.damagePlayer(e.damage * 1.1);
      } else if (pat === 1) {
        for (let i = 0; i < 10; i++) {
          this.fireProjectile(e.pos, targetYaw + (i / 10) * Math.PI * 2, e.damage * 0.7, 0x8ef5ef, 9.2);
        }
        this.spawnShockwave(e.pos.x, e.pos.z, 0xa8fff6, 0.7, 9.0, 0.58);
      } else {
        for (let i = 0; i < 3; i++) {
          const ang = (i / 3) * Math.PI * 2 + Math.random();
          this.spawnDelayedHazard(
            this.playerPos.x + Math.cos(ang) * (i === 0 ? 0 : 4.2),
            this.playerPos.z + Math.sin(ang) * (i === 0 ? 0 : 4.2),
            3.8,
            e.damage * 0.82,
            0.95 + i * 0.16,
            0x4ac8b8,
            true,
          );
        }
      }
      return;
    }

    if (rid === 'crimson_marches') {
      // Malakor — Volcanic Warlord: Molten Cleaver, Meteor Barrage, Magma Wave
      if (pat === 0) {
        this.spawnShockwave(e.pos.x, e.pos.z, 0xff3b18, 1.0, 8.8, 0.56);
        this.audio.playShockwave();
        this.shakeStrength = Math.max(this.shakeStrength, 0.55);
        if (dist < 7.6) this.damagePlayer(e.damage * 1.24);
      } else if (pat === 1) {
        for (let i = 0; i < 4; i++) {
          const ox = this.playerPos.x + (i === 0 ? 0 : (Math.random() - 0.5) * 9.5);
          const oz = this.playerPos.z + (i === 0 ? 0 : (Math.random() - 0.5) * 9.5);
          this.spawnDelayedHazard(ox, oz, 3.8, e.damage * 1.05, 0.78 + i * 0.18, 0xff6218);
        }
      } else {
        this.spawnShockwave(e.pos.x, e.pos.z, 0xff7a24, 0.8, 9.6, 0.6);
        for (let p = -2; p <= 2; p++) {
          this.fireProjectile(e.pos, targetYaw + p * 0.2, e.damage * 0.84, 0xff3818, 14.5);
        }
      }
      return;
    }

    if (rid === 'hollow_dominion') {
      // Aurex — Gilded Tyrant: Gilded Prison Chains (pulls player!), Sovereign Decree, Tax of Bone
      if (pat === 0) {
        this.spawnShockwave(e.pos.x, e.pos.z, 0xf5be58, 10.5, 1.2, 0.52);
        this.audio.playWailingChains();
        if (dist < 14.0 && dist > 2.2) {
          _v2.subVectors(e.pos, this.playerPos).setY(0).normalize();
          this.playerVel.addScaledVector(_v2, 17.5);
          this.spawnBurst(this.playerPos.x, 1.3, this.playerPos.z, 0xf5be58, 14, 5.5);
          this.damagePlayer(e.damage * 0.65);
        }
      } else if (pat === 1) {
        for (let i = 0; i < 8; i++) {
          this.fireProjectile(e.pos, targetYaw + (i / 8) * Math.PI * 2, e.damage * 0.78, 0xffd56e, 13.0);
        }
        this.spawnShockwave(e.pos.x, e.pos.z, 0xffd56e, 0.9, 8.2, 0.5);
      } else {
        for (let i = 0; i < 3; i++) {
          const ox = this.playerPos.x + (i === 0 ? 0 : (Math.random() - 0.5) * 6.5);
          const oz = this.playerPos.z + (i === 0 ? 0 : (Math.random() - 0.5) * 6.5);
          this.spawnDelayedHazard(ox, oz, 3.6, e.damage * 0.95, 0.88 + i * 0.2, 0xf5be58);
        }
      }
      return;
    }

    if (rid === 'pale_kingdom') {
      const bKey = this.activeZoneBoss?.bossKey ?? 'morvath';
      if (bKey === 'morvath') {
        // Morvath the Entropic — Demon King of Ruin: Entropic Quake, Ash Obelisk Rain, Cracked Halo Barrage
        if (pat === 0) {
          this.spawnShockwave(e.pos.x, e.pos.z, 0xc2aa76, 1.0, 10.4, 0.58);
          this.spawnShockwave(e.pos.x, e.pos.z, 0x7058a8, 0.6, 7.2, 0.44);
          this.audio.playShockwave();
          this.shakeStrength = Math.max(this.shakeStrength, 0.62);
          if (dist < 8.2) this.damagePlayer(e.damage * 1.24);
        } else if (pat === 1) {
          for (let i = 0; i < 4; i++) {
            const ox = this.playerPos.x + (i === 0 ? 0 : (Math.random() - 0.5) * 8.5);
            const oz = this.playerPos.z + (i === 0 ? 0 : (Math.random() - 0.5) * 8.5);
            this.spawnDelayedHazard(ox, oz, 3.8, e.damage * 1.04, 0.78 + i * 0.16, 0xc2aa76);
          }
        } else {
          for (let p = -3; p <= 3; p++) {
            this.fireProjectile(e.pos, targetYaw + p * 0.18, e.damage * 0.82, 0xd8c9a8, 15.0);
          }
        }
        return;
      }
      // Seraphine — Arch-Inquisitor of the Pale Crusade: Diving Lance, Descending Lance Pillars, Feather-Blade Fan
      if (pat === 0) {
        e.vel.x += Math.sin(targetYaw) * 24.0;
        e.vel.z += Math.cos(targetYaw) * 24.0;
        this.spawnShockwave(e.pos.x, e.pos.z, 0xd8c9a8, 0.8, 7.0, 0.46);
        if (dist <= e.attackRange + 2.0) this.damagePlayer(e.damage * 1.18);
      } else if (pat === 1) {
        for (let i = 0; i < 4; i++) {
          const ox = this.playerPos.x + (i === 0 ? 0 : (Math.random() - 0.5) * 8.5);
          const oz = this.playerPos.z + (i === 0 ? 0 : (Math.random() - 0.5) * 8.5);
          this.spawnDelayedHazard(ox, oz, 3.3, e.damage * 0.98, 0.72 + i * 0.16, 0xd8c9a8);
        }
      } else {
        for (let p = -3; p <= 3; p++) {
          this.fireProjectile(e.pos, targetYaw + p * 0.17, e.damage * 0.76, 0xd8c9a8, 16.0);
        }
      }
      return;
    }

    if (rid === 'obsidian_depths') {
      // Nyxara — Void Sovereign: Mirror Blink Teleport, Collapsing Void Vortex, Eclipse Mirrors
      if (pat === 0) {
        const blinkYaw = targetYaw + Math.PI + (Math.random() - 0.5) * 1.2;
        this.spawnBurst(e.pos.x, 1.5, e.pos.z, 0x9b5bff, 22, 6.8);
        e.pos.set(this.playerPos.x + Math.sin(blinkYaw) * 5.2, 0, this.playerPos.z + Math.cos(blinkYaw) * 5.2);
        this.clampToJourney(e.pos, 1.6);
        this.spawnShockwave(e.pos.x, e.pos.z, 0xa864ff, 0.8, 6.6, 0.44);
        this.spawnBurst(e.pos.x, 1.5, e.pos.z, 0xc89eff, 22, 7.2);
        if (dist <= 6.2) this.damagePlayer(e.damage * 1.12);
      } else if (pat === 1) {
        for (let i = 0; i < 10; i++) {
          this.fireProjectile(e.pos, (i / 10) * Math.PI * 2 + this.elapsed, e.damage * 0.72, 0xb47bff, 12.2);
        }
        this.spawnShockwave(e.pos.x, e.pos.z, 0x9b5bff, 11.0, 1.0, 0.56);
        if (dist < 13.0) {
          _v2.subVectors(e.pos, this.playerPos).setY(0).normalize();
          this.playerVel.addScaledVector(_v2, 14.0);
        }
      } else {
        for (let i = 0; i < 4; i++) {
          const ox = this.playerPos.x + (i === 0 ? 0 : (Math.random() - 0.5) * 8.0);
          const oz = this.playerPos.z + (i === 0 ? 0 : (Math.random() - 0.5) * 8.0);
          this.spawnDelayedHazard(ox, oz, 3.6, e.damage * 0.94, 0.82 + i * 0.17, 0xb47bff, true);
        }
      }
      return;
    }

    // Imperial Citadel — Demon Emperor (Final Boss): Omni-Element Eclipse Escalation!
    const phaseBoost = e.bossPhase;
    if (pat === 0) {
      this.spawnShockwave(e.pos.x, e.pos.z, 0xc8382b, 1.0, 9.2, 0.56);
      this.spawnShockwave(e.pos.x, e.pos.z, 0xf5be58, 0.6, 6.2, 0.44);
      this.audio.playShockwave();
      this.shakeStrength = Math.max(this.shakeStrength, 0.62);
      if (dist < 7.8) this.damagePlayer(e.damage * 1.25);
    } else if (pat === 1) {
      const count = 8 + phaseBoost * 2;
      for (let i = 0; i < count; i++) {
        const ang = targetYaw + (i / count) * Math.PI * 2 + phaseBoost * 0.2;
        const col = i % 2 === 0 ? 0xf5be58 : 0xe6294b;
        this.fireProjectile(e.pos, ang, e.damage * 0.8, col, 13.8 + phaseBoost * 0.8);
      }
    } else {
      const pillars = 3 + Math.min(3, phaseBoost);
      for (let i = 0; i < pillars; i++) {
        const ox = this.playerPos.x + (i === 0 ? 0 : (Math.random() - 0.5) * 10.0);
        const oz = this.playerPos.z + (i === 0 ? 0 : (Math.random() - 0.5) * 10.0);
        this.spawnDelayedHazard(ox, oz, 3.7, e.damage * 1.02, 0.75 + i * 0.15, i % 2 === 0 ? 0xf5be58 : 0xe6294b, i === 0);
      }
    }
  }

  private updatePullTethersAndHazards(dt: number): void {
    // Active pull forces drag non-boss enemies smoothly in front of the player & slam flyers down
    for (let i = this.activePullTargets.length - 1; i >= 0; i--) {
      const pt = this.activePullTargets[i];
      pt.timer -= dt;
      if (pt.timer <= 0 || pt.enemy.hp <= 0 || !this.enemies.includes(pt.enemy)) {
        this.activePullTargets.splice(i, 1);
        continue;
      }
      const targetX = this.playerPos.x + Math.sin(this.playerYaw) * 2.4;
      const targetZ = this.playerPos.z + Math.cos(this.playerYaw) * 2.4;
      const dx = targetX - pt.enemy.pos.x;
      const dz = targetZ - pt.enemy.pos.z;
      const d = Math.hypot(dx, dz);
      if (d > 0.6) {
        const step = Math.min(d, dt * 26.0);
        pt.enemy.pos.x += (dx / d) * step;
        pt.enemy.pos.z += (dz / d) * step;
        this.clampToJourney(pt.enemy.pos, 1.4);
      }
      // Pull winged enemies straight to ground height!
      pt.enemy.rig.bodyPivot.position.y = THREE.MathUtils.damp(pt.enemy.rig.bodyPivot.position.y, 0.05, 16, dt);
    }

    // Update visible 3D chain tether meshes between player chest and pulled enemy chest
    for (let i = this.pullTethers.length - 1; i >= 0; i--) {
      const t = this.pullTethers[i];
      t.life -= dt;
      if (t.life <= 0 || t.enemy.hp <= 0 || !this.enemies.includes(t.enemy)) {
        this.scene.remove(t.mesh);
        (t.mesh.material as THREE.Material).dispose();
        this.pullTethers.splice(i, 1);
        continue;
      }
      _v1.set(this.playerPos.x, this.playerPos.y + 1.35, this.playerPos.z);
      _v2.set(t.enemy.pos.x, t.enemy.rig.bodyPivot.position.y + 1.35, t.enemy.pos.z);
      const dist = Math.max(0.2, _v1.distanceTo(_v2));
      t.mesh.position.copy(_v1).lerp(_v2, 0.5);
      t.mesh.lookAt(_v2);
      t.mesh.rotateX(Math.PI / 2);
      t.mesh.scale.set(1, dist, 1);
      (t.mesh.material as THREE.MeshBasicMaterial).opacity = Math.min(1, (t.life / t.maxLife) * 1.4);
    }

    // Update delayed boss ground hazard pillars/explosions
    for (let i = this.delayedHazards.length - 1; i >= 0; i--) {
      const h = this.delayedHazards[i];
      h.timer -= dt;
      const p = 1 - h.timer / Math.max(0.01, h.maxTimer);
      h.ring.scale.setScalar(0.35 + p * 0.72);
      (h.ring.material as THREE.MeshBasicMaterial).opacity = 0.28 + p * 0.65;
      if (h.timer <= 0) {
        this.spawnShockwave(h.x, h.z, h.color, 0.4, h.radius * 1.25, 0.46);
        this.spawnBurst(h.x, 1.2, h.z, h.color, 20, 8.2);
        this.audio.playShockwave();
        this.audio.playExplosion(0.75);
        const dist = Math.hypot(this.playerPos.x - h.x, this.playerPos.z - h.z);
        if (dist <= h.radius) {
          this.damagePlayer(h.damage);
          if (h.isSnare) {
            this.playerSlowTimer = Math.max(this.playerSlowTimer, 2.6);
            this.combatLogEvent = 'Snared by Trap!';
          }
          if (h.isPull) {
            _v2.set(h.x - this.playerPos.x, 0, h.z - this.playerPos.z);
            if (_v2.lengthSq() > 0.01) {
              _v2.normalize();
              this.playerVel.addScaledVector(_v2, 12.0);
            }
          }
        }
        this.scene.remove(h.ring);
        (h.ring.material as THREE.Material).dispose();
        this.delayedHazards.splice(i, 1);
      }
    }
  }

  private fireProjectile(
    origin: THREE.Vector3,
    yaw: number,
    damage: number,
    color: number,
    speed: number,
    originY = 1.4,
    targetY?: number,
  ): void {
    const mesh = new THREE.Mesh(
      this.projGeo,
      new THREE.MeshBasicMaterial({ color, toneMapped: false }),
    );
    mesh.position.set(origin.x, originY, origin.z);
    this.scene.add(mesh);
    let vy = 0;
    if (targetY !== undefined) {
      const horizDist = Math.max(1.5, Math.hypot(this.playerPos.x - origin.x, this.playerPos.z - origin.z));
      vy = ((targetY - originY) / horizDist) * speed;
    }
    this.projectiles.push({
      mesh,
      pos: mesh.position,
      vel: new THREE.Vector3(Math.sin(yaw) * speed, vy, Math.cos(yaw) * speed),
      damage,
      life: 2.8,
      color,
    });
  }

  private firePlayerProjectile(
    yaw: number,
    damage: number,
    color: number,
    speed: number,
    stagger: number,
    piercing: boolean,
    crit: boolean,
    tone: FloatingDamageNumber['tone'],
    slowDuration = 0,
    homing = false,
  ): void {
    // Custom 3D Bullet Geometry unique to EVERY ranged weapon style!
    const style = this.weapon.rangedStyle ?? 'bow';
    let geo: THREE.BufferGeometry;
    if (style === 'cannon') {
      geo = new THREE.SphereGeometry(0.28, 10, 8);
    } else if (style === 'shotgun') {
      geo = new THREE.TetrahedronGeometry(0.14, 0);
    } else if (style === 'railgun') {
      geo = new THREE.CylinderGeometry(0.055, 0.055, 2.8, 6);
    } else if (style === 'chakram' || style === 'harp' || style === 'organ') {
      geo = new THREE.TorusGeometry(style === 'organ' ? 0.56 : 0.32, style === 'organ' ? 0.08 : 0.055, 6, 18);
    } else if (style === 'spellsword') {
      // Sweeping crescent energy blade wave
      geo = new THREE.TorusGeometry(0.92, 0.075, 5, 16, Math.PI * 0.85);
    } else if (style === 'summon_swords') {
      // Sleek flying summoned greatsword!
      geo = new THREE.ConeGeometry(0.12, 1.95, 4);
    } else if (style === 'cards') {
      // Razor-edged flat throwing tarot card geometry!
      geo = new THREE.BoxGeometry(0.42, 0.03, 0.64);
    } else if (style === 'prism') {
      geo = new THREE.OctahedronGeometry(0.28, 0);
    } else if (style === 'swarm') {
      geo = new THREE.ConeGeometry(0.18, 0.42, 3);
    } else if (style === 'orb' || style === 'staff' || style === 'flamethrower') {
      geo = new THREE.DodecahedronGeometry(style === 'flamethrower' ? 0.24 : 0.2, 0);
    } else if (style === 'greatbow' || style === 'javelin') {
      geo = new THREE.CylinderGeometry(0.04, 0.09, 1.85, 6);
    } else if (style === 'twinblades') {
      geo = new THREE.OctahedronGeometry(0.2, 0);
    } else {
      geo = new THREE.ConeGeometry(piercing ? 0.14 : 0.095, piercing ? 1.05 : 0.72, 5);
    }
    const mesh = new THREE.Mesh(
      geo,
      new THREE.MeshBasicMaterial({ color, toneMapped: false }),
    );
    if (style === 'cards') {
      mesh.rotation.y = -yaw;
    } else if (style === 'chakram' || style === 'harp' || style === 'spellsword') {
      mesh.rotation.x = Math.PI / 2;
      mesh.rotation.z = -yaw - (style === 'spellsword' ? Math.PI * 0.42 : 0);
    } else {
      mesh.rotation.x = Math.PI / 2;
      mesh.rotation.z = -yaw;
    }
    const startY = this.playerPos.y + 1.45;
    mesh.position.set(
      this.playerPos.x + Math.sin(yaw) * 1.1,
      startY,
      this.playerPos.z + Math.cos(yaw) * 1.1,
    );
    this.scene.add(mesh);
    // Aim vertically toward auto-aimed target so ranged shots hit flying winged enemies cleanly!
    let vy = 0;
    const aimTarget = this.rangedAutoAim ? this.getActiveRangedTarget() : null;
    if (aimTarget) {
      const tY = aimTarget.rig.bodyPivot.position.y + 1.45;
      const hd = Math.max(1.5, Math.hypot(aimTarget.pos.x - mesh.position.x, aimTarget.pos.z - mesh.position.z));
      vy = THREE.MathUtils.clamp(((tY - startY) / hd) * speed, -speed * 0.6, speed * 0.6);
    }
    const isBoomerang = style === 'chakram';
    if (isBoomerang) {
      // Realistic thrown chakram: hides the weapon in hand while spinning out & returning!
      this.thrownWeaponTimer = Math.max(this.thrownWeaponTimer, 0.72);
      this.playerRig.weaponMount.visible = false;
    }
    const isStealthShot = this.stealthTimer > 0;
    if (isStealthShot) {
      this.stealthTimer = 0;
      this.setStealthVisual(false);
    }
    this.projectiles.push({
      mesh,
      pos: mesh.position,
      vel: new THREE.Vector3(Math.sin(yaw) * speed, vy, Math.cos(yaw) * speed),
      damage,
      life: isBoomerang ? 2.4 : homing ? 2.2 : 1.6,
      color,
      fromPlayer: true,
      stagger,
      piercing: isBoomerang ? true : piercing,
      crit,
      tone,
      hitIds: new Set<number>(),
      slowDuration,
      homing: isBoomerang ? false : homing,
      isBoomerang,
      returning: false,
      age: 0,
      spinSpeed: isBoomerang ? 24.0 : style === 'cards' ? 28.0 : style === 'harp' || style === 'organ' ? 12.0 : 0,
      hideHand: isBoomerang,
      isStealthStrike: isStealthShot,
    });
  }

  private updateProjectiles(dt: number): void {
    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const p = this.projectiles[i];
      p.life -= dt;
      p.age = (p.age ?? 0) + dt;
      // Realistic high-RPM spinning animation for thrown chakrams & razor discs!
      if (p.spinSpeed && p.spinSpeed > 0) {
        if (p.mesh.geometry instanceof THREE.BoxGeometry) {
          p.mesh.rotation.y += dt * p.spinSpeed;
          if (Math.random() < 0.35) {
            this.spawnBurst(p.pos.x, p.pos.y, p.pos.z, p.color, 1, 1.8);
          }
        } else {
          p.mesh.rotation.z += dt * p.spinSpeed;
          if (p.isBoomerang && Math.random() < 0.45) {
            this.spawnBurst(p.pos.x, p.pos.y, p.pos.z, p.color, 1, 2.2);
          }
        }
      }
      // Boomerang return flight: fly outward, decelerate, curve smoothly back into player's hand & slash both ways!
      if (p.isBoomerang && p.fromPlayer) {
        if (!p.returning && (p.age ?? 0) > 0.34) {
          p.returning = true;
          p.hitIds?.clear(); // Slice enemies a second time on return!
        }
        if (p.returning) {
          const tx = this.playerPos.x - p.pos.x;
          const ty = this.playerPos.y + 1.45 - p.pos.y;
          const tz = this.playerPos.z - p.pos.z;
          const distBack = Math.hypot(tx, ty, tz);
          if (distBack < 1.55) {
            p.life = 0;
            this.thrownWeaponTimer = Math.min(this.thrownWeaponTimer, 0.05);
            continue;
          }
          const spd = Math.max(22, p.vel.length());
          p.vel.x = THREE.MathUtils.damp(p.vel.x, (tx / distBack) * spd, 12.0, dt);
          p.vel.y = THREE.MathUtils.damp(p.vel.y, (ty / distBack) * spd, 12.0, dt);
          p.vel.z = THREE.MathUtils.damp(p.vel.z, (tz / distBack) * spd, 12.0, dt);
        }
      }
      // Homing steering for summoned flying swords & cursed bone-moth swarms!
      if (p.homing && p.fromPlayer && this.enemies.length > 0) {
        let nearest: EnemyEntity | null = null;
        let bestD = 26;
        for (const e of this.enemies) {
          if (p.hitIds && p.hitIds.has(e.id)) continue;
          const d = Math.hypot(e.pos.x - p.pos.x, e.pos.z - p.pos.z);
          if (d < bestD) {
            bestD = d;
            nearest = e;
          }
        }
        if (nearest) {
          const speed = p.vel.length();
          const tx = nearest.pos.x - p.pos.x;
          const ty = nearest.rig.bodyPivot.position.y + 1.35 - p.pos.y;
          const tz = nearest.pos.z - p.pos.z;
          const len = Math.max(0.01, Math.hypot(tx, ty, tz));
          p.vel.x = THREE.MathUtils.damp(p.vel.x, (tx / len) * speed, 9.5, dt);
          p.vel.y = THREE.MathUtils.damp(p.vel.y, (ty / len) * speed, 9.5, dt);
          p.vel.z = THREE.MathUtils.damp(p.vel.z, (tz / len) * speed, 9.5, dt);
          p.mesh.rotation.z = -Math.atan2(p.vel.x, p.vel.z);
        }
      }
      p.pos.addScaledVector(p.vel, dt);

      if (p.fromPlayer) {
        for (let ei = this.enemies.length - 1; ei >= 0; ei--) {
          const e = this.enemies[ei];
          if (p.hitIds && p.hitIds.has(e.id)) continue;
          const dx = p.pos.x - e.pos.x;
          const dz = p.pos.z - e.pos.z;
          const ey = e.rig.bodyPivot.position.y + 1.4;
          const dy = Math.abs(p.pos.y - ey);
          if (dx * dx + dz * dz <= (e.radius + 0.95) * (e.radius + 0.95) && dy <= 2.9) {
            if (p.hitIds) p.hitIds.add(e.id);
            if (p.slowDuration && p.slowDuration > 0) {
              e.slowTimer = Math.max(e.slowTimer ?? 0, p.slowDuration);
            }
            if (p.isStealthStrike) {
              p.isStealthStrike = false;
              const execCap = e.kind === 'boss' ? Math.round(e.maxHp * 0.2) : Math.max(e.maxHp, e.hp);
              this.damageEnemy(e, execCap, 999, true, 'execute');
              this.pushNotification(
                e.kind === 'boss' ? 'SHADOW STRIKE (BOSS)' : 'SHADOW EXECUTION',
                e.kind === 'boss' ? `${e.name} · 20% Max HP` : `${e.name} · 100% Max HP`,
                'execute',
                3.4,
              );
            } else {
              this.damageEnemy(e, p.damage, p.stagger ?? 16, !!p.crit, p.tone ?? 'normal');
            }
            if (p.mesh.geometry instanceof THREE.ConeGeometry && this.weapon.rangedStyle === 'summon_swords') {
              this.spawnImpaledBlade(p.pos.x, Math.max(0.8, ey), p.pos.z, p.color, p.damage, e, p.mesh.rotation.z);
            } else {
              this.spawnBurst(p.pos.x, Math.max(0.5, ey), p.pos.z, p.color, 10, 5.6);
            }
            this.comboCount += 1;
            this.comboDisplayTimer = 3.8;
            this.sorrow = Math.min(this.stats.maxSorrow, this.sorrow + 6 * this.stats.sorrowBonus);
            if (!p.piercing) {
              p.life = 0;
              break;
            }
          }
        }
      } else if (
        Math.hypot(p.pos.x - this.playerPos.x, p.pos.z - this.playerPos.z) < 1.25 &&
        Math.abs(p.pos.y - (this.playerPos.y + 1.2)) < 1.55
      ) {
        this.damagePlayer(p.damage);
        p.life = 0;
      }

      if (p.life <= 0) {
        this.scene.remove(p.mesh);
        this.projectiles.splice(i, 1);
      }
    }
  }

  private updateRemnants(dt: number): void {
    for (let i = this.remnants.length - 1; i >= 0; i--) {
      const r = this.remnants[i];
      r.life -= dt;
      r.bobPhase += dt * 3.4;
      r.mesh.rotation.y += dt * 2.2;
      r.mesh.position.y = 0.85 + Math.sin(r.bobPhase) * 0.22;

      const d = r.pos.distanceTo(this.playerPos);
      if (d < 4.8) {
        _v2.subVectors(this.playerPos, r.pos).setY(0).normalize();
        r.pos.addScaledVector(_v2, dt * 9.0);
      }
      if (d < 1.65) {
        this.collectRemnant(i);
        this.audio.playHarvest();
      } else if (r.life <= 0) {
        this.scene.remove(r.mesh);
        this.remnants.splice(i, 1);
      }
    }
  }

  private updateParticles(dt: number): void {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const pt = this.particles[i];
      pt.life -= dt;
      if (pt.life <= 0) {
        this.scene.remove(pt.mesh);
        this.particles.splice(i, 1);
        continue;
      }
      pt.vel.y -= pt.gravity * dt;
      pt.mesh.position.addScaledVector(pt.vel, dt);
      if (pt.mesh.position.y < 0.08) {
        pt.mesh.position.y = 0.08;
        pt.vel.set(0, 0, 0);
      }
      const t = 1 - pt.life / pt.maxLife;
      pt.mesh.scale.setScalar(THREE.MathUtils.lerp(pt.scaleStart, pt.scaleEnd, t));
    }
  }

  private updateShockwaves(dt: number): void {
    for (let i = this.shockwaves.length - 1; i >= 0; i--) {
      const sw = this.shockwaves[i];
      sw.life -= dt;
      if (sw.life <= 0) {
        this.scene.remove(sw.mesh);
        (sw.mesh.material as THREE.Material).dispose();
        this.shockwaves.splice(i, 1);
        continue;
      }
      const t = 1 - sw.life / sw.maxLife;
      sw.mesh.scale.setScalar(THREE.MathUtils.lerp(sw.startScale, sw.endScale, 1 - Math.pow(1 - t, 3)));
      (sw.mesh.material as THREE.MeshBasicMaterial).opacity = (1 - t) * 0.88;
    }
  }

  private spawnVfxObject(
    kind: VfxObject['kind'],
    x: number,
    y: number,
    z: number,
    color: number,
    duration = 0.65,
    scale = 1.0,
  ): void {
    let geo: THREE.BufferGeometry;
    if (kind === 'pillar') {
      geo = new THREE.CylinderGeometry(0.65, 1.35, 14, 10, 1, true);
    } else if (kind === 'spire') {
      geo = new THREE.OctahedronGeometry(0.75, 0);
    } else if (kind === 'ring') {
      geo = new THREE.TorusGeometry(1.4, 0.08, 6, 24);
    } else if (kind === 'bolt') {
      geo = new THREE.CylinderGeometry(0.06, 0.14, 9.5, 6);
    } else {
      geo = new THREE.RingGeometry(0.68, 1.0, 24);
    }
    const mat = new THREE.MeshBasicMaterial({
      color,
      transparent: true,
      opacity: kind === 'pillar' ? 0.48 : 0.65,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const mesh = new THREE.Mesh(geo, mat);
    if (kind === 'pillar') {
      mesh.position.set(x, y + 6.5 * scale, z);
    } else if (kind === 'spire') {
      mesh.position.set(x, y + 0.9 * scale, z);
      mesh.scale.set(0.7 * scale, 2.2 * scale, 0.7 * scale);
    } else if (kind === 'ring') {
      mesh.position.set(x, y, z);
      mesh.rotation.x = Math.PI / 2;
      mesh.scale.setScalar(scale);
    } else if (kind === 'bolt') {
      mesh.position.set(x, y + 4.4 * scale, z);
      mesh.rotation.z = (Math.random() - 0.5) * 0.25;
      mesh.rotation.x = (Math.random() - 0.5) * 0.25;
      mesh.scale.setScalar(scale);
    } else {
      mesh.position.set(x, y, z);
      mesh.rotation.x = -Math.PI / 2;
      mesh.scale.setScalar(scale);
    }
    this.scene.add(mesh);
    this.vfxObjects.push({
      mesh,
      life: duration,
      maxLife: duration,
      kind,
      spinSpeed: kind === 'ring' || kind === 'sigil' ? 3.2 : 0.8,
      riseSpeed: kind === 'pillar' ? 1.8 : 0,
      baseScale: scale,
    });
  }

  private updateVfxObjects(dt: number): void {
    for (let i = this.vfxObjects.length - 1; i >= 0; i--) {
      const fx = this.vfxObjects[i];
      fx.life -= dt;
      if (fx.life <= 0) {
        this.scene.remove(fx.mesh);
        fx.mesh.geometry.dispose();
        (fx.mesh.material as THREE.Material).dispose();
        this.vfxObjects.splice(i, 1);
        continue;
      }
      const t = 1 - fx.life / fx.maxLife;
      const mat = fx.mesh.material as THREE.MeshBasicMaterial;
      const bs = fx.baseScale ?? 1.0;
      if (fx.kind === 'pillar') {
        fx.mesh.scale.set(bs * (1 - t * 0.35), bs * (0.9 + t * 0.25), bs * (1 - t * 0.35));
        fx.mesh.rotation.y += dt * (fx.spinSpeed ?? 1.0);
        mat.opacity = (1 - t) * 0.72;
      } else if (fx.kind === 'spire') {
        const pop = Math.min(1, t * 4.5);
        fx.mesh.scale.set(bs * 0.75 * pop, bs * 2.2 * pop, bs * 0.75 * pop);
        mat.opacity = (1 - Math.max(0, t - 0.35) / 0.65) * 0.92;
      } else if (fx.kind === 'ring') {
        fx.mesh.rotation.z += dt * (fx.spinSpeed ?? 3.2);
        fx.mesh.scale.setScalar(bs * (0.65 + t * 1.4));
        mat.opacity = (1 - t) * 0.88;
      } else if (fx.kind === 'bolt') {
        fx.mesh.scale.set(bs * (1 - t * 0.6), bs, bs * (1 - t * 0.6));
        mat.opacity = (1 - t) * 0.96;
      } else {
        fx.mesh.rotation.z -= dt * 1.4;
        fx.mesh.scale.setScalar(bs * (0.8 + t * 0.5));
        mat.opacity = (1 - t) * 0.85;
      }
    }
  }

  private updateCamera(dt: number): void {
    // Choreographed Cinematics (Boss Reveal, Execution, Boss Phase Shift, Mourning Apocalypse, Perfect Parry)
    if (this.cinematicType !== 'none' && this.cinematicTimer > 0) {
      const p = THREE.MathUtils.clamp(1 - this.cinematicTimer / this.cinematicDuration, 0, 1);
      if (this.cinematicType === 'boss_intro' || this.cinematicType === 'phase_shift') {
        const boss = this.enemies.find((e) => e.kind === 'boss');
        if (boss) {
          this.bossFocusPos.set(boss.pos.x, 2.5 + boss.rig.root.position.y * 0.55, boss.pos.z);
        }
        let orbitAngle = 0;
        let radius = 10.5;
        let height = 3.2;
        let cineFov = 48;
        let lookY = this.bossFocusPos.y;
        if (this.cinematicType === 'boss_intro') {
          if (p < 0.34) {
            // Beat 1: Low sweeping dolly approach across the throne room floor
            const bp = p / 0.34;
            orbitAngle = THREE.MathUtils.lerp(-1.15, -0.35, bp);
            radius = THREE.MathUtils.lerp(18.5, 11.2, bp);
            height = THREE.MathUtils.lerp(1.9, 2.7, bp);
            cineFov = 50;
          } else if (p < 0.66) {
            // Beat 2: Dramatic low-angle close-up tilt up boss armor, weapon & halo
            const bp = (p - 0.34) / 0.32;
            orbitAngle = THREE.MathUtils.lerp(-0.35, 0.42, bp);
            radius = THREE.MathUtils.lerp(7.8, 6.9, bp);
            height = THREE.MathUtils.lerp(1.6, 3.8, bp);
            lookY = this.bossFocusPos.y + THREE.MathUtils.lerp(-0.4, 1.3, bp);
            cineFov = 41;
          } else if (p < 0.86) {
            // Beat 3: Slam impact recoil pull-back with heavy shake
            const bp = (p - 0.66) / 0.2;
            orbitAngle = THREE.MathUtils.lerp(0.42, 0.88, bp);
            radius = THREE.MathUtils.lerp(7.4, 13.8, bp);
            height = THREE.MathUtils.lerp(2.4, 4.6, bp);
            cineFov = 53;
          } else {
            // Beat 4: Wide heroic face-off framing Sovereign against the Demon King
            const bp = (p - 0.86) / 0.14;
            orbitAngle = THREE.MathUtils.lerp(0.88, 0.08, bp);
            radius = THREE.MathUtils.lerp(13.8, 12.2, bp);
            height = THREE.MathUtils.lerp(4.6, 3.6, bp);
            cineFov = 52;
          }
        } else {
          orbitAngle = THREE.MathUtils.lerp(-0.55, 0.55, p);
          radius = THREE.MathUtils.lerp(9.0, 11.8, p);
          height = 3.1;
          cineFov = 49;
        }
        _camDesired.set(
          this.bossFocusPos.x + Math.sin(orbitAngle) * radius,
          height,
          this.bossFocusPos.z + Math.cos(orbitAngle) * radius,
        );
        this.clampCameraToWall(_camDesired, 1.35);
        _camLook.set(this.bossFocusPos.x, lookY, this.bossFocusPos.z);
        this.camera.position.lerp(_camDesired, Math.min(1, dt * 4.8));
        this.camLookSmooth.lerp(_camLook, Math.min(1, dt * 6.5));
        this.camera.lookAt(this.camLookSmooth);
        this.camera.rotation.z += this.camRoll;
        if (this.shakeStrength > 0.005) {
          this.camera.position.x += (Math.random() - 0.5) * this.shakeStrength;
          this.camera.position.y += (Math.random() - 0.5) * this.shakeStrength;
          this.shakeStrength *= Math.exp(-9 * dt);
        }
        this.camera.fov = THREE.MathUtils.damp(this.camera.fov, cineFov, 5, dt);
        this.camera.updateProjectionMatrix();
        return;
      }

      if (this.cinematicType === 'execution') {
        // Pulled-back wide execution kill-cam for clean battlefield framing without wall clipping
        const arch = this.activeExec?.archetype ?? 'greatsword';
        let sweep = this.playerYaw + Math.PI * 0.35 + (p - 0.5) * 1.35;
        let rad = 11.8;
        let h = 4.2;
        let fov = 50;
        if (arch === 'hammer' || arch === 'spear') {
          sweep = this.playerYaw + Math.PI * 0.52 + (p - 0.5) * 1.0;
          rad = THREE.MathUtils.lerp(11.6, 14.8, p);
          h = p < 0.48 ? THREE.MathUtils.lerp(3.8, 6.4, p / 0.48) : THREE.MathUtils.lerp(6.4, 3.6, (p - 0.48) / 0.52);
          fov = 52;
        } else if (arch === 'chakram' || arch === 'fan' || arch === 'claws') {
          sweep = this.playerYaw + p * Math.PI * 1.8;
          rad = 12.2 + Math.sin(p * Math.PI) * 2.0;
          h = 4.4 + Math.sin(p * Math.PI * 2) * 0.8;
          fov = 52;
        } else {
          sweep = this.playerYaw + Math.PI * 0.28 + p * 0.85;
          rad = p < 0.5 ? THREE.MathUtils.lerp(11.4, 13.0, p / 0.5) : THREE.MathUtils.lerp(13.0, 14.4, (p - 0.5) / 0.5);
          h = THREE.MathUtils.lerp(3.6, 5.2, p);
          fov = 50;
        }
        _camDesired.set(
          this.execFocusPos.x + Math.sin(sweep) * rad,
          this.execFocusPos.y + h,
          this.execFocusPos.z + Math.cos(sweep) * rad,
        );
        this.clampCameraToWall(_camDesired, 1.5);
        this.camera.position.lerp(_camDesired, Math.min(1, dt * 7.8));
        this.camLookSmooth.lerp(this.execFocusPos, Math.min(1, dt * 10.0));
        this.camera.lookAt(this.camLookSmooth);
        this.camera.rotation.z += this.camRoll;
        if (this.shakeStrength > 0.005) {
          this.camera.position.x += (Math.random() - 0.5) * this.shakeStrength;
          this.camera.position.y += (Math.random() - 0.5) * this.shakeStrength;
          this.shakeStrength *= Math.exp(-10 * dt);
        }
        this.camera.fov = THREE.MathUtils.damp(this.camera.fov, fov, 8, dt);
        this.camera.updateProjectionMatrix();
        return;
      }
    }

    // Scrollable zoom from panoramic overhead pan (24m) all the way into First-Person View (<1.35m)
    this.camDist = THREE.MathUtils.damp(this.camDist, this.camDistTarget, 10.0, dt);
    const effYaw = this.camYaw + this.cursorYawOffset;
    const effPitch = THREE.MathUtils.clamp(this.camPitch + this.cursorPitchOffset, -0.55, 1.38);
    const isFirstPerson = this.camDist < 1.35 && this.mode === 'playing';
    this.playerRig.root.visible = !isFirstPerson;
    this.fpWeaponGroup.visible = false;

    // Auto-hide vaulted room roofs when camera pans high overhead so nothing blocks visibility
    const showRoofs = !(effPitch > 0.85 || this.camDist > 16.5);
    for (let i = 0; i < this.roomRoofGroups.length; i++) {
      this.roomRoofGroups[i].visible = showRoofs;
    }

    if (isFirstPerson) {
      const eyeY = this.playerPos.y + 1.82 + (this.isSprinting ? Math.sin(this.walkPhase * 2) * 0.05 : 0);
      _camDesired.set(this.playerPos.x, eyeY, this.playerPos.z);
      _camLook.set(
        this.playerPos.x - Math.sin(effYaw) * Math.cos(effPitch) * 10,
        eyeY - Math.sin(effPitch) * 10,
        this.playerPos.z - Math.cos(effYaw) * Math.cos(effPitch) * 10,
      );
      this.camera.position.lerp(_camDesired, Math.min(1, dt * 18));
      this.camLookSmooth.lerp(_camLook, Math.min(1, dt * 18));
      this.camera.lookAt(this.camLookSmooth);

      // Dynamic First-Person Weapon Animation (idle breathe, walk/sprint bob, guard raise, attack swing)
      const isMoving = Math.hypot(this.playerVel.x, this.playerVel.z) > 0.6;
      const bobX = isMoving ? Math.cos(this.walkPhase) * (this.isSprinting ? 0.032 : 0.016) : Math.sin(this.elapsed * 1.4) * 0.005;
      const bobY = isMoving ? Math.abs(Math.sin(this.walkPhase)) * (this.isSprinting ? 0.036 : 0.018) : Math.cos(this.elapsed * 1.8) * 0.008;
      this.fpSwingRecoil = Math.max(0, this.fpSwingRecoil - dt * 4.2);

      // Form glow color sync
      const glowHex = this.form === 'destruction' ? 0xff6b44 : 0xb47bff;
      this.fpWeaponGlowMat.color.setHex(glowHex);
      this.fpWeaponGlowMat.emissive.setHex(glowHex);

      let tx = 0.42 + bobX;
      let ty = -0.34 - bobY;
      let tz = -0.78;
      let rx = -0.18;
      let ry = -0.35;
      let rz = 0.14;

      if (this.isBlocking) {
        tx = 0.12;
        ty = -0.22;
        tz = -0.68;
        rx = -0.08;
        ry = 0.55;
        rz = 1.05;
      } else if (this.attackTimer > 0 && this.attackDuration > 0) {
        const prog = 1 - this.attackTimer / this.attackDuration;
        const swing = Math.sin(prog * Math.PI);
        if (this.attackKind === 'heavy') {
          tx = 0.42 - swing * 0.64;
          ty = -0.34 + Math.sin(prog * Math.PI * 1.5) * 0.34 - swing * 0.2;
          tz = -0.78 - swing * 0.42;
          rx = -0.18 - swing * 1.32;
          ry = -0.35 + swing * 0.96;
          rz = 0.14 + swing * 1.18;
        } else if (this.comboStep === 3) {
          // 4th finisher lunge thrust & upward rend
          tx = 0.42 - swing * 0.38;
          ty = -0.34 + swing * 0.22;
          tz = -0.78 - swing * 0.52;
          rx = -0.18 - swing * 1.05;
          ry = -0.35 + swing * 0.5;
          rz = 0.14 + swing * 0.65;
        } else if (this.comboStep === 2) {
          // Rising diagonal uppercut
          tx = 0.35 + swing * 0.28;
          ty = -0.44 + swing * 0.38;
          tz = -0.78 - swing * 0.32;
          rx = -0.35 + swing * 0.85;
          ry = -0.25 - swing * 0.72;
          rz = 0.1 - swing * 0.78;
        } else {
          const dir = this.comboStep % 2 === 0 ? 1 : -1;
          tx = 0.42 - dir * swing * 0.54;
          ty = -0.34 - swing * 0.14;
          tz = -0.78 - swing * 0.3;
          rx = -0.18 - swing * 0.82;
          ry = -0.35 + dir * swing * 1.02;
          rz = 0.14 + dir * swing * 0.9;
        }
      } else if (this.fpSwingRecoil > 0) {
        tz -= this.fpSwingRecoil * 0.09;
        rx -= this.fpSwingRecoil * 0.18;
      }

      this.fpWeaponGroup.position.set(tx, ty, tz);
      this.fpWeaponGroup.rotation.set(rx, ry, rz);

      this.camera.fov = THREE.MathUtils.damp(this.camera.fov, this.isSprinting ? 72 : 66, 8, dt);
      this.camera.updateProjectionMatrix();
      return;
    }

    const activeDist =
      this.cinematicType === 'parry'
        ? Math.min(this.camDist, 6.2)
        : this.isFlying
        ? this.camDist + 1.9
        : this.isSprinting
        ? this.camDist + 0.65
        : this.camDist;
    const bobY = this.isSprinting && !this.isFlying ? Math.sin(this.walkPhase * 2) * 0.065 : 0;
    const offX = Math.sin(effYaw) * Math.cos(effPitch) * activeDist;
    const offY = this.playerPos.y + Math.sin(effPitch) * activeDist + (this.cinematicType === 'parry' ? 1.65 : this.isFlying ? 2.65 : 2.15) + bobY;
    const offZ = Math.cos(effYaw) * Math.cos(effPitch) * activeDist;

    // Slight right shoulder framing (reduced smoothly when zooming overhead)
    const shoulderWeight = THREE.MathUtils.clamp(1 - Math.abs(effPitch) * 0.72, 0, 1);
    const rightX = Math.cos(effYaw) * 0.82 * shoulderWeight;
    const rightZ = -Math.sin(effYaw) * 0.82 * shoulderWeight;

    _camDesired.set(
      this.playerPos.x + offX + rightX,
      offY,
      this.playerPos.z + offZ + rightZ,
    );
    this.clampCameraToWall(_camDesired, 0.9);
    // Keep Bastion indoor camera in front of solid partition walls/closed doors so player stays visible
    if (this.isFortress && effPitch <= 0.85 && this.camDist <= 16.5 && this.fortressWallColliders.length > 0) {
      const eyeX = this.playerPos.x;
      const eyeZ = this.playerPos.z;
      const dx = _camDesired.x - eyeX;
      const dz = _camDesired.z - eyeZ;
      const segLen = Math.hypot(dx, dz);
      if (segLen > 0.6) {
        const steps = 16;
        let hitT = 1.0;
        for (let s = 2; s <= steps; s++) {
          const t = s / steps;
          const sx = eyeX + dx * t;
          const sz = eyeZ + dz * t;
          let blocked = false;
          for (let w = 0; w < this.fortressWallColliders.length; w++) {
            const wc = this.fortressWallColliders[w];
            if (sx > wc.xMin - 0.35 && sx < wc.xMax + 0.35 && sz > wc.zMin - 0.35 && sz < wc.zMax + 0.35) {
              blocked = true;
              break;
            }
          }
          if (blocked) {
            hitT = Math.max(0.28, (s - 1.2) / steps);
            break;
          }
        }
        if (hitT < 1.0) {
          _camDesired.x = eyeX + dx * hitT;
          _camDesired.z = eyeZ + dz * hitT;
          _camDesired.y = Math.max(_camDesired.y, this.playerPos.y + 2.35);
        }
      }
    }
    _camLook.set(
      this.playerPos.x + rightX * 0.45 - Math.sin(effYaw) * 0.85,
      this.playerPos.y + 1.95 - this.cursorPitchOffset * 0.65 + bobY * 0.4,
      this.playerPos.z + rightZ * 0.45 - Math.cos(effYaw) * 0.85,
    );

    this.camera.position.x = THREE.MathUtils.damp(this.camera.position.x, _camDesired.x, 8.2, dt);
    this.camera.position.y = THREE.MathUtils.damp(this.camera.position.y, _camDesired.y, 8.2, dt);
    this.camera.position.z = THREE.MathUtils.damp(this.camera.position.z, _camDesired.z, 8.2, dt);

    if (this.shakeStrength > 0.005) {
      this.camera.position.x += (Math.random() - 0.5) * this.shakeStrength;
      this.camera.position.y += (Math.random() - 0.5) * this.shakeStrength;
      this.shakeStrength *= Math.exp(-12 * dt);
    }

    this.camLookSmooth.x = THREE.MathUtils.damp(this.camLookSmooth.x, _camLook.x, 9.5, dt);
    this.camLookSmooth.y = THREE.MathUtils.damp(this.camLookSmooth.y, _camLook.y, 9.5, dt);
    this.camLookSmooth.z = THREE.MathUtils.damp(this.camLookSmooth.z, _camLook.z, 9.5, dt);
    this.camera.lookAt(this.camLookSmooth);
    this.camera.rotation.z += this.camRoll;

    const targetFov =
      this.cinematicType === 'parry'
        ? 45
        : this.apocalypseActive
        ? 63
        : this.dodgeTimer > 0
        ? 60
        : this.isSprinting
        ? this.baseFov + 8.0
        : this.baseFov;
    if (Math.abs(this.camera.fov - targetFov) > 0.1) {
      this.camera.fov = THREE.MathUtils.damp(this.camera.fov, targetFov, 7, dt);
      this.camera.updateProjectionMatrix();
    }
  }

  private emitHud(): void {
    const boss = this.enemies.find((e) => e.kind === 'boss') || null;
    const execTarget = this.findExecutableEnemy();
    const canHarvestCount = this.remnants.filter((r) => r.pos.distanceTo(this.playerPos) < 13).length;
    const interactable = this.isFortress ? null : this.getNearbyInteractable();
    const nearbyChest = this.isFortress ? null : this.getNearbyChest(3.9);
    const nearbyFortress = this.isFortress && !this.isSittingOnThrone ? this.getNearbyFortressInteractable(4.2) : null;
    const interactPrompt = this.isSittingOnThrone
      ? 'Seated on Throne · Press V for Royal Court · Space to Stand'
      : nearbyFortress
      ? nearbyFortress.id === 'station_throne'
        ? 'Press V · Sit on Sovereign Throne'
        : `Press V · ${nearbyFortress.label} (${nearbyFortress.subtitle})`
      : nearbyChest
      ? `Press V · Open ${nearbyChest.spec.name}`
      : interactable
      ? interactable.type === 'sanctuary'
        ? this.enemies.length > 0
          ? `Clear ${this.enemies.length} Foes to Light Sanctuary · ${interactable.name}`
          : this.litShrines.has(interactable.id)
          ? `Press V to Rest · ${interactable.name}`
          : `Press V to Ignite Sanctuary · ${interactable.name}`
        : `Press V to Claim Relic · ${interactable.name}`
      : '';

    const currentZone = this.getActiveZoneDef();
    const zoneIndex = currentZone.index;
    const localProgress = THREE.MathUtils.clamp(
      (currentZone.zStart - this.playerPos.z) / Math.max(1, currentZone.zStart - currentZone.zEnd),
      0,
      1,
    );
    const journeyProgress = THREE.MathUtils.clamp(
      (zoneIndex + localProgress) / Math.max(1, this.layout.zones.length),
      0,
      1,
    );

    const nearbyDoor = this.getNearbyDoor(7.0);
    const activeZoneBoss = this.layout.bossesByZone[this.currentZoneId];
    const doorSealed =
      !!nearbyDoor &&
      nearbyDoor.side === 'north' &&
      !!activeZoneBoss &&
      !this.defeatedBossZones.has(this.currentZoneId);
    const doorPrompt =
      nearbyDoor && this.doorCooldown <= 0
        ? doorSealed
          ? `Passage Sealed · Vanquish ${activeZoneBoss.name}`
          : `Press V · ${nearbyDoor.label}`
        : '';

    const minimapEnemies: MinimapEntityDot[] = this.enemies.map((e) => ({
      x: e.pos.x,
      z: e.pos.z,
      kind: e.kind,
      aggro: e.aggro,
    }));
    const activeZoneShrines = this.layout.shrinesByZone[currentZone.id] ?? [];
    const minimapShrines: MinimapShrineDot[] = activeZoneShrines.map((s) => ({
      id: s.id,
      name: s.name,
      x: s.x,
      z: s.z,
      lit: s.type === 'sanctuary' ? this.litShrines.has(s.id) : this.claimedRelics.has(s.id),
      type: s.type,
    }));
    const minimapDoors: MinimapDoorDot[] = getDoorsForZone(currentZone).map((d) => ({
      id: d.id,
      label: d.label,
      targetZoneName: d.targetZoneName,
      x: d.x,
      z: d.z,
      side: d.side,
      isBossGate: d.isBossGate,
    }));
    const shrinesTotal = this.layout.shrines.filter((s) => s.type === 'sanctuary').length;
    const relicsTotal = this.layout.shrines.filter((s) => s.type === 'relic').length;

    const projected: FloatingDamageNumber[] = [];
    for (const dn of this.dmgNumbers) {
      _proj.copy(dn.worldPos).project(this.camera);
      if (_proj.z >= -1 && _proj.z <= 1) {
        projected.push({
          id: dn.id,
          x: (_proj.x * 0.5 + 0.5) * 100,
          y: (-_proj.y * 0.5 + 0.5) * 100,
          value: dn.value,
          tone: dn.tone,
          age: 1 - dn.life / dn.maxLife,
        });
      }
    }

    let lockedTargetScreen: HudSnapshot['lockedTargetScreen'] = null;
    if (this.weapon.isRanged && this.rangedAutoAim && !this.battleEnded) {
      const t = this.getActiveRangedTarget();
      if (t) {
        _proj
          .set(
            t.pos.x,
            t.rig.bodyPivot.position.y + (t.kind === 'boss' ? 2.55 : t.kind === 'behemoth' ? 2.3 : 1.55),
            t.pos.z,
          )
          .project(this.camera);
        if (_proj.z >= -1 && _proj.z <= 1) {
          lockedTargetScreen = {
            x: (_proj.x * 0.5 + 0.5) * 100,
            y: (-_proj.y * 0.5 + 0.5) * 100,
            dist: Math.round(Math.hypot(t.pos.x - this.playerPos.x, t.pos.z - this.playerPos.z)),
            hpPct: Math.max(0, Math.min(100, (t.hp / Math.max(1, t.maxHp)) * 100)),
            label: t.name,
            isBoss: t.kind === 'boss',
          };
        }
      }
    }

    this.callbacks.onHudUpdate({
      hp: Math.round(this.hp),
      hpGhost: Math.round(this.hpGhost),
      maxHp: this.stats.maxHp,
      sorrow: Math.round(this.sorrow),
      maxSorrow: this.stats.maxSorrow,
      stamina: Math.round(this.stamina),
      staminaGhost: Math.round(this.staminaGhost),
      maxStamina: this.stats.maxStamina,
      form: this.form,
      isBlocking: this.isBlocking,
      isRolling: this.dodgeTimer > 0 && this.dodgeKind === 'roll',
      isAirborne: !this.isGrounded,
      isSprinting: this.isSprinting,
      parryFlash: this.parryFlash,
      guardBroken: this.guardBreakTimer > 0,
      apocalypseActive: this.apocalypseActive,
      apocalypseTimeLeft: Math.max(0, this.apocalypseTime),
      apocalypseMaxTime: this.stats.apocalypseDuration,
      comboCount: this.comboCount,
      comboTimer: this.comboDisplayTimer,
      flasks: this.flasks,
      maxFlasks: this.stats.flaskMax,
      regionId: this.region.id,
      stageIndex: zoneIndex,
      totalStages: this.layout.zones.length,
      stageName: currentZone.name,
      portalUnlocked: false,
      portalDistance: 0,
      waveIndex: this.waveIndex,
      totalWaves: this.region.waves.length,
      enemiesRemaining: this.enemies.length,
      bossActive: !!boss && this.aggroedBossZones.has(this.currentZoneId),
      bossName: boss ? boss.name : this.activeZoneBoss?.name ?? '',
      bossTitle: this.activeZoneBoss?.title ?? this.region.bossTitle,
      bossHp: boss ? Math.max(0, Math.round(boss.hp)) : 0,
      bossHpGhost: boss ? Math.max(0, Math.round(this.bossHpGhost)) : 0,
      bossMaxHp: boss ? boss.maxHp : 1,
      bossPhaseIndex: boss ? boss.bossPhase : 0,
      bossPhaseLabel:
        boss && this.activeZoneBoss?.isFinalBoss && this.activeZoneBoss.phases
          ? this.activeZoneBoss.phases[boss.bossPhase] ?? this.activeZoneBoss.title
          : this.activeZoneBoss?.title ?? this.region.bossTitle,
      bossIsFinal: !!this.activeZoneBoss?.isFinalBoss,
      bossStaggered: !!boss && boss.staggerTimer > 0,
      sessionEssence: this.sessionEssence,
      sessionKills: this.sessionKills,
      sessionExecutions: this.sessionExecutions,
      canExecute: !!execTarget,
      canHarvestCount,
      interactPrompt,
      drainCooldown: this.drainCooldown,
      drainMaxCooldown: this.form === 'sorrow' ? 6.0 : 4.2,
      skill2Cooldown: this.skill2Cooldown,
      skill2MaxCooldown: this.form === 'sorrow' ? 7.0 : 5.5,
      skill3Cooldown: this.skill3Cooldown,
      skill3MaxCooldown: this.skill3MaxCd,
      skill4Cooldown: this.skill4Cooldown,
      skill4MaxCooldown: this.skill4MaxCd,
      heavyCooldown: this.heavyCooldown,
      heavyMaxCooldown: this.heavyMaxCd,
      activeWeaponId: this.weapon.id,
      activeWeaponName: this.weapon.name,
      activeWeaponCategory: this.weapon.category,
      activeWeaponRmbName: this.getWeaponRmbLabel(this.weapon),
      activeWeaponIsRanged: !!this.weapon.isRanged,
      autoAimEnabled: this.rangedAutoAim,
      cursorHidden: this.cursorHidden,
      lockedTargetScreen,
      muted: this.audio.isMuted(),
      bannerText: this.bannerText,
      bannerSubtext: this.bannerSubtext,
      bannerTone: this.bannerTone,
      bannerAlpha: this.bannerTimer > 0 ? Math.min(1, this.bannerTimer * 1.4) : 0,
      combatLogEvent: this.combatLogEvent,
      playerHitFlash: this.playerHitFlash,
      lowHpVignette: this.hp / Math.max(1, this.stats.maxHp) < 0.28 ? 0.62 : 0,
      cinematicBars: this.cinematicBars,
      damageNumbers: projected,
      notifications: this.notifications.map((n) => ({ ...n })),
      playerX: this.playerPos.x,
      playerZ: this.playerPos.z,
      playerYaw: this.playerYaw,
      currentZoneId: currentZone.id,
      currentZoneDef: currentZone,
      visitedZoneIds: Array.from(this.visitedZoneIds),
      doorPrompt,
      zoneFadeAlpha: this.zoneFadeAlpha,
      minimapDoors,
      journeyZones: this.layout.zones,
      minimapEnemies,
      minimapShrines,
      shrinesLit: this.litShrines.size,
      shrinesTotal,
      relicsClaimed: this.claimedRelics.size,
      relicsTotal,
      journeyProgress,
      isFlying: this.isFlying,
      sanctuaryScreenAlpha: this.sanctuaryScreenAlpha,
      sanctuaryScreenTitle: this.sanctuaryRitualTitle,
      sanctuaryScreenSubtitle: this.sanctuaryRitualSubtitle,
      isFortress: this.isFortress,
      cameraDist: this.camDist,
      isFirstPerson: this.camDist < 1.35 && this.mode === 'playing',
      tacticDoctrine: this.save.tactics?.doctrine ?? DEFAULT_TACTICS.doctrine,
      tacticLabel:
        ARMY_TACTICS.find((t) => t.doctrine === (this.save.tactics?.doctrine ?? DEFAULT_TACTICS.doctrine))?.name ??
        'Crimson Vanguard',
      alliesAlive: this.allies.filter((a) => a.alive).length,
      allyVeydranHpPct: (() => {
        const v = this.allies.find((a) => a.role === 'veydran');
        return v ? Math.max(0, Math.round((v.hp / Math.max(1, v.maxHp)) * 100)) : 0;
      })(),
      alliedUnits: this.allies.map((a) => ({
        id: String(a.id),
        name: a.name,
        role: a.role,
        hp: Math.max(0, Math.round(a.hp)),
        maxHp: Math.max(1, Math.round(a.maxHp)),
        alive: a.alive,
      })),
      chestsOpenedInZone: this.chests.filter((c) => c.opened).length,
      chestsTotalInZone: this.chests.length,
      trapsActiveInZone: this.traps.filter((t) => !t.destroyed).length,
      isExecutionCam: this.cinematicType === 'execution',
      isStealthed: this.stealthTimer > 0,
      isSittingOnThrone: this.isSittingOnThrone,
    });
  }

  private onKeyDown = (e: KeyboardEvent) => {
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space', 'Tab'].includes(e.code)) {
      e.preventDefault();
    }
    const wasDown = this.keys.has(e.code);
    this.keys.add(e.code);
    if (this.mode !== 'playing' || this.dialogueOpen || this.sanctuaryRitualTimer > 0) return;

    if (e.code === 'Space' && !wasDown) {
      this.triggerJump();
    } else if (e.code === 'KeyZ' && !wasDown) {
      this.triggerRoll();
    } else if (e.code === 'ShiftLeft' || e.code === 'ShiftRight' || e.code === 'AltLeft') {
      this.setSprinting(true);
    } else if (e.code === 'KeyC' && !wasDown) {
      this.setBlocking(true);
    } else if (e.code === 'KeyB' && !wasDown) {
      this.callbacks.onTacticCycled?.();
    } else if (e.code === 'KeyJ') {
      this.triggerLightAttack();
    } else if (e.code === 'KeyK') {
      this.triggerHeavyAttack();
    } else if (e.code === 'KeyR') {
      this.triggerSwitchForm();
    } else if (e.code === 'Tab') {
      if (this.weapon.isRanged) {
        this.cycleRangedTarget();
      } else {
        this.triggerSwitchForm();
      }
    } else if (e.code === 'KeyN' && !wasDown) {
      this.toggleAutoAim();
    } else if (e.code === 'Digit1' || e.code === 'KeyF') {
      this.triggerFormSkill1();
    } else if (e.code === 'Digit2' || e.code === 'KeyT') {
      this.triggerFormSkill2();
    } else if (e.code === 'Digit3' || e.code === 'KeyY') {
      this.triggerFormSkill3();
    } else if (e.code === 'Digit4' || e.code === 'KeyU') {
      this.triggerFormSkill4();
    } else if (e.code === 'KeyV') {
      this.triggerExecuteOrHarvest();
    } else if (e.code === 'KeyG') {
      this.triggerApocalypse();
    } else if (e.code === 'KeyX') {
      this.triggerFlask();
    } else if (e.code === 'KeyH' && !wasDown) {
      this.toggleCursorVisibility();
    }
  };

  private onKeyUp = (e: KeyboardEvent) => {
    this.keys.delete(e.code);
    if (
      (e.code === 'ShiftLeft' || e.code === 'ShiftRight' || e.code === 'AltLeft') &&
      !this.keys.has('ShiftLeft') &&
      !this.keys.has('ShiftRight') &&
      !this.keys.has('AltLeft')
    ) {
      this.setSprinting(false);
    }
    if (e.code === 'KeyC' && !this.keys.has('KeyC')) {
      this.setBlocking(false);
    }
  };

  private onPointerDown = (e: PointerEvent) => {
    if (this.mode !== 'playing' || this.dialogueOpen || this.overlayOpen || this.sanctuaryRitualTimer > 0) return;
    if (e.button === 0) {
      this.draggingCamera = true;
      this.lastPointerX = e.clientX;
      this.lastPointerY = e.clientY;
      this.triggerLightAttack();
    } else if (e.button === 2) {
      this.triggerHeavyAttack();
    }
  };

  private onPointerMove = (e: PointerEvent) => {
    if (this.mode !== 'playing' || this.dialogueOpen || this.overlayOpen) return;
    const rect = this.renderer.domElement.getBoundingClientRect();
    if (rect.width > 0 && rect.height > 0) {
      this.cursorNormX = THREE.MathUtils.clamp(((e.clientX - rect.left) / rect.width) * 2 - 1, -1, 1);
      this.cursorNormY = THREE.MathUtils.clamp(((e.clientY - rect.top) / rect.height) * 2 - 1, -1, 1);
      this.cursorActive = true;
    }
    if (document.pointerLockElement === this.renderer.domElement) {
      this.camYaw -= e.movementX * 0.0042;
      this.camPitch = THREE.MathUtils.clamp(this.camPitch + e.movementY * 0.0034, -0.55, 1.38);
      return;
    }
    // Integrated cursor mode: when hidden [H], moving the mouse directly turns camera smoothly without holding LMB!
    if (this.cursorHidden) {
      if (this.lastPointerX < 0 || this.lastPointerY < 0) {
        this.lastPointerX = e.clientX;
        this.lastPointerY = e.clientY;
        return;
      }
      const dx = e.clientX - this.lastPointerX;
      const dy = e.clientY - this.lastPointerY;
      this.lastPointerX = e.clientX;
      this.lastPointerY = e.clientY;
      this.camYaw -= dx * 0.0052;
      this.camPitch = THREE.MathUtils.clamp(this.camPitch + dy * 0.0038, -0.55, 1.38);
      return;
    }
    if (!this.draggingCamera) return;
    const dx = e.clientX - this.lastPointerX;
    const dy = e.clientY - this.lastPointerY;
    this.lastPointerX = e.clientX;
    this.lastPointerY = e.clientY;
    this.camYaw -= dx * 0.005;
    this.camPitch = THREE.MathUtils.clamp(this.camPitch + dy * 0.004, -0.55, 1.38);
  };

  private onPointerUp = () => {
    this.draggingCamera = false;
  };

  private onWheel = (e: WheelEvent) => {
    if (this.mode !== 'playing' || this.dialogueOpen) return;
    e.preventDefault();
    const delta = e.deltaY * 0.011;
    this.camDistTarget = THREE.MathUtils.clamp(this.camDistTarget + delta, 0.25, 24.0);
  };

  private onContextMenu = (e: MouseEvent) => {
    if (this.mode === 'playing') e.preventDefault();
  };

  private onResize = () => {
    const w = this.container.clientWidth || window.innerWidth;
    const h = this.container.clientHeight || window.innerHeight;
    this.camera.aspect = w / Math.max(1, h);
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
    if (this.composer) this.composer.setSize(w, h);
    if (this.bloomPass) this.bloomPass.resolution.set(Math.max(1, w / 2), Math.max(1, h / 2));
  };

  private attachZoneGraphicsEnhancements(
    biomeId: RegionId | 'fortress',
    arenaRadius: number,
    isSanctum: boolean,
  ): void {
    if (this.gfxDecorGroup) {
      this.scene.remove(this.gfxDecorGroup);
      this.gfxDecorGroup = null;
    }
    this.volumetricShafts = null;
    this.flameSprites = [];
    this.parallaxRing = null;

    const grp = new THREE.Group();
    grp.name = 'zone_graphics_enhancements';
    const preset = getBiomeGradePreset(biomeId);

    // Update Color Grading ShaderPass uniforms for biome identity
    if (this.colorGradePass) {
      const u = this.colorGradePass.uniforms;
      (u.uTint.value as THREE.Vector3).set(...preset.tint);
      (u.uShadowTint.value as THREE.Vector3).set(...preset.shadow);
      (u.uHighlightTint.value as THREE.Vector3).set(...preset.highlight);
    }

    // 1. Baked radial lightmap overlay (via uv2)
    grp.add(buildBakedLightmapOverlay(Math.max(18, arenaRadius * 0.92), 0.032));

    // 2. Parallax horizon silhouette ring inside sky dome
    this.parallaxRing = buildParallaxHorizonRing(biomeId, this.maxAnisotropy, 128);
    grp.add(this.parallaxRing);

    // 3. Procedural InstancedMesh alpha-cutout foliage tufts
    if (biomeId !== 'fortress') {
      grp.add(buildInstancedCutoutFoliage(biomeId, this.maxAnisotropy, Math.max(16, arenaRadius * 0.85), 32));
    }

    // 4. Volumetric light shafts (additive GLSL ray cones)
    const shaftPositions = isSanctum
      ? [
          { x: 0, y: 12, z: 0, radiusTop: 3.2, radiusBot: 9.5, height: 26 },
          { x: -12, y: 11, z: -10, radiusTop: 2.0, radiusBot: 6.2, height: 22, rotZ: 0.16 },
          { x: 12, y: 11, z: -10, radiusTop: 2.0, radiusBot: 6.2, height: 22, rotZ: -0.16 },
        ]
      : [
          { x: 0, y: 11, z: -18, radiusTop: 2.6, radiusBot: 7.4, height: 24, rotX: 0.12 },
          { x: -16, y: 11, z: 2, radiusTop: 1.8, radiusBot: 5.5, height: 22, rotZ: 0.18 },
          { x: 16, y: 11, z: 2, radiusTop: 1.8, radiusBot: 5.5, height: 22, rotZ: -0.18 },
        ];
    this.volumetricShafts = buildVolumetricLightShafts(preset.shaftColor, shaftPositions);
    grp.add(this.volumetricShafts.group);

    // 5. Animated 4x4 flame sprite-sheet billboards over braziers/torches
    if (this.flames.length > 0) {
      this.arenaGroup?.updateMatrixWorld(true);
      this.flameSprites = buildAnimatedFlameSprites(this.flames, 14);
      for (const fs of this.flameSprites) {
        grp.add(fs.sprite);
      }
    }

    // 6. Real-time hardware-GPU planar reflection mirror on wet/marble/gilded floors
    if (!this.isSoftwareGl) {
      const span = Math.min(48, Math.max(24, arenaRadius * 1.1));
      const refl = buildPlanarReflectionFloor(biomeId, span, span, 0.014);
      if (refl) {
        grp.add(refl);
      }
    }

    this.gfxDecorGroup = grp;
    this.scene.add(grp);
  }

  private bindEvents(): void {
    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('keyup', this.onKeyUp);
    window.addEventListener('resize', this.onResize);
    const el = this.renderer.domElement;
    el.addEventListener('pointerdown', this.onPointerDown);
    window.addEventListener('pointermove', this.onPointerMove);
    window.addEventListener('pointerup', this.onPointerUp);
    el.addEventListener('wheel', this.onWheel, { passive: false });
    el.addEventListener('contextmenu', this.onContextMenu);
  }

  private afterDraw(cb: () => void): void {
    const gl = this.renderer.getContext() as WebGL2RenderingContext;
    const sync = gl.fenceSync?.(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      if (this.destroyed) {
        if (sync) gl.deleteSync(sync);
        return;
      }
      const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
      if (state === gl.UNSIGNALED) {
        this.frameId = window.setTimeout(poll, 5);
      } else {
        if (sync) gl.deleteSync(sync);
        this.frameId = window.setTimeout(cb, 80);
      }
    };
    this.frameId = window.setTimeout(poll, 5);
  }

  private startLoop(): void {
    const tick = () => {
      if (this.destroyed) return;
      const now = performance.now();
      const dt = Math.min(0.05, Math.max(0.001, (now - this.lastTime) / 1000));
      this.lastTime = now;

      this.stepSimulation(dt);
      if (this.composer && !this.isSoftwareGl) {
        this.composer.render();
      } else {
        this.renderer.render(this.scene, this.camera);
      }

      if (this.isSoftwareGl) {
        this.afterDraw(tick);
      } else {
        this.frameId = requestAnimationFrame(tick);
      }
    };
    tick();
  }

  public dispose(): void {
    this.destroyed = true;
    cancelAnimationFrame(this.frameId);
    clearTimeout(this.frameId);
    window.removeEventListener('keydown', this.onKeyDown);
    window.removeEventListener('keyup', this.onKeyUp);
    window.removeEventListener('resize', this.onResize);
    window.removeEventListener('pointermove', this.onPointerMove);
    window.removeEventListener('pointerup', this.onPointerUp);
    const el = this.renderer.domElement;
    el.removeEventListener('pointerdown', this.onPointerDown);
    el.removeEventListener('wheel', this.onWheel);
    el.removeEventListener('contextmenu', this.onContextMenu);
    el.removeEventListener('webglcontextlost', this.handleContextLost);
    el.removeEventListener('webglcontextrestored', this.handleContextRestored);
    this.clearEntities();
    this.audio.dispose();
    this.bloodDecalTex.dispose();
    this.renderer.dispose();
    if (el.parentElement) el.parentElement.removeChild(el);
  }
}
