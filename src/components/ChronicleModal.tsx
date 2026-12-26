import React, { useEffect } from 'react';
import { BookOpen, Crown, Lock, X } from 'lucide-react';
import { CHRONICLE_CHAPTERS } from '../game/story';
import { PlayerSave } from '../game/types';
import { ChapterPortrait } from './Portraits';

interface ChronicleModalProps {
  save: PlayerSave;
  onClose: () => void;
}

export const ChronicleModal: React.FC<ChronicleModalProps> = ({ save, onClose }) => {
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

  const isChapterUnlocked = (ch: (typeof CHRONICLE_CHAPTERS)[number]) => {
    if (!ch.regionId) return true;
    const savedChronicles = save.unlockedChronicles ?? [];
    return (
      savedChronicles.includes(ch.regionId) ||
      savedChronicles.includes(ch.id) ||
      save.conqueredRegions.includes(ch.regionId) ||
      save.selectedRegion === ch.regionId ||
      save.newGamePlus > 0
    );
  };

  const unlockedCount = CHRONICLE_CHAPTERS.filter(isChapterUnlocked).length;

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
              <p className="text-[11px] font-mono tabular-nums text-[#9e968d]">
                Campaign Story · {unlockedCount}/{CHRONICLE_CHAPTERS.length} Chapters Unlocked
                {save.newGamePlus > 0 ? ` · Cycle ${save.newGamePlus + 1} Archive` : ''}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2.5 shrink-0">
            <a
              href={`${import.meta.env.BASE_URL}sovereign-of-sorrow-compendium.pdf`}
              download="Sovereign-of-Sorrow-Compendium.pdf"
              className="px-3 py-1.5 text-[11px] font-display tracking-[0.1em] border border-[#c8a86b]/45 bg-[#17121f] text-[#ecd7a8] hover:border-[#f0d28d] transition-colors cursor-pointer"
            >
              Export PDF
            </a>
            <button
              onClick={onClose}
              className="w-9 h-9 flex items-center justify-center border border-[#c8a86b]/30 text-[#c8beb0] hover:border-[#c8a86b] hover:text-[#f2ece1] transition-colors cursor-pointer"
              title="Close Chronicle"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Story Chapters Only */}
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-4">
          {CHRONICLE_CHAPTERS.map((ch) => {
            const conquered = ch.regionId
              ? save.conqueredRegions.includes(ch.regionId) || (save.unlockedChronicles ?? []).includes(ch.regionId)
              : true;
            const isCurrent = ch.regionId ? save.selectedRegion === ch.regionId : false;
            const unlocked = isChapterUnlocked(ch);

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
          })}
        </div>
      </div>
    </div>
  );
};
