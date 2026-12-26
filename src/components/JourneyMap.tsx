import React, { useEffect, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Compass,
  Crown,
  DoorOpen,
  Flame,
  Globe,
  Map as MapIcon,
  RotateCcw,
  Sparkles,
  X,
} from 'lucide-react';
import { ASSETS, getRegionById } from '../game/data';
import { HudSnapshot, JourneyZoneDef, RegionDef, RegionId } from '../game/types';
import {
  getDemonKingForTerritory,
  SevenKingdomsMap,
  TerritorySelectionId,
  WORLD_TERRITORIES,
} from './SevenKingdomsMap';
import { DemonKingPortrait } from './Portraits';

interface JourneyMapProps {
  hud: HudSnapshot;
  region: RegionDef;
  conqueredRegions?: RegionId[];
  isOpen: boolean;
  onToggleOpen: () => void;
  hideMinimap?: boolean;
}

const ZONE_NUMERALS = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII'];

const FALLBACK_ZONE: JourneyZoneDef = {
  id: 'forest',
  index: 0,
  name: 'Ashfall Whispering Woods',
  subtitle: 'Zone I · Haunted Forest',
  zStart: 28,
  zEnd: -28,
  halfWidth: 22,
  kind: 'forest',
};

function zoneToSvg(
  x: number,
  z: number,
  zone: JourneyZoneDef,
  w: number,
  h: number,
  padX: number,
  padY: number,
) {
  const usableW = w - padX * 2;
  const usableH = h - padY * 2;
  const hw = Math.max(8, zone.halfWidth);
  const zSpan = Math.max(10, zone.zStart - zone.zEnd);
  const nx = (x + hw) / (hw * 2);
  // North (zEnd, negative) at top, South (zStart, positive) at bottom
  const nz = (z - zone.zEnd) / zSpan;
  return {
    sx: padX + nx * usableW,
    sy: padY + nz * usableH,
  };
}

function getZonePalette(kind: JourneyZoneDef['kind']) {
  switch (kind) {
    case 'forest':
      return { floor: '#131d19', stroke: '#6cb88f', accent: 'rgba(108, 184, 143, 0.25)', bgTop: '#0b1411', bgBot: '#080c0a' };
    case 'bridge':
      return { floor: '#17151f', stroke: '#c8a86b', accent: 'rgba(200, 168, 107, 0.26)', bgTop: '#0e0c14', bgBot: '#07060a' };
    case 'city':
      return { floor: '#20181d', stroke: '#d8a572', accent: 'rgba(216, 165, 114, 0.24)', bgTop: '#160f13', bgBot: '#0a0709' };
    case 'graveyard':
      return { floor: '#161626', stroke: '#9f8fd8', accent: 'rgba(159, 143, 216, 0.25)', bgTop: '#0f0e1b', bgBot: '#08070d' };
    case 'courtyard':
      return { floor: '#1e171f', stroke: '#d4af72', accent: 'rgba(212, 175, 114, 0.24)', bgTop: '#151016', bgBot: '#09070a' };
    case 'nave':
      return { floor: '#191322', stroke: '#c8a86b', accent: 'rgba(180, 123, 255, 0.24)', bgTop: '#120d19', bgBot: '#08060b' };
    case 'sanctum':
      return { floor: '#24121b', stroke: '#e6294b', accent: 'rgba(230, 41, 75, 0.28)', bgTop: '#180a10', bgBot: '#080406' };
    default:
      return { floor: '#18141f', stroke: '#c8a86b', accent: 'rgba(200, 168, 107, 0.24)', bgTop: '#0f0d14', bgBot: '#07060a' };
  }
}

function renderIsolatedZoneBlueprint(
  zone: JourneyZoneDef,
  w: number,
  h: number,
  padX: number,
  padY: number,
  large: boolean,
) {
  const pal = getZonePalette(zone.kind);
  const s = large ? 1.0 : 0.72;
  const cx = w / 2;
  const cy = h / 2;
  const tl = zoneToSvg(-zone.halfWidth, zone.zEnd, zone, w, h, padX, padY);
  const br = zoneToSvg(zone.halfWidth, zone.zStart, zone, w, h, padX, padY);
  const rw = Math.max(12, br.sx - tl.sx);
  const rh = Math.max(12, br.sy - tl.sy);

  if (zone.isCircular || zone.kind === 'sanctum') {
    const r = Math.min(rw, rh) * 0.48;
    const daisPt = zoneToSvg(0, -10, zone, w, h, padX, padY);
    const southAlcoveTop = zoneToSvg(-6.5, zone.zStart - 8, zone, w, h, padX, padY);
    const southAlcoveBot = zoneToSvg(6.5, zone.zStart, zone, w, h, padX, padY);

    return (
      <g>
        {/* South entry alcove connected to Great Doors */}
        <rect
          x={southAlcoveTop.sx}
          y={southAlcoveTop.sy}
          width={southAlcoveBot.sx - southAlcoveTop.sx}
          height={southAlcoveBot.sy - southAlcoveTop.sy}
          fill={pal.floor}
          stroke={pal.stroke}
          strokeWidth={1.3 * s}
        />
        {/* Main circular Sanctum chamber */}
        <circle cx={cx} cy={cy} r={r} fill={pal.floor} stroke={pal.stroke} strokeWidth={1.8 * s} />
        <circle
          cx={cx}
          cy={cy}
          r={r * 0.72}
          fill="none"
          stroke={pal.accent}
          strokeWidth={1.1 * s}
          strokeDasharray="4 4"
        />
        <circle
          cx={daisPt.sx}
          cy={daisPt.sy}
          r={r * 0.28}
          fill="rgba(230, 41, 75, 0.14)"
          stroke="rgba(240, 210, 141, 0.5)"
          strokeWidth={1.1 * s}
        />
        {/* Outer monolith pillars */}
        {Array.from({ length: 8 }).map((_, i) => {
          const ang = (i / 8) * Math.PI * 2 + Math.PI / 8;
          return (
            <circle
              key={`pil-${i}`}
              cx={cx + Math.cos(ang) * r * 0.85}
              cy={cy + Math.sin(ang) * r * 0.85}
              r={3.2 * s}
              fill="#3c2630"
              stroke={pal.stroke}
              strokeWidth={0.8 * s}
            />
          );
        })}
      </g>
    );
  }

  if (zone.segments && zone.segments.length > 0) {
    // Draw outer silhouette outline stroke then clean filled floorpass so bends read as one seamless dungeon map
    return (
      <g>
        {/* Subtle stone courtyard boundary backdrop */}
        <rect
          x={tl.sx}
          y={tl.sy}
          width={rw}
          height={rh}
          fill="rgba(8, 6, 12, 0.55)"
          stroke="rgba(200, 168, 107, 0.14)"
          strokeWidth={0.8 * s}
          strokeDasharray="3 4"
        />
        {/* Outer curb border layer */}
        {zone.segments.map((seg, i) => {
          const p1 = zoneToSvg(seg.xMin, seg.zMin, zone, w, h, padX, padY);
          const p2 = zoneToSvg(seg.xMax, seg.zMax, zone, w, h, padX, padY);
          return (
            <rect
              key={`seg-edge-${i}`}
              x={p1.sx - 1.4 * s}
              y={p1.sy - 1.4 * s}
              width={Math.max(4, p2.sx - p1.sx) + 2.8 * s}
              height={Math.max(4, p2.sy - p1.sy) + 2.8 * s}
              fill={pal.stroke}
            />
          );
        })}
        {/* Seamless walkable interior floor layer */}
        {zone.segments.map((seg, i) => {
          const p1 = zoneToSvg(seg.xMin, seg.zMin, zone, w, h, padX, padY);
          const p2 = zoneToSvg(seg.xMax, seg.zMax, zone, w, h, padX, padY);
          return (
            <rect
              key={`seg-fill-${i}`}
              x={p1.sx}
              y={p1.sy}
              width={Math.max(4, p2.sx - p1.sx)}
              height={Math.max(4, p2.sy - p1.sy)}
              fill={pal.floor}
            />
          );
        })}
        {/* Subtle centerline guiding path connecting south door -> segment midpoints -> north door */}
        <polyline
          fill="none"
          stroke={pal.accent}
          strokeWidth={1.6 * s}
          strokeDasharray={`${3 * s} ${3 * s}`}
          points={[
            ...(zone.southDoor ? [zoneToSvg(zone.southDoor.x, zone.southDoor.z, zone, w, h, padX, padY)] : []),
            ...zone.segments.map((seg) =>
              zoneToSvg((seg.xMin + seg.xMax) / 2, (seg.zMin + seg.zMax) / 2, zone, w, h, padX, padY),
            ),
            ...(zone.northDoor ? [zoneToSvg(zone.northDoor.x, zone.northDoor.z, zone, w, h, padX, padY)] : []),
          ]
            .map((p) => `${p.sx.toFixed(1)},${p.sy.toFixed(1)}`)
            .join(' ')}
        />
      </g>
    );
  }

  return (
    <g>
      {/* Room floor boundary */}
      <rect
        x={tl.sx}
        y={tl.sy}
        width={rw}
        height={rh}
        fill={pal.floor}
        stroke={pal.stroke}
        strokeWidth={1.7 * s}
      />

      {/* Inner biome-specific architectural details */}
      {zone.kind === 'forest' && (
        <g>
          {/* Winding forest trail */}
          <path
            d={`M ${cx} ${br.sy} Q ${cx - rw * 0.14} ${cy + rh * 0.18}, ${cx} ${cy} T ${cx} ${tl.sy}`}
            fill="none"
            stroke="rgba(166, 148, 118, 0.35)"
            strokeWidth={rw * 0.14}
            strokeLinecap="round"
          />
          {/* Ancient tree cluster silhouettes */}
          {[
            [-17, -18], [-16, -2], [-18, 14], [-11, -22], [11, -20],
            [17, -14], [18, 10], [15, 20], [-14, 21],
          ].map(([tx, tz], i) => {
            const p = zoneToSvg(tx, tz, zone, w, h, padX, padY);
            return (
              <circle
                key={`tree-${i}`}
                cx={p.sx}
                cy={p.sy}
                r={(i % 3 === 0 ? 7.5 : 5.5) * s}
                fill="rgba(42, 74, 58, 0.55)"
                stroke="rgba(108, 184, 143, 0.36)"
                strokeWidth={0.8 * s}
              />
            );
          })}
        </g>
      )}

      {zone.kind === 'bridge' && (
        <g>
          {/* Ravine chasm edges */}
          <line x1={tl.sx + 6 * s} y1={tl.sy} x2={tl.sx + 6 * s} y2={br.sy} stroke="rgba(200, 168, 107, 0.4)" strokeWidth={1 * s} />
          <line x1={br.sx - 6 * s} y1={tl.sy} x2={br.sx - 6 * s} y2={br.sy} stroke="rgba(200, 168, 107, 0.4)" strokeWidth={1 * s} />
          {/* Stone span arches & center line */}
          {[-14, -4, 6, 16].map((bz, i) => {
            const p = zoneToSvg(0, bz, zone, w, h, padX, padY);
            return (
              <g key={`arch-${i}`}>
                <line x1={tl.sx} y1={p.sy} x2={br.sx} y2={p.sy} stroke={pal.accent} strokeWidth={1.1 * s} />
                <rect x={tl.sx - 5 * s} y={p.sy - 4 * s} width={6 * s} height={8 * s} fill="#3d352e" stroke={pal.stroke} strokeWidth={0.7 * s} />
                <rect x={br.sx - 1 * s} y={p.sy - 4 * s} width={6 * s} height={8 * s} fill="#3d352e" stroke={pal.stroke} strokeWidth={0.7 * s} />
              </g>
            );
          })}
          <line x1={cx} y1={tl.sy + 4} x2={cx} y2={br.sy - 4} stroke="rgba(200, 168, 107, 0.25)" strokeDasharray="4 4" strokeWidth={1 * s} />
        </g>
      )}

      {zone.kind === 'city' && (
        <g>
          {/* Central cobbled boulevard */}
          <rect x={cx - rw * 0.16} y={tl.sy} width={rw * 0.32} height={rh} fill="rgba(255,255,255,0.03)" />
          {/* Ruined gothic building footprints */}
          {[
            [-21, -21, 9, 10], [-21, -4, 8, 9], [-21, 11, 9, 10],
            [12, -21, 9, 10], [13, -4, 8, 9], [12, 11, 9, 10],
          ].map(([bx, bz, bw, bh], i) => {
            const p1 = zoneToSvg(bx, bz, zone, w, h, padX, padY);
            const p2 = zoneToSvg(bx + bw, bz + bh, zone, w, h, padX, padY);
            return (
              <rect
                key={`bldg-${i}`}
                x={p1.sx}
                y={p1.sy}
                width={Math.max(4, p2.sx - p1.sx)}
                height={Math.max(4, p2.sy - p1.sy)}
                fill="rgba(54, 38, 42, 0.7)"
                stroke="rgba(216, 165, 114, 0.42)"
                strokeWidth={0.9 * s}
              />
            );
          })}
        </g>
      )}

      {zone.kind === 'graveyard' && (
        <g>
          {/* Central necropolis aisle */}
          <rect x={cx - rw * 0.13} y={tl.sy} width={rw * 0.26} height={rh} fill="rgba(180, 123, 255, 0.06)" />
          {/* Mausoleums */}
          {[[-21, -18], [13, -18], [-21, 10], [13, 10]].map(([mx, mz], i) => {
            const p1 = zoneToSvg(mx, mz, zone, w, h, padX, padY);
            const p2 = zoneToSvg(mx + 8, mz + 8, zone, w, h, padX, padY);
            return (
              <rect
                key={`maus-${i}`}
                x={p1.sx}
                y={p1.sy}
                width={Math.max(4, p2.sx - p1.sx)}
                height={Math.max(4, p2.sy - p1.sy)}
                fill="rgba(42, 38, 66, 0.78)"
                stroke="rgba(159, 143, 216, 0.48)"
                strokeWidth={1 * s}
              />
            );
          })}
          {/* Gravestone rows */}
          {[-10, -2, 6].map((gz, r) => (
            <g key={`row-${r}`}>
              {[-14, -9, 9, 14].map((gx, c) => {
                const p = zoneToSvg(gx, gz, zone, w, h, padX, padY);
                return (
                  <rect
                    key={`gr-${r}-${c}`}
                    x={p.sx - 2 * s}
                    y={p.sy - 3 * s}
                    width={4 * s}
                    height={6 * s}
                    fill="rgba(159, 143, 216, 0.35)"
                  />
                );
              })}
            </g>
          ))}
        </g>
      )}

      {zone.kind === 'courtyard' && (
        <g>
          {/* Side relic alcoves */}
          <rect x={tl.sx + 2} y={cy - rh * 0.14} width={rw * 0.14} height={rh * 0.28} fill="rgba(180, 123, 255, 0.14)" stroke="rgba(180, 123, 255, 0.45)" strokeWidth={1 * s} />
          <rect x={br.sx - rw * 0.14 - 2} y={cy - rh * 0.14} width={rw * 0.14} height={rh * 0.28} fill="rgba(180, 123, 255, 0.14)" stroke="rgba(180, 123, 255, 0.45)" strokeWidth={1 * s} />
          {/* Central obelisk circle */}
          <circle cx={cx} cy={cy} r={Math.min(rw, rh) * 0.18} fill="none" stroke={pal.accent} strokeWidth={1.3 * s} />
          <rect x={cx - 4 * s} y={cy - 4 * s} width={8 * s} height={8 * s} fill="#3d3028" stroke={pal.stroke} strokeWidth={1 * s} />
          <line x1={tl.sx + rw * 0.16} y1={cy} x2={br.sx - rw * 0.16} y2={cy} stroke="rgba(212, 175, 114, 0.2)" strokeWidth={1 * s} strokeDasharray="3 4" />
        </g>
      )}

      {zone.kind === 'nave' && (
        <g>
          {/* Red carpeted processional aisle */}
          <rect x={cx - rw * 0.18} y={tl.sy} width={rw * 0.36} height={rh} fill="rgba(160, 28, 44, 0.22)" />
          {/* Symmetric colonnade pillars */}
          {[-16, -8, 0, 8, 16].map((pz, i) => {
            const lp = zoneToSvg(-9.5, pz, zone, w, h, padX, padY);
            const rp = zoneToSvg(9.5, pz, zone, w, h, padX, padY);
            return (
              <g key={`nav-${i}`}>
                <circle cx={lp.sx} cy={lp.sy} r={3.6 * s} fill="#362c3f" stroke={pal.stroke} strokeWidth={0.9 * s} />
                <circle cx={rp.sx} cy={rp.sy} r={3.6 * s} fill="#362c3f" stroke={pal.stroke} strokeWidth={0.9 * s} />
              </g>
            );
          })}
        </g>
      )}
    </g>
  );
}

function renderZoneMarkers(
  hud: HudSnapshot,
  zone: JourneyZoneDef,
  w: number,
  h: number,
  padX: number,
  padY: number,
  large: boolean,
) {
  const s = large ? 1.35 : 0.95;
  const p = zoneToSvg(hud.playerX, hud.playerZ, zone, w, h, padX, padY);
  const headingDeg = (Math.atan2(Math.sin(hud.playerYaw), -Math.cos(hud.playerYaw)) * 180) / Math.PI;

  return (
    <g>
      {/* Doors / Passages leading to neighboring Zone Maps */}
      {hud.minimapDoors.map((d) => {
        const pt = zoneToSvg(d.x, d.z, zone, w, h, padX, padY);
        const isNorth = d.side === 'north';
        const color = d.isBossGate ? '#e6294b' : isNorth ? '#f0d28d' : '#b47bff';
        return (
          <g key={d.id} transform={`translate(${pt.sx}, ${pt.sy})`}>
            {/* Doorway threshold bar */}
            <rect
              x={-11 * s}
              y={-4.5 * s}
              width={22 * s}
              height={9 * s}
              fill={d.isBossGate ? '#4a0c18' : isNorth ? '#352612' : '#24143a'}
              stroke={color}
              strokeWidth={1.3}
            />
            {/* Arrow direction indicator */}
            <polygon
              points={
                isNorth
                  ? `0,${-3 * s} ${3.5 * s},${2 * s} ${-3.5 * s},${2 * s}`
                  : `0,${3 * s} ${3.5 * s},${-2 * s} ${-3.5 * s},${-2 * s}`
              }
              fill={color}
            />
            {large && (
              <text
                x={0}
                y={isNorth ? -12 : 20}
                textAnchor="middle"
                fill={color}
                fontSize="10"
                className="font-display"
                letterSpacing="0.08em"
              >
                {d.label}
              </text>
            )}
          </g>
        );
      })}

      {/* Shrines & Relics in this Zone */}
      {hud.minimapShrines.map((sh) => {
        const pt = zoneToSvg(sh.x, sh.z, zone, w, h, padX, padY);
        if (sh.type === 'sanctuary') {
          return (
            <g key={sh.id} transform={`translate(${pt.sx}, ${pt.sy})`}>
              <circle
                r={4.2 * s}
                fill={sh.lit ? '#ffae42' : 'rgba(255, 154, 68, 0.35)'}
                stroke={sh.lit ? '#fff2c6' : '#ff9a44'}
                strokeWidth={1.0}
              />
              {large && (
                <text x={8} y={3} fill="#ffd99c" fontSize="9" className="font-mono">
                  {sh.name}
                </text>
              )}
            </g>
          );
        }
        return (
          <g
            key={sh.id}
            transform={`translate(${pt.sx}, ${pt.sy})`}
            opacity={sh.lit ? 0.3 : 1}
          >
            <rect
              x={-3.5 * s}
              y={-3.5 * s}
              width={7 * s}
              height={7 * s}
              transform="rotate(45)"
              fill={sh.lit ? '#5e4b70' : '#b47bff'}
              stroke="#efe2ff"
              strokeWidth={0.9}
            />
            {large && (
              <text x={8} y={3} fill="#dcc8ff" fontSize="9" className="font-mono">
                {sh.name}
              </text>
            )}
          </g>
        );
      })}

      {/* Hostiles & Boss in this Zone */}
      {hud.minimapEnemies.map((e, idx) => {
        const pt = zoneToSvg(e.x, e.z, zone, w, h, padX, padY);
        if (e.kind === 'boss') {
          return (
            <g key={`boss-${idx}`} transform={`translate(${pt.sx}, ${pt.sy})`}>
              <circle r={6.2 * s} fill="#c81f3d" stroke="#f0d28d" strokeWidth={1.3} />
              <polygon
                points={`${-3.2 * s},${1.4 * s} ${-2 * s},${-2.8 * s} 0,${-0.5 * s} ${2 * s},${-2.8 * s} ${3.2 * s},${1.4 * s}`}
                fill="#f5be58"
              />
            </g>
          );
        }
        const isElite = e.kind === 'warden' || e.kind === 'juggernaut';
        const isArcane = e.kind === 'wraith' || e.kind === 'necromancer';
        const r = isElite ? 3.8 * s : 2.5 * s;
        return (
          <circle
            key={`e-${idx}`}
            cx={pt.sx}
            cy={pt.sy}
            r={r}
            fill={
              e.aggro
                ? '#ff3b5c'
                : isElite
                ? '#e87a38'
                : isArcane
                ? '#a87bff'
                : 'rgba(224, 128, 128, 0.85)'
            }
            stroke="rgba(0,0,0,0.65)"
            strokeWidth={0.5}
          />
        );
      })}

      {/* Player rotating chevron */}
      <g transform={`translate(${p.sx}, ${p.sy}) rotate(${headingDeg})`}>
        <polygon
          points={`0,${-5.8 * s} ${4.2 * s},${4.5 * s} 0,${2.2 * s} ${-4.2 * s},${4.5 * s}`}
          fill="#f2ece1"
          stroke="#b47bff"
          strokeWidth={1.1}
        />
      </g>
    </g>
  );
}

export const JourneyMap: React.FC<JourneyMapProps> = ({
  hud,
  region,
  conqueredRegions = [],
  isOpen,
  onToggleOpen,
  hideMinimap = false,
}) => {
  const activeZone = hud.currentZoneDef ?? hud.journeyZones[0] ?? FALLBACK_ZONE;
  const zones = hud.journeyZones;
  const visitedSet = new Set(hud.visitedZoneIds);
  const [mapView, setMapView] = useState<'zone' | 'world'>('zone');
  const [inspectedZoneId, setInspectedZoneId] = useState<string>(activeZone.id);
  const [selectedTerritoryId, setSelectedTerritoryId] = useState<TerritorySelectionId>(region.id);

  useEffect(() => {
    setInspectedZoneId(activeZone.id);
  }, [activeZone.id]);

  useEffect(() => {
    setSelectedTerritoryId(region.id);
  }, [region.id]);

  const zone = zones.find((z) => z.id === inspectedZoneId) ?? activeZone;
  const isInspectingCurrent = zone.id === activeZone.id;
  const pal = getZonePalette(zone.kind);
  const activePal = getZonePalette(activeZone.kind);
  const zoneNum = ZONE_NUMERALS[zone.index] ?? `${zone.index + 1}`;
  const activeZoneNum = ZONE_NUMERALS[activeZone.index] ?? `${activeZone.index + 1}`;
  const totalNum = ZONE_NUMERALS[zones.length - 1] ?? `${zones.length || 7}`;

  const selectedTerritory =
    WORLD_TERRITORIES.find((t) => t.id === selectedTerritoryId) ?? WORLD_TERRITORIES[0];
  const selectedTerritoryRegion = selectedTerritory.regionId
    ? getRegionById(selectedTerritory.regionId)
    : null;
  const selectedTerritoryKing = getDemonKingForTerritory(selectedTerritory.id);
  const territoryPortraitSrc =
    selectedTerritory.id === 'pale_kingdom'
      ? ASSETS.portraitSeraphine
      : selectedTerritoryKing.portraitSrc;

  return (
    <>
      {/* Corner Isolated Zone Minimap (top-right) */}
      {!hideMinimap && (
        <button
          onClick={onToggleOpen}
          title="Open Zone & Seven Kingdoms Atlas (M)"
          className="pointer-events-auto group relative w-[148px] bg-[#07050a]/92 border border-[#c8a86b]/42 hover:border-[#f0d28d]/85 p-1.5 transition-colors cursor-pointer shadow-[0_8px_24px_rgba(0,0,0,0.9)]"
        >
          <span className="absolute -left-px -top-px w-2 h-2 border-t border-l border-[#d8bc82]" />
          <span className="absolute -right-px -top-px w-2 h-2 border-t border-r border-[#d8bc82]" />
          <span className="absolute -left-px -bottom-px w-2 h-2 border-b border-l border-[#d8bc82]" />
          <span className="absolute -right-px -bottom-px w-2 h-2 border-b border-r border-[#d8bc82]" />

          <div className="flex items-center justify-between px-1 pb-1 text-[9px] font-mono tracking-wider text-[#b8afa2]">
            <span className="flex items-center gap-1 text-[#d8bc82]">
              <Compass className="w-2.5 h-2.5" />
              <span>
                ZONE {activeZoneNum}/{totalNum}
              </span>
            </span>
            <span className="text-[#9e968d] group-hover:text-[#ece6dc] transition-colors">
              M · MAP
            </span>
          </div>

          <svg viewBox="0 0 132 132" className="w-full h-[132px] block border border-white/10">
            <defs>
              <linearGradient id={`zoneBg-${activeZone.id}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={activePal.bgTop} />
                <stop offset="100%" stopColor={activePal.bgBot} />
              </linearGradient>
            </defs>
            <rect width="132" height="132" fill={`url(#zoneBg-${activeZone.id})`} />
            {renderIsolatedZoneBlueprint(activeZone, 132, 132, 14, 14, false)}
            {renderZoneMarkers(hud, activeZone, 132, 132, 14, 14, false)}
          </svg>

          <div className="flex items-center justify-between gap-1 px-1 pt-1 text-[9px] font-mono tabular-nums text-[#b8afa2]">
            <span className="truncate text-[#e6dfd2]">{activeZone.kind.toUpperCase()}</span>
            <span className="flex items-center gap-1.5 shrink-0">
              <span className="text-[#ff6a78]">{hud.enemiesRemaining}</span>
              <span className="text-[#ffae42]">
                {hud.shrinesLit}/{hud.shrinesTotal}
              </span>
            </span>
          </div>
        </button>
      )}

      {/* Full-Screen Zone Blueprint & Seven Kingdoms Atlas Modal */}
      {isOpen && (
        <div className="fixed inset-0 z-50 pointer-events-auto flex items-center justify-center p-4 sm:p-7 bg-[#050408]/92">
          <div className="relative w-full max-w-6xl bg-[#0c0a10] border border-[#c8a86b]/45 shadow-[0_24px_64px_rgba(0,0,0,0.96)] p-5 sm:p-6 flex flex-col gap-4 max-h-[92vh] overflow-y-auto">
            <span className="absolute -left-px -top-px w-3 h-3 border-t-2 border-l-2 border-[#f0d28d]" />
            <span className="absolute -right-px -top-px w-3 h-3 border-t-2 border-r-2 border-[#f0d28d]" />
            <span className="absolute -left-px -bottom-px w-3 h-3 border-b-2 border-l-2 border-[#f0d28d]" />
            <span className="absolute -right-px -bottom-px w-3 h-3 border-b-2 border-r-2 border-[#f0d28d]" />

            {/* Header + View Switcher */}
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-white/10 pb-3.5">
              <div className="min-w-0">
                <div className="flex items-center gap-2 text-[10px] font-mono tracking-[0.22em] text-[#c8a86b] uppercase">
                  <MapIcon className="w-3.5 h-3.5" />
                  <span>
                    {mapView === 'world'
                      ? `Infernal Empire · Currently in ${region.name}`
                      : `${region.kingdom} · Zone ${zoneNum} of ${totalNum}`}
                  </span>
                </div>
                <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-[0.06em] text-[#f2ece1] mt-1">
                  {mapView === 'world' ? 'Seven Kingdoms & Demon Kings' : zone.name}
                </h2>
                <p className="text-xs text-[#b8afa2] mt-0.5">
                  {mapView === 'world'
                    ? 'Survey all seven Demon Kingdoms and enemy territories across the Infernal Empire.'
                    : `${zone.subtitle} — Click any connected zone on the right to inspect its blueprint and sanctuaries.`}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <div className="flex items-center border border-[#c8a86b]/35 bg-[#09070d]">
                  <button
                    onClick={() => setMapView('zone')}
                    className={`px-3 py-2 text-xs font-mono flex items-center gap-1.5 transition-colors cursor-pointer ${
                      mapView === 'zone'
                        ? 'bg-[#c8a86b] text-[#09080c] font-semibold'
                        : 'text-[#d8cfc2] hover:text-[#f2ece1]'
                    }`}
                  >
                    <Compass className="w-3.5 h-3.5" />
                    <span>Zone Map</span>
                  </button>
                  <button
                    onClick={() => setMapView('world')}
                    className={`px-3 py-2 text-xs font-mono flex items-center gap-1.5 transition-colors cursor-pointer ${
                      mapView === 'world'
                        ? 'bg-[#c8a86b] text-[#09080c] font-semibold'
                        : 'text-[#d8cfc2] hover:text-[#f2ece1]'
                    }`}
                  >
                    <Globe className="w-3.5 h-3.5" />
                    <span>Seven Kingdoms</span>
                  </button>
                </div>

                <button
                  onClick={onToggleOpen}
                  className="h-9 px-3 flex items-center gap-1.5 bg-[#16131c] border border-[#c8a86b]/35 hover:border-[#f0d28d] text-xs font-mono text-[#ece6dc] cursor-pointer shrink-0"
                >
                  <X className="w-4 h-4" />
                  <span>ESC / M</span>
                </button>
              </div>
            </div>

            {mapView === 'world' ? (
              <div className="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-5 items-stretch">
                <SevenKingdomsMap
                  selectedId={selectedTerritoryId}
                  onSelect={setSelectedTerritoryId}
                  conqueredRegions={conqueredRegions}
                  activeBattleRegionId={region.id}
                  compact
                />

                {/* Territory Inspector Sidebar */}
                <div className="bg-[#110e17] border border-white/10 p-4 flex flex-col justify-between gap-4">
                  <div className="space-y-3.5">
                    <div className="flex items-start gap-3 pb-3 border-b border-white/10">
                      <DemonKingPortrait
                        src={territoryPortraitSrc}
                        name={selectedTerritory.rulerName}
                        accent={selectedTerritory.accent}
                      />
                      <div className="min-w-0 space-y-1">
                        <div
                          className="text-[10px] font-mono uppercase tracking-[0.14em]"
                          style={{ color: selectedTerritory.accent }}
                        >
                          {selectedTerritory.kingdomName}
                        </div>
                        <div className="font-display text-lg font-semibold text-[#ece6dc] leading-tight">
                          {selectedTerritory.territoryTitle}
                        </div>
                        <div className="text-xs text-[#c8a86b]">{selectedTerritory.rulerName}</div>
                        <div className="text-[11px] text-[#9e968d]">{selectedTerritory.rulerTitle}</div>
                      </div>
                    </div>

                    <p className="text-xs text-[#c8beb0] leading-relaxed">
                      {selectedTerritory.description}
                    </p>

                    <div className="space-y-2 pt-2 border-t border-white/10 text-xs">
                      <div className="flex justify-between gap-3">
                        <span className="text-[#8d847c]">Domain</span>
                        <span className="text-[#ece6dc] text-right">{selectedTerritoryKing.domain}</span>
                      </div>
                      {selectedTerritoryRegion ? (
                        <>
                          <div className="flex justify-between gap-3">
                            <span className="text-[#8d847c]">Commander</span>
                            <span className="text-[#ece6dc] text-right">{selectedTerritoryRegion.bossName}</span>
                          </div>
                          <div className="flex justify-between gap-3">
                            <span className="text-[#8d847c]">Recommended Level</span>
                            <span className="font-mono text-[#ece6dc]">
                              {selectedTerritoryRegion.recommendedLevel}
                            </span>
                          </div>
                          <div className="flex justify-between gap-3">
                            <span className="text-[#8d847c]">Fragment</span>
                            <span className="text-[#5ec2d4]">{selectedTerritoryRegion.fragmentName}</span>
                          </div>
                          <div className="flex justify-between gap-3">
                            <span className="text-[#8d847c]">Campaign Status</span>
                            <span
                              className="font-mono"
                              style={{
                                color:
                                  selectedTerritoryRegion.id === region.id
                                    ? '#f0d28d'
                                    : conqueredRegions.includes(selectedTerritoryRegion.id)
                                    ? '#5ec2d4'
                                    : '#b8afa2',
                              }}
                            >
                              {selectedTerritoryRegion.id === region.id
                                ? 'ACTIVE EXPEDITION'
                                : conqueredRegions.includes(selectedTerritoryRegion.id)
                                ? 'CONQUERED'
                                : 'HOSTILE REALM'}
                            </span>
                          </div>
                        </>
                      ) : (
                        <div className="text-[11px] text-[#c8a86b] leading-snug pt-1">
                          Malthor’s mercenary steel and debt contracts reinforce garrisons across the seven realms.
                        </div>
                      )}
                    </div>
                  </div>

                  <button
                    onClick={() => setMapView('zone')}
                    className="w-full py-2 text-xs font-mono border border-[#c8a86b]/45 bg-[#18141f] hover:border-[#f0d28d] text-[#ece6dc] cursor-pointer transition-colors"
                  >
                    Return to Active Zone Blueprint
                  </button>
                </div>
              </div>
            ) : (
              /* Body: Dedicated Zone Floorplan + Interactive Right Linked Zones Atlas */
              <div className="grid grid-cols-1 lg:grid-cols-[1fr_305px] gap-5 items-stretch">
                {/* Left: Zone Floorplan (Live player/enemy markers if viewing active zone) */}
                <div className="bg-[#08060c] border border-[#c8a86b]/30 p-3 flex flex-col justify-between gap-2">
                  <div className="flex items-center justify-between text-[10px] font-mono text-[#b8afa2] px-1">
                    <span className="flex items-center gap-1.5 text-[#f0d28d]">
                      <ArrowUp className="w-3 h-3" />
                      <span>{zone.northDoor ? `NORTH: ${zone.northDoor.label}` : 'SEALED SANCTUM WALL'}</span>
                    </span>
                    <div className="flex items-center gap-2">
                      {!isInspectingCurrent && (
                        <button
                          onClick={() => setInspectedZoneId(activeZone.id)}
                          className="px-2 py-0.5 border border-[#c8a86b]/55 text-[#f0d28d] hover:bg-[#1e1824] cursor-pointer flex items-center gap-1"
                        >
                          <RotateCcw className="w-2.5 h-2.5" />
                          <span>Locate Sovereign</span>
                        </button>
                      )}
                      <span className="text-[#8d847c]">
                        {isInspectingCurrent ? 'LIVE ZONE FLOORPLAN' : 'BLUEPRINT PREVIEW'}
                      </span>
                    </div>
                  </div>

                  <svg viewBox="0 0 420 420" className="w-full h-[340px] sm:h-[400px] block border border-white/8">
                    <rect width="420" height="420" fill={pal.bgTop} />
                    {[1, 2, 3, 4].map((i) => (
                      <g key={`grid-${i}`}>
                        <line x1={0} y1={i * 84} x2={420} y2={i * 84} stroke="rgba(200,168,107,0.06)" strokeDasharray="4 6" />
                        <line x1={i * 84} y1={0} x2={i * 84} y2={420} stroke="rgba(200,168,107,0.06)" strokeDasharray="4 6" />
                      </g>
                    ))}
                    {renderIsolatedZoneBlueprint(zone, 420, 420, 48, 48, true)}
                    {isInspectingCurrent && renderZoneMarkers(hud, zone, 420, 420, 48, 48, true)}
                    {!isInspectingCurrent && (
                      <text x="210" y="34" textAnchor="middle" fill="#b8afa2" fontSize="10" className="font-mono">
                        PREVIEWING {zone.name.toUpperCase()}
                      </text>
                    )}
                  </svg>

                  <div className="flex items-center justify-between text-[10px] font-mono text-[#b8afa2] px-1">
                    <span className="flex items-center gap-1.5 text-[#b47bff]">
                      <ArrowDown className="w-3 h-3" />
                      <span>{zone.southDoor ? `SOUTH: ${zone.southDoor.label}` : 'EXPEDITION START'}</span>
                    </span>
                    <span className="text-[#c8a86b]">
                      {isInspectingCurrent
                        ? hud.enemiesRemaining === 0
                          ? 'ZONE CLEARED'
                          : `${hud.enemiesRemaining} HOSTILES HERE`
                        : `${region.name.toUpperCase()} · STAGE ${zoneNum}`}
                    </span>
                  </div>
                </div>

                {/* Right: Clickable Zone-by-Zone Door Atlas + Counters + Legend */}
                <div className="flex flex-col justify-between gap-4 bg-[#110e17] border border-white/10 p-4">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2 text-[10px] font-mono tracking-[0.18em] text-[#c8a86b] uppercase">
                      <span className="flex items-center gap-2">
                        <DoorOpen className="w-3.5 h-3.5" />
                        <span>Kingdom Route &amp; Zones</span>
                      </span>
                      <span className="text-[#8d847c]">{Math.round(hud.journeyProgress * 100)}%</span>
                    </div>

                    {/* Clickable zone chain reversed so North (Sanctum) is on top */}
                    <div className="flex flex-col gap-1">
                      {[...zones].reverse().map((z, idx) => {
                        const isCurrent = z.id === activeZone.id;
                        const isSelected = z.id === zone.id;
                        const isVisited = visitedSet.has(z.id);
                        const isBoss = z.kind === 'sanctum';
                        return (
                          <React.Fragment key={z.id}>
                            <button
                              onClick={() => setInspectedZoneId(z.id)}
                              className={`w-full px-2.5 py-1.5 border text-left transition-colors cursor-pointer ${
                                isSelected
                                  ? 'bg-[#2a2016] border-[#f0d28d] text-[#f5efe6]'
                                  : isCurrent
                                  ? 'bg-[#221914] border-[#c8a86b] text-[#f5efe6]'
                                  : isVisited
                                  ? 'bg-[#171222] border-[#b47bff]/40 text-[#d5cdc2] hover:border-[#b47bff]'
                                  : 'bg-[#0b0910] border-white/8 text-[#787069] hover:border-white/25'
                              }`}
                            >
                              <div className="flex items-center justify-between gap-2 text-[10px] font-mono">
                                <span className={isCurrent ? 'text-[#f0d28d]' : isBoss ? 'text-[#e6294b]' : ''}>
                                  {ZONE_NUMERALS[z.index] ?? z.index + 1} · {z.kind.toUpperCase()}
                                </span>
                                {isCurrent && <span className="text-[#f0d28d]">HERE</span>}
                                {!isCurrent && isVisited && <span className="text-[#b47bff]">VISITED</span>}
                                {!isCurrent && !isVisited && isBoss && <span className="text-[#e6294b]">BOSS</span>}
                              </div>
                              <div className="font-display text-xs tracking-wide truncate mt-0.5">
                                {z.name}
                              </div>
                            </button>
                            {idx < zones.length - 1 && (
                              <div className="flex items-center justify-center h-2">
                                <span className="w-px h-full bg-[#c8a86b]/45" />
                              </div>
                            )}
                          </React.Fragment>
                        );
                      })}
                    </div>

                    {/* Expedition Totals */}
                    <div className="grid grid-cols-3 gap-1.5 pt-2 border-t border-white/10 text-center text-[10px] font-mono">
                      <div className="bg-[#09070c] border border-white/8 p-1.5">
                        <div className="flex items-center justify-center gap-1 text-[#ffae42]">
                          <Flame className="w-3 h-3" />
                          <span>{hud.shrinesLit}/{hud.shrinesTotal}</span>
                        </div>
                        <div className="text-[8px] text-[#8d847c] mt-0.5">FIRES</div>
                      </div>
                      <div className="bg-[#09070c] border border-white/8 p-1.5">
                        <div className="flex items-center justify-center gap-1 text-[#b47bff]">
                          <Sparkles className="w-3 h-3" />
                          <span>{hud.relicsClaimed}/{hud.relicsTotal}</span>
                        </div>
                        <div className="text-[8px] text-[#8d847c] mt-0.5">RELICS</div>
                      </div>
                      <div className="bg-[#09070c] border border-white/8 p-1.5">
                        <div className="flex items-center justify-center gap-1 text-[#e6294b]">
                          <Crown className="w-3 h-3" />
                          <span>{hud.enemiesRemaining}</span>
                        </div>
                        <div className="text-[8px] text-[#8d847c] mt-0.5">FOES</div>
                      </div>
                    </div>
                  </div>

                  {/* Legend */}
                  <div className="space-y-1.5 border-t border-white/10 pt-2.5 text-[10px] text-[#b8afa2]">
                    <div className="flex items-center gap-2">
                      <span className="w-2.5 h-2.5 bg-[#f2ece1] border border-[#b47bff] rotate-45 inline-block shrink-0" />
                      <span>The Forsaken Sovereign</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="w-3.5 h-2 bg-[#352612] border border-[#f0d28d] inline-block shrink-0" />
                      <span>North / South Door Passage (Walk or V)</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full bg-[#ffae42] border border-[#fff2c6] inline-block shrink-0" />
                      <span>Sanctuary Bonfire · Relic Shrine</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full bg-[#ff3b5c] inline-block shrink-0" />
                      <span>Hostile · Sanctum Boss</span>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
};

