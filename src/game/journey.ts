import { EnemyKind, JourneyZoneDef, RegionDef, RegionId, ZoneBossConfig, ZoneDoorDef, ZoneWalkSegment } from './types';

export interface JourneySpawn {
  kind: Exclude<EnemyKind, 'boss'>;
  x: number;
  z: number;
  patrolRadius?: number;
}

export interface JourneyShrineSpec {
  id: string;
  name: string;
  x: number;
  z: number;
  type: 'sanctuary' | 'relic';
  essenceBonus?: number;
}

export interface JourneyLayout {
  zones: JourneyZoneDef[];
  shrinesByZone: Record<string, JourneyShrineSpec[]>;
  spawnsByZone: Record<string, JourneySpawn[]>;
  bossesByZone: Record<string, ZoneBossConfig>;
  shrines: JourneyShrineSpec[];
  bossZoneId: string;
  bossSpawn: { x: number; z: number };
  startZoneId: string;
  startPos: { x: number; z: number };
  sanctumCenterZ: number;
  zMax: number;
  zMin: number;
}

type NonBossEnemy = Exclude<EnemyKind, 'boss'>;

/** Strictly exclusive enemy rosters — ZERO cross-kingdom overlap. */
export const KINGDOM_EXCLUSIVE_ROSTERS: Record<string, NonBossEnemy[]> = {
  ashen_throne: ['thrall', 'infantry', 'assassin', 'warden', 'ash_maggot'],
  weeping_forest: ['hound', 'archer', 'spore_stalker', 'plague_bearer', 'briar_maw'],
  crimson_marches: ['berserker', 'pyromancer', 'executioner', 'slag_brute', 'cinder_scarab'],
  hollow_dominion: ['chain_knight', 'subjugator', 'iron_arbiter', 'juggernaut', 'gilded_colossus'],
  pale_kingdom: ['rot_monk', 'exorcist', 'valkyrie', 'penitent_templar', 'seraph_moth'],
  obsidian_depths: ['wraith', 'mirror_stalker', 'necromancer', 'behemoth', 'void_arachnid'],
  imperial_citadel: ['knight', 'gargoyle', 'sovereign_guard', 'imperial_cantor', 'imperial_manticore'],
};

interface RawZoneBlueprint {
  id: string;
  name: string;
  subtitle: string;
  kind: JourneyZoneDef['kind'];
  zStart: number;
  zEnd: number;
  halfWidth: number;
  isCircular?: boolean;
  segments?: ZoneWalkSegment[];
  enemyCount: number;
  doorLabelToNext?: string;
  hasSanctuary?: boolean;
  sanctuaryName?: string;
  relicName?: string;
  relicPos?: [number, number];
  sanctuaryPos?: [number, number];
  boss?: ZoneBossConfig;
}

/**
 * Completely rebuilt kingdom layouts from scratch.
 * Every kingdom has unique zone counts, bespoke walkable geometry,
 * flanking loops, amphitheaters, S-curves, split forks, and exclusive enemies.
 */
function getKingdomBlueprints(region: RegionDef): RawZoneBlueprint[] {
  switch (region.id) {
    case 'ashen_throne':
      // Kingdom of Sorrow — 5 Rebuilt Zones (Diagonal bastion & split forum)
      return [
        {
          id: 'at_causeway',
          name: 'Cinder Causeway',
          subtitle: 'Zone I · Curved Bastion Bridge',
          kind: 'bridge',
          zStart: 60,
          zEnd: -60,
          halfWidth: 34,
          segments: [
            { xMin: -12, xMax: 12, zMin: 34, zMax: 60 },
            { xMin: -30, xMax: 8, zMin: 14, zMax: 38 },
            { xMin: -32, xMax: -10, zMin: -20, zMax: 18 },
            { xMin: -28, xMax: 16, zMin: -38, zMax: -14 },
            { xMin: -12, xMax: 12, zMin: -60, zMax: -34 },
          ],
          enemyCount: 13,
          doorLabelToNext: 'Arch to Ruined Forum',
          hasSanctuary: true,
          sanctuaryName: 'Cinder Gate Ember',
          sanctuaryPos: [0, 48],
          relicName: 'Broken Oath Blade',
          relicPos: [-22, 0],
        },
        {
          id: 'at_forum',
          name: 'The Ruined Forum',
          subtitle: 'Zone II · Hollow-Ring Market Square',
          kind: 'city',
          zStart: 58,
          zEnd: -58,
          halfWidth: 46,
          segments: [
            { xMin: -18, xMax: 18, zMin: 30, zMax: 58 },
            { xMin: -44, xMax: -14, zMin: -30, zMax: 36 },
            { xMin: 14, xMax: 44, zMin: -30, zMax: 36 },
            { xMin: -44, xMax: 44, zMin: -6, zMax: 14 },
            { xMin: -20, xMax: 20, zMin: -58, zMax: -26 },
          ],
          enemyCount: 16,
          doorLabelToNext: 'Stairs to Watchtower',
          relicName: 'Ashen Sovereign Signet',
          relicPos: [32, 16],
        },
        {
          id: 'at_watchtower',
          name: 'Shattered Watchtower',
          subtitle: 'Zone III · Stepped Terrace Ramparts',
          kind: 'courtyard',
          zStart: 56,
          zEnd: -56,
          halfWidth: 46,
          segments: [
            { xMin: -42, xMax: 14, zMin: 24, zMax: 56 },
            { xMin: -16, xMax: 44, zMin: -8, zMax: 28 },
            { xMin: -44, xMax: 16, zMin: -34, zMax: -2 },
            { xMin: -18, xMax: 18, zMin: -56, zMax: -30 },
          ],
          enemyCount: 16,
          doorLabelToNext: 'Gate to Gallery of Traitors',
          hasSanctuary: true,
          sanctuaryName: 'Watchtower Hearth',
          sanctuaryPos: [-12, 42],
          relicName: 'Vaelor’s Forged Writ',
          relicPos: [32, 10],
        },
        {
          id: 'at_gallery',
          name: 'Gallery of Traitors',
          subtitle: 'Zone IV · Twin-Wing Royal Hall',
          kind: 'nave',
          zStart: 54,
          zEnd: -54,
          halfWidth: 42,
          segments: [
            { xMin: -14, xMax: 14, zMin: -54, zMax: 54 },
            { xMin: -40, xMax: -10, zMin: 4, zMax: 28 },
            { xMin: 10, xMax: 40, zMin: -28, zMax: -4 },
          ],
          enemyCount: 15,
          doorLabelToNext: 'Doors to Ashen Throne',
          relicName: 'Weeping Crown Shard',
          relicPos: [-28, 16],
        },
        {
          id: 'sanctum',
          name: 'The Ashen Throne',
          subtitle: 'Zone V · Seat of Vaelor',
          kind: 'sanctum',
          zStart: 56,
          zEnd: -56,
          halfWidth: 56,
          isCircular: true,
          enemyCount: 0,
        },
      ];

    case 'weeping_forest':
      // Kingdom of Pestilence Border — 5 Rebuilt Zones (Twin boss chambers: Lantern Chapel & Sunken Plague Cistern)
      return [
        {
          id: 'wf_switchback',
          name: 'Mirewood Switchback',
          subtitle: 'Zone I · Winding Canopy Ravine',
          kind: 'forest',
          zStart: 64,
          zEnd: -64,
          halfWidth: 48,
          segments: [
            { xMin: -16, xMax: 22, zMin: 36, zMax: 64 },
            { xMin: 12, xMax: 46, zMin: 12, zMax: 42 },
            { xMin: -20, xMax: 44, zMin: -4, zMax: 16 },
            { xMin: -46, xMax: -12, zMin: -32, zMax: 4 },
            { xMin: -42, xMax: 14, zMin: -46, zMax: -24 },
            { xMin: -14, xMax: 14, zMin: -64, zMax: -40 },
          ],
          enemyCount: 17,
          doorLabelToNext: 'Hollow Arch to Roots',
          hasSanctuary: true,
          sanctuaryName: 'Moss-Lantern Brazier',
          sanctuaryPos: [2, 50],
          relicName: 'Blight-Root Charm',
          relicPos: [34, 26],
        },
        {
          id: 'wf_hollow',
          name: 'Split-Root Hollow',
          subtitle: 'Zone II · Dual Island Ravine',
          kind: 'forest',
          zStart: 60,
          zEnd: -60,
          halfWidth: 48,
          segments: [
            { xMin: -20, xMax: 20, zMin: 32, zMax: 60 },
            { xMin: -46, xMax: -16, zMin: -30, zMax: 38 },
            { xMin: 16, xMax: 46, zMin: -30, zMax: 38 },
            { xMin: -22, xMax: 22, zMin: -60, zMax: -24 },
          ],
          enemyCount: 18,
          doorLabelToNext: 'Fog Gate to Bell-Glade',
          relicName: 'Hunter’s Silver Bell',
          relicPos: [-32, 4],
        },
        {
          id: 'wf_glade',
          name: 'Sunken Bell-Glade',
          subtitle: 'Zone III · Circular Blight Clearing',
          kind: 'graveyard',
          zStart: 56,
          zEnd: -56,
          halfWidth: 46,
          segments: [
            { xMin: -22, xMax: 22, zMin: 26, zMax: 56 },
            { xMin: -44, xMax: 44, zMin: -26, zMax: 30 },
            { xMin: -22, xMax: 22, zMin: -56, zMax: -22 },
          ],
          enemyCount: 17,
          doorLabelToNext: 'Chapel Gate to Korrath',
          hasSanctuary: true,
          sanctuaryName: 'Pale Mist Ember',
          sanctuaryPos: [0, 44],
          relicName: 'Spore-Sealed Bottle',
          relicPos: [34, 2],
        },
        {
          id: 'wf_chapel',
          name: 'Lantern Chapel',
          subtitle: 'Zone IV · Warden Korrath’s Sanctum',
          kind: 'sanctum',
          zStart: 54,
          zEnd: -54,
          halfWidth: 54,
          isCircular: true,
          enemyCount: 0,
          doorLabelToNext: 'Cistern Stairs to Vyra',
          boss: {
            bossKey: 'korrath',
            name: 'Warden Korrath',
            title: 'Inquisitor of the Silver Stake',
            hp: Math.round(region.bossHp * 0.68),
            damage: Math.round(region.bossDamage * 0.9),
            scale: 1.36,
            color: 0x2d3a36,
            accent: 0x5ec2d4,
            isFinalSanctumBoss: false,
          },
        },
        {
          id: 'sanctum',
          name: 'Sunken Plague Cistern',
          subtitle: 'Zone V · Seat of Vyra the Blighted',
          kind: 'sanctum',
          zStart: 54,
          zEnd: -54,
          halfWidth: 54,
          isCircular: true,
          enemyCount: 0,
          boss: {
            bossKey: 'vyra',
            name: 'Vyra the Blighted',
            title: 'Sovereign of Pestilence',
            hp: region.bossHp,
            damage: region.bossDamage,
            scale: 1.46,
            color: 0x26382b,
            accent: 0x84d957,
            isFinalSanctumBoss: true,
          },
        },
      ];

    case 'crimson_marches':
      // Kingdom of Wrath — 5 Rebuilt Zones (Volcanic trenches & huge arena pit)
      return [
        {
          id: 'cm_trench',
          name: 'Basalt Trench',
          subtitle: 'Zone I · Wide Cinder Canyon',
          kind: 'forest',
          zStart: 62,
          zEnd: -62,
          halfWidth: 46,
          segments: [
            { xMin: -24, xMax: 24, zMin: 34, zMax: 62 },
            { xMin: 10, xMax: 44, zMin: 6, zMax: 40 },
            { xMin: -44, xMax: 42, zMin: -12, zMax: 12 },
            { xMin: -44, xMax: -10, zMin: -42, zMax: -6 },
            { xMin: -20, xMax: 20, zMin: -62, zMax: -36 },
          ],
          enemyCount: 16,
          doorLabelToNext: 'Causeway to Twin Calderas',
          hasSanctuary: true,
          sanctuaryName: 'Cinder Watch Fire',
          sanctuaryPos: [0, 50],
          relicName: 'Scorched Warhorn',
          relicPos: [-30, -24],
        },
        {
          id: 'cm_caldera',
          name: 'Twin-Caldera Span',
          subtitle: 'Zone II · Diamond Magma Bridge',
          kind: 'bridge',
          zStart: 58,
          zEnd: -58,
          halfWidth: 34,
          segments: [
            { xMin: -10, xMax: 10, zMin: 26, zMax: 58 },
            { xMin: -32, xMax: 32, zMin: -12, zMax: 28 },
            { xMin: -22, xMax: 22, zMin: -30, zMax: -6 },
            { xMin: -10, xMax: 10, zMin: -58, zMax: -24 },
          ],
          enemyCount: 16,
          doorLabelToNext: 'Iron Gate to Amphitheater',
          relicName: 'Lava-Forged Ring',
          relicPos: [24, 8],
        },
        {
          id: 'cm_pit',
          name: 'Blood Amphitheater',
          subtitle: 'Zone III · Colossal War-Arena',
          kind: 'courtyard',
          zStart: 60,
          zEnd: -60,
          halfWidth: 50,
          segments: [{ xMin: -46, xMax: 46, zMin: -58, zMax: 58 }],
          enemyCount: 20,
          doorLabelToNext: 'Arch to Ember Foundry',
          hasSanctuary: true,
          sanctuaryName: 'Pit Champion Brazier',
          sanctuaryPos: [0, 48],
          relicName: 'Slag Titan Jaw',
          relicPos: [-34, -4],
        },
        {
          id: 'cm_foundry',
          name: 'Ember Foundry Court',
          subtitle: 'Zone IV · Hammer-Forge Cross',
          kind: 'nave',
          zStart: 56,
          zEnd: -56,
          halfWidth: 44,
          segments: [
            { xMin: -16, xMax: 16, zMin: 16, zMax: 56 },
            { xMin: -42, xMax: 42, zMin: -18, zMax: 20 },
            { xMin: -16, xMax: 16, zMin: -56, zMax: -14 },
          ],
          enemyCount: 18,
          doorLabelToNext: 'Crucible Doors to Malakor',
          relicName: 'Furnace Heart Core',
          relicPos: [32, 0],
        },
        {
          id: 'sanctum',
          name: 'Crucible of Wrath',
          subtitle: 'Zone V · Malakor’s Burning Seat',
          kind: 'sanctum',
          zStart: 58,
          zEnd: -58,
          halfWidth: 58,
          isCircular: true,
          enemyCount: 0,
        },
      ];

    case 'hollow_dominion':
      // Kingdom of Dominion — 6 Rebuilt Zones (Gilded chain-labyrinth & parade ring)
      return [
        {
          id: 'hd_drawbridge',
          name: 'Fettered Drawbridge',
          subtitle: 'Zone I · Zigzag Suspended Span',
          kind: 'bridge',
          zStart: 56,
          zEnd: -56,
          halfWidth: 28,
          segments: [
            { xMin: -11, xMax: 11, zMin: 26, zMax: 56 },
            { xMin: -26, xMax: 12, zMin: 0, zMax: 30 },
            { xMin: -12, xMax: 26, zMin: -30, zMax: 4 },
            { xMin: -11, xMax: 11, zMin: -56, zMax: -24 },
          ],
          enemyCount: 13,
          doorLabelToNext: 'Arch to Collector’s Arcade',
          hasSanctuary: true,
          sanctuaryName: 'Chain Toll Brazier',
          sanctuaryPos: [0, 44],
        },
        {
          id: 'hd_arcade',
          name: 'Collector’s Arcade',
          subtitle: 'Zone II · L-Bend Market Keep',
          kind: 'city',
          zStart: 58,
          zEnd: -58,
          halfWidth: 46,
          segments: [
            { xMin: -42, xMax: 14, zMin: 26, zMax: 58 },
            { xMin: -44, xMax: -16, zMin: -12, zMax: 32 },
            { xMin: -42, xMax: 44, zMin: -26, zMax: -4 },
            { xMin: 16, xMax: 44, zMin: -58, zMax: -18 },
            { xMin: -14, xMax: 40, zMin: -58, zMax: -36 },
          ],
          enemyCount: 17,
          doorLabelToNext: 'Seal Door to Ledgers',
          relicName: 'Gilded Debt Ledger',
          relicPos: [-32, 12],
        },
        {
          id: 'hd_ledgers',
          name: 'Vault of Ledgers',
          subtitle: 'Zone III · Triple-Aisle Catacomb',
          kind: 'graveyard',
          zStart: 56,
          zEnd: -56,
          halfWidth: 46,
          segments: [
            { xMin: -44, xMax: -24, zMin: -40, zMax: 40 },
            { xMin: -10, xMax: 10, zMin: -56, zMax: 56 },
            { xMin: 24, xMax: 44, zMin: -40, zMax: 40 },
            { xMin: -44, xMax: 44, zMin: -10, zMax: 10 },
          ],
          enemyCount: 18,
          doorLabelToNext: 'Gate to Parade Ring',
          relicName: 'Brass Embargo Seal',
          relicPos: [34, 24],
        },
        {
          id: 'hd_ring',
          name: 'Iron Parade Ring',
          subtitle: 'Zone IV · Monumental Square Court',
          kind: 'courtyard',
          zStart: 58,
          zEnd: -58,
          halfWidth: 48,
          segments: [
            { xMin: -44, xMax: 44, zMin: 24, zMax: 58 },
            { xMin: -46, xMax: -16, zMin: -28, zMax: 30 },
            { xMin: 16, xMax: 46, zMin: -28, zMax: 30 },
            { xMin: -44, xMax: 44, zMin: -58, zMax: -24 },
          ],
          enemyCount: 18,
          doorLabelToNext: 'Doors to Court of Scales',
          hasSanctuary: true,
          sanctuaryName: 'Dominion Hearth',
          sanctuaryPos: [0, 44],
          relicName: 'Shackle Key',
          relicPos: [-32, 0],
        },
        {
          id: 'hd_scales',
          name: 'Court of Scales',
          subtitle: 'Zone V · Wide T-Hall Tribunal',
          kind: 'nave',
          zStart: 54,
          zEnd: -54,
          halfWidth: 44,
          segments: [
            { xMin: -16, xMax: 16, zMin: -8, zMax: 54 },
            { xMin: -42, xMax: 42, zMin: -34, zMax: -4 },
            { xMin: -14, xMax: 14, zMin: -54, zMax: -28 },
          ],
          enemyCount: 16,
          doorLabelToNext: 'Doors to Hall of Chains',
          relicName: 'Emperor’s Signed Order',
          relicPos: [32, -18],
        },
        {
          id: 'sanctum',
          name: 'Hall of Chains',
          subtitle: 'Zone VI · Sovereign Seat of Aurex',
          kind: 'sanctum',
          zStart: 56,
          zEnd: -56,
          halfWidth: 56,
          isCircular: true,
          enemyCount: 0,
        },
      ];

    case 'pale_kingdom':
      // Pale Kingdom of Ruin — 5 Rebuilt Zones (Radiant cracked white marble basilicas)
      return [
        {
          id: 'pk_marsh',
          name: 'Salt-Marsh Approach',
          subtitle: 'Zone I · Bleached Shore Causeway',
          kind: 'forest',
          zStart: 60,
          zEnd: -60,
          halfWidth: 44,
          segments: [
            { xMin: -36, xMax: 18, zMin: 26, zMax: 60 },
            { xMin: -14, xMax: 42, zMin: -14, zMax: 30 },
            { xMin: -42, xMax: 18, zMin: -44, zMax: -8 },
            { xMin: -18, xMax: 18, zMin: -60, zMax: -36 },
          ],
          enemyCount: 15,
          doorLabelToNext: 'Gate to Cloister Walk',
          hasSanctuary: true,
          sanctuaryName: 'Salt-Altar Fire',
          sanctuaryPos: [-8, 46],
          relicName: 'Bleached Choir Book',
          relicPos: [30, 8],
        },
        {
          id: 'pk_cloister_walk',
          name: 'Cracked Cloister Walk',
          subtitle: 'Zone II · Elevated Twin-Arch Bridge',
          kind: 'bridge',
          zStart: 58,
          zEnd: -58,
          halfWidth: 32,
          segments: [
            { xMin: -10, xMax: 10, zMin: 24, zMax: 58 },
            { xMin: -30, xMax: -8, zMin: -28, zMax: 28 },
            { xMin: 8, xMax: 30, zMin: -28, zMax: 28 },
            { xMin: -10, xMax: 10, zMin: -58, zMax: -24 },
          ],
          enemyCount: 16,
          doorLabelToNext: 'Ossuary Doors',
          relicName: 'Silver Thurible',
          relicPos: [-20, 0],
        },
        {
          id: 'pk_ossuary',
          name: 'Alabaster Ossuary',
          subtitle: 'Zone III · Vast White Necropolis',
          kind: 'graveyard',
          zStart: 58,
          zEnd: -58,
          halfWidth: 46,
          segments: [{ xMin: -44, xMax: 44, zMin: -56, zMax: 56 }],
          enemyCount: 19,
          doorLabelToNext: 'High Basilica Doors',
          hasSanctuary: true,
          sanctuaryName: 'White Reliquary Fire',
          sanctuaryPos: [0, 44],
          relicName: 'Valkyrie Plume',
          relicPos: [32, -8],
        },
        {
          id: 'pk_basilica',
          name: 'High Basilica Cross',
          subtitle: 'Zone IV · Monumental Cathedral Cross',
          kind: 'nave',
          zStart: 60,
          zEnd: -60,
          halfWidth: 48,
          segments: [
            { xMin: -16, xMax: 16, zMin: -60, zMax: 60 },
            { xMin: -46, xMax: 46, zMin: -18, zMax: 18 },
          ],
          enemyCount: 19,
          doorLabelToNext: 'Doors to Sanctum of Ash',
          relicName: 'Cracked Solar Halo',
          relicPos: [-36, 0],
        },
        {
          id: 'pk_ash_sanctum',
          name: 'Sanctum of Ash',
          subtitle: 'Zone V · Seat of Arch-Inquisitor Seraphine',
          kind: 'sanctum',
          zStart: 56,
          zEnd: -56,
          halfWidth: 56,
          isCircular: true,
          enemyCount: 0,
          doorLabelToNext: 'Bridge to Cathedral of Entropy',
          boss: {
            bossKey: 'seraphine',
            name: 'Arch-Inquisitor Seraphine',
            title: 'Voice of the Pale Crusade',
            hp: Math.round(region.bossHp * 0.72),
            damage: Math.round(region.bossDamage * 0.92),
            scale: 1.44,
            color: 0x4b4844,
            accent: 0xd8c9a8,
            isFinalSanctumBoss: false,
          },
        },
        {
          id: 'sanctum',
          name: 'Cathedral of Entropy',
          subtitle: 'Zone VI · Seat of Morvath the Entropic',
          kind: 'sanctum',
          zStart: 56,
          zEnd: -56,
          halfWidth: 56,
          isCircular: true,
          enemyCount: 0,
          boss: {
            bossKey: 'morvath',
            name: 'Morvath the Entropic',
            title: 'Demon King of Ruin',
            hp: region.bossHp,
            damage: region.bossDamage,
            scale: 1.56,
            color: 0x38333a,
            accent: 0xc2aa76,
            isFinalSanctumBoss: true,
          },
        },
      ];

    case 'obsidian_depths':
      // Kingdom of Abyss — 6 Rebuilt Zones (Inverted mirror vaults & deep glass bridges)
      return [
        {
          id: 'od_landing',
          name: 'Glass-Water Landing',
          subtitle: 'Zone I · Flooded Mirror Basin',
          kind: 'forest',
          zStart: 58,
          zEnd: -58,
          halfWidth: 46,
          segments: [
            { xMin: -34, xMax: 34, zMin: 18, zMax: 58 },
            { xMin: -44, xMax: 12, zMin: -24, zMax: 24 },
            { xMin: -14, xMax: 34, zMin: -58, zMax: -18 },
          ],
          enemyCount: 15,
          doorLabelToNext: 'Arch to Razor-Glass Bridge',
          hasSanctuary: true,
          sanctuaryName: 'Reflection Ember',
          sanctuaryPos: [0, 46],
        },
        {
          id: 'od_razor_bridge',
          name: 'Razor-Glass Bridge',
          subtitle: 'Zone II · Narrow S-Curve Span',
          kind: 'bridge',
          zStart: 62,
          zEnd: -62,
          halfWidth: 32,
          segments: [
            { xMin: -9, xMax: 9, zMin: 30, zMax: 62 },
            { xMin: -9, xMax: 28, zMin: 6, zMax: 34 },
            { xMin: 12, xMax: 30, zMin: -24, zMax: 12 },
            { xMin: -28, xMax: 28, zMin: -38, zMax: -18 },
            { xMin: -9, xMax: 9, zMin: -62, zMax: -32 },
          ],
          enemyCount: 16,
          doorLabelToNext: 'Gate to Spire District',
          relicName: 'Mirror Fragment',
          relicPos: [20, -6],
        },
        {
          id: 'od_spires',
          name: 'Inverted Spire District',
          subtitle: 'Zone III · Stepped Abyssal City',
          kind: 'city',
          zStart: 58,
          zEnd: -58,
          halfWidth: 48,
          segments: [
            { xMin: -46, xMax: 14, zMin: 24, zMax: 58 },
            { xMin: -46, xMax: -14, zMin: -12, zMax: 30 },
            { xMin: -18, xMax: 46, zMin: -20, zMax: 4 },
            { xMin: 14, xMax: 46, zMin: -44, zMax: -12 },
            { xMin: -20, xMax: 42, zMin: -58, zMax: -36 },
          ],
          enemyCount: 19,
          doorLabelToNext: 'Shard Crypt Doors',
          relicName: 'Astral Sextant',
          relicPos: [-32, 10],
        },
        {
          id: 'od_shard_crypt',
          name: 'Shard Crypt',
          subtitle: 'Zone IV · Mirrored Vault Wing',
          kind: 'graveyard',
          zStart: 56,
          zEnd: -56,
          halfWidth: 46,
          segments: [
            { xMin: -20, xMax: 20, zMin: 26, zMax: 56 },
            { xMin: -44, xMax: -12, zMin: -28, zMax: 30 },
            { xMin: 12, xMax: 44, zMin: -28, zMax: 30 },
            { xMin: -20, xMax: 20, zMin: -56, zMax: -24 },
          ],
          enemyCount: 18,
          doorLabelToNext: 'Rotunda Doors',
          hasSanctuary: true,
          sanctuaryName: 'Starlight Altar',
          sanctuaryPos: [0, 44],
          relicName: 'Obsidian Looking-Glass',
          relicPos: [30, 0],
        },
        {
          id: 'od_rotunda',
          name: 'Echoing Rotunda',
          subtitle: 'Zone V · Pre-Imperial Dome',
          kind: 'nave',
          zStart: 54,
          zEnd: -54,
          halfWidth: 46,
          segments: [
            { xMin: -42, xMax: 42, zMin: -22, zMax: 22 },
            { xMin: -18, xMax: 18, zMin: -54, zMax: 54 },
          ],
          enemyCount: 17,
          doorLabelToNext: 'Doors to Obsidian Eye',
        },
        {
          id: 'sanctum',
          name: 'Obsidian Eye',
          subtitle: 'Zone VI · Mirror Arena of Nyxara',
          kind: 'sanctum',
          zStart: 58,
          zEnd: -58,
          halfWidth: 58,
          isCircular: true,
          enemyCount: 0,
        },
      ];

    default:
      // Imperial Citadel — 7 Monumental Rebuilt Zones
      return [
        {
          id: 'ic_park',
          name: 'Eclipse Gate Park',
          subtitle: 'Zone I · Royal Twilight Approach',
          kind: 'forest',
          zStart: 60,
          zEnd: -60,
          halfWidth: 48,
          segments: [
            { xMin: -22, xMax: 22, zMin: 30, zMax: 60 },
            { xMin: -44, xMax: 44, zMin: -18, zMax: 34 },
            { xMin: -24, xMax: 24, zMin: -60, zMax: -14 },
          ],
          enemyCount: 16,
          doorLabelToNext: 'Sovereign’s Great Span',
          hasSanctuary: true,
          sanctuaryName: 'Citadel Threshold Fire',
          sanctuaryPos: [0, 48],
        },
        {
          id: 'ic_span',
          name: 'Sovereign’s Great Span',
          subtitle: 'Zone II · Colossal Royal Viaduct',
          kind: 'bridge',
          zStart: 66,
          zEnd: -66,
          halfWidth: 32,
          segments: [
            { xMin: -12, xMax: 12, zMin: 30, zMax: 66 },
            { xMin: -30, xMax: 30, zMin: -18, zMax: 34 },
            { xMin: -12, xMax: 12, zMin: -66, zMax: -14 },
          ],
          enemyCount: 18,
          doorLabelToNext: 'Inner Palace Gate',
          relicName: 'First Crown Fragment',
          relicPos: [-22, 8],
        },
        {
          id: 'ic_ring',
          name: 'Inner Palace Ring',
          subtitle: 'Zone III · Loop of Seven Pillars',
          kind: 'city',
          zStart: 60,
          zEnd: -60,
          halfWidth: 50,
          segments: [
            { xMin: -20, xMax: 20, zMin: 30, zMax: 60 },
            { xMin: -48, xMax: -16, zMin: -30, zMax: 36 },
            { xMin: 16, xMax: 48, zMin: -30, zMax: 36 },
            { xMin: -48, xMax: 48, zMin: -44, zMax: -20 },
            { xMin: -20, xMax: 20, zMin: -60, zMax: -36 },
          ],
          enemyCount: 20,
          doorLabelToNext: 'Hall of Fallen Kings',
          relicName: 'Golden Lion Seal',
          relicPos: [34, 6],
        },
        {
          id: 'ic_kings',
          name: 'Hall of Fallen Kings',
          subtitle: 'Zone IV · Royal Sarcophagi Crypt',
          kind: 'graveyard',
          zStart: 58,
          zEnd: -58,
          halfWidth: 46,
          segments: [{ xMin: -44, xMax: 44, zMin: -56, zMax: 56 }],
          enemyCount: 19,
          doorLabelToNext: 'Emperor’s Rampart',
          hasSanctuary: true,
          sanctuaryName: 'Vigil of Sovereigns',
          sanctuaryPos: [0, 44],
        },
        {
          id: 'ic_rampart',
          name: 'Emperor’s Rampart',
          subtitle: 'Zone V · Double Switchback Bastion',
          kind: 'courtyard',
          zStart: 60,
          zEnd: -60,
          halfWidth: 50,
          segments: [
            { xMin: -18, xMax: 46, zMin: 26, zMax: 60 },
            { xMin: 16, xMax: 48, zMin: -4, zMax: 32 },
            { xMin: -48, xMax: 46, zMin: -20, zMax: 4 },
            { xMin: -48, xMax: -16, zMin: -44, zMax: -14 },
            { xMin: -34, xMax: 18, zMin: -60, zMax: -38 },
          ],
          enemyCount: 20,
          doorLabelToNext: 'Solar Nave Doors',
          relicName: 'Imperial War Banner',
          relicPos: [-32, -30],
        },
        {
          id: 'ic_solar_nave',
          name: 'Solar Nave',
          subtitle: 'Zone VI · Grand Sunburst Cathedral',
          kind: 'nave',
          zStart: 60,
          zEnd: -60,
          halfWidth: 48,
          segments: [
            { xMin: -18, xMax: 18, zMin: -60, zMax: 60 },
            { xMin: -46, xMax: 46, zMin: -18, zMax: 18 },
          ],
          enemyCount: 20,
          doorLabelToNext: 'Throne of the First Sovereign',
          hasSanctuary: true,
          sanctuaryName: 'Final Eclipse Ember',
          sanctuaryPos: [0, 46],
          relicName: 'Bell of Unmaking',
          relicPos: [34, 0],
        },
        {
          id: 'sanctum',
          name: 'Imperial Throne',
          subtitle: 'Zone VII · Seat of the First Sovereign',
          kind: 'sanctum',
          zStart: 60,
          zEnd: -60,
          halfWidth: 60,
          isCircular: true,
          enemyCount: 0,
        },
      ];
  }
}

function scatterSpawnsInZone(
  zone: JourneyZoneDef,
  count: number,
  roster: NonBossEnemy[],
  seed: number,
): JourneySpawn[] {
  if (count <= 0 || !zone.segments || zone.segments.length === 0) return [];
  const spawns: JourneySpawn[] = [];
  let s = seed >>> 0;
  const rand = () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };

  const segs = zone.segments;
  const areas = segs.map((seg) => Math.max(1, (seg.xMax - seg.xMin) * (seg.zMax - seg.zMin)));
  const totalArea = areas.reduce((a, b) => a + b, 0);

  const southEntryZ = zone.zStart - 13;
  const northExitZ = zone.zEnd + 10;

  let attempts = 0;
  while (spawns.length < count && attempts < count * 45) {
    attempts++;
    let pick = rand() * totalArea;
    let seg = segs[0];
    for (let i = 0; i < segs.length; i++) {
      pick -= areas[i];
      if (pick <= 0) {
        seg = segs[i];
        break;
      }
    }
    const pad = 4.2;
    const xMin = Math.min((seg.xMin + seg.xMax) * 0.5, seg.xMin + pad);
    const xMax = Math.max((seg.xMin + seg.xMax) * 0.5, seg.xMax - pad);
    const zMin = Math.min((seg.zMin + seg.zMax) * 0.5, seg.zMin + pad);
    const zMax = Math.max((seg.zMin + seg.zMax) * 0.5, seg.zMax - pad);
    const x = xMin + rand() * (xMax - xMin);
    const z = zMin + rand() * (zMax - zMin);

    if (z > southEntryZ && Math.abs(x) < 12) continue;
    if (z < northExitZ && Math.abs(x) < 9) continue;

    const tooClose = spawns.some((other) => Math.hypot(other.x - x, other.z - z) < 5.2);
    if (tooClose) continue;

    spawns.push({
      kind: roster[spawns.length % roster.length],
      x,
      z,
    });
  }

  return spawns;
}

function getDefaultBossForRegion(region: RegionDef): ZoneBossConfig {
  switch (region.id) {
    case 'ashen_throne':
      return {
        bossKey: 'vaelor',
        name: region.bossName,
        title: region.bossTitle,
        hp: region.bossHp,
        damage: region.bossDamage,
        scale: region.bossScale,
        color: region.bossColor,
        accent: region.bossAccent,
        isFinalSanctumBoss: true,
      };
    case 'weeping_forest':
      return {
        bossKey: 'vyra',
        name: 'Vyra the Blighted',
        title: 'Sovereign of Pestilence',
        hp: region.bossHp,
        damage: region.bossDamage,
        scale: region.bossScale,
        color: region.bossColor,
        accent: region.bossAccent,
        isFinalSanctumBoss: true,
      };
    case 'crimson_marches':
      return {
        bossKey: 'malakor',
        name: region.bossName,
        title: region.bossTitle,
        hp: region.bossHp,
        damage: region.bossDamage,
        scale: region.bossScale,
        color: region.bossColor,
        accent: region.bossAccent,
        isFinalSanctumBoss: true,
      };
    case 'hollow_dominion':
      return {
        bossKey: 'aurex',
        name: region.bossName,
        title: region.bossTitle,
        hp: region.bossHp,
        damage: region.bossDamage,
        scale: region.bossScale,
        color: region.bossColor,
        accent: region.bossAccent,
        isFinalSanctumBoss: true,
      };
    case 'pale_kingdom':
      return {
        bossKey: 'morvath',
        name: 'Morvath the Entropic',
        title: 'Demon King of Ruin',
        hp: region.bossHp,
        damage: region.bossDamage,
        scale: region.bossScale,
        color: region.bossColor,
        accent: region.bossAccent,
        isFinalSanctumBoss: true,
      };
    case 'obsidian_depths':
      return {
        bossKey: 'nyxara',
        name: region.bossName,
        title: region.bossTitle,
        hp: region.bossHp,
        damage: region.bossDamage,
        scale: region.bossScale,
        color: region.bossColor,
        accent: region.bossAccent,
        isFinalSanctumBoss: true,
      };
    default:
      return {
        bossKey: 'emperor',
        name: region.bossName,
        title: region.bossTitle,
        hp: region.bossHp,
        damage: region.bossDamage,
        scale: region.bossScale,
        color: region.bossColor,
        accent: region.bossAccent,
        isFinalSanctumBoss: true,
        isFinalBoss: region.isFinalBoss,
        phases: region.phases,
      };
  }
}

export function buildJourneyLayout(region: RegionDef): JourneyLayout {
  const blueprints = getKingdomBlueprints(region);
  const roster = KINGDOM_EXCLUSIVE_ROSTERS[region.id] ?? KINGDOM_EXCLUSIVE_ROSTERS.ashen_throne;
  const lvl = region.recommendedLevel;
  const fallbackBoss = getDefaultBossForRegion(region);

  const zones: JourneyZoneDef[] = blueprints.map((bp, index) => {
    const resolvedBoss = bp.boss ?? (bp.kind === 'sanctum' ? fallbackBoss : undefined);
    return {
      id: bp.id,
      index,
      name: bp.name,
      subtitle: bp.subtitle,
      zStart: bp.zStart,
      zEnd: bp.zEnd,
      halfWidth: bp.halfWidth,
      kind: bp.kind,
      isCircular: bp.isCircular,
      segments: bp.segments,
      boss: resolvedBoss,
    };
  });

  const bossesByZone: Record<string, ZoneBossConfig> = {};
  zones.forEach((z) => {
    if (z.boss) bossesByZone[z.id] = z.boss;
  });

  for (let i = 0; i < zones.length - 1; i++) {
    const cur = zones[i];
    const next = zones[i + 1];
    const bp = blueprints[i];
    const isBossGate = next.kind === 'sanctum';

    const northDoor: ZoneDoorDef = {
      id: `door_${cur.id}_to_${next.id}`,
      side: 'north',
      x: 0,
      z: cur.zEnd + 2.6,
      targetZoneId: next.id,
      targetZoneName: next.name,
      targetSpawn: { x: 0, z: next.zStart - 7.5, yaw: Math.PI },
      label: bp.doorLabelToNext ?? `Passage to ${next.name}`,
      isBossGate,
    };

    const southDoor: ZoneDoorDef = {
      id: `door_${next.id}_to_${cur.id}`,
      side: 'south',
      x: 0,
      z: next.zStart - 2.6,
      targetZoneId: cur.id,
      targetZoneName: cur.name,
      targetSpawn: { x: 0, z: cur.zEnd + 7.5, yaw: 0 },
      label: `Return to ${cur.name}`,
    };

    cur.northDoor = northDoor;
    next.southDoor = southDoor;
  }

  const shrinesByZone: Record<string, JourneyShrineSpec[]> = {};
  const spawnsByZone: Record<string, JourneySpawn[]> = {};

  blueprints.forEach((bp, i) => {
    const zShrines: JourneyShrineSpec[] = [];
    if (bp.hasSanctuary && bp.sanctuaryPos) {
      zShrines.push({
        id: `shrine_${bp.id}`,
        name: bp.sanctuaryName ?? 'Sanctuary Ember',
        x: bp.sanctuaryPos[0],
        z: bp.sanctuaryPos[1],
        type: 'sanctuary',
      });
    }
    if (bp.relicName && bp.relicPos) {
      zShrines.push({
        id: `relic_${bp.id}`,
        name: bp.relicName,
        x: bp.relicPos[0],
        z: bp.relicPos[1],
        type: 'relic',
        essenceBonus: 90 + lvl * 24 + i * 16,
      });
    }
    shrinesByZone[bp.id] = zShrines;
    spawnsByZone[bp.id] = scatterSpawnsInZone(
      zones[i],
      bp.enemyCount,
      roster,
      region.id.length * 9157 + i * 1721 + bp.enemyCount * 53,
    );
  });

  const sanctumZone = zones[zones.length - 1];
  const firstZone = zones[0];
  const shrines = Object.values(shrinesByZone).flat();

  return {
    zones,
    shrinesByZone,
    spawnsByZone,
    bossesByZone,
    shrines,
    bossZoneId: sanctumZone.id,
    bossSpawn: { x: 0, z: sanctumZone.zEnd + 14 },
    startZoneId: firstZone.id,
    startPos: { x: 0, z: firstZone.zStart - 9 },
    sanctumCenterZ: 0,
    zMax: sanctumZone.zStart,
    zMin: sanctumZone.zEnd,
  };
}

export function getZoneById(zoneId: string, layout: JourneyLayout): JourneyZoneDef {
  return layout.zones.find((z) => z.id === zoneId) || layout.zones[0];
}

export function getDoorsForZone(zone: JourneyZoneDef): ZoneDoorDef[] {
  const list: ZoneDoorDef[] = [];
  if (zone.northDoor) list.push(zone.northDoor);
  if (zone.southDoor) list.push(zone.southDoor);
  return list;
}

function clampToRegularPolygon(
  x: number,
  z: number,
  sides: number,
  radius: number,
  angleOffset: number,
  pad: number,
): { x: number; z: number } {
  const apothem = radius * Math.cos(Math.PI / sides) - pad;
  let cx = x;
  let cz = z;
  for (let i = 0; i < sides; i++) {
    const midAngle = ((i + 0.5) / sides) * Math.PI * 2 + angleOffset;
    const nx = Math.cos(midAngle);
    const nz = Math.sin(midAngle);
    const d = cx * nx + cz * nz;
    if (d > apothem) {
      const push = d - apothem;
      cx -= nx * push;
      cz -= nz * push;
    }
  }
  return { x: cx, z: cz };
}

export function clampPointToZone(
  x: number,
  z: number,
  zone: JourneyZoneDef,
  pad: number,
  regionId?: RegionId,
): { x: number; z: number } {
  if (zone.isCircular || zone.kind === 'sanctum') {
    const r = zone.halfWidth;
    const wallPad = pad + 0.95; // account for solid wall thickness & player/camera radius

    if (regionId === 'hollow_dominion') {
      const wx = r * 0.94 - wallPad;
      const wz = r * 1.12 - wallPad;
      return { x: Math.max(-wx, Math.min(wx, x)), z: Math.max(-wz, Math.min(wz, z)) };
    }
    if (regionId === 'imperial_citadel') {
      const wx = r * 0.88 - wallPad;
      const wz = r * 1.18 - wallPad;
      return { x: Math.max(-wx, Math.min(wx, x)), z: Math.max(-wz, Math.min(wz, z)) };
    }
    if (regionId === 'pale_kingdom') {
      const wx = r * 1.16 - wallPad;
      const wz = r * 1.16 - wallPad;
      return { x: Math.max(-wx, Math.min(wx, x)), z: Math.max(-wz, Math.min(wz, z)) };
    }
    if (regionId === 'obsidian_depths') {
      // Rotated diamond |x| + |z| <= rad - wallPad*sqrt(2)
      const rad = r * 1.24 - wallPad * 1.42;
      const sum = Math.abs(x) + Math.abs(z);
      if (sum > rad && sum > 0.001) {
        const s = rad / sum;
        return { x: x * s, z: z * s };
      }
      return { x, z };
    }
    if (regionId === 'crimson_marches') {
      return clampToRegularPolygon(x, z, 6, r + 1.8, 0, wallPad);
    }
    if (regionId === 'ashen_throne') {
      return clampToRegularPolygon(x, z, 8, r + 1.6, Math.PI / 8, wallPad);
    }

    // weeping_forest & fallback circular sanctum
    const maxR = Math.max(4, r - wallPad);
    if (z > zone.zStart - 12 && Math.abs(x) < 8.4) {
      return {
        x: Math.max(-8.4 + pad, Math.min(8.4 - pad, x)),
        z: Math.max(-maxR, Math.min(zone.zStart - wallPad, z)),
      };
    }
    if (zone.northDoor && z < zone.zEnd + 12 && Math.abs(x) < 8.4) {
      return {
        x: Math.max(-8.4 + pad, Math.min(8.4 - pad, x)),
        z: Math.max(zone.zEnd + wallPad, Math.min(maxR, z)),
      };
    }
    const dist = Math.hypot(x, z);
    if (dist > maxR && dist > 0.001) {
      return { x: (x / dist) * maxR, z: (z / dist) * maxR };
    }
    return { x, z };
  }

  if (zone.segments && zone.segments.length > 0) {
    let bestX = x;
    let bestZ = z;
    let bestDistSq = Infinity;

    for (const seg of zone.segments) {
      const pMinX = seg.xMin + pad;
      const pMaxX = seg.xMax - pad;
      const pMinZ = seg.zMin + pad;
      const pMaxZ = seg.zMax - pad;
      const cx =
        pMinX <= pMaxX ? Math.max(pMinX, Math.min(pMaxX, x)) : (seg.xMin + seg.xMax) * 0.5;
      const cz =
        pMinZ <= pMaxZ ? Math.max(pMinZ, Math.min(pMaxZ, z)) : (seg.zMin + seg.zMax) * 0.5;
      const dx = x - cx;
      const dz = z - cz;
      const dSq = dx * dx + dz * dz;
      if (dSq < bestDistSq) {
        bestDistSq = dSq;
        bestX = cx;
        bestZ = cz;
        if (dSq < 1e-6) return { x, z };
      }
    }
    return { x: bestX, z: bestZ };
  }

  const maxX = Math.max(2, zone.halfWidth - pad);
  return {
    x: Math.max(-maxX, Math.min(maxX, x)),
    z: Math.max(zone.zEnd + pad, Math.min(zone.zStart - pad, z)),
  };
}
