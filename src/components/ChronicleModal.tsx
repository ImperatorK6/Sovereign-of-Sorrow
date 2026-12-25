import React, { useEffect, useState } from 'react';
import { BookOpen, Crown, Lock, X } from 'lucide-react';
import { BESTIARY_LORE, DEMON_KING_LORE, KINGDOM_LORE } from '../game/data';
import { CHRONICLE_CHAPTERS } from '../game/story';
import { PlayerSave } from '../game/types';
import { ChapterPortrait, DemonKingPortrait, EnemyPortrait, KingdomPortrait } from './Portraits';

interface ChronicleModalProps {
  save: PlayerSave;
  onClose: () => void;
}

export const ChronicleModal: React.FC<ChronicleModalProps> = ({ save, onClose }) => {
  const [tab, setTab] = useState<'chronicle' | 'kings' | 'kingdoms' | 'bestiary'>('chronicle');

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [onClose]);

  const unlockedCount = CHRONICLE_CHAPTERS.filter(
    (ch) => !ch.regionId || save.conqueredRegions.includes(ch.regionId) || save.selectedRegion === ch.regionId,
  ).length;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-8 bg-[#050408]/92 pointer-events-auto"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-4xl max-h-[86vh] flex flex-col bg-[#0c0a11] border border-[#c8a86b]/45 shadow-[0_24px_70px_rgba(0,0,0,0.95)]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Brass corners */}
        <span className="absolute -left-px -top-px w-3 h-3 border-t-2 border-l-2 border-[#f0d28d]" />
        <span className="absolute -right-px -top-px w-3 h-3 border-t-2 border-r-2 border-[#f0d28d]" />
        <span className="absolute -left-px -bottom-px w-3 h-3 border-b-2 border-l-2 border-[#f0d28d]" />
        <span className="absolute -right-px -bottom-px w-3 h-3 border-b-2 border-r-2 border-[#f0d28d]" />

        {/* Header */}
        <div className="flex items-center justify-between gap-4 px-6 py-4 border-b border-[#c8a86b]/25">
          <div className="flex items-center gap-3 min-w-0">
            <BookOpen className="w-5 h-5 text-[#c8a86b] shrink-0" />
            <div>
              <h2 className="font-display text-lg sm:text-xl font-semibold tracking-[0.1em] text-[#f2ece1]">
                The Chronicle of Sorrow
              </h2>
              <p className="text-[11px] font-mono text-[#9e968d]">
                {unlockedCount}/{CHRONICLE_CHAPTERS.length} Entries Unlocked · {save.conqueredRegions.length}/7 Territories Reclaimed
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-9 h-9 flex items-center justify-center border border-[#c8a86b]/30 text-[#c8beb0] hover:border-[#c8a86b] hover:text-[#f2ece1] transition-colors cursor-pointer"
            title="Close Chronicle"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex flex-wrap border-b border-white/10 px-6 gap-x-6 gap-y-1">
          <button
            onClick={() => setTab('chronicle')}
            className={`py-3 text-xs font-display tracking-[0.16em] uppercase border-b-2 transition-colors cursor-pointer whitespace-nowrap ${
              tab === 'chronicle'
                ? 'border-[#c8a86b] text-[#f2ece1]'
                : 'border-transparent text-[#8d847c] hover:text-[#c8beb0]'
            }`}
          >
            Campaign Story
          </button>
          <button
            onClick={() => setTab('kings')}
            className={`py-3 text-xs font-display tracking-[0.16em] uppercase border-b-2 transition-colors cursor-pointer whitespace-nowrap ${
              tab === 'kings'
                ? 'border-[#c8a86b] text-[#f2ece1]'
                : 'border-transparent text-[#8d847c] hover:text-[#c8beb0]'
            }`}
          >
            Demon Kings
          </button>
          <button
            onClick={() => setTab('kingdoms')}
            className={`py-3 text-xs font-display tracking-[0.16em] uppercase border-b-2 transition-colors cursor-pointer whitespace-nowrap ${
              tab === 'kingdoms'
                ? 'border-[#c8a86b] text-[#f2ece1]'
                : 'border-transparent text-[#8d847c] hover:text-[#c8beb0]'
            }`}
          >
            The Seven Kingdoms
          </button>
          <button
            onClick={() => setTab('bestiary')}
            className={`py-3 text-xs font-display tracking-[0.16em] uppercase border-b-2 transition-colors cursor-pointer whitespace-nowrap ${
              tab === 'bestiary'
                ? 'border-[#c8a86b] text-[#f2ece1]'
                : 'border-transparent text-[#8d847c] hover:text-[#c8beb0]'
            }`}
          >
            Bestiary
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-4">
          {tab === 'chronicle' ? (
            CHRONICLE_CHAPTERS.map((ch) => {
              const conquered = ch.regionId ? save.conqueredRegions.includes(ch.regionId) : true;
              const isCurrent = ch.regionId ? save.selectedRegion === ch.regionId : false;
              const unlocked = !ch.regionId || conquered || isCurrent;

              return (
                <div
                  key={ch.id}
                  className={`relative p-4 sm:p-5 border flex items-start gap-4 transition-colors ${
                    unlocked
                      ? 'bg-[#120f19] border-[#c8a86b]/30'
                      : 'bg-[#09080c] border-white/8 opacity-65'
                  }`}
                >
                  <ChapterPortrait chapterId={ch.id} title={ch.title} unlocked={unlocked} />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-4">
                      <div className="space-y-1 min-w-0">
                        <div className="flex items-center gap-2.5 text-[10px] font-mono tracking-[0.16em] uppercase">
                          <span className="text-[#c8a86b]">{ch.act}</span>
                          {conquered && ch.regionId && (
                            <span className="text-[#7ad8a0]">· Reclaimed</span>
                          )}
                          {!conquered && isCurrent && (
                            <span className="text-[#b47bff]">· Active Campaign</span>
                          )}
                        </div>
                        <h3 className="font-display text-base sm:text-lg font-medium text-[#f2ece1]">
                          {unlocked ? ch.title : 'Sealed Record'}
                        </h3>
                      </div>
                      {unlocked ? (
                        <Crown className="w-4 h-4 text-[#c8a86b]/70 shrink-0 mt-1" />
                      ) : (
                        <Lock className="w-4 h-4 text-[#6d655e] shrink-0 mt-1" />
                      )}
                    </div>

                    {unlocked ? (
                      <div className="mt-2.5 space-y-2">
                        <p className="text-sm text-[#c8beb0] leading-relaxed">{ch.summary}</p>
                        <blockquote className="pl-3 border-l border-[#b47bff]/60 text-xs italic text-[#d8cfe2]">
                          {ch.quote}
                        </blockquote>
                      </div>
                    ) : (
                      <p className="mt-2 text-xs text-[#756d66]">
                        Reclaim this territory to unseal its imperial record.
                      </p>
                    )}
                  </div>
                </div>
              );
            })
          ) : tab === 'kings' ? (
            <div className="space-y-4">
              {DEMON_KING_LORE.map((king) => (
                <div
                  key={king.id}
                  className="p-4 sm:p-5 bg-[#120f19] border border-[#c8a86b]/30 flex items-start gap-4 hover:border-[#c8a86b]/55 transition-colors"
                >
                  <DemonKingPortrait
                    src={king.portraitSrc}
                    name={king.name}
                    accent={king.accent}
                  />
                  <div className="flex-1 min-w-0 space-y-1.5">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-[10px] font-mono">
                      <span className="uppercase tracking-[0.14em]" style={{ color: king.accent }}>
                        {king.kingdom}
                      </span>
                      <span className="text-[#9e968d]">{king.domain} · {king.status}</span>
                    </div>
                    <div className="flex flex-wrap items-baseline gap-x-3 gap-y-0.5">
                      <h3 className="font-display text-base sm:text-lg font-medium text-[#f2ece1]">
                        {king.name}
                      </h3>
                      <span className="text-xs font-display tracking-wide text-[#c8a86b]">
                        {king.title}
                      </span>
                    </div>
                    <p className="text-xs sm:text-sm text-[#c8beb0] leading-relaxed">{king.lore}</p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1 text-[11px] text-[#c8beb0] pt-1">
                      <div><span className="text-[#c8a86b] font-mono">Origin:</span> {king.origin}</div>
                      <div><span className="text-[#c8a86b] font-mono">Armament:</span> {king.signatureWeapon}</div>
                      <div><span className="text-[#c8a86b] font-mono">Temperament:</span> {king.personality}</div>
                      <div><span className="text-[#c8a86b] font-mono">Weakness:</span> {king.weakness}</div>
                    </div>
                    <p className="text-[11px] text-[#a99ec2] leading-relaxed">
                      <span className="text-[#c8a86b] font-mono mr-1.5">Betrayal:</span>
                      {king.betrayalRole}
                    </p>
                    <blockquote
                      className="pl-3 border-l text-xs italic text-[#dfd6e8]"
                      style={{ borderColor: `${king.accent}88` }}
                    >
                      {king.quote}
                    </blockquote>
                    <p className="text-[11px] text-[#d8c499] pt-0.5">
                      <span className="uppercase font-mono tracking-wider text-[10px] text-[#c8a86b] mr-1.5">
                        Battle Note:
                      </span>
                      {king.combatNote}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          ) : tab === 'kingdoms' ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {KINGDOM_LORE.map((k, idx) => (
                <div
                  key={k.name}
                  className="p-4 bg-[#120f19] border border-[#c8a86b]/25 flex items-start gap-3.5"
                >
                  <KingdomPortrait name={k.name} domain={k.domain} />
                  <div className="flex-1 min-w-0 space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] font-mono text-[#c8a86b] tracking-[0.14em] uppercase">
                        Seat {idx + 1}
                      </span>
                      <span className="text-[10px] font-display text-[#b47bff] tracking-wide truncate">
                        {k.domain}
                      </span>
                    </div>
                    <h3 className="font-display text-base font-medium text-[#f2ece1]">{k.name}</h3>
                    <p className="text-xs text-[#b8afa2] leading-relaxed">{k.note}</p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {BESTIARY_LORE.map((entry) => (
                <div
                  key={entry.kind}
                  className="p-4 bg-[#120f19] border border-[#c8a86b]/25 flex items-start gap-3.5"
                >
                  <EnemyPortrait
                    kind={entry.kind}
                    name={entry.name}
                    accent={entry.accent}
                    size="md"
                  />
                  <div className="flex-1 min-w-0 space-y-1">
                    <div className="flex items-center justify-between gap-2 text-[10px] font-mono">
                      <span className="uppercase tracking-[0.12em]" style={{ color: entry.accent }}>
                        {entry.tier}
                      </span>
                      <span className="text-[#8d847c] truncate">{entry.habitat}</span>
                    </div>
                    <h3 className="font-display text-base font-medium text-[#f2ece1]">{entry.name}</h3>
                    <p className="text-[11px] text-[#b8afa2] leading-relaxed">{entry.description}</p>
                    <p className="text-[11px] text-[#d8c499] italic leading-snug">{entry.tactic}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
