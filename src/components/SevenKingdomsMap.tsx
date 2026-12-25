import React from 'react';
import { Check, Compass, Crown, Lock, MapPin, Swords } from 'lucide-react';
import { ASSETS, DEMON_KING_LORE, REGIONS } from '../game/data';
import { PlayerSave, RegionId } from '../game/types';

export type TerritorySelectionId = RegionId | 'kingdom_of_greed';

export interface TerritoryMeta {
  id: TerritorySelectionId;
  regionId?: RegionId;
  kingdomName: string;
  territoryTitle: string;
  demonKingId: string;
  rulerName: string;
  rulerTitle: string;
  accent: string;
  x: number; // SVG 0..800
  y: number; // SVG 0..500
  polygon: string;
  labelOffset?: { dx: number; dy: number };
  description: string;
  recommendedLevel?: number;
  fragmentName?: string;
}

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
    x: 400,
    y: 86,
    polygon: 'M302,22 L498,22 L528,110 L452,148 L348,148 L272,110 Z',
    description:
      'Northernmost obsidian apex overlooking all seven abysses, seat of the First Sovereign and final judgment of Hell.',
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
    x: 170,
    y: 138,
    polygon: 'M36,44 L276,34 L294,116 L248,214 L84,224 L28,140 Z',
    description:
      'Volcanic ashfields and slag calderas ruled by Malakor the Blood-Crowned and his unbroken war-legions.',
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
    x: 612,
    y: 144,
    polygon: 'M514,34 L758,48 L774,158 L704,228 L536,216 L502,118 Z',
    description:
      'Austere iron fortress of gilded shackles and authoritarian edicts raised by Aurex the Fettered.',
    recommendedLevel: 6,
    fragmentName: 'Gilded Fetter',
  },
  {
    id: 'ashen_throne',
    regionId: 'ashen_throne',
    kingdomName: 'Kingdom of Sorrow',
    territoryTitle: 'The Ashen Throne',
    demonKingId: 'forsaken_sovereign',
    rulerName: 'Vaelor · Sorrow Seat',
    rulerTitle: 'Betrayed Heartland',
    accent: '#b47bff',
    x: 386,
    y: 232,
    polygon: 'M278,166 L494,166 L526,246 L464,314 L306,314 L250,244 Z',
    description:
      'Your ruined ancestral capital beneath black falling ash, held by traitor captain Vaelor since the Night of Seven Knives.',
    recommendedLevel: 1,
    fragmentName: 'Ashen Signet',
  },
  {
    id: 'pale_kingdom',
    regionId: 'pale_kingdom',
    kingdomName: 'Kingdom of Ruin',
    territoryTitle: 'The Pale Kingdom',
    demonKingId: 'morvath_ruin',
    rulerName: 'Morvath & Seraphine',
    rulerTitle: 'Ruin Front · Pale Crusade',
    accent: '#dcd2b4',
    x: 152,
    y: 320,
    polygon: 'M42,238 L244,238 L286,332 L220,422 L54,404 L24,312 Z',
    description:
      'Sanctified white-limestone cathedrals cracked by entropy, held jointly by Arch-Inquisitor Seraphine and Morvath the Entropic.',
    recommendedLevel: 8,
    fragmentName: 'Pale Halo',
  },
  {
    id: 'weeping_forest',
    regionId: 'weeping_forest',
    kingdomName: 'Kingdom of Pestilence',
    territoryTitle: 'The Weeping Forest',
    demonKingId: 'vyra_pestilence',
    rulerName: 'Vyra & Warden Korrath',
    rulerTitle: 'Pestilence Borderlands',
    accent: '#5ec2d4',
    x: 616,
    y: 298,
    polygon: 'M518,228 L718,236 L772,320 L706,408 L528,392 L494,314 Z',
    description:
      'Spore-drenched ironwoods bordering Vyra’s sunken cisterns, patrolled by Silver Stake hunter-captains and blight beasts.',
    recommendedLevel: 2,
    fragmentName: 'Tear of the Hollow',
  },
  {
    id: 'kingdom_of_greed',
    kingdomName: 'Kingdom of Greed',
    territoryTitle: 'The Gold Catacombs',
    demonKingId: 'malthor_greed',
    rulerName: 'Malthor the Gilded',
    rulerTitle: 'Demon King of Greed',
    accent: '#e6b84e',
    x: 688,
    y: 432,
    polygon: 'M556,404 L768,408 L774,478 L544,478 L524,436 Z',
    description:
      'Eastern subterranean bullion vaults of Malthor, who financed the siege steel and bribed the border captains across all seven realms.',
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
    x: 376,
    y: 410,
    polygon: 'M240,334 L506,334 L526,436 L448,482 L278,482 L220,424 Z',
    description:
      'Flooded primordial mirror monoliths deeper than Hell’s foundations, guarded by Nyxara and her glass-blade phantoms.',
    recommendedLevel: 10,
    fragmentName: 'Primordial Mirror',
  },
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
    if (!t.regionId) return true; // Auxiliary Demon King territory always inspectable
    if (unlockedRegions) return unlockedRegions.includes(t.regionId);
    // Default sequential progression
    const idx = REGIONS.findIndex((r) => r.id === t.regionId);
    if (idx <= 0) return true;
    if (idx === REGIONS.length - 1) {
      return REGIONS.slice(0, -1).every((r) => conqueredRegions.includes(r.id));
    }
    return conqueredRegions.includes(REGIONS[idx - 1].id);
  };

  return (
    <div
      className={`relative w-full overflow-hidden border border-[#c8a86b]/25 bg-[#09080d] ${
        compact ? 'min-h-[340px]' : 'min-h-[450px] sm:min-h-[500px]'
      } flex flex-col justify-between`}
    >
      {/* Dimmed background war parchment with heavy dark vignette so there is zero glare */}
      <img
        src={ASSETS.warMap}
        alt="Map of the Seven Demon Kingdoms"
        referrerPolicy="no-referrer"
        className="absolute inset-0 w-full h-full object-cover opacity-20 pointer-events-none"
      />
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(circle at 50% 48%, rgba(16,13,22,0.52) 0%, rgba(7,6,10,0.92) 100%)',
        }}
      />

      {/* Top Cartographic Header Bar */}
      <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 border-b border-white/10 bg-[#08060c]/85 text-[10px] font-mono tracking-[0.16em] text-[#b8afa2]">
        <div className="flex items-center gap-2 text-[#c8a86b] uppercase">
          <Compass className="w-3.5 h-3.5" />
          <span>Atlas of the Seven Demon Kingdoms</span>
        </div>
        <div className="flex items-center gap-4 tabular-nums">
          <span>
            {conqueredRegions.length}/{REGIONS.length} REALMS SUBJUGATED
          </span>
          <span className="hidden sm:inline text-[#8d847c]">8 SOVEREIGN TERRITORIES</span>
        </div>
      </div>

      {/* Interactive SVG Territorial Atlas */}
      <div className="relative z-10 flex-1 w-full">
        <svg viewBox="0 0 800 500" className="w-full h-full block select-none">
          <defs>
            <pattern id="atlasGrid" width="40" height="40" patternUnits="userSpaceOnUse">
              <path
                d="M 40 0 L 0 0 0 40"
                fill="none"
                stroke="rgba(200,168,107,0.06)"
                strokeWidth="0.8"
              />
            </pattern>
          </defs>

          <rect width="800" height="500" fill="url(#atlasGrid)" />

          {/* Subtle Compass Rose Bottom-Left */}
          <g transform="translate(64, 446)" opacity="0.45">
            <circle cx="0" cy="0" r="24" fill="none" stroke="#c8a86b" strokeWidth="0.8" strokeDasharray="2 3" />
            <polygon points="0,-22 4,-4 0,-8 -4,-4" fill="#c8a86b" />
            <polygon points="0,22 4,4 0,8 -4,4" fill="#6f6659" />
            <polygon points="-22,0 -4,-4 -8,0 -4,4" fill="#6f6659" />
            <polygon points="22,0 4,-4 8,0 4,4" fill="#6f6659" />
            <text x="0" y="-28" textAnchor="middle" fill="#c8a86b" fontSize="8" className="font-mono">
              N
            </text>
          </g>

          {/* Territorial Borders & Shading Polygons */}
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
                style={{ opacity: unlocked || selected ? 1 : 0.65 }}
              >
                <path
                  d={t.polygon}
                  fill={
                    selected
                      ? `${t.accent}24`
                      : activeHere
                      ? `${t.accent}20`
                      : conquered
                      ? 'rgba(94, 194, 212, 0.08)'
                      : unlocked
                      ? `${t.accent}10`
                      : 'rgba(18, 15, 22, 0.45)'
                  }
                  stroke={
                    selected
                      ? t.accent
                      : activeHere
                      ? '#f0d28d'
                      : conquered
                      ? 'rgba(94, 194, 212, 0.55)'
                      : unlocked
                      ? `${t.accent}66`
                      : 'rgba(255, 255, 255, 0.12)'
                  }
                  strokeWidth={selected || activeHere ? 2.1 : 1.15}
                  strokeDasharray={!t.regionId ? '5 4' : unlocked ? undefined : '4 5'}
                />
              </g>
            );
          })}

          {/* Inter-Kingdom March Routes */}
          <g className="pointer-events-none">
            {TERRITORY_ROUTES.map(([fromId, toId]) => {
              const a = byId.get(fromId);
              const b = byId.get(toId);
              if (!a || !b) return null;
              const bothUnlocked = isUnlocked(a) && isUnlocked(b);
              return (
                <line
                  key={`${fromId}-${toId}`}
                  x1={a.x}
                  y1={a.y}
                  x2={b.x}
                  y2={b.y}
                  stroke={bothUnlocked ? 'rgba(200, 168, 107, 0.42)' : 'rgba(255, 255, 255, 0.12)'}
                  strokeWidth={bothUnlocked ? 1.5 : 0.9}
                  strokeDasharray={bothUnlocked ? undefined : '4 5'}
                />
              );
            })}
          </g>

          {/* Territory Crests & Demon King Labels */}
          {WORLD_TERRITORIES.map((t) => {
            const unlocked = isUnlocked(t);
            const conquered = !!t.regionId && conqueredRegions.includes(t.regionId);
            const selected = selectedId === t.id;
            const activeHere = !!t.regionId && activeBattleRegionId === t.regionId;
            const isAuxiliary = !t.regionId;
            const badgeW = 148;
            const badgeH = 52;
            return (
              <g
                key={`node-${t.id}`}
                transform={`translate(${t.x}, ${t.y})`}
                onClick={() => onSelect(t.id)}
                className="cursor-pointer"
              >
                {/* Outer Active / Selected Beacon Frame */}
                {(selected || activeHere) && (
                  <rect
                    x={-badgeW / 2 - 4}
                    y={-badgeH / 2 - 4}
                    width={badgeW + 8}
                    height={badgeH + 8}
                    fill="none"
                    stroke={activeHere ? '#f0d28d' : t.accent}
                    strokeWidth={1.2}
                    strokeDasharray={activeHere ? undefined : '4 3'}
                  />
                )}

                <rect
                  x={-badgeW / 2}
                  y={-badgeH / 2}
                  width={badgeW}
                  height={badgeH}
                  fill={selected ? 'rgba(18, 14, 24, 0.96)' : 'rgba(10, 8, 14, 0.92)'}
                  stroke={
                    selected
                      ? t.accent
                      : conquered
                      ? '#5ec2d4'
                      : unlocked
                      ? `${t.accent}99`
                      : 'rgba(255,255,255,0.16)'
                  }
                  strokeWidth={selected ? 1.6 : 1}
                />

                {/* Accent Corner Pip */}
                <rect x={-badgeW / 2} y={-badgeH / 2} width="4" height={badgeH} fill={t.accent} opacity={unlocked ? 0.9 : 0.35} />

                {/* Top Line: Kingdom Name & Level / Vault */}
                <text
                  x={-badgeW / 2 + 11}
                  y={-10}
                  fill={t.accent}
                  fontSize="8.5"
                  className="font-mono uppercase"
                  letterSpacing="0.08em"
                >
                  {t.kingdomName}
                </text>
                <text
                  x={badgeW / 2 - 7}
                  y={-10}
                  textAnchor="end"
                  fill={activeHere ? '#f0d28d' : conquered ? '#5ec2d4' : '#9e968d'}
                  fontSize="8"
                  className="font-mono"
                >
                  {activeHere
                    ? 'HERE'
                    : conquered
                    ? 'CLEARED'
                    : isAuxiliary
                    ? 'LEDGER'
                    : unlocked
                    ? `LV ${t.recommendedLevel}`
                    : 'SEALED'}
                </text>

                {/* Main Territory Title */}
                <text
                  x={-badgeW / 2 + 11}
                  y={5}
                  fill="#ece6dc"
                  fontSize="11.5"
                  fontWeight="600"
                  className="font-display"
                >
                  {t.territoryTitle}
                </text>

                {/* Demon King / Sovereign Ruler Subline */}
                <text
                  x={-badgeW / 2 + 11}
                  y={18}
                  fill="#b8afa2"
                  fontSize="8.5"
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
      <div className="relative z-10 flex flex-wrap items-center justify-between gap-3 px-4 py-2 border-t border-white/10 bg-[#08060c]/88 text-[10px] font-mono text-[#9e968d]">
        <div className="flex flex-wrap items-center gap-4">
          <span className="flex items-center gap-1.5 text-[#5ec2d4]">
            <Check className="w-3 h-3" />
            <span>Conquered Realm</span>
          </span>
          <span className="flex items-center gap-1.5 text-[#c8382b]">
            <Swords className="w-3 h-3" />
            <span>Open Front</span>
          </span>
          <span className="flex items-center gap-1.5 text-[#e6b84e]">
            <Crown className="w-3 h-3" />
            <span>Demon King Seat</span>
          </span>
          <span className="flex items-center gap-1.5 text-[#8d847c]">
            <Lock className="w-3 h-3" />
            <span>Sealed Border</span>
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
  return DEMON_KING_LORE.find((k) => k.id === t.demonKingId) ?? DEMON_KING_LORE[0];
}
