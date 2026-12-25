import React, { useEffect, useState } from 'react';
import { ChevronRight } from 'lucide-react';
import { StorySequence } from '../game/types';
import { SpeakerPortrait } from './Portraits';

interface DialogueOverlayProps {
  sequence: StorySequence;
  onComplete: () => void;
  onTypeTick?: () => void;
  sceneBackdrop?: string;
  sceneEpitaph?: string;
  sceneAccent?: string;
}

export const DialogueOverlay: React.FC<DialogueOverlayProps> = ({
  sequence,
  onComplete,
  onTypeTick,
  sceneBackdrop,
  sceneEpitaph,
  sceneAccent,
}) => {
  const [lineIndex, setLineIndex] = useState(0);
  const [charCount, setCharCount] = useState(0);

  const line = sequence.lines[lineIndex] ?? sequence.lines[0];
  const fullText = line?.text ?? '';
  const isRevealed = charCount >= fullText.length;
  const isLastLine = lineIndex >= sequence.lines.length - 1;
  const activeBackdrop = line?.sceneImage ?? sceneBackdrop;
  const activeEpitaph = line?.sceneEpitaph ?? sceneEpitaph;

  // Reset cursor when a new sequence begins
  useEffect(() => {
    setLineIndex(0);
    setCharCount(0);
  }, [sequence.id]);

  // Reset typewriter when advancing lines
  useEffect(() => {
    setCharCount(0);
  }, [lineIndex]);

  // Typewriter reveal with gentle tick cadence
  useEffect(() => {
    if (isRevealed) return;
    const timer = window.setTimeout(() => {
      const next = Math.min(fullText.length, charCount + 1);
      setCharCount(next);
      if (next % 4 === 0 && fullText[next - 1] !== ' ') {
        onTypeTick?.();
      }
    }, 18);
    return () => window.clearTimeout(timer);
  }, [charCount, fullText, isRevealed, onTypeTick]);

  const handleAdvance = () => {
    if (!isRevealed) {
      setCharCount(fullText.length);
      return;
    }
    if (isLastLine) {
      onComplete();
    } else {
      setLineIndex((i) => i + 1);
    }
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code === 'Space' || e.code === 'Enter') {
        e.preventDefault();
        e.stopPropagation();
        if (charCount < fullText.length) {
          setCharCount(fullText.length);
        } else if (lineIndex >= sequence.lines.length - 1) {
          onComplete();
        } else {
          setLineIndex((i) => i + 1);
        }
      } else if (e.code === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        onComplete();
      }
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [charCount, fullText.length, lineIndex, onComplete, sequence.lines.length]);

  return (
    <div
      className={`fixed inset-0 z-40 flex flex-col justify-end pointer-events-auto select-none ${
        activeBackdrop ? 'bg-[#040306]' : ''
      }`}
      onClick={handleAdvance}
    >
      {/* Full-bleed Boss Dying / Aftermath Scene Painting (when provided) */}
      {activeBackdrop ? (
        <>
          <img
            key={activeBackdrop}
            src={activeBackdrop}
            alt={sequence.heading}
            referrerPolicy="no-referrer"
            className="fixed inset-0 w-full h-full object-cover object-center opacity-95 transition-opacity duration-500 pointer-events-none"
          />
          <div
            className="fixed inset-0 pointer-events-none"
            style={{
              background:
                'linear-gradient(180deg, rgba(4,3,6,0.72) 0%, rgba(4,3,6,0.12) 28%, rgba(4,3,6,0.22) 56%, rgba(4,3,6,0.92) 100%)',
            }}
          />
        </>
      ) : (
        <div
          className="fixed inset-0 pointer-events-none"
          style={{
            background:
              'linear-gradient(180deg, rgba(4,3,6,0.25) 0%, rgba(4,3,6,0.12) 45%, rgba(4,3,6,0.88) 100%)',
          }}
        />
      )}

      {/* Top cinematic bar */}
      <div className="fixed top-0 left-0 right-0 h-14 bg-[#040306]/90 border-b border-[#c8a86b]/25 flex items-center justify-between px-6 sm:px-10 z-10">
        <div className="flex items-center gap-3 min-w-0">
          <span
            className="w-2 h-2 rotate-45 shrink-0"
            style={{ backgroundColor: sceneAccent ?? '#c8a86b' }}
          />
          <span className="font-display text-xs sm:text-sm tracking-[0.2em] uppercase text-[#e8d5b0] truncate">
            {sequence.heading}
          </span>
          {activeEpitaph && (
            <span className="hidden md:inline text-[11px] font-display tracking-[0.14em] text-[#a59b8f] truncate">
              · {activeEpitaph}
            </span>
          )}
        </div>
        <button
          onClick={(e) => {
            e.stopPropagation();
            onComplete();
          }}
          className="px-3.5 py-1 text-[11px] font-display tracking-[0.16em] uppercase text-[#b8afa2] border border-[#c8a86b]/30 hover:border-[#c8a86b]/80 hover:text-[#f2ece1] transition-colors cursor-pointer"
        >
          Skip
        </button>
      </div>

      {/* Bottom Gothic Dialogue Band */}
      <div
        className="relative mx-auto w-full max-w-4xl px-4 sm:px-8 pb-6 sm:pb-9"
        onClick={(e) => {
          e.stopPropagation();
          handleAdvance();
        }}
      >
        <div className="relative bg-[#08060c]/95 border border-[#c8a86b]/45 px-5 py-5 sm:px-8 sm:py-6 shadow-[0_18px_52px_rgba(0,0,0,0.95)] cursor-pointer">
          {/* Brass corner brackets */}
          <span className="absolute -left-px -top-px w-3 h-3 border-t-2 border-l-2 border-[#f0d28d]" />
          <span className="absolute -right-px -top-px w-3 h-3 border-t-2 border-r-2 border-[#f0d28d]" />
          <span className="absolute -left-px -bottom-px w-3 h-3 border-b-2 border-l-2 border-[#f0d28d]" />
          <span className="absolute -right-px -bottom-px w-3 h-3 border-b-2 border-r-2 border-[#f0d28d]" />

          <div className="flex items-start gap-4 sm:gap-6">
            {/* Speaker Painted Gothic Portrait */}
            <SpeakerPortrait
              speaker={line.speaker}
              accent={line.accent}
              tone={line.tone}
            />

            {/* Speaker Name + Dialogue Body */}
            <div className="flex-1 min-w-0 space-y-2">
              <div className="flex flex-wrap items-baseline gap-x-3 gap-y-0.5">
                <h3
                  className="font-display text-base sm:text-lg font-semibold tracking-[0.08em]"
                  style={{ color: line.accent }}
                >
                  {line.speaker}
                </h3>
                <span className="text-[11px] font-display tracking-[0.14em] text-[#9e968d]">
                  {line.title}
                </span>
              </div>

              <p className="text-sm sm:text-base text-[#ece6dc] leading-relaxed min-h-[3.2rem]">
                {fullText.slice(0, charCount)}
                {!isRevealed && (
                  <span
                    className="inline-block w-1.5 h-4 ml-0.5 align-middle"
                    style={{ backgroundColor: line.accent }}
                  />
                )}
              </p>

              {/* Progress pips & Advance trigger */}
              <div className="pt-2 flex items-center justify-between gap-4 border-t border-white/8">
                <div className="flex items-center gap-1.5">
                  {sequence.lines.map((_, idx) => (
                    <span
                      key={idx}
                      className="h-1 transition-all duration-200"
                      style={{
                        width: idx === lineIndex ? '20px' : '8px',
                        backgroundColor:
                          idx === lineIndex
                            ? line.accent
                            : idx < lineIndex
                            ? '#c8a86b'
                            : '#352e3a',
                      }}
                    />
                  ))}
                  <span className="ml-2 font-mono text-[10px] text-[#8d847c] tabular-nums">
                    {lineIndex + 1}/{sequence.lines.length}
                  </span>
                </div>

                <div className="flex items-center gap-1.5 text-[11px] font-display tracking-[0.16em] uppercase text-[#e8d5b0]">
                  <span>
                    {!isRevealed ? 'Reveal' : isLastLine ? 'Continue' : 'Next'}
                  </span>
                  <ChevronRight className="w-3.5 h-3.5 text-[#c8a86b]" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
