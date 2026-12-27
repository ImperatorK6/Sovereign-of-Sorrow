export type GameMode =
  | 'title'
  | 'playing'
  | 'paused'
  | 'fortress'
  | 'court'
  | 'victory'
  | 'defeat'
  | 'ending_choice'
  | 'ending';

export type WeaponForm = 'sorrow' | 'destruction';

export type WeaponId =
  | 'griefbringer'
  | 'ashfangs'
  | 'ruinbreaker'
  | 'mourning_edge'
  | 'cataclysm_maul'
  | 'hollow_fists'
  | 'thronepiercer'
  | 'soul_katana'
  | 'plague_halberd'
  | 'chain_whip'
  | 'dusk_claymore'
  | 'cinder_cleaver'
  | 'seraph_rapier'
  | 'eclipse_bow'
  | 'obsidian_arbalest'
  | 'abyssal_scepter'
  | 'phantom_chakram'
  | 'ashen_handcannon'
  | 'requiem_harp'
  | 'iron_glaive'
  | 'eclipse_twinaxes'
  | 'starfall_lance'
  | 'blood_crossbow'
  | 'storm_orb'
  | 'soul_flintlock'
  | 'nightmare_claws'
  | 'seraph_fan'
  | 'blight_censer'
  | 'void_kusarigama'
  | 'spine_greatbow'
  | 'solar_javelin'
  | 'blood_scythe'
  | 'iron_tonfa'
  | 'eclipse_trident'
  | 'cinder_brazier'
  | 'astral_blades'
  | 'thorn_whip'
  | 'grave_anchor'
  | 'eclipse_halberd'
  | 'bone_shotgun'
  | 'soul_lance_rail'
  | 'ribcage_flail'
  | 'clockwork_saw'
  | 'parasite_symbiote'
  | 'organ_pipe_cannon'
  | 'prism_kaleidoscope'
  | 'swarm_urn'
  | 'astral_spellsword'
  | 'sovereign_arsenal'
  | 'eclipse_bladeswarm'
  | 'tarot_of_ash'
  | 'phantom_deck'
  | 'gilded_kunai_fan'
  | 'requiem_warbell'
  | 'astral_grimoire'
  | 'mirror_parasol'
  | 'chain_chakram_twin'
  | 'executioner_halberd';

export type RegionId =
  | 'ashen_throne'
  | 'weeping_forest'
  | 'crimson_marches'
  | 'hollow_dominion'
  | 'kingdom_of_greed'
  | 'pale_kingdom'
  | 'obsidian_depths'
  | 'imperial_citadel';

export type ZoneBossKey =
  | 'vaelor'
  | 'korrath'
  | 'vyra'
  | 'malakor'
  | 'aurex'
  | 'malthor'
  | 'seraphine'
  | 'morvath'
  | 'nyxara'
  | 'emperor';

export interface ZoneBossConfig {
  bossKey: ZoneBossKey;
  name: string;
  title: string;
  hp: number;
  damage: number;
  scale: number;
  color: number;
  accent: number;
  isFinalSanctumBoss: boolean;
  isFinalBoss?: boolean;
  phases?: string[];
}

export type RetainerId =
  | 'first_knight'
  | 'grand_vizier'
  | 'royal_magister'
  | 'blood_steward'
  | 'royal_huntress'
  | 'high_priest';

export type SkillBranch = 'sorrow' | 'destruction' | 'sovereignty';

export type AttributeKey = 'strength' | 'vitality' | 'endurance' | 'sorcery';

export type EndingId =
  | 'absolute_sovereign'
  | 'end_of_all_things'
  | 'restored_kingdom'
  | 'ash_republic'
  | 'eclipse_eternal'
  | 'crimson_hegemone';

export type MaterialId =
  | 'cinder_iron'
  | 'weeping_sap'
  | 'blood_slag'
  | 'gilded_bullion'
  | 'pale_alabaster'
  | 'void_shard'
  | 'imperial_crownite'
  | 'ashen_ember_core';

export interface MaterialDef {
  id: MaterialId;
  name: string;
  rarity: 'Common' | 'Uncommon' | 'Rare' | 'Mythic';
  accent: string;
  description: string;
  whereToFind: string;
  regions: RegionId[];
  droppedBy: string[];
  chestSources: string;
}

export type ArmyTacticDoctrine =
  | 'aggressive_vanguard'
  | 'shieldwall_phalanx'
  | 'flank_suppress'
  | 'boss_hunter'
  | 'sovereign_bastion';

export interface ArmyTacticConfig {
  doctrine: ArmyTacticDoctrine;
  formation: 'wedge' | 'line' | 'scatter';
  prioritizeRanged: boolean;
  veydranGuardSovereign: boolean;
}

export type ChoiceAlignment = 'ruin' | 'sorrow' | 'mercy' | 'tyranny';

export type EnemyKind =
  | 'thrall'
  | 'hound'
  | 'infantry'
  | 'archer'
  | 'exorcist'
  | 'knight'
  | 'berserker'
  | 'warden'
  | 'wraith'
  | 'gargoyle'
  | 'juggernaut'
  | 'assassin'
  | 'necromancer'
  | 'pyromancer'
  | 'executioner'
  | 'valkyrie'
  | 'behemoth'
  | 'spore_stalker'
  | 'plague_bearer'
  | 'slag_brute'
  | 'chain_knight'
  | 'subjugator'
  | 'iron_arbiter'
  | 'rot_monk'
  | 'penitent_templar'
  | 'mirror_stalker'
  | 'sovereign_guard'
  | 'imperial_cantor'
  | 'ash_maggot'
  | 'briar_maw'
  | 'cinder_scarab'
  | 'gilded_colossus'
  | 'seraph_moth'
  | 'void_arachnid'
  | 'imperial_manticore'
  | 'boss';

export type StageType = 'bridge' | 'courtyard' | 'sanctum';

export interface RegionStageDef {
  type: StageType;
  name: string;
  subtitle: string;
  halfWidth: number;
  halfLength: number;
  enemies: Partial<Record<Exclude<EnemyKind, 'boss'>, number>>;
}

export interface WeaponDef {
  id: WeaponId;
  name: string;
  category: string;
  style: string;
  cost: number;
  damageMult: number;
  speedMult: number;
  reach: number;
  arcAngle: number;
  sorrowGainMult: number;
  staggerMult: number;
  colorHex: string;
  description: string;
  isRanged?: boolean;
  rangedStyle?:
    | 'bow'
    | 'crossbow'
    | 'staff'
    | 'chakram'
    | 'cannon'
    | 'harp'
    | 'repeater'
    | 'orb'
    | 'pistols'
    | 'greatbow'
    | 'javelin'
    | 'flamethrower'
    | 'twinblades'
    | 'shotgun'
    | 'railgun'
    | 'organ'
    | 'prism'
    | 'swarm'
    | 'spellsword'
    | 'summon_swords'
    | 'cards';
  projectileColor?: number;
  projectileSpeed?: number;
  projectileCount?: number;
  longDescription?: string;
  rmbName?: string;
  rmbDescription?: string;
  craftMaterials?: Partial<Record<MaterialId, number>>;
  upgradeMaterial?: MaterialId;
}

export interface RetainerDef {
  id: RetainerId;
  title: string;
  name: string;
  role: string;
  upgradeLabel: string;
  maxRank: number;
  baseCost: number;
  costScale: number;
  effectPerRank: string;
  briefings: string[];
}

export interface SkillNodeDef {
  id: string;
  branch: SkillBranch;
  name: string;
  cost: number;
  tier: number;
  description: string;
  requires?: string[];
  lane?: 'left' | 'center' | 'right';
}

export interface RetainerSkillBonus {
  maxHp?: number;
  maxSorrow?: number;
  maxStamina?: number;
  baseDamagePct?: number;
  sorrowBonusPct?: number;
  critChance?: number;
  hpRegen?: number;
  harvestBonusPct?: number;
  armorReduction?: number;
  moveSpeedPct?: number;
  destructionCostPct?: number;
  flaskMax?: number;
  flaskHeal?: number;
  staminaRegenPct?: number;
  apocalypseDuration?: number;
}

export interface RetainerSkillNodeDef {
  id: string;
  retainerId: RetainerId;
  tier: 1 | 2 | 3 | 4;
  branch: 'core' | 'a' | 'b';
  name: string;
  shortStat: string;
  description: string;
  maxRank: number;
  baseCost: number;
  requires?: string[];
  bonusPerRank: RetainerSkillBonus;
}

export interface RegionWave {
  infantry: number;
  exorcist: number;
  berserker: number;
  knight: number;
}

export interface RegionDef {
  id: RegionId;
  act: number;
  actLabel: string;
  name: string;
  kingdom: string;
  subtitle: string;
  bossName: string;
  bossTitle: string;
  bossHp: number;
  bossDamage: number;
  bossScale: number;
  bossColor: number;
  bossAccent: number;
  isFinalBoss?: boolean;
  phases?: string[];
  recommendedLevel: number;
  essenceReward: number;
  fragmentName: string;
  skyColor: number;
  fogColor: number;
  fogDensity: number;
  groundBase: string;
  groundAccent: string;
  keyLightColor: number;
  keyLightIntensity: number;
  hemiSky: number;
  hemiGround: number;
  brazierColor: number;
  arenaRadius: number;
  stages: RegionStageDef[];
  waves: RegionWave[];
  mapPos: { x: number; y: number };
  description: string;
}

export interface EndingDef {
  id: EndingId;
  numeral: string;
  title: string;
  subtitle: string;
  epilogue: string;
  accent: string;
  unlockHint?: string;
}

export interface PlayerSave {
  version: number;
  level: number;
  xp: number;
  essence: number;
  skillPoints: number;
  attributePoints: number;
  attributes: Record<AttributeKey, number>;
  weapon: WeaponId;
  unlockedWeapons: WeaponId[];
  weaponUpgrades: Partial<Record<WeaponId, number>>;
  unlockedSkills: string[];
  retainerRanks: Record<RetainerId, number>;
  retainerSkillRanks?: Record<string, number>;
  retainerSkillBranches?: Partial<Record<RetainerId, 'a' | 'b'>>;
  conqueredRegions: RegionId[];
  fragments: string[];
  unlockedEndings: EndingId[];
  unlockedChronicles?: string[];
  selectedRegion: RegionId;
  lastSanctuary?: {
    regionId: RegionId;
    zoneId: string;
    shrineId: string;
    x: number;
    z: number;
    name: string;
  } | null;
  litSanctuaryIds?: string[];
  materials?: Partial<Record<MaterialId, number>>;
  openedChests?: string[];
  tactics?: ArmyTacticConfig;
  storyFlags?: string[];
  choiceAlignments?: Record<ChoiceAlignment, number>;
  totalKills: number;
  totalExecutions: number;
  newGamePlus: number;
  lastSavedAt: number;
}

export interface DerivedStats {
  maxHp: number;
  maxSorrow: number;
  maxStamina: number;
  baseDamage: number;
  sorrowBonus: number;
  destructionCost: number;
  critChance: number;
  hpRegen: number;
  harvestBonus: number;
  armorReduction: number;
  moveSpeed: number;
  apocalypseDuration: number;
  flaskMax: number;
  flaskHeal: number;
  staminaRegen: number;
}

export interface FloatingDamageNumber {
  id: number;
  x: number; // viewport %
  y: number; // viewport %
  value: string;
  tone: 'normal' | 'crit' | 'execute' | 'sorrow' | 'player' | 'burn' | 'ice' | 'shock' | 'poison';
  age: number; // 0..1
}

export type ZoneBiome = 'forest' | 'city' | 'graveyard' | 'bridge' | 'courtyard' | 'nave' | 'sanctum' | 'approach';

export interface ZoneDoorDef {
  id: string;
  side: 'north' | 'south';
  x: number;
  z: number;
  targetZoneId: string;
  targetZoneName: string;
  targetSpawn: { x: number; z: number; yaw: number };
  label: string;
  isBossGate?: boolean;
}

export interface ZoneWalkSegment {
  xMin: number;
  xMax: number;
  zMin: number; // smaller Z (north)
  zMax: number; // larger Z (south)
}

export type ZoneTrapKind =
  | 'oil_cask'
  | 'flame_grate'
  | 'spike_plate'
  | 'spore_vent'
  | 'crumbling_pillar'
  | 'vine_snare'
  | 'water_pool'
  | 'flame_fissure';

export interface ZoneTrapSpec {
  id: string;
  kind: ZoneTrapKind;
  x: number;
  z: number;
  radius: number;
  damage: number;
  cooldown: number;
}

export interface ZoneBuildingSpec {
  id: string;
  x: number;
  z: number;
  width: number;
  depth: number;
  height: number;
  kind: 'watchtower' | 'keep_house' | 'ruined_bastion' | 'mausoleum' | 'ramp_platform';
  rampSide: 'north' | 'south' | 'east' | 'west' | 'none';
  hasRooftop?: boolean;
}

export interface ZoneChestSpec {
  id: string;
  name: string;
  x: number;
  z: number;
  tier: 'iron' | 'gilded' | 'reliquary';
  essence: number;
  materials: Partial<Record<MaterialId, number>>;
}

export interface JourneyZoneDef {
  id: string;
  index: number;
  name: string;
  subtitle: string;
  zStart: number; // south bound (larger Z)
  zEnd: number;   // north bound (smaller Z)
  halfWidth: number;
  kind: ZoneBiome;
  isCircular?: boolean;
  slopePattern?: 'flat' | 'ridge' | 'terrace' | 'hill' | 'crater';
  northDoor?: ZoneDoorDef;
  southDoor?: ZoneDoorDef;
  /** Optional multi-segment walkable footprint for turning / S-curve / L-bend / forked zones */
  segments?: ZoneWalkSegment[];
  boss?: ZoneBossConfig;
}

export interface DialogueChoice {
  id: string;
  label: string;
  hint?: string;
  storyFlag?: string;
  alignment?: ChoiceAlignment;
  rewardEssence?: number;
  rewardMaterial?: MaterialId;
  responseLines: DialogueLine[];
}

export interface DialogueLine {
  speaker: string;
  speakerKey?: string;
  title: string;
  text: string;
  tone: 'sovereign' | 'retainer' | 'boss' | 'narrator';
  accent: string;
  sceneImage?: string;
  sceneEpitaph?: string;
  choices?: DialogueChoice[];
}

export interface StorySequence {
  id: string;
  heading: string;
  lines: DialogueLine[];
}

export interface ChronicleChapter {
  id: string;
  act: string;
  title: string;
  summary: string;
  quote: string;
  regionId?: RegionId;
}

export interface MinimapEntityDot {
  x: number;
  z: number;
  kind: EnemyKind;
  aggro: boolean;
}

export interface MinimapShrineDot {
  id: string;
  name: string;
  x: number;
  z: number;
  lit: boolean;
  type: 'sanctuary' | 'relic';
}

export interface MinimapDoorDot {
  id: string;
  label: string;
  targetZoneName: string;
  x: number;
  z: number;
  side: 'north' | 'south';
  isBossGate?: boolean;
}

export interface HudNotification {
  id: number;
  title: string;
  detail: string;
  tone: 'execute' | 'loot' | 'tactic' | 'trap' | 'chest' | 'gold';
  age: number;
  maxAge: number;
}

export interface HudSnapshot {
  hp: number;
  hpGhost: number;
  maxHp: number;
  sorrow: number;
  maxSorrow: number;
  stamina: number;
  staminaGhost: number;
  maxStamina: number;
  form: WeaponForm;
  isBlocking: boolean;
  isRolling: boolean;
  isSprinting: boolean;
  isAirborne?: boolean;
  isFlying?: boolean;
  parryFlash: number;
  guardBroken: boolean;
  apocalypseActive: boolean;
  apocalypseTimeLeft: number;
  apocalypseMaxTime: number;
  comboCount: number;
  comboTimer: number;
  flasks: number;
  maxFlasks: number;
  regionId: RegionId;
  stageIndex: number;
  totalStages: number;
  stageName: string;
  portalUnlocked: boolean;
  portalDistance: number;
  waveIndex: number;
  totalWaves: number;
  enemiesRemaining: number;
  bossActive: boolean;
  bossName: string;
  bossTitle: string;
  bossHp: number;
  bossHpGhost: number;
  bossMaxHp: number;
  bossPhaseIndex: number;
  bossPhaseLabel: string;
  bossIsFinal: boolean;
  bossStaggered: boolean;
  sessionEssence: number;
  sessionKills: number;
  sessionExecutions: number;
  canExecute: boolean;
  canHarvestCount: number;
  interactPrompt: string;
  drainCooldown: number;
  drainMaxCooldown: number;
  skill2Cooldown: number;
  skill2MaxCooldown: number;
  skill3Cooldown: number;
  skill3MaxCooldown: number;
  skill4Cooldown: number;
  skill4MaxCooldown: number;
  heavyCooldown: number;
  heavyMaxCooldown: number;
  activeWeaponId: WeaponId;
  activeWeaponName: string;
  activeWeaponCategory?: string;
  activeWeaponRmbName?: string;
  activeWeaponIsRanged?: boolean;
  autoAimEnabled?: boolean;
  cursorHidden?: boolean;
  lockedTargetScreen?: {
    x: number;
    y: number;
    dist: number;
    hpPct: number;
    label: string;
    isBoss: boolean;
  } | null;
  muted: boolean;
  bannerText: string;
  bannerSubtext: string;
  bannerTone: 'neutral' | 'sorrow' | 'destruction' | 'gold';
  bannerAlpha: number;
  combatLogEvent: string;
  playerHitFlash: number;
  lowHpVignette: number;
  cinematicBars: number; // 0..1
  damageNumbers: FloatingDamageNumber[];
  notifications: HudNotification[];
  // Per-Zone Map Data (each zone has its own isolated map accessed via passages/doors)
  currentZoneId: string;
  currentZoneDef: JourneyZoneDef | null;
  visitedZoneIds: string[];
  doorPrompt: string;
  zoneFadeAlpha: number;
  minimapDoors: MinimapDoorDot[];
  playerX: number;
  playerZ: number;
  playerYaw: number;
  journeyZones: JourneyZoneDef[];
  minimapEnemies: MinimapEntityDot[];
  minimapShrines: MinimapShrineDot[];
  shrinesLit: number;
  shrinesTotal: number;
  relicsClaimed: number;
  relicsTotal: number;
  journeyProgress: number; // 0..1 across zones
  sanctuaryScreenAlpha?: number;
  sanctuaryScreenTitle?: string;
  sanctuaryScreenSubtitle?: string;
  isFortress?: boolean;
  cameraDist?: number;
  isFirstPerson?: boolean;
  tacticDoctrine?: ArmyTacticDoctrine;
  tacticLabel?: string;
  alliesAlive?: number;
  allyVeydranHpPct?: number;
  alliedUnits?: Array<{
    id: string;
    name: string;
    role: 'veydran' | 'commander' | 'mage' | 'vanguard' | 'halberd' | 'arbalest';
    hp: number;
    maxHp: number;
    alive: boolean;
  }>;
  chestsOpenedInZone?: number;
  chestsTotalInZone?: number;
  trapsActiveInZone?: number;
  isExecutionCam?: boolean;
  isStealthed?: boolean;
  isSittingOnThrone?: boolean;
}

export interface BattleResult {
  regionId: RegionId;
  victory: boolean;
  kills: number;
  executions: number;
  essenceEarned: number;
  xpEarned: number;
  firstClear: boolean;
  fragmentEarned: string | null;
  leveledUp: boolean;
  levelsGained: number;
  isFinalVictory: boolean;
}
