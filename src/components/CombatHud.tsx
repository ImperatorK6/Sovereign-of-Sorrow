import React, { useEffect, useState } from 'react';
import {
  ArrowUp,
  BookOpen,
  Crosshair,
  Crown,
  DoorOpen,
  Droplets,
  Eye,
  EyeOff,
  Flame,
  Footprints,
  Link2,
  Repeat,
  Shield,
  Skull,
  Sparkles,
  Sword,
  Swords,
  Volume2,
  VolumeX,
  Wind,
  Zap,
} from 'lucide-react';
import { HudSnapshot, RegionDef, RegionId } from '../game/types';
import { JourneyMap } from './JourneyMap';
import { BastionMap } from './BastionMap';

const STAGE_NUMERALS = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII'];

interface CombatHudProps {
  hud: HudSnapshot;
  region: RegionDef;
  conqueredRegions?: RegionId[];
  onOpenCourt: () => void;
  onOpenChronicle: () => void;
  onToggleMute: () => void;
  onToggleCursor?: () => void;
  onLightAttack: () => void;
  onHeavyAttack: () => void;
  onBlockStart: () => void;
  onBlockEnd: () => void;
  onRoll: () => void;
  onJump?: () => void;
  onSprintChange: (held: boolean) => void;
  onSkill1: () => void;
  onSkill2: () => void;
  onSkill3: () => void;
  onSkill4: () => void;
  onHarvest: () => void;
  onSwitchForm: () => void;
  onApocalypse: () => void;
  onFlask: () => void;
  onToggleAutoAim: () => void;
  onCycleTarget: () => void;
  onCycleTactic?: () => void;
  onEnterFortress?: () => void;
  onOverlayToggle?: (open: boolean) => void;
}

export const CombatHud: React.FC<CombatHudProps> = ({
  hud,
  region,
  conqueredRegions = [],
  onOpenCourt,
  onOpenChronicle,
  onToggleMute,
  onToggleCursor,
  onLightAttack,
  onHeavyAttack,
  onBlockStart,
  onBlockEnd,
  onRoll,
  onJump,
  onSprintChange,
  onSkill1,
  onSkill2,
  onSkill3,
  onSkill4,
  onHarvest,
  onSwitchForm,
  onApocalypse,
  onFlask,
  onToggleAutoAim,
  onCycleTarget,
  onCycleTactic,
  onEnterFortress,
  onOverlayToggle,
}) => {
  const [mapOpen, setMapOpen] = useState(false);

  useEffect(() => {
    onOverlayToggle?.(mapOpen);
    return () => {
      if (mapOpen) onOverlayToggle?.(false);
    };
  }, [mapOpen, onOverlayToggle]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code === 'KeyM') {
        setMapOpen((v) => !v);
      } else if (e.code === 'Escape' && mapOpen) {
        e.stopPropagation();
        setMapOpen(false);
      }
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [mapOpen]);

  const hpPct = Math.max(0, Math.min(100, (hud.hp / Math.max(1, hud.maxHp)) * 100));
  const hpGhostPct = Math.max(hpPct, Math.min(100, (hud.hpGhost / Math.max(1, hud.maxHp)) * 100));
  const sorrowPct = Math.max(0, Math.min(100, (hud.sorrow / Math.max(1, hud.maxSorrow)) * 100));
  const stamPct = Math.max(0, Math.min(100, (hud.stamina / Math.max(1, hud.maxStamina)) * 100));
  const stamGhostPct = Math.max(
    stamPct,
    Math.min(100, (hud.staminaGhost / Math.max(1, hud.maxStamina)) * 100),
  );
  const bossPct = Math.max(0, Math.min(100, (hud.bossHp / Math.max(1, hud.bossMaxHp)) * 100));
  const bossGhostPct = Math.max(
    bossPct,
    Math.min(100, (hud.bossHpGhost / Math.max(1, hud.bossMaxHp)) * 100),
  );

  const isSorrow = hud.form === 'sorrow';
  const formColor = hud.apocalypseActive
    ? '#f52855'
    : isSorrow
    ? '#b47bff'
    : '#e6294b';

  const progressPct = Math.round(hud.journeyProgress * 100);
  const apocChargeRatio = hud.apocalypseActive
    ? Math.max(0, Math.min(1, hud.apocalypseTimeLeft / Math.max(1, hud.apocalypseMaxTime)))
    : Math.max(0, Math.min(1, hud.sorrow / Math.max(1, hud.maxSorrow * 0.75)));
  const apocReady = !hud.apocalypseActive && apocChargeRatio >= 1;

  const heavyCdPct =
    hud.heavyMaxCooldown > 0 ? Math.min(100, (hud.heavyCooldown / hud.heavyMaxCooldown) * 100) : 0;
  const skill1CdPct =
    hud.drainMaxCooldown > 0 ? Math.min(100, (hud.drainCooldown / hud.drainMaxCooldown) * 100) : 0;
  const skill2CdPct =
    hud.skill2MaxCooldown > 0
      ? Math.min(100, (hud.skill2Cooldown / hud.skill2MaxCooldown) * 100)
      : 0;
  const skill3CdPct =
    hud.skill3MaxCooldown > 0
      ? Math.min(100, (hud.skill3Cooldown / hud.skill3MaxCooldown) * 100)
      : 0;
  const skill4CdPct =
    hud.skill4MaxCooldown > 0
      ? Math.min(100, (hud.skill4Cooldown / hud.skill4MaxCooldown) * 100)
      : 0;

  // Always-visible skill metadata for both forms
  const ruinCost1 = hud.apocalypseActive ? 0 : 18;
  const ruinCost2 = hud.apocalypseActive ? 0 : 16;
  const ruinCost3 = hud.apocalypseActive ? 0 : 22;
  const ruinCost4 = hud.apocalypseActive ? 0 : 28;
  const sorrowSkill1Ready = isSorrow && hud.drainCooldown <= 0;
  const sorrowSkill2Ready = isSorrow && hud.skill2Cooldown <= 0;
  const sorrowSkill3Ready = isSorrow && hud.skill3Cooldown <= 0;
  const sorrowSkill4Ready = isSorrow && hud.skill4Cooldown <= 0;
  const ruinSkill1Ready = !isSorrow && hud.drainCooldown <= 0 && hud.sorrow >= ruinCost1;
  const ruinSkill2Ready = !isSorrow && hud.skill2Cooldown <= 0 && hud.sorrow >= ruinCost2;
  const ruinSkill3Ready = !isSorrow && hud.skill3Cooldown <= 0 && hud.sorrow >= ruinCost3;
  const ruinSkill4Ready = !isSorrow && hud.skill4Cooldown <= 0 && hud.sorrow >= ruinCost4;

  // Circular SVG ring math for BIG Ultimate centerpiece
  const ringR = 38;
  const ringC = 2 * Math.PI * ringR;
  const ringOffset = ringC * (1 - apocChargeRatio);

  if (hud.isExecutionCam) {
    return null;
  }

  return (
    <div className="fixed inset-0 pointer-events-none select-none z-10 flex flex-col justify-between overflow-hidden">
      {/* Smooth Black Zone Transition Fade Curtain (Door/Passage traversal) */}
      {hud.zoneFadeAlpha > 0.01 && (
        <div
          className="fixed inset-0 bg-[#040307] pointer-events-none z-40"
          style={{ opacity: hud.zoneFadeAlpha }}
        />
      )}

      {/* Dramatic Sanctuary Lit / Rested Full-Screen Fade Curtain */}
      {(hud.sanctuaryScreenAlpha ?? 0) > 0.01 && (
        <div
          className="fixed inset-0 bg-[#030206] pointer-events-none z-50 flex flex-col items-center justify-center px-6"
          style={{ opacity: hud.sanctuaryScreenAlpha }}
        >
          <div className="h-px w-64 sm:w-80 bg-gradient-to-r from-transparent via-[#f0d28d]/80 to-transparent mb-5" />
          <h2
            className="font-display text-3xl sm:text-5xl font-semibold tracking-[0.26em] uppercase text-[#f4d48c] text-center"
            style={{ textShadow: '0 0 36px rgba(244,180,72,0.55)' }}
          >
            {hud.sanctuaryScreenTitle || 'SANCTUARY LIT'}
          </h2>
          {hud.sanctuaryScreenSubtitle && (
            <p className="mt-3 font-display text-xs sm:text-sm tracking-[0.22em] uppercase text-[#c8beb0] text-center">
              {hud.sanctuaryScreenSubtitle}
            </p>
          )}
          <div className="h-px w-64 sm:w-80 bg-gradient-to-r from-transparent via-[#f0d28d]/80 to-transparent mt-5" />
        </div>
      )}

      {/* Visual overlays & floating 3D callouts hidden when map modal is open */}
      {!mapOpen && (
        <>
          {/* Cinematic Letterbox Bars */}
          <div
            className="fixed top-0 left-0 right-0 bg-[#040306] transition-transform duration-200 pointer-events-none z-30"
            style={{
              height: '8.5vh',
              transform: `translateY(${(hud.cinematicBars - 1) * 100}%)`,
            }}
          />
          <div
            className="fixed bottom-0 left-0 right-0 bg-[#040306] transition-transform duration-200 pointer-events-none z-30"
            style={{
              height: '8.5vh',
              transform: `translateY(${(1 - hud.cinematicBars) * 100}%)`,
            }}
          />

          {/* Deep Dark Souls Lens Vignette */}
          <div
            className="fixed inset-0 pointer-events-none"
            style={{
              background:
                'radial-gradient(circle at center, transparent 52%, rgba(3, 2, 5, 0.72) 100%)',
            }}
          />

          {/* Golden Perfect Parry Flash */}
          <div
            className="fixed inset-0 pointer-events-none transition-opacity duration-100"
            style={{
              opacity: hud.parryFlash * 0.34,
              background:
                'radial-gradient(circle at center, transparent 48%, rgba(212, 164, 72, 0.42) 100%)',
            }}
          />

          {/* Hit / Low-HP Crimson Flush */}
          <div
            className="fixed inset-0 transition-opacity duration-150 pointer-events-none"
            style={{
              opacity: Math.max(hud.playerHitFlash * 1.45, hud.lowHpVignette * 0.5),
              background:
                'radial-gradient(circle at center, transparent 50%, rgba(128, 14, 14, 0.55) 100%)',
            }}
          />

          {/* Projected 3D Floating Combat Callouts */}
          <div className="fixed inset-0 pointer-events-none overflow-hidden z-20">
            {/* Ranged Auto-Aim Target Marker Reticle */}
            {!hud.isFortress && hud.activeWeaponIsRanged && hud.autoAimEnabled && hud.lockedTargetScreen && (
              <div
                className="absolute -translate-x-1/2 -translate-y-1/2 pointer-events-none"
                style={{
                  left: `${hud.lockedTargetScreen.x}%`,
                  top: `${hud.lockedTargetScreen.y}%`,
                }}
              >
                <div className="relative w-12 h-12 flex items-center justify-center">
                  <span className="absolute left-0 top-0 w-3 h-3 border-t-2 border-l-2 border-[#5ec2d4]" />
                  <span className="absolute right-0 top-0 w-3 h-3 border-t-2 border-r-2 border-[#5ec2d4]" />
                  <span className="absolute left-0 bottom-0 w-3 h-3 border-b-2 border-l-2 border-[#5ec2d4]" />
                  <span className="absolute right-0 bottom-0 w-3 h-3 border-b-2 border-r-2 border-[#5ec2d4]" />
                  <span className="w-1.5 h-1.5 rotate-45 bg-[#f5be58]" />
                </div>
                <div className="mt-1 flex flex-col items-center gap-0.5 whitespace-nowrap">
                  <div className="w-14 h-1 bg-[#08060c]/90 border border-[#5ec2d4]/45 overflow-hidden">
                    <div
                      className="h-full"
                      style={{
                        width: `${hud.lockedTargetScreen.hpPct}%`,
                        background: hud.lockedTargetScreen.isBoss ? '#e6294b' : '#5ec2d4',
                      }}
                    />
                  </div>
                  <div
                    className="text-[9px] font-mono tracking-wider text-[#e8f7fa] px-1.5 bg-[#060508]/80"
                    style={{ textShadow: '0 1px 4px rgba(0,0,0,0.95)' }}
                  >
                    {hud.lockedTargetScreen.dist}m · TAB
                  </div>
                </div>
              </div>
            )}
            {hud.damageNumbers.map((dn) => {
              const opacity = Math.max(0, 1 - Math.pow(dn.age, 1.7));
              const scale = dn.tone === 'execute' ? 1.48 : dn.tone === 'crit' ? 1.25 : 1.0;
              const color =
                dn.tone === 'execute'
                  ? '#e85d38'
                  : dn.tone === 'crit'
                  ? '#f5be58'
                  : dn.tone === 'sorrow'
                  ? '#b47bff'
                  : dn.tone === 'burn'
                  ? '#ff7a24'
                  : dn.tone === 'ice'
                  ? '#7fd8ff'
                  : dn.tone === 'shock'
                  ? '#ffe96e'
                  : dn.tone === 'poison'
                  ? '#78e86e'
                  : dn.tone === 'player'
                  ? '#e6294b'
                  : '#ece6dc';
              return (
                <div
                  key={dn.id}
                  className="absolute font-display font-bold tabular-nums -translate-x-1/2 -translate-y-1/2"
                  style={{
                    left: `${dn.x}%`,
                    top: `${dn.y}%`,
                    opacity,
                    color,
                    fontSize: dn.tone === 'execute' ? '22px' : dn.tone === 'crit' ? '18px' : '15px',
                    transform: `translate(-50%, -50%) scale(${scale})`,
                    textShadow: '0 2px 12px rgba(0,0,0,0.98)',
                  }}
                >
                  {dn.value}
                </div>
              );
            })}
          </div>
        </>
      )}

      {/* Top Row: Symmetrical Ornate Soulsborne Vitals (Left) + Dead-Center Zone Plaque + Right Actions & Map */}
      <div className="relative z-20 flex items-start justify-between md:grid md:grid-cols-[1fr_auto_1fr] gap-4 px-4 pt-3.5 sm:px-6 sm:pt-4">
        {/* Top-Left: Form Crest + Vital / Sorrow / Stamina Bars (hidden inside unarmed Bastion) */}
        <div className={`flex items-start gap-3 justify-self-start ${mapOpen || hud.isFortress ? 'invisible pointer-events-none' : ''}`}>
          <div
            className="relative w-11 h-11 mt-0.5 flex items-center justify-center bg-[#09070c]/92 border border-[#c8a86b]/45 shrink-0 rotate-45"
            style={{
              boxShadow: `inset 0 0 14px ${formColor}38`,
            }}
          >
            <div className="-rotate-45">
              {hud.apocalypseActive ? (
                <Sparkles className="w-4 h-4 text-[#f5be58]" />
              ) : hud.isBlocking ? (
                <Shield className="w-4 h-4" style={{ color: formColor }} />
              ) : (
                <Flame className="w-4 h-4" style={{ color: formColor }} />
              )}
            </div>
          </div>

          <div className="w-52 sm:w-76 space-y-1.5 pt-0.5">
            {/* Vitality Bar */}
            <div className="relative h-3 bg-[#0a080c]/92 border border-[#c8a86b]/35 shadow-[0_2px_10px_rgba(0,0,0,0.85)]">
              <div
                className="absolute inset-y-0 left-0 bg-[#e8cfa0]/75 transition-[width] duration-75"
                style={{ width: `${hpGhostPct}%` }}
              />
              <div
                className="relative h-full transition-[width] duration-75"
                style={{
                  width: `${hpPct}%`,
                  background: 'linear-gradient(180deg, #a62b24 0%, #7d1915 65%, #4f0e0d 100%)',
                }}
              />
              <span className="absolute -left-px -top-px w-1.5 h-1.5 border-t border-l border-[#d8bc82]" />
              <span className="absolute -right-px -bottom-px w-1.5 h-1.5 border-b border-r border-[#d8bc82]" />
            </div>

            {/* Sorrow / Ascension Bar */}
            <div className="relative h-2 w-[88%] bg-[#0a080c]/92 border border-[#c8a86b]/28 shadow-[0_2px_8px_rgba(0,0,0,0.8)]">
              <div
                className="h-full transition-[width] duration-75"
                style={{
                  width: `${
                    hud.apocalypseActive
                      ? (hud.apocalypseTimeLeft / Math.max(1, hud.apocalypseMaxTime)) * 100
                      : sorrowPct
                  }%`,
                  background: hud.apocalypseActive
                    ? 'linear-gradient(180deg, #f52855 0%, #8f1030 100%)'
                    : isSorrow
                    ? 'linear-gradient(180deg, #b47bff 0%, #5b2d96 100%)'
                    : 'linear-gradient(180deg, #e6294b 0%, #7d1128 100%)',
                }}
              />
            </div>

            {/* Stamina Bar */}
            <div className="relative h-2 w-[78%] bg-[#0a080c]/92 border border-[#c8a86b]/25 shadow-[0_2px_8px_rgba(0,0,0,0.8)]">
              <div
                className="absolute inset-y-0 left-0 bg-[#d8d0b8]/60 transition-[width] duration-75"
                style={{ width: `${stamGhostPct}%` }}
              />
              <div
                className="relative h-full transition-[width] duration-75"
                style={{
                  width: `${stamPct}%`,
                  background: hud.guardBroken
                    ? 'linear-gradient(180deg, #c8382b 0%, #6b1410 100%)'
                    : 'linear-gradient(180deg, #759962 0%, #3d5733 100%)',
                }}
              />
            </div>

            <div className="flex items-center gap-2.5 pt-0.5 text-[10px] font-mono tabular-nums tracking-wider text-[#b8afa2]">
              <span style={{ color: formColor }}>
                {hud.guardBroken
                  ? 'GUARD BROKEN'
                  : hud.isBlocking
                  ? 'GUARDING'
                  : hud.apocalypseActive
                  ? `APOCALYPSE ${hud.apocalypseTimeLeft.toFixed(1)}S`
                  : isSorrow
                  ? 'SORROW'
                  : 'DESTRUCTION'}
              </span>
              <span className="text-[#6d655e]">·</span>
              <span>
                HP {hud.hp}/{hud.maxHp}
              </span>
              <span className="text-[#6d655e] hidden sm:inline">·</span>
              <span className="hidden sm:inline" style={{ color: formColor }}>
                SRW {Math.round(hud.sorrow)}
              </span>
            </div>

            {hud.isStealthed && (
              <div className="inline-flex items-center gap-1.5 px-2 py-0.5 bg-[#191128]/92 border border-[#c4b0ff]/65 text-[9.5px] font-mono tracking-wider text-[#dfd3ff]">
                <EyeOff className="w-3 h-3 text-[#c4b0ff]" />
                <span>SHADOW VEIL · LMB / [V] 100% EXEC</span>
              </div>
            )}

            {/* Deployed Allied Units Health Bars directly under the player's vitals */}
            {!hud.isFortress && hud.alliedUnits && hud.alliedUnits.length > 0 && (
              <div className="pt-2 space-y-1 w-full">
                {hud.alliedUnits.slice(0, 6).map((unit) => {
                  const pct = Math.max(
                    0,
                    Math.min(100, (unit.hp / Math.max(1, unit.maxHp)) * 100),
                  );
                  const roleColor =
                    unit.role === 'veydran'
                      ? '#d8b566'
                      : unit.role === 'commander'
                      ? '#e68a3e'
                      : unit.role === 'mage'
                      ? '#5ec2d4'
                      : '#68b88a';
                  return (
                    <div
                      key={unit.id}
                      className={`w-full bg-[#09070c]/86 border border-white/10 px-2 py-0.5 ${
                        unit.alive ? '' : 'opacity-45'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 text-[9px] font-mono leading-tight">
                        <span
                          className="truncate uppercase tracking-[0.08em]"
                          style={{ color: unit.alive ? roleColor : '#7a726a' }}
                        >
                          {unit.name}
                        </span>
                        <span className="tabular-nums text-[#b8afa2] shrink-0">
                          {unit.alive ? `${Math.round(pct)}%` : 'FALLEN'}
                        </span>
                      </div>
                      <div className="mt-0.5 h-1 w-full bg-[#17121c] overflow-hidden">
                        <div
                          className="h-full"
                          style={{
                            width: `${unit.alive ? pct : 0}%`,
                            backgroundColor: roleColor,
                          }}
                        />
                      </div>
                    </div>
                  );
                })}
                {hud.alliedUnits.length > 6 && (
                  <div className="text-[9px] font-mono text-[#9e968d] pl-0.5">
                    +{hud.alliedUnits.length - 6} Guard Units Deployed
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Top-Center: Borderless Atmospheric Soulsborne Zone Plaque (strictly centered) */}
        <div className={`hidden md:flex justify-self-center flex-col items-center ${mapOpen ? 'md:hidden' : ''}`}>
          {!hud.bossActive && (
            <div className="flex flex-col items-center px-8 py-1.5 bg-gradient-to-r from-transparent via-[#060508]/80 to-transparent">
              <div className="h-px w-52 bg-gradient-to-r from-transparent via-[#c8a86b]/50 to-transparent mb-1" />
              <div className="flex items-center gap-2.5 text-[11px] tracking-[0.14em] text-[#d5cdc2] whitespace-nowrap">
                <span className="font-mono text-[#c8a86b]">
                  ZONE {STAGE_NUMERALS[hud.stageIndex] ?? hud.stageIndex + 1}/
                  {STAGE_NUMERALS[hud.totalStages - 1] ?? hud.totalStages}
                </span>
                <span className="text-[#6d655e]">·</span>
                <span className="font-display font-medium text-[#ece6dc]">
                  {hud.stageName || region.name}
                </span>
                <span className="text-[#6d655e]">·</span>
                <span className="font-mono tabular-nums text-[#b8afa2]">
                  {progressPct}%
                </span>
              </div>
              <div className="h-px w-52 bg-gradient-to-r from-transparent via-[#c8a86b]/32 to-transparent mt-1" />
            </div>
          )}
        </div>

        {/* Top-Right: Audio, Cursor Toggle & Expandable Journey Minimap (Court & Chronicles via ESC / Codex) */}
        <div className="flex flex-col items-end gap-2 justify-self-end">
          {!mapOpen && (
            <div className="flex items-center gap-2 pointer-events-auto">
              <button
                onClick={onToggleCursor}
                title={hud.cursorHidden ? 'Show mouse cursor [H]' : 'Hide mouse cursor [H]'}
                className={`h-9 px-2.5 flex items-center gap-1.5 bg-[#08060b]/88 border text-[10px] font-mono transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  hud.cursorHidden
                    ? 'border-[#5ec2d4]/75 text-[#c7f2fa]'
                    : 'border-[#c8a86b]/25 text-[#d8cfc2] hover:border-[#c8a86b]/65'
                }`}
              >
                {hud.cursorHidden ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                <span className="hidden md:inline">[H]</span>
              </button>
              <button
                onClick={onToggleMute}
                title={hud.muted ? 'Unmute audio' : 'Mute audio'}
                className="h-9 w-9 flex items-center justify-center bg-[#08060b]/88 border border-[#c8a86b]/25 text-[#d8cfc2] hover:border-[#c8a86b]/65 transition-colors cursor-pointer"
              >
                {hud.muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
              </button>
            </div>
          )}
          {!hud.isFortress && (
            <div className={mapOpen ? 'block' : 'hidden sm:block'}>
              <JourneyMap
                hud={hud}
                region={region}
                conqueredRegions={conqueredRegions}
                isOpen={mapOpen}
                onToggleOpen={() => setMapOpen((v) => !v)}
                hideMinimap={mapOpen}
              />
            </div>
          )}

          {/* Army & Tactic Status Readout tucked cleanly above Hit Counter */}
          {!mapOpen && !hud.isFortress && (hud.alliesAlive ?? 0) > 0 && (
            <button
              onClick={onCycleTactic}
              title="Cycle Ash Guard Tactic [B]"
              className="pointer-events-auto w-[164px] bg-[#08060c]/88 border border-[#c8a86b]/32 hover:border-[#c8a86b]/75 px-2.5 py-1.5 text-left transition-colors cursor-pointer"
            >
              <div className="flex items-center justify-between text-[9px] font-mono text-[#c8a86b]">
                <span>ASH GUARD · {hud.alliesAlive}</span>
                <span>[B]</span>
              </div>
              <div className="text-[10.5px] font-display text-[#ece6dc] truncate leading-tight mt-0.5">
                {hud.tacticLabel || 'Crimson Vanguard'}
              </div>
              {hud.allyVeydranHpPct !== undefined && (
                <div className="mt-1 h-1 w-full bg-[#1a1520] overflow-hidden">
                  <div
                    className="h-full bg-[#c8a86b] transition-[width] duration-150"
                    style={{ width: `${Math.max(0, Math.min(100, hud.allyVeydranHpPct))}%` }}
                  />
                </div>
              )}
            </button>
          )}

          {hud.isFortress && (
            <BastionMap
              hud={hud}
              isOpen={mapOpen}
              onToggleOpen={() => setMapOpen((v) => !v)}
              hideMinimap={mapOpen}
            />
          )}

          {/* Hit Counter tucked directly underneath the Zone Map */}
          {!mapOpen && hud.comboCount >= 2 && (
            <div className="pointer-events-none w-[164px] bg-[#08060c]/88 border border-[#c8a86b]/38 px-3 py-1.5 flex items-baseline justify-between shadow-[0_6px_18px_rgba(0,0,0,0.88)]">
              <span className="font-display text-[10px] tracking-[0.22em] text-[#c8a86b]">
                HITS
              </span>
              <span
                className="font-display text-3xl font-bold tabular-nums leading-none"
                style={{
                  color: hud.comboCount >= 10 ? '#f5be58' : '#ece6dc',
                  textShadow: '0 2px 14px rgba(0,0,0,0.95)',
                }}
              >
                {hud.comboCount}
              </span>
            </div>
          )}

          {/* Stacked Combat, Execution, Loot & Tactic Notifications directly beneath the Hits Box */}
          {!mapOpen && hud.notifications && hud.notifications.length > 0 && (
            <div className="pointer-events-none flex flex-col items-end gap-1.5 w-[220px]">
              {hud.notifications.slice(0, 5).map((n) => {
                const alpha =
                  n.age < 0.08
                    ? n.age / 0.08
                    : n.age > 0.72
                    ? Math.max(0, (1 - n.age) / 0.28)
                    : 1;
                const borderHex =
                  n.tone === 'execute'
                    ? '#e6483b'
                    : n.tone === 'loot'
                    ? '#78d4a0'
                    : n.tone === 'chest' || n.tone === 'gold'
                    ? '#e8c47a'
                    : n.tone === 'trap'
                    ? '#f07838'
                    : '#7ca8d8';
                return (
                  <div
                    key={n.id}
                    className="w-full bg-[#08060c]/90 border px-2.5 py-1.5 shadow-[0_6px_18px_rgba(0,0,0,0.88)]"
                    style={{ opacity: alpha, borderColor: `${borderHex}88` }}
                  >
                    <div
                      className="text-[10px] font-display font-semibold tracking-[0.12em] uppercase leading-tight truncate"
                      style={{ color: borderHex }}
                    >
                      {n.title}
                    </div>
                    {n.detail && (
                      <div className="text-[10px] font-mono text-[#d5cdc2] leading-snug truncate">
                        {n.detail}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Subtle First-Person / Fortress indicator (center completely unobstructed — no big intro/ultimate/execution words) */}
      {!mapOpen && (hud.isFirstPerson || (hud.bannerAlpha > 0.05 && hud.bannerTone === 'neutral' && hud.isFortress)) && (
        <div className="fixed top-[14%] left-1/2 -translate-x-1/2 pointer-events-none z-20 flex items-center gap-2 text-[10px] font-mono tracking-[0.18em] text-[#d5cdc2] px-3 py-1 bg-[#060508]/75 border border-[#c8a86b]/25">
          <span>{hud.isFirstPerson ? 'FIRST PERSON · SCROLL OUT' : hud.bannerText}</span>
        </div>
      )}

      {/* BOTTOM REGION: Boss Bar + Contextual Prompts + 3 SEPARATED UNCOMPRESSED COMBAT CLUSTERS */}
      <div className={`relative z-20 flex flex-col items-center gap-2 px-3 pb-3 sm:px-5 sm:pb-4 ${mapOpen ? 'hidden' : ''}`}>
        {/* Authentic Dark Souls Boss Health Bar */}
        {hud.bossActive && (
          <div className="w-full max-w-3xl mb-1 px-2">
            <div className="flex items-baseline justify-between gap-4 mb-1.5 px-1">
              <div className="flex items-baseline gap-3 truncate">
                <span
                  className="font-display text-base sm:text-lg font-medium tracking-[0.14em] text-[#f2ece1]"
                  style={{ textShadow: '0 2px 12px rgba(0,0,0,0.95)' }}
                >
                  {hud.bossName}
                </span>
                <span className="text-[11px] font-display tracking-[0.12em] text-[#b8afa2] truncate hidden sm:inline">
                  {hud.bossPhaseLabel}
                </span>
              </div>
              <span className="text-[11px] font-mono tabular-nums tracking-wider text-[#d8bc82] shrink-0">
                {hud.bossStaggered ? 'STAGGERED · V' : `${hud.bossHp} / ${hud.bossMaxHp}`}
              </span>
            </div>
            <div className="relative h-3.5 bg-[#09070b]/95 border border-[#c8a86b]/55 shadow-[0_4px_18px_rgba(0,0,0,0.95)]">
              <div
                className="absolute inset-y-0 left-0 bg-[#f0d8a8]/75 transition-[width] duration-75"
                style={{ width: `${bossGhostPct}%` }}
              />
              <div
                className="relative h-full transition-[width] duration-75"
                style={{
                  width: `${bossPct}%`,
                  background:
                    hud.bossPhaseIndex === 3
                      ? 'linear-gradient(180deg, #db492b 0%, #8f1611 65%, #4a0a09 100%)'
                      : 'linear-gradient(180deg, #b52d25 0%, #7f1713 65%, #470a09 100%)',
                }}
              />
              {hud.bossIsFinal && (
                <>
                  <span className="absolute top-0 bottom-0 left-1/4 w-px bg-[#060408]/95" />
                  <span className="absolute top-0 bottom-0 left-2/4 w-px bg-[#060408]/95" />
                  <span className="absolute top-0 bottom-0 left-3/4 w-px bg-[#060408]/95" />
                </>
              )}
              <span className="absolute -left-1 -top-1 w-2 h-2 border-t border-l border-[#f0d28d]" />
              <span className="absolute -right-1 -top-1 w-2 h-2 border-t border-r border-[#f0d28d]" />
              <span className="absolute -left-1 -bottom-1 w-2 h-2 border-b border-l border-[#f0d28d]" />
              <span className="absolute -right-1 -bottom-1 w-2 h-2 border-b border-r border-[#f0d28d]" />
            </div>
          </div>
        )}

        {/* Contextual Sanctuary / Relic / Door / Execute / Harvest Prompt */}
        {hud.interactPrompt && !hud.canExecute && (
          <button
            onClick={onHarvest}
            className="pointer-events-auto flex items-center gap-2 font-display text-xs tracking-[0.14em] text-[#f5efe6] bg-[#1d1229]/95 border border-[#b47bff]/75 px-5 py-1.5 cursor-pointer"
          >
            {hud.interactPrompt.includes('Relic') ? (
              <Sparkles className="w-3.5 h-3.5 text-[#b47bff]" />
            ) : (
              <Flame className="w-3.5 h-3.5 text-[#ffae42]" />
            )}
            <span>{hud.interactPrompt.toUpperCase()}</span>
          </button>
        )}

        {hud.doorPrompt && !hud.interactPrompt && !hud.canExecute && (
          <div className="pointer-events-none flex items-center gap-2 font-display text-xs tracking-[0.14em] text-[#f5efe6] bg-[#241a10]/95 border border-[#f0d28d]/80 px-5 py-1.5">
            <DoorOpen className="w-3.5 h-3.5 text-[#f0d28d]" />
            <span>{hud.doorPrompt.toUpperCase()}</span>
          </div>
        )}

        {(hud.canExecute || hud.canHarvestCount > 0) && (
          <button
            onClick={onHarvest}
            className="pointer-events-auto flex items-center gap-2 font-display text-xs tracking-[0.14em] text-[#fae9d8] bg-[#2a0b0a]/95 border border-[#e6294b]/75 px-5 py-1.5 cursor-pointer"
          >
            <Skull className="w-3.5 h-3.5 text-[#f5be58]" />
            <span>
              {hud.canExecute
                ? 'EXECUTE TARGET [V]'
                : `HARVEST ${hud.canHarvestCount} REMNANT${hud.canHarvestCount > 1 ? 'S' : ''} [V]`}
            </span>
          </button>
        )}

        {hud.combatLogEvent && (
          <div className="text-[11px] font-display tracking-[0.12em] text-[#d5cdc2]">
            {hud.combatLogEvent}
          </div>
        )}

        {/* SYMMETRICAL 3-COLUMN GOTHIC COMBAT DECK (hidden inside unarmed Bastion) */}
        {!hud.isFortress && (
        <div className="w-full max-w-[1380px] grid grid-cols-1 lg:grid-cols-[1fr_auto_1fr] items-end gap-3 lg:gap-5 pointer-events-none">
          {/* LEFT WING (6 Uniform Slots): WEAPON & MOVEMENT */}
          <div className="relative w-full max-w-[468px] justify-self-center lg:justify-self-end pointer-events-auto bg-[#08060c]/92 border border-[#c8a86b]/42 px-3 pt-2 pb-2.5 shadow-[0_12px_32px_rgba(0,0,0,0.92)]">
            <span className="absolute -left-px -top-px w-2.5 h-2.5 border-t border-l border-[#f0d28d]" />
            <span className="absolute -right-px -top-px w-2.5 h-2.5 border-t border-r border-[#f0d28d]" />
            <span className="absolute -left-px -bottom-px w-2.5 h-2.5 border-b border-l border-[#f0d28d]" />
            <span className="absolute -right-px -bottom-px w-2.5 h-2.5 border-b border-r border-[#f0d28d]" />

            <div className="h-[34px] flex items-center justify-between gap-2 pb-1.5 mb-1.5 border-b border-[#c8a86b]/18">
              <div className="flex flex-col leading-tight min-w-0">
                <div
                  className="flex items-center gap-1 text-[9px] font-mono tracking-[0.2em] uppercase"
                  style={{ color: hud.activeWeaponIsRanged ? '#5ec2d4' : '#c8a86b' }}
                >
                  {hud.activeWeaponIsRanged ? (
                    <Crosshair className="w-2.5 h-2.5 shrink-0" />
                  ) : (
                    <Sword className="w-2.5 h-2.5 shrink-0" />
                  )}
                  <span>{hud.activeWeaponIsRanged ? 'Ranged' : 'Melee'}</span>
                  {hud.isFlying && (
                    <span className="ml-1.5 text-[#d7b5ff]">· FLYING [AIM DOWN DIVE]</span>
                  )}
                </div>
                <span className="text-[11px] font-display font-medium tracking-[0.06em] text-[#ece6dc] truncate max-w-[240px]">
                  {hud.activeWeaponName}
                </span>
              </div>
              {hud.activeWeaponIsRanged && (
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    onClick={onToggleAutoAim}
                    title="Toggle Ranged Auto-Aim [N]"
                    className={`px-1.5 py-0.5 text-[9px] font-mono border cursor-pointer transition-colors whitespace-nowrap ${
                      hud.autoAimEnabled
                        ? 'bg-[#112830] border-[#5ec2d4] text-[#c7f2fa]'
                        : 'bg-[#16111a] border-white/20 text-[#9e968d] hover:border-[#c8a86b]/60'
                    }`}
                  >
                    {hud.autoAimEnabled ? 'AUTO [N]' : 'MAN [N]'}
                  </button>
                  <button
                    onClick={onCycleTarget}
                    title="Switch Auto-Aim Target [Tab]"
                    className="px-1.5 py-0.5 text-[9px] font-mono border bg-[#1c1610] border-[#c8a86b]/45 text-[#f0d28d] hover:border-[#f0d28d] cursor-pointer transition-colors whitespace-nowrap"
                  >
                    [TAB]
                  </button>
                </div>
              )}
            </div>

            <div className="grid grid-cols-6 gap-1.5">
              {/* Slash / Shoot */}
              <button
                onClick={onLightAttack}
                className="relative h-[58px] flex flex-col items-center justify-center gap-1 px-1 bg-[#14101a] border border-white/15 hover:border-[#c8a86b]/75 text-[#ece6dc] transition-colors cursor-pointer"
              >
                {hud.activeWeaponIsRanged ? (
                  <Crosshair className="w-4 h-4 text-[#5ec2d4] shrink-0" />
                ) : (
                  <Swords className="w-4 h-4 text-[#e8d5b0] shrink-0" />
                )}
                <span className="text-[9.5px] font-display leading-none truncate max-w-full">
                  {hud.activeWeaponIsRanged ? 'Shoot' : 'Slash'}
                </span>
                <span className="text-[8px] font-mono text-[#948a80] leading-none">LMB</span>
              </button>

              {/* Unique Weapon RMB Ability */}
              <button
                onClick={onHeavyAttack}
                disabled={hud.heavyCooldown > 0}
                title={`Weapon Art: ${hud.activeWeaponRmbName || (hud.activeWeaponIsRanged ? 'Volley' : 'Cleave')} [RMB]`}
                className="relative overflow-hidden h-[58px] flex flex-col items-center justify-center gap-1 px-1 bg-[#1a0f14] border border-[#c8382b]/60 hover:border-[#f06e48] text-[#ece6dc] disabled:opacity-60 transition-colors cursor-pointer"
              >
                {heavyCdPct > 0 && (
                  <span
                    className="absolute inset-x-0 bottom-0 bg-[#c8382b]/45"
                    style={{ height: `${heavyCdPct}%` }}
                  />
                )}
                <Flame className="relative w-4 h-4 text-[#e85d38] shrink-0" />
                <span className="relative text-[9px] font-display leading-none truncate max-w-full">
                  {hud.activeWeaponRmbName || (hud.activeWeaponIsRanged ? 'Volley' : 'Cleave')}
                </span>
                <span className="relative text-[8px] font-mono tabular-nums text-[#b8aaa0] leading-none">
                  {hud.heavyCooldown > 0 ? `${hud.heavyCooldown.toFixed(1)}s` : 'RMB'}
                </span>
              </button>

              {/* Block / Parry */}
              <button
                onPointerDown={onBlockStart}
                onPointerUp={onBlockEnd}
                onPointerLeave={onBlockEnd}
                className={`h-[58px] flex flex-col items-center justify-center gap-1 px-1 border transition-colors cursor-pointer ${
                  hud.isBlocking
                    ? 'bg-[#1c2f36] border-[#5ec2d4] text-[#e6f7fa]'
                    : 'bg-[#14101a] border-[#c8a86b]/40 hover:border-[#c8a86b]/85 text-[#ece6dc]'
                }`}
              >
                <Shield className="w-4 h-4 text-[#d8bc82] shrink-0" />
                <span className="text-[9.5px] font-display leading-none">Block</span>
                <span className="text-[8px] font-mono text-[#948a80] leading-none">C</span>
              </button>

              {/* Jump */}
              <button
                onClick={onJump}
                className={`h-[58px] flex flex-col items-center justify-center gap-1 px-1 border transition-colors cursor-pointer ${
                  hud.isAirborne
                    ? 'bg-[#1c2f36] border-[#5ec2d4] text-[#e6f7fa]'
                    : 'bg-[#14101a] border-white/15 hover:border-[#c8a86b]/65 text-[#ece6dc]'
                }`}
              >
                <ArrowUp className="w-4 h-4 text-[#d8bc82] shrink-0" />
                <span className="text-[9.5px] font-display leading-none">Jump</span>
                <span className="text-[8px] font-mono text-[#948a80] leading-none">SPC</span>
              </button>

              {/* Roll */}
              <button
                onClick={onRoll}
                className={`h-[58px] flex flex-col items-center justify-center gap-1 px-1 border transition-colors cursor-pointer ${
                  hud.isRolling
                    ? 'bg-[#2a2315] border-[#f5be58] text-[#fae7bd]'
                    : 'bg-[#14101a] border-white/15 hover:border-[#c8a86b]/65 text-[#ece6dc]'
                }`}
              >
                <Footprints className="w-4 h-4 text-[#c8beb0] shrink-0" />
                <span className="text-[9.5px] font-display leading-none">Roll</span>
                <span className="text-[8px] font-mono text-[#948a80] leading-none">Z</span>
              </button>

              {/* Sprint */}
              <button
                onPointerDown={() => onSprintChange(true)}
                onPointerUp={() => onSprintChange(false)}
                onPointerLeave={() => onSprintChange(false)}
                onPointerCancel={() => onSprintChange(false)}
                className={`h-[58px] flex flex-col items-center justify-center gap-1 px-1 border transition-colors cursor-pointer ${
                  hud.isSprinting
                    ? 'bg-[#1c2f36] border-[#5ec2d4] text-[#e6f7fa]'
                    : 'bg-[#14101a] border-white/15 hover:border-[#c8a86b]/65 text-[#ece6dc]'
                }`}
              >
                <Wind className="w-4 h-4 text-[#9cb8be] shrink-0" />
                <span className="text-[9.5px] font-display leading-none">Sprint</span>
                <span className="text-[8px] font-mono text-[#948a80] leading-none">SHF</span>
              </button>
            </div>
          </div>

          {/* CENTER: DEAD-CENTER ULTIMATE MEDALLION (The Mourning Apocalypse) */}
          <div className="pointer-events-auto justify-self-center flex flex-col items-center -mb-0.5 order-first lg:order-none px-1">
            <button
              onClick={onApocalypse}
              disabled={!apocReady}
              title="The Mourning Apocalypse [G]"
              className="group relative w-[98px] h-[98px] flex items-center justify-center cursor-pointer disabled:cursor-default focus:outline-none"
            >
              {/* Outer double-ring obsidian & antique-gold halo */}
              <div
                className="absolute inset-0 rounded-full border-2 transition-all duration-200"
                style={{
                  background: hud.apocalypseActive
                    ? 'radial-gradient(circle, #4a0c1e 0%, #17050c 72%, #080408 100%)'
                    : apocReady
                    ? 'radial-gradient(circle, #382411 0%, #180d14 72%, #08050a 100%)'
                    : 'radial-gradient(circle, #17121f 0%, #0b0910 75%, #060508 100%)',
                  borderColor: hud.apocalypseActive
                    ? '#f52855'
                    : apocReady
                    ? '#f5be58'
                    : 'rgba(200,168,107,0.45)',
                  boxShadow: hud.apocalypseActive
                    ? '0 0 32px rgba(245,40,85,0.58), inset 0 0 20px rgba(245,40,85,0.42)'
                    : apocReady
                    ? '0 0 28px rgba(245,190,88,0.5), inset 0 0 18px rgba(245,190,88,0.32)'
                    : '0 10px 30px rgba(0,0,0,0.95)',
                }}
              />
              <div className="absolute -inset-1.5 rounded-full border border-[#c8a86b]/22 pointer-events-none" />

              {/* Circular SVG charge / countdown ring */}
              <svg className="absolute inset-0 w-full h-full -rotate-90" viewBox="0 0 92 92">
                <circle
                  cx="46"
                  cy="46"
                  r={ringR}
                  fill="none"
                  stroke="rgba(255,255,255,0.08)"
                  strokeWidth="4"
                />
                <circle
                  cx="46"
                  cy="46"
                  r={ringR}
                  fill="none"
                  stroke={hud.apocalypseActive ? '#f52855' : apocReady ? '#f5be58' : formColor}
                  strokeWidth="4.5"
                  strokeLinecap="round"
                  strokeDasharray={ringC}
                  strokeDashoffset={ringOffset}
                  className="transition-[stroke-dashoffset] duration-100"
                />
              </svg>

              {/* Center Icon & Readout */}
              <div className="relative flex flex-col items-center justify-center gap-0.5">
                {hud.apocalypseActive ? (
                  <Crown className="w-7 h-7 text-[#ffccd5]" />
                ) : (
                  <Sparkles
                    className="w-7 h-7"
                    style={{ color: apocReady ? '#f5be58' : formColor }}
                  />
                )}
                <span
                  className="text-[9.5px] font-display tabular-nums tracking-[0.14em] uppercase leading-none"
                  style={{
                    color: hud.apocalypseActive
                      ? '#ffd4dc'
                      : apocReady
                      ? '#fae7bd'
                      : '#b8afa2',
                  }}
                >
                  {hud.apocalypseActive
                    ? `${hud.apocalypseTimeLeft.toFixed(0)}S`
                    : apocReady
                    ? 'READY'
                    : `${Math.round(apocChargeRatio * 100)}%`}
                </span>
              </div>

              {/* Key anchor on bottom rim */}
              <span
                className="absolute -bottom-1.5 px-2.5 py-0.5 text-[9px] font-mono font-semibold border bg-[#09070c]"
                style={{
                  borderColor: apocReady || hud.apocalypseActive ? '#f5be58' : '#736652',
                  color: apocReady || hud.apocalypseActive ? '#f5be58' : '#d8cfc2',
                }}
              >
                G
              </span>
            </button>

            <div className="mt-2.5 text-[9.5px] font-display tracking-[0.22em] uppercase text-[#e8d5b0] text-center whitespace-nowrap">
              Mourning Apocalypse
            </div>
          </div>

          {/* RIGHT WING (6 Uniform Slots Mirroring Left): STANCE, 4 SKILLS & BLOOD FLASK */}
          <div
            className="relative w-full max-w-[468px] justify-self-center lg:justify-self-start pointer-events-auto bg-[#08060c]/92 border px-3 pt-2 pb-2.5 shadow-[0_12px_32px_rgba(0,0,0,0.92)]"
            style={{ borderColor: `${formColor}70` }}
          >
            <span className="absolute -left-px -top-px w-2.5 h-2.5 border-t border-l border-[#f0d28d]" />
            <span className="absolute -right-px -top-px w-2.5 h-2.5 border-t border-r border-[#f0d28d]" />
            <span className="absolute -left-px -bottom-px w-2.5 h-2.5 border-b border-l border-[#f0d28d]" />
            <span className="absolute -right-px -bottom-px w-2.5 h-2.5 border-b border-r border-[#f0d28d]" />

            <div className="h-[34px] flex items-center justify-between gap-2 pb-1.5 mb-1.5 border-b border-[#c8a86b]/18">
              <div className="flex flex-col leading-tight min-w-0">
                <span className="text-[9px] font-mono tracking-[0.2em] uppercase text-[#9e968d]">
                  Stance Arts · [R]
                </span>
                <div
                  className="flex items-center gap-1.5 text-[11px] font-display font-medium tracking-[0.08em] uppercase"
                  style={{ color: formColor }}
                >
                  <Zap className="w-3 h-3 shrink-0" />
                  <span>{isSorrow ? 'Sorrow Form' : 'Ruin Form'}</span>
                </div>
              </div>
              <div className="flex items-center gap-1.5 text-[11px] font-mono tabular-nums text-[#ece6dc] shrink-0">
                <span className="w-1.5 h-1.5 rotate-45 bg-[#c8a86b] border border-[#f5dfa3]" />
                <span>{hud.sessionEssence.toLocaleString()}</span>
                <span className="text-[8.5px] font-display tracking-[0.16em] text-[#9e968d]">
                  ESS
                </span>
              </div>
            </div>

            <div className="grid grid-cols-6 gap-1.5">
              {/* Switch Form Button [R] */}
              <button
                onClick={onSwitchForm}
                title="Switch between Sorrow & Destruction Forms [R]"
                className="h-[58px] flex flex-col items-center justify-center gap-1 px-1 bg-[#14101a] border hover:border-[#f0d28d] transition-colors cursor-pointer"
                style={{ borderColor: `${formColor}90` }}
              >
                <Repeat className="w-3.5 h-3.5 shrink-0" style={{ color: formColor }} />
                <span className="text-[9.5px] font-display leading-none text-[#ece6dc]">
                  {isSorrow ? 'Sorrow' : 'Ruin'}
                </span>
                <span className="text-[8px] font-mono text-[#c8a86b] leading-none">R</span>
              </button>

              {/* Active Stance 4 Skills */}
              {(isSorrow
                ? [
                    { key: '1', name: 'Drain', sub: 'HEAL', cd: hud.drainCooldown, pct: skill1CdPct, ready: sorrowSkill1Ready, color: '#b47bff', icon: Droplets, onClick: onSkill1 },
                    { key: '2', name: 'Wailing', sub: 'PULL', cd: hud.skill2Cooldown, pct: skill2CdPct, ready: sorrowSkill2Ready, color: '#9c6bff', icon: Link2, onClick: onSkill2 },
                    { key: '3', name: 'Frost', sub: 'SLOW', cd: hud.skill3Cooldown, pct: skill3CdPct, ready: sorrowSkill3Ready, color: '#7fd4ff', icon: Wind, onClick: onSkill3 },
                    { key: '4', name: 'Veil', sub: hud.isStealthed ? 'HIDDEN' : 'STEALTH', cd: hud.skill4Cooldown, pct: skill4CdPct, ready: sorrowSkill4Ready, color: '#c4b0ff', icon: EyeOff, onClick: onSkill4 },
                  ]
                : [
                    { key: '1', name: 'Lance', sub: `${ruinCost1}S`, cd: hud.drainCooldown, pct: skill1CdPct, ready: ruinSkill1Ready, color: '#e6294b', icon: Sword, onClick: onSkill1 },
                    { key: '2', name: 'Shatter', sub: `${ruinCost2}S`, cd: hud.skill2Cooldown, pct: skill2CdPct, ready: ruinSkill2Ready, color: '#ff5d38', icon: Flame, onClick: onSkill2 },
                    { key: '3', name: 'Meteor', sub: `${ruinCost3}S`, cd: hud.skill3Cooldown, pct: skill3CdPct, ready: ruinSkill3Ready, color: '#ff8833', icon: Zap, onClick: onSkill3 },
                    { key: '4', name: 'Wrath', sub: `${ruinCost4}S`, cd: hud.skill4Cooldown, pct: skill4CdPct, ready: ruinSkill4Ready, color: '#f5be58', icon: Crown, onClick: onSkill4 },
                  ]
              ).map((sk) => {
                const Icon = sk.icon;
                return (
                  <button
                    key={sk.key}
                    onClick={sk.onClick}
                    disabled={!sk.ready}
                    title={`${sk.name} — ${sk.sub} [${sk.key}]`}
                    className="relative overflow-hidden h-[58px] flex flex-col items-center justify-center gap-0.5 px-1 bg-[#140e1a] border transition-colors cursor-pointer disabled:opacity-55 disabled:cursor-default"
                    style={{ borderColor: `${sk.color}88` }}
                  >
                    {sk.pct > 0 && (
                      <span
                        className="absolute inset-x-0 bottom-0 opacity-38"
                        style={{ height: `${sk.pct}%`, backgroundColor: sk.color }}
                      />
                    )}
                    <span className="absolute top-0.5 right-1 text-[8px] font-mono tabular-nums text-[#d8cfc2]/85">
                      {sk.cd > 0 ? `${sk.cd.toFixed(0)}s` : sk.key}
                    </span>
                    <Icon className="relative w-3.5 h-3.5 shrink-0" style={{ color: sk.color }} />
                    <span className="relative text-[9px] font-display text-[#f2ece1] leading-none truncate max-w-full">
                      {sk.name}
                    </span>
                    <span className="relative text-[7.5px] font-mono tabular-nums text-[#a89f96] leading-none">
                      {sk.sub}
                    </span>
                  </button>
                );
              })}

              {/* Blood Flask [X] */}
              <button
                onClick={onFlask}
                disabled={hud.flasks <= 0}
                title="Blood Flask [X]"
                className="h-[58px] flex flex-col items-center justify-center gap-1 px-1 bg-[#160d12] border border-[#c8382b]/60 hover:border-[#f06e58] disabled:opacity-45 transition-colors cursor-pointer"
              >
                <Droplets className="w-3.5 h-3.5 text-[#d84336] shrink-0" />
                <span className="text-[9.5px] font-mono tabular-nums text-[#f2ece1] leading-none">
                  {hud.flasks}/{hud.maxFlasks}
                </span>
                <span className="text-[8px] font-mono text-[#948a80] leading-none">X</span>
              </button>
            </div>
          </div>
        </div>
        )}

        {/* Always-Visible Compact Movement & Utility Controls Strip (hidden inside Bastion) */}
        {!hud.isFortress && (
        <div className="hidden md:flex items-center justify-center gap-x-3 gap-y-0.5 px-4 py-0.5 bg-[#060508]/78 border border-white/8 text-[10px] font-mono tracking-wide text-[#a8a095]">
          <span>
            <strong className="text-[#d8bc82] font-normal">WASD</strong> Move
          </span>
          <span className="text-[#4f4944]">·</span>
          <span>
            <strong className="text-[#d8bc82] font-normal">Space</strong> Jump / <strong className="text-[#d8bc82] font-normal">×2</strong> Fly
          </span>
          <span className="text-[#4f4944]">·</span>
          <span>
            <strong className="text-[#d8bc82] font-normal">Look Down</strong> Dive
          </span>
          <span className="text-[#4f4944]">·</span>
          <span>
            <strong className="text-[#d8bc82] font-normal">Z</strong> Roll
          </span>
          <span className="text-[#4f4944]">·</span>
          <span>
            <strong className="text-[#d8bc82] font-normal">C</strong> Block
          </span>
          <span className="text-[#4f4944]">·</span>
          <span>
            <strong className="text-[#d8bc82] font-normal">Shift</strong> Sprint
          </span>
          <span className="text-[#4f4944]">·</span>
          <span>
            <strong className="text-[#d8bc82] font-normal">Cursor / Q,E</strong> Camera
          </span>
          <span className="text-[#4f4944]">·</span>
          <span>
            <strong className="text-[#d8bc82] font-normal">V</strong> Execute / Rest / Relic
          </span>
          <span className="text-[#4f4944]">·</span>
          <span>
            <strong className="text-[#d8bc82] font-normal">R</strong> Switch Form
          </span>
          <span className="text-[#4f4944]">·</span>
          <span>
            <strong className="text-[#d8bc82] font-normal">1-4</strong> Skills
          </span>
          <span className="text-[#4f4944]">·</span>
          <span>
            <strong className="text-[#d8bc82] font-normal">G</strong> Ultimate
          </span>
          {hud.activeWeaponIsRanged && (
            <>
              <span className="text-[#4f4944]">·</span>
              <span>
                <strong className="text-[#5ec2d4] font-normal">N</strong> Auto-Aim
              </span>
              <span className="text-[#4f4944]">·</span>
              <span>
                <strong className="text-[#5ec2d4] font-normal">Tab</strong> Target
              </span>
            </>
          )}
          <span className="text-[#4f4944]">·</span>
          <span>
            <strong className="text-[#d8bc82] font-normal">Scroll</strong> Zoom / 1P
          </span>
          <span className="text-[#4f4944]">·</span>
          <span>
            <strong className="text-[#d8bc82] font-normal">B</strong> Tactics
          </span>
          <span className="text-[#4f4944]">·</span>
          <span>
            <strong className="text-[#d8bc82] font-normal">M</strong> Map
          </span>
          <span className="text-[#4f4944]">·</span>
          <span>
            <strong className="text-[#d8bc82] font-normal">Esc</strong> Court
          </span>
          {onEnterFortress && !hud.isFortress && (
            <>
              <span className="text-[#4f4944]">·</span>
              <button
                onClick={onEnterFortress}
                className="pointer-events-auto text-[#c8a86b] hover:text-[#f0d28d] cursor-pointer"
              >
                Bastion
              </button>
            </>
          )}
        </div>
        )}
      </div>
    </div>
  );
};
