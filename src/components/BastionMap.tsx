import React, { useMemo } from 'react';
import { Compass, X } from 'lucide-react';
import { HudSnapshot } from '../game/types';

interface BastionMapProps {
  hud: HudSnapshot;
  isOpen: boolean;
  onToggleOpen: () => void;
  hideMinimap?: boolean;
}

interface RoomDef {
  id: string;
  label: string;
  sub: string;
  x: number;
  z: number;
  w: number;
  d: number;
  fill: string;
  stroke: string;
  accent: string;
  npc?: string;
}

const MAIN_KEEP_ROOMS: RoomDef[] = [
  {
    id: 'throne',
    label: 'Throne Room',
    sub: 'Royal Court',
    x: 0,
    z: -22,
    w: 31,
    d: 17.5,
    fill: '#23162d',
    stroke: '#c8a86b',
    accent: '#e0b868',
    npc: 'Sovereign Throne',
  },
  {
    id: 'war_table',
    label: 'War Table',
    sub: 'Campaign & Skills',
    x: 0,
    z: 0,
    w: 22,
    d: 19.5,
    fill: '#1b1d34',
    stroke: '#8b5cf6',
    accent: '#8cb8ff',
    npc: 'War Table',
  },
  {
    id: 'entry',
    label: 'Grand Entry',
    sub: 'Gatehouse Vestibule',
    x: 0,
    z: 22,
    w: 31,
    d: 17.5,
    fill: '#1d1828',
    stroke: '#9f87c4',
    accent: '#d8b566',
  },
  {
    id: 'sanctum',
    label: 'Arcane Sanctum',
    sub: 'Codex · Serepha',
    x: -26.5,
    z: -21.5,
    w: 21,
    d: 23.5,
    fill: '#291a44',
    stroke: '#9a68e8',
    accent: '#c09bff',
    npc: 'Magister Serepha',
  },
  {
    id: 'lodge',
    label: "Hunter's Lodge",
    sub: 'Kaelith',
    x: -26.5,
    z: 0,
    w: 21,
    d: 18.5,
    fill: '#2b2019',
    stroke: '#b58d58',
    accent: '#e4b87e',
    npc: 'Huntress Kaelith',
  },
  {
    id: 'barracks',
    label: 'Barracks',
    sub: 'Veydran & Dummy',
    x: -26.5,
    z: 21.5,
    w: 21,
    d: 23.5,
    fill: '#1b1e29',
    stroke: '#7f8ca8',
    accent: '#c8a86b',
    npc: 'Lord Veydran',
  },
  {
    id: 'study',
    label: "Vizier's Study",
    sub: 'Codex · Malveris',
    x: 26.5,
    z: -21.5,
    w: 21,
    d: 23.5,
    fill: '#261e1d',
    stroke: '#c49b5a',
    accent: '#78d0e0',
    npc: 'Grand Vizier Malveris',
  },
  {
    id: 'chapel',
    label: 'Chapel',
    sub: 'Thalor · Bridge Gate',
    x: 26.5,
    z: 0,
    w: 21,
    d: 18.5,
    fill: '#1a2038',
    stroke: '#7a95d6',
    accent: '#a2bcff',
    npc: 'High Priest Thalor',
  },
  {
    id: 'armory',
    label: 'Armory & Forge',
    sub: 'Runeforge Anvil',
    x: 26.5,
    z: 21.5,
    w: 21,
    d: 23.5,
    fill: '#2c1c18',
    stroke: '#d47c3e',
    accent: '#f59e58',
    npc: 'Runeforge Anvil',
  },
];

const DOORS: Array<{ x: number; z: number; orient: 'H' | 'V' }> = [
  { x: 0, z: -13, orient: 'H' },
  { x: 0, z: 13, orient: 'H' },
  { x: -11, z: 0, orient: 'V' },
  { x: 11, z: 0, orient: 'V' },
  { x: -16, z: -18, orient: 'V' },
  { x: -16, z: 0, orient: 'V' },
  { x: -16, z: 18, orient: 'V' },
  { x: 16, z: -18, orient: 'V' },
  { x: 16, z: 0, orient: 'V' },
  { x: 16, z: 18, orient: 'V' },
  { x: -26, z: -9.5, orient: 'H' },
  { x: -26, z: 9.5, orient: 'H' },
  { x: 26, z: -9.5, orient: 'H' },
  { x: 26, z: 9.5, orient: 'H' },
  { x: 38.5, z: 0, orient: 'V' }, // Vault Bridge Door
];

const VAULT_CX = 59.5;
const VAULT_CZ = 0;
const VAULT_R = 11.4;

function octPoints(cx: number, cz: number, r: number): string {
  const pts: string[] = [];
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
    pts.push(`${(cx + Math.cos(a) * r).toFixed(1)},${(cz + Math.sin(a) * r).toFixed(1)}`);
  }
  return pts.join(' ');
}

function getCurrentChamberName(x: number, z: number): string {
  if (x >= 49.0) return 'Treasure Vault';
  if (x >= 37.5 && Math.abs(z) <= 5.2) return 'Vault Bridge';
  if (z < -12.5 && Math.abs(x) < 15.5) return 'Throne Room';
  if (z > 12.5 && Math.abs(x) < 15.5) return 'Grand Entry';
  if (Math.abs(x) <= 15.5 && Math.abs(z) <= 12.5) return 'War Table';
  if (x < -15.5 && z < -9.5) return 'Arcane Sanctum';
  if (x < -15.5 && z > 9.5) return 'Barracks';
  if (x < -15.5) return "Hunter's Lodge";
  if (x > 15.5 && z < -9.5) return "Vizier's Study";
  if (x > 15.5 && z > 9.5) return 'Armory & Forge';
  return 'Chapel';
}

const BastionSvg: React.FC<{
  playerX: number;
  playerZ: number;
  playerYaw: number;
  compact?: boolean;
}> = ({ playerX, playerZ, playerYaw, compact = false }) => {
  // Yaw in engine: 0 faces +Z (south), Math.PI faces -Z (north). Convert to SVG degrees where 0 points UP (-Z).
  const arrowDeg = useMemo(() => (Math.atan2(Math.sin(playerYaw), Math.cos(playerYaw)) * 180) / Math.PI + 180, [playerYaw]);
  const vaultPoly = useMemo(() => octPoints(VAULT_CX, VAULT_CZ, VAULT_R), []);
  const vaultInnerPoly = useMemo(() => octPoints(VAULT_CX, VAULT_CZ, VAULT_R - 1.3), []);

  return (
    <svg
      viewBox="-45 -41 124 89"
      className="w-full h-full block"
      role="img"
      aria-label="In-game floor plan map of The Bastion"
    >
      <defs>
        <radialGradient id="bastionVaultGlow" cx="50%" cy="50%" r="55%">
          <stop offset="0%" stopColor="#f0c458" stopOpacity="0.45" />
          <stop offset="100%" stopColor="#3b260c" stopOpacity="0.1" />
        </radialGradient>
        <radialGradient id="bastionTableGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#8cb8ff" stopOpacity="0.5" />
          <stop offset="100%" stopColor="#27325e" stopOpacity="0.12" />
        </radialGradient>
      </defs>

      {/* Dark alpine cliff silhouette beneath keep */}
      <rect x="-43" y="-39" width="85" height="78" rx="2" fill="#0d0f18" stroke="#362c48" strokeWidth="0.6" />
      <polygon points="40,-14 75,-14 76,14 40,14" fill="#0d0f18" stroke="#362c48" strokeWidth="0.5" />

      {/* South Stone Approach Bridge */}
      <rect x="-5.2" y="34.5" width="10.4" height="12.5" fill="#1e1c29" stroke="#7c6b96" strokeWidth="0.7" />
      <line x1="-5.2" y1="34.5" x2="-5.2" y2="47" stroke="#c8a86b" strokeWidth="0.8" />
      <line x1="5.2" y1="34.5" x2="5.2" y2="47" stroke="#c8a86b" strokeWidth="0.8" />

      {/* Outer Main Keep Curtain Wall */}
      <rect x="-38.5" y="-34.5" width="77" height="69" fill="#141320" stroke="#c8a86b" strokeWidth="1.2" />

      {/* Rooms inside Main Keep */}
      {MAIN_KEEP_ROOMS.map((room) => (
        <g key={room.id}>
          <rect
            x={room.x - room.w / 2}
            y={room.z - room.d / 2}
            width={room.w}
            height={room.d}
            fill={room.fill}
            stroke={room.stroke}
            strokeWidth={compact ? 0.5 : 0.65}
            rx="0.6"
          />
          {!compact && (
            <>
              <text
                x={room.x}
                y={room.z - (room.id === 'war_table' ? 0.8 : 0.6)}
                textAnchor="middle"
                fill="#f2e7cf"
                fontSize="2.75"
                fontFamily="serif"
                fontWeight="700"
                letterSpacing="0.06em"
              >
                {room.label}
              </text>
              <text
                x={room.x}
                y={room.z + 2.55}
                textAnchor="middle"
                fill={room.accent}
                fontSize="1.65"
                fontFamily="monospace"
                opacity="0.92"
              >
                {room.sub}
              </text>
            </>
          )}
        </g>
      ))}

      {/* War Table Glowing Rotunda Disc */}
      <circle cx="0" cy="0" r="6.4" fill="url(#bastionTableGlow)" stroke="#c8a86b" strokeWidth="0.6" />
      <circle cx="0" cy="0" r="3.4" fill="none" stroke="#8cb8ff" strokeWidth="0.45" strokeDasharray="1.1 0.8" />

      {/* Throne Crimson Carpet Runner */}
      <rect x="-1.9" y="-30.2" width="3.8" height="16.5" fill="#7d1725" opacity="0.72" />
      <rect x="-2.4" y="-30.2" width="4.8" height="2.4" fill="#c8a86b" opacity="0.75" />

      {/* East Wing Causeway Bridge */}
      <rect x="38.2" y="-4.2" width="11.6" height="8.4" fill="#231e33" stroke="#c8a86b" strokeWidth="0.8" />
      <line x1="38.2" y1="-2.2" x2="49.8" y2="-2.2" stroke="#8b5cf6" strokeWidth="0.35" strokeDasharray="1.4 1.0" />
      <line x1="38.2" y1="2.2" x2="49.8" y2="2.2" stroke="#8b5cf6" strokeWidth="0.35" strokeDasharray="1.4 1.0" />

      {/* Detached Octagonal Treasure Vault Citadel */}
      <polygon points={vaultPoly} fill="#1f1812" stroke="#e0b868" strokeWidth="1.2" />
      <polygon points={vaultInnerPoly} fill="url(#bastionVaultGlow)" stroke="#9b7834" strokeWidth="0.55" />
      {/* Golden Vault Arch Indicator on East Wall */}
      <path d="M 67.8 -3.2 Q 70.6 0 67.8 3.2" fill="none" stroke="#f5cb62" strokeWidth="0.95" />
      {!compact && (
        <>
          <text
            x={VAULT_CX}
            y={VAULT_CZ - 0.8}
            textAnchor="middle"
            fill="#f7dc92"
            fontSize="2.7"
            fontFamily="serif"
            fontWeight="700"
          >
            Treasure
          </text>
          <text
            x={VAULT_CX}
            y={VAULT_CZ + 2.0}
            textAnchor="middle"
            fill="#f7dc92"
            fontSize="2.7"
            fontFamily="serif"
            fontWeight="700"
          >
            Vault
          </text>
          <text
            x={VAULT_CX}
            y={VAULT_CZ + 4.9}
            textAnchor="middle"
            fill="#e8bd5d"
            fontSize="1.5"
            fontFamily="monospace"
          >
            Steward Orvath
          </text>
        </>
      )}

      {/* 4 Corner Octagonal Watchtowers */}
      {[
        [-38.5, -34.5],
        [38.5, -34.5],
        [-38.5, 34.5],
        [38.5, 34.5],
      ].map(([tx, tz], i) => (
        <polygon key={i} points={octPoints(tx, tz, 4.2)} fill="#242034" stroke="#c8a86b" strokeWidth="0.8" />
      ))}

      {/* North Keep Facade Towers */}
      <rect x="-13.5" y="-38.8" width="27" height="4.3" fill="#2a223e" stroke="#e0b868" strokeWidth="0.7" />
      {/* South Gatehouse Towers */}
      <rect x="-10" y="34.2" width="5.2" height="5.2" fill="#2a223e" stroke="#e0b868" strokeWidth="0.7" />
      <rect x="4.8" y="34.2" width="5.2" height="5.2" fill="#2a223e" stroke="#e0b868" strokeWidth="0.7" />

      {/* Openable Doorway Pips */}
      {DOORS.map((d, i) =>
        d.orient === 'H' ? (
          <rect key={i} x={d.x - 1.8} y={d.z - 0.55} width="3.6" height="1.1" fill="#e0b868" rx="0.2" />
        ) : (
          <rect key={i} x={d.x - 0.55} y={d.z - 1.8} width="1.1" height="3.6" fill="#e0b868" rx="0.2" />
        ),
      )}

      {/* Live Player Position Marker & Facing Chevron */}
      <g transform={`translate(${playerX.toFixed(1)}, ${playerZ.toFixed(1)})`}>
        <circle r={compact ? 3.2 : 2.5} fill="#8b5cf6" opacity="0.34" />
        <g transform={`rotate(${arrowDeg.toFixed(1)})`}>
          <polygon
            points={compact ? '0,-3.4 2.5,2.4 0,1.0 -2.5,2.4' : '0,-2.6 1.9,1.8 0,0.8 -1.9,1.8'}
            fill="#f7e5b4"
            stroke="#0e0b16"
            strokeWidth="0.55"
          />
        </g>
      </g>
    </svg>
  );
};

export const BastionMap: React.FC<BastionMapProps> = ({
  hud,
  isOpen,
  onToggleOpen,
  hideMinimap = false,
}) => {
  const chamber = getCurrentChamberName(hud.playerX, hud.playerZ);

  return (
    <>
      {/* Compact in-game minimap card */}
      {!hideMinimap && (
        <button
          onClick={onToggleOpen}
          title="Expand The Bastion Map [M]"
          className="pointer-events-auto w-[164px] bg-[#0c0a16]/92 border border-[#c8a86b]/55 hover:border-[#f0d28d] p-1.5 text-left transition-colors cursor-pointer shadow-[0_8px_24px_rgba(0,0,0,0.85)]"
        >
          <div className="flex items-center justify-between px-0.5 mb-1">
            <span className="text-[8.5px] font-mono tracking-[0.16em] uppercase text-[#e8c675]">
              {chamber}
            </span>
            <span className="text-[8.5px] font-mono text-[#a692c8]">[M]</span>
          </div>
          <div className="w-full h-[94px] bg-[#08070f] border border-[#8b5cf6]/30 overflow-hidden">
            <BastionSvg
              playerX={hud.playerX}
              playerZ={hud.playerZ}
              playerYaw={hud.playerYaw}
              compact
            />
          </div>
        </button>
      )}

      {/* Full expanded in-game floor plan modal */}
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-[#06050c]/90 pointer-events-auto"
          onClick={onToggleOpen}
        >
          <div
            className="relative max-w-5xl w-full bg-[#0d0b17] border border-[#c8a86b]/60 p-4 sm:p-5 shadow-[0_24px_75px_rgba(0,0,0,0.96)]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 mb-3 border-b border-[#c8a86b]/25">
              <div>
                <h2 className="font-display text-base sm:text-lg tracking-[0.2em] uppercase text-[#f0d28d]">
                  The Bastion
                </h2>
                <p className="text-[11px] font-display tracking-[0.16em] text-[#a792cf]">
                  Power. Order. Eternity. · Current Chamber: {chamber}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <div className="hidden sm:flex items-center gap-1.5 text-[10px] font-mono text-[#cfc0e8] border border-[#8b5cf6]/40 px-2.5 py-1">
                  <Compass className="w-3.5 h-3.5 text-[#f0d28d]" />
                  <span>N ↑</span>
                </div>
                <button
                  onClick={onToggleOpen}
                  className="flex items-center gap-1.5 text-xs font-mono text-[#d4c7b0] hover:text-[#f0d28d] cursor-pointer px-2.5 py-1 border border-white/20 hover:border-[#c8a86b]/70 transition-colors"
                >
                  <X className="w-3.5 h-3.5" />
                  <span>[M]</span>
                </button>
              </div>
            </div>

            <div className="bg-[#08070f] border border-[#8b5cf6]/30 p-2 sm:p-3">
              <div className="w-full max-h-[66vh] aspect-[124/89]">
                <BastionSvg
                  playerX={hud.playerX}
                  playerZ={hud.playerZ}
                  playerYaw={hud.playerYaw}
                />
              </div>
            </div>

            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[10px] font-mono text-[#bfb6c9]">
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                <span className="flex items-center gap-1.5">
                  <span className="inline-block w-2.5 h-2.5 rounded-full bg-[#f7e5b4] border border-[#0e0b16]" />
                  Your Position
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="inline-block w-3 h-1.5 bg-[#e0b868]" />
                  Openable Door [V]
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="inline-block w-2.5 h-2.5 bg-[#291a44] border border-[#9a68e8]" />
                  Codex Libraries
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="inline-block w-2.5 h-2.5 bg-[#1f1812] border border-[#e0b868]" />
                  East Vault Bridge &amp; Citadel
                </span>
              </div>
              <span className="text-[#9e8fc0]">Esc or [M] to return</span>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
