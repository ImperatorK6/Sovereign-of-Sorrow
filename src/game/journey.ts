import {
  EnemyKind,
  JourneyZoneDef,
  MaterialId,
  RegionDef,
  RegionId,
  ZoneBossConfig,
  ZoneBuildingSpec,
  ZoneChestSpec,
  ZoneDoorDef,
  ZoneTrapKind,
  ZoneTrapSpec,
  ZoneWalkSegment,
} from './types';

export interface JourneySpawn {
  kind: Exclude<EnemyKind, 'boss'>;
  x: number;
  z: number;
  y?: number;
  patrolRadius?: number;
  onRooftop?: boolean;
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
  buildingsByZone: Record<string, ZoneBuildingSpec[]>;
  trapsByZone: Record<string, ZoneTrapSpec[]>;
  chestsByZone: Record<string, ZoneChestSpec[]>;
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
  kingdom_of_greed: ['gilded_colossus', 'chain_knight', 'iron_arbiter', 'executioner', 'juggernaut'],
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
      // Kingdom of Sorrow — Regional Atlas Edition (Vaelor)
      return [
        {
          id: 'at_causeway',
          name: 'The Ashen Barrens',
          subtitle: 'Zone I · Shattered Viaduct Approach',
          kind: 'bridge',
          zStart: 60,
          zEnd: -60,
          halfWidth: 36,
          segments: [
            { xMin: -12, xMax: 12, zMin: 34, zMax: 60 },
            { xMin: -30, xMax: 10, zMin: 14, zMax: 38 },
            { xMin: -32, xMax: -10, zMin: -20, zMax: 18 },
            { xMin: -28, xMax: 16, zMin: -38, zMax: -14 },
            { xMin: -12, xMax: 12, zMin: -60, zMax: -34 },
          ],
          enemyCount: 13,
          doorLabelToNext: 'Arch to Ruined Avenues',
          hasSanctuary: true,
          sanctuaryName: 'Ashen Gate Ember',
          sanctuaryPos: [0, 48],
          relicName: 'Broken Oath Blade',
          relicPos: [-22, 0],
        },
        {
          id: 'at_forum',
          name: 'The Ruined Avenues',
          subtitle: 'Zone II · Hollow-Ring Market & Bridges',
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
          doorLabelToNext: 'Stairs to Fallen Cathedrals',
          relicName: 'Ashen Sovereign Signet',
          relicPos: [32, 16],
        },
        {
          id: 'at_watchtower',
          name: 'The Fallen Cathedrals',
          subtitle: 'Zone III · Twilight Nave Terraces',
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
          doorLabelToNext: 'Gate to The Black Spire',
          hasSanctuary: true,
          sanctuaryName: 'Cathedral Hearth',
          sanctuaryPos: [-12, 42],
          relicName: 'Vaelor’s Forged Writ',
          relicPos: [32, 10],
        },
        {
          id: 'at_gallery',
          name: 'The Black Spire',
          subtitle: 'Zone IV · Obsidian Ascent & Monoliths',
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
          doorLabelToNext: 'Doors to Sorrowful Palace',
          relicName: 'Weeping Crown Shard',
          relicPos: [-28, 16],
        },
        {
          id: 'sanctum',
          name: 'The Sorrowful Palace',
          subtitle: 'Zone V · Inner Sanctum of Vaelor',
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

    case 'kingdom_of_greed':
      // Kingdom of Greed — 6 Expanded Zones (The Gold Catacombs: molten-gold bridges, mint arcade, counting nave, coin tombs, gilded spire & circular vault)
      return [
        {
          id: 'kg_causeway',
          name: 'Causeway of Bullion',
          subtitle: 'Zone I · Molten Gold Crossing',
          kind: 'bridge',
          zStart: 60,
          zEnd: -60,
          halfWidth: 38,
          segments: [
            { xMin: -12, xMax: 12, zMin: 32, zMax: 60 },
            { xMin: -30, xMax: 12, zMin: 8, zMax: 36 },
            { xMin: -30, xMax: -8, zMin: -22, zMax: 12 },
            { xMin: -28, xMax: 14, zMin: -38, zMax: -16 },
            { xMin: -12, xMax: 12, zMin: -60, zMax: -34 },
          ],
          enemyCount: 13,
          doorLabelToNext: 'Arch to The Gilded Mint',
          hasSanctuary: true,
          sanctuaryName: 'Brazier of Coin',
          sanctuaryPos: [0, 48],
          relicName: 'Stamped Debt Shard',
          relicPos: [-20, -4],
        },
        {
          id: 'kg_mint_arcade',
          name: 'The Gilded Mint',
          subtitle: 'Zone II · Twin-Foundry Market & Forges',
          kind: 'city',
          zStart: 58,
          zEnd: -58,
          halfWidth: 46,
          segments: [
            { xMin: -16, xMax: 16, zMin: 30, zMax: 58 },
            { xMin: -44, xMax: -12, zMin: -28, zMax: 34 },
            { xMin: 12, xMax: 44, zMin: -28, zMax: 34 },
            { xMin: -44, xMax: 44, zMin: -8, zMax: 12 },
            { xMin: -18, xMax: 18, zMin: -58, zMax: -24 },
          ],
          enemyCount: 16,
          doorLabelToNext: 'Gate to Hall of Tithes',
          relicName: 'Crucible Ledger Ring',
          relicPos: [30, 14],
        },
        {
          id: 'kg_hall_tithes',
          name: 'Hall of Tithes',
          subtitle: 'Zone III · Grand Counting Nave',
          kind: 'nave',
          zStart: 58,
          zEnd: -58,
          halfWidth: 44,
          segments: [
            { xMin: -14, xMax: 14, zMin: -58, zMax: 58 },
            { xMin: -40, xMax: -10, zMin: 6, zMax: 30 },
            { xMin: 10, xMax: 40, zMin: -30, zMax: -6 },
          ],
          enemyCount: 16,
          doorLabelToNext: 'Descent to Royal Coin Tombs',
          hasSanctuary: true,
          sanctuaryName: 'Midas Altar',
          sanctuaryPos: [0, 44],
          relicName: 'Sovereign Bullion Seal',
          relicPos: [28, -18],
        },
        {
          id: 'kg_ossuary_vault',
          name: 'Royal Coin Tombs',
          subtitle: 'Zone IV · Buried Mausoleum',
          kind: 'courtyard',
          zStart: 56,
          zEnd: -56,
          halfWidth: 46,
          segments: [
            { xMin: -42, xMax: 14, zMin: 22, zMax: 56 },
            { xMin: -16, xMax: 44, zMin: -10, zMax: 26 },
            { xMin: -42, xMax: 14, zMin: -34, zMax: -4 },
            { xMin: -16, xMax: 16, zMin: -56, zMax: -30 },
          ],
          enemyCount: 16,
          doorLabelToNext: 'Ascent to The Gilded Spire',
          relicName: 'Aureus Death Mask',
          relicPos: [-30, -18],
        },
        {
          id: 'kg_gilded_spire',
          name: 'The Gilded Spire',
          subtitle: 'Zone V · Treasury Colonnade',
          kind: 'nave',
          zStart: 58,
          zEnd: -58,
          halfWidth: 42,
          segments: [
            { xMin: -13, xMax: 13, zMin: 28, zMax: 58 },
            { xMin: -34, xMax: 34, zMin: 4, zMax: 32 },
            { xMin: -14, xMax: 14, zMin: -28, zMax: 8 },
            { xMin: -26, xMax: 26, zMin: -58, zMax: -24 },
          ],
          enemyCount: 16,
          doorLabelToNext: 'Vaults of the Blood Ledger',
          hasSanctuary: true,
          sanctuaryName: 'Gilded Vigil',
          sanctuaryPos: [0, 44],
        },
        {
          id: 'sanctum',
          name: 'Vaults of the Blood Ledger',
          subtitle: 'Zone VI · Malthor’s Grand Vault',
          kind: 'sanctum',
          zStart: 38,
          zEnd: -38,
          halfWidth: 34,
          isCircular: true,
          enemyCount: 4,
          boss: {
            bossKey: 'malthor',
            name: 'Malthor the Gilded',
            title: 'Demon King of Greed',
            hp: 31000,
            damage: 36,
            scale: 1.58,
            color: 0x3b2a12,
            accent: 0xe6b84e,
            isFinalSanctumBoss: true,
            isFinalBoss: false,
          },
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
  buildings: ZoneBuildingSpec[],
  seed: number,
): JourneySpawn[] {
  if (count <= 0 || !zone.segments || zone.segments.length === 0) return [];
  const spawns: JourneySpawn[] = [];
  let s = seed >>> 0;
  const rand = () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };

  // Place perched ranged/caster enemies atop climbable rooftops first!
  const rangedChoices = roster.filter((k) =>
    ['archer', 'exorcist', 'pyromancer', 'necromancer', 'imperial_cantor', 'subjugator', 'assassin', 'mirror_stalker'].includes(k),
  );
  const rooftopPick: NonBossEnemy = rangedChoices[0] || roster[1] || roster[0];
  buildings.forEach((b, idx) => {
    if (!b.hasRooftop) return;
    const guards = idx === 0 ? 2 : 1;
    for (let g = 0; g < guards && spawns.length < count; g++) {
      const ox = (g === 0 ? -0.9 : 0.9) * Math.min(1.6, b.width * 0.22);
      spawns.push({
        kind: rangedChoices[(idx + g) % Math.max(1, rangedChoices.length)] || rooftopPick,
        x: b.x + ox,
        z: b.z + (idx % 2 === 0 ? -0.4 : 0.4),
        y: b.height,
        onRooftop: true,
        patrolRadius: Math.max(1.5, Math.min(b.width, b.depth) * 0.34),
      });
    }
  });

  const segs = zone.segments;
  const areas = segs.map((seg) => Math.max(1, (seg.xMax - seg.xMin) * (seg.zMax - seg.zMin)));
  const totalArea = areas.reduce((a, b) => a + b, 0);

  const playerEntryZ = zone.zStart - 10;
  const northExitZ = zone.zEnd + 11;

  let attempts = 0;
  while (spawns.length < count && attempts < count * 55) {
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
    const pad = 4.4;
    const xMin = Math.min((seg.xMin + seg.xMax) * 0.5, seg.xMin + pad);
    const xMax = Math.max((seg.xMin + seg.xMax) * 0.5, seg.xMax - pad);
    const zMin = Math.min((seg.zMin + seg.zMax) * 0.5, seg.zMin + pad);
    const zMax = Math.max((seg.zMin + seg.zMax) * 0.5, seg.zMax - pad);
    const x = xMin + rand() * (xMax - xMin);
    const z = zMin + rand() * (zMax - zMin);

    // Keep spawn zones generous and clear (at least 26m from the south entrance spawn!)
    if (Math.hypot(x, z - playerEntryZ) < 26) continue;
    if (z > zone.zStart - 18) continue;
    if (z < northExitZ && Math.abs(x) < 11) continue;

    // Avoid embedding inside solid building core unless on top
    const insideBuilding = buildings.some(
      (b) => Math.abs(x - b.x) < b.width * 0.55 + 1.2 && Math.abs(z - b.z) < b.depth * 0.55 + 1.2,
    );
    if (insideBuilding) continue;

    const minSpacing = count >= 28 ? 3.3 : 4.2;
    const tooClose = spawns.some((other) => !other.onRooftop && Math.hypot(other.x - x, other.z - z) < minSpacing);
    if (tooClose) continue;

    spawns.push({
      kind: roster[spawns.length % roster.length],
      x,
      z,
    });
  }

  return spawns;
}

function createZoneSeededRng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function pointInsideAnySegment(x: number, z: number, segs: ZoneWalkSegment[] | undefined, pad = 2.5): boolean {
  if (!segs || segs.length === 0) return false;
  return segs.some(
    (s) => x >= s.xMin + pad && x <= s.xMax - pad && z >= s.zMin + pad && z <= s.zMax - pad,
  );
}

function generateZoneBuildings(zone: JourneyZoneDef, regionId: RegionId, seed: number): ZoneBuildingSpec[] {
  if (zone.kind === 'sanctum' || zone.kind === 'bridge') return [];
  const rand = createZoneSeededRng(seed + 4111);
  const segs = zone.segments || [];
  const out: ZoneBuildingSpec[] = [];
  const desired = zone.kind === 'city' || zone.kind === 'courtyard' || zone.kind === 'approach' ? 3 : 2;
  const bKind: ZoneBuildingSpec['kind'] =
    zone.kind === 'graveyard'
      ? 'mausoleum'
      : zone.kind === 'forest'
        ? 'watchtower'
        : zone.kind === 'city'
          ? 'keep_house'
          : 'ruined_bastion';

  let tries = 0;
  while (out.length < desired && tries < 60) {
    tries++;
    const seg = segs[tries % Math.max(1, segs.length)];
    if (!seg) break;
    const spanX = seg.xMax - seg.xMin;
    const spanZ = seg.zMax - seg.zMin;
    if (spanX < 18 || spanZ < 20) continue;

    const w = 7.4 + rand() * 2.6;
    const d = 7.4 + rand() * 2.6;
    const sideSign = out.length % 2 === 0 ? -1 : 1;
    const cx = Math.max(seg.xMin + w * 0.72 + 4, Math.min(seg.xMax - w * 0.72 - 4, sideSign * (spanX * 0.24 + 4)));
    const cz = Math.max(seg.zMin + d + 10, Math.min(seg.zMax - d - 16, (seg.zMin + seg.zMax) * 0.5 + (rand() - 0.5) * spanZ * 0.4));

    if (Math.abs(cx) < 7 && (cz > zone.zStart - 22 || cz < zone.zEnd + 16)) continue;
    if (out.some((o) => Math.hypot(o.x - cx, o.z - cz) < 18)) continue;
    if (!pointInsideAnySegment(cx, cz, segs, w * 0.65)) continue;

    const rampChoices: ZoneBuildingSpec['rampSide'][] = cx < 0 ? ['east', 'south'] : ['west', 'south'];
    const height = regionId === 'imperial_citadel' || zone.kind === 'city' ? 5.6 : 4.6;
    out.push({
      id: `bld_${zone.id}_${out.length}`,
      x: cx,
      z: cz,
      width: w,
      depth: d,
      height,
      kind: bKind,
      rampSide: rampChoices[out.length % rampChoices.length],
      hasRooftop: true,
    });
  }
  return out;
}

function generateZoneTraps(
  zone: JourneyZoneDef,
  regionId: RegionId,
  buildings: ZoneBuildingSpec[],
  seed: number,
): ZoneTrapSpec[] {
  const rand = createZoneSeededRng(seed + 7919);
  const traps: ZoneTrapSpec[] = [];
  const regionTrapPool: Record<RegionId, ZoneTrapKind[]> = {
    ashen_throne: ['oil_cask', 'flame_fissure', 'vine_snare', 'water_pool', 'spike_plate'],
    weeping_forest: ['vine_snare', 'water_pool', 'spore_vent', 'spike_plate', 'oil_cask'],
    crimson_marches: ['flame_fissure', 'flame_grate', 'oil_cask', 'crumbling_pillar'],
    hollow_dominion: ['spike_plate', 'crumbling_pillar', 'water_pool', 'oil_cask', 'flame_fissure'],
    kingdom_of_greed: ['spike_plate', 'flame_grate', 'crumbling_pillar', 'oil_cask', 'flame_fissure'],
    pale_kingdom: ['water_pool', 'crumbling_pillar', 'flame_grate', 'vine_snare', 'spike_plate'],
    obsidian_depths: ['water_pool', 'crumbling_pillar', 'spore_vent', 'vine_snare', 'oil_cask'],
    imperial_citadel: ['flame_fissure', 'flame_grate', 'spike_plate', 'crumbling_pillar', 'water_pool'],
  };
  const pool = regionTrapPool[regionId] || ['oil_cask', 'vine_snare', 'water_pool', 'flame_fissure'];

  if (zone.kind === 'sanctum' || zone.isCircular) {
    // Symmetrical boss-arena environmental hazards & pillars bosses stomp/detonate
    const ringR = Math.min(zone.halfWidth * 0.52, 26);
    const count = 6;
    for (let i = 0; i < count; i++) {
      const ang = (i / count) * Math.PI * 2 + Math.PI / 6;
      const kind = pool[i % pool.length];
      traps.push({
        id: `trap_${zone.id}_${i}`,
        kind,
        x: Math.cos(ang) * ringR,
        z: Math.sin(ang) * ringR,
        radius: kind === 'oil_cask' || kind === 'flame_grate' ? 6.8 : 5.4,
        damage: kind === 'crumbling_pillar' ? 140 : 105,
        cooldown: kind === 'oil_cask' || kind === 'crumbling_pillar' ? 999 : 9.0,
      });
    }
    return traps;
  }

  const desired = zone.kind === 'bridge' ? 4 : 6;
  const segs = zone.segments || [];
  let tries = 0;
  while (traps.length < desired && tries < 70) {
    tries++;
    const seg = segs[tries % Math.max(1, segs.length)];
    if (!seg) break;
    const x = seg.xMin + 5 + rand() * Math.max(2, seg.xMax - seg.xMin - 10);
    const z = seg.zMin + 12 + rand() * Math.max(4, seg.zMax - seg.zMin - 26);
    if (z > zone.zStart - 19) continue;
    if (buildings.some((b) => Math.abs(x - b.x) < b.width * 0.7 && Math.abs(z - b.z) < b.depth * 0.7)) continue;
    if (traps.some((t) => Math.hypot(t.x - x, t.z - z) < 12)) continue;
    const kind = pool[traps.length % pool.length];
    traps.push({
      id: `trap_${zone.id}_${traps.length}`,
      kind,
      x,
      z,
      radius: kind === 'oil_cask' || kind === 'flame_grate' ? 6.6 : 5.2,
      damage: kind === 'crumbling_pillar' ? 125 : 95,
      cooldown: kind === 'oil_cask' || kind === 'crumbling_pillar' ? 999 : 8.5,
    });
  }
  return traps;
}

function generateZoneChests(
  zone: JourneyZoneDef,
  regionId: RegionId,
  buildings: ZoneBuildingSpec[],
  seed: number,
): ZoneChestSpec[] {
  const rand = createZoneSeededRng(seed + 3137);
  const regionMats: Record<RegionId, MaterialId[]> = {
    ashen_throne: ['cinder_iron', 'blood_slag', 'gilded_bullion'],
    weeping_forest: ['weeping_sap', 'pale_alabaster', 'cinder_iron'],
    crimson_marches: ['blood_slag', 'cinder_iron', 'ashen_ember_core'],
    hollow_dominion: ['gilded_bullion', 'imperial_crownite', 'void_shard'],
    kingdom_of_greed: ['gilded_bullion', 'ashen_ember_core', 'imperial_crownite'],
    pale_kingdom: ['pale_alabaster', 'weeping_sap', 'void_shard'],
    obsidian_depths: ['void_shard', 'pale_alabaster', 'ashen_ember_core'],
    imperial_citadel: ['imperial_crownite', 'gilded_bullion', 'ashen_ember_core'],
  };
  const mats = regionMats[regionId] || ['cinder_iron', 'blood_slag'];
  const chests: ZoneChestSpec[] = [];

  if (zone.kind === 'sanctum') {
    chests.push({
      id: `chest_${zone.id}_reliquary`,
      name: 'Sanctum War Reliquary',
      x: zone.halfWidth * 0.42,
      z: -zone.halfWidth * 0.36,
      tier: 'reliquary',
      essence: 185,
      materials: { [mats[0]]: 3, ashen_ember_core: 1 },
    });
    return chests;
  }

  // Chest #1: placed atop or beside the first climbable building rooftop if present
  if (buildings.length > 0) {
    const b = buildings[0];
    chests.push({
      id: `chest_${zone.id}_roof`,
      name: 'Battlement Lockbox',
      x: b.x,
      z: b.z + b.depth * 0.12,
      tier: 'gilded',
      essence: 120,
      materials: { [mats[0]]: 2, [mats[1]]: 2 },
    });
  }

  const segs = zone.segments || [];
  let tries = 0;
  while (chests.length < 2 && tries < 40 && segs.length > 0) {
    tries++;
    const seg = segs[Math.floor(segs.length * 0.5) % segs.length];
    const side = chests.length % 2 === 0 ? 1 : -1;
    const x = Math.max(seg.xMin + 4, Math.min(seg.xMax - 4, side * ((seg.xMax - seg.xMin) * 0.32)));
    const z = Math.max(seg.zMin + 10, Math.min(seg.zMax - 20, (seg.zMin + seg.zMax) * 0.5 + (rand() - 0.5) * 14));
    if (buildings.some((b) => Math.abs(x - b.x) < b.width * 0.7 && Math.abs(z - b.z) < b.depth * 0.7)) continue;
    chests.push({
      id: `chest_${zone.id}_${chests.length}`,
      name: chests.length === 0 ? 'Iron Supply Chest' : 'Quartermaster Strongbox',
      x,
      z,
      tier: chests.length === 0 ? 'iron' : 'gilded',
      essence: 95 + chests.length * 35,
      materials: { [mats[chests.length % mats.length]]: 3, [mats[(chests.length + 1) % mats.length]]: 1 },
    });
  }
  return chests;
}

/** Smooth deterministic terrain ground Y for steep ridges, terraced climbs, or crater bowls */
export function sampleTerrainBaseY(zone: JourneyZoneDef, x: number, z: number): number {
  if (!zone || zone.id === 'fortress') {
    if (zone && zone.id === 'fortress') {
      // Raised royal keep terrace at north end (z < -18)
      if (z < -14) {
        const t = Math.max(0, Math.min(1, (-14 - z) / 14));
        return t * 1.45;
      }
      return 0;
    }
    return 0;
  }

  // Smoothly taper slopes back to 0 near north & south doors so portals sit flush
  const distSouth = Math.max(0, zone.zStart - z);
  const distNorth = Math.max(0, z - zone.zEnd);
  const doorFade = Math.min(1, Math.min(distSouth, distNorth) / 16);

  if (zone.kind === 'sanctum' || zone.isCircular) {
    // Keep boss center mostly level, gently terraced perimeter bowl
    const r = Math.hypot(x, z);
    const rim = Math.max(0, (r - zone.halfWidth * 0.56) / Math.max(8, zone.halfWidth * 0.4));
    return Math.min(2.2, rim * rim * 1.8) * doorFade;
  }

  const pat = zone.slopePattern || (
    zone.kind === 'forest' ? 'hill'
    : zone.kind === 'bridge' ? 'ridge'
    : zone.kind === 'graveyard' ? 'flat'
    : 'flat'
  );
  if (pat === 'flat') return 0;

  let h = 0;
  if (pat === 'hill') {
    h = (Math.sin(x * 0.085) * Math.cos(z * 0.055) + 0.55) * 2.1 + Math.sin((x + z) * 0.04) * 1.1;
  } else if (pat === 'ridge') {
    const mid = Math.max(0, 1 - Math.abs(z) / Math.max(20, zone.zStart * 0.8));
    h = mid * 2.4 + Math.cos(x * 0.12) * 0.45;
  } else if (pat === 'crater') {
    const radial = Math.min(1.3, Math.hypot(x * 0.7, z * 0.45) / 28);
    h = radial * 2.6 - 0.6;
  } else {
    // Stepped bastion terrace along North-South axis with smooth ramps
    const progress = (zone.zStart - z) / Math.max(20, zone.zStart - zone.zEnd);
    const terrace = Math.sin(progress * Math.PI * 2.5) * 1.5 + (progress > 0.3 && progress < 0.7 ? 1.4 : 0);
    h = terrace + Math.abs(x) * 0.032;
  }
  return Math.max(-0.9, h * doorFade);
}

/** Combined terrain + walkable climbable building ramp/rooftop Y */
export function sampleZoneElevationY(
  zone: JourneyZoneDef,
  buildings: ZoneBuildingSpec[],
  x: number,
  z: number,
  currentY = 0,
): number {
  let y = sampleTerrainBaseY(zone, x, z);

  for (const b of buildings) {
    const baseY = sampleTerrainBaseY(zone, b.x, b.z);
    const roofY = baseY + b.height;
    const hw = b.width * 0.5;
    const hd = b.depth * 0.5;

    // On building rooftop footprint (accessible once near roof height or via ramp)
    if (
      b.hasRooftop &&
      Math.abs(x - b.x) <= hw + 0.35 &&
      Math.abs(z - b.z) <= hd + 0.35 &&
      currentY >= roofY - 2.35
    ) {
      if (roofY > y) y = roofY;
    }

    // Sloped ramp attached to one side leading up cleanly from baseY -> roofY
    const rampLen = b.height * 1.85;
    const rampHalfW = 2.05;
    if (b.rampSide === 'south' && Math.abs(x - b.x) <= rampHalfW && z >= b.z + hd - 0.4 && z <= b.z + hd + rampLen) {
      const t = 1 - (z - (b.z + hd)) / rampLen;
      const ry = baseY + Math.max(0, Math.min(1, t)) * b.height;
      if (ry > y) y = ry;
    } else if (b.rampSide === 'north' && Math.abs(x - b.x) <= rampHalfW && z <= b.z - hd + 0.4 && z >= b.z - hd - rampLen) {
      const t = 1 - ((b.z - hd) - z) / rampLen;
      const ry = baseY + Math.max(0, Math.min(1, t)) * b.height;
      if (ry > y) y = ry;
    } else if (b.rampSide === 'east' && Math.abs(z - b.z) <= rampHalfW && x >= b.x + hw - 0.4 && x <= b.x + hw + rampLen) {
      const t = 1 - (x - (b.x + hw)) / rampLen;
      const ry = baseY + Math.max(0, Math.min(1, t)) * b.height;
      if (ry > y) y = ry;
    } else if (b.rampSide === 'west' && Math.abs(z - b.z) <= rampHalfW && x <= b.x - hw + 0.4 && x >= b.x - hw - rampLen) {
      const t = 1 - ((b.x - hw) - x) / rampLen;
      const ry = baseY + Math.max(0, Math.min(1, t)) * b.height;
      if (ry > y) y = ry;
    }
  }
  return y;
}

export const FORTRESS_ZONE_DEF: JourneyZoneDef = {
  id: 'fortress',
  index: 0,
  name: 'The Bastion',
  subtitle: 'Power. Order. Eternity.',
  zStart: 35,
  zEnd: -35,
  halfWidth: 70,
  kind: 'courtyard',
  slopePattern: 'flat',
  segments: [
    { xMin: -37, xMax: 37, zMin: -33, zMax: 33 },
    { xMin: 36, xMax: 50.5, zMin: -4, zMax: 4 },
    { xMin: 49, xMax: 69.5, zMin: -10.5, zMax: 10.5 },
  ],
};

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
    const isSanct = bp.kind === 'sanctum';
    const scale = isSanct ? 1.24 : 1.44; // Expand all maps & sanctums significantly!
    const resolvedBoss = bp.boss ?? (isSanct ? fallbackBoss : undefined);
    const slopeForBiome: JourneyZoneDef['slopePattern'] = isSanct
      ? 'flat'
      : bp.kind === 'forest'
      ? (index % 2 === 0 ? 'hill' : 'crater')
      : bp.kind === 'bridge'
      ? 'ridge'
      : bp.kind === 'approach'
      ? (region.id === 'crimson_marches' || region.id === 'weeping_forest' ? 'terrace' : 'flat')
      : 'flat';
    return {
      id: bp.id,
      index,
      name: bp.name,
      subtitle: bp.subtitle,
      zStart: Math.round(bp.zStart * scale),
      zEnd: Math.round(bp.zEnd * scale),
      halfWidth: Math.round(bp.halfWidth * scale),
      kind: bp.kind,
      isCircular: bp.isCircular,
      slopePattern: slopeForBiome,
      segments: bp.segments?.map((seg) => ({
        xMin: Math.round(seg.xMin * scale),
        xMax: Math.round(seg.xMax * scale),
        zMin: Math.round(seg.zMin * scale),
        zMax: Math.round(seg.zMax * scale),
      })),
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
      z: cur.zEnd + 3.2,
      targetZoneId: next.id,
      targetZoneName: next.name,
      targetSpawn: { x: 0, z: next.zStart - 9.5, yaw: Math.PI },
      label: bp.doorLabelToNext ?? `Passage to ${next.name}`,
      isBossGate,
    };

    const southDoor: ZoneDoorDef = {
      id: `door_${next.id}_to_${cur.id}`,
      side: 'south',
      x: 0,
      z: next.zStart - 3.2,
      targetZoneId: cur.id,
      targetZoneName: cur.name,
      targetSpawn: { x: 0, z: cur.zEnd + 9.5, yaw: 0 },
      label: `Return to ${cur.name}`,
    };

    cur.northDoor = northDoor;
    next.southDoor = southDoor;
  }

  const shrinesByZone: Record<string, JourneyShrineSpec[]> = {};
  const spawnsByZone: Record<string, JourneySpawn[]> = {};
  const buildingsByZone: Record<string, ZoneBuildingSpec[]> = {};
  const trapsByZone: Record<string, ZoneTrapSpec[]> = {};
  const chestsByZone: Record<string, ZoneChestSpec[]> = {};

  blueprints.forEach((bp, i) => {
    const zDef = zones[i];
    const scale = zDef.kind === 'sanctum' ? 1.24 : 1.44;
    const zShrines: JourneyShrineSpec[] = [];
    if (bp.hasSanctuary && bp.sanctuaryPos) {
      zShrines.push({
        id: `shrine_${bp.id}`,
        name: bp.sanctuaryName ?? 'Sanctuary Ember',
        x: Math.round(bp.sanctuaryPos[0] * scale),
        z: Math.round(bp.sanctuaryPos[1] * scale),
        type: 'sanctuary',
      });
    }
    if (bp.relicName && bp.relicPos) {
      zShrines.push({
        id: `relic_${bp.id}`,
        name: bp.relicName,
        x: Math.round(bp.relicPos[0] * scale),
        z: Math.round(bp.relicPos[1] * scale),
        type: 'relic',
        essenceBonus: 110 + lvl * 28 + i * 20,
      });
    }
    shrinesByZone[bp.id] = zShrines;

    const zoneSeed = region.id.length * 9157 + i * 1721 + bp.enemyCount * 53;
    const buildings = generateZoneBuildings(zDef, region.id, zoneSeed);
    buildingsByZone[bp.id] = buildings;
    trapsByZone[bp.id] = generateZoneTraps(zDef, region.id, buildings, zoneSeed);
    chestsByZone[bp.id] = generateZoneChests(zDef, region.id, buildings, zoneSeed);

    // Mass Horde Battle scaling: field zones field 25–38+ foes across vanguard, slopes, and rooftops!
    const hordeCount =
      bp.enemyCount <= 0
        ? 0
        : Math.min(40, Math.max(24, Math.round(bp.enemyCount * 1.75) + region.act));
    spawnsByZone[bp.id] = scatterSpawnsInZone(
      zDef,
      hordeCount,
      roster,
      buildings,
      zoneSeed,
    );
  });

  const sanctumZone = zones[zones.length - 1];
  const firstZone = zones[0];
  const shrines = Object.values(shrinesByZone).flat();

  return {
    zones,
    shrinesByZone,
    spawnsByZone,
    buildingsByZone,
    trapsByZone,
    chestsByZone,
    bossesByZone,
    shrines,
    bossZoneId: sanctumZone.id,
    bossSpawn: { x: 0, z: sanctumZone.zEnd + 18 },
    startZoneId: firstZone.id,
    startPos: { x: 0, z: firstZone.zStart - 10 },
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
