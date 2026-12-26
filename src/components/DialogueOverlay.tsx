import React, { useEffect, useMemo, useState } from 'react';
import { ChevronRight } from 'lucide-react';
import { DialogueChoice, DialogueLine, StorySequence } from '../game/types';
import { CutoutSpeakerPortrait } from './Portraits';

interface DialogueOverlayProps {
  sequence: StorySequence;
  onComplete: () => void;
  onChoiceSelect?: (choice: DialogueChoice) => void;
  onTypeTick?: () => void;
  sceneBackdrop?: string;
  sceneEpitaph?: string;
  sceneAccent?: string;
}

const ALIGNMENT_COLORS: Record<string, string> = {
  ruin: '#e05844',
  sorrow: '#b47bff',
  mercy: '#78d4b0',
  tyranny: '#e6b84e',
};

export const DialogueOverlay: React.FC<DialogueOverlayProps> = ({
  sequence,
  onComplete,
  onChoiceSelect,
  onTypeTick,
  sceneBackdrop,
  sceneEpitaph,
  sceneAccent,
}) => {
  const [lineList, setLineList] = useState<DialogueLine[]>(sequence.lines);
  const [lineIndex, setLineIndex] = useState(0);
  const [charCount, setCharCount] = useState(0);
  const [answeredChoices, setAnsweredChoices] = useState<Set<string>>(new Set());

  useEffect(() => {
    setLineList(sequence.lines);
    setLineIndex(0);
    setCharCount(0);
    setAnsweredChoices(new Set());
  }, [sequence.id, sequence.lines]);

  useEffect(() => {
    setCharCount(0);
  }, [lineIndex]);

  const line = lineList[lineIndex] ?? lineList[0];
  const fullText = line?.text ?? '';
  const isRevealed = charCount >= fullText.length;
  const isLastLine = lineIndex >= lineList.length - 1;
  const activeBackdrop = line?.sceneImage ?? sceneBackdrop;
  const activeEpitaph = line?.sceneEpitaph ?? sceneEpitaph;

  const activeChoices = useMemo(() => {
    if (!line?.choices?.length) return [];
    const choiceKey = `${lineIndex}:${line.speaker}`;
    if (answeredChoices.has(choiceKey)) return [];
    return line.choices;
  }, [line, lineIndex, answeredChoices]);

  const awaitingChoice = isRevealed && activeChoices.length > 0;

  // Typewriter reveal
  useEffect(() => {
    if (isRevealed) return;
    const timer = window.setTimeout(() => {
      const next = Math.min(fullText.length, charCount + 1);
      setCharCount(next);
      if (next % 4 === 0 && fullText[next - 1] !== ' ') {
        onTypeTick?.();
      }
    }, 15);
    return () => window.clearTimeout(timer);
  }, [charCount, fullText, isRevealed, onTypeTick]);

  const handleAdvance = () => {
    if (!isRevealed) {
      setCharCount(fullText.length);
      return;
    }
    if (awaitingChoice) return;
    if (isLastLine) {
      onComplete();
    } else {
      setLineIndex((i) => i + 1);
    }
  };

  const handlePickChoice = (choice: DialogueChoice) => {
    const choiceKey = `${lineIndex}:${line.speaker}`;
    setAnsweredChoices((prev) => new Set(prev).add(choiceKey));
    onChoiceSelect?.(choice);

    if (choice.responseLines && choice.responseLines.length > 0) {
      const nextLines = [
        ...lineList.slice(0, lineIndex + 1),
        ...choice.responseLines,
        ...lineList.slice(lineIndex + 1),
      ];
      setLineList(nextLines);
      setLineIndex((i) => i + 1);
    } else if (isLastLine) {
      onComplete();
    } else {
      setLineIndex((i) => i + 1);
    }
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (awaitingChoice) {
        const digit = Number(e.key);
        if (digit >= 1 && digit <= activeChoices.length) {
          e.preventDefault();
          e.stopPropagation();
          handlePickChoice(activeChoices[digit - 1]);
        }
        return;
      }
      if (e.code === 'Space' || e.code === 'Enter') {
        e.preventDefault();
        e.stopPropagation();
        if (charCount < fullText.length) {
          setCharCount(fullText.length);
        } else if (lineIndex >= lineList.length - 1) {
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
  });

  if (!line) return null;

  const isNarrator = line.speaker.toLowerCase().includes('chronicle') || line.tone === 'narrator';
  // Resolve persistent left/right character slots across the dialogue so non-talking sprites darken cleanly
  let leftSlot: DialogueLine | null = null;
  let rightSlot: DialogueLine | null = null;
  for (let i = 0; i <= lineIndex; i++) {
    const l = lineList[i];
    if (!l) continue;
    const narr = l.speaker.toLowerCase().includes('chronicle') || l.tone === 'narrator';
    if (narr) continue;
    if (l.tone === 'boss') {
      rightSlot = l;
    } else if (!leftSlot || leftSlot.speaker === l.speaker) {
      leftSlot = l;
    } else if (l.tone === 'sovereign') {
      leftSlot = l;
    } else if (!rightSlot || rightSlot.speaker === l.speaker) {
      rightSlot = l;
    } else {
      leftSlot = l;
    }
  }
  const leftActive = !isNarrator && leftSlot?.speaker === line.speaker;
  const rightActive = !isNarrator && rightSlot?.speaker === line.speaker;

  return (
    <div
      className={`fixed inset-0 z-40 flex flex-col justify-end pointer-events-auto select-none ${
        activeBackdrop ? 'bg-[#040306]' : ''
      }`}
      onClick={handleAdvance}
    >
      {/* Full-bleed Boss Defeat / Aftermath Backdrop when provided */}
      {activeBackdrop ? (
        <>
          <img
            key={activeBackdrop}
            src={activeBackdrop}
            alt={sequence.heading}
            referrerPolicy="no-referrer"
            className="fixed inset-0 w-full h-full object-cover object-center opacity-90 transition-opacity duration-500 pointer-events-none"
          />
          <div
            className="fixed inset-0 pointer-events-none"
            style={{
              background:
                'linear-gradient(180deg, rgba(4,3,6,0.72) 0%, rgba(4,3,6,0.16) 28%, rgba(4,3,6,0.28) 54%, rgba(4,3,6,0.92) 100%)',
            }}
          />
        </>
      ) : (
        <div
          className="fixed inset-0 pointer-events-none"
          style={{
            background:
              'linear-gradient(180deg, rgba(4,3,6,0.22) 0%, rgba(4,3,6,0.12) 42%, rgba(4,3,6,0.88) 100%)',
          }}
        />
      )}

      {/* Top minimal scene bar */}
      <div className="fixed top-0 left-0 right-0 h-14 bg-[#040306]/88 border-b border-[#c8a86b]/25 flex items-center justify-between px-6 sm:px-10 z-10">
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

      {/* Dual flanking 2D cutouts anchored directly to the screen floor (behind dialogue box) */}
      {leftSlot && (
        <div className="pointer-events-none fixed bottom-0 left-[1vw] sm:left-[4vw] z-[5] flex items-end">
          <CutoutSpeakerPortrait
            speaker={leftSlot.speaker}
            accent={leftSlot.accent}
            tone={leftSlot.tone}
            align="left"
            active={leftActive}
          />
        </div>
      )}
      {rightSlot && (
        <div className="pointer-events-none fixed bottom-0 right-[1vw] sm:right-[4vw] z-[5] flex items-end">
          <CutoutSpeakerPortrait
            speaker={rightSlot.speaker}
            accent={rightSlot.accent}
            tone={rightSlot.tone}
            align="right"
            active={rightActive}
          />
        </div>
      )}

      {/* Gothic Dialogue Box sitting in front of the lower skirt of the sprites */}
      <div
        className="relative z-20 mx-auto w-full max-w-4xl px-4 sm:px-6 pb-4 sm:pb-6 flex flex-col"
        onClick={(e) => {
          e.stopPropagation();
          handleAdvance();
        }}
      >
        {/* Dialogue Band */}
        <div className="relative bg-[#08060c]/92 border border-[#c8a86b]/45 px-5 py-4 sm:px-7 sm:py-5 shadow-[0_18px_52px_rgba(0,0,0,0.95)] cursor-pointer">
          <span className="absolute -left-px -top-px w-3 h-3 border-t-2 border-l-2 border-[#f0d28d]" />
          <span className="absolute -right-px -top-px w-3 h-3 border-t-2 border-r-2 border-[#f0d28d]" />
          <span className="absolute -left-px -bottom-px w-3 h-3 border-b-2 border-l-2 border-[#f0d28d]" />
          <span className="absolute -right-px -bottom-px w-3 h-3 border-b-2 border-r-2 border-[#f0d28d]" />

          <div className="space-y-2.5">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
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
              {awaitingChoice && (
                <span className="text-[10px] font-mono tracking-[0.14em] uppercase text-[#e8c47a]">
                  Choose Your Decree
                </span>
              )}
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

            {/* Interactive Branching Dialogue Choices */}
            {awaitingChoice && (
              <div
                className="pt-2 space-y-2"
                onClick={(e) => e.stopPropagation()}
              >
                {activeChoices.map((ch, idx) => {
                  const toneColor = (ch.alignment && ALIGNMENT_COLORS[ch.alignment]) || '#c8a86b';
                  return (
                    <button
                      key={ch.id}
                      onClick={() => handlePickChoice(ch)}
                      className="w-full text-left px-4 py-2.5 bg-[#120e1a] border border-white/15 hover:border-[#c8a86b] hover:bg-[#1a1426] transition-colors flex flex-wrap items-center justify-between gap-2 cursor-pointer"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span
                          className="font-mono text-xs px-1.5 py-0.5 border border-current shrink-0"
                          style={{ color: toneColor }}
                        >
                          {idx + 1}
                        </span>
                        <span className="font-display text-sm text-[#f2ece1]">{ch.label}</span>
                      </div>
                      <div className="flex items-center gap-2 text-[10px] font-mono shrink-0">
                        {ch.alignment && (
                          <span className="uppercase" style={{ color: toneColor }}>
                            {ch.alignment}
                          </span>
                        )}
                        {ch.rewardEssence ? (
                          <span className="text-[#c8a86b]">+{ch.rewardEssence} Ess</span>
                        ) : null}
                        {ch.rewardMaterial ? (
                          <span className="text-[#78d4b0]">+1 Mat</span>
                        ) : null}
                        {ch.hint && (
                          <span className="text-[#8d847c] hidden sm:inline">· {ch.hint}</span>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            )}

            {/* Progress pips & Advance trigger */}
            <div className="pt-2 flex items-center justify-between gap-4 border-t border-white/8">
              <div className="flex items-center gap-1.5">
                {lineList.map((_, idx) => (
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
                  {lineIndex + 1}/{lineList.length}
                </span>
              </div>

              <div className="flex items-center gap-1.5 text-[11px] font-display tracking-[0.16em] uppercase text-[#e8d5b0]">
                <span>
                  {!isRevealed
                    ? 'Reveal'
                    : awaitingChoice
                    ? 'Select Option'
                    : isLastLine
                    ? 'Continue'
                    : 'Next'}
                </span>
                {!awaitingChoice && <ChevronRight className="w-3.5 h-3.5 text-[#c8a86b]" />}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
