import React from 'react';
import { Check, Compass, Crown, Lock, MapPin, Swords } from 'lucide-react';
import { ASSETS, DEMON_KING_LORE, REGIONS } from '../game/data';
import { PlayerSave, RegionId } from '../game/types';

export type TerritorySelectionId = RegionId | 'kingdom_of_greed';

export interface TerritoryBossInfo {
  name: string;
  title: string;
  sanctumLabel: string;
  portraitSrc: string;
  accent: string;
}

export interface TerritoryMeta {
  id: TerritorySelectionId;
  regionId?: RegionId;
  kingdomName: string;
  territoryTitle: string;
  demonKingId: string;
  rulerName: string;
  rulerTitle: string;
  accent: string;
  x: number; // SVG 0..900
  y: number; // SVG 0..560
  polygon: string;
  bosses: TerritoryBossInfo[];
  description: string;
  recommendedLevel?: number;
  fragmentName?: string;
}

/**
 * Interlocking real-geography polygons on a 900x560 canvas.
 * Adjacent kingdoms share exact frontier coordinates so borders meet seamlessly
 * along mountain ridges, rivers, chasms, and fractured coasts.
 */
export const WORLD_TERRITORIES: TerritoryMeta[] = [
  {
    id: 'imperial_citadel',
    regionId: 'imperial_citadel',
    kingdomName: 'Imperial Seat',
    territoryTitle: 'The Imperial Citadel',
    demonKingId: 'demon_emperor',
    rulerName: 'The Demon Emperor',
    rulerTitle: 'The First Sovereign',
    accent: '#e6b65c',
    x: 448,
    y: 94,
    polygon:
      'M320,74 L346,56 L372,42 L408,34 L434,44 L462,28 L496,36 L524,52 L552,48 L574,68 L570,96 L592,122 L582,148 L538,154 L492,140 L448,154 L404,142 L356,158 L312,148 L318,122 L304,96 Z',
    bosses: [
      {
        name: 'The Demon Emperor',
        title: 'The First Sovereign',
        sanctumLabel: 'Zone VII · The Imperial Sanctum',
        portraitSrc: ASSETS.enemyBoss,
        accent: '#e6b65c',
      },
    ],
    description:
      'Northernmost obsidian crownlands walled by jagged volcanic peaks, seat of the First Sovereign and final judgment of Hell.',
    recommendedLevel: 12,
    fragmentName: 'Imperial Crown Shard',
  },
  {
    id: 'crimson_marches',
    regionId: 'crimson_marches',
    kingdomName: 'Kingdom of Wrath',
    territoryTitle: 'The Crimson Marches',
    demonKingId: 'malakor',
    rulerName: 'Malakor',
    rulerTitle: 'Demon King of Wrath',
    accent: '#f0532c',
    x: 174,
    y: 160,
    polygon:
      'M54,254 L42,216 L64,182 L46,144 L72,108 L108,82 L152,72 L196,86 L244,64 L286,78 L320,74 L304,96 L318,122 L312,148 L284,184 L292,218 L272,246 L232,252 L186,238 L142,256 L96,242 Z',
    bosses: [
      {
        name: 'Malakor the Blood-Crowned',
        title: 'Demon King of Wrath',
        sanctumLabel: 'Zone V · Crucible of Wrath',
        portraitSrc: ASSETS.kingMalakor,
        accent: '#f0532c',
      },
    ],
    description:
      'Fractured northwestern basalt fjords and volcanic ashfields ruled by Malakor the Blood-Crowned and his unbroken war-legions.',
    recommendedLevel: 4,
    fragmentName: 'Shard of Wrath',
  },
  {
    id: 'hollow_dominion',
    regionId: 'hollow_dominion',
    kingdomName: 'Kingdom of Dominion',
    territoryTitle: 'The Hollow Dominion',
    demonKingId: 'aurex',
    rulerName: 'Aurex',
    rulerTitle: 'Demon King of Dominion',
    accent: '#c8a86b',
    x: 716,
    y: 152,
    polygon:
      'M574,68 L612,78 L654,66 L702,74 L748,64 L788,84 L824,106 L846,142 L834,174 L852,202 L826,232 L786,226 L742,244 L692,232 L644,248 L596,238 L586,208 L604,178 L582,148 L592,122 L570,96 Z',
    bosses: [
      {
        name: 'Aurex the Fettered',
        title: 'Sovereign of Chains',
        sanctumLabel: 'Zone VI · Hall of Chains',
        portraitSrc: ASSETS.kingAurex,
        accent: '#c8a86b',
      },
    ],
    description:
      'Northeastern iron escarpment of gilded shackles and authoritarian edicts raised by Aurex the Fettered.',
    recommendedLevel: 6,
    fragmentName: 'Gilded Fetter',
  },
  {
    id: 'ashen_throne',
    regionId: 'ashen_throne',
    kingdomName: 'Kingdom of Sorrow',
    territoryTitle: 'The Ashen Throne',
    demonKingId: 'vaelor_betrayer',
    rulerName: 'Vaelor · Sorrow Seat',
    rulerTitle: 'Betrayed Heartland',
    accent: '#b47bff',
    x: 444,
    y: 238,
    polygon:
      'M312,148 L356,158 L404,142 L448,154 L492,140 L538,154 L582,148 L604,178 L586,208 L596,238 L576,268 L590,302 L574,330 L514,334 L462,320 L412,338 L364,322 L316,336 L286,308 L294,274 L272,246 L292,218 L284,184 Z',
    bosses: [
      {
        name: 'Vaelor the Betrayer',
        title: 'Usurper-Captain of the Guard',
        sanctumLabel: 'Zone V · The Ashen Throne',
        portraitSrc: ASSETS.portraitVaelor,
        accent: '#c8382b',
      },
    ],
    description:
      'The encircled heartland capital beneath black falling ash—bordered on every side by conspirator realms and held by traitor captain Vaelor.',
    recommendedLevel: 1,
    fragmentName: 'Ashen Signet',
  },
  {
    id: 'pale_kingdom',
    regionId: 'pale_kingdom',
    kingdomName: 'Kingdom of Ruin',
    territoryTitle: 'The Pale Kingdom',
    demonKingId: 'morvath_ruin',
    rulerName: 'Seraphine & Morvath',
    rulerTitle: 'Twin Boss Realm · Ruin',
    accent: '#dcd2b4',
    x: 174,
    y: 368,
    polygon:
      'M54,254 L96,242 L142,256 L186,238 L232,252 L272,246 L294,274 L286,308 L316,336 L298,376 L314,418 L290,454 L276,488 L236,494 L194,474 L152,486 L112,462 L76,434 L58,396 L74,364 L48,328 L66,288 Z',
    bosses: [
      {
        name: 'Arch-Inquisitor Seraphine',
        title: 'Scourge of the Pale Crusade',
        sanctumLabel: 'Zone V · Sanctum of Ash',
        portraitSrc: ASSETS.portraitSeraphine,
        accent: '#e6d39c',
      },
      {
        name: 'Morvath the Entropic',
        title: 'Demon King of Ruin',
        sanctumLabel: 'Zone VI · Cathedral of Entropy',
        portraitSrc: ASSETS.kingMorvath,
        accent: '#c2aa76',
      },
    ],
    description:
      'Southwestern chalk cliffs and fractured limestone cathedrals held across two sanctums by Arch-Inquisitor Seraphine and Morvath the Entropic.',
    recommendedLevel: 8,
    fragmentName: 'Pale Halo',
  },
  {
    id: 'weeping_forest',
    regionId: 'weeping_forest',
    kingdomName: 'Kingdom of Pestilence',
    territoryTitle: 'The Weeping Forest',
    demonKingId: 'vyra_pestilence',
    rulerName: 'Korrath & Vyra',
    rulerTitle: 'Twin Boss Realm · Blight',
    accent: '#5ec2d4',
    x: 716,
    y: 312,
    polygon:
      'M596,238 L644,248 L692,232 L742,244 L786,226 L826,232 L848,262 L832,294 L856,326 L834,358 L808,376 L752,378 L696,396 L642,384 L592,396 L588,364 L574,330 L590,302 L576,268 Z',
    bosses: [
      {
        name: 'Warden Korrath',
        title: 'Inquisitor of the Silver Stake',
        sanctumLabel: 'Zone IV · Lantern Chapel',
        portraitSrc: ASSETS.portraitKorrath,
        accent: '#5ec2d4',
      },
      {
        name: 'Vyra the Blighted',
        title: 'Demon Sovereign of Pestilence',
        sanctumLabel: 'Zone V · Sunken Plague Cistern',
        portraitSrc: ASSETS.kingVyra,
        accent: '#84d957',
      },
    ],
    description:
      'Eastern mist-choked ironwood peninsula where Warden Korrath holds the Lantern Chapel above Vyra’s Sunken Plague Cistern.',
    recommendedLevel: 2,
    fragmentName: 'Tear of the Hollow',
  },
  {
    id: 'kingdom_of_greed',
    regionId: 'kingdom_of_greed',
    kingdomName: 'Kingdom of Greed',
    territoryTitle: 'The Gold Catacombs',
    demonKingId: 'malthor_greed',
    rulerName: 'Malthor the Gilded',
    rulerTitle: 'Demon King of Greed',
    accent: '#e6b84e',
    x: 712,
    y: 446,
    polygon:
      'M592,396 L642,384 L696,396 L752,378 L808,376 L832,408 L824,446 L796,478 L754,502 L706,492 L662,512 L616,494 L584,506 L582,468 L606,434 Z',
    bosses: [
      {
        name: 'Malthor the Gilded',
        title: 'Demon King of Greed',
        sanctumLabel: 'Vaults of the Blood Ledger',
        portraitSrc: ASSETS.kingMalthor,
        accent: '#e6b84e',
      },
    ],
    description:
      'Southeastern subterranean bullion peninsula ruled by Malthor the Gilded, who financed the siege steel and bribed the border captains across Hell.',
  },
  {
    id: 'obsidian_depths',
    regionId: 'obsidian_depths',
    kingdomName: 'Kingdom of Abyss',
    territoryTitle: 'The Obsidian Depths',
    demonKingId: 'nyxara',
    rulerName: 'Nyxara',
    rulerTitle: 'Demon Queen of Abyss',
    accent: '#8f6bff',
    x: 442,
    y: 426,
    polygon:
      'M316,336 L364,322 L412,338 L462,320 L514,334 L574,330 L588,364 L592,396 L606,434 L582,468 L584,506 L546,522 L504,504 L468,528 L422,516 L382,532 L344,508 L304,518 L276,488 L290,454 L314,418 L298,376 Z',
    bosses: [
      {
        name: 'Nyxara of the Mirror',
        title: 'Demon Queen of the Abyss',
        sanctumLabel: 'Zone VI · Obsidian Eye',
        portraitSrc: ASSETS.kingNyxara,
        accent: '#8f6bff',
      },
    ],
    description:
      'Southern rift-shattered coastal abyss concealing flooded mirror monoliths deeper than Hell’s foundations, guarded by Nyxara.',
    recommendedLevel: 10,
    fragmentName: 'Primordial Mirror',
  },
];

// Exact outer continental shoreline enclosing all 8 interlocking territories
const CONTINENT_COASTLINE =
  'M320,74 L346,56 L372,42 L408,34 L434,44 L462,28 L496,36 L524,52 L552,48 L574,68 L612,78 L654,66 L702,74 L748,64 L788,84 L824,106 L846,142 L834,174 L852,202 L826,232 L848,262 L832,294 L856,326 L834,358 L808,376 L832,408 L824,446 L796,478 L754,502 L706,492 L662,512 L616,494 L584,506 L546,522 L504,504 L468,528 L422,516 L382,532 L344,508 L304,518 L276,488 L236,494 L194,474 L152,486 L112,462 L76,434 L58,396 L74,364 L48,328 L66,288 L54,254 L42,216 L64,182 L46,144 L72,108 L108,82 L152,72 L196,86 L244,64 L286,78 Z';

// Offshore fractured sea islands & skerries
const COASTAL_ISLANDS = [
  'M24,116 L38,108 L46,120 L34,132 L22,126 Z',
  'M18,354 L34,344 L42,364 L26,374 Z',
  'M862,162 L878,154 L884,172 L870,182 Z',
  'M846,436 L864,428 L874,446 L856,458 L842,448 Z',
  'M352,538 L374,534 L380,546 L356,550 Z',
];

// Natural winding rivers & chasms cutting across kingdom frontiers
const CART_RIVERS = [
  // Weeping River: eastern highlands -> Sunken Bay
  'M692,232 Q672,268 634,284 Q602,302 574,330 Q624,352 678,360 Q754,356 808,376',
  // Ashflow River: Ashen Throne -> Obsidian Rift Sea
  'M444,162 Q434,218 446,272 Q458,332 436,396 Q424,458 422,516',
  // Cinder Gorge: Wrath / Pale Kingdom divide
  'M54,254 Q112,248 164,250 Q218,244 272,246',
];

// Mountain crest coordinates drawn as cartographic peak chevrons along real borders
const MOUNTAIN_PEAKS: Array<[number, number, number]> = [
  [336, 134, 1],
  [364, 144, 1.1],
  [394, 138, 1.2],
  [424, 140, 1.0],
  [474, 142, 1.15],
  [512, 138, 1.25],
  [552, 144, 1.05],
  [292, 166, 0.95],
  [284, 198, 0.9],
  [596, 168, 0.95],
  [590, 200, 0.9],
  [124, 118, 1.0],
  [152, 112, 1.1],
  [218, 112, 0.95],
  [654, 112, 1.0],
  [688, 108, 1.1],
];

// Woodland clusters for Weeping Forest
const FOREST_GLYPHS: Array<[number, number]> = [
  [644, 272],
  [660, 278],
  [768, 268],
  [784, 274],
  [796, 336],
  [776, 344],
  [634, 344],
];

const TERRITORY_ROUTES: Array<[TerritorySelectionId, TerritorySelectionId]> = [
  ['ashen_throne', 'weeping_forest'],
  ['ashen_throne', 'crimson_marches'],
  ['ashen_throne', 'hollow_dominion'],
  ['ashen_throne', 'pale_kingdom'],
  ['ashen_throne', 'obsidian_depths'],
  ['weeping_forest', 'hollow_dominion'],
  ['weeping_forest', 'kingdom_of_greed'],
  ['obsidian_depths', 'kingdom_of_greed'],
  ['crimson_marches', 'imperial_citadel'],
  ['hollow_dominion', 'imperial_citadel'],
  ['ashen_throne', 'imperial_citadel'],
  ['pale_kingdom', 'obsidian_depths'],
];

export function isRegionUnlockedInCampaign(save: PlayerSave, regionId: RegionId): boolean {
  const idx = REGIONS.findIndex((r) => r.id === regionId);
  if (idx <= 0) return true;
  if (idx === REGIONS.length - 1) {
    return REGIONS.slice(0, REGIONS.length - 1).every((r) => save.conqueredRegions.includes(r.id));
  }
  const prev = REGIONS[idx - 1];
  return save.conqueredRegions.includes(prev.id);
}

interface SevenKingdomsMapProps {
  selectedId: TerritorySelectionId;
  onSelect: (id: TerritorySelectionId) => void;
  conqueredRegions: RegionId[];
  unlockedRegions?: RegionId[];
  activeBattleRegionId?: RegionId;
  compact?: boolean;
}

export const SevenKingdomsMap: React.FC<SevenKingdomsMapProps> = ({
  selectedId,
  onSelect,
  conqueredRegions,
  unlockedRegions,
  activeBattleRegionId,
  compact = false,
}) => {
  const byId = new Map(WORLD_TERRITORIES.map((t) => [t.id, t]));

  const isUnlocked = (t: TerritoryMeta) => {
    if (!t.regionId) return true;
    if (unlockedRegions) return unlockedRegions.includes(t.regionId);
    const idx = REGIONS.findIndex((r) => r.id === t.regionId);
    if (idx <= 0) return true;
    if (idx === REGIONS.length - 1) {
      return REGIONS.slice(0, -1).every((r) => conqueredRegions.includes(r.id));
    }
    return conqueredRegions.includes(REGIONS[idx - 1].id);
  };

  return (
    <div
      className={`relative w-full overflow-hidden border border-[#c8a86b]/32 bg-[#07060b] ${
        compact ? 'min-h-[340px]' : 'min-h-[450px] sm:min-h-[510px]'
      } flex flex-col justify-between`}
    >
      {/* Muted antique parchment sea backdrop */}
      <img
        src={ASSETS.warMap}
        alt="Map of the Seven Demon Kingdoms"
        referrerPolicy="no-referrer"
        className="absolute inset-0 w-full h-full object-cover opacity-14 pointer-events-none"
      />
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(circle at 50% 48%, rgba(16,13,22,0.52) 0%, rgba(6,5,9,0.96) 100%)',
        }}
      />

      {/* Top Cartographic Header Bar */}
      <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 border-b border-white/10 bg-[#08060c]/90 text-[10px] font-mono tracking-[0.16em] text-[#b8afa2]">
        <div className="flex items-center gap-2 text-[#c8a86b] uppercase">
          <Compass className="w-3.5 h-3.5" />
          <span>Imperial Cartography · Seven Demon Kingdoms</span>
        </div>
        <div className="flex items-center gap-4 tabular-nums">
          <span>
            {conqueredRegions.length}/{REGIONS.length} REALMS SUBJUGATED
          </span>
          <span className="hidden sm:inline text-[#8d847c]">8 SOVEREIGN BORDERS</span>
        </div>
      </div>

      {/* Interactive Contiguous Geopolitical Continent Map */}
      <div className="relative z-10 flex-1 w-full">
        <svg viewBox="0 0 900 560" className="w-full h-full block select-none">
          <defs>
            <pattern id="atlasSurveyGrid" width="60" height="60" patternUnits="userSpaceOnUse">
              <path
                d="M 60 0 L 0 0 0 60"
                fill="none"
                stroke="rgba(200,168,107,0.045)"
                strokeWidth="0.7"
              />
            </pattern>
            <radialGradient id="seaVignetteGrad" cx="50%" cy="50%" r="58%">
              <stop offset="0%" stopColor="#14111c" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#050408" stopOpacity="0.92" />
            </radialGradient>
          </defs>

          {/* Sea Background, Survey Grid & Rhumb Lines */}
          <rect width="900" height="560" fill="url(#seaVignetteGrad)" />
          <rect width="900" height="560" fill="url(#atlasSurveyGrid)" />
          <g stroke="rgba(200,168,107,0.05)" strokeWidth="0.8" className="pointer-events-none">
            <line x1="80" y1="485" x2="860" y2="55" />
            <line x1="80" y1="65" x2="860" y2="495" />
            <line x1="450" y1="15" x2="450" y2="545" strokeDasharray="4 8" />
            <line x1="20" y1="280" x2="880" y2="280" strokeDasharray="4 8" />
          </g>

          {/* Sea Shelf Bathymetry Rings & Coastal Islands */}
          <g className="pointer-events-none">
            <path
              d={CONTINENT_COASTLINE}
              fill="none"
              stroke="rgba(94, 194, 212, 0.08)"
              strokeWidth="22"
              strokeLinejoin="round"
            />
            <path
              d={CONTINENT_COASTLINE}
              fill="none"
              stroke="rgba(200, 168, 107, 0.14)"
              strokeWidth="8"
              strokeLinejoin="round"
            />
            {COASTAL_ISLANDS.map((isl, idx) => (
              <path
                key={`isl-${idx}`}
                d={isl}
                fill="#16131d"
                stroke="rgba(200,168,107,0.34)"
                strokeWidth="1.1"
                strokeLinejoin="round"
              />
            ))}
          </g>

          {/* Contiguous Interlocking Kingdom Provinces */}
          {WORLD_TERRITORIES.map((t) => {
            const unlocked = isUnlocked(t);
            const conquered = !!t.regionId && conqueredRegions.includes(t.regionId);
            const selected = selectedId === t.id;
            const activeHere = !!t.regionId && activeBattleRegionId === t.regionId;
            return (
              <g
                key={t.id}
                onClick={() => onSelect(t.id)}
                className="cursor-pointer transition-opacity"
                style={{ opacity: unlocked || selected ? 1 : 0.78 }}
              >
                <path
                  d={t.polygon}
                  fill={
                    selected
                      ? `${t.accent}2e`
                      : activeHere
                      ? `${t.accent}22`
                      : conquered
                      ? 'rgba(72, 164, 184, 0.16)'
                      : unlocked
                      ? `${t.accent}16`
                      : 'rgba(20, 17, 26, 0.78)'
                  }
                  stroke="#050408"
                  strokeWidth={3.6}
                  strokeLinejoin="round"
                />
                <path
                  d={t.polygon}
                  fill="none"
                  stroke={
                    selected
                      ? t.accent
                      : activeHere
                      ? '#f0d28d'
                      : conquered
                      ? 'rgba(94, 194, 212, 0.78)'
                      : unlocked
                      ? `${t.accent}9e`
                      : 'rgba(220, 212, 198, 0.34)'
                  }
                  strokeWidth={selected || activeHere ? 2.1 : 1.25}
                  strokeLinejoin="round"
                  strokeDasharray={!t.regionId ? '6 4' : unlocked ? undefined : '5 4'}
                />
              </g>
            );
          })}

          {/* Outer Continental Shoreline Highlight */}
          <path
            d={CONTINENT_COASTLINE}
            fill="none"
            stroke="rgba(218, 184, 118, 0.48)"
            strokeWidth="1.9"
            strokeLinejoin="round"
            className="pointer-events-none"
          />

          {/* Natural Geographic Terrain: Rivers, Mountain Ranges & Ironwood Groves */}
          <g className="pointer-events-none">
            {CART_RIVERS.map((rv, idx) => (
              <path
                key={`river-${idx}`}
                d={rv}
                fill="none"
                stroke="rgba(94, 182, 206, 0.32)"
                strokeWidth="2.1"
                strokeLinecap="round"
              />
            ))}
            {MOUNTAIN_PEAKS.map(([mx, my, sc], idx) => (
              <g key={`mtn-${idx}`} transform={`translate(${mx}, ${my}) scale(${sc})`} opacity="0.65">
                <path
                  d="M-8,6 L0,-6 L8,6 M-3,2 L0,-6 L2,3"
                  fill="none"
                  stroke="#c8a86b"
                  strokeWidth="1.2"
                  strokeLinejoin="round"
                />
              </g>
            ))}
            {FOREST_GLYPHS.map(([fx, fy], idx) => (
              <g key={`tree-${idx}`} transform={`translate(${fx}, ${fy})`} opacity="0.58">
                <path
                  d="M0,-6 L-4,2 L4,2 Z M0,2 L0,5"
                  fill="rgba(94,194,212,0.22)"
                  stroke="#68c9be"
                  strokeWidth="0.9"
                  strokeLinejoin="round"
                />
              </g>
            ))}
          </g>

          {/* Subtle Royal March Roads Between Capitals */}
          <g className="pointer-events-none">
            {TERRITORY_ROUTES.map(([fromId, toId]) => {
              const a = byId.get(fromId);
              const b = byId.get(toId);
              if (!a || !b) return null;
              const bothUnlocked = isUnlocked(a) && isUnlocked(b);
              const mx = (a.x + b.x) * 0.5 + (b.y - a.y) * 0.06;
              const my = (a.y + b.y) * 0.5 - (b.x - a.x) * 0.04;
              return (
                <path
                  key={`${fromId}-${toId}`}
                  d={`M ${a.x} ${a.y} Q ${mx} ${my} ${b.x} ${b.y}`}
                  fill="none"
                  stroke={bothUnlocked ? 'rgba(214, 178, 114, 0.36)' : 'rgba(255, 255, 255, 0.11)'}
                  strokeWidth={bothUnlocked ? 1.3 : 0.85}
                  strokeDasharray={bothUnlocked ? '3 4' : '4 6'}
                  strokeLinecap="round"
                />
              );
            })}
          </g>

          {/* Sea Labels & Bottom-Left Compass Rose */}
          <g className="pointer-events-none" opacity="0.48">
            <text
              x="124"
              y="52"
              fill="#8f8579"
              fontSize="9"
              letterSpacing="0.28em"
              className="font-display italic"
            >
              SEA OF ASH
            </text>
            <text
              x="764"
              y="524"
              textAnchor="middle"
              fill="#8f8579"
              fontSize="8.5"
              letterSpacing="0.26em"
              className="font-display italic"
            >
              OBSIDIAN STRAITS
            </text>
          </g>

          <g transform="translate(52, 508)" opacity="0.62" className="pointer-events-none">
            <circle cx="0" cy="0" r="22" fill="rgba(8,7,12,0.8)" stroke="#c8a86b" strokeWidth="0.9" strokeDasharray="2 3" />
            <polygon points="0,-19 3.5,-3.5 0,-7 -3.5,-3.5" fill="#c8a86b" />
            <polygon points="0,19 3.5,3.5 0,7 -3.5,3.5" fill="#6f6659" />
            <polygon points="-19,0 -3.5,-3.5 -7,0 -3.5,3.5" fill="#6f6659" />
            <polygon points="19,0 3.5,-3.5 7,0 3.5,3.5" fill="#6f6659" />
            <text x="0" y="-25" textAnchor="middle" fill="#c8a86b" fontSize="8.5" className="font-mono">
              N
            </text>
          </g>

          {/* Capital Pins & Kingdom Cartographic Banners */}
          {WORLD_TERRITORIES.map((t) => {
            const unlocked = isUnlocked(t);
            const conquered = !!t.regionId && conqueredRegions.includes(t.regionId);
            const selected = selectedId === t.id;
            const activeHere = !!t.regionId && activeBattleRegionId === t.regionId;
            const isAuxiliary = !t.regionId;
            const hasTwinBosses = t.bosses.length > 1;
            const tagW = 148;
            const tagH = 42;
            return (
              <g
                key={`node-${t.id}`}
                transform={`translate(${t.x}, ${t.y})`}
                onClick={() => onSelect(t.id)}
                className="cursor-pointer"
              >
                {/* Capital Diamond Seal Pin */}
                <g transform="translate(0, -19)">
                  {selected && (
                    <polygon
                      points="0,-11 11,0 0,11 -11,0"
                      fill="none"
                      stroke={activeHere ? '#f0d28d' : t.accent}
                      strokeWidth="1.2"
                    />
                  )}
                  <polygon
                    points="0,-7 7,0 0,7 -7,0"
                    fill={conquered ? '#5ec2d4' : activeHere ? '#f0d28d' : t.accent}
                    stroke="#07050a"
                    strokeWidth="1.5"
                  />
                  {hasTwinBosses && (
                    <>
                      <circle cx="-11" cy="0" r="2.1" fill={t.bosses[0].accent} stroke="#07050a" strokeWidth="0.8" />
                      <circle cx="11" cy="0" r="2.1" fill={t.bosses[1].accent} stroke="#07050a" strokeWidth="0.8" />
                    </>
                  )}
                </g>

                {/* Crisp Parchment-Dark Territory Scroll Plate */}
                <rect
                  x={-tagW / 2}
                  y={-6}
                  width={tagW}
                  height={tagH}
                  rx={3}
                  fill={selected ? 'rgba(18, 14, 24, 0.96)' : 'rgba(9, 7, 13, 0.92)'}
                  stroke={
                    selected
                      ? t.accent
                      : activeHere
                      ? '#f0d28d'
                      : conquered
                      ? '#5ec2d4'
                      : unlocked
                      ? `${t.accent}88`
                      : 'rgba(255,255,255,0.2)'
                  }
                  strokeWidth={selected ? 1.6 : 1.0}
                />

                <text
                  x={-tagW / 2 + 8}
                  y={7}
                  fill={t.accent}
                  fontSize="7.6"
                  className="font-mono uppercase"
                  letterSpacing="0.06em"
                >
                  {t.kingdomName}
                </text>
                <text
                  x={tagW / 2 - 8}
                  y={7}
                  textAnchor="end"
                  fill={activeHere ? '#f0d28d' : conquered ? '#5ec2d4' : '#9e968d'}
                  fontSize="7.4"
                  className="font-mono"
                >
                  {activeHere
                    ? 'ACTIVE'
                    : conquered
                    ? 'CLEARED'
                    : isAuxiliary
                    ? 'LEDGER'
                    : unlocked
                    ? `LV ${t.recommendedLevel}`
                    : 'SEALED'}
                </text>

                <text
                  x={0}
                  y={21}
                  textAnchor="middle"
                  fill="#ece6dc"
                  fontSize="10.8"
                  fontWeight="600"
                  className="font-display"
                >
                  {t.territoryTitle}
                </text>

                <text
                  x={0}
                  y={32}
                  textAnchor="middle"
                  fill="#b8afa2"
                  fontSize="7.8"
                  className="font-mono"
                >
                  {t.rulerName}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Bottom Legend Bar */}
      <div className="relative z-10 flex flex-wrap items-center justify-between gap-3 px-4 py-2 border-t border-white/10 bg-[#08060c]/90 text-[10px] font-mono text-[#9e968d]">
        <div className="flex flex-wrap items-center gap-4">
          <span className="flex items-center gap-1.5 text-[#5ec2d4]">
            <Check className="w-3 h-3" />
            <span>Subjugated Realm</span>
          </span>
          <span className="flex items-center gap-1.5 text-[#c8382b]">
            <Swords className="w-3 h-3" />
            <span>Open Front</span>
          </span>
          <span className="flex items-center gap-1.5 text-[#e6b84e]">
            <Crown className="w-3 h-3" />
            <span>Twin/Sovereign Seat</span>
          </span>
          <span className="flex items-center gap-1.5 text-[#8d847c]">
            <Lock className="w-3 h-3" />
            <span>Sealed Frontier</span>
          </span>
        </div>
        {activeBattleRegionId && (
          <span className="flex items-center gap-1.5 text-[#f0d28d]">
            <MapPin className="w-3 h-3" />
            <span>Active March Beacon</span>
          </span>
        )}
      </div>
    </div>
  );
};

export function getDemonKingForTerritory(id: TerritorySelectionId) {
  const t = WORLD_TERRITORIES.find((w) => w.id === id) ?? WORLD_TERRITORIES[0];
  const lookupId = t.demonKingId === 'vaelor_betrayer' ? 'forsaken_sovereign' : t.demonKingId;
  return DEMON_KING_LORE.find((k) => k.id === lookupId) ?? DEMON_KING_LORE[0];
}
