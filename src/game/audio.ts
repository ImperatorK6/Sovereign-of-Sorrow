import { RegionId, WeaponId } from './types';

export type MusicMode = 'title' | 'bastion' | 'explore' | 'battle' | 'boss' | 'boss_phase2' | 'apocalypse';

interface KingdomMusicTheme {
  rootHz: number; // Base tonic frequency (e.g. 73.42 for D2)
  scale: number[]; // Semitone offsets from tonic (e.g. minor/phrygian/dorian/locrian)
  exploreStepMs: number;
  battleStepMs: number;
  bossStepMs: number;
  exploreChords: number[][]; // Scale degree indices per bar
  bossChords: number[][];
  exploreMel: (number | null)[]; // 16-step motif (degree index or null)
  bossMel: (number | null)[];
  brightness: number;
  leadBrassy: boolean;
  bellMult: number;
  timpaniMult: number;
  choirOpen: boolean;
}

const semitone = (root: number, s: number) => root * Math.pow(2, s / 12);

const KINGDOM_THEMES: Record<RegionId, KingdomMusicTheme> = {
  ashen_throne: {
    // D natural/harmonic minor — tragic royal requiem
    rootHz: 73.42,
    scale: [0, 2, 3, 5, 7, 8, 11],
    exploreStepMs: 245,
    battleStepMs: 152,
    bossStepMs: 142,
    exploreChords: [
      [0, 2, 4, 7],
      [5, 7, 9, 12],
      [3, 5, 7, 10],
      [4, 6, 8, 11],
    ],
    bossChords: [
      [0, 2, 4, 7],
      [1, 3, 5, 8],
      [3, 5, 7, 10],
      [4, 6, 8, 11],
    ],
    exploreMel: [7, null, null, 9, 11, null, 9, null, 7, null, 6, null, 4, null, null, null],
    bossMel: [14, null, 14, 13, 14, null, 11, null, 9, null, 8, 7, 11, null, 13, null],
    brightness: 620,
    leadBrassy: false,
    bellMult: 1.0,
    timpaniMult: 1.0,
    choirOpen: true,
  },
  weeping_forest: {
    // E Dorian — haunting emerald mists & hunter flutes
    rootHz: 82.41,
    scale: [0, 2, 3, 5, 7, 9, 10],
    exploreStepMs: 262,
    battleStepMs: 148,
    bossStepMs: 138,
    exploreChords: [
      [0, 2, 4, 6],
      [3, 5, 7, 9],
      [2, 4, 6, 9],
      [6, 8, 10, 13],
    ],
    bossChords: [
      [0, 2, 4, 7],
      [6, 8, 10, 13],
      [1, 3, 5, 8],
      [4, 6, 8, 11],
    ],
    exploreMel: [7, null, 9, null, 10, null, 7, null, 5, null, 7, null, 4, null, null, null],
    bossMel: [11, 10, 9, null, 7, 9, 10, null, 12, null, 11, 9, 7, 5, 6, null],
    brightness: 540,
    leadBrassy: false,
    bellMult: 1.25,
    timpaniMult: 0.92,
    choirOpen: false,
  },
  crimson_marches: {
    // C Phrygian Dominant — blistering war drums & wrathful brass
    rootHz: 65.41,
    scale: [0, 1, 4, 5, 7, 8, 10],
    exploreStepMs: 222,
    battleStepMs: 138,
    bossStepMs: 128,
    exploreChords: [
      [0, 2, 4, 7],
      [1, 3, 5, 8],
      [5, 7, 9, 12],
      [0, 2, 4, 6],
    ],
    bossChords: [
      [0, 2, 4, 7],
      [1, 3, 5, 8],
      [0, 2, 4, 7],
      [6, 8, 10, 13],
    ],
    exploreMel: [7, null, 8, 7, 4, null, 5, null, 7, null, 8, null, 10, null, 8, null],
    bossMel: [14, 14, 15, 14, 11, 12, 11, 9, 8, 7, 8, 9, 11, 14, 12, null],
    brightness: 940,
    leadBrassy: true,
    bellMult: 0.88,
    timpaniMult: 1.15,
    choirOpen: true,
  },
  hollow_dominion: {
    // F# Harmonic Minor — heavy iron chains, marching anvil cadence
    rootHz: 92.5,
    scale: [0, 2, 3, 5, 7, 8, 11],
    exploreStepMs: 256,
    battleStepMs: 150,
    bossStepMs: 136,
    exploreChords: [
      [0, 2, 4, 7],
      [4, 6, 8, 11],
      [5, 7, 9, 12],
      [3, 5, 7, 10],
    ],
    bossChords: [
      [0, 2, 4, 7],
      [3, 5, 7, 10],
      [4, 6, 8, 11],
      [1, 3, 6, 8],
    ],
    exploreMel: [4, null, 7, null, 6, null, 4, null, 2, null, 4, null, 7, null, 6, null],
    bossMel: [7, null, 11, 10, 9, null, 7, 6, 4, null, 7, 9, 11, 13, 14, null],
    brightness: 700,
    leadBrassy: true,
    bellMult: 0.78,
    timpaniMult: 0.85,
    choirOpen: false,
  },
  kingdom_of_greed: {
    // D Phrygian / Gilded Vault — echoing metallic bells, heavy brass & bullion resonance
    rootHz: 73.42,
    scale: [0, 1, 3, 5, 7, 8, 10],
    exploreStepMs: 262,
    battleStepMs: 146,
    bossStepMs: 132,
    exploreChords: [
      [0, 2, 4, 7],
      [1, 3, 5, 8],
      [4, 6, 8, 11],
      [0, 2, 4, 7],
    ],
    bossChords: [
      [0, 2, 4, 7],
      [4, 6, 8, 11],
      [1, 3, 5, 8],
      [5, 7, 9, 12],
    ],
    exploreMel: [4, null, 7, null, 8, null, 7, null, 5, null, 4, null, 1, null, 0, null],
    bossMel: [7, 8, 11, null, 12, 11, 8, 7, 5, 7, 8, 11, 14, 12, 11, null],
    brightness: 820,
    leadBrassy: true,
    bellMult: 1.18,
    timpaniMult: 1.05,
    choirOpen: true,
  },
  pale_kingdom: {
    // G Aeolian / Sacred Requiem — solemn alabaster cathedral choir
    rootHz: 98.0,
    scale: [0, 2, 3, 5, 7, 8, 10],
    exploreStepMs: 274,
    battleStepMs: 156,
    bossStepMs: 144,
    exploreChords: [
      [0, 2, 4, 7],
      [2, 4, 6, 9],
      [5, 7, 9, 12],
      [4, 6, 8, 11],
    ],
    bossChords: [
      [0, 2, 4, 7],
      [5, 7, 9, 12],
      [3, 5, 7, 10],
      [4, 6, 8, 11],
    ],
    exploreMel: [7, null, null, 11, 9, null, 7, null, 5, null, 7, null, 9, null, null, null],
    bossMel: [14, null, 12, 11, 9, null, 11, 12, 14, null, 15, 14, 12, 11, 9, null],
    brightness: 760,
    leadBrassy: false,
    bellMult: 1.5,
    timpaniMult: 1.05,
    choirOpen: true,
  },
  obsidian_depths: {
    // B Locrian / Diminished — eerie crystalline void resonance
    rootHz: 61.74,
    scale: [0, 1, 3, 5, 6, 8, 10],
    exploreStepMs: 252,
    battleStepMs: 144,
    bossStepMs: 132,
    exploreChords: [
      [0, 2, 4, 7],
      [1, 3, 5, 8],
      [4, 6, 8, 11],
      [0, 3, 5, 7],
    ],
    bossChords: [
      [0, 2, 4, 7],
      [4, 6, 8, 11],
      [1, 3, 5, 8],
      [6, 8, 10, 13],
    ],
    exploreMel: [7, null, 8, null, 11, null, 10, null, 7, null, 5, null, 6, null, null, null],
    bossMel: [14, 13, 11, null, 8, 11, 13, 14, 15, null, 14, 11, 10, 8, 7, null],
    brightness: 820,
    leadBrassy: false,
    bellMult: 1.75,
    timpaniMult: 0.9,
    choirOpen: false,
  },
  imperial_citadel: {
    // A Harmonic Minor — grand golden sovereign empire finale
    rootHz: 110.0,
    scale: [0, 2, 3, 5, 7, 8, 11],
    exploreStepMs: 234,
    battleStepMs: 136,
    bossStepMs: 124,
    exploreChords: [
      [0, 2, 4, 7],
      [5, 7, 9, 12],
      [3, 5, 7, 10],
      [4, 6, 8, 11],
    ],
    bossChords: [
      [0, 2, 4, 7],
      [4, 6, 8, 11],
      [1, 3, 5, 8],
      [4, 6, 8, 12],
    ],
    exploreMel: [7, null, 9, 11, 14, null, 11, null, 9, null, 7, null, 6, null, 7, null],
    bossMel: [14, 14, 11, 14, 15, 14, 12, 11, 9, 11, 12, 14, 16, 15, 14, null],
    brightness: 1080,
    leadBrassy: true,
    bellMult: 1.35,
    timpaniMult: 1.2,
    choirOpen: true,
  },
};

function degToHz(theme: KingdomMusicTheme, degree: number): number {
  const len = theme.scale.length;
  const oct = Math.floor(degree / len);
  const idx = ((degree % len) + len) % len;
  return semitone(theme.rootHz, theme.scale[idx] + oct * 12);
}


// Note frequency helpers (D natural/harmonic minor + Phrygian accents + upper heroic register)
const N: Record<string, number> = {
  D1: 36.71, Eb1: 38.89, F1: 43.65, G1: 49.0, Gs1: 51.91, A1: 55.0, Bb1: 58.27, C2: 65.41, Cs2: 69.3,
  D2: 73.42, Eb2: 77.78, E2: 82.41, F2: 87.31, Fs2: 92.5, G2: 98.0, Gs2: 103.83, A2: 110.0, Bb2: 116.54,
  C3: 130.81, Cs3: 138.59, D3: 146.83, Eb3: 155.56, E3: 164.81, F3: 174.61, Fs3: 185.0,
  G3: 196.0, Gs3: 207.65, A3: 220.0, Bb3: 233.08, C4: 261.63, Cs4: 277.18, D4: 293.66,
  Eb4: 311.13, E4: 329.63, F4: 349.23, G4: 392.0, Gs4: 415.3, A4: 440.0, Bb4: 466.16,
  C5: 523.25, Cs5: 554.37, D5: 587.33, Eb5: 622.25, E5: 659.25, F5: 698.46, G5: 783.99, A5: 880.0,
};

// Rich harmonic chord progressions (4-bar cycles, 16 steps/bar = 64 steps)
const TITLE_CHORDS: string[][] = [
  ['D2', 'D3', 'F3', 'A3'], // Dm
  ['Bb1', 'Bb2', 'D3', 'F3'], // Bb
  ['G1', 'G2', 'Bb2', 'D3'], // Gm
  ['A1', 'A2', 'Cs3', 'E3'], // A7
];

const EXPLORE_CHORDS: string[][] = [
  ['D2', 'A2', 'D3', 'F3'], // Dm open fifths
  ['C2', 'G2', 'C3', 'E3'], // C
  ['Bb1', 'F2', 'Bb2', 'D3'], // Bb
  ['A1', 'E2', 'A2', 'C3'], // Am
];

const BATTLE_MOVEMENTS: string[][][] = [
  [
    ['D2', 'D3', 'F3', 'A3'],
    ['Bb1', 'D3', 'F3', 'Bb3'],
    ['C2', 'C3', 'E3', 'G3'],
    ['A1', 'Cs3', 'E3', 'A3'],
  ],
  [
    ['D2', 'A2', 'D3', 'F3'],
    ['G1', 'G2', 'Bb2', 'D3'],
    ['Eb2', 'G2', 'Bb2', 'Eb3'],
    ['A1', 'E2', 'A2', 'Cs3'],
  ],
];

const BOSS_MOVEMENTS: string[][][] = [
  [
    ['D2', 'A2', 'D3', 'F3'], // Dm
    ['Eb2', 'G2', 'Bb2', 'Eb3'], // Eb (Phrygian menace)
    ['G1', 'Bb2', 'D3', 'G3'], // Gm
    ['A1', 'Cs3', 'E3', 'G3'], // A7
  ],
  [
    ['D2', 'F2', 'A2', 'D3'], // Dm
    ['C2', 'E2', 'G2', 'C3'], // C
    ['Bb1', 'D2', 'F2', 'Bb2'], // Bb
    ['Gs1', 'B1', 'D2', 'E2'], // E7b9 tension — terrifying boss resolve
  ],
];

const BOSS_PHASE2_CHORDS: string[][] = [
  ['D2', 'A2', 'D3', 'F3'],
  ['Gs1', 'D2', 'F2', 'B2'], // Diminished wrath
  ['Bb1', 'F2', 'Bb2', 'D3'],
  ['A1', 'Cs3', 'E3', 'G3'],
];

const APOCALYPSE_CHORDS: string[][] = [
  ['D2', 'A2', 'D3', 'F3'],
  ['Eb2', 'Bb2', 'Eb3', 'G3'],
  ['Cs2', 'Gs2', 'Cs3', 'E3'],
  ['D2', 'A2', 'F3', 'A3'],
];

// Expressive solo cello / horn melody lines (null = hold/rest)
const TITLE_MELODY: (string | null)[] = [
  'A4', null, null, null, 'F4', null, 'E4', null, 'D4', null, null, null, null, null, 'E4', null,
  'F4', null, null, null, 'G4', null, 'F4', null, 'D4', null, null, null, null, null, null, null,
  'Bb4', null, null, null, 'A4', null, 'G4', null, 'F4', null, 'E4', null, 'D4', null, null, null,
  'E4', null, null, null, 'F4', null, 'E4', null, 'Cs4', null, null, null, null, null, null, null,
];

const EXPLORE_MELODY: (string | null)[] = [
  'D4', null, null, null, null, null, 'F4', null, 'A4', null, null, null, null, null, null, null,
  'G4', null, null, null, 'E4', null, 'C4', null, null, null, null, null, null, null, null, null,
  'F4', null, null, null, 'D4', null, null, null, 'Bb3', null, null, null, 'C4', null, null, null,
  'E4', null, null, null, 'C4', null, null, null, 'A3', null, null, null, null, null, null, null,
];

const BATTLE_MELODIES: (string | null)[][] = [
  [
    'D4', null, 'D4', 'F4', 'A4', null, 'G4', null, 'F4', null, 'E4', 'D4', 'A3', null, 'D4', null,
    'Bb3', null, 'D4', 'F4', 'G4', null, 'F4', 'E4', 'D4', null, 'F4', null, 'A4', null, null, null,
    'C4', null, 'E4', 'G4', 'Bb4', null, 'A4', null, 'G4', null, 'F4', 'E4', 'D4', null, 'F4', null,
    'A4', null, 'G4', 'F4', 'E4', null, 'F4', 'E4', 'Cs4', null, 'E4', null, 'A4', null, 'G4', null,
  ],
  [
    'A4', null, 'A4', 'Bb4', 'A4', null, 'F4', null, 'D4', null, 'F4', 'A4', 'D5', null, null, null,
    'Bb4', null, 'G4', 'D4', 'G4', null, 'Bb4', 'A4', 'G4', null, 'F4', null, 'D4', null, null, null,
    'Eb4', null, 'G4', 'Bb4', 'D5', null, 'C5', 'Bb4', 'A4', null, 'G4', null, 'F4', 'Eb4', 'D4', null,
    'E4', null, 'A4', 'Cs5', 'E5', null, 'D5', 'Cs5', 'A4', null, 'E4', null, 'Cs4', null, 'A4', null,
  ],
];

const BOSS_MELODIES: (string | null)[][] = [
  [
    'D5', null, 'D5', 'Cs5', 'D5', null, 'A4', null, 'F4', null, 'E4', 'D4', 'F4', null, 'A4', null,
    'Bb4', null, 'G4', null, 'Eb4', null, 'G4', 'Bb4', 'A4', null, 'G4', null, 'F4', null, 'Eb4', null,
    'G4', null, 'Bb4', 'D5', 'C5', null, 'Bb4', null, 'A4', null, 'G4', null, 'F4', 'E4', 'D4', null,
    'E5', null, 'D5', null, 'Cs5', null, 'A4', null, 'Bb4', null, 'A4', null, 'Cs5', null, 'E5', null,
  ],
  [
    'A4', 'D5', 'F5', null, 'E5', 'D5', 'A4', null, 'Bb4', null, 'A4', 'G4', 'F4', null, 'E4', 'D4',
    'G4', 'C5', 'E5', null, 'D5', 'C5', 'G4', null, 'A4', null, 'G4', 'F4', 'E4', null, 'D4', null,
    'F4', 'Bb4', 'D5', null, 'F5', 'E5', 'D5', null, 'Bb4', null, 'D5', 'F5', 'E5', null, 'D5', null,
    'Gs4', null, 'B4', 'E5', 'F5', 'E5', 'D5', 'B4', 'Cs5', null, 'E5', 'A5', 'G5', 'F5', 'E5', null,
  ],
];

const BOSS_PHASE2_MELODY: (string | null)[] = [
  'D5', 'A4', 'D5', 'F5', 'E5', 'D5', 'Cs5', 'D5', 'F5', null, 'E5', 'D5', 'A4', 'D5', 'F5', 'A5',
  'Gs5', null, 'F5', 'D5', 'B4', 'D5', 'F5', 'Gs5', 'G5', 'F5', 'E5', 'D5', 'B4', null, 'D5', null,
  'Bb4', 'D5', 'F5', 'A5', 'G5', 'F5', 'D5', 'Bb4', 'A4', 'D5', 'F5', 'A5', 'G5', null, 'F5', 'E5',
  'A5', 'G5', 'F5', 'E5', 'D5', 'Cs5', 'E5', 'A5', 'Bb5' in N ? 'Bb4' : 'A4', 'G5', 'F5', 'E5', 'Cs5', 'E5', 'G5', 'A5',
];

const APOCALYPSE_MELODY: (string | null)[] = [
  'D5', 'D5', 'F5', 'A5', 'G5', 'F5', 'E5', 'D5', 'D5', 'A4', 'D5', 'F5', 'A5', null, 'G5', 'F5',
  'Eb5', 'Eb5', 'G5', 'Bb4', 'Eb5', 'D5', 'C5', 'Bb4', 'G4', 'Bb4', 'Eb5', 'G5', 'F5', null, 'Eb5', 'D5',
  'Cs5', 'E5', 'A5', 'G5', 'F5', 'E5', 'Cs5', 'E5', 'A4', 'Cs5', 'E5', 'A5', 'G5', 'F5', 'E5', 'Cs5',
  'D5', 'F5', 'A5', 'D5', 'F5', 'A5', 'G5', 'F5', 'E5', 'D5', 'Cs5', 'E5', 'D5', null, 'A5', null,
];

const HARP_ARPS = [
  [0, 1, 2, 3, 2, 1],
  [0, 2, 1, 3, 2, 0],
];

export class DarkAudioEngine {
  private ctx: AudioContext | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private masterComp: DynamicsCompressorNode | null = null;
  private musicDry: GainNode | null = null;
  private musicWet: GainNode | null = null;
  private reverbNode: ConvolverNode | null = null;
  private ambientGain: GainNode | null = null;
  private droneFilter: BiquadFilterNode | null = null;
  private musicTimer: number | null = null;
  private musicMode: MusicMode = 'title';
  private regionId: RegionId = 'ashen_throne';
  private droneOscs: { osc: OscillatorNode; mult: number }[] = [];
  private stepIdx = 0;
  private muted = false;

  public unlock(): void {
    if (!this.ctx) {
      const AC =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();
      this.buildNoiseBuffer();
      this.buildAudioGraph();
      this.startMusicEngine();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    this.updateMasterGain();
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public getMusicMode(): MusicMode {
    return this.musicMode;
  }

  public setRegion(regionId: RegionId): void {
    if (this.regionId === regionId) return;
    this.regionId = regionId;
    this.stepIdx = 0;
    const theme = KINGDOM_THEMES[regionId] ?? KINGDOM_THEMES.ashen_throne;
    if (this.ctx && this.droneOscs.length > 0) {
      const now = this.ctx.currentTime;
      this.droneOscs.forEach(({ osc, mult }) => {
        osc.frequency.setTargetAtTime(theme.rootHz * mult, now, 0.8);
      });
    }
    if (this.musicTimer !== null) {
      window.clearInterval(this.musicTimer);
      this.scheduleTimer();
    }
  }

  public setMusicMode(mode: MusicMode): void {
    if (this.musicMode === mode) return;
    this.musicMode = mode;
    this.stepIdx = 0;
    this.updateMasterGain();
    if (this.musicTimer !== null) {
      window.clearInterval(this.musicTimer);
      this.scheduleTimer();
    }
  }

  private scheduleTimer(): void {
    const theme = KINGDOM_THEMES[this.regionId] ?? KINGDOM_THEMES.ashen_throne;
    const stepMs =
      this.musicMode === 'apocalypse'
        ? Math.max(114, theme.bossStepMs - 14)
        : this.musicMode === 'boss_phase2'
        ? Math.max(118, theme.bossStepMs - 10)
        : this.musicMode === 'boss'
        ? theme.bossStepMs
        : this.musicMode === 'battle'
        ? theme.battleStepMs
        : this.musicMode === 'title'
        ? 230
        : this.musicMode === 'bastion'
        ? 275
        : theme.exploreStepMs;
    this.musicTimer = window.setInterval(() => this.tickMusic(), stepMs);
  }

  private updateMasterGain(): void {
    if (!this.ctx || !this.musicDry || !this.musicWet || !this.ambientGain || !this.droneFilter) {
      return;
    }
    const now = this.ctx.currentTime;
    const isExtreme = this.musicMode === 'apocalypse' || this.musicMode === 'boss_phase2';
    // Consistent full-bodied music across exploration and skirmish (zero jarring volume dip!)
    const dryTarget = this.muted
      ? 0
      : isExtreme
      ? 0.42
      : this.musicMode === 'boss'
      ? 0.38
      : this.musicMode === 'title'
      ? 0.28
      : this.musicMode === 'bastion'
      ? 0.30
      : 0.34;
    const wetTarget = this.muted
      ? 0
      : isExtreme
      ? 0.32
      : this.musicMode === 'boss'
      ? 0.29
      : this.musicMode === 'bastion'
      ? 0.34
      : 0.28;
    const droneTarget = this.muted
      ? 0
      : isExtreme
      ? 0.064
      : this.musicMode === 'title'
      ? 0.056
      : this.musicMode === 'bastion'
      ? 0.040
      : 0.054;
    const droneCutoff =
      isExtreme ? 245 : this.musicMode === 'boss' ? 198 : 172;

    this.musicDry.gain.setTargetAtTime(dryTarget, now, 0.35);
    this.musicWet.gain.setTargetAtTime(wetTarget, now, 0.45);
    this.ambientGain.gain.setTargetAtTime(droneTarget, now, 0.4);
    this.droneFilter.frequency.setTargetAtTime(droneCutoff, now, 0.45);
  }

  public toggleMute(): boolean {
    this.muted = !this.muted;
    this.updateMasterGain();
    return this.muted;
  }

  private buildNoiseBuffer(): void {
    if (!this.ctx) return;
    const len = this.ctx.sampleRate * 1.5;
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    this.noiseBuffer = buf;
  }

  private createCathedralReverbIR(seconds = 2.6, decay = 2.4): AudioBuffer {
    const rate = this.ctx!.sampleRate;
    const length = Math.floor(rate * seconds);
    const ir = this.ctx!.createBuffer(2, length, rate);
    for (let ch = 0; ch < 2; ch++) {
      const data = ir.getChannelData(ch);
      let prev = 0;
      for (let i = 0; i < length; i++) {
        const t = i / length;
        const env = Math.pow(1 - t, decay) * (1 - Math.exp(-i / (rate * 0.018)));
        const raw = (Math.random() * 2 - 1) * env;
        // One-pole lowpass darkening over tail so reverb sounds like stone vaulting, not hiss
        prev = prev * 0.72 + raw * 0.28;
        data[i] = prev * 0.9;
      }
    }
    return ir;
  }

  private buildAudioGraph(): void {
    if (!this.ctx) return;
    const comp = this.ctx.createDynamicsCompressor();
    comp.threshold.value = -16;
    comp.knee.value = 18;
    comp.ratio.value = 4;
    comp.attack.value = 0.01;
    comp.release.value = 0.18;
    comp.connect(this.ctx.destination);
    this.masterComp = comp;

    const musicDry = this.ctx.createGain();
    musicDry.gain.value = 0.22;
    musicDry.connect(comp);
    this.musicDry = musicDry;

    const reverb = this.ctx.createConvolver();
    reverb.buffer = this.createCathedralReverbIR(2.6, 2.3);
    const musicWet = this.ctx.createGain();
    musicWet.gain.value = 0.3;
    reverb.connect(musicWet);
    musicWet.connect(comp);
    this.reverbNode = reverb;
    this.musicWet = musicWet;

    const droneGain = this.ctx.createGain();
    droneGain.gain.value = 0.05;
    droneGain.connect(comp);
    this.ambientGain = droneGain;

    // Continuous cathedral organ sub-drone (D1 + A1 + subtle D2)
    const lp = this.ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 122;
    lp.Q.value = 0.8;
    lp.connect(droneGain);
    this.droneFilter = lp;

    const theme = KINGDOM_THEMES[this.regionId] ?? KINGDOM_THEMES.ashen_throne;
    this.droneOscs = [];
    [
      { mult: 0.5, type: 'sawtooth' as OscillatorType, g: 0.55 },
      { mult: 0.75, type: 'triangle' as OscillatorType, g: 0.35 },
      { mult: 1.0, type: 'sine' as OscillatorType, g: 0.28 },
    ].forEach(({ mult, type, g: lv }) => {
      if (!this.ctx) return;
      const osc = this.ctx.createOscillator();
      osc.type = type;
      osc.frequency.value = theme.rootHz * mult;
      const subG = this.ctx.createGain();
      subG.gain.value = lv;
      osc.connect(subG);
      subG.connect(lp);
      osc.start();
      this.droneOscs.push({ osc, mult });
    });
  }

  private startMusicEngine(): void {
    if (this.musicTimer !== null) window.clearInterval(this.musicTimer);
    this.scheduleTimer();
  }

  private connectMusicBus(node: AudioNode, sendReverb = true): void {
    if (!this.musicDry || !this.reverbNode) return;
    node.connect(this.musicDry);
    if (sendReverb) node.connect(this.reverbNode);
  }

  // Lush 3-voice detuned string / gothic choir pad
  private playEnsembleChord(freqs: number[], dur: number, vol: number, brightness = 680): void {
    if (!this.ctx || !this.musicDry || this.muted) return;
    const now = this.ctx.currentTime;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(brightness * 0.65, now);
    filter.frequency.linearRampToValueAtTime(brightness * 1.15, now + dur * 0.42);
    filter.frequency.exponentialRampToValueAtTime(Math.max(180, brightness * 0.45), now + dur);
    filter.Q.value = 0.7;

    const env = this.ctx.createGain();
    env.gain.setValueAtTime(0.0005, now);
    env.gain.linearRampToValueAtTime(vol, now + Math.min(0.85, dur * 0.26));
    env.gain.setValueAtTime(vol * 0.88, now + dur * 0.62);
    env.gain.exponentialRampToValueAtTime(0.0005, now + dur);
    filter.connect(env);
    this.connectMusicBus(env, true);

    const detunes = [-7, 0, 7];
    freqs.forEach((f, fi) => {
      detunes.forEach((cents, di) => {
        if (!this.ctx) return;
        const osc = this.ctx.createOscillator();
        osc.type = di === 1 ? 'triangle' : 'sawtooth';
        osc.frequency.setValueAtTime(f, now);
        osc.detune.setValueAtTime(cents, now);
        const vg = this.ctx.createGain();
        vg.gain.value = (fi === 0 ? 0.26 : 0.16) / freqs.length;
        osc.connect(vg);
        vg.connect(filter);
        osc.start(now);
        osc.stop(now + dur + 0.08);
      });
    });
  }

  // Warm plucked harp / hammered dark piano voice
  private playHarpNote(freq: number, dur: number, vol: number): void {
    if (!this.ctx || !this.musicDry || this.muted) return;
    const now = this.ctx.currentTime;
    const osc1 = this.ctx.createOscillator();
    osc1.type = 'triangle';
    osc1.frequency.setValueAtTime(freq, now);
    const osc2 = this.ctx.createOscillator();
    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(freq * 2, now);

    const lp = this.ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(freq * 5.2, now);
    lp.frequency.exponentialRampToValueAtTime(Math.max(240, freq * 1.15), now + dur * 0.75);

    const g1 = this.ctx.createGain();
    g1.gain.setValueAtTime(0.0005, now);
    g1.gain.linearRampToValueAtTime(vol, now + 0.012);
    g1.gain.exponentialRampToValueAtTime(0.0005, now + dur);

    const g2 = this.ctx.createGain();
    g2.gain.setValueAtTime(0.0005, now);
    g2.gain.linearRampToValueAtTime(vol * 0.28, now + 0.008);
    g2.gain.exponentialRampToValueAtTime(0.0005, now + dur * 0.35);

    osc1.connect(g1);
    osc2.connect(g2);
    g1.connect(lp);
    g2.connect(lp);
    this.connectMusicBus(lp, true);
    osc1.start(now);
    osc2.start(now);
    osc1.stop(now + dur + 0.06);
    osc2.stop(now + dur + 0.06);
  }

  // Expressive solo cello / dark French horn lead with gentle vibrato
  private playLeadNote(freq: number, dur: number, vol: number, brassy = false): void {
    if (!this.ctx || !this.musicDry || this.muted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(freq, now);
    const oscSub = this.ctx.createOscillator();
    oscSub.type = 'triangle';
    oscSub.frequency.setValueAtTime(freq * 0.5, now);

    // Subtle vibrato LFO
    const lfo = this.ctx.createOscillator();
    lfo.frequency.value = brassy ? 5.2 : 4.6;
    const lfoGain = this.ctx.createGain();
    lfoGain.gain.setValueAtTime(0, now);
    lfoGain.gain.linearRampToValueAtTime(freq * 0.008, now + Math.min(0.4, dur * 0.45));
    lfo.connect(lfoGain);
    lfoGain.connect(osc.frequency);

    const lp = this.ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(brassy ? 520 : 380, now);
    lp.frequency.linearRampToValueAtTime(brassy ? 1650 : 960, now + Math.min(0.28, dur * 0.25));
    lp.frequency.exponentialRampToValueAtTime(brassy ? 620 : 340, now + dur);
    lp.Q.value = brassy ? 1.4 : 0.9;

    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0005, now);
    g.gain.linearRampToValueAtTime(vol, now + Math.min(0.14, dur * 0.18));
    g.gain.setValueAtTime(vol * 0.85, now + dur * 0.65);
    g.gain.exponentialRampToValueAtTime(0.0005, now + dur);

    const subG = this.ctx.createGain();
    subG.gain.value = 0.28;

    osc.connect(lp);
    oscSub.connect(subG);
    subG.connect(lp);
    lp.connect(g);
    this.connectMusicBus(g, true);
    osc.start(now);
    oscSub.start(now);
    lfo.start(now);
    osc.stop(now + dur + 0.06);
    oscSub.stop(now + dur + 0.06);
    lfo.stop(now + dur + 0.06);
  }

  // Deep orchestral timpani / war drum hit
  private playTimpani(freq = 73.42, vol = 0.36, accent = false): void {
    if (!this.ctx || !this.musicDry || this.muted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(accent ? freq * 1.45 : freq * 1.28, now);
    osc.frequency.exponentialRampToValueAtTime(freq * 0.56, now + 0.34);

    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(vol, now + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0008, now + (accent ? 0.55 : 0.38));

    osc.connect(g);
    this.connectMusicBus(g, true);
    osc.start(now);
    osc.stop(now + 0.6);

    if (this.noiseBuffer) {
      const n = this.ctx.createBufferSource();
      n.buffer = this.noiseBuffer;
      const bp = this.ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = accent ? 480 : 280;
      bp.Q.value = 1.2;
      const ng = this.ctx.createGain();
      ng.gain.setValueAtTime(accent ? vol * 0.28 : vol * 0.14, now);
      ng.gain.exponentialRampToValueAtTime(0.0005, now + 0.12);
      n.connect(bp);
      bp.connect(ng);
      this.connectMusicBus(ng, false);
      n.start(now);
      n.stop(now + 0.14);
    }
  }

  // Spiccato low string ostinato pulse for combat drive
  private playSpiccatoBass(freq: number, vol: number): void {
    if (!this.ctx || !this.musicDry || this.muted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(freq, now);
    const lp = this.ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(760, now);
    lp.frequency.exponentialRampToValueAtTime(160, now + 0.16);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(vol, now + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0008, now + 0.19);
    osc.connect(lp);
    lp.connect(g);
    this.connectMusicBus(g, false);
    osc.start(now);
    osc.stop(now + 0.22);
  }

  // Distant cathedral tolling bell
  private playCathedralBell(freq = 146.83, vol = 0.14): void {
    if (!this.ctx || !this.musicDry || this.muted) return;
    const now = this.ctx.currentTime;
    [1, 2.0, 2.4, 3.0].forEach((mult, idx) => {
      if (!this.ctx) return;
      const osc = this.ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq * mult, now);
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(vol / (idx * 1.4 + 1), now);
      g.gain.exponentialRampToValueAtTime(0.0005, now + 3.4 / (idx * 0.4 + 1));
      osc.connect(g);
      this.connectMusicBus(g, true);
      osc.start(now);
      osc.stop(now + 3.6);
    });
  }

  // Gothic cathedral choir formant chord (dual bandpass vowel resonance for epic Dark Souls scale)
  private playChoirChord(freqs: number[], dur: number, vol: number, openVowel = true): void {
    if (!this.ctx || !this.musicDry || this.muted) return;
    const now = this.ctx.currentTime;
    const f1 = this.ctx.createBiquadFilter();
    f1.type = 'bandpass';
    f1.frequency.setValueAtTime(openVowel ? 680 : 380, now);
    f1.frequency.linearRampToValueAtTime(openVowel ? 840 : 460, now + dur * 0.45);
    f1.Q.value = 3.2;

    const f2 = this.ctx.createBiquadFilter();
    f2.type = 'bandpass';
    f2.frequency.setValueAtTime(openVowel ? 1180 : 840, now);
    f2.Q.value = 4.0;

    const env = this.ctx.createGain();
    env.gain.setValueAtTime(0.0005, now);
    env.gain.linearRampToValueAtTime(vol, now + Math.min(0.28, dur * 0.22));
    env.gain.setValueAtTime(vol * 0.9, now + dur * 0.65);
    env.gain.exponentialRampToValueAtTime(0.0005, now + dur);

    f1.connect(env);
    f2.connect(env);
    this.connectMusicBus(env, true);

    freqs.forEach((freq) => {
      [-9, 9].forEach((cents) => {
        if (!this.ctx) return;
        const osc = this.ctx.createOscillator();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(freq * 2, now);
        osc.detune.setValueAtTime(cents, now);
        const vg = this.ctx.createGain();
        vg.gain.value = 0.22 / freqs.length;
        osc.connect(vg);
        vg.connect(f1);
        vg.connect(f2);
        osc.start(now);
        osc.stop(now + dur + 0.08);
      });
    });
  }

  // Aggressive low brass stab ("BRAAAM" orchestral punch)
  private playBrassStab(freq: number, dur: number, vol: number): void {
    if (!this.ctx || !this.musicDry || this.muted) return;
    const now = this.ctx.currentTime;
    const lp = this.ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(2200, now);
    lp.frequency.exponentialRampToValueAtTime(340, now + dur);
    lp.Q.value = 1.8;

    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(vol, now + 0.025);
    g.gain.exponentialRampToValueAtTime(0.0008, now + dur);

    lp.connect(g);
    this.connectMusicBus(g, true);

    [1, 1.5, 2].forEach((mult, idx) => {
      if (!this.ctx) return;
      const osc = this.ctx.createOscillator();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq * mult, now);
      osc.detune.setValueAtTime(idx === 1 ? -5 : idx === 2 ? 6 : 0, now);
      const vg = this.ctx.createGain();
      vg.gain.value = idx === 0 ? 0.55 : idx === 1 ? 0.26 : 0.16;
      osc.connect(vg);
      vg.connect(lp);
      osc.start(now);
      osc.stop(now + dur + 0.05);
    });
  }

  // Crisp orchestral war snare hit
  private playWarSnare(vol = 0.22): void {
    if (!this.ctx || !this.musicDry || !this.noiseBuffer || this.muted) return;
    const now = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(1650, now);
    bp.Q.value = 1.4;
    const ng = this.ctx.createGain();
    ng.gain.setValueAtTime(vol, now);
    ng.gain.exponentialRampToValueAtTime(0.0008, now + 0.13);
    src.connect(bp);
    bp.connect(ng);
    this.connectMusicBus(ng, true);
    src.start(now);
    src.stop(now + 0.15);

    const body = this.ctx.createOscillator();
    body.type = 'triangle';
    body.frequency.setValueAtTime(210, now);
    body.frequency.exponentialRampToValueAtTime(105, now + 0.09);
    const bg = this.ctx.createGain();
    bg.gain.setValueAtTime(vol * 0.65, now);
    bg.gain.exponentialRampToValueAtTime(0.0008, now + 0.11);
    body.connect(bg);
    this.connectMusicBus(bg, false);
    body.start(now);
    body.stop(now + 0.12);
  }

  // Metallic forged anvil strike for boss & apocalypse adrenaline accents
  private playAnvilClang(vol = 0.14): void {
    if (!this.ctx || !this.musicDry || this.muted) return;
    const now = this.ctx.currentTime;
    [1, 1.47, 2.09, 2.86].forEach((mult, idx) => {
      if (!this.ctx) return;
      const osc = this.ctx.createOscillator();
      osc.type = idx % 2 === 0 ? 'square' : 'triangle';
      osc.frequency.setValueAtTime(420 * mult, now);
      const bp = this.ctx.createBiquadFilter();
      bp.type = 'highpass';
      bp.frequency.value = 600;
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(vol / (idx * 0.8 + 1), now);
      g.gain.exponentialRampToValueAtTime(0.0005, now + 0.45 / (idx * 0.5 + 1));
      osc.connect(bp);
      bp.connect(g);
      this.connectMusicBus(g, true);
      osc.start(now);
      osc.stop(now + 0.48);
    });
  }

  // Galloping upper spiccato string arpeggio for kinetic momentum
  private playStringOstinato(freq: number, vol = 0.11): void {
    if (!this.ctx || !this.musicDry || this.muted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(freq, now);
    const lp = this.ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(2100, now);
    lp.frequency.exponentialRampToValueAtTime(520, now + 0.12);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(vol, now + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0008, now + 0.14);
    osc.connect(lp);
    lp.connect(g);
    this.connectMusicBus(g, true);
    osc.start(now);
    osc.stop(now + 0.16);
  }

  private tickMusic(): void {
    if (!this.ctx || this.ctx.state !== 'running' || this.muted) return;
    const s = this.stepIdx++;
    const stepInPhrase = s % 64;
    const phraseIdx = Math.floor(s / 64);
    const bar = Math.floor(stepInPhrase / 16);
    const beat = stepInPhrase % 16;

    if (this.musicMode === 'title') {
      const chord = TITLE_CHORDS[bar].map((k) => N[k]);
      if (beat === 0) {
        this.playEnsembleChord(chord, 4.1, 0.24, 580);
        if (bar % 2 === 0) this.playChoirChord(chord, 3.8, 0.18, bar === 0);
        if (bar === 0) this.playCathedralBell(N.D3, 0.12);
      }
      if (beat % 2 === 0) {
        const arp = HARP_ARPS[bar % 2];
        const note = chord[arp[(beat / 2) % arp.length]] * 2;
        this.playHarpNote(note, 1.5, 0.11);
      }
      const mel = TITLE_MELODY[stepInPhrase];
      if (mel) this.playLeadNote(N[mel], 1.65, 0.13, false);
      return;
    }

    if (this.musicMode === 'bastion') {
      // Warm stately fortress theme (G Dorian hearth harp + soft strings + gentle bell)
      const bastionChords = [
        [196.0, 233.08, 293.66, 392.0], // Gm
        [174.61, 220.0, 261.63, 349.23], // F
        [155.56, 196.0, 233.08, 311.13], // Eb
        [146.83, 220.0, 261.63, 329.63], // Dm7/sus
      ];
      const chord = bastionChords[bar % bastionChords.length];
      if (beat === 0) {
        this.playEnsembleChord(chord, 4.4, 0.22, 680);
        if (bar % 2 === 0) this.playChoirChord(chord, 4.0, 0.13, true);
        if (bar === 0 || bar === 2) this.playCathedralBell(chord[0] * 1.5, 0.08);
      }
      if (beat % 2 === 0) {
        const arpPattern = [0, 2, 1, 3, 2, 1, 3, 2];
        const idx = arpPattern[(beat / 2) % arpPattern.length];
        this.playHarpNote(chord[idx] * (beat % 4 === 0 ? 1 : 2), 1.85, 0.13);
      }
      const melNotes: Array<number | null> = [
        392.0, null, null, 440.0, 466.16, null, 440.0, null, 392.0, null, 349.23, null, 392.0, null, null, null,
        349.23, null, null, 392.0, 440.0, null, 392.0, null, 349.23, null, 293.66, null, 329.63, null, null, null,
        311.13, null, 349.23, null, 392.0, null, 466.16, null, 440.0, null, 392.0, null, 349.23, null, null, null,
        293.66, null, null, 349.23, 392.0, null, 349.23, null, 293.66, null, 261.63, null, 293.66, null, null, null,
      ];
      const mn = melNotes[stepInPhrase];
      if (mn) this.playLeadNote(mn, 1.9, 0.11, false);
      return;
    }

    if (this.musicMode === 'explore' || this.musicMode === 'battle') {
      // Consistent full-energy per-kingdom anthem whether enemies are approaching or not!
      const theme = KINGDOM_THEMES[this.regionId] ?? KINGDOM_THEMES.ashen_throne;
      const chord = theme.exploreChords[bar].map((d) => degToHz(theme, d));
      const root = chord[0];
      if (beat === 0) {
        this.playEnsembleChord(chord, 2.8, 0.25, theme.brightness + 240);
        this.playBrassStab(root, 0.48, 0.18);
        if (bar % 2 === 0) this.playChoirChord(chord, 2.5, 0.18, theme.choirOpen);
        if (bar === 0) this.playCathedralBell(root * 2 * theme.bellMult, 0.11);
      }
      if (beat % 2 === 0 || beat === 15) {
        const mult = beat === 6 || beat === 14 ? 1.5 : beat === 10 ? 1.189 : 1;
        this.playSpiccatoBass(root * mult, beat % 4 === 0 ? 0.26 : 0.18);
      }
      if (beat % 2 === 1) {
        const ost = chord[(beat >> 1) % chord.length] * 4;
        this.playStringOstinato(ost, 0.082);
      }
      if (beat === 0 || beat === 8) this.playTimpani(root * theme.timpaniMult, 0.38, true);
      else if (beat === 3 || beat === 6 || beat === 11 || beat === 14) {
        this.playTimpani(root * 0.75 * theme.timpaniMult, 0.22, false);
      }
      if (beat === 4 || beat === 12 || (bar === 3 && beat === 15)) this.playWarSnare(0.16);
      if (bar === 3 && beat === 0) this.playAnvilClang(0.09);

      const melDeg = theme.exploreMel[beat] ?? theme.bossMel[beat];
      if (melDeg !== null && melDeg !== undefined && beat % 2 === 0) {
        this.playLeadNote(degToHz(theme, melDeg + (bar === 2 ? 2 : bar === 3 ? -1 : 0)), 0.72, 0.15, theme.leadBrassy);
      }
      return;
    }

    if (this.musicMode === 'apocalypse') {
      const chord = APOCALYPSE_CHORDS[bar].map((k) => N[k]);
      const root = chord[0];
      if (beat === 0 || beat === 8) {
        this.playEnsembleChord(chord, 1.5, 0.3, 1450);
        this.playChoirChord(chord, 1.45, 0.26, beat === 0);
        this.playBrassStab(root, 0.44, 0.28);
        this.playAnvilClang(0.14);
      }
      const ostNote = chord[(beat + bar) % chord.length] * (beat % 2 === 0 ? 1 : 4);
      if (beat % 2 === 0) this.playSpiccatoBass(root * (beat % 4 === 2 ? 1.5 : 1), 0.31);
      else this.playStringOstinato(ostNote, 0.13);
      if (beat % 2 === 0) this.playTimpani(beat % 4 === 0 ? N.D2 : N.A1, 0.44, beat % 4 === 0);
      if (beat === 4 || beat === 12 || (bar === 3 && beat >= 12)) this.playWarSnare(0.24);
      if (bar === 0 && beat === 0) this.playCathedralBell(N.D2, 0.22);
      const mel = APOCALYPSE_MELODY[stepInPhrase];
      if (mel) this.playLeadNote(N[mel], 0.34, 0.18, true);
      return;
    }

    if (this.musicMode === 'boss_phase2') {
      const theme = KINGDOM_THEMES[this.regionId] ?? KINGDOM_THEMES.ashen_throne;
      const chord = theme.bossChords[bar].map((d) => degToHz(theme, d));
      const root = chord[0];
      if (beat === 0 || beat === 8) {
        this.playEnsembleChord(chord, 1.65, 0.32, theme.brightness + 580);
        this.playChoirChord(chord, 1.55, 0.28, bar % 2 === 0);
        this.playBrassStab(root, 0.48, 0.27);
        if (beat === 0) this.playAnvilClang(0.16);
      }
      const ostMult = beat % 4 === 2 ? 1.5 : beat % 4 === 3 ? 1.059 : 1;
      this.playSpiccatoBass(root * ostMult, beat % 4 === 0 ? 0.32 : 0.2);
      if (beat % 2 === 1) this.playStringOstinato(chord[beat % chord.length] * 4, 0.12);
      if (beat % 2 === 0) {
        this.playTimpani(root * (beat % 4 === 0 ? 1 : 1.5) * theme.timpaniMult, beat % 4 === 0 ? 0.46 : 0.3, beat % 4 === 0);
      }
      if (beat === 4 || beat === 10 || beat === 12 || (bar === 3 && beat >= 13)) this.playWarSnare(0.23);
      if (bar === 0 && beat === 0) this.playCathedralBell(root * theme.bellMult, 0.21);

      const melDeg = theme.bossMel[beat];
      if (melDeg !== null && melDeg !== undefined) {
        this.playLeadNote(degToHz(theme, melDeg + (phraseIdx % 2 === 0 ? 0 : 2) + (bar === 2 ? 1 : 0)), 0.36, 0.19, true);
      }
      return;
    }

    // Unique per-Demon-King Boss Phase 1 Theme!
    const theme = KINGDOM_THEMES[this.regionId] ?? KINGDOM_THEMES.ashen_throne;
    const chord = theme.bossChords[bar].map((d) => degToHz(theme, d));
    const root = chord[0];
    if (beat === 0 || beat === 8) {
      this.playEnsembleChord(chord, 1.85, 0.29, theme.brightness + 420);
      this.playChoirChord(chord, 1.75, 0.23, theme.choirOpen);
      if (beat === 0) this.playBrassStab(root, 0.48, 0.25);
      if (bar === 0 && beat === 0) this.playCathedralBell(root * theme.bellMult, 0.2);
    }
    const ostMult = beat % 4 === 2 ? 1.5 : beat % 4 === 3 ? 1.059 : 1;
    this.playSpiccatoBass(root * ostMult, beat % 4 === 0 ? 0.3 : 0.18);
    if (beat % 4 === 2) {
      this.playStringOstinato(chord[(bar + 1) % chord.length] * 4, 0.105);
    }
    if (beat === 0 || beat === 4 || beat === 8 || beat === 12) {
      this.playTimpani(root * theme.timpaniMult, 0.44, true);
    } else if (beat === 2 || beat === 6 || beat === 10 || beat === 14 || (bar === 3 && beat >= 12)) {
      this.playTimpani(root * (beat % 2 === 1 ? 1.5 : 0.75) * theme.timpaniMult, 0.26, false);
    }
    if (beat === 4 || beat === 12) this.playWarSnare(0.19);
    if (bar === 2 && beat === 0) this.playAnvilClang(0.12);

    const melDeg = theme.bossMel[beat];
    if (melDeg !== null && melDeg !== undefined) {
      this.playLeadNote(degToHz(theme, melDeg + (bar === 1 ? 1 : bar === 3 ? 2 : 0)), 0.46, 0.175, true);
    }
  }

  public dispose(): void {
    if (this.musicTimer !== null) {
      window.clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
    if (this.ctx) {
      this.ctx.close().catch(() => {});
      this.ctx = null;
    }
  }

  public playSwing(heavy = false, sorrow = true): void {
    if (this.muted || !this.ctx || !this.noiseBuffer) return;
    const now = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(heavy ? 320 : sorrow ? 780 : 520, now);
    filter.frequency.exponentialRampToValueAtTime(heavy ? 110 : 210, now + (heavy ? 0.28 : 0.16));
    filter.Q.value = 1.6;

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(heavy ? 0.26 : 0.16, now + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.001, now + (heavy ? 0.3 : 0.18));

    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);
    src.start(now);
    src.stop(now + 0.35);
  }

  public playHit(heavy = false, crit = false): void {
    if (this.muted || !this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    osc.type = heavy ? 'sawtooth' : 'triangle';
    osc.frequency.setValueAtTime(crit ? 190 : heavy ? 118 : 155, now);
    osc.frequency.exponentialRampToValueAtTime(34, now + (heavy ? 0.2 : 0.12));

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(heavy ? 0.28 : 0.18, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + (heavy ? 0.22 : 0.13));

    const lp = this.ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = crit ? 1400 : 850;

    osc.connect(lp);
    lp.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.25);

    if (this.noiseBuffer) {
      const n = this.ctx.createBufferSource();
      n.buffer = this.noiseBuffer;
      const ng = this.ctx.createGain();
      ng.gain.setValueAtTime(heavy ? 0.18 : 0.1, now);
      ng.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
      n.connect(ng);
      ng.connect(this.ctx.destination);
      n.start(now);
      n.stop(now + 0.11);
    }
  }

  public playShockwave(): void {
    if (this.muted || !this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(115, now);
    osc.frequency.exponentialRampToValueAtTime(24, now + 0.55);

    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.42, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.6);

    osc.connect(g);
    g.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.62);
  }

  public playSorrowDrain(): void {
    if (this.muted || !this.ctx) return;
    const now = this.ctx.currentTime;
    [220, 261.6, 329.6].forEach((freq, idx) => {
      if (!this.ctx) return;
      const osc = this.ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + idx * 0.03);
      osc.frequency.exponentialRampToValueAtTime(freq * 0.65, now + 0.65);

      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.08, now + 0.1);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.68);

      osc.connect(g);
      g.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.72);
    });
  }

  public playHarvest(): void {
    if (this.muted || !this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(185, now);
    osc.frequency.exponentialRampToValueAtTime(520, now + 0.28);

    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.16, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.34);

    osc.connect(g);
    g.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.36);
  }

  public playDodge(): void {
    if (this.muted || !this.ctx || !this.noiseBuffer) return;
    const now = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const f = this.ctx.createBiquadFilter();
    f.type = 'highpass';
    f.frequency.setValueAtTime(650, now);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.11, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
    src.connect(f);
    f.connect(g);
    g.connect(this.ctx.destination);
    src.start(now);
    src.stop(now + 0.18);
  }

  public playApocalypse(): void {
    if (this.muted || !this.ctx) return;
    const now = this.ctx.currentTime;
    [55, 82.4, 110, 164.8].forEach((freq) => {
      if (!this.ctx) return;
      const osc = this.ctx.createOscillator();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq, now);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.15, now + 0.9);
      const lp = this.ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(900, now);
      lp.frequency.exponentialRampToValueAtTime(220, now + 1.1);
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.09, now + 0.12);
      g.gain.exponentialRampToValueAtTime(0.001, now + 1.2);
      osc.connect(lp);
      lp.connect(g);
      g.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 1.25);
    });
    this.playCathedralBell(N.D3, 0.2);
  }

  public playBossRoar(): void {
    if (this.muted || !this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(92, now);
    osc.frequency.linearRampToValueAtTime(48, now + 0.85);
    const lp = this.ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 340;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.24, now + 0.15);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.95);
    osc.connect(lp);
    lp.connect(g);
    g.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 1.0);
  }

  public playVictoryBell(): void {
    if (this.muted || !this.ctx) return;
    this.playCathedralBell(N.D3, 0.24);
    window.setTimeout(() => this.playCathedralBell(N.A3, 0.16), 340);
  }

  public playPlayerHurt(): void {
    if (this.muted || !this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(100, now);
    osc.frequency.exponentialRampToValueAtTime(36, now + 0.22);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.22, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
    osc.connect(g);
    g.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.27);
  }

  public playBlock(): void {
    if (this.muted || !this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(420, now);
    osc.frequency.exponentialRampToValueAtTime(118, now + 0.14);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.24, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
    osc.connect(g);
    g.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.2);

    const ring = this.ctx.createOscillator();
    ring.type = 'sine';
    ring.frequency.setValueAtTime(1180, now);
    ring.frequency.exponentialRampToValueAtTime(860, now + 0.22);
    const rg = this.ctx.createGain();
    rg.gain.setValueAtTime(0.08, now);
    rg.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
    ring.connect(rg);
    rg.connect(this.ctx.destination);
    ring.start(now);
    ring.stop(now + 0.28);
  }

  public playParry(): void {
    if (this.muted || !this.ctx) return;
    const now = this.ctx.currentTime;
    [523.25, 1046.5, 1567.98, 2093].forEach((freq, idx) => {
      if (!this.ctx) return;
      const osc = this.ctx.createOscillator();
      osc.type = idx % 2 === 0 ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(freq, now);
      osc.frequency.exponentialRampToValueAtTime(freq * 0.94, now + 0.55);
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(idx === 0 ? 0.18 : 0.12 / (idx + 0.5), now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.62);
      osc.connect(g);
      g.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.65);
    });

    const sub = this.ctx.createOscillator();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(140, now);
    sub.frequency.exponentialRampToValueAtTime(34, now + 0.34);
    const sg = this.ctx.createGain();
    sg.gain.setValueAtTime(0.32, now);
    sg.gain.exponentialRampToValueAtTime(0.001, now + 0.36);
    sub.connect(sg);
    sg.connect(this.ctx.destination);
    sub.start(now);
    sub.stop(now + 0.38);
  }

  public playRoll(): void {
    if (this.muted || !this.ctx || !this.noiseBuffer) return;
    const now = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const f = this.ctx.createBiquadFilter();
    f.type = 'bandpass';
    f.frequency.setValueAtTime(340, now);
    f.frequency.exponentialRampToValueAtTime(140, now + 0.26);
    f.Q.value = 0.9;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.14, now + 0.05);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
    src.connect(f);
    f.connect(g);
    g.connect(this.ctx.destination);
    src.start(now);
    src.stop(now + 0.3);
  }

  public playWailingChains(): void {
    if (this.muted || !this.ctx) return;
    const now = this.ctx.currentTime;
    [329.6, 440, 587.3, 880].forEach((freq, idx) => {
      if (!this.ctx) return;
      const osc = this.ctx.createOscillator();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq, now + idx * 0.035);
      osc.frequency.exponentialRampToValueAtTime(freq * 0.58, now + 0.52);
      const bp = this.ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = freq * 1.4;
      bp.Q.value = 3.2;
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.08, now + 0.04);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.56);
      osc.connect(bp);
      bp.connect(g);
      g.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.6);
    });
  }

  public playRuinShatter(): void {
    if (this.muted || !this.ctx) return;
    const now = this.ctx.currentTime;
    const sub = this.ctx.createOscillator();
    sub.type = 'sawtooth';
    sub.frequency.setValueAtTime(140, now);
    sub.frequency.exponentialRampToValueAtTime(22, now + 0.65);
    const lp = this.ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(700, now);
    lp.frequency.exponentialRampToValueAtTime(90, now + 0.65);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.38, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.72);
    sub.connect(lp);
    lp.connect(g);
    g.connect(this.ctx.destination);
    sub.start(now);
    sub.stop(now + 0.75);
    this.playHit(true, true);
  }

  public playCataclysmLeap(): void {
    if (this.muted || !this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(240, now);
    osc.frequency.exponentialRampToValueAtTime(34, now + 0.48);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.32, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.52);
    osc.connect(g);
    g.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.55);
    this.playSwing(true, false);
  }

  public playFootstep(sprint = false): void {
    if (this.muted || !this.ctx || !this.noiseBuffer) return;
    const now = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime((sprint ? 420 : 280) + Math.random() * 90, now);
    bp.Q.value = 1.6;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(sprint ? 0.085 : 0.048, now);
    g.gain.exponentialRampToValueAtTime(0.0008, now + (sprint ? 0.08 : 0.065));
    src.connect(bp);
    bp.connect(g);
    g.connect(this.ctx.destination);
    src.start(now);
    src.stop(now + 0.09);

    const thud = this.ctx.createOscillator();
    thud.type = 'sine';
    thud.frequency.setValueAtTime(sprint ? 95 : 74, now);
    thud.frequency.exponentialRampToValueAtTime(34, now + 0.065);
    const tg = this.ctx.createGain();
    tg.gain.setValueAtTime(sprint ? 0.09 : 0.045, now);
    tg.gain.exponentialRampToValueAtTime(0.0008, now + 0.075);
    thud.connect(tg);
    tg.connect(this.ctx.destination);
    thud.start(now);
    thud.stop(now + 0.08);
  }

  public playRangedShot(
    kind:
      | 'bow'
      | 'crossbow'
      | 'staff'
      | 'chakram'
      | 'cannon'
      | 'harp'
      | 'repeater'
      | 'orb'
      | 'pistols'
      | 'greatbow'
      | 'javelin'
      | 'flamethrower'
      | 'twinblades'
      | 'shotgun'
      | 'railgun'
      | 'organ'
      | 'prism'
      | 'swarm'
      | 'spellsword'
      | 'summon_swords'
      | 'cards',
  ): void {
    if (this.muted || !this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    if (kind === 'cards') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(1420, now);
      osc.frequency.exponentialRampToValueAtTime(420, now + 0.085);
      g.gain.setValueAtTime(0.11, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.095);
      osc.connect(g);
      g.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.11);
      return;
    }
    if (kind === 'staff' || kind === 'orb') {
      osc.type = kind === 'orb' ? 'square' : 'sawtooth';
      osc.frequency.setValueAtTime(kind === 'orb' ? 760 : 520, now);
      osc.frequency.exponentialRampToValueAtTime(kind === 'orb' ? 210 : 140, now + 0.24);
      const lp = this.ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = kind === 'orb' ? 2400 : 1800;
      g.gain.setValueAtTime(kind === 'orb' ? 0.11 : 0.14, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.26);
      osc.connect(lp);
      lp.connect(g);
      g.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.28);
      return;
    }
    if (kind === 'harp') {
      [440, 554.37, 659.25].forEach((f, idx) => this.playHarpNote(f, 0.42 + idx * 0.08, 0.11));
      return;
    }
    if (kind === 'cannon' || kind === 'pistols') {
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(kind === 'cannon' ? 140 : 280, now);
      osc.frequency.exponentialRampToValueAtTime(kind === 'cannon' ? 28 : 55, now + (kind === 'cannon' ? 0.34 : 0.16));
      g.gain.setValueAtTime(kind === 'cannon' ? 0.34 : 0.2, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + (kind === 'cannon' ? 0.36 : 0.18));
      osc.connect(g);
      g.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.38);
      if (this.noiseBuffer) {
        const n = this.ctx.createBufferSource();
        n.buffer = this.noiseBuffer;
        const ng = this.ctx.createGain();
        ng.gain.setValueAtTime(kind === 'cannon' ? 0.26 : 0.14, now);
        ng.gain.exponentialRampToValueAtTime(0.001, now + (kind === 'cannon' ? 0.22 : 0.1));
        n.connect(ng);
        ng.connect(this.ctx.destination);
        n.start(now);
        n.stop(now + 0.24);
      }
      return;
    }
    if (kind === 'chakram') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(680, now);
      osc.frequency.exponentialRampToValueAtTime(340, now + 0.18);
      g.gain.setValueAtTime(0.13, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
      osc.connect(g);
      g.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.22);
      this.playSwing(false, true);
      return;
    }
    if (kind === 'organ') {
      [196, 233, 293].forEach((hz) => {
        const o = this.ctx!.createOscillator();
        const og = this.ctx!.createGain();
        o.type = 'sawtooth';
        o.frequency.setValueAtTime(hz, now);
        o.frequency.exponentialRampToValueAtTime(hz * 0.85, now + 0.42);
        og.gain.setValueAtTime(0.085, now);
        og.gain.exponentialRampToValueAtTime(0.001, now + 0.45);
        o.connect(og);
        og.connect(this.ctx!.destination);
        o.start(now);
        o.stop(now + 0.46);
      });
      return;
    }
    if (kind === 'prism') {
      [880, 1320].forEach((hz, idx) => {
        const o = this.ctx!.createOscillator();
        const og = this.ctx!.createGain();
        o.type = 'sine';
        o.frequency.setValueAtTime(hz, now + idx * 0.03);
        o.frequency.exponentialRampToValueAtTime(hz * 0.42, now + 0.22);
        og.gain.setValueAtTime(0.11, now + idx * 0.03);
        og.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
        o.connect(og);
        og.connect(this.ctx!.destination);
        o.start(now + idx * 0.03);
        o.stop(now + 0.26);
      });
      return;
    }
    if (kind === 'swarm') {
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(420, now);
      osc.frequency.linearRampToValueAtTime(660, now + 0.14);
      osc.frequency.exponentialRampToValueAtTime(240, now + 0.34);
      g.gain.setValueAtTime(0.09, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.36);
      osc.connect(g);
      g.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.38);
      return;
    }
    if (kind === 'spellsword') {
      [587.33, 880, 1174.66].forEach((hz, idx) => {
        const o = this.ctx!.createOscillator();
        const og = this.ctx!.createGain();
        o.type = idx === 0 ? 'sawtooth' : 'triangle';
        o.frequency.setValueAtTime(hz, now + idx * 0.02);
        o.frequency.exponentialRampToValueAtTime(hz * 0.38, now + 0.28);
        og.gain.setValueAtTime(0.085, now + idx * 0.02);
        og.gain.exponentialRampToValueAtTime(0.001, now + 0.31);
        o.connect(og);
        og.connect(this.ctx!.destination);
        o.start(now + idx * 0.02);
        o.stop(now + 0.33);
      });
      this.playSwing(false, true);
      return;
    }
    if (kind === 'summon_swords') {
      [740, 1108, 1480].forEach((hz, idx) => {
        const o = this.ctx!.createOscillator();
        const og = this.ctx!.createGain();
        o.type = 'sawtooth';
        o.frequency.setValueAtTime(hz, now + idx * 0.045);
        o.frequency.exponentialRampToValueAtTime(hz * 0.45, now + idx * 0.045 + 0.22);
        const lp = this.ctx!.createBiquadFilter();
        lp.type = 'highpass';
        lp.frequency.value = 500;
        og.gain.setValueAtTime(0.075, now + idx * 0.045);
        og.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.045 + 0.24);
        o.connect(lp);
        lp.connect(og);
        og.connect(this.ctx!.destination);
        o.start(now + idx * 0.045);
        o.stop(now + idx * 0.045 + 0.26);
      });
      return;
    }
    if (kind === 'greatbow') {
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(190, now);
      osc.frequency.exponentialRampToValueAtTime(42, now + 0.32);
      g.gain.setValueAtTime(0.26, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.34);
      osc.connect(g);
      g.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.36);
      this.playSwing(true, true);
      return;
    }
    if (kind === 'javelin') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(640, now);
      osc.frequency.exponentialRampToValueAtTime(160, now + 0.24);
      g.gain.setValueAtTime(0.18, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
      osc.connect(g);
      g.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.26);
      this.playSwing(true, true);
      return;
    }
    if (kind === 'flamethrower') {
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(160, now);
      osc.frequency.exponentialRampToValueAtTime(68, now + 0.24);
      g.gain.setValueAtTime(0.22, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.26);
      osc.connect(g);
      g.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.28);
      if (this.noiseBuffer) {
        const n = this.ctx.createBufferSource();
        n.buffer = this.noiseBuffer;
        const ng = this.ctx.createGain();
        ng.gain.setValueAtTime(0.2, now);
        ng.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
        n.connect(ng);
        ng.connect(this.ctx.destination);
        n.start(now);
        n.stop(now + 0.25);
      }
      return;
    }
    if (kind === 'shotgun') {
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(110, now);
      osc.frequency.exponentialRampToValueAtTime(24, now + 0.28);
      g.gain.setValueAtTime(0.32, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
      osc.connect(g);
      g.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.32);
      if (this.noiseBuffer) {
        const n = this.ctx.createBufferSource();
        n.buffer = this.noiseBuffer;
        const ng = this.ctx.createGain();
        ng.gain.setValueAtTime(0.3, now);
        ng.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
        n.connect(ng);
        ng.connect(this.ctx.destination);
        n.start(now);
        n.stop(now + 0.22);
      }
      return;
    }
    if (kind === 'railgun') {
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(1600, now);
      osc.frequency.exponentialRampToValueAtTime(95, now + 0.32);
      g.gain.setValueAtTime(0.24, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.34);
      osc.connect(g);
      g.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.36);
      this.playAnvilClang(0.14);
      return;
    }
    if (kind === 'twinblades') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(980, now);
      osc.frequency.exponentialRampToValueAtTime(420, now + 0.16);
      g.gain.setValueAtTime(0.14, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
      osc.connect(g);
      g.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.2);
      this.playSwing(false, true);
      return;
    }
    osc.type = kind === 'crossbow' || kind === 'repeater' ? 'sawtooth' : 'triangle';
    osc.frequency.setValueAtTime(kind === 'repeater' ? 460 : kind === 'crossbow' ? 290 : 380, now);
    osc.frequency.exponentialRampToValueAtTime(kind === 'repeater' ? 140 : 92, now + (kind === 'repeater' ? 0.11 : 0.18));
    g.gain.setValueAtTime(kind === 'crossbow' ? 0.2 : 0.14, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
    osc.connect(g);
    g.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.22);
    this.playSwing(kind === 'crossbow', true);
  }

  public playWeaponAttack(weaponId: WeaponId, heavy = false): void {
    if (this.muted || !this.ctx) return;
    const now = this.ctx.currentTime;
    const tone = (type: OscillatorType, f0: number, f1: number, dur: number, vol: number) => {
      if (!this.ctx) return;
      const o = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      o.type = type;
      o.frequency.setValueAtTime(f0, now);
      o.frequency.exponentialRampToValueAtTime(Math.max(24, f1), now + dur);
      g.gain.setValueAtTime(vol, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + dur);
      o.connect(g);
      g.connect(this.ctx.destination);
      o.start(now);
      o.stop(now + dur + 0.02);
    };
    switch (weaponId) {
      case 'griefbringer':
      case 'dusk_claymore':
        this.playSwing(true, true);
        tone('sawtooth', heavy ? 135 : 185, 48, 0.24, 0.14);
        break;
      case 'ashfangs':
      case 'seraph_rapier':
      case 'soul_katana':
        this.playSwing(false, true);
        tone('triangle', 920, 260, 0.12, 0.1);
        break;
      case 'ruinbreaker':
      case 'cinder_cleaver':
      case 'eclipse_twinaxes':
        this.playSwing(true, false);
        tone('sawtooth', 165, 38, 0.22, 0.16);
        break;
      case 'mourning_edge':
      case 'plague_halberd':
      case 'iron_glaive':
        this.playSwing(true, true);
        tone('triangle', 420, 110, 0.22, 0.12);
        break;
      case 'cataclysm_maul':
        this.playSwing(true, false);
        tone('sine', 120, 28, 0.3, 0.24);
        break;
      case 'hollow_fists':
        tone('triangle', 220, 62, 0.12, 0.18);
        break;
      case 'thronepiercer':
      case 'starfall_lance':
        this.playSwing(heavy, true);
        tone('sawtooth', 620, 190, 0.18, 0.11);
        break;
      case 'chain_whip':
        this.playSwing(false, false);
        tone('square', 780, 140, 0.14, 0.09);
        break;
      case 'nightmare_claws':
        this.playSwing(false, true);
        tone('sawtooth', 1120, 320, 0.09, 0.11);
        tone('triangle', 680, 210, 0.11, 0.08);
        break;
      case 'seraph_fan':
        this.playSwing(false, true);
        tone('sine', 960, 440, 0.14, 0.11);
        break;
      case 'blight_censer':
        this.playSwing(true, false);
        tone('triangle', 260, 74, 0.34, 0.18);
        break;
      case 'void_kusarigama':
        this.playSwing(false, true);
        tone('square', 880, 190, 0.18, 0.1);
        break;
      case 'blood_scythe':
        this.playSwing(true, true);
        tone('sawtooth', heavy ? 220 : 310, 62, 0.3, 0.16);
        break;
      case 'iron_tonfa':
        this.playSwing(false, false);
        tone('square', 520, 180, 0.09, 0.11);
        break;
      case 'eclipse_trident':
        this.playSwing(true, true);
        tone('triangle', 740, 210, 0.2, 0.12);
        break;
      case 'thorn_whip':
        this.playSwing(false, true);
        tone('sawtooth', 920, 240, 0.16, 0.12);
        break;
      case 'grave_anchor':
        this.playSwing(true, false);
        tone('sawtooth', 120, 32, 0.42, 0.28);
        this.playAnvilClang(0.12);
        break;
      case 'eclipse_halberd':
        this.playSwing(true, true);
        tone('triangle', 560, 140, 0.26, 0.16);
        break;
      case 'ribcage_flail':
        this.playSwing(true, false);
        tone('triangle', 310, 88, 0.28, 0.18);
        this.playAnvilClang(0.08);
        break;
      case 'clockwork_saw':
        this.playSwing(false, true);
        tone('sawtooth', 640, 420, 0.16, 0.14);
        tone('square', 980, 510, 0.12, 0.08);
        break;
      case 'parasite_symbiote':
        this.playSwing(false, true);
        tone('sine', 240, 580, 0.18, 0.14);
        break;
      default:
        this.playSwing(heavy, true);
    }
  }

  public playApocalypseBeam(): void {
    if (this.muted || !this.ctx) return;
    const now = this.ctx.currentTime;
    const o = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    o.type = 'sawtooth';
    o.frequency.setValueAtTime(760, now);
    o.frequency.exponentialRampToValueAtTime(140, now + 0.24);
    g.gain.setValueAtTime(0.11, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.26);
    o.connect(g);
    g.connect(this.ctx.destination);
    o.start(now);
    o.stop(now + 0.28);
  }

  public playTeleport(): void {
    if (this.muted || !this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(840, now);
    osc.frequency.exponentialRampToValueAtTime(140, now + 0.22);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.16, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
    osc.connect(g);
    g.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.26);
  }

  public playShieldClang(): void {
    if (this.muted || !this.ctx) return;
    this.playAnvilClang(0.18);
  }

  public playWingFlap(): void {
    if (this.muted || !this.ctx || !this.noiseBuffer) return;
    const now = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(240, now);
    bp.frequency.exponentialRampToValueAtTime(95, now + 0.22);
    bp.Q.value = 1.4;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.14, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
    src.connect(bp);
    bp.connect(g);
    g.connect(this.ctx.destination);
    src.start(now);
    src.stop(now + 0.26);
  }

  public playAbilitySfx(form: 'sorrow' | 'destruction', slot: 1 | 2 | 3 | 4): void {
    if (this.muted || !this.ctx) return;
    const now = this.ctx.currentTime;
    const chord = (freqs: number[], type: OscillatorType, dur: number, vol: number, slide = 0.72) => {
      freqs.forEach((f, idx) => {
        if (!this.ctx) return;
        const o = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        o.type = type;
        o.frequency.setValueAtTime(f, now + idx * 0.025);
        o.frequency.exponentialRampToValueAtTime(Math.max(24, f * slide), now + dur);
        g.gain.setValueAtTime(0.001, now + idx * 0.025);
        g.gain.linearRampToValueAtTime(vol, now + idx * 0.025 + 0.03);
        g.gain.exponentialRampToValueAtTime(0.001, now + dur);
        o.connect(g);
        g.connect(this.ctx.destination);
        o.start(now + idx * 0.025);
        o.stop(now + dur + 0.04);
      });
    };
    if (form === 'sorrow') {
      if (slot === 1) chord([329.6, 493.9, 659.2], 'triangle', 0.36, 0.12, 0.62); // Grief Slash
      else if (slot === 2) this.playWailingChains(); // Wailing Chains
      else if (slot === 3) this.playSorrowDrain(); // Sovereign's Lament
      else {
        this.playApocalypse();
        chord([220, 329.6, 440, 659.2], 'sawtooth', 0.75, 0.08, 0.88);
      }
    } else {
      if (slot === 1) {
        this.playRuinShatter();
        chord([146.8, 196], 'sawtooth', 0.38, 0.12, 0.4);
      } else if (slot === 2) {
        this.playCataclysmLeap();
      } else if (slot === 3) {
        this.playShockwave();
        chord([110, 164.8, 220], 'square', 0.55, 0.09, 0.5);
      } else {
        this.playAnvilClang(0.18);
        chord([98, 146.8, 293.7, 440], 'sawtooth', 0.72, 0.09, 0.55);
      }
    }
  }

  public playDialogueTick(): void {
    if (this.muted || !this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(480 + Math.random() * 80, now);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.032, now);
    g.gain.exponentialRampToValueAtTime(0.0005, now + 0.04);
    osc.connect(g);
    g.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.045);
  }

  public playDoorCreak(open: boolean): void {
    if (this.muted || !this.ctx) return;
    const now = this.ctx.currentTime;
    // Low heavy wooden hinge groan
    const osc = this.ctx.createOscillator();
    const filt = this.ctx.createBiquadFilter();
    const g = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(open ? 78 : 118, now);
    osc.frequency.exponentialRampToValueAtTime(open ? 128 : 66, now + 0.34);
    filt.type = 'bandpass';
    filt.frequency.setValueAtTime(240, now);
    filt.Q.setValueAtTime(4.2, now);
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.085, now + 0.05);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.38);
    osc.connect(filt);
    filt.connect(g);
    g.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.4);
    // Iron latch clank
    const latch = this.ctx.createOscillator();
    const lg = this.ctx.createGain();
    latch.type = 'triangle';
    latch.frequency.setValueAtTime(open ? 420 : 280, now + 0.02);
    latch.frequency.exponentialRampToValueAtTime(open ? 180 : 110, now + 0.1);
    lg.gain.setValueAtTime(0.09, now + 0.02);
    lg.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
    latch.connect(lg);
    lg.connect(this.ctx.destination);
    latch.start(now + 0.02);
    latch.stop(now + 0.14);
  }

  public playPauseSfx(paused: boolean): void {
    if (this.muted || !this.ctx) return;
    const now = this.ctx.currentTime;
    const freqs = paused ? [440, 293.66] : [293.66, 440];
    freqs.forEach((f, idx) => {
      if (!this.ctx) return;
      const o = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      o.type = 'sine';
      o.frequency.setValueAtTime(f, now + idx * 0.045);
      g.gain.setValueAtTime(0.001, now + idx * 0.045);
      g.gain.linearRampToValueAtTime(0.06, now + idx * 0.045 + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0008, now + idx * 0.045 + 0.24);
      o.connect(g);
      g.connect(this.ctx.destination);
      o.start(now + idx * 0.045);
      o.stop(now + idx * 0.045 + 0.26);
    });
  }

  public playWeaponResonance(heavy = false, crit = false): void {
    if (this.muted || !this.ctx) return;
    const now = this.ctx.currentTime;
    // Layered metallic overtone ring + airy steel tear
    const base = crit ? 1480 : heavy ? 780 : 1040;
    const o1 = this.ctx.createOscillator();
    const o2 = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    o1.type = 'sine';
    o2.type = 'triangle';
    o1.frequency.setValueAtTime(base, now);
    o1.frequency.exponentialRampToValueAtTime(base * 0.45, now + (heavy ? 0.26 : 0.16));
    o2.frequency.setValueAtTime(base * 1.49, now);
    o2.frequency.exponentialRampToValueAtTime(base * 0.72, now + (heavy ? 0.2 : 0.12));
    g.gain.setValueAtTime(crit ? 0.085 : heavy ? 0.06 : 0.04, now);
    g.gain.exponentialRampToValueAtTime(0.0008, now + (heavy ? 0.28 : 0.18));
    o1.connect(g);
    o2.connect(g);
    g.connect(this.ctx.destination);
    o1.start(now);
    o2.start(now);
    o1.stop(now + 0.3);
    o2.stop(now + 0.3);
  }

  private lastCombatSfxAt: Record<string, number> = {};

  private canTriggerSfx(key: string, minIntervalSec: number): boolean {
    if (!this.ctx || this.muted) return false;
    const now = this.ctx.currentTime;
    const prev = this.lastCombatSfxAt[key] ?? -99;
    if (now - prev < minIntervalSec) return false;
    this.lastCombatSfxAt[key] = now;
    return true;
  }

  public playSteelSlash(heavy = false, comboStep = 0): void {
    if (this.muted || !this.ctx || !this.noiseBuffer) return;
    if (!this.canTriggerSfx('steel_slash', 0.055)) return;
    const now = this.ctx.currentTime;
    const stepShift = 1 + (comboStep % 4) * 0.11;

    // 1. Crisp steel edge hiss
    const n = this.ctx.createBufferSource();
    n.buffer = this.noiseBuffer;
    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime((heavy ? 1150 : 1850) * stepShift, now);
    bp.frequency.exponentialRampToValueAtTime(heavy ? 280 : 460, now + (heavy ? 0.3 : 0.19));
    bp.Q.value = 2.4;
    const ng = this.ctx.createGain();
    ng.gain.setValueAtTime(0.001, now);
    ng.gain.linearRampToValueAtTime(heavy ? 0.24 : 0.17, now + 0.02);
    ng.gain.exponentialRampToValueAtTime(0.001, now + (heavy ? 0.32 : 0.2));
    n.connect(bp);
    bp.connect(ng);
    ng.connect(this.ctx.destination);
    n.start(now);
    n.stop(now + 0.34);

    // 2. High metallic shimmer harmonic (steel whistle)
    const shimmer = this.ctx.createOscillator();
    shimmer.type = 'triangle';
    shimmer.frequency.setValueAtTime((heavy ? 640 : 960) * stepShift, now);
    shimmer.frequency.exponentialRampToValueAtTime(heavy ? 260 : 410, now + 0.16);
    const sg = this.ctx.createGain();
    sg.gain.setValueAtTime(heavy ? 0.075 : 0.055, now);
    sg.gain.exponentialRampToValueAtTime(0.0008, now + 0.18);
    shimmer.connect(sg);
    sg.connect(this.ctx.destination);
    shimmer.start(now);
    shimmer.stop(now + 0.19);
  }

  public playArmorImpact(heavy = false, crit = false): void {
    if (this.muted || !this.ctx) return;
    if (!this.canTriggerSfx('armor_impact', 0.045)) return;
    const now = this.ctx.currentTime;
    // Metallic clang partials
    [crit ? 1320 : 880, crit ? 1960 : 1290].forEach((freq, i) => {
      if (!this.ctx) return;
      const o = this.ctx.createOscillator();
      o.type = i === 0 ? 'triangle' : 'sine';
      o.frequency.setValueAtTime(freq, now);
      o.frequency.exponentialRampToValueAtTime(freq * 0.62, now + 0.19);
      const g = this.ctx.createGain();
      g.gain.setValueAtTime((heavy ? 0.095 : 0.065) / (i + 1), now);
      g.gain.exponentialRampToValueAtTime(0.0008, now + 0.21);
      o.connect(g);
      g.connect(this.ctx.destination);
      o.start(now);
      o.stop(now + 0.23);
    });
  }

  public playEnemyGrowl(tier: 'beast' | 'undead' | 'demon' | 'colossus' | 'boss' = 'demon'): void {
    if (this.muted || !this.ctx) return;
    if (!this.canTriggerSfx(`growl_${tier}`, tier === 'boss' ? 1.1 : 0.48)) return;
    const now = this.ctx.currentTime;
    const dur = tier === 'boss' ? 0.85 : tier === 'colossus' ? 0.68 : 0.42;
    const baseFreq =
      tier === 'boss' ? 68 : tier === 'colossus' ? 56 : tier === 'beast' ? 118 : tier === 'undead' ? 136 : 86;

    // Gutteral sawtooth throat carrier
    const carrier = this.ctx.createOscillator();
    carrier.type = tier === 'undead' ? 'triangle' : 'sawtooth';
    carrier.frequency.setValueAtTime(baseFreq * 1.12, now);
    carrier.frequency.linearRampToValueAtTime(baseFreq * 0.72, now + dur);

    // FM throat flutter modulator
    const lfo = this.ctx.createOscillator();
    lfo.type = 'sine';
    lfo.frequency.value = tier === 'beast' ? 32 : tier === 'boss' ? 18 : 24;
    const lfoGain = this.ctx.createGain();
    lfoGain.gain.value = tier === 'boss' ? 18 : 14;
    lfo.connect(lfoGain);
    lfoGain.connect(carrier.frequency);

    const formant = this.ctx.createBiquadFilter();
    formant.type = 'bandpass';
    formant.frequency.setValueAtTime(tier === 'undead' ? 620 : 340, now);
    formant.frequency.exponentialRampToValueAtTime(160, now + dur);
    formant.Q.value = 2.6;

    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(tier === 'boss' ? 0.22 : 0.14, now + 0.06);
    g.gain.exponentialRampToValueAtTime(0.001, now + dur);

    carrier.connect(formant);
    formant.connect(g);
    g.connect(this.ctx.destination);
    lfo.start(now);
    carrier.start(now);
    lfo.stop(now + dur + 0.04);
    carrier.stop(now + dur + 0.04);

    // Breathy snarl air burst
    if (this.noiseBuffer) {
      const n = this.ctx.createBufferSource();
      n.buffer = this.noiseBuffer;
      const np = this.ctx.createBiquadFilter();
      np.type = 'bandpass';
      np.frequency.value = tier === 'undead' ? 920 : 480;
      np.Q.value = 1.8;
      const ng = this.ctx.createGain();
      ng.gain.setValueAtTime(0.001, now);
      ng.gain.linearRampToValueAtTime(0.08, now + 0.05);
      ng.gain.exponentialRampToValueAtTime(0.001, now + dur * 0.85);
      n.connect(np);
      np.connect(ng);
      ng.connect(this.ctx.destination);
      n.start(now);
      n.stop(now + dur);
    }
  }

  public playEnemyAttackSfx(kind: 'slash' | 'heavy' | 'magic' | 'arrow' = 'slash'): void {
    if (this.muted || !this.ctx) return;
    if (!this.canTriggerSfx(`enemy_atk_${kind}`, 0.11)) return;
    if (kind === 'arrow') {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(520, now);
      osc.frequency.exponentialRampToValueAtTime(190, now + 0.11);
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.11, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
      osc.connect(g);
      g.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.13);
      return;
    }
    if (kind === 'magic') {
      this.playMagicCast('void');
      return;
    }
    this.playSwing(kind === 'heavy', false);
  }

  public playExplosion(scale = 1.0): void {
    if (this.muted || !this.ctx) return;
    if (!this.canTriggerSfx('explosion', 0.12)) return;
    const now = this.ctx.currentTime;
    const clamped = Math.min(1.6, Math.max(0.5, scale));
    const dur = 0.52 * clamped;

    // Deep sub-bass detonation drop
    const sub = this.ctx.createOscillator();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(130, now);
    sub.frequency.exponentialRampToValueAtTime(22, now + dur);
    const sg = this.ctx.createGain();
    sg.gain.setValueAtTime(0.36 * clamped, now);
    sg.gain.exponentialRampToValueAtTime(0.001, now + dur + 0.08);
    sub.connect(sg);
    sg.connect(this.ctx.destination);
    sub.start(now);
    sub.stop(now + dur + 0.1);

    // Filtered blast roar + crackling debris
    if (this.noiseBuffer) {
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const lp = this.ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(1950, now);
      lp.frequency.exponentialRampToValueAtTime(140, now + dur);
      const ng = this.ctx.createGain();
      ng.gain.setValueAtTime(0.32 * clamped, now);
      ng.gain.exponentialRampToValueAtTime(0.001, now + dur);
      src.connect(lp);
      lp.connect(ng);
      ng.connect(this.ctx.destination);
      src.start(now);
      src.stop(now + dur + 0.05);
    }
  }

  public playMagicCast(element: 'sorrow' | 'fire' | 'frost' | 'void' | 'holy' | 'blight' = 'sorrow'): void {
    if (this.muted || !this.ctx) return;
    if (!this.canTriggerSfx(`magic_${element}`, 0.12)) return;
    const now = this.ctx.currentTime;
    const map: Record<typeof element, [number, number, OscillatorType]> = {
      sorrow: [380, 740, 'triangle'],
      fire: [240, 120, 'sawtooth'],
      frost: [860, 1480, 'sine'],
      void: [290, 520, 'sawtooth'],
      holy: [523, 1046, 'sine'],
      blight: [210, 340, 'triangle'],
    };
    const [f0, f1, type] = map[element];
    const osc = this.ctx.createOscillator();
    osc.type = type;
    osc.frequency.setValueAtTime(f0, now);
    osc.frequency.exponentialRampToValueAtTime(f1, now + 0.24);
    const lp = this.ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 1800;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.11, now + 0.03);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
    osc.connect(lp);
    lp.connect(g);
    g.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.3);
  }

  public playAllyBattleCry(): void {
    if (this.muted || !this.ctx) return;
    if (!this.canTriggerSfx('ally_cry', 2.4)) return;
    const now = this.ctx.currentTime;
    const lp = this.ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(1600, now);
    lp.frequency.exponentialRampToValueAtTime(520, now + 0.45);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.11, now + 0.04);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.46);
    lp.connect(g);
    g.connect(this.ctx.destination);
    [N.D3, N.A3].forEach((freq, idx) => {
      if (!this.ctx) return;
      const osc = this.ctx.createOscillator();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq, now);
      osc.detune.setValueAtTime(idx === 0 ? -4 : 5, now);
      const vg = this.ctx.createGain();
      vg.gain.value = idx === 0 ? 0.65 : 0.42;
      osc.connect(vg);
      vg.connect(lp);
      osc.start(now);
      osc.stop(now + 0.48);
    });
  }

  public playSwordBurstLaunch(pitchStep = 0): void {
    if (this.muted || !this.ctx) return;
    const now = this.ctx.currentTime;
    const base = 620 + (pitchStep % 5) * 95;
    const osc = this.ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(base * 1.4, now);
    osc.frequency.exponentialRampToValueAtTime(base * 0.42, now + 0.14);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.11, now + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0008, now + 0.16);
    osc.connect(g);
    g.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.17);
  }

  public playImpale(): void {
    if (this.muted || !this.ctx) return;
    if (!this.canTriggerSfx('impale', 0.055)) return;
    const now = this.ctx.currentTime;
    const ring = this.ctx.createOscillator();
    ring.type = 'sawtooth';
    ring.frequency.setValueAtTime(980 + Math.random() * 180, now);
    ring.frequency.exponentialRampToValueAtTime(220, now + 0.12);
    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(1650, now);
    bp.Q.value = 2.8;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.13, now + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0008, now + 0.14);
    ring.connect(bp);
    bp.connect(g);
    g.connect(this.ctx.destination);
    ring.start(now);
    ring.stop(now + 0.16);

    const thud = this.ctx.createOscillator();
    thud.type = 'sine';
    thud.frequency.setValueAtTime(165, now);
    thud.frequency.exponentialRampToValueAtTime(48, now + 0.11);
    const tg = this.ctx.createGain();
    tg.gain.setValueAtTime(0.16, now);
    tg.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
    thud.connect(tg);
    tg.connect(this.ctx.destination);
    thud.start(now);
    thud.stop(now + 0.13);
  }
}
