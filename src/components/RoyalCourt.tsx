import React, { useEffect, useState } from 'react';
import { Swords, Crown, Lock, Check, ArrowUpRight, RotateCcw } from 'lucide-react';
import {
  ARMY_TACTICS,
  ASSETS,
  BESTIARY_LORE,
  computeDerivedStats,
  CRAFTING_MATERIALS,
  DEFAULT_TACTICS,
  DEMON_KING_LORE,
  ENDINGS,
  getActNumber,
  getMaterialDef,
  getRegionById,
  getRetainerSkillCost,
  getRetainerUpgradeCost,
  getWeaponCraftMaterials,
  getWeaponStrengths,
  getWeaponUpgradeMaterials,
  isRegionUnlocked,
  KINGDOM_LORE,
  REGIONS,
  RETAINER_SKILL_TREES,
  RETAINERS,
  SKILL_NODES,
  WEAPONS,
  xpForLevel,
} from '../game/data';
import {
  ArmyTacticConfig,
  ArmyTacticDoctrine,
  AttributeKey,
  MaterialId,
  PlayerSave,
  RegionId,
  RetainerId,
  SkillBranch,
  WeaponId,
} from '../game/types';
import {
  DemonKingPortrait,
  EndingPortrait,
  EnemyPortrait,
  KingdomPortrait,
  RetainerPortrait,
  SkillPortrait,
  WeaponPortrait,
} from './Portraits';
import {
  getDemonKingForTerritory,
  SevenKingdomsMap,
  TerritorySelectionId,
  WORLD_TERRITORIES,
} from './SevenKingdomsMap';

type CourtTab = 'campaign' | 'court' | 'skills' | 'armory' | 'codex';
export type CourtRoomSection = 'all' | 'war_table' | 'throne_room' | 'armory' | 'library';

const ROOM_META: Record<CourtRoomSection, { title: string; tabs: CourtTab[]; defaultTab: CourtTab }> = {
  all: {
    title: 'Sovereign of Sorrow',
    tabs: ['campaign', 'court', 'skills', 'armory', 'codex'],
    defaultTab: 'campaign',
  },
  war_table: {
    title: 'War Table',
    tabs: ['campaign', 'skills'],
    defaultTab: 'campaign',
  },
  throne_room: {
    title: 'Throne Room · Royal Court',
    tabs: ['court'],
    defaultTab: 'court',
  },
  armory: {
    title: 'Royal Armory',
    tabs: ['armory'],
    defaultTab: 'armory',
  },
  library: {
    title: 'Grand Library · Codex',
    tabs: ['codex'],
    defaultTab: 'codex',
  },
};

const TAB_LABELS: Record<CourtTab, string> = {
  campaign: 'Campaign',
  court: 'Royal Court',
  skills: 'Skills',
  armory: 'Armory',
  codex: 'Codex',
};

interface RoyalCourtProps {
  save: PlayerSave;
  lockedSection?: CourtRoomSection;
  onUpdateSave: (updater: (prev: PlayerSave) => PlayerSave) => void;
  onStartBattle: (regionId: RegionId) => void;
  onResumeBattle?: () => void;
  onEnterFortress?: () => void;
  canResume?: boolean;
  onResetSave: () => void;
  onOpenChronicle?: () => void;
}

export const RoyalCourt: React.FC<RoyalCourtProps> = ({
  save,
  lockedSection = 'war_table',
  onUpdateSave,
  onStartBattle,
  onResumeBattle,
  onEnterFortress,
  canResume,
  onResetSave,
  onOpenChronicle,
}) => {
  const roomConfig = ROOM_META[lockedSection] ?? ROOM_META.war_table;
  const [tab, setTab] = useState<CourtTab>(roomConfig.defaultTab);

  useEffect(() => {
    const cfg = ROOM_META[lockedSection] ?? ROOM_META.war_table;
    setTab((prev) => (cfg.tabs.includes(prev) ? prev : cfg.defaultTab));
  }, [lockedSection]);

  const [selectedRetainer, setSelectedRetainer] = useState<RetainerId>('first_knight');
  const [selectedWeaponId, setSelectedWeaponId] = useState<WeaponId>(save.weapon);
  const [selectedTerritoryId, setSelectedTerritoryId] = useState<TerritorySelectionId>(save.selectedRegion);
  const [confirmReset, setConfirmReset] = useState(false);
  const activeWeapon = WEAPONS.find((w) => w.id === selectedWeaponId) || WEAPONS[0];
  const activeWeaponStrength = getWeaponStrengths(activeWeapon);
  const activeWeaponOwned = save.unlockedWeapons.includes(activeWeapon.id);
  const activeWeaponEquipped = save.weapon === activeWeapon.id;
  const activeWeaponRank = save.weaponUpgrades[activeWeapon.id] || 0;
  const activeWeaponUpgCost = 90 + activeWeaponRank * 75;

  const act = getActNumber(save);
  const stats = computeDerivedStats(save);
  const selectedRegion = getRegionById(save.selectedRegion);
  const xpNeeded = xpForLevel(save.level);
  const restorationPct = Math.round((save.conqueredRegions.length / REGIONS.length) * 100);
  const activeRetainer = RETAINERS.find((r) => r.id === selectedRetainer) || RETAINERS[0];
  const activeRetainerRank = save.retainerRanks[activeRetainer.id] || 0;
  const activeRetainerCost = getRetainerUpgradeCost(activeRetainer, activeRetainerRank);

  const upgradeRetainer = (id: RetainerId) => {
    const def = RETAINERS.find((r) => r.id === id);
    if (!def) return;
    onUpdateSave((prev) => {
      const rank = prev.retainerRanks[id] || 0;
      const cost = getRetainerUpgradeCost(def, rank);
      if (rank >= def.maxRank || prev.essence < cost) return prev;
      return {
        ...prev,
        essence: prev.essence - cost,
        retainerRanks: {
          ...prev.retainerRanks,
          [id]: rank + 1,
        },
      };
    });
  };

  const spendAttribute = (attr: AttributeKey) => {
    onUpdateSave((prev) => {
      if (prev.attributePoints <= 0) return prev;
      return {
        ...prev,
        attributePoints: prev.attributePoints - 1,
        attributes: {
          ...prev.attributes,
          [attr]: prev.attributes[attr] + 1,
        },
      };
    });
  };

  const unlockSkill = (skillId: string, cost: number) => {
    onUpdateSave((prev) => {
      if (prev.unlockedSkills.includes(skillId) || prev.skillPoints < cost) return prev;
      return {
        ...prev,
        skillPoints: prev.skillPoints - cost,
        unlockedSkills: [...prev.unlockedSkills, skillId],
      };
    });
  };

  const hasMaterials = (reqs: Partial<Record<MaterialId, number>>) => {
    const owned = save.materials ?? {};
    return Object.entries(reqs).every(([id, qty]) => (owned[id as MaterialId] ?? 0) >= (qty ?? 0));
  };

  const activeWeaponCraftMats = getWeaponCraftMaterials(activeWeapon);
  const activeWeaponUpgMats = getWeaponUpgradeMaterials(activeWeapon, activeWeaponRank + 1);

  const handleWeaponAction = (id: WeaponId, cost: number) => {
    const wDef = WEAPONS.find((w) => w.id === id);
    if (!wDef) return;
    onUpdateSave((prev) => {
      const owned = prev.unlockedWeapons.includes(id);
      if (owned) {
        return { ...prev, weapon: id };
      }
      const reqs = getWeaponCraftMaterials(wDef);
      const inv = prev.materials ?? {};
      const canAffordMats = Object.entries(reqs).every(
        ([k, v]) => (inv[k as MaterialId] ?? 0) >= (v ?? 0),
      );
      if (prev.essence < cost || !canAffordMats) return prev;
      const nextMats = { ...inv };
      for (const [k, v] of Object.entries(reqs)) {
        nextMats[k as MaterialId] = Math.max(0, (nextMats[k as MaterialId] ?? 0) - (v ?? 0));
      }
      return {
        ...prev,
        essence: prev.essence - cost,
        materials: nextMats,
        weapon: id,
        unlockedWeapons: [...prev.unlockedWeapons, id],
        weaponUpgrades: { ...prev.weaponUpgrades, [id]: 0 },
      };
    });
  };

  const upgradeWeapon = (id: WeaponId) => {
    const wDef = WEAPONS.find((w) => w.id === id);
    if (!wDef) return;
    onUpdateSave((prev) => {
      const rank = prev.weaponUpgrades[id] || 0;
      if (rank >= 5) return prev;
      const cost = 90 + rank * 75;
      const reqs = getWeaponUpgradeMaterials(wDef, rank + 1);
      const inv = prev.materials ?? {};
      const canAffordMats = Object.entries(reqs).every(
        ([k, v]) => (inv[k as MaterialId] ?? 0) >= (v ?? 0),
      );
      if (prev.essence < cost || !canAffordMats) return prev;
      const nextMats = { ...inv };
      for (const [k, v] of Object.entries(reqs)) {
        nextMats[k as MaterialId] = Math.max(0, (nextMats[k as MaterialId] ?? 0) - (v ?? 0));
      }
      return {
        ...prev,
        essence: prev.essence - cost,
        materials: nextMats,
        weaponUpgrades: {
          ...prev.weaponUpgrades,
          [id]: rank + 1,
        },
      };
    });
  };

  const updateTactic = (patch: Partial<NonNullable<PlayerSave['tactics']>>) => {
    onUpdateSave((prev) => ({
      ...prev,
      tactics: {
        ...DEFAULT_TACTICS,
        ...(prev.tactics ?? {}),
        ...patch,
      },
    }));
  };

  const branches: { key: SkillBranch; label: string; color: string }[] = [
    { key: 'sorrow', label: 'Sorrow', color: '#5ec2d4' },
    { key: 'destruction', label: 'Destruction', color: '#d9442b' },
    { key: 'sovereignty', label: 'Sovereignty', color: '#c8a86b' },
  ];

  return (
    <div className="fixed inset-0 z-30 flex flex-col bg-[#09080c] text-[#ece6dc] overflow-hidden">
      {/* Atmospheric Sanctuary Backdrop */}
      <img
        src={tab === 'campaign' ? ASSETS.warMap : ASSETS.courtSanctuary}
        alt="Royal sanctuary interior"
        referrerPolicy="no-referrer"
        className="fixed inset-0 w-full h-full object-cover opacity-22 pointer-events-none"
      />
      <div className="fixed inset-0 bg-gradient-to-b from-[#09080c]/92 via-[#09080c]/80 to-[#09080c]/96 pointer-events-none" />

      {/* Top Bar Contract: [Room Title] — [Scoped nav tabs for active Bastion room] — [Action] */}
      <header className="relative z-10 flex items-center justify-between gap-8 px-6 py-4 border-b border-[#c8a86b]/18">
        <span className="font-display text-lg font-semibold tracking-wide text-[#ece6dc] whitespace-nowrap shrink-0">
          {roomConfig.title}
        </span>

        {roomConfig.tabs.length > 1 ? (
          <nav className="flex items-center gap-6 overflow-x-auto">
            {roomConfig.tabs.map((id) => (
              <button
                key={id}
                onClick={() => setTab(id)}
                className={`text-sm font-medium pb-1 border-b transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  tab === id
                    ? 'text-[#ece6dc] border-[#c8a86b]'
                    : 'text-[#9e968d] border-transparent hover:text-[#ece6dc]'
                }`}
              >
                {TAB_LABELS[id]}
              </button>
            ))}
          </nav>
        ) : (
          <span className="hidden sm:inline text-xs font-mono tracking-[0.16em] uppercase text-[#9e968d]">
            The Bastion Chamber
          </span>
        )}

        <div className="flex items-center gap-2.5 shrink-0">
          {onEnterFortress && (
            <button
              onClick={onEnterFortress}
              className="px-4 py-2 text-xs font-medium border border-[#c8a86b]/55 bg-[#12101c] text-[#f2e7cf] hover:border-[#f0d28d] hover:bg-[#1d182e] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Return to Bastion
            </button>
          )}
        </div>
      </header>

      {/* Main Content */}
      <main className="relative z-10 flex-1 overflow-y-auto gothic-scroll">
        <div className="max-w-[1200px] mx-auto px-6 py-7 space-y-6">
          {/* Quiet Resource & Restoration Strip (unboxed inline metadata) */}
          <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-white/10 text-xs text-[#9e968d]">
            <div className="flex flex-wrap items-center gap-3 tabular-nums">
              <span className="text-[#ece6dc] font-medium">Act {act}</span>
              <span aria-hidden="true">·</span>
              <span>Level {save.level}</span>
              <span aria-hidden="true">·</span>
              <span className="text-[#c8a86b] font-mono">{save.essence} Essence</span>
              <span aria-hidden="true">·</span>
              <span>Restoration {restorationPct}%</span>
              {save.newGamePlus > 0 && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="text-[#e6b65c]">Cycle {save.newGamePlus + 1}</span>
                </>
              )}
            </div>
            <div className="flex flex-wrap items-center gap-3 font-mono tabular-nums">
              <span>{stats.maxHp} Vitality</span>
              <span aria-hidden="true">/</span>
              <span>{Math.round(stats.baseDamage)} Might</span>
              <span aria-hidden="true">/</span>
              <span>{stats.maxSorrow} Sorrow</span>
            </div>
          </div>

          {/* CAMPAIGN TAB */}
          {tab === 'campaign' && (() => {
            const unlockedIds = REGIONS.filter((r) => isRegionUnlocked(save, r.id)).map((r) => r.id);
            const activeTerritory =
              WORLD_TERRITORIES.find((t) => t.id === selectedTerritoryId) ?? WORLD_TERRITORIES[0];
            const activeTerritoryRegion = activeTerritory.regionId
              ? getRegionById(activeTerritory.regionId)
              : null;
            const activeTerritoryUnlocked =
              !activeTerritory.regionId || unlockedIds.includes(activeTerritory.regionId);
            const activeTerritoryConquered =
              !!activeTerritory.regionId && save.conqueredRegions.includes(activeTerritory.regionId);
            const activeTerritoryKing = getDemonKingForTerritory(activeTerritory.id);
            const territoryBosses = activeTerritory.bosses;

            const handleSelectTerritory = (id: TerritorySelectionId) => {
              setSelectedTerritoryId(id);
              const meta = WORLD_TERRITORIES.find((t) => t.id === id);
              if (meta?.regionId && isRegionUnlocked(save, meta.regionId)) {
                onUpdateSave((prev) => ({ ...prev, selectedRegion: meta.regionId! }));
              }
            };

            return (
              <div className="space-y-4">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
                  {/* Interactive Seven Kingdoms & Demon Kings' Territories World Map */}
                  <div className="lg:col-span-7 flex flex-col gap-3">
                    <SevenKingdomsMap
                      selectedId={selectedTerritoryId}
                      onSelect={handleSelectTerritory}
                      conqueredRegions={save.conqueredRegions}
                      unlockedRegions={unlockedIds}
                      activeBattleRegionId={save.selectedRegion}
                    />

                    {/* Quick Kingdom & Demon King Territory Selector Strip */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      {WORLD_TERRITORIES.map((t) => {
                        const unlocked = !t.regionId || unlockedIds.includes(t.regionId);
                        const conquered = !!t.regionId && save.conqueredRegions.includes(t.regionId);
                        const selected = selectedTerritoryId === t.id;
                        return (
                          <button
                            key={t.id}
                            onClick={() => handleSelectTerritory(t.id)}
                            className={`px-2.5 py-2 border text-left transition-colors cursor-pointer ${
                              selected
                                ? 'bg-[#1a1522] border-[#c8a86b]'
                                : conquered
                                ? 'bg-[#101319] border-[#5ec2d4]/40 hover:border-[#5ec2d4]'
                                : unlocked
                                ? 'bg-[#121017] border-white/12 hover:border-[#c8a86b]/55'
                                : 'bg-[#0b0910] border-white/8 opacity-65 hover:opacity-90'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-1 text-[9.5px] font-mono uppercase">
                              <span style={{ color: t.accent }} className="truncate">
                                {t.kingdomName}
                              </span>
                              {conquered ? (
                                <Check className="w-3 h-3 text-[#5ec2d4] shrink-0" />
                              ) : !unlocked ? (
                                <Lock className="w-3 h-3 text-[#8d847c] shrink-0" />
                              ) : !t.regionId ? (
                                <Crown className="w-3 h-3 text-[#e6b84e] shrink-0" />
                              ) : (
                                <Swords className="w-3 h-3 text-[#c8382b] shrink-0" />
                              )}
                            </div>
                            <div className="font-display text-xs font-semibold text-[#ece6dc] truncate mt-0.5">
                              {t.territoryTitle}
                            </div>
                            <div className="flex items-center gap-1.5 mt-1">
                              <div className="flex -space-x-1.5">
                                {t.bosses.map((b) => (
                                  <img
                                    key={b.name}
                                    src={b.portraitSrc}
                                    alt={b.name}
                                    referrerPolicy="no-referrer"
                                    className="w-4 h-4 object-cover object-top border border-[#09080c]"
                                    style={{ borderColor: `${b.accent}aa` }}
                                  />
                                ))}
                              </div>
                              <span className="text-[9.5px] text-[#9e968d] truncate">
                                {t.bosses.length > 1 ? `2 Bosses · ${t.rulerName}` : t.rulerName}
                              </span>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Selected Territory & Demon King Dossier */}
                  <div className="lg:col-span-5 flex flex-col justify-between bg-[#121017]/92 border border-[#c8a86b]/22 p-6 space-y-5">
                    <div className="space-y-4">
                      {/* Territory Header */}
                      <div className="space-y-1 pb-3 border-b border-white/10">
                        <div className="flex items-center justify-between gap-2 text-[11px] font-mono uppercase tracking-[0.14em]">
                          <span style={{ color: activeTerritory.accent }}>
                            {activeTerritoryRegion ? activeTerritoryRegion.actLabel : activeTerritory.kingdomName}
                          </span>
                          <span className="text-[#9e968d]">
                            {territoryBosses.length > 1 ? 'Twin Boss Realm' : 'Sovereign Front'}
                          </span>
                        </div>
                        <h2 className="font-display text-2xl font-semibold text-[#ece6dc] tracking-wide leading-tight">
                          {activeTerritory.territoryTitle}
                        </h2>
                        <div className="text-xs text-[#c8a86b]">
                          {activeTerritory.kingdomName} · {activeTerritory.rulerTitle}
                        </div>
                      </div>

                      {/* Boss Portraits (1 Portrait for single boss, 2 Portraits side-by-side for twin bosses) */}
                      <div className="space-y-2">
                        <div className="text-[10px] font-mono uppercase tracking-[0.16em] text-[#8d847c]">
                          {territoryBosses.length > 1 ? 'Commanding Bosses (Two Sanctum Rooms)' : 'Sanctum Commander'}
                        </div>
                        <div
                          className={`grid gap-3 ${
                            territoryBosses.length > 1 ? 'grid-cols-1 sm:grid-cols-2' : 'grid-cols-1'
                          }`}
                        >
                          {territoryBosses.map((boss) => (
                            <div
                              key={boss.name}
                              className="flex items-start gap-3 p-2.5 bg-[#0b0911] border border-white/10"
                              style={{ borderColor: `${boss.accent}44` }}
                            >
                              <DemonKingPortrait
                                src={boss.portraitSrc}
                                name={boss.name}
                                accent={boss.accent}
                              />
                              <div className="min-w-0 flex-1 space-y-1">
                                <div
                                  className="text-[10px] font-mono uppercase tracking-[0.1em] truncate"
                                  style={{ color: boss.accent }}
                                >
                                  {boss.sanctumLabel}
                                </div>
                                <div className="font-display text-sm font-semibold text-[#ece6dc] leading-snug">
                                  {boss.name}
                                </div>
                                <div className="text-[11px] text-[#9e968d] leading-snug">
                                  {boss.title}
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                      <p className="text-sm text-[#b8afa2] leading-relaxed">
                        {activeTerritoryRegion ? activeTerritoryRegion.description : activeTerritory.description}
                      </p>

                      {activeTerritoryRegion ? (
                        <>
                          {/* Kingdom Stage Route */}
                          <div className="space-y-1.5 pt-2 border-t border-white/10">
                            <div className="text-[10px] font-mono uppercase tracking-[0.16em] text-[#8d847c]">
                              Territory Progression Route
                            </div>
                            <div className="grid grid-cols-3 gap-1.5 text-[11px]">
                              {activeTerritoryRegion.stages.map((st, sIdx) => (
                                <div
                                  key={st.name}
                                  className="px-2 py-1.5 bg-[#0b0910] border border-white/10 min-w-0"
                                >
                                  <div className="text-[9px] font-mono text-[#c8a86b]">ACT STAGE {sIdx + 1}</div>
                                  <div className="text-[#ece6dc] truncate font-medium">{st.name}</div>
                                </div>
                              ))}
                            </div>
                          </div>

                          <div className="pt-3 border-t border-white/10 space-y-2 text-sm">
                            <div className="flex justify-between gap-4">
                              <span className="text-[#9e968d]">Sovereign Seat</span>
                              <span className="text-[#ece6dc]">{activeTerritoryRegion.kingdom}</span>
                            </div>
                            <div className="flex justify-between gap-4">
                              <span className="text-[#9e968d]">
                                {territoryBosses.length > 1 ? 'Bosses' : 'Commander'}
                              </span>
                              <span className="text-[#ece6dc] text-right">
                                {territoryBosses.map((b) => b.name).join(' · ')}
                              </span>
                            </div>
                            <div className="flex justify-between gap-4">
                              <span className="text-[#9e968d]">Recommended Level</span>
                              <span className="font-mono tabular-nums text-[#ece6dc]">
                                {activeTerritoryRegion.recommendedLevel}
                              </span>
                            </div>
                            <div className="flex justify-between gap-4">
                              <span className="text-[#9e968d]">First Clear Spoils</span>
                              <span className="font-mono tabular-nums text-[#c8a86b]">
                                +{activeTerritoryRegion.essenceReward} Essence
                              </span>
                            </div>
                            <div className="flex justify-between gap-4">
                              <span className="text-[#9e968d]">Fragment</span>
                              <span className="text-[#5ec2d4]">{activeTerritoryRegion.fragmentName}</span>
                            </div>
                          </div>

                          {/* Ingredients & Forging Materials dropped in this region */}
                          {(() => {
                            const regionDrops = CRAFTING_MATERIALS.filter((m) =>
                              m.regions.includes(activeTerritoryRegion.id),
                            );
                            if (regionDrops.length === 0) return null;
                            return (
                              <div className="pt-3 border-t border-white/10 space-y-2">
                                <div className="text-[10px] font-mono uppercase tracking-[0.16em] text-[#8d847c]">
                                  Region Material Drops
                                </div>
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                                  {regionDrops.map((mat) => (
                                    <div
                                      key={mat.id}
                                      className="flex items-center justify-between gap-2 px-2.5 py-1.5 bg-[#0b0910] border border-white/8"
                                    >
                                      <div className="flex items-center gap-2 min-w-0">
                                        <span
                                          className="w-2 h-2 shrink-0 rotate-45"
                                          style={{ backgroundColor: mat.accent }}
                                        />
                                        <span className="text-xs text-[#ece6dc] truncate">
                                          {mat.name}
                                        </span>
                                      </div>
                                      <span className="text-[9.5px] font-mono text-[#9e968d] shrink-0">
                                        {mat.rarity}
                                      </span>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            );
                          })()}
                        </>
                      ) : (
                        <div className="pt-3 border-t border-white/10 space-y-2.5 text-sm">
                          <div className="flex justify-between gap-4">
                            <span className="text-[#9e968d]">Demon King</span>
                            <span className="text-[#ece6dc]">{activeTerritoryKing.name}</span>
                          </div>
                          <div className="flex justify-between gap-4">
                            <span className="text-[#9e968d]">Domain</span>
                            <span className="text-[#e6b84e]">{activeTerritoryKing.domain}</span>
                          </div>
                          <div className="flex justify-between gap-4">
                            <span className="text-[#9e968d]">Armament</span>
                            <span className="text-[#ece6dc] text-right">{activeTerritoryKing.signatureWeapon}</span>
                          </div>
                          <p className="text-xs text-[#d8c499] italic leading-relaxed pt-1">
                            {activeTerritoryKing.quote}
                          </p>
                        </div>
                      )}
                    </div>

                    <div className="pt-2 flex flex-col gap-2">
                      {activeTerritoryRegion ? (
                        activeTerritoryUnlocked ? (
                          <button
                            onClick={() => onStartBattle(activeTerritoryRegion.id)}
                            className="w-full py-3 text-sm font-semibold bg-[#c8382b] text-[#ece6dc] hover:bg-[#d94638] transition-colors cursor-pointer"
                          >
                            {activeTerritoryConquered
                              ? 'Replay Territory'
                              : `Deploy to ${activeTerritoryRegion.name}`}
                          </button>
                        ) : (
                          <div className="w-full py-3 px-4 text-xs font-mono text-center bg-[#0b0910] border border-white/12 text-[#9e968d]">
                            SEALED BORDER · CONQUER PRIOR KINGDOMS TO MARCH HERE
                          </div>
                        )
                      ) : (
                        <button
                          onClick={() => onStartBattle(selectedRegion.id)}
                          className="w-full py-3 text-sm font-semibold bg-[#1c1610] border border-[#c8a86b]/45 text-[#f0d28d] hover:border-[#f0d28d] transition-colors cursor-pointer"
                        >
                          Deploy to Active Front ({selectedRegion.name})
                        </button>
                      )}
                      {activeTerritoryRegion?.isFinalBoss && (
                        <p className="text-xs text-[#9e968d] text-center">
                          Four-phase confrontation against the First Sovereign.
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })()}

          {/* ROYAL COURT TAB */}
          {tab === 'court' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              <div className="lg:col-span-5 divide-y divide-white/10 border-t border-b border-white/10">
                {RETAINERS.map((r) => {
                  const rank = save.retainerRanks[r.id] || 0;
                  const active = r.id === selectedRetainer;
                  return (
                    <button
                      key={r.id}
                      onClick={() => setSelectedRetainer(r.id)}
                      className={`w-full text-left py-3 px-3 flex items-center justify-between gap-3 transition-colors cursor-pointer ${
                        active ? 'bg-[#1a1622]' : 'hover:bg-[#14111a]'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <RetainerPortrait id={r.id} name={r.name} size="sm" />
                        <div className="min-w-0">
                          <div className="font-display text-base font-semibold text-[#ece6dc] truncate">
                            {r.title}
                          </div>
                          <div className="text-xs text-[#9e968d] truncate">
                            {r.name} · {r.role}
                          </div>
                        </div>
                      </div>
                      <span className="font-mono tabular-nums text-xs text-[#c8a86b] shrink-0">
                        Rank {rank}/{r.maxRank}
                      </span>
                    </button>
                  );
                })}
                {/* Customizable Ash Guard Army & Tactics Panel */}
                {(() => {
                  const curTac = save.tactics ?? DEFAULT_TACTICS;
                  const squadCount = Math.min(8, 3 + (save.retainerRanks.first_knight || 0));
                  return (
                    <div className="pt-5 space-y-3 border-t border-[#c8a86b]/25 mt-4">
                      <div className="flex items-center justify-between gap-2">
                        <div>
                          <div className="text-[10px] font-mono uppercase tracking-[0.16em] text-[#c8a86b]">
                            Ash Guard Legion · Lord Veydran
                          </div>
                          <div className="text-xs text-[#9e968d]">
                            Deploys {squadCount} upgraded soldiers alongside you in every battle.
                          </div>
                        </div>
                        <span className="text-[10px] font-mono text-[#c8a86b] shrink-0">[B]</span>
                      </div>

                      <div className="space-y-1.5">
                        {ARMY_TACTICS.map((t) => {
                          const active = curTac.doctrine === t.doctrine;
                          return (
                            <button
                              key={t.doctrine}
                              onClick={() =>
                                updateTactic({
                                  doctrine: t.doctrine as ArmyTacticDoctrine,
                                  veydranGuardSovereign: t.doctrine === 'sovereign_bastion',
                                })
                              }
                              className={`w-full text-left p-2.5 border transition-colors cursor-pointer ${
                                active
                                  ? 'bg-[#1a1524] border-[#c8a86b]'
                                  : 'bg-[#0e0b14] border-white/10 hover:border-white/25'
                              }`}
                            >
                              <div className="flex items-center justify-between text-xs">
                                <span className="font-display font-semibold" style={{ color: t.accent }}>
                                  {t.name}
                                </span>
                                <span className="text-[10px] font-mono text-[#9e968d]">
                                  {active ? 'ACTIVE' : 'SELECT'}
                                </span>
                              </div>
                              <div className="text-[11px] text-[#b8afa2] leading-snug mt-0.5">
                                {t.tagline}
                              </div>
                            </button>
                          );
                        })}
                      </div>

                      <div className="grid grid-cols-3 gap-2">
                        {(['wedge', 'line', 'scatter'] as ArmyTacticConfig['formation'][]).map((fmt) => {
                          const active = curTac.formation === fmt;
                          const unitColor = active ? '#f0d28d' : '#8d847c';
                          const leadColor = active ? '#e6483b' : '#b8afa2';
                          return (
                            <button
                              key={fmt}
                              onClick={() => updateTactic({ formation: fmt })}
                              className={`flex flex-col items-center gap-1.5 py-2 px-2 border cursor-pointer transition-colors ${
                                active
                                  ? 'bg-[#1f1a29] border-[#c8a86b] text-[#f0d28d]'
                                  : 'bg-[#0e0b14] border-white/10 text-[#9e968d] hover:border-white/25'
                              }`}
                            >
                              <svg
                                viewBox="0 0 64 36"
                                className="w-14 h-8"
                                aria-hidden="true"
                              >
                                {fmt === 'wedge' && (
                                  <>
                                    <path
                                      d="M32 7 L14 27 M32 7 L50 27"
                                      stroke={unitColor}
                                      strokeOpacity="0.35"
                                      strokeWidth="1.2"
                                      strokeDasharray="2 2"
                                    />
                                    <polygon points="32,3 36,9 32,12 28,9" fill={leadColor} />
                                    <circle cx="24" cy="17" r="2.6" fill={unitColor} />
                                    <circle cx="40" cy="17" r="2.6" fill={unitColor} />
                                    <circle cx="15" cy="26" r="2.4" fill={unitColor} />
                                    <circle cx="32" cy="24" r="2.4" fill="#5ec2d4" />
                                    <circle cx="49" cy="26" r="2.4" fill={unitColor} />
                                  </>
                                )}
                                {fmt === 'line' && (
                                  <>
                                    <line
                                      x1="8"
                                      y1="16"
                                      x2="56"
                                      y2="16"
                                      stroke={unitColor}
                                      strokeOpacity="0.35"
                                      strokeWidth="1.2"
                                      strokeDasharray="2 2"
                                    />
                                    <polygon points="32,5 36,10 32,13 28,10" fill={leadColor} />
                                    <circle cx="11" cy="16" r="2.5" fill={unitColor} />
                                    <circle cx="22" cy="16" r="2.5" fill={unitColor} />
                                    <circle cx="42" cy="16" r="2.5" fill={unitColor} />
                                    <circle cx="53" cy="16" r="2.5" fill={unitColor} />
                                    <circle cx="26" cy="27" r="2.3" fill="#5ec2d4" />
                                    <circle cx="38" cy="27" r="2.3" fill={unitColor} />
                                  </>
                                )}
                                {fmt === 'scatter' && (
                                  <>
                                    <circle
                                      cx="32"
                                      cy="18"
                                      r="13"
                                      fill="none"
                                      stroke={unitColor}
                                      strokeOpacity="0.28"
                                      strokeWidth="1"
                                      strokeDasharray="2 2"
                                    />
                                    <polygon points="32,14 36,18 32,22 28,18" fill={leadColor} />
                                    <circle cx="12" cy="8" r="2.4" fill={unitColor} />
                                    <circle cx="52" cy="9" r="2.4" fill={unitColor} />
                                    <circle cx="10" cy="26" r="2.4" fill={unitColor} />
                                    <circle cx="54" cy="27" r="2.4" fill="#5ec2d4" />
                                    <circle cx="32" cy="30" r="2.2" fill={unitColor} />
                                  </>
                                )}
                              </svg>
                              <span className="text-[10px] font-mono uppercase tracking-[0.12em]">
                                {fmt}
                              </span>
                            </button>
                          );
                        })}
                      </div>

                      <label className="flex items-center justify-between text-xs text-[#c8beb0] cursor-pointer pt-1">
                        <span>Prioritize Rooftop Archers &amp; Casters</span>
                        <input
                          type="checkbox"
                          checked={curTac.prioritizeRanged}
                          onChange={(e) => updateTactic({ prioritizeRanged: e.target.checked })}
                          className="accent-[#c8a86b]"
                        />
                      </label>
                    </div>
                  );
                })()}
              </div>

              <div className="lg:col-span-7 bg-[#121017]/90 border border-[#c8a86b]/18 p-7 space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-start gap-5 border-b border-white/10 pb-5">
                  <RetainerPortrait id={activeRetainer.id} name={activeRetainer.name} size="lg" />
                  <div className="flex-1 flex flex-col justify-between gap-3 min-w-0">
                    <div className="flex items-baseline justify-between gap-4">
                      <div>
                        <div className="text-xs text-[#c8a86b]">{activeRetainer.title}</div>
                        <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#ece6dc] mt-1">
                          {activeRetainer.name}
                        </h2>
                        <div className="text-xs text-[#9e968d] mt-1">{activeRetainer.role}</div>
                      </div>
                      <div className="text-sm font-mono tabular-nums text-[#9e968d] shrink-0">
                        Rank {activeRetainerRank} / {activeRetainer.maxRank}
                      </div>
                    </div>
                  </div>
                </div>

                <blockquote className="text-base text-[#ddd4c6] leading-relaxed italic">
                  “{activeRetainer.briefings[Math.min(act - 1, activeRetainer.briefings.length - 1)]}”
                </blockquote>

                <div className="pt-4 border-t border-white/10 flex flex-wrap items-center justify-between gap-4">
                  <div className="space-y-1">
                    <div className="text-xs text-[#9e968d]">Facility Effect</div>
                    <div className="text-sm text-[#ece6dc]">{activeRetainer.effectPerRank}</div>
                  </div>
                  <button
                    onClick={() => upgradeRetainer(activeRetainer.id)}
                    disabled={
                      activeRetainerRank >= activeRetainer.maxRank ||
                      save.essence < activeRetainerCost
                    }
                    className="px-5 py-2.5 text-sm font-semibold bg-[#c8a86b] text-[#09080c] hover:bg-[#d8b97d] disabled:opacity-40 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0 cursor-pointer tabular-nums"
                  >
                    {activeRetainerRank >= activeRetainer.maxRank
                      ? 'Maximized'
                      : `${activeRetainer.upgradeLabel} (${activeRetainerCost} Ess)`}
                  </button>
                </div>

                {/* Upgradeable & Changeable Retainer Skill Tree */}
                {(() => {
                  const nodes = RETAINER_SKILL_TREES.filter((n) => n.retainerId === activeRetainer.id);
                  const activeBranch: 'a' | 'b' = save.retainerSkillBranches?.[activeRetainer.id] ?? 'a';
                  const ranksMap = save.retainerSkillRanks ?? {};
                  const coreNode = nodes.find((n) => n.branch === 'core');
                  const branchA = nodes.filter((n) => n.branch === 'a');
                  const branchB = nodes.filter((n) => n.branch === 'b');
                  const spentEssence = nodes.reduce((sum, n) => {
                    const r = ranksMap[n.id] || 0;
                    let s = 0;
                    for (let i = 0; i < r; i++) s += getRetainerSkillCost(n, i);
                    return sum + s;
                  }, 0);

                  const upgradeSkillNode = (nodeId: string, cost: number, maxRank: number) => {
                    onUpdateSave((prev) => {
                      const prevRanks = prev.retainerSkillRanks ?? {};
                      const cur = prevRanks[nodeId] || 0;
                      if (cur >= maxRank || prev.essence < cost) return prev;
                      return {
                        ...prev,
                        essence: prev.essence - cost,
                        retainerSkillRanks: { ...prevRanks, [nodeId]: cur + 1 },
                      };
                    });
                  };

                  const selectBranch = (b: 'a' | 'b') => {
                    onUpdateSave((prev) => ({
                      ...prev,
                      retainerSkillBranches: { ...(prev.retainerSkillBranches ?? {}), [activeRetainer.id]: b },
                    }));
                  };

                  const respecTree = () => {
                    if (spentEssence <= 0) return;
                    onUpdateSave((prev) => {
                      const nextRanks = { ...(prev.retainerSkillRanks ?? {}) };
                      nodes.forEach((n) => delete nextRanks[n.id]);
                      return {
                        ...prev,
                        essence: prev.essence + spentEssence,
                        retainerSkillRanks: nextRanks,
                      };
                    });
                  };

                  return (
                    <div className="pt-5 border-t border-white/10 space-y-4">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <div className="text-[11px] font-mono uppercase tracking-[0.16em] text-[#c8a86b]">
                            Retainer Skill Tree
                          </div>
                          <div className="text-xs text-[#9e968d]">
                            Branching tree rooted at Core — switch Path A or B anytime, combine across court members.
                          </div>
                        </div>
                        <button
                          onClick={respecTree}
                          disabled={spentEssence <= 0}
                          className="px-2.5 py-1.5 text-[11px] font-mono border border-[#c8a86b]/35 text-[#d8cfc2] hover:border-[#c8a86b] disabled:opacity-35 cursor-pointer transition-colors"
                        >
                          <RotateCcw className="w-3 h-3 inline mr-1 -mt-0.5" />
                          Respec (+{spentEssence} Ess)
                        </button>
                      </div>

                      {/* Literal Visual Tree Root */}
                      <div className="flex flex-col items-center">
                        {coreNode && (() => {
                          const r = ranksMap[coreNode.id] || 0;
                          const c = getRetainerSkillCost(coreNode, r);
                          return (
                            <div className="w-full max-w-md p-3 bg-[#191522] border border-[#c8a86b]/55 flex items-center justify-between gap-3">
                              <div className="min-w-0">
                                <div className="text-[10px] font-mono uppercase text-[#c8a86b]">
                                  Root · Tier 1 · Rank {r}/{coreNode.maxRank}
                                </div>
                                <div className="font-display text-sm font-semibold text-[#ece6dc]">
                                  {coreNode.name}
                                </div>
                                <div className="text-xs text-[#c8a86b]">{coreNode.shortStat}</div>
                                <div className="text-[11px] text-[#b8afa2] leading-snug">{coreNode.description}</div>
                              </div>
                              <button
                                onClick={() => upgradeSkillNode(coreNode.id, c, coreNode.maxRank)}
                                disabled={r >= coreNode.maxRank || save.essence < c}
                                className="px-3 py-1.5 text-[11px] font-semibold bg-[#c8a86b] text-[#09080c] disabled:opacity-35 cursor-pointer shrink-0 tabular-nums"
                              >
                                {r >= coreNode.maxRank ? 'Max' : `${c} Ess`}
                              </button>
                            </div>
                          );
                        })()}

                        {/* SVG Branching Connector Trunk */}
                        <svg viewBox="0 0 400 32" className="w-full max-w-lg h-8 pointer-events-none">
                          <line x1="200" y1="0" x2="200" y2="14" stroke="#c8a86b" strokeWidth="2" />
                          <line x1="100" y1="14" x2="300" y2="14" stroke="#c8a86b" strokeWidth="2" strokeOpacity="0.7" />
                          <line
                            x1="100"
                            y1="14"
                            x2="100"
                            y2="32"
                            stroke={activeBranch === 'a' ? '#c8a86b' : '#4a4350'}
                            strokeWidth="2.5"
                          />
                          <line
                            x1="300"
                            y1="14"
                            x2="300"
                            y2="32"
                            stroke={activeBranch === 'b' ? '#c8a86b' : '#4a4350'}
                            strokeWidth="2.5"
                          />
                          <circle cx="200" cy="14" r="3.5" fill="#e8c47a" />
                        </svg>

                        {/* Branch Columns with Vertical Node Connectors */}
                        <div className="w-full grid grid-cols-1 sm:grid-cols-2 gap-3">
                          {(['a', 'b'] as const).map((bKey) => {
                            const list = bKey === 'a' ? branchA : branchB;
                            const isSelected = activeBranch === bKey;
                            return (
                              <div
                                key={bKey}
                                className={`p-3 border flex flex-col items-stretch transition-colors ${
                                  isSelected
                                    ? 'bg-[#1a1524] border-[#c8a86b]/70'
                                    : 'bg-[#110e16]/75 border-white/10 opacity-75'
                                }`}
                              >
                                <button
                                  onClick={() => selectBranch(bKey)}
                                  className="w-full flex items-center justify-between text-left cursor-pointer mb-2"
                                >
                                  <span className="text-[10px] font-mono uppercase tracking-[0.14em] text-[#c8a86b]">
                                    Branch {bKey.toUpperCase()} {isSelected ? '· ACTIVE' : ''}
                                  </span>
                                  <span className="text-[10px] text-[#9e968d]">
                                    {isSelected ? 'Equipped' : 'Activate'}
                                  </span>
                                </button>
                                {list.map((n, nIdx) => {
                                  const r = ranksMap[n.id] || 0;
                                  const c = getRetainerSkillCost(n, r);
                                  const prevOk = nIdx === 0 || (ranksMap[list[nIdx - 1].id] || 0) > 0;
                                  return (
                                    <div key={n.id} className="flex flex-col items-center">
                                      {nIdx > 0 && (
                                        <div
                                          className="w-0.5 h-3"
                                          style={{ backgroundColor: prevOk ? '#c8a86b' : '#3a3442' }}
                                        />
                                      )}
                                      <div className="w-full p-2.5 bg-[#0e0b14] border border-white/10 flex items-center justify-between gap-2">
                                        <div className="min-w-0">
                                          <div className="text-[10px] font-mono text-[#9e968d]">
                                            Tier {n.tier} · {r}/{n.maxRank}
                                          </div>
                                          <div className="font-display text-xs font-semibold text-[#ece6dc] truncate">
                                            {n.name}
                                          </div>
                                          <div className="text-[11px] text-[#c8a86b] leading-snug">
                                            {n.shortStat}
                                          </div>
                                          <div className="text-[10px] text-[#b8afa2] leading-snug">
                                            {n.description}
                                          </div>
                                        </div>
                                        <button
                                          onClick={() => upgradeSkillNode(n.id, c, n.maxRank)}
                                          disabled={r >= n.maxRank || save.essence < c}
                                          className="px-2.5 py-1 text-[10px] font-semibold bg-[#c8a86b] text-[#09080c] disabled:opacity-35 cursor-pointer shrink-0 tabular-nums"
                                        >
                                          {r >= n.maxRank ? 'Max' : `${c}`}
                                        </button>
                                      </div>
                                    </div>
                                  );
                                })}
                              </div>
                            );
                          })}
                        </div>
                      </div>

                      {/* Combined Court Synergy Bonds */}
                      <div className="pt-3 border-t border-white/10 space-y-2">
                        <div className="text-[10px] font-mono uppercase tracking-[0.16em] text-[#9a7ee0]">
                          Combined Court Synergies
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-[10.5px]">
                          {[
                            {
                              label: 'Iron Bastion',
                              pair: 'Veydran + Orvath',
                              active: (save.retainerRanks.first_knight || 0) >= 1 && (save.retainerRanks.blood_steward || 0) >= 1,
                              bonus: '+12% Guard HP & Flask Heal',
                            },
                            {
                              label: 'Eclipse Rite',
                              pair: 'Serepha + Thalor',
                              active: (save.retainerRanks.royal_magister || 0) >= 1 && (save.retainerRanks.high_priest || 0) >= 1,
                              bonus: '+15% Sorrow & Apocalypse Duration',
                            },
                            {
                              label: 'Shadow Decree',
                              pair: 'Malveris + Kaelith',
                              active: (save.retainerRanks.grand_vizier || 0) >= 1 && (save.retainerRanks.royal_huntress || 0) >= 1,
                              bonus: '+10% Crit & Loot Yield',
                            },
                          ].map((syn) => (
                            <div
                              key={syn.label}
                              className={`p-2 border ${
                                syn.active
                                  ? 'bg-[#171222] border-[#9a7ee0]/65 text-[#ece6dc]'
                                  : 'bg-[#0b0910] border-white/10 text-[#756d66]'
                              }`}
                            >
                              <div className="font-display font-semibold">{syn.label}</div>
                              <div className="font-mono text-[9.5px]">{syn.pair}</div>
                              <div className="text-[10px] mt-0.5 text-[#c8a86b]">{syn.bonus}</div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  );
                })()}
              </div>
            </div>
          )}

          {/* SKILLS & ATTRIBUTES TAB */}
          {tab === 'skills' && (
            <div className="space-y-8">
              {/* Attributes Row with Grimoire Banner */}
              <div className="relative overflow-hidden border border-[#c8a86b]/22 bg-[#0d0a13] p-5 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
                <img
                  src={ASSETS.skillsGrimoire}
                  alt="Arcane grimoire of sorrow, destruction, and sovereignty"
                  referrerPolicy="no-referrer"
                  className="absolute inset-0 w-full h-full object-cover opacity-24 pointer-events-none"
                />
                <div className="absolute inset-0 bg-gradient-to-r from-[#09070d]/92 via-[#09070d]/76 to-[#09070d]/92 pointer-events-none" />
                <div className="relative z-10 lg:col-span-4 space-y-2">
                  <h2 className="font-display text-xl font-semibold text-[#ece6dc]">
                    Sovereign Attributes
                  </h2>
                  <p className="text-sm text-[#b8afa2]">
                    Level {save.level} · {save.xp}/{xpNeeded} XP
                  </p>
                  <div className="h-1.5 bg-[#1c1822] w-full max-w-xs overflow-hidden">
                    <div
                      className="h-full bg-[#c8a86b]"
                      style={{ width: `${Math.min(100, (save.xp / xpNeeded) * 100)}%` }}
                    />
                  </div>
                  <div className="pt-2 text-xs text-[#c8a86b] font-mono tabular-nums">
                    {save.attributePoints} Attribute Points · {save.skillPoints} Skill Points
                  </div>
                </div>

                <div className="relative z-10 lg:col-span-8 grid grid-cols-2 sm:grid-cols-4 gap-4">
                  {(
                    [
                      ['strength', 'Strength', 'Weapon & heavy damage'],
                      ['vitality', 'Vitality', 'Maximum health pool'],
                      ['endurance', 'Endurance', 'Stamina & dodge tempo'],
                      ['sorcery', 'Sorcery', 'Sorrow gain & reservoir'],
                    ] as [AttributeKey, string, string][]
                  ).map(([key, label, desc]) => (
                    <div
                      key={key}
                      className="bg-[#121017]/90 border border-white/10 p-4 flex flex-col justify-between gap-3"
                    >
                      <div>
                        <div className="text-xs text-[#9e968d]">{label}</div>
                        <div className="font-display text-2xl font-semibold tabular-nums text-[#ece6dc] mt-1">
                          {save.attributes[key]}
                        </div>
                        <div className="text-[11px] text-[#8d847c] mt-1">{desc}</div>
                      </div>
                      <button
                        onClick={() => spendAttribute(key)}
                        disabled={save.attributePoints <= 0}
                        className="py-1.5 text-xs font-medium border border-[#c8a86b]/35 text-[#ece6dc] hover:bg-[#c8a86b]/15 disabled:opacity-35 transition-colors cursor-pointer"
                      >
                        Increase (+1)
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* 3 Literal Branching Skill Tree Pillars with SVG Connectors */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {branches.map((branch) => {
                  const nodes = SKILL_NODES.filter((n) => n.branch === branch.key);
                  const tierGroups = new Map<number, typeof nodes>();
                  nodes.forEach((n) => {
                    const arr = tierGroups.get(n.tier) ?? [];
                    arr.push(n);
                    tierGroups.set(n.tier, arr);
                  });
                  const tiers = Array.from(tierGroups.keys()).sort((a, b) => a - b);
                  return (
                    <div key={branch.key} className="space-y-1">
                      <h3
                        className="font-display text-lg font-semibold pb-2 border-b border-white/10 text-center"
                        style={{ color: branch.color }}
                      >
                        {branch.label} Tree
                      </h3>
                      <div className="pt-2 flex flex-col items-stretch">
                        {tiers.map((tierNum, tIdx) => {
                          const rowNodes = tierGroups.get(tierNum) ?? [];
                          return (
                            <div key={tierNum} className="flex flex-col items-center">
                              {tIdx > 0 && (
                                <svg viewBox="0 0 240 24" className="w-full h-6 pointer-events-none">
                                  <line x1="120" y1="0" x2="120" y2="12" stroke={branch.color} strokeOpacity="0.6" strokeWidth="2" />
                                  {rowNodes.length > 1 ? (
                                    <>
                                      <line x1="60" y1="12" x2="180" y2="12" stroke={branch.color} strokeOpacity="0.6" strokeWidth="2" />
                                      <line x1="60" y1="12" x2="60" y2="24" stroke={branch.color} strokeOpacity="0.6" strokeWidth="2" />
                                      <line x1="180" y1="12" x2="180" y2="24" stroke={branch.color} strokeOpacity="0.6" strokeWidth="2" />
                                    </>
                                  ) : (
                                    <line x1="120" y1="12" x2="120" y2="24" stroke={branch.color} strokeOpacity="0.6" strokeWidth="2" />
                                  )}
                                  <circle cx="120" cy="12" r="2.8" fill={branch.color} />
                                </svg>
                              )}
                              <div
                                className={`w-full grid gap-2 ${
                                  rowNodes.length > 1 ? 'grid-cols-2' : 'grid-cols-1'
                                }`}
                              >
                                {rowNodes.map((node) => {
                                  const unlocked = save.unlockedSkills.includes(node.id);
                                  const reqs = node.requires;
                                  const prevUnlocked =
                                    tierNum === 1 ||
                                    (reqs && reqs.length > 0
                                      ? reqs.some((rId) => save.unlockedSkills.includes(rId))
                                      : nodes.some(
                                          (cand) =>
                                            cand.tier === tierNum - 1 &&
                                            save.unlockedSkills.includes(cand.id),
                                        ));
                                  const canBuy = !unlocked && prevUnlocked && save.skillPoints >= node.cost;
                                  return (
                                    <div
                                      key={node.id}
                                      className={`p-3 border transition-colors ${
                                        unlocked
                                          ? 'bg-[#1a1622]'
                                          : 'bg-[#121017]/88 border-white/10'
                                      }`}
                                      style={unlocked ? { borderColor: `${branch.color}99` } : undefined}
                                    >
                                      <div className="flex items-start gap-2.5">
                                        <SkillPortrait id={node.id} branch={branch.key} name={node.name} />
                                        <div className="flex-1 min-w-0">
                                          <div className="flex items-baseline justify-between gap-1">
                                            <span className="font-display text-xs font-semibold text-[#ece6dc] truncate">
                                              {node.name}
                                            </span>
                                            <span className="text-[10px] font-mono text-[#9e968d] shrink-0">
                                              {unlocked ? '✓' : `${node.cost} SP`}
                                            </span>
                                          </div>
                                          <p className="text-[10.5px] text-[#9e968d] mt-1 leading-snug">
                                            {node.description}
                                          </p>
                                        </div>
                                      </div>
                                      {!unlocked && (
                                        <button
                                          onClick={() => unlockSkill(node.id, node.cost)}
                                          disabled={!canBuy}
                                          className="mt-2.5 w-full py-1 text-[10.5px] font-medium bg-[#1f1b28] border border-[#c8a86b]/30 text-[#ece6dc] hover:bg-[#2a2436] disabled:opacity-35 transition-colors cursor-pointer"
                                        >
                                          {prevUnlocked ? 'Unlock' : 'Locked'}
                                        </button>
                                      )}
                                    </div>
                                  );
                                })}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* ARMORY TAB */}
          {tab === 'armory' && (
            <div className="space-y-6">
              {/* Atmospheric Armory Forge Banner */}
              <div className="relative h-36 overflow-hidden border border-[#c8a86b]/25 bg-[#0c0a11]">
                <img
                  src={ASSETS.armoryShowcase}
                  alt="The Sovereign's forge altar"
                  referrerPolicy="no-referrer"
                  className="absolute inset-0 w-full h-full object-cover opacity-55"
                />
                <div className="absolute inset-0 bg-gradient-to-r from-[#09080c]/92 via-[#09080c]/45 to-transparent" />
                <div className="relative z-10 h-full flex flex-col justify-end p-5">
                  <div className="text-[11px] font-mono text-[#c8a86b] tracking-wider">
                    Royal Foundry
                  </div>
                  <h2 className="font-display text-2xl font-semibold text-[#ece6dc]">
                    Arms of Sorrow &amp; Ruin
                  </h2>
                </div>
              </div>

              {/* Player Material Inventory Strip */}
              <div className="flex flex-wrap items-center gap-3 px-4 py-2.5 bg-[#0e0c14] border border-white/10 text-[11px] font-mono">
                <span className="text-[#c8a86b] uppercase tracking-wider shrink-0">Materials:</span>
                {CRAFTING_MATERIALS.map((mat) => {
                  const qty = save.materials?.[mat.id] ?? 0;
                  return (
                    <span key={mat.id} className={qty > 0 ? 'text-[#ece6dc]' : 'text-[#635c56]'}>
                      <span style={{ color: qty > 0 ? mat.accent : undefined }}>{mat.name}</span>{' '}
                      <span className="tabular-nums">×{qty}</span>
                    </span>
                  );
                })}
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                {/* Left Column: Clickable Arsenal Grid */}
                <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4 max-h-[72vh] overflow-y-auto pr-1">
                  {WEAPONS.map((w) => {
                    const owned = save.unlockedWeapons.includes(w.id);
                    const equipped = save.weapon === w.id;
                    const isSelected = w.id === selectedWeaponId;
                    const rank = save.weaponUpgrades[w.id] || 0;
                    const ws = getWeaponStrengths(w);
                    return (
                      <div
                        key={w.id}
                        role="button"
                        tabIndex={0}
                        onClick={() => setSelectedWeaponId(w.id)}
                        onKeyDown={(ev) => {
                          if (ev.key === 'Enter' || ev.key === ' ') {
                            ev.preventDefault();
                            setSelectedWeaponId(w.id);
                          }
                        }}
                        className={`p-3.5 border text-left flex flex-col justify-between gap-2.5 transition-colors cursor-pointer bg-[#121017]/92 ${
                          isSelected
                            ? 'border-[#f5d68a] bg-[#1a1522]'
                            : equipped
                            ? 'border-[#c8a86b]/70 hover:border-[#f5d68a]'
                            : 'border-white/12 hover:border-[#c8a86b]/45'
                        }`}
                      >
                        <WeaponPortrait id={w.id} name={w.name} accentHex={w.colorHex} className="!h-24" />
                        <div className="space-y-1">
                          <div className="flex items-baseline justify-between gap-2">
                            <span
                              className="text-[9.5px] font-mono uppercase tracking-[0.14em]"
                              style={{ color: w.isRanged ? '#5ec2d4' : '#c8a86b' }}
                            >
                              {w.isRanged ? 'Ranged' : 'Melee'} · {ws.label}
                            </span>
                            <span className="font-mono text-[10px] text-[#c8a86b]">
                              {equipped ? `EQUIPPED +${rank}` : owned ? `OWNED +${rank}` : `${w.cost} Ess`}
                            </span>
                          </div>
                          <h3 className="font-display text-base font-semibold text-[#ece6dc] leading-tight truncate">
                            {w.name}
                          </h3>
                          <p className="text-[11px] text-[#9e968d] leading-snug line-clamp-2">{w.description}</p>
                        </div>
                        <div className="grid grid-cols-3 gap-1.5 text-[10px] font-mono tabular-nums text-[#c8beb0] pt-1 border-t border-white/8">
                          <div>Dmg {Math.round(w.damageMult * 100)}%</div>
                          <div>Spd {Math.round(w.speedMult * 100)}%</div>
                          <div>Reach {w.reach.toFixed(1)}</div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Right Column: Sticky Detailed Weapon Inspector */}
                <aside className="lg:col-span-5 lg:sticky lg:top-6 bg-[#100d16]/95 border border-[#c8a86b]/38 p-5 space-y-4">
                  <WeaponPortrait
                    id={activeWeapon.id}
                    name={activeWeapon.name}
                    accentHex={activeWeapon.colorHex}
                    className="!h-44"
                  />
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-[10px] font-mono uppercase tracking-[0.16em]">
                      <span style={{ color: activeWeapon.isRanged ? '#5ec2d4' : '#c8a86b' }}>
                        {activeWeapon.category}
                      </span>
                      <span style={{ color: activeWeaponStrength.hex }}>
                        Element · {activeWeaponStrength.label}
                      </span>
                    </div>
                    <div className="flex items-baseline justify-between gap-2">
                      <h3 className="font-display text-2xl font-semibold text-[#ece6dc]">
                        {activeWeapon.name}
                      </h3>
                      {activeWeaponOwned && (
                        <span className="font-mono text-sm text-[#c8a86b]">+{activeWeaponRank}</span>
                      )}
                    </div>
                    <div className="text-xs text-[#c8beb0] italic">{activeWeapon.style}</div>
                  </div>

                  {/* Full Lore & Combat Description */}
                  <div className="pt-3 border-t border-white/10 space-y-1.5">
                    <div className="text-[10px] font-mono uppercase tracking-[0.16em] text-[#c8a86b]">
                      Armament Lore &amp; Profile
                    </div>
                    <p className="text-xs text-[#d6cec2] leading-relaxed">
                      {activeWeaponStrength.fullLore}
                    </p>
                  </div>

                  {/* Status Effect & Elemental Affinity */}
                  <div
                    className="p-3 border space-y-1 bg-[#0a080f]/80"
                    style={{ borderColor: `${activeWeaponStrength.hex}45` }}
                  >
                    <div
                      className="text-[10px] font-mono uppercase tracking-[0.16em] font-semibold"
                      style={{ color: activeWeaponStrength.hex }}
                    >
                      Status Effect · {activeWeaponStrength.label}
                    </div>
                    <p className="text-xs text-[#c8beb0] leading-relaxed">
                      {activeWeaponStrength.statusDescription}
                    </p>
                  </div>

                  {/* Right-Click Weapon Art */}
                  <div className="p-3 border border-[#b47bff]/35 bg-[#120d1d]/80 space-y-1">
                    <div className="flex items-center justify-between text-[10px] font-mono uppercase tracking-[0.16em]">
                      <span className="text-[#c8a0ff]">RMB Weapon Art</span>
                      <span className="text-[#ece6dc]">{activeWeaponStrength.rmbName}</span>
                    </div>
                    <p className="text-xs text-[#c8beb0] leading-relaxed">
                      {activeWeaponStrength.rmbDescription}
                    </p>
                  </div>

                  {/* Full Numerical Breakdown */}
                  <div className="grid grid-cols-2 gap-x-4 gap-y-2 text-[11px] font-mono tabular-nums pt-2 border-t border-white/10">
                    <div className="flex justify-between">
                      <span className="text-[#8d847c]">Base Dmg</span>
                      <span className="text-[#ece6dc]">{Math.round(activeWeapon.damageMult * 100)}%</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#8d847c]">Elem Dmg</span>
                      <span style={{ color: activeWeaponStrength.hex }}>
                        +{Math.round((activeWeaponStrength.dmgBonus - 1) * 100)}%
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#8d847c]">Tempo</span>
                      <span className="text-[#ece6dc]">{Math.round(activeWeapon.speedMult * 100)}%</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#8d847c]">Crit Bonus</span>
                      <span className="text-[#ece6dc]">+{Math.round(activeWeaponStrength.critBonus * 100)}%</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#8d847c]">Poise Break</span>
                      <span className="text-[#ece6dc]">
                        {Math.round(activeWeapon.staggerMult * activeWeaponStrength.staggerBonus * 100)}%
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#8d847c]">Reach</span>
                      <span className="text-[#ece6dc]">{activeWeapon.reach.toFixed(1)} m</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#8d847c]">Sorrow Gain</span>
                      <span className="text-[#b47bff]">{Math.round(activeWeapon.sorrowGainMult * 100)}%</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#8d847c]">Lifesteal</span>
                      <span className="text-[#78e86e]">{Math.round(activeWeaponStrength.lifestealPct * 100)}%</span>
                    </div>
                  </div>

                  {/* Required Forging / Upgrade Materials */}
                  {(!activeWeaponOwned || activeWeaponRank < 5) && (
                    <div className="pt-2 border-t border-white/10 space-y-1.5 text-[11px] font-mono">
                      <div className="text-[10px] uppercase tracking-[0.14em] text-[#9e968d]">
                        {activeWeaponOwned ? `Upgrade +${activeWeaponRank + 1} Materials` : 'Forge Materials'}
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {Object.entries(
                          activeWeaponOwned ? activeWeaponUpgMats : activeWeaponCraftMats,
                        ).map(([mId, need]) => {
                          const def = getMaterialDef(mId as MaterialId);
                          const have = save.materials?.[mId as MaterialId] ?? 0;
                          const ok = have >= (need ?? 0);
                          return (
                            <span
                              key={mId}
                              className="px-2 py-0.5 bg-[#0b0910] border"
                              style={{
                                borderColor: ok ? `${def.accent}66` : 'rgba(200,56,43,0.5)',
                                color: ok ? def.accent : '#e07a6e',
                              }}
                            >
                              {def.name} {have}/{need}
                            </span>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* Action Buttons */}
                  <div className="flex items-center gap-2 pt-2">
                    <button
                      onClick={() => handleWeaponAction(activeWeapon.id, activeWeapon.cost)}
                      disabled={
                        !activeWeaponOwned &&
                        (save.essence < activeWeapon.cost || !hasMaterials(activeWeaponCraftMats))
                      }
                      className={`flex-1 py-2.5 text-xs font-semibold transition-colors cursor-pointer disabled:opacity-40 ${
                        activeWeaponEquipped
                          ? 'bg-[#2a2318] text-[#e6c88a] border border-[#c8a86b]/45'
                          : activeWeaponOwned
                          ? 'bg-[#1c1824] text-[#ece6dc] border border-white/15 hover:border-[#c8a86b]/45'
                          : 'bg-[#c8382b] text-[#ece6dc] hover:bg-[#d94638]'
                      }`}
                    >
                      {activeWeaponEquipped
                        ? 'Equipped'
                        : activeWeaponOwned
                        ? 'Equip Weapon'
                        : `Forge (${activeWeapon.cost} Ess)`}
                    </button>
                    {activeWeaponOwned && activeWeaponRank < 5 && (
                      <button
                        onClick={() => upgradeWeapon(activeWeapon.id)}
                        disabled={
                          save.essence < activeWeaponUpgCost || !hasMaterials(activeWeaponUpgMats)
                        }
                        className="px-3.5 py-2.5 text-xs font-medium bg-[#18141e] border border-[#c8a86b]/35 text-[#ece6dc] hover:bg-[#241e2e] disabled:opacity-35 transition-colors cursor-pointer tabular-nums whitespace-nowrap shrink-0"
                      >
                        <ArrowUpRight className="w-3.5 h-3.5 inline -mt-0.5 mr-0.5" />
                        Upgrade ({activeWeaponUpgCost})
                      </button>
                    )}
                  </div>
                </aside>
              </div>
            </div>
          )}

          {/* CODEX & ENDINGS TAB */}
          {tab === 'codex' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              <div className="lg:col-span-7 space-y-5">
                {/* Painted Imperial Codex Banner */}
                <div className="relative h-36 overflow-hidden border border-[#c8a86b]/28 bg-[#0b0910]">
                  <img
                    src={ASSETS.codexEmpires}
                    alt="The seven obsidian demon citadels"
                    referrerPolicy="no-referrer"
                    className="absolute inset-0 w-full h-full object-cover opacity-65"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#09080c] via-[#09080c]/30 to-transparent" />
                  <div className="relative z-10 h-full flex flex-wrap items-end justify-between gap-3 p-5">
                    <h2 className="font-display text-xl sm:text-2xl font-semibold text-[#ece6dc]">
                      The Seven Demon Kingdoms
                    </h2>
                    <div className="flex flex-wrap items-center gap-2.5">
                      <a
                        href={`${import.meta.env.BASE_URL}sovereign-of-sorrow-compendium.pdf`}
                        download="Sovereign-of-Sorrow-Compendium.pdf"
                        className="px-4 py-2 text-xs font-display tracking-[0.12em] bg-[#1b150e]/92 border border-[#c8a86b]/65 text-[#f2dfb4] hover:border-[#f0d28d] transition-colors cursor-pointer"
                      >
                        Download Compendium (PDF)
                      </a>
                      {onOpenChronicle && (
                        <button
                          onClick={onOpenChronicle}
                          className="px-4 py-2 text-xs font-display tracking-[0.12em] bg-[#1b112a]/92 border border-[#b47bff]/60 text-[#eedbff] hover:border-[#d7b5ff] transition-colors cursor-pointer"
                        >
                          Read Chronicles
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                <div className="divide-y divide-white/10">
                  {KINGDOM_LORE.map((k) => (
                    <div key={k.name} className="py-3 flex items-center gap-4">
                      <KingdomPortrait name={k.name} domain={k.domain} />
                      <div className="flex-1 min-w-0">
                        <div className="flex flex-wrap items-baseline justify-between gap-2">
                          <span className="font-display text-sm font-semibold text-[#ece6dc]">
                            {k.name}
                          </span>
                          <span className="text-xs text-[#c8a86b]">{k.domain}</span>
                        </div>
                        <p className="text-xs text-[#b8afa2] mt-1 leading-relaxed">{k.note}</p>
                      </div>
                    </div>
                  ))}
                </div>

                <h2 className="font-display text-xl font-semibold text-[#ece6dc] pt-4 pb-2 border-b border-white/10">
                  The Demon Kings
                </h2>
                <div className="space-y-3">
                  {DEMON_KING_LORE.map((king) => (
                    <div
                      key={king.id}
                      className="p-3.5 bg-[#121017]/88 border border-[#c8a86b]/22 flex items-start gap-3.5 hover:border-[#c8a86b]/48 transition-colors"
                    >
                      <DemonKingPortrait
                        src={king.portraitSrc}
                        name={king.name}
                        accent={king.accent}
                      />
                      <div className="flex-1 min-w-0 space-y-1">
                        <div className="flex flex-wrap items-center justify-between gap-2 text-[10px] font-mono">
                          <span className="uppercase tracking-[0.12em]" style={{ color: king.accent }}>
                            {king.kingdom}
                          </span>
                          <span className="text-[#8d847c]">{king.domain}</span>
                        </div>
                        <div className="flex flex-wrap items-baseline gap-x-2">
                          <span className="font-display text-sm font-semibold text-[#ece6dc]">
                            {king.name}
                          </span>
                          <span className="text-[11px] font-display text-[#c8a86b]">
                            {king.title}
                          </span>
                        </div>
                        <p className="text-[11px] text-[#b8afa2] leading-snug">{king.lore}</p>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-3 gap-y-0.5 text-[10.5px] text-[#c8beb0] pt-1">
                          <div><span className="text-[#c8a86b] font-mono">Origin:</span> {king.origin}</div>
                          <div><span className="text-[#c8a86b] font-mono">Armament:</span> {king.signatureWeapon}</div>
                          <div><span className="text-[#c8a86b] font-mono">Temperament:</span> {king.personality}</div>
                          <div><span className="text-[#c8a86b] font-mono">Weakness:</span> {king.weakness}</div>
                        </div>
                        <p className="text-[11px] text-[#a99ec2] leading-snug">
                          <span className="text-[#c8a86b] font-mono">Betrayal:</span> {king.betrayalRole}
                        </p>
                        <p className="text-[11px] text-[#d8c499] italic leading-snug">{king.quote}</p>
                      </div>
                    </div>
                  ))}
                </div>

                <h2 className="font-display text-xl font-semibold text-[#ece6dc] pt-4 pb-2 border-b border-white/10">
                  Endings Achieved
                </h2>
                <div className="space-y-3">
                  {ENDINGS.map((end) => {
                    const reached = save.unlockedEndings.includes(end.id);
                    return (
                      <div
                        key={end.id}
                        className={`p-4 border flex items-start gap-4 ${
                          reached
                            ? 'bg-[#1a1622] border-[#c8a86b]/45'
                            : 'bg-[#121017]/60 border-white/10 opacity-60'
                        }`}
                      >
                        <EndingPortrait id={end.id} title={end.title} accent={end.accent} />
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between text-xs">
                            <span style={{ color: end.accent }}>{end.numeral}</span>
                            <span>{reached ? 'Witnessed' : 'Undiscovered'}</span>
                          </div>
                          <div className="font-display text-base font-semibold text-[#ece6dc] mt-1">
                            {end.title}
                          </div>
                          {reached && (
                            <p className="text-xs text-[#b8afa2] mt-1.5 leading-relaxed">
                              {end.epilogue}
                            </p>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>

                <h2 className="font-display text-xl font-semibold text-[#ece6dc] pt-4 pb-2 border-b border-white/10">
                  Imperial Bestiary
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {BESTIARY_LORE.map((entry) => (
                    <div
                      key={entry.id ?? entry.kind}
                      className={`p-3.5 flex items-start gap-3.5 transition-colors border ${
                        entry.tier === 'Boss'
                          ? 'bg-[#17121c]/95 border-[#c8a86b]/45 hover:border-[#c8a86b]/75'
                          : 'bg-[#121017]/88 border-white/10 hover:border-[#c8a86b]/35'
                      }`}
                    >
                      <EnemyPortrait
                        kind={entry.kind}
                        name={entry.name}
                        accent={entry.accent}
                        portraitSrc={entry.portraitSrc}
                        size="md"
                      />
                      <div className="flex-1 min-w-0 space-y-1">
                        <div className="flex items-center justify-between gap-2 text-[10px] font-mono">
                          <span style={{ color: entry.accent }}>{entry.tier}</span>
                          <span className="text-[#8d847c] truncate">{entry.habitat}</span>
                        </div>
                        <div className="font-display text-sm font-semibold text-[#ece6dc] truncate">
                          {entry.name}
                        </div>
                        <p className="text-[11px] text-[#b8afa2] leading-snug">
                          {entry.description}
                        </p>
                        <p className="text-[11px] text-[#d8c499] italic leading-snug">
                          {entry.tactic}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="lg:col-span-5 space-y-6">
                <div className="bg-[#121017]/90 border border-[#c8a86b]/18 p-6 space-y-4">
                  <div className="flex items-center gap-2 font-display text-lg font-semibold text-[#ece6dc]">
                    <Crown className="w-4 h-4 text-[#c8a86b]" />
                    <span>Campaign Ledger</span>
                  </div>
                  <div className="space-y-2.5 text-sm">
                    <div className="flex justify-between">
                      <span className="text-[#9e968d]">Territories Reclaimed</span>
                      <span className="font-mono tabular-nums">
                        {save.conqueredRegions.length} / {REGIONS.length}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#9e968d]">Enemies Slain</span>
                      <span className="font-mono tabular-nums">{save.totalKills}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#9e968d]">Brutal Executions</span>
                      <span className="font-mono tabular-nums">{save.totalExecutions}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#9e968d]">Primordial Fragments</span>
                      <span className="font-mono tabular-nums">{save.fragments.length} / 7</span>
                    </div>
                  </div>
                  {save.fragments.length > 0 && (
                    <div className="pt-3 border-t border-white/10 text-xs text-[#5ec2d4]">
                      {save.fragments.join(' · ')}
                    </div>
                  )}
                </div>

                {/* Weapons Codex Ledger (1:1 synced with Armory & field weapons) */}
                <div className="bg-[#121017]/90 border border-[#c8a86b]/18 p-5 space-y-3">
                  <div className="flex items-center justify-between border-b border-white/10 pb-2">
                    <h3 className="font-display text-base font-semibold text-[#ece6dc]">
                      Arsenal Codex
                    </h3>
                    <span className="text-[10px] font-mono text-[#c8a86b]">
                      {save.unlockedWeapons.length} / {WEAPONS.length}
                    </span>
                  </div>
                  <div className="max-h-[420px] overflow-y-auto pr-1 space-y-2.5">
                    {WEAPONS.map((w) => {
                      const owned = save.unlockedWeapons.includes(w.id);
                      return (
                        <div
                          key={w.id}
                          className={`p-2.5 border flex items-start gap-3 ${
                            owned
                              ? 'bg-[#0e0c14] border-[#c8a86b]/28'
                              : 'bg-[#09080c]/75 border-white/10 opacity-75'
                          }`}
                        >
                          <div className="w-20 shrink-0">
                            <WeaponPortrait id={w.id} name={w.name} accentHex={w.colorHex} className="!h-14" />
                          </div>
                          <div className="min-w-0 flex-1 space-y-0.5">
                            <div className="text-[9px] font-mono uppercase tracking-[0.12em]" style={{ color: w.colorHex }}>
                              {w.isRanged ? 'Ranged' : 'Melee'} · {w.category.replace(/^(Ranged|Melee)\s*·\s*/i, '')}
                            </div>
                            <div className="font-display text-xs font-semibold text-[#ece6dc] truncate">
                              {w.name}
                            </div>
                            <p className="text-[10px] text-[#a8a095] leading-snug line-clamp-2">
                              {w.description}
                            </p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Forging Materials & Drop Locations Codex */}
                <div className="bg-[#121017]/90 border border-[#c8a86b]/22 p-5 space-y-3">
                  <div className="flex items-center justify-between border-b border-white/10 pb-2">
                    <h3 className="font-display text-base font-semibold text-[#ece6dc]">
                      Forging Materials Guide
                    </h3>
                    <span className="text-[10px] font-mono text-[#c8a86b]">
                      {CRAFTING_MATERIALS.length} Resources
                    </span>
                  </div>
                  <div className="space-y-2.5 max-h-[420px] overflow-y-auto pr-1">
                    {CRAFTING_MATERIALS.map((mat) => {
                      const qty = save.materials?.[mat.id] ?? 0;
                      return (
                        <div
                          key={mat.id}
                          className="p-3 bg-[#0d0a12] border border-white/10 space-y-1"
                        >
                          <div className="flex items-center justify-between text-xs">
                            <span className="font-display font-semibold" style={{ color: mat.accent }}>
                              {mat.name}
                            </span>
                            <span className="font-mono text-[10px] text-[#9e968d]">
                              {mat.rarity} · Owned {qty}
                            </span>
                          </div>
                          <p className="text-[11px] text-[#b8afa2] leading-snug">
                            {mat.description}
                          </p>
                          <p className="text-[10.5px] text-[#d8c499] leading-snug">
                            <span className="font-mono text-[#c8a86b]">Enemies:</span>{' '}
                            {mat.droppedBy.join(', ')}
                          </p>
                          <p className="text-[10.5px] text-[#8bc2b0] leading-snug">
                            <span className="font-mono text-[#78d4a0]">Chests:</span>{' '}
                            {mat.chestSources}
                          </p>
                          <p className="text-[10px] font-mono text-[#8d847c]">
                            Realms: {mat.regions.map((r) => getRegionById(r).name).join(' · ')}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="bg-[#121017]/80 border border-white/10 p-5 space-y-3">
                  <div className="text-xs text-[#9e968d]">
                    All campaign progress is saved automatically in your browser.
                  </div>
                  {!confirmReset ? (
                    <button
                      onClick={() => setConfirmReset(true)}
                      className="flex items-center gap-2 text-xs text-[#c8382b] hover:text-[#e85d38] cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>Reset Campaign Save</span>
                    </button>
                  ) : (
                    <div className="flex items-center gap-3">
                      <button
                        onClick={() => {
                          onResetSave();
                          setConfirmReset(false);
                        }}
                        className="px-3 py-1.5 text-xs bg-[#c8382b] text-[#ece6dc] cursor-pointer"
                      >
                        Confirm Reset
                      </button>
                      <button
                        onClick={() => setConfirmReset(false)}
                        className="px-3 py-1.5 text-xs border border-white/15 text-[#9e968d] cursor-pointer"
                      >
                        Cancel
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};
