import { useCallback, useEffect, useRef, useState } from 'react';
import { BookOpen, Box } from 'lucide-react';
import { AssetInspectorModal } from './components/AssetInspectorModal';
import { ChronicleModal } from './components/ChronicleModal';
import { CombatHud } from './components/CombatHud';
import { DialogueOverlay } from './components/DialogueOverlay';
import { RoyalCourt } from './components/RoyalCourt';
import { ENDING_IMAGE_MAP } from './components/Portraits';
import {
  ARMY_TACTICS,
  ASSETS,
  DEFAULT_SAVE,
  ENDINGS,
  evaluateRecommendedEnding,
  getRegionById,
  getWeaponById,
  loadSave,
  persistSave,
  REGIONS,
  xpForLevel,
} from './game/data';
import { SovereignEngine } from './game/engine';
import {
  BOSS_DEFEAT_SCENES,
  BOSS_DIALOGUES,
  BOSS_KEY_DEFEAT_DIALOGUES,
  BOSS_KEY_DEFEAT_SCENES,
  BOSS_KEY_DIALOGUES,
  FORTRESS_DIALOGUES,
  PROLOGUE_SEQUENCE,
  REGION_INTROS,
  VICTORY_DIALOGUES,
  ZONE_ENTRY_DIALOGUES,
} from './game/story';
import {
  BattleResult,
  DialogueChoice,
  EndingId,
  GameMode,
  HudSnapshot,
  MaterialId,
  PlayerSave,
  RegionId,
  StorySequence,
  ZoneBossKey,
} from './game/types';

const PROLOGUE_KEY = 'sovereign_of_sorrow_prologue_v1';

const INITIAL_HUD: HudSnapshot = {
  hp: 250,
  hpGhost: 250,
  maxHp: 250,
  sorrow: 40,
  maxSorrow: 140,
  stamina: 140,
  staminaGhost: 140,
  maxStamina: 140,
  form: 'sorrow',
  isBlocking: false,
  isRolling: false,
  isSprinting: false,
  parryFlash: 0,
  guardBroken: false,
  apocalypseActive: false,
  apocalypseTimeLeft: 0,
  apocalypseMaxTime: 10,
  comboCount: 0,
  comboTimer: 0,
  flasks: 2,
  maxFlasks: 2,
  regionId: 'ashen_throne',
  stageIndex: 0,
  totalStages: 7,
  stageName: '',
  portalUnlocked: false,
  portalDistance: 0,
  waveIndex: 0,
  totalWaves: 2,
  enemiesRemaining: 0,
  bossActive: false,
  bossName: '',
  bossTitle: '',
  bossHp: 0,
  bossHpGhost: 0,
  bossMaxHp: 1,
  bossPhaseIndex: 0,
  bossPhaseLabel: '',
  bossIsFinal: false,
  bossStaggered: false,
  sessionEssence: 0,
  sessionKills: 0,
  sessionExecutions: 0,
  canExecute: false,
  canHarvestCount: 0,
  interactPrompt: '',
  drainCooldown: 0,
  drainMaxCooldown: 6,
  skill2Cooldown: 0,
  skill2MaxCooldown: 7,
  skill3Cooldown: 0,
  skill3MaxCooldown: 9,
  skill4Cooldown: 0,
  skill4MaxCooldown: 11,
  heavyCooldown: 0,
  heavyMaxCooldown: 0.65,
  activeWeaponId: 'griefbringer',
  activeWeaponName: 'Griefbringer',
  activeWeaponCategory: 'Melee · Greatsword',
  activeWeaponIsRanged: false,
  autoAimEnabled: true,
  cursorHidden: false,
  lockedTargetScreen: null,
  muted: false,
  bannerText: '',
  bannerSubtext: '',
  bannerTone: 'neutral',
  bannerAlpha: 0,
  combatLogEvent: '',
  playerHitFlash: 0,
  lowHpVignette: 0,
  cinematicBars: 0,
  damageNumbers: [],
  notifications: [],
  currentZoneId: 'forest',
  currentZoneDef: null,
  visitedZoneIds: ['forest'],
  doorPrompt: '',
  zoneFadeAlpha: 0,
  minimapDoors: [],
  playerX: 0,
  playerZ: 21,
  playerYaw: Math.PI,
  journeyZones: [],
  minimapEnemies: [],
  minimapShrines: [],
  shrinesLit: 0,
  shrinesTotal: 4,
  relicsClaimed: 0,
  relicsTotal: 5,
  journeyProgress: 0,
  sanctuaryScreenAlpha: 0,
  sanctuaryScreenTitle: '',
  sanctuaryScreenSubtitle: '',
};

export default function App() {
  const canvasHostRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<SovereignEngine | null>(null);

  const [save, setSave] = useState<PlayerSave>(() => loadSave());
  const saveRef = useRef<PlayerSave>(save);
  saveRef.current = save;

  const [mode, setMode] = useState<GameMode>('title');
  const modeRef = useRef<GameMode>(mode);
  modeRef.current = mode;

  const [hud, setHud] = useState<HudSnapshot>(INITIAL_HUD);
  const [lastResult, setLastResult] = useState<BattleResult | null>(null);
  const [selectedEnding, setSelectedEnding] = useState<EndingId>('absolute_sovereign');
  const [studioOpen, setStudioOpen] = useState(false);
  const [battleInProgress, setBattleInProgress] = useState(false);
  const [courtSection, setCourtSection] = useState<
    'all' | 'war_table' | 'throne_room' | 'armory' | 'library'
  >('war_table');
  const [chronicleOpen, setChronicleOpen] = useState(false);
  const [activeDialogue, setActiveDialogue] = useState<{
    sequence: StorySequence;
    after: 'resume' | 'region_intro' | 'victory_end';
    regionId?: RegionId;
    nextMode?: GameMode;
    sceneBackdrop?: string;
    sceneEpitaph?: string;
    sceneAccent?: string;
  } | null>(null);

  const seenBossDialoguesRef = useRef<Set<string>>(new Set());
  const seenZoneDialoguesRef = useRef<Set<string>>(new Set());
  const dialogueOpenRef = useRef(false);
  const chronicleOpenRef = useRef(false);
  chronicleOpenRef.current = chronicleOpen;

  const openDialogue = useCallback(
    (payload: {
      sequence: StorySequence;
      after: 'resume' | 'region_intro' | 'victory_end';
      regionId?: RegionId;
      nextMode?: GameMode;
      sceneBackdrop?: string;
      sceneEpitaph?: string;
      sceneAccent?: string;
    }) => {
      dialogueOpenRef.current = true;
      engineRef.current?.setDialogueOpen(true);
      setActiveDialogue(payload);
    },
    [],
  );

  const handleDialogueComplete = useCallback(() => {
    setActiveDialogue((current) => {
      if (!current) return null;
      if (current.after === 'region_intro' && current.regionId) {
        dialogueOpenRef.current = true;
        engineRef.current?.setDialogueOpen(true);
        return {
          sequence: REGION_INTROS[current.regionId],
          after: 'resume',
          regionId: current.regionId,
        };
      }
      dialogueOpenRef.current = false;
      engineRef.current?.setDialogueOpen(false);
      if (current.after === 'victory_end' && current.nextMode) {
        setMode(current.nextMode);
      }
      return null;
    });
  }, []);

  const handleBossEncounter = useCallback(
    (regionId: RegionId, bossKey?: ZoneBossKey) => {
      const cacheKey = bossKey ? `${regionId}:${bossKey}` : regionId;
      if (seenBossDialoguesRef.current.has(cacheKey)) return;
      seenBossDialoguesRef.current.add(cacheKey);
      const seq = (bossKey && BOSS_KEY_DIALOGUES[bossKey]) || BOSS_DIALOGUES[regionId];
      openDialogue({
        sequence: seq,
        after: 'resume',
        regionId,
      });
    },
    [openDialogue],
  );

  const handleMidBossDefeated = useCallback(
    (regionId: RegionId, bossKey: ZoneBossKey) => {
      const seq = BOSS_KEY_DEFEAT_DIALOGUES[bossKey];
      if (!seq) return;
      const scene = BOSS_KEY_DEFEAT_SCENES[bossKey];
      openDialogue({
        sequence: seq,
        after: 'resume',
        regionId,
        sceneBackdrop: scene?.imageSrc,
        sceneEpitaph: scene?.epitaph,
        sceneAccent: scene?.accent,
      });
    },
    [openDialogue],
  );

  const handleZoneEnter = useCallback(
    (zoneId: string, regionId: RegionId) => {
      if (modeRef.current !== 'playing' || dialogueOpenRef.current) return;
      const key = `${regionId}:${zoneId}`;
      if (seenZoneDialoguesRef.current.has(key)) return;
      const seq =
        ZONE_ENTRY_DIALOGUES[key] ||
        ZONE_ENTRY_DIALOGUES[zoneId] ||
        ZONE_ENTRY_DIALOGUES[zoneId.replace(/^[a-z]{2}_/, '')];
      if (!seq) return;
      seenZoneDialoguesRef.current.add(key);
      openDialogue({
        sequence: seq,
        after: 'resume',
        regionId,
      });
    },
    [openDialogue],
  );

  const updateSave = useCallback((updater: (prev: PlayerSave) => PlayerSave) => {
    setSave((prev) => {
      const next = updater(prev);
      persistSave(next);
      engineRef.current?.syncSave(next);
      return next;
    });
  }, []);

  const handleBattleEnd = useCallback(
    (rawResult: BattleResult) => {
      setBattleInProgress(false);
      let levelsGained = 0;

      setSave((prev) => {
        let xp = prev.xp + rawResult.xpEarned;
        let level = prev.level;
        let skillPoints = prev.skillPoints;
        let attributePoints = prev.attributePoints;

        while (xp >= xpForLevel(level)) {
          xp -= xpForLevel(level);
          level++;
          levelsGained++;
          skillPoints += 1;
          attributePoints += 2;
        }

        const conquered = rawResult.victory
          ? Array.from(new Set([...prev.conqueredRegions, rawResult.regionId]))
          : prev.conqueredRegions;
        const unlockedChronicles = rawResult.victory
          ? Array.from(new Set([...(prev.unlockedChronicles ?? []), rawResult.regionId]))
          : prev.unlockedChronicles ?? [];
        const fragments =
          rawResult.fragmentEarned
            ? Array.from(new Set([...prev.fragments, rawResult.fragmentEarned]))
            : prev.fragments;

        // Auto-select next unlocked region after first clear
        let nextRegion = prev.selectedRegion;
        if (rawResult.firstClear) {
          const curIdx = REGIONS.findIndex((r) => r.id === rawResult.regionId);
          if (curIdx >= 0 && curIdx + 1 < REGIONS.length) {
            nextRegion = REGIONS[curIdx + 1].id;
          }
        }

        const updated: PlayerSave = {
          ...prev,
          level,
          xp,
          essence: prev.essence + rawResult.essenceEarned,
          skillPoints,
          attributePoints,
          conqueredRegions: conquered,
          unlockedChronicles,
          fragments,
          selectedRegion: nextRegion,
          totalKills: prev.totalKills + rawResult.kills,
          totalExecutions: prev.totalExecutions + rawResult.executions,
          lastSanctuary:
            rawResult.victory && prev.lastSanctuary?.regionId === rawResult.regionId
              ? null
              : prev.lastSanctuary,
        };
        persistSave(updated);
        engineRef.current?.syncSave(updated);
        return updated;
      });

      const finalResult: BattleResult = {
        ...rawResult,
        leveledUp: levelsGained > 0,
        levelsGained,
      };
      setLastResult(finalResult);
      const nextMode: GameMode = rawResult.isFinalVictory
        ? 'ending_choice'
        : rawResult.victory
        ? 'victory'
        : 'defeat';
      if (rawResult.victory) {
        openDialogue({
          sequence: VICTORY_DIALOGUES[rawResult.regionId],
          after: 'victory_end',
          regionId: rawResult.regionId,
          nextMode,
        });
      } else {
        setMode(nextMode);
      }
    },
    [openDialogue],
  );

  const handleCheckpointSave = useCallback(
    (checkpoint: NonNullable<PlayerSave['lastSanctuary']>, litIds: string[]) => {
      updateSave((prev) => ({
        ...prev,
        lastSanctuary: checkpoint,
        litSanctuaryIds: Array.from(new Set([...(prev.litSanctuaryIds ?? []), ...litIds])),
      }));
    },
    [updateSave],
  );

  const handleLootDrop = useCallback(
    (matId: MaterialId, qty: number) => {
      updateSave((prev) => ({
        ...prev,
        materials: {
          ...(prev.materials ?? {}),
          [matId]: (prev.materials?.[matId] ?? 0) + qty,
        },
      }));
    },
    [updateSave],
  );

  const handleChestOpened = useCallback(
    (chestId: string, essence: number, materials: Partial<Record<MaterialId, number>>) => {
      updateSave((prev) => {
        const nextMats = { ...(prev.materials ?? {}) };
        for (const [k, v] of Object.entries(materials)) {
          const id = k as MaterialId;
          nextMats[id] = (nextMats[id] ?? 0) + (v ?? 0);
        }
        return {
          ...prev,
          essence: prev.essence + essence,
          materials: nextMats,
          openedChests: Array.from(new Set([...(prev.openedChests ?? []), chestId])),
        };
      });
    },
    [updateSave],
  );

  const handleFortressInteract = useCallback(
    (npcId: string) => {
      if (
        npcId === 'war_table' ||
        npcId === 'throne_room' ||
        npcId === 'armory' ||
        npcId === 'library' ||
        npcId === 'forge_anvil'
      ) {
        const section: 'war_table' | 'throne_room' | 'armory' | 'library' =
          npcId === 'forge_anvil' ? 'armory' : npcId;
        dialogueOpenRef.current = false;
        setActiveDialogue(null);
        engineRef.current?.setDialogueOpen(false);
        engineRef.current?.setMode('paused');
        setCourtSection(section);
        setMode('court');
        return;
      }
      const seq = FORTRESS_DIALOGUES[npcId];
      if (seq) {
        openDialogue({
          sequence: seq,
          after: 'resume',
        });
      }
    },
    [openDialogue],
  );

  const handleDialogueChoice = useCallback(
    (choice: DialogueChoice) => {
      updateSave((prev) => {
        const nextFlags = choice.storyFlag
          ? Array.from(new Set([...(prev.storyFlags ?? []), choice.storyFlag]))
          : prev.storyFlags ?? [];
        const nextAlign = {
          ruin: prev.choiceAlignments?.ruin ?? 0,
          sorrow: prev.choiceAlignments?.sorrow ?? 0,
          mercy: prev.choiceAlignments?.mercy ?? 0,
          tyranny: prev.choiceAlignments?.tyranny ?? 0,
        };
        if (choice.alignment) {
          nextAlign[choice.alignment] = (nextAlign[choice.alignment] ?? 0) + 1;
        }
        const nextMats = { ...(prev.materials ?? {}) };
        if (choice.rewardMaterial) {
          nextMats[choice.rewardMaterial] = (nextMats[choice.rewardMaterial] ?? 0) + 1;
        }
        return {
          ...prev,
          essence: prev.essence + (choice.rewardEssence ?? 0),
          materials: nextMats,
          storyFlags: nextFlags,
          choiceAlignments: nextAlign,
        };
      });
    },
    [updateSave],
  );

  const handleCycleTactic = useCallback(() => {
    updateSave((prev) => {
      const current = prev.tactics?.doctrine ?? 'aggressive_vanguard';
      const idx = ARMY_TACTICS.findIndex((t) => t.doctrine === current);
      const nextDef = ARMY_TACTICS[(idx + 1) % ARMY_TACTICS.length];
      return {
        ...prev,
        tactics: {
          ...(prev.tactics ?? {
            doctrine: 'aggressive_vanguard',
            formation: 'wedge',
            prioritizeRanged: true,
            veydranGuardSovereign: false,
          }),
          doctrine: nextDef.doctrine,
          veydranGuardSovereign: nextDef.doctrine === 'sovereign_bastion',
        },
      };
    });
  }, [updateSave]);

  const enterFortress = useCallback(() => {
    setBattleInProgress(true);
    setMode('playing');
    if (engineRef.current?.isInFortress()) {
      engineRef.current?.setMode('playing');
      return;
    }
    engineRef.current?.enterFortress(saveRef.current, false);
  }, []);

  const handleLoginPlay = useCallback(() => {
    const s = saveRef.current;
    const last = s.lastSanctuary;
    const hasActiveFront =
      !!last &&
      !!last.regionId &&
      !s.conqueredRegions.includes(last.regionId);
    if (hasActiveFront && last) {
      setBattleInProgress(true);
      setMode('playing');
      const nextSave: PlayerSave = { ...s, selectedRegion: last.regionId };
      saveRef.current = nextSave;
      setSave(nextSave);
      engineRef.current?.startBattle(nextSave);
    } else {
      enterFortress();
    }
  }, [enterFortress]);

  // Mount Three.js engine once
  useEffect(() => {
    if (!canvasHostRef.current) return;
    const engine = new SovereignEngine(canvasHostRef.current, saveRef.current, {
      onHudUpdate: setHud,
      onBattleEnd: handleBattleEnd,
      onBossEncounter: handleBossEncounter,
      onMidBossDefeated: handleMidBossDefeated,
      onZoneEnter: handleZoneEnter,
      onCheckpointSave: handleCheckpointSave,
      onLootDrop: handleLootDrop,
      onChestOpened: handleChestOpened,
      onFortressInteract: handleFortressInteract,
      onTacticCycled: handleCycleTactic,
    });
    engineRef.current = engine;
    return () => {
      engine.dispose();
      engineRef.current = null;
    };
  }, [
    handleBattleEnd,
    handleBossEncounter,
    handleMidBossDefeated,
    handleZoneEnter,
    handleCheckpointSave,
    handleLootDrop,
    handleChestOpened,
    handleFortressInteract,
    handleCycleTactic,
  ]);

  // Global pause shortcut (Escape)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (dialogueOpenRef.current || chronicleOpenRef.current) return;
      if (e.code === 'Escape') {
        if (modeRef.current === 'playing') {
          engineRef.current?.playPauseSfx(true);
          engineRef.current?.setMode('paused');
          setMode('paused');
        } else if (modeRef.current === 'paused') {
          engineRef.current?.playPauseSfx(false);
          engineRef.current?.setMode('playing');
          setMode('playing');
        } else if (modeRef.current === 'court' && battleInProgress) {
          engineRef.current?.playPauseSfx(false);
          engineRef.current?.setMode('playing');
          setMode('playing');
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [battleInProgress]);

  const startRegionBattle = useCallback(
    (regionId: RegionId) => {
      const nextSave: PlayerSave = { ...saveRef.current, selectedRegion: regionId };
      saveRef.current = nextSave;
      setSave(nextSave);
      persistSave(nextSave);
      for (const k of Array.from(seenBossDialoguesRef.current)) {
        if (k === regionId || k.startsWith(`${regionId}:`)) {
          seenBossDialoguesRef.current.delete(k);
        }
      }
      seenZoneDialoguesRef.current.clear();
      setBattleInProgress(true);
      setMode('playing');
      engineRef.current?.startBattle(nextSave);

      let seenPrologue = false;
      try {
        seenPrologue = window.localStorage.getItem(PROLOGUE_KEY) === '1';
      } catch {
        seenPrologue = true;
      }

      if (!seenPrologue) {
        try {
          window.localStorage.setItem(PROLOGUE_KEY, '1');
        } catch {
          // ignore storage errors
        }
        openDialogue({
          sequence: PROLOGUE_SEQUENCE,
          after: 'region_intro',
          regionId,
        });
      } else {
        openDialogue({
          sequence: REGION_INTROS[regionId],
          after: 'resume',
          regionId,
        });
      }
    },
    [openDialogue],
  );

  const openCourt = useCallback(
    (section: 'all' | 'war_table' | 'throne_room' | 'armory' | 'library' = 'war_table') => {
      dialogueOpenRef.current = false;
      setActiveDialogue(null);
      engineRef.current?.setDialogueOpen(false);
      engineRef.current?.setMode(
        battleInProgress || engineRef.current?.isInFortress() ? 'paused' : 'title',
      );
      setCourtSection(section);
      setMode('court');
    },
    [battleInProgress],
  );

  const openChronicle = useCallback(() => {
    if (modeRef.current === 'playing') {
      engineRef.current?.setDialogueOpen(true);
    }
    setChronicleOpen(true);
  }, []);

  const closeChronicle = useCallback(() => {
    setChronicleOpen(false);
    if (!dialogueOpenRef.current) {
      engineRef.current?.setDialogueOpen(false);
    }
  }, []);

  const resumeBattle = useCallback(() => {
    engineRef.current?.setMode('playing');
    setMode('playing');
  }, []);

  const chooseEnding = useCallback(
    (endingId: EndingId) => {
      setSelectedEnding(endingId);
      updateSave((prev) => ({
        ...prev,
        unlockedEndings: Array.from(new Set([...prev.unlockedEndings, endingId])),
      }));
      setMode('ending');
    },
    [updateSave],
  );

  const beginNewGamePlus = useCallback(() => {
    updateSave((prev) => ({
      ...prev,
      conqueredRegions: [],
      unlockedChronicles: Array.from(
        new Set([...(prev.unlockedChronicles ?? []), ...prev.conqueredRegions]),
      ),
      selectedRegion: 'ashen_throne',
      newGamePlus: prev.newGamePlus + 1,
      lastSanctuary: null,
      litSanctuaryIds: [],
    }));
    setMode('court');
  }, [updateSave]);

  const resetCampaign = useCallback(() => {
    const fresh = structuredClone(DEFAULT_SAVE);
    persistSave(fresh);
    setSave(fresh);
    setBattleInProgress(false);
    engineRef.current?.syncSave(fresh);
    setMode('title');
    engineRef.current?.setMode('title');
  }, []);

  const activeRegion = getRegionById(save.selectedRegion);
  const endingDef = ENDINGS.find((e) => e.id === selectedEnding) || ENDINGS[0];
  const hasProgress = save.conqueredRegions.length > 0 || save.totalKills > 0;

  return (
    <div className="relative w-full h-full overflow-hidden bg-[#09080c]">
      {/* Dedicated WebGL Mount */}
      <div ref={canvasHostRef} className="fixed inset-0 w-full h-full" />

      {/* TITLE SCREEN */}
      {mode === 'title' && (
        <div className="fixed inset-0 z-20 flex flex-col justify-between p-8 sm:p-14 bg-gradient-to-r from-[#060508]/88 via-[#060508]/36 to-transparent">
          <div className="flex items-center justify-between text-xs text-[#c8beb0]">
            <span className="font-display tracking-[0.26em] text-[#c8a86b]">
              The Infernal Empire
            </span>
            {hasProgress && (
              <span className="font-mono tabular-nums text-[#b8afa2]">
                Level {save.level} · {save.conqueredRegions.length}/{REGIONS.length} Territories
              </span>
            )}
          </div>

          <div className="flex items-end justify-between gap-8">
            <div className="max-w-2xl space-y-5">
              <div className="h-px w-24 bg-[#c8a86b]/70" />
              <h1
                className="font-display text-5xl sm:text-7xl font-semibold tracking-[0.06em] text-[#f2ece1] leading-[1.04] [text-wrap:balance]"
                style={{ textShadow: '0 8px 36px rgba(0,0,0,0.92)' }}
              >
                Sovereign of Sorrow
              </h1>
              <p className="text-sm sm:text-base text-[#d5cdc2] leading-relaxed max-w-xl">
                “They mistook his silence for weakness. They will remember it as the silence before
                extinction.”
              </p>
              <div className="pt-4 flex flex-wrap items-center gap-3">
                <button
                  onClick={handleLoginPlay}
                  className="px-12 py-4 text-base font-display font-semibold tracking-[0.22em] uppercase bg-[#c8382b] text-[#f5efe6] hover:bg-[#da4839] border border-[#f5be58]/35 transition-colors cursor-pointer"
                >
                  PLAY
                </button>
                <button
                  onClick={() => setStudioOpen(true)}
                  className="flex items-center gap-2 px-6 py-4 text-sm font-display tracking-[0.18em] uppercase bg-[#0e0b16]/90 text-[#f0d28d] border border-[#c8a86b]/55 hover:border-[#f5d58c] hover:bg-[#1a1428] transition-colors cursor-pointer"
                >
                  <Box className="w-4 h-4" />
                  Inspect 3D Model
                </button>
              </div>
            </div>

            {/* Chaein Painted Gothic Portrait Frame */}
            <div className="hidden lg:block relative w-56 xl:w-64 shrink-0 bg-[#08060c]/88 border border-[#c8a86b]/40 p-1.5 shadow-[0_18px_48px_rgba(0,0,0,0.9)]">
              <span className="absolute -left-px -top-px w-2.5 h-2.5 border-t border-l border-[#f0d28d]" />
              <span className="absolute -right-px -top-px w-2.5 h-2.5 border-t border-r border-[#f0d28d]" />
              <span className="absolute -left-px -bottom-px w-2.5 h-2.5 border-b border-l border-[#f0d28d]" />
              <span className="absolute -right-px -bottom-px w-2.5 h-2.5 border-b border-r border-[#f0d28d]" />
              <div className="relative aspect-[3/4] overflow-hidden bg-[#050408]">
                <img
                  src={ASSETS.portraitForsakenSovereign}
                  alt="Chaein, King of Sorrow and Destruction"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover object-top"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#08060c]/85 via-transparent to-transparent" />
              </div>
              <div className="pt-2 pb-1 px-1 flex items-center justify-between text-[10px] font-mono tracking-[0.14em] text-[#c8beb0]">
                <span className="text-[#f0d28d]">CHAEIN</span>
                <span className="text-[#b47bff]">LVL {save.level}</span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 text-xs text-[#9e968d]">
            <span>
              WASD Move · Space Jump / ×2 Fly · Look Down Dive · Z Roll · C Block · Shift Sprint · Cursor / Q,E Camera · LMB Attack · RMB Heavy · R Form · 1-4 Skills · G Ultimate · V Execute/Rest · X Flask · H Cursor · M Map · Esc Court
            </span>
          </div>
        </div>
      )}

      {/* COMBAT HUD — completely hidden during dialogue */}
      {mode === 'playing' && !activeDialogue && (
        <CombatHud
          hud={hud}
          region={activeRegion}
          conqueredRegions={save.conqueredRegions}
          onOpenCourt={() => openCourt('war_table')}
          onOpenChronicle={openChronicle}
          onToggleMute={() => engineRef.current?.toggleMute()}
          onToggleCursor={() => engineRef.current?.toggleCursorVisibility()}
          onLightAttack={() => engineRef.current?.triggerLightAttack()}
          onHeavyAttack={() => engineRef.current?.triggerHeavyAttack()}
          onBlockStart={() => engineRef.current?.setBlocking(true)}
          onBlockEnd={() => engineRef.current?.setBlocking(false)}
          onRoll={() => engineRef.current?.triggerRoll()}
          onJump={() => engineRef.current?.triggerJump()}
          onSprintChange={(held) => engineRef.current?.setSprinting(held)}
          onSkill1={() => engineRef.current?.triggerFormSkill1()}
          onSkill2={() => engineRef.current?.triggerFormSkill2()}
          onSkill3={() => engineRef.current?.triggerFormSkill3()}
          onSkill4={() => engineRef.current?.triggerFormSkill4()}
          onHarvest={() => engineRef.current?.triggerExecuteOrHarvest()}
          onSwitchForm={() => engineRef.current?.triggerSwitchForm()}
          onApocalypse={() => engineRef.current?.triggerApocalypse()}
          onFlask={() => engineRef.current?.triggerFlask()}
          onToggleAutoAim={() => engineRef.current?.toggleAutoAim()}
          onCycleTarget={() => engineRef.current?.cycleRangedTarget()}
          onCycleTactic={handleCycleTactic}
          onEnterFortress={enterFortress}
          onOverlayToggle={(open) => engineRef.current?.setOverlayOpen(open)}
        />
      )}

      {/* PAUSE OVERLAY — low-opacity live canvas with Return button and Skills & Abilities guide */}
      {mode === 'paused' && (() => {
        const equippedWeapon = getWeaponById(save.weapon);
        const sorrowArts = [
          { key: '1', name: 'Soul Drain', desc: 'Siphons spirit from nearby enemies to restore vitality and build Sorrow.' },
          { key: '2', name: 'Wailing Pull', desc: 'Lashes enemies inward with violet chains, staggering and grouping them for cleaves.' },
          { key: '3', name: 'Frost Veil', desc: 'Unleashes a chilling shroud that slows enemy movement and attack tempo.' },
          { key: '4', name: 'Shadow Veil', desc: 'Cloaks His Majesty in darkness. Still vulnerable to damage; enables an instant execution with [LMB] or [V] (100% HP on foes, 20% on bosses), then reveals.' },
        ];
        const ruinArts = [
          { key: '1', name: 'Ruin Lance', desc: 'Hurls a piercing crimson spear of destruction downrange (18 Sorrow).' },
          { key: '2', name: 'Shatter Slam', desc: 'Slams the ground to erupt a shockwave that breaks enemy poise and guard (16 Sorrow).' },
          { key: '3', name: 'Meteor Fall', desc: 'Calls down blazing ruin strikes upon the target area for heavy burst damage (22 Sorrow).' },
          { key: '4', name: 'Crown of Wrath', desc: 'Ignites a sovereign aura that amplifies attack ferocity and strikes surrounding foes (28 Sorrow).' },
        ];
        const coreControls = [
          { key: 'LMB', label: equippedWeapon.isRanged ? 'Shoot' : 'Slash', desc: 'Primary weapon attack combo.' },
          { key: 'RMB', label: equippedWeapon.rmbName || 'Weapon Art', desc: equippedWeapon.rmbDescription || 'Unique signature strike.' },
          { key: 'C', label: 'Block / Parry', desc: 'Mitigate strikes; timed guard triggers a golden parry.' },
          { key: 'Space', label: 'Jump / ×2 Fly', desc: 'Leap, double-tap to soar; look down to dive.' },
          { key: 'Z', label: 'Dodge Roll', desc: 'Quick evasive tumble with brief invulnerability.' },
          { key: 'Shift', label: 'Sprint', desc: 'Consume stamina to rush across the battlefield.' },
          { key: 'R', label: 'Switch Form', desc: 'Toggle between Sorrow and Ruin stances.' },
          { key: 'G', label: 'Mourning Apocalypse', desc: 'At 75% Sorrow, ascend into supreme destruction form.' },
          { key: 'V', label: 'Execute / Interact', desc: 'Execute staggered/stealthed foes (bosses at ≤20% HP), rest, or sit.' },
          { key: 'X', label: 'Blood Flask', desc: 'Restore health from your remaining blood charges.' },
          { key: 'B', label: 'Ash Guard Tactic', desc: 'Cycle battlefield doctrine for allied vanguard units.' },
          { key: 'M', label: 'Map & Vanguard', desc: 'Open realm map, Ash Guard doctrine, and unit health bars.' },
        ];
        return (
          <div className="fixed inset-0 z-40 flex items-center justify-center p-4 sm:p-6 bg-[#06050c]/48 pointer-events-auto overflow-y-auto">
            <div className="w-full max-w-4xl flex flex-col items-center gap-4 my-auto">
              <div className="flex flex-wrap items-center justify-center gap-3">
                <button
                  onClick={() => {
                    engineRef.current?.playPauseSfx(false);
                    engineRef.current?.setMode('playing');
                    setMode('playing');
                  }}
                  className="px-14 py-3.5 font-display text-lg font-semibold tracking-[0.26em] uppercase bg-[#0e0b16]/92 text-[#f2e7cf] border border-[#c8a86b]/80 hover:border-[#f5d58c] hover:bg-[#1a1428] shadow-[0_14px_44px_rgba(0,0,0,0.85)] transition-colors cursor-pointer"
                >
                  Return
                </button>
                <button
                  onClick={() => setStudioOpen(true)}
                  className="flex items-center gap-2 px-6 py-3.5 font-display text-sm font-semibold tracking-[0.18em] uppercase bg-[#0e0b16]/92 text-[#f0d28d] border border-[#c8a86b]/55 hover:border-[#f5d58c] hover:bg-[#1a1428] shadow-[0_14px_44px_rgba(0,0,0,0.85)] transition-colors cursor-pointer"
                >
                  <Box className="w-4 h-4" />
                  Inspect 3D Model
                </button>
              </div>

              <div className="w-full bg-[#09070e]/92 border border-[#c8a86b]/45 shadow-[0_18px_52px_rgba(0,0,0,0.9)] p-4 sm:p-6 space-y-4">
                <div className="flex flex-wrap items-baseline justify-between gap-2 pb-2.5 border-b border-[#c8a86b]/22">
                  <h2 className="font-display text-base sm:text-lg font-semibold tracking-[0.2em] uppercase text-[#f0d28d]">
                    Skills &amp; Abilities
                  </h2>
                  <span className="text-[11px] font-mono text-[#c8beb0]">
                    Equipped: <strong className="text-[#f2e7cf] font-normal">{equippedWeapon.name}</strong>
                    {equippedWeapon.rmbName ? ` · ${equippedWeapon.rmbName}` : ''}
                  </span>
                </div>

                {/* Sorrow & Ruin Stance Arts */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <div className="text-[10.5px] font-display tracking-[0.2em] uppercase text-[#b47bff]">
                      Sorrow Form Arts [R]
                    </div>
                    <div className="space-y-1.5">
                      {sorrowArts.map((a) => (
                        <div key={`sorrow-${a.key}`} className="bg-[#120d1a]/90 border border-[#b47bff]/28 px-3 py-2">
                          <div className="flex items-center gap-2 text-xs font-display text-[#f2ece1]">
                            <span className="px-1.5 py-0.5 text-[9.5px] font-mono bg-[#1f1630] border border-[#b47bff]/55 text-[#dfd0ff]">
                              {a.key}
                            </span>
                            <span>{a.name}</span>
                          </div>
                          <p className="mt-1 text-[11px] leading-snug text-[#c2b8aa]">{a.desc}</p>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="text-[10.5px] font-display tracking-[0.2em] uppercase text-[#e6485e]">
                      Ruin Form Arts [R]
                    </div>
                    <div className="space-y-1.5">
                      {ruinArts.map((a) => (
                        <div key={`ruin-${a.key}`} className="bg-[#160d12]/90 border border-[#e6294b]/28 px-3 py-2">
                          <div className="flex items-center gap-2 text-xs font-display text-[#f2ece1]">
                            <span className="px-1.5 py-0.5 text-[9.5px] font-mono bg-[#291018] border border-[#e6294b]/55 text-[#ffd1d8]">
                              {a.key}
                            </span>
                            <span>{a.name}</span>
                          </div>
                          <p className="mt-1 text-[11px] leading-snug text-[#c2b8aa]">{a.desc}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Core Combat & Controls */}
                <div className="pt-2 border-t border-[#c8a86b]/20 space-y-2">
                  <div className="text-[10.5px] font-display tracking-[0.2em] uppercase text-[#c8a86b]">
                    Combat &amp; Movement
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-1.5">
                    {coreControls.map((c) => (
                      <div key={c.key} className="bg-[#0f0c16]/90 border border-white/10 px-2.5 py-1.5">
                        <div className="flex items-center gap-2 text-[11px] font-display text-[#f2ece1]">
                          <span className="px-1.5 py-px text-[9px] font-mono bg-[#1a1522] border border-[#c8a86b]/45 text-[#f0d28d]">
                            {c.key}
                          </span>
                          <span className="truncate">{c.label}</span>
                        </div>
                        <p className="mt-0.5 text-[10px] leading-snug text-[#b5aba0]">{c.desc}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        );
      })()}

      {/* ROYAL COURT OVERLAY */}
      {mode === 'court' && (
        <RoyalCourt
          save={save}
          lockedSection={courtSection}
          onUpdateSave={updateSave}
          onStartBattle={startRegionBattle}
          onResumeBattle={resumeBattle}
          onEnterFortress={enterFortress}
          canResume={battleInProgress}
          onResetSave={resetCampaign}
          onOpenChronicle={openChronicle}
        />
      )}

      {/* VICTORY / DEFEAT OVERLAY */}
      {(mode === 'victory' || mode === 'defeat') && lastResult && (
        <div className="fixed inset-0 z-30 flex items-center justify-center p-6 bg-[#09080c]/88">
          <div className="w-full max-w-lg bg-[#121017] border border-[#c8a86b]/28 overflow-hidden shadow-[0_24px_70px_rgba(0,0,0,0.92)]">
            {mode === 'victory' && (
              <div className="relative h-44 w-full overflow-hidden border-b border-[#c8a86b]/30">
                <img
                  src={BOSS_DEFEAT_SCENES[lastResult.regionId].imageSrc}
                  alt={BOSS_DEFEAT_SCENES[lastResult.regionId].title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover object-center"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#121017] via-[#121017]/30 to-transparent" />
                <div className="absolute bottom-3 left-6 right-6">
                  <div
                    className="text-[10px] font-display tracking-[0.18em] uppercase"
                    style={{ color: BOSS_DEFEAT_SCENES[lastResult.regionId].accent }}
                  >
                    {BOSS_DEFEAT_SCENES[lastResult.regionId].epitaph}
                  </div>
                </div>
              </div>
            )}
            <div className="p-8 space-y-6">
              <div className="space-y-2">
                <div
                  className="text-xs tracking-wide"
                  style={{ color: mode === 'victory' ? '#c8a86b' : '#c8382b' }}
                >
                  {getRegionById(lastResult.regionId).name}
                </div>
                <h2 className="font-display text-3xl font-semibold text-[#ece6dc]">
                  {mode === 'victory'
                    ? BOSS_DEFEAT_SCENES[lastResult.regionId].title
                    : 'The Crown Fractures'}
                </h2>
              </div>

            <div className="divide-y divide-white/10 text-sm">
              <div className="py-2.5 flex justify-between">
                <span className="text-[#9e968d]">Enemies Slain</span>
                <span className="font-mono tabular-nums">{lastResult.kills}</span>
              </div>
              <div className="py-2.5 flex justify-between">
                <span className="text-[#9e968d]">Executions</span>
                <span className="font-mono tabular-nums">{lastResult.executions}</span>
              </div>
              <div className="py-2.5 flex justify-between">
                <span className="text-[#9e968d]">Essence Harvested</span>
                <span className="font-mono tabular-nums text-[#c8a86b]">
                  +{lastResult.essenceEarned}
                </span>
              </div>
              <div className="py-2.5 flex justify-between">
                <span className="text-[#9e968d]">Experience Gained</span>
                <span className="font-mono tabular-nums">+{lastResult.xpEarned} XP</span>
              </div>
              {lastResult.fragmentEarned && (
                <div className="py-2.5 flex justify-between">
                  <span className="text-[#9e968d]">Primordial Fragment</span>
                  <span className="text-[#5ec2d4]">{lastResult.fragmentEarned}</span>
                </div>
              )}
              {lastResult.leveledUp && (
                <div className="py-2.5 flex justify-between text-[#e6c88a]">
                  <span>Ascension</span>
                  <span className="font-mono tabular-nums">
                    +{lastResult.levelsGained} Level{lastResult.levelsGained > 1 ? 's' : ''}
                  </span>
                </div>
              )}
            </div>

            <div className="flex flex-wrap gap-3 pt-2">
              <button
                onClick={() => openCourt('war_table')}
                className="flex-1 py-2.5 text-sm font-semibold bg-[#c8382b] text-[#ece6dc] hover:bg-[#d94638] transition-colors cursor-pointer"
              >
                Return to War Table
              </button>
              <button
                onClick={() => startRegionBattle(lastResult.regionId)}
                className="px-5 py-2.5 text-sm font-medium border border-[#c8a86b]/35 text-[#ece6dc] hover:border-[#c8a86b]/70 transition-colors cursor-pointer"
              >
                {mode === 'victory' ? 'Fight Again' : 'Retry'}
              </button>
            </div>
            </div>
          </div>
        </div>
      )}

      {/* FINAL ENDING CHOICE */}
      {mode === 'ending_choice' && (() => {
        const recommendedId = evaluateRecommendedEnding(save);
        return (
          <div className="fixed inset-0 z-40 flex items-center justify-center p-6 bg-[#09080c]/92 overflow-y-auto">
            <img
              src={ENDING_IMAGE_MAP[recommendedId] || ASSETS.endingSovereign}
              alt="Shattered imperial citadel doors"
              referrerPolicy="no-referrer"
              className="fixed inset-0 w-full h-full object-cover opacity-26 pointer-events-none"
            />
            <div className="relative z-10 w-full max-w-5xl space-y-6 my-auto">
              <div className="text-center space-y-2">
                <div className="text-xs text-[#c8a86b]">The First Sovereign Has Fallen</div>
                <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#ece6dc]">
                  Decree the Fate of Hell
                </h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {ENDINGS.map((end) => {
                  const isRec = end.id === recommendedId;
                  return (
                    <button
                      key={end.id}
                      onClick={() => chooseEnding(end.id)}
                      className={`group text-left bg-[#121017]/92 border transition-colors flex flex-col justify-between overflow-hidden cursor-pointer ${
                        isRec
                          ? 'border-[#e8c47a] shadow-[0_0_24px_rgba(232,196,122,0.22)]'
                          : 'border-[#c8a86b]/25 hover:border-[#c8a86b]'
                      }`}
                    >
                      <div className="relative h-28 w-full overflow-hidden bg-[#08060c]">
                        <img
                          src={ENDING_IMAGE_MAP[end.id]}
                          alt={end.title}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-[#121017] via-transparent to-transparent" />
                      </div>
                      <div className="p-4 flex flex-col justify-between gap-3 flex-1">
                        <div className="space-y-1.5">
                          <div className="flex items-center justify-between text-[10px] font-mono">
                            <span style={{ color: end.accent }}>{end.numeral}</span>
                            {isRec && <span className="text-[#e8c47a]">SHAPED BY CHOICES</span>}
                          </div>
                          <h3 className="font-display text-base font-semibold text-[#ece6dc]">
                            {end.title}
                          </h3>
                          <div className="text-[11px] text-[#9e968d]">{end.subtitle}</div>
                          <p className="text-xs text-[#c8beb0] leading-relaxed line-clamp-3">
                            {end.epilogue}
                          </p>
                        </div>
                        <div className="text-xs font-semibold text-[#c8a86b]">Choose Destiny</div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        );
      })()}

      {/* ENDING EPILOGUE */}
      {mode === 'ending' && (
        <div className="fixed inset-0 z-40 flex items-end p-8 sm:p-16 bg-[#09080c]">
          <img
            src={ENDING_IMAGE_MAP[endingDef.id] || ASSETS.endingSovereign}
            alt={endingDef.title}
            referrerPolicy="no-referrer"
            className="fixed inset-0 w-full h-full object-cover opacity-65"
          />
          <div className="fixed inset-0 bg-gradient-to-t from-[#09080c] via-[#09080c]/55 to-transparent" />
          <div className="relative z-10 max-w-2xl space-y-5">
            <div className="text-xs tracking-wide" style={{ color: endingDef.accent }}>
              {endingDef.numeral} · {endingDef.subtitle}
            </div>
            <h2 className="font-display text-4xl sm:text-5xl font-semibold text-[#ece6dc]">
              {endingDef.title}
            </h2>
            <p className="text-base text-[#d5cdc2] leading-relaxed">{endingDef.epilogue}</p>
            <div className="pt-2 flex flex-wrap gap-3">
              <button
                onClick={beginNewGamePlus}
                className="px-6 py-3 text-sm font-semibold bg-[#c8a86b] text-[#09080c] hover:bg-[#d8b97d] transition-colors cursor-pointer"
              >
                Begin New Cycle (NG+)
              </button>
              <button
                onClick={() => openCourt('war_table')}
                className="px-6 py-3 text-sm font-medium bg-[#121017]/88 border border-[#c8a86b]/35 text-[#ece6dc] hover:border-[#c8a86b]/70 transition-colors cursor-pointer"
              >
                Return to War Table
              </button>
            </div>
          </div>
        </div>
      )}

      {/* STORY / BOSS DIALOGUE OVERLAY */}
      {activeDialogue && (
        <DialogueOverlay
          sequence={activeDialogue.sequence}
          onComplete={handleDialogueComplete}
          onChoiceSelect={handleDialogueChoice}
          onTypeTick={() => engineRef.current?.playDialogueTick()}
          sceneBackdrop={
            activeDialogue.sceneBackdrop ??
            (activeDialogue.after === 'victory_end' && activeDialogue.regionId
              ? BOSS_DEFEAT_SCENES[activeDialogue.regionId].imageSrc
              : undefined)
          }
          sceneEpitaph={
            activeDialogue.sceneEpitaph ??
            (activeDialogue.after === 'victory_end' && activeDialogue.regionId
              ? BOSS_DEFEAT_SCENES[activeDialogue.regionId].epitaph
              : undefined)
          }
          sceneAccent={
            activeDialogue.sceneAccent ??
            (activeDialogue.after === 'victory_end' && activeDialogue.regionId
              ? BOSS_DEFEAT_SCENES[activeDialogue.regionId].accent
              : undefined)
          }
        />
      )}

      {/* CHRONICLE & LORE MODAL */}
      {chronicleOpen && <ChronicleModal save={save} onClose={closeChronicle} />}

      {/* 3D ASSET TURNTABLE STUDIO (Front / Side / Rear / 3/4 / Close-Up) */}
      {studioOpen && (
        <AssetInspectorModal
          initialWeapon={save.weapon}
          onClose={() => setStudioOpen(false)}
        />
      )}
    </div>
  );
}
