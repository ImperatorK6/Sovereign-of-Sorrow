import { useCallback, useEffect, useRef, useState } from 'react';
import { BookOpen } from 'lucide-react';
import { ChronicleModal } from './components/ChronicleModal';
import { CombatHud } from './components/CombatHud';
import { DialogueOverlay } from './components/DialogueOverlay';
import { RoyalCourt } from './components/RoyalCourt';
import {
  ASSETS,
  DEFAULT_SAVE,
  ENDINGS,
  getRegionById,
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
  PROLOGUE_SEQUENCE,
  REGION_INTROS,
  VICTORY_DIALOGUES,
  ZONE_ENTRY_DIALOGUES,
} from './game/story';
import {
  BattleResult,
  EndingId,
  GameMode,
  HudSnapshot,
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
  const [battleInProgress, setBattleInProgress] = useState(false);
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
    });
    engineRef.current = engine;
    return () => {
      engine.dispose();
      engineRef.current = null;
    };
  }, [handleBattleEnd, handleBossEncounter, handleMidBossDefeated, handleZoneEnter, handleCheckpointSave]);

  // Global court shortcut (Escape ONLY — C is reserved for Block!)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (dialogueOpenRef.current || chronicleOpenRef.current) return;
      if (e.code === 'Escape') {
        if (modeRef.current === 'playing') {
          engineRef.current?.setMode('paused');
          setMode('court');
        } else if (modeRef.current === 'court' && battleInProgress) {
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

  const openCourt = useCallback(() => {
    dialogueOpenRef.current = false;
    setActiveDialogue(null);
    engineRef.current?.setDialogueOpen(false);
    engineRef.current?.setMode(battleInProgress ? 'paused' : 'title');
    setMode('court');
  }, [battleInProgress]);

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
              <div className="pt-3 flex flex-wrap items-center gap-4">
                <button
                  onClick={() => startRegionBattle(save.selectedRegion)}
                  className="px-8 py-3.5 text-sm font-semibold tracking-wide bg-[#c8382b] text-[#f5efe6] hover:bg-[#da4839] border border-[#f5be58]/25 transition-colors cursor-pointer"
                >
                  {hasProgress ? 'Continue Campaign' : 'Enter Battle'}
                </button>
                <button
                  onClick={openCourt}
                  className="px-7 py-3.5 text-sm font-medium tracking-wide bg-[#0b0910]/85 border border-[#c8a86b]/45 text-[#ece6dc] hover:border-[#c8a86b] transition-colors cursor-pointer"
                >
                  Royal Court
                </button>
                <button
                  onClick={openChronicle}
                  className="px-6 py-3.5 text-sm font-medium tracking-wide bg-[#0b0910]/85 border border-[#b47bff]/40 text-[#e4d9f2] hover:border-[#b47bff] transition-colors cursor-pointer flex items-center gap-2"
                >
                  <BookOpen className="w-4 h-4 text-[#b47bff]" />
                  <span>Chronicle</span>
                </button>
              </div>
            </div>

            {/* Sovereign Painted Gothic Portrait Frame */}
            <div className="hidden lg:block relative w-56 xl:w-64 shrink-0 bg-[#08060c]/88 border border-[#c8a86b]/40 p-1.5 shadow-[0_18px_48px_rgba(0,0,0,0.9)]">
              <span className="absolute -left-px -top-px w-2.5 h-2.5 border-t border-l border-[#f0d28d]" />
              <span className="absolute -right-px -top-px w-2.5 h-2.5 border-t border-r border-[#f0d28d]" />
              <span className="absolute -left-px -bottom-px w-2.5 h-2.5 border-b border-l border-[#f0d28d]" />
              <span className="absolute -right-px -bottom-px w-2.5 h-2.5 border-b border-r border-[#f0d28d]" />
              <div className="relative aspect-[3/4] overflow-hidden bg-[#050408]">
                <img
                  src={ASSETS.portraitForsakenSovereign}
                  alt="The Forsaken Sovereign"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover object-top"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#08060c]/85 via-transparent to-transparent" />
              </div>
              <div className="pt-2 pb-1 px-1 flex items-center justify-between text-[10px] font-mono tracking-[0.14em] text-[#c8beb0]">
                <span className="text-[#f0d28d]">THE FORSAKEN</span>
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

      {/* COMBAT HUD */}
      {mode === 'playing' && (
        <CombatHud
          hud={hud}
          region={activeRegion}
          conqueredRegions={save.conqueredRegions}
          onOpenCourt={openCourt}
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
        />
      )}

      {/* ROYAL COURT OVERLAY */}
      {mode === 'court' && (
        <RoyalCourt
          save={save}
          onUpdateSave={updateSave}
          onStartBattle={startRegionBattle}
          onResumeBattle={resumeBattle}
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
                onClick={openCourt}
                className="flex-1 py-2.5 text-sm font-semibold bg-[#c8382b] text-[#ece6dc] hover:bg-[#d94638] transition-colors cursor-pointer"
              >
                Return to Court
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
      {mode === 'ending_choice' && (
        <div className="fixed inset-0 z-40 flex items-center justify-center p-6 bg-[#09080c]/92">
          <img
            src={ASSETS.endingSovereign}
            alt="Shattered imperial citadel doors"
            referrerPolicy="no-referrer"
            className="fixed inset-0 w-full h-full object-cover opacity-28 pointer-events-none"
          />
          <div className="relative z-10 w-full max-w-4xl space-y-6">
            <div className="text-center space-y-2">
              <div className="text-xs text-[#c8a86b]">The First Sovereign Has Fallen</div>
              <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#ece6dc]">
                Decree the Fate of Hell
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {ENDINGS.map((end) => (
                <button
                  key={end.id}
                  onClick={() => chooseEnding(end.id)}
                  className="text-left p-6 bg-[#121017]/92 border border-[#c8a86b]/25 hover:border-[#c8a86b] transition-colors flex flex-col justify-between gap-4 cursor-pointer"
                >
                  <div className="space-y-2">
                    <div className="text-xs" style={{ color: end.accent }}>
                      {end.numeral}
                    </div>
                    <h3 className="font-display text-lg font-semibold text-[#ece6dc]">
                      {end.title}
                    </h3>
                    <div className="text-xs text-[#9e968d]">{end.subtitle}</div>
                    <p className="text-xs text-[#c8beb0] leading-relaxed pt-2">
                      {end.epilogue}
                    </p>
                  </div>
                  <div className="text-xs font-semibold text-[#c8a86b]">Choose Destiny</div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ENDING EPILOGUE */}
      {mode === 'ending' && (
        <div className="fixed inset-0 z-40 flex items-end p-8 sm:p-16 bg-[#09080c]">
          <img
            src={ASSETS.endingSovereign}
            alt="The victorious Sovereign of Sorrow"
            referrerPolicy="no-referrer"
            className="fixed inset-0 w-full h-full object-cover opacity-55"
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
                onClick={openCourt}
                className="px-6 py-3 text-sm font-medium bg-[#121017]/88 border border-[#c8a86b]/35 text-[#ece6dc] hover:border-[#c8a86b]/70 transition-colors cursor-pointer"
              >
                Return to Royal Court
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
    </div>
  );
}
