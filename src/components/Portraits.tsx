import React, { useEffect, useState } from 'react';
import { Crown, Shield, Sparkles, Swords } from 'lucide-react';
import { ASSETS } from '../game/data';
import { EndingId, EnemyKind, RetainerId, SkillBranch, WeaponId } from '../game/types';

/* -------------------------------------------------------------------------- */
/*  Brass Gothic Corner Frame Helper                                          */
/* -------------------------------------------------------------------------- */
const BrassCorners: React.FC<{ color?: string }> = ({ color = '#d8bc82' }) => (
  <>
    <span
      className="pointer-events-none absolute -left-px -top-px w-2 h-2 border-t border-l"
      style={{ borderColor: color }}
    />
    <span
      className="pointer-events-none absolute -right-px -top-px w-2 h-2 border-t border-r"
      style={{ borderColor: color }}
    />
    <span
      className="pointer-events-none absolute -left-px -bottom-px w-2 h-2 border-b border-l"
      style={{ borderColor: color }}
    />
    <span
      className="pointer-events-none absolute -right-px -bottom-px w-2 h-2 border-b border-r"
      style={{ borderColor: color }}
    />
  </>
);

/* -------------------------------------------------------------------------- */
/*  1. ROYAL COURT RETAINER PORTRAITS (All 6 Gothic Oil Paintings)            */
/* -------------------------------------------------------------------------- */
const RETAINER_PHOTO_MAP: Record<RetainerId, string> = {
  first_knight: ASSETS.portraitFirstKnight,
  grand_vizier: ASSETS.portraitGrandVizier,
  royal_magister: ASSETS.portraitRoyalMagister,
  blood_steward: ASSETS.portraitBloodSteward,
  royal_huntress: ASSETS.portraitRoyalHuntress,
  high_priest: ASSETS.portraitHighPriest,
};

const RETAINER_ACCENT: Record<RetainerId, string> = {
  first_knight: '#c8382b',
  grand_vizier: '#c8a86b',
  royal_magister: '#b47bff',
  blood_steward: '#d64545',
  royal_huntress: '#5ec2d4',
  high_priest: '#e6c88a',
};

const IllustratedRetainerSvg: React.FC<{ id: RetainerId }> = ({ id }) => {
  if (id === 'blood_steward') {
    // Orvath — crimson velvet robes, gold ledger collar, brimming blood chalice
    return (
      <svg viewBox="0 0 180 220" className="w-full h-full block" aria-hidden="true">
        <defs>
          <radialGradient id="ovBg" cx="50%" cy="38%" r="70%">
            <stop offset="0%" stopColor="#42151b" />
            <stop offset="55%" stopColor="#1a0d12" />
            <stop offset="100%" stopColor="#09070c" />
          </radialGradient>
          <linearGradient id="ovRobe" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#631b22" />
            <stop offset="100%" stopColor="#1d090e" />
          </linearGradient>
        </defs>
        <rect width="180" height="220" fill="url(#ovBg)" />
        {/* Gothic arched window hint */}
        <path d="M40 205 V88 Q40 28 90 16 Q140 28 140 88 V205" fill="none" stroke="#c8a86b" strokeOpacity="0.18" strokeWidth="2" />
        {/* Warm candle halo */}
        <circle cx="90" cy="76" r="46" fill="#d64545" fillOpacity="0.16" />
        {/* High-collared steward robes */}
        <path d="M18 220 Q28 140 62 126 L90 144 L118 126 Q152 140 162 220 Z" fill="url(#ovRobe)" stroke="#c8a86b" strokeOpacity="0.35" strokeWidth="1.2" />
        <path d="M58 128 L72 96 L90 112 L108 96 L122 128 L90 156 Z" fill="#2e0d12" stroke="#c8a86b" strokeWidth="1.4" />
        {/* Chain of office */}
        <path d="M60 146 Q90 176 120 146" fill="none" stroke="#e6c88a" strokeWidth="2" strokeDasharray="5 3" />
        {/* Pale gaunt face & swept gray-silver hair */}
        <path d="M66 78 Q66 44 90 42 Q114 44 114 78 Q112 108 90 118 Q68 108 66 78 Z" fill="#d4c7c0" />
        <path d="M62 76 Q64 38 90 34 Q116 38 118 76 Q110 52 90 50 Q70 52 62 76 Z" fill="#2a242c" />
        <path d="M74 74 Q80 71 86 74 M94 74 Q100 71 106 74" stroke="#22191e" strokeWidth="2" fill="none" />
        <circle cx="80" cy="78" r="2.2" fill="#e63946" />
        <circle cx="100" cy="78" r="2.2" fill="#e63946" />
        <path d="M84 99 Q90 96 96 99" stroke="#5a3b3e" strokeWidth="1.4" fill="none" />
        {/* Ornate chalice */}
        <path d="M78 176 H102 L97 196 H83 Z" fill="#c8a86b" />
        <path d="M74 166 Q90 184 106 166 Z" fill="#9c222a" stroke="#e6c88a" strokeWidth="1.2" />
        <rect x="88" y="194" width="4" height="16" fill="#c8a86b" />
        <ellipse cx="90" cy="210" rx="14" ry="4" fill="#c8a86b" />
      </svg>
    );
  }
  if (id === 'royal_huntress') {
    // Kaelith — hooded obsidian mantle, silver half-mask, glowing cyan-pale eyes, twin fang blades
    return (
      <svg viewBox="0 0 180 220" className="w-full h-full block" aria-hidden="true">
        <defs>
          <radialGradient id="khBg" cx="50%" cy="36%" r="72%">
            <stop offset="0%" stopColor="#14323b" />
            <stop offset="56%" stopColor="#0c171c" />
            <stop offset="100%" stopColor="#07080d" />
          </radialGradient>
        </defs>
        <rect width="180" height="220" fill="url(#khBg)" />
        {/* Crossed spectral recurve arrows behind shoulders */}
        <path d="M30 42 L150 186 M150 42 L30 186" stroke="#5ec2d4" strokeOpacity="0.28" strokeWidth="2.2" />
        <polygon points="30,42 40,46 34,54" fill="#5ec2d4" fillOpacity="0.5" />
        <polygon points="150,42 140,46 146,54" fill="#5ec2d4" fillOpacity="0.5" />
        <circle cx="90" cy="82" r="48" fill="#5ec2d4" fillOpacity="0.12" />
        {/* Sweeping hooded hunter mantle */}
        <path d="M16 220 Q28 134 62 118 L118 118 Q152 134 164 220 Z" fill="#131922" stroke="#5ec2d4" strokeOpacity="0.32" strokeWidth="1.2" />
        <path d="M46 130 Q48 40 90 22 Q132 40 134 130 Q114 106 90 108 Q66 106 46 130 Z" fill="#19212c" stroke="#9ec9d4" strokeOpacity="0.35" strokeWidth="1.2" />
        {/* Shadowed face inside hood */}
        <path d="M64 78 Q66 48 90 48 Q114 48 116 78 Q114 108 90 118 Q66 108 64 78 Z" fill="#11131a" />
        {/* Silver jaw mask */}
        <path d="M68 88 L90 116 L112 88 L108 106 L90 120 L72 106 Z" fill="#3a4452" stroke="#a6c6d4" strokeOpacity="0.55" strokeWidth="1" />
        {/* Piercing pale cyan huntress eyes */}
        <path d="M72 78 Q80 73 86 78 Q80 82 72 78 Z" fill="#8df2ff" />
        <path d="M94 78 Q100 73 108 78 Q100 82 94 78 Z" fill="#8df2ff" />
        {/* Furred shoulder clasp */}
        <path d="M46 132 Q90 156 134 132 L124 150 Q90 170 56 150 Z" fill="#232c38" stroke="#c8a86b" strokeOpacity="0.5" strokeWidth="1.2" />
        <polygon points="90,142 98,154 90,166 82,154" fill="#5ec2d4" fillOpacity="0.8" />
      </svg>
    );
  }
  // High Priest Thalor — gilded solar mitre, antlered halo, weathered vestments
  return (
    <svg viewBox="0 0 180 220" className="w-full h-full block" aria-hidden="true">
      <defs>
        <radialGradient id="thBg" cx="50%" cy="32%" r="72%">
          <stop offset="0%" stopColor="#3c2f1a" />
          <stop offset="56%" stopColor="#16110e" />
          <stop offset="100%" stopColor="#08060a" />
        </radialGradient>
      </defs>
      <rect width="180" height="220" fill="url(#thBg)" />
      {/* Eclipsed gilded sun halo */}
      <circle cx="90" cy="76" r="54" fill="none" stroke="#e6c88a" strokeOpacity="0.32" strokeWidth="1.5" strokeDasharray="4 4" />
      <circle cx="90" cy="76" r="42" fill="#e6c88a" fillOpacity="0.14" />
      {/* Radiating crown spires */}
      {[...Array(9)].map((_, idx) => {
        const a = -Math.PI * 0.88 + (idx / 8) * Math.PI * 0.76;
        const x2 = 90 + Math.cos(a) * 60;
        const y2 = 76 + Math.sin(a) * 60;
        return (
          <line
            key={idx}
            x1="90"
            y1="76"
            x2={x2}
            y2={y2}
            stroke="#e6c88a"
            strokeOpacity="0.45"
            strokeWidth="1.2"
          />
        );
      })}
      {/* High cathedral stole & vestments */}
      <path d="M18 220 Q28 138 66 122 L114 122 Q152 138 162 220 Z" fill="#1e1a22" stroke="#e6c88a" strokeOpacity="0.4" strokeWidth="1.2" />
      <path d="M74 124 V220 M106 124 V220" stroke="#c8a86b" strokeWidth="8" strokeOpacity="0.72" />
      {/* Tall gothic mitre */}
      <path d="M62 72 L90 12 L118 72 Z" fill="#2c2420" stroke="#e6c88a" strokeWidth="1.6" />
      <line x1="90" y1="18" x2="90" y2="70" stroke="#e6c88a" strokeWidth="1.8" />
      {/* Face */}
      <path d="M68 76 Q70 108 90 118 Q110 108 112 76 Z" fill="#cbbda8" />
      <path d="M72 88 Q79 85 86 88 M94 88 Q101 85 108 88" stroke="#2d241c" strokeWidth="2" fill="none" />
      <circle cx="79" cy="91" r="2" fill="#e6c88a" />
      <circle cx="101" cy="91" r="2" fill="#e6c88a" />
      {/* White braided beard */}
      <path d="M70 102 Q90 138 110 102 L100 134 L90 146 L80 134 Z" fill="#cfc7bc" />
      {/* Golden pectoral relic */}
      <polygon points="90,148 98,162 90,176 82,162" fill="#e6c88a" stroke="#fff2c6" strokeWidth="0.8" />
    </svg>
  );
};

export const RetainerPortrait: React.FC<{
  id: RetainerId;
  name: string;
  size?: 'sm' | 'lg';
  className?: string;
}> = ({ id, name, size = 'sm', className = '' }) => {
  const [imgFailed, setImgFailed] = useState(false);
  const photo = RETAINER_PHOTO_MAP[id];
  const accent = RETAINER_ACCENT[id];

  return (
    <div
      className={`relative overflow-hidden bg-[#0a080f] border shrink-0 ${
        size === 'lg' ? 'w-32 sm:w-40 aspect-[3/4]' : 'w-12 h-14'
      } ${className}`}
      style={{ borderColor: `${accent}66` }}
    >
      {photo && !imgFailed ? (
        <img
          src={photo}
          alt={name}
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="w-full h-full object-cover object-top"
        />
      ) : (
        <IllustratedRetainerSvg id={id} />
      )}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#07050a]/75 via-transparent to-transparent" />
      {size === 'lg' && <BrassCorners color={accent} />}
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/*  2. ARMORY WEAPON PORTRAITS (Unique Detailed Artwork for All 7 Weapons)    */
/* -------------------------------------------------------------------------- */
export const WeaponPortrait: React.FC<{
  id: WeaponId;
  name: string;
  accentHex: string;
  className?: string;
}> = ({ id, name, accentHex, className = '' }) => {
  const [bgFailed, setBgFailed] = useState(false);

  const renderSilhouette = () => {
    switch (id) {
      case 'griefbringer':
        return (
          <g transform="rotate(-38 110 68)">
            <path
              d="M110 8 L120 26 L118 82 L102 82 L100 26 Z"
              fill="url(#wpnSteel)"
              stroke={accentHex}
              strokeWidth="1.4"
            />
            <line x1="110" y1="16" x2="110" y2="78" stroke={accentHex} strokeWidth="2" />
            <path d="M84 82 Q110 72 136 82 L130 92 Q110 86 90 92 Z" fill="#2e2736" stroke="#c8a86b" strokeWidth="1.3" />
            <rect x="106" y="90" width="8" height="24" fill="#1e1924" stroke="#c8a86b" strokeWidth="1" />
            <circle cx="110" cy="118" r="5" fill="#c8a86b" />
          </g>
        );
      case 'ashfangs':
        return (
          <g>
            <g transform="translate(20,0) rotate(-32 90 70)">
              <path d="M90 16 Q104 42 94 78 L84 78 Q86 44 90 16 Z" fill="url(#wpnSteel)" stroke={accentHex} strokeWidth="1.3" />
              <path d="M74 78 H102 L98 86 H78 Z" fill="#c8a86b" />
              <rect x="86" y="86" width="6" height="20" fill="#241c24" stroke="#c8a86b" strokeWidth="0.9" />
            </g>
            <g transform="translate(-20,4) rotate(32 130 70)">
              <path d="M130 16 Q116 42 126 78 L136 78 Q134 44 130 16 Z" fill="url(#wpnSteel)" stroke={accentHex} strokeWidth="1.3" />
              <path d="M118 78 H146 L142 86 H122 Z" fill="#c8a86b" />
              <rect x="128" y="86" width="6" height="20" fill="#241c24" stroke="#c8a86b" strokeWidth="0.9" />
            </g>
          </g>
        );
      case 'ruinbreaker':
        return (
          <g transform="rotate(-34 110 68)">
            <rect x="106" y="16" width="8" height="106" fill="#2d201c" stroke="#c8a86b" strokeWidth="1" />
            <path
              d="M114 24 Q148 16 154 44 Q148 72 114 66 Z"
              fill="url(#wpnSteel)"
              stroke={accentHex}
              strokeWidth="1.5"
            />
            <path
              d="M106 28 Q78 24 74 44 Q78 64 106 62 Z"
              fill="url(#wpnSteel)"
              stroke={accentHex}
              strokeWidth="1.3"
            />
            <polygon points="110,4 116,18 104,18" fill={accentHex} />
          </g>
        );
      case 'mourning_edge':
        return (
          <g transform="rotate(-24 110 68)">
            <path d="M106 18 Q102 68 110 124" fill="none" stroke="#2c2432" strokeWidth="7" />
            <path d="M106 18 Q102 68 110 124" fill="none" stroke="#c8a86b" strokeWidth="1.2" />
            <path
              d="M106 18 Q154 10 166 56 Q142 36 106 42 Z"
              fill="url(#wpnSteel)"
              stroke={accentHex}
              strokeWidth="1.5"
            />
            <circle cx="106" cy="24" r="5" fill={accentHex} />
          </g>
        );
      case 'cataclysm_maul':
        return (
          <g transform="rotate(-34 110 68)">
            <rect x="106" y="34" width="8" height="88" fill="#2d1d18" stroke="#c8a86b" strokeWidth="1" />
            <rect x="76" y="18" width="68" height="32" rx="3" fill="#292124" stroke={accentHex} strokeWidth="1.6" />
            <line x1="88" y1="18" x2="88" y2="50" stroke={accentHex} strokeWidth="2.2" />
            <line x1="132" y1="18" x2="132" y2="50" stroke={accentHex} strokeWidth="2.2" />
            <polygon points="110,6 116,18 104,18" fill="#ff7b39" />
          </g>
        );
      case 'hollow_fists':
        return (
          <g>
            <path
              d="M66 96 L56 56 L70 42 L80 54 L88 38 L98 52 L104 72 L96 96 Z"
              fill="#2e2420"
              stroke={accentHex}
              strokeWidth="1.5"
            />
            <path
              d="M154 96 L164 56 L150 42 L140 54 L132 38 L122 52 L116 72 L124 96 Z"
              fill="#2e2420"
              stroke={accentHex}
              strokeWidth="1.5"
            />
            <circle cx="84" cy="74" r="5" fill={accentHex} />
            <circle cx="136" cy="74" r="5" fill={accentHex} />
          </g>
        );
      case 'thronepiercer':
        return (
          <g transform="rotate(-40 110 68)">
            <rect x="107" y="42" width="6" height="84" fill="#2a2434" stroke="#c8a86b" strokeWidth="1" />
            <path
              d="M110 2 L124 30 L110 52 L96 30 Z"
              fill="url(#wpnSteel)"
              stroke={accentHex}
              strokeWidth="1.5"
            />
            <path d="M90 42 L110 52 L130 42 L110 62 Z" fill="#c8a86b" />
          </g>
        );
      case 'soul_katana':
        return (
          <g transform="rotate(-38 110 68)">
            <path
              d="M108 10 Q122 52 108 98 L104 98 Q115 52 104 12 Z"
              fill="url(#wpnSteel)"
              stroke={accentHex}
              strokeWidth="1.4"
            />
            <ellipse cx="107" cy="96" rx="14" ry="4" fill="#2c2438" stroke="#c8a86b" strokeWidth="1.2" />
            <rect x="104" y="98" width="6" height="24" fill="#181224" stroke="#c8a86b" strokeWidth="0.9" />
          </g>
        );
      case 'plague_halberd':
        return (
          <g transform="rotate(-36 110 68)">
            <rect x="107" y="16" width="6" height="104" fill="#262c28" stroke="#7f8f88" strokeWidth="1" />
            <path
              d="M110 8 L118 32 L110 44 L102 32 Z"
              fill="url(#wpnSteel)"
              stroke={accentHex}
              strokeWidth="1.3"
            />
            <path d="M110 24 Q138 36 126 62 L110 50 Z" fill="#2d3b38" stroke={accentHex} strokeWidth="1.4" />
            <path d="M110 30 L90 40 L106 46 Z" fill="#465c57" stroke={accentHex} strokeWidth="1" />
          </g>
        );
      case 'chain_whip':
        return (
          <g>
            <path
              d="M66 106 Q78 52 110 62 T154 24"
              fill="none"
              stroke={accentHex}
              strokeWidth="3.5"
              strokeDasharray="6 4"
            />
            <rect x="58" y="100" width="12" height="22" rx="2" fill="#2d261e" stroke="#c8a86b" strokeWidth="1.2" transform="rotate(-24 64 111)" />
            <circle cx="154" cy="24" r="10" fill="#2e2920" stroke={accentHex} strokeWidth="1.6" />
            <polygon points="154,8 158,18 150,18" fill={accentHex} />
          </g>
        );
      case 'eclipse_bow':
        return (
          <g>
            <path
              d="M90 14 Q148 66 90 118"
              fill="none"
              stroke={accentHex}
              strokeWidth="5"
              strokeLinecap="round"
            />
            <path d="M90 16 L90 116" fill="none" stroke="#e8dcf8" strokeWidth="1.2" strokeOpacity="0.85" />
            <line x1="68" y1="66" x2="146" y2="66" stroke={accentHex} strokeWidth="2.2" />
            <polygon points="154,66 142,60 142,72" fill="#f0d28d" />
          </g>
        );
      case 'obsidian_arbalest':
        return (
          <g transform="rotate(-12 110 66)">
            <rect x="74" y="61" width="76" height="10" rx="2" fill="#282124" stroke="#c8a86b" strokeWidth="1.2" />
            <path d="M132 24 Q148 66 132 108" fill="none" stroke={accentHex} strokeWidth="5.5" />
            <line x1="132" y1="26" x2="96" y2="66" stroke="#d8cfc2" strokeWidth="1.2" />
            <line x1="132" y1="106" x2="96" y2="66" stroke="#d8cfc2" strokeWidth="1.2" />
            <line x1="92" y1="66" x2="162" y2="66" stroke="#ff9658" strokeWidth="2.6" />
            <polygon points="168,66 156,60 156,72" fill="#ffd294" />
          </g>
        );
      case 'abyssal_scepter':
        return (
          <g transform="rotate(-38 110 68)">
            <rect x="107" y="34" width="6" height="88" fill="#1e172f" stroke="#b49bff" strokeWidth="1" />
            <circle cx="110" cy="24" r="14" fill="none" stroke={accentHex} strokeWidth="2" />
            <polygon points="110,10 119,24 110,38 101,24" fill={accentHex} opacity="0.9" />
            <circle cx="110" cy="24" r="4" fill="#f2e6ff" />
          </g>
        );
      case 'dusk_claymore':
        return (
          <g transform="rotate(-38 110 68)">
            <path
              d="M110 6 L118 22 L112 34 L120 48 L112 62 L118 76 L116 84 L104 84 L102 76 L108 62 L100 48 L108 34 L102 22 Z"
              fill="url(#wpnSteel)"
              stroke={accentHex}
              strokeWidth="1.4"
            />
            <line x1="110" y1="14" x2="110" y2="80" stroke={accentHex} strokeWidth="2" />
            <path d="M84 84 Q110 74 136 84 L128 92 Q110 86 92 92 Z" fill="#2c1e38" stroke="#c8a86b" strokeWidth="1.3" />
            <rect x="106" y="92" width="8" height="24" fill="#1b1424" stroke="#c8a86b" strokeWidth="1" />
            <polygon points="110,116 116,122 110,128 104,122" fill={accentHex} />
          </g>
        );
      case 'cinder_cleaver':
        return (
          <g transform="rotate(-34 110 68)">
            <rect x="105" y="76" width="10" height="44" fill="#291815" stroke="#c8a86b" strokeWidth="1" />
            <path
              d="M104 80 L94 14 Q118 6 138 22 L134 74 Q122 86 104 80 Z"
              fill="#2e1d1b"
              stroke={accentHex}
              strokeWidth="1.6"
            />
            <path d="M128 24 L124 72" stroke="#ffd294" strokeWidth="2.4" strokeLinecap="round" />
            <circle cx="110" cy="48" r="5" fill={accentHex} />
          </g>
        );
      case 'seraph_rapier':
        return (
          <g transform="rotate(-42 110 68)">
            <polygon points="110,4 114,82 106,82" fill="url(#wpnSteel)" stroke={accentHex} strokeWidth="1.2" />
            <circle cx="110" cy="86" r="10" fill="none" stroke={accentHex} strokeWidth="2" />
            <path d="M88 82 Q110 92 132 82" fill="none" stroke={accentHex} strokeWidth="2.2" />
            <rect x="107" y="94" width="6" height="22" fill="#231c18" stroke={accentHex} strokeWidth="1" />
            <circle cx="110" cy="119" r="4.5" fill={accentHex} />
          </g>
        );
      case 'phantom_chakram':
        return (
          <g>
            <circle cx="110" cy="66" r="34" fill="none" stroke="url(#wpnSteel)" strokeWidth="9" />
            <circle cx="110" cy="66" r="34" fill="none" stroke={accentHex} strokeWidth="2" />
            <circle cx="110" cy="66" r="24" fill="none" stroke="#c8a86b" strokeWidth="1.2" strokeDasharray="6 4" />
            <polygon points="110,20 116,32 104,32" fill={accentHex} />
            <polygon points="110,112 116,100 104,100" fill={accentHex} />
            <polygon points="64,66 76,60 76,72" fill={accentHex} />
            <polygon points="156,66 144,60 144,72" fill={accentHex} />
          </g>
        );
      case 'ashen_handcannon':
        return (
          <g transform="rotate(-14 110 66)">
            <rect x="82" y="50" width="68" height="22" rx="3" fill="#2a221d" stroke={accentHex} strokeWidth="1.5" />
            <rect x="148" y="46" width="12" height="30" rx="2" fill="#3a2a20" stroke="#c8a86b" strokeWidth="1.4" />
            <path d="M84 68 L74 96 L88 100 L100 72 Z" fill="#201614" stroke="#c8a86b" strokeWidth="1.2" />
            <rect x="96" y="48" width="10" height="26" fill={accentHex} opacity="0.55" />
            <circle cx="164" cy="61" r="6" fill="#ffbe6b" opacity="0.9" />
          </g>
        );
      case 'requiem_harp':
        return (
          <g>
            <path
              d="M78 104 Q66 56 96 20 Q128 16 148 56 Q142 96 110 112 Q88 112 78 104 Z"
              fill="none"
              stroke={accentHex}
              strokeWidth="4.2"
            />
            <line x1="94" y1="24" x2="90" y2="108" stroke="#ece0ff" strokeWidth="1.4" opacity="0.85" />
            <line x1="110" y1="20" x2="110" y2="110" stroke="#f0d28d" strokeWidth="1.6" />
            <line x1="126" y1="26" x2="128" y2="100" stroke="#ece0ff" strokeWidth="1.4" opacity="0.85" />
            <polygon points="110,8 116,18 110,28 104,18" fill={accentHex} />
          </g>
        );
      case 'iron_glaive':
        return (
          <g transform="rotate(-36 110 68)">
            <rect x="107" y="42" width="6" height="86" fill="#2b2420" stroke="#c8a86b" strokeWidth="1" />
            <path
              d="M107 46 L104 6 Q130 16 124 52 L113 48 Z"
              fill="url(#wpnSteel)"
              stroke={accentHex}
              strokeWidth="1.5"
            />
            <line x1="113" y1="14" x2="120" y2="46" stroke={accentHex} strokeWidth="2" />
            <path d="M96 48 L110 42 L124 50 L110 56 Z" fill="#c8a86b" />
            <polygon points="110,126 114,136 106,136" fill="#8f867a" />
          </g>
        );
      case 'eclipse_twinaxes':
        return (
          <g>
            <g transform="translate(20,2) rotate(-28 86 68)">
              <rect x="83" y="22" width="6" height="86" fill="#281d22" stroke="#c8a86b" strokeWidth="0.9" />
              <path d="M89 28 Q116 20 118 46 Q114 68 89 62 Z" fill="url(#wpnSteel)" stroke={accentHex} strokeWidth="1.4" />
              <path d="M83 34 Q68 32 68 46 Q70 58 83 56 Z" fill="#2a222c" stroke={accentHex} strokeWidth="1" />
            </g>
            <g transform="translate(-20,2) rotate(28 134 68)">
              <rect x="131" y="22" width="6" height="86" fill="#281d22" stroke="#c8a86b" strokeWidth="0.9" />
              <path d="M131 28 Q104 20 102 46 Q106 68 131 62 Z" fill="url(#wpnSteel)" stroke={accentHex} strokeWidth="1.4" />
              <path d="M137 34 Q152 32 152 46 Q150 58 137 56 Z" fill="#2a222c" stroke={accentHex} strokeWidth="1" />
            </g>
          </g>
        );
      case 'starfall_lance':
        return (
          <g transform="rotate(-40 110 68)">
            <polygon points="110,2 120,76 110,88 100,76" fill="url(#wpnSteel)" stroke={accentHex} strokeWidth="1.4" />
            <line x1="110" y1="8" x2="110" y2="82" stroke="#fff2c8" strokeWidth="1.6" />
            <path d="M86 84 Q110 64 134 84 L126 96 Q110 86 94 96 Z" fill="#2e2438" stroke="#c8a86b" strokeWidth="1.4" />
            <rect x="106" y="92" width="8" height="30" fill="#1e1726" stroke="#c8a86b" strokeWidth="1" />
            <circle cx="110" cy="82" r="4.5" fill={accentHex} />
          </g>
        );
      case 'blood_crossbow':
        return (
          <g transform="rotate(-10 110 66)">
            <rect x="76" y="61" width="74" height="9" rx="2" fill="#2e181e" stroke="#c8a86b" strokeWidth="1.1" />
            <rect x="102" y="48" width="22" height="14" rx="2" fill="#1e1015" stroke={accentHex} strokeWidth="1.2" />
            <path d="M130 28 Q144 65 130 102" fill="none" stroke={accentHex} strokeWidth="4.6" />
            <line x1="130" y1="30" x2="98" y2="65" stroke="#ffd2d8" strokeWidth="1.1" />
            <line x1="130" y1="100" x2="98" y2="65" stroke="#ffd2d8" strokeWidth="1.1" />
            <line x1="94" y1="65" x2="160" y2="65" stroke={accentHex} strokeWidth="2.4" />
            <polygon points="166,65 154,60 154,70" fill="#ffe0e4" />
          </g>
        );
      case 'storm_orb':
        return (
          <g>
            <circle cx="110" cy="66" r="22" fill={accentHex} fillOpacity="0.28" stroke={accentHex} strokeWidth="2" />
            <circle cx="110" cy="66" r="10" fill="#f0f8ff" />
            <ellipse cx="110" cy="66" rx="44" ry="16" transform="rotate(-24 110 66)" fill="none" stroke="#c8a86b" strokeWidth="1.8" />
            <ellipse cx="110" cy="66" rx="44" ry="16" transform="rotate(24 110 66)" fill="none" stroke={accentHex} strokeWidth="1.5" strokeDasharray="7 4" />
            <path d="M104 42 L114 58 L106 64 L116 86" fill="none" stroke="#ffffff" strokeWidth="1.8" />
          </g>
        );
      case 'soul_flintlock':
        return (
          <g>
            <g transform="translate(-14,-10) rotate(-14 96 60)">
              <rect x="74" y="50" width="52" height="12" rx="2" fill="#2a2232" stroke={accentHex} strokeWidth="1.3" />
              <path d="M76 60 L66 84 L78 88 L88 62 Z" fill="#1b1420" stroke="#c8a86b" strokeWidth="1.1" />
              <circle cx="132" cy="56" r="4" fill="#d8b4ff" />
            </g>
            <g transform="translate(18,16) rotate(12 124 72)">
              <rect x="100" y="64" width="52" height="12" rx="2" fill="#2a2232" stroke={accentHex} strokeWidth="1.3" />
              <path d="M102 74 L92 98 L104 102 L114 76 Z" fill="#1b1420" stroke="#c8a86b" strokeWidth="1.1" />
              <circle cx="158" cy="70" r="4" fill="#d8b4ff" />
            </g>
          </g>
        );
      case 'nightmare_claws':
        return (
          <g>
            <g transform="translate(-16,0) rotate(-14 82 68)">
              <rect x="70" y="76" width="24" height="30" rx="3" fill="#241620" stroke="#c8a86b" strokeWidth="1.2" />
              <path d="M72 76 Q66 36 60 18 Q72 44 77 76 Z" fill="url(#wpnSteel)" stroke={accentHex} strokeWidth="1.2" />
              <path d="M80 76 Q82 28 84 10 Q88 38 86 76 Z" fill="url(#wpnSteel)" stroke={accentHex} strokeWidth="1.2" />
              <path d="M89 76 Q98 34 104 20 Q96 48 93 76 Z" fill="url(#wpnSteel)" stroke={accentHex} strokeWidth="1.2" />
            </g>
            <g transform="translate(16,0) rotate(14 138 68)">
              <rect x="126" y="76" width="24" height="30" rx="3" fill="#241620" stroke="#c8a86b" strokeWidth="1.2" />
              <path d="M128 76 Q120 34 116 20 Q124 48 131 76 Z" fill="url(#wpnSteel)" stroke={accentHex} strokeWidth="1.2" />
              <path d="M137 76 Q138 28 136 10 Q142 38 142 76 Z" fill="url(#wpnSteel)" stroke={accentHex} strokeWidth="1.2" />
              <path d="M146 76 Q154 36 160 18 Q152 44 148 76 Z" fill="url(#wpnSteel)" stroke={accentHex} strokeWidth="1.2" />
            </g>
          </g>
        );
      case 'seraph_fan':
        return (
          <g transform="translate(0,8)">
            <path d="M110 100 L58 46 Q86 16 110 14 Q134 16 162 46 Z" fill="#251c30" stroke={accentHex} strokeWidth="1.8" />
            {[-40, -24, -8, 8, 24, 40].map((dx) => (
              <line key={dx} x1="110" y1="100" x2={110 + dx} y2={30 + Math.abs(dx) * 0.35} stroke="#c8a86b" strokeWidth="1.3" />
            ))}
            <path d="M58 46 Q86 16 110 14 Q134 16 162 46" fill="none" stroke="#f0d28d" strokeWidth="2.4" />
            <circle cx="110" cy="100" r="5" fill={accentHex} />
          </g>
        );
      case 'blight_censer':
        return (
          <g>
            <rect x="64" y="88" width="12" height="32" rx="2" fill="#261f1a" stroke="#c8a86b" strokeWidth="1.1" transform="rotate(-24 70 104)" />
            <path d="M74 90 Q100 54 134 38" fill="none" stroke="#c8a86b" strokeWidth="2.4" strokeDasharray="5 4" />
            <circle cx="144" cy="40" r="18" fill="#182b2e" stroke={accentHex} strokeWidth="1.8" />
            <circle cx="144" cy="40" r="8" fill={accentHex} opacity="0.7" />
            <polygon points="144,12 149,24 139,24" fill="#c8a86b" />
            <polygon points="144,68 149,56 139,56" fill="#c8a86b" />
          </g>
        );
      case 'void_kusarigama':
        return (
          <g>
            <rect x="76" y="68" width="6" height="50" fill="#241c30" stroke="#c8a86b" strokeWidth="1" transform="rotate(-18 79 92)" />
            <path d="M72 68 Q62 24 114 20 Q84 36 80 68 Z" fill="url(#wpnSteel)" stroke={accentHex} strokeWidth="1.6" />
            <path d="M84 112 Q128 118 144 68 T160 28" fill="none" stroke={accentHex} strokeWidth="2.2" strokeDasharray="5 4" />
            <polygon points="160,18 168,30 160,42 152,30" fill="#241c30" stroke="#c8a86b" strokeWidth="1.4" />
          </g>
        );
      case 'spine_greatbow':
        return (
          <g>
            <path d="M84 8 Q162 66 84 124" fill="none" stroke="#e8d8b8" strokeWidth="6.5" strokeLinecap="round" />
            <path d="M84 8 Q162 66 84 124" fill="none" stroke="#8a7456" strokeWidth="2" strokeDasharray="6 6" />
            <line x1="84" y1="10" x2="84" y2="122" stroke="#ffe4b8" strokeWidth="1.3" />
            <line x1="58" y1="66" x2="156" y2="66" stroke={accentHex} strokeWidth="3.2" />
            <polygon points="166,66 150,58 150,74" fill="#fff2d4" />
          </g>
        );
      case 'solar_javelin':
        return (
          <g transform="rotate(-38 110 68)">
            <rect x="107" y="24" width="6" height="98" fill="#3a2a18" stroke="#f5be58" strokeWidth="1" />
            <polygon points="110,2 120,30 110,38 100,30" fill="#fff2c8" stroke={accentHex} strokeWidth="1.4" />
            <path d="M90 36 L110 26 L130 36 L118 48 L110 40 L102 48 Z" fill={accentHex} opacity="0.88" />
          </g>
        );
      case 'blood_scythe':
        return (
          <g transform="rotate(-18 110 72)">
            <rect x="106" y="20" width="7" height="106" fill="#23141c" stroke="#c8a86b" strokeWidth="1" />
            <path d="M108 26 Q168 6 178 58 Q150 28 108 38 Z" fill="url(#wpnSteel)" stroke={accentHex} strokeWidth="1.8" />
            <path d="M108 26 Q152 14 170 46" fill="none" stroke={accentHex} strokeWidth="1.2" opacity="0.8" />
            <polygon points="104,18 114,22 108,8" fill="#c8a86b" />
          </g>
        );
      case 'iron_tonfa':
        return (
          <g>
            <g transform="rotate(-28 84 68)">
              <rect x="52" y="64" width="68" height="9" rx="2" fill="url(#wpnSteel)" stroke={accentHex} strokeWidth="1.4" />
              <rect x="76" y="42" width="8" height="24" rx="2" fill="#2d241c" stroke="#c8a86b" strokeWidth="1.1" />
              <polygon points="120,62 134,68.5 120,75" fill={accentHex} />
            </g>
            <g transform="rotate(28 136 68)">
              <rect x="100" y="64" width="68" height="9" rx="2" fill="url(#wpnSteel)" stroke={accentHex} strokeWidth="1.4" />
              <rect x="136" y="42" width="8" height="24" rx="2" fill="#2d241c" stroke="#c8a86b" strokeWidth="1.1" />
              <polygon points="100,62 86,68.5 100,75" fill={accentHex} />
            </g>
          </g>
        );
      case 'eclipse_trident':
        return (
          <g transform="rotate(-34 110 68)">
            <rect x="106.5" y="34" width="7" height="94" fill="#18242a" stroke="#5ee0eb" strokeWidth="1" />
            <path d="M110 34 L110 4 M90 42 Q90 20 96 10 M130 42 Q130 20 124 10" fill="none" stroke={accentHex} strokeWidth="3.2" strokeLinecap="round" />
            <path d="M88 38 Q110 48 132 38" fill="none" stroke="#c8a86b" strokeWidth="2.8" />
            <polygon points="110,2 117,18 103,18" fill="#c7f2fa" />
          </g>
        );
      case 'cinder_brazier':
        return (
          <g>
            <ellipse cx="96" cy="70" rx="28" ry="20" fill="#261410" stroke="#c8a86b" strokeWidth="2" />
            <ellipse cx="96" cy="70" rx="18" ry="12" fill={accentHex} opacity="0.85" />
            <path d="M118 58 Q152 36 174 52 Q156 64 176 74 Q146 88 118 82 Z" fill={accentHex} opacity="0.88" />
            <path d="M122 64 Q146 54 162 66 Q146 76 122 76 Z" fill="#fff0b8" opacity="0.85" />
          </g>
        );
      case 'astral_blades':
        return (
          <g>
            <circle cx="84" cy="68" r="28" fill="none" stroke={accentHex} strokeWidth="5.5" />
            <circle cx="84" cy="68" r="20" fill="none" stroke="#e8e0ff" strokeWidth="1.5" strokeDasharray="6 5" />
            <circle cx="136" cy="60" r="26" fill="none" stroke="#c8a86b" strokeWidth="4.8" />
            <circle cx="136" cy="60" r="18" fill="none" stroke={accentHex} strokeWidth="1.8" strokeDasharray="5 4" />
          </g>
        );
      case 'thorn_whip':
        return (
          <g>
            <rect x="40" y="72" width="28" height="9" rx="3" fill="#2a1d17" stroke="#c8a86b" strokeWidth="1.4" transform="rotate(-18 54 76)" />
            <path d="M66 72 Q96 24 126 68 T182 44" fill="none" stroke={accentHex} strokeWidth="4.2" strokeLinecap="round" />
            <path d="M84 48 L80 34 M106 46 L112 32 M136 66 L142 80 M162 54 L158 40" stroke="#e8d0c4" strokeWidth="2.4" strokeLinecap="round" />
            <polygon points="184,42 198,32 190,49" fill="#c8ffdc" stroke={accentHex} strokeWidth="1" />
          </g>
        );
      case 'grave_anchor':
        return (
          <g transform="rotate(-24 110 68)">
            <rect x="104" y="18" width="12" height="86" rx="2" fill="url(#wpnSteel)" stroke="#c8a86b" strokeWidth="1.4" />
            <rect x="82" y="34" width="56" height="10" rx="2" fill="#26202a" stroke="#c8a86b" strokeWidth="1.3" />
            <path d="M66 78 Q110 124 154 78" fill="none" stroke={accentHex} strokeWidth="11" strokeLinecap="round" />
            <polygon points="60,72 78,70 68,88" fill="#d8e0f0" />
            <polygon points="160,72 142,70 152,88" fill="#d8e0f0" />
            <circle cx="110" cy="18" r="9" fill="none" stroke="#c8a86b" strokeWidth="3.5" />
          </g>
        );
      case 'eclipse_halberd':
        return (
          <g transform="rotate(-32 110 68)">
            <rect x="106" y="18" width="8" height="104" fill="#1d1826" stroke="#c8a86b" strokeWidth="1.2" />
            <polygon points="110,4 118,28 110,36 102,28" fill="url(#wpnSteel)" stroke={accentHex} strokeWidth="1.4" />
            <path d="M114 26 Q152 40 144 68 Q134 56 114 52 Z" fill="url(#wpnSteel)" stroke={accentHex} strokeWidth="1.6" />
            <path d="M106 32 L82 40 L106 46 Z" fill="#c8a86b" />
            <circle cx="128" cy="46" r="5" fill={accentHex} opacity="0.9" />
          </g>
        );
      case 'bone_shotgun':
        return (
          <g transform="rotate(-14 110 68)">
            <path d="M46 76 L76 66 L76 80 L50 88 Z" fill="#2c1d18" stroke="#c8a86b" strokeWidth="1.3" />
            <rect x="74" y="60" width="82" height="16" rx="2" fill="#d4cbb8" stroke="#5e5446" strokeWidth="1.4" />
            <polygon points="154,54 182,48 182,88 154,82" fill="url(#wpnSteel)" stroke={accentHex} strokeWidth="1.8" />
            <rect x="92" y="57" width="38" height="5" fill={accentHex} opacity="0.85" />
          </g>
        );
      case 'soul_lance_rail':
        return (
          <g transform="rotate(-12 110 68)">
            <path d="M38 78 L72 64 L78 78 L46 88 Z" fill="#171422" stroke="#c8a86b" strokeWidth="1.3" />
            <rect x="72" y="60" width="112" height="5" fill="url(#wpnSteel)" stroke={accentHex} strokeWidth="1.2" />
            <rect x="72" y="72" width="112" height="5" fill="url(#wpnSteel)" stroke={accentHex} strokeWidth="1.2" />
            <line x1="76" y1="68.5" x2="188" y2="68.5" stroke={accentHex} strokeWidth="4" strokeLinecap="round" />
            <circle cx="102" cy="68.5" r="7" fill="none" stroke="#c8a86b" strokeWidth="2.2" />
            <circle cx="138" cy="68.5" r="5" fill="#fff0ff" opacity="0.9" />
          </g>
        );
      case 'ribcage_flail':
        return (
          <g>
            <rect x="44" y="64" width="46" height="9" rx="2" fill="#2c221d" stroke="#c8a86b" strokeWidth="1.4" transform="rotate(-22 67 68)" />
            <path d="M88 58 Q112 36 132 58 T162 66" fill="none" stroke="#e6dcc5" strokeWidth="3.5" strokeDasharray="6 4" />
            <circle cx="168" cy="68" r="18" fill="#d8cdb4" stroke={accentHex} strokeWidth="2" />
            <circle cx="162" cy="65" r="3.5" fill="#180f12" />
            <circle cx="174" cy="65" r="3.5" fill="#180f12" />
            <path d="M161 76 H175" stroke="#180f12" strokeWidth="2.5" strokeLinecap="round" />
          </g>
        );
      case 'clockwork_saw':
        return (
          <g>
            <rect x="42" y="64" width="66" height="10" rx="2" fill="#2a221c" stroke="#c8a86b" strokeWidth="1.5" />
            <circle cx="136" cy="68" r="32" fill="url(#wpnSteel)" stroke={accentHex} strokeWidth="3" strokeDasharray="9 5" />
            <circle cx="136" cy="68" r="18" fill="#141016" stroke="#c8a86b" strokeWidth="2" />
            <circle cx="136" cy="68" r="7" fill={accentHex} />
          </g>
        );
      case 'parasite_symbiote':
        return (
          <g>
            <ellipse cx="64" cy="70" rx="18" ry="12" fill="#3a1228" stroke={accentHex} strokeWidth="2" />
            <path d="M78 68 Q106 34 134 72 Q158 96 184 46" fill="none" stroke={accentHex} strokeWidth="9" strokeLinecap="round" />
            <circle cx="106" cy="54" r="4.5" fill="#fff0f6" stroke="#220816" strokeWidth="1.2" />
            <circle cx="136" cy="72" r="5" fill="#fff0f6" stroke="#220816" strokeWidth="1.2" />
            <circle cx="164" cy="68" r="4" fill="#fff0f6" stroke="#220816" strokeWidth="1.2" />
          </g>
        );
      case 'organ_pipe_cannon':
        return (
          <g transform="rotate(-10 110 68)">
            <rect x="64" y="42" width="12" height="58" rx="1" fill="url(#wpnSteel)" stroke={accentHex} strokeWidth="1.4" />
            <rect x="82" y="32" width="14" height="68" rx="1" fill="url(#wpnSteel)" stroke={accentHex} strokeWidth="1.4" />
            <rect x="102" y="24" width="16" height="76" rx="1" fill="url(#wpnSteel)" stroke={accentHex} strokeWidth="1.5" />
            <rect x="124" y="34" width="14" height="66" rx="1" fill="url(#wpnSteel)" stroke={accentHex} strokeWidth="1.4" />
            <rect x="144" y="46" width="12" height="54" rx="1" fill="url(#wpnSteel)" stroke={accentHex} strokeWidth="1.4" />
            <rect x="58" y="84" width="106" height="12" fill="#2c2016" stroke="#c8a86b" strokeWidth="1.8" />
          </g>
        );
      case 'prism_kaleidoscope':
        return (
          <g>
            <circle cx="110" cy="66" r="32" fill="none" stroke="#c8a86b" strokeWidth="2.5" />
            <polygon points="110,24 148,66 110,108 72,66" fill="none" stroke={accentHex} strokeWidth="3" />
            <polygon points="110,38 134,66 110,94 86,66" fill={accentHex} opacity="0.55" />
            <circle cx="110" cy="66" r="8" fill="#ffffff" />
          </g>
        );
      case 'swarm_urn':
        return (
          <g>
            <ellipse cx="96" cy="72" rx="22" ry="26" fill="#1e2420" stroke="#c8a86b" strokeWidth="2" />
            <rect x="86" y="40" width="20" height="8" rx="2" fill="#c8a86b" />
            <path d="M108 42 Q134 26 154 38 M112 56 Q146 50 174 62 M116 74 Q148 82 168 78" fill="none" stroke={accentHex} strokeWidth="2.5" strokeLinecap="round" />
            <polygon points="154,32 166,38 154,44" fill={accentHex} />
            <polygon points="172,56 184,62 172,68" fill={accentHex} />
            <polygon points="164,72 176,78 164,84" fill={accentHex} />
          </g>
        );
      case 'astral_spellsword':
        return (
          <g transform="rotate(-18 110 68)">
            <rect x="64" y="61" width="110" height="10" rx="2" fill="url(#wpnSteel)" stroke={accentHex} strokeWidth="1.8" />
            <polygon points="174,61 196,66 174,71" fill={accentHex} />
            <rect x="58" y="48" width="8" height="36" rx="2" fill="#c8a86b" />
            <rect x="34" y="62" width="24" height="8" rx="2" fill="#2c2016" />
            <path d="M126 24 Q172 66 126 108" fill="none" stroke={accentHex} strokeWidth="4.5" opacity="0.88" strokeLinecap="round" />
            <path d="M142 32 Q180 66 142 100" fill="none" stroke="#ffffff" strokeWidth="1.8" opacity="0.8" />
          </g>
        );
      case 'sovereign_arsenal':
        return (
          <g>
            <circle cx="94" cy="66" r="28" fill="none" stroke={accentHex} strokeWidth="1.6" strokeDasharray="6 4" opacity="0.7" />
            <g transform="translate(88,36) rotate(-14)">
              <rect x="0" y="-3" width="66" height="6" fill="url(#wpnSteel)" stroke={accentHex} strokeWidth="1.2" />
              <polygon points="66,-3 78,0 66,3" fill={accentHex} />
              <rect x="-4" y="-8" width="4" height="16" fill="#c8a86b" />
            </g>
            <g transform="translate(104,66)">
              <rect x="0" y="-4" width="76" height="8" fill="url(#wpnSteel)" stroke={accentHex} strokeWidth="1.4" />
              <polygon points="76,-4 92,0 76,4" fill={accentHex} />
              <rect x="-5" y="-11" width="5" height="22" fill="#c8a86b" />
            </g>
            <g transform="translate(88,96) rotate(14)">
              <rect x="0" y="-3" width="66" height="6" fill="url(#wpnSteel)" stroke={accentHex} strokeWidth="1.2" />
              <polygon points="66,-3 78,0 66,3" fill={accentHex} />
              <rect x="-4" y="-8" width="4" height="16" fill="#c8a86b" />
            </g>
          </g>
        );
      case 'eclipse_bladeswarm':
        return (
          <g>
            <circle cx="110" cy="66" r="34" fill="none" stroke={accentHex} strokeWidth="1.8" opacity="0.55" />
            {[-42, -16, 16, 42].map((deg, idx) => (
              <g key={idx} transform={`translate(110 66) rotate(${deg})`}>
                <rect x="18" y="-3.2" width="56" height="6.4" rx="1" fill="#181224" stroke={accentHex} strokeWidth="1.5" />
                <polygon points="74,-3.2 88,0 74,3.2" fill="#ffffff" />
                <rect x="14" y="-8" width="4" height="16" fill={accentHex} />
              </g>
            ))}
            <circle cx="110" cy="66" r="10" fill={accentHex} opacity="0.85" />
            <circle cx="110" cy="66" r="5" fill="#09070d" />
          </g>
        );
      case 'tarot_of_ash':
      case 'phantom_deck':
        return (
          <g>
            {[-28, -14, 0, 14, 28].map((deg, idx) => (
              <g key={idx} transform={`translate(110 88) rotate(${deg})`}>
                <rect x="-15" y="-58" width="30" height="48" rx="2.5" fill={id === 'phantom_deck' ? '#1a102b' : '#2e0b16'} stroke={accentHex} strokeWidth="1.8" />
                <rect x="-10" y="-52" width="20" height="36" fill="none" stroke="#c8a86b" strokeWidth="0.9" opacity="0.8" />
                <polygon points="0,-42 6,-34 0,-26 -6,-34" fill={accentHex} />
              </g>
            ))}
          </g>
        );
      case 'gilded_kunai_fan':
        return (
          <g>
            {[-22, 0, 22].map((deg, idx) => (
              <g key={idx} transform={`translate(110 78) rotate(${deg})`}>
                <polygon points="0,-54 9,-12 0,0 -9,-12" fill="url(#wpnSteel)" stroke={accentHex} strokeWidth="1.4" />
                <rect x="-2.2" y="0" width="4.4" height="20" fill="#2b211a" />
                <circle cx="0" cy="24" r="5.5" fill="none" stroke="#c8a86b" strokeWidth="2.2" />
              </g>
            ))}
          </g>
        );
      case 'requiem_warbell':
        return (
          <g>
            <line x1="110" y1="16" x2="110" y2="114" stroke="#8a6c40" strokeWidth="5.5" />
            <path d="M90 36 Q110 24 130 36 L146 82 L74 82 Z" fill="url(#wpnSteel)" stroke="#f5be58" strokeWidth="2.2" />
            <ellipse cx="110" cy="82" rx="36" ry="7" fill="#18120c" stroke={accentHex} strokeWidth="2.4" />
            <circle cx="110" cy="85" r="7" fill={accentHex} />
          </g>
        );
      case 'astral_grimoire':
        return (
          <g>
            <path d="M58 40 L108 46 L108 98 L58 92 Z" fill="#181224" stroke={accentHex} strokeWidth="2" />
            <path d="M162 40 L112 46 L112 98 L162 92 Z" fill="#181224" stroke={accentHex} strokeWidth="2" />
            <path d="M64 46 L104 50 L104 92 L64 88 Z" fill="#e7dab2" opacity="0.88" />
            <path d="M156 46 L116 50 L116 92 L156 88 Z" fill="#e7dab2" opacity="0.88" />
            <circle cx="110" cy="64" r="14" fill="none" stroke={accentHex} strokeWidth="2" strokeDasharray="4 3" />
            <polygon points="110,48 116,64 110,80 104,64" fill={accentHex} />
          </g>
        );
      case 'mirror_parasol':
        return (
          <g>
            <line x1="110" y1="20" x2="110" y2="112" stroke="#b9c6d8" strokeWidth="3.5" />
            <path d="M56 64 Q110 20 164 64 Z" fill="#1e2c44" stroke={accentHex} strokeWidth="2.2" />
            <line x1="110" y1="36" x2="82" y2="64" stroke={accentHex} strokeWidth="1.2" opacity="0.8" />
            <line x1="110" y1="36" x2="138" y2="64" stroke={accentHex} strokeWidth="1.2" opacity="0.8" />
            <polygon points="110,12 115,28 105,28" fill={accentHex} />
          </g>
        );
      case 'chain_chakram_twin':
        return (
          <g>
            {[94, 126].map((cx, idx) => (
              <g key={idx}>
                <circle cx={cx} cy="66" r="28" fill="none" stroke="#181216" strokeWidth="8" />
                <circle cx={cx} cy="66" r="28" fill="none" stroke={idx === 0 ? '#f5be58' : accentHex} strokeWidth="2.6" strokeDasharray="10 5" />
              </g>
            ))}
          </g>
        );
      case 'executioner_halberd':
        return (
          <g>
            <line x1="94" y1="14" x2="94" y2="118" stroke="#6f5236" strokeWidth="6" />
            <polygon points="94,10 102,42 86,42" fill={accentHex} />
            <path d="M96 36 Q152 38 148 82 Q122 72 96 68 Z" fill="url(#wpnSteel)" stroke={accentHex} strokeWidth="2" />
            <path d="M92 42 L68 50 L92 60 Z" fill="#2a242c" stroke="#c8a86b" strokeWidth="1.2" />
          </g>
        );
    }
  };

  return (
    <div
      className={`relative h-32 overflow-hidden bg-[#09070d] border border-[#c8a86b]/25 ${className}`}
      aria-label={`${name} portrait`}
    >
      {!bgFailed && (
        <img
          src={ASSETS.armoryShowcase}
          alt=""
          referrerPolicy="no-referrer"
          onError={() => setBgFailed(true)}
          className="absolute inset-0 w-full h-full object-cover opacity-22 scale-105"
        />
      )}
      <div
        className="absolute inset-0"
        style={{
          background: `radial-gradient(circle at 50% 48%, ${accentHex}2e 0%, rgba(9,7,13,0.72) 60%, rgba(6,5,8,0.95) 100%)`,
        }}
      />
      <svg viewBox="0 0 220 132" className="relative z-10 w-full h-full block">
        <defs>
          <linearGradient id="wpnSteel" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#d8d2e2" />
            <stop offset="45%" stopColor="#4c4658" />
            <stop offset="100%" stopColor="#1b1824" />
          </linearGradient>
        </defs>
        <circle cx="110" cy="66" r="46" fill="none" stroke={accentHex} strokeOpacity="0.22" strokeDasharray="3 5" />
        <circle cx="110" cy="66" r="32" fill="none" stroke="#c8a86b" strokeOpacity="0.18" />
        {renderSilhouette()}
      </svg>
      <BrassCorners color={accentHex} />
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/*  3. SKILL PORTRAITS (Unique Emblem Artwork for All 12 Skills)              */
/* -------------------------------------------------------------------------- */
export const SkillPortrait: React.FC<{
  id: string;
  branch: SkillBranch;
  name: string;
}> = ({ id, branch, name }) => {
  const accent =
    branch === 'sorrow' ? '#b47bff' : branch === 'destruction' ? '#e6294b' : '#c8a86b';
  const bg =
    branch === 'sorrow' ? '#1a0e2c' : branch === 'destruction' ? '#2c0d14' : '#241b0f';

  const renderGlyph = () => {
    switch (id) {
      case 'sorrow_1':
        return (
          <>
            <path d="M32 6 L37 32 L32 50 L27 32 Z" fill="#dcd4f0" stroke={accent} strokeWidth="1.4" />
            <path d="M18 32 H46" stroke="#c8a86b" strokeWidth="2.5" />
            <path d="M32 50 Q38 58 32 60 Q26 58 32 50 Z" fill={accent} />
          </>
        );
      case 'sorrow_2':
        return (
          <>
            <path d="M18 22 H46 L38 40 H26 Z" fill="none" stroke={accent} strokeWidth="2" />
            <circle cx="32" cy="18" r="7" fill={accent} fillOpacity="0.7" />
            <path d="M22 46 Q32 34 42 46" stroke="#dcd4f0" strokeWidth="2" fill="none" />
          </>
        );
      case 'sorrow_3':
        return (
          <>
            <circle cx="32" cy="32" r="20" fill="none" stroke={accent} strokeWidth="1.6" strokeDasharray="3 3" />
            <path d="M20 26 Q32 10 44 26 Q44 48 32 54 Q20 48 20 26 Z" fill={accent} fillOpacity="0.35" stroke={accent} strokeWidth="1.6" />
            <circle cx="32" cy="32" r="6" fill="#ece2ff" />
          </>
        );
      case 'sorrow_4':
        return (
          <>
            <path d="M6 34 Q18 14 28 32 Q18 40 6 34 Z M58 34 Q46 14 36 32 Q46 40 58 34 Z" fill={accent} fillOpacity="0.65" />
            <polygon points="32,12 38,26 44,20 40,38 24,38 20,20 26,26" fill="#f0d28d" />
            <circle cx="32" cy="42" r="5" fill="#fff2ff" />
          </>
        );
      case 'dest_1':
        return (
          <>
            <polygon points="32,8 44,24 38,24 46,42 32,34 20,54 24,32 16,32" fill={accent} stroke="#ffd2c8" strokeWidth="1" />
          </>
        );
      case 'dest_2':
        return (
          <>
            <path d="M12 46 A24 24 0 0 1 52 18" fill="none" stroke={accent} strokeWidth="5" strokeLinecap="round" />
            <path d="M18 48 A20 20 0 0 1 48 24" fill="none" stroke="#ffd29d" strokeWidth="1.8" />
          </>
        );
      case 'dest_3':
        return (
          <>
            <circle cx="32" cy="32" r="8" fill="#ff7b39" />
            <circle cx="32" cy="32" r="15" fill="none" stroke={accent} strokeWidth="2.4" />
            <circle cx="32" cy="32" r="23" fill="none" stroke={accent} strokeOpacity="0.55" strokeWidth="1.5" strokeDasharray="5 3" />
          </>
        );
      case 'dest_4':
        return (
          <>
            <polygon points="14,42 16,20 27,30 32,14 37,30 48,20 50,42" fill="none" stroke="#f0d28d" strokeWidth="2" />
            <path d="M28 10 L36 52" stroke={accent} strokeWidth="3.2" strokeLinecap="round" />
          </>
        );
      case 'sov_1':
        return (
          <>
            <path d="M16 14 H48 V32 Q48 48 32 54 Q16 48 16 32 Z" fill="#2c2418" stroke={accent} strokeWidth="2" />
            <path d="M32 18 V48 M20 30 H44" stroke={accent} strokeWidth="1.8" />
          </>
        );
      case 'sov_2':
        return (
          <>
            <path d="M12 40 Q28 14 52 24" fill="none" stroke={accent} strokeWidth="2.6" strokeLinecap="round" />
            <path d="M16 48 Q32 24 54 34" fill="none" stroke="#ece6dc" strokeWidth="2" strokeLinecap="round" />
            <polygon points="52,24 44,18 44,29" fill={accent} />
          </>
        );
      case 'sov_3':
        return (
          <>
            <polygon points="32,10 46,24 32,52 18,24" fill={accent} fillOpacity="0.38" stroke={accent} strokeWidth="2" />
            <circle cx="32" cy="26" r="5" fill="#fff2c6" />
          </>
        );
      default:
        return (
          <>
            <path d="M20 12 V54" stroke={accent} strokeWidth="2.5" />
            <path d="M20 14 H46 L40 26 L46 38 H20 Z" fill={accent} fillOpacity="0.55" stroke="#fff2c6" strokeWidth="1.2" />
          </>
        );
    }
  };

  return (
    <div
      className="relative w-14 h-14 shrink-0 border overflow-hidden"
      style={{
        borderColor: `${accent}88`,
        background: `radial-gradient(circle at center, ${accent}30 0%, ${bg} 70%, #08060c 100%)`,
      }}
      aria-label={`${name} portrait`}
    >
      <svg viewBox="0 0 64 64" className="w-full h-full block">
        {renderGlyph()}
      </svg>
      <BrassCorners color={accent} />
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/*  4. CODEX KINGDOM PORTRAITS (All 7 Painted Gothic Citadel Oil Paintings)   */
/* -------------------------------------------------------------------------- */
export const KingdomPortrait: React.FC<{ name: string; domain: string }> = ({ name, domain }) => {
  const [failed, setFailed] = useState(false);

  const info = name.includes('Sorrow')
    ? { src: ASSETS.kingdomSorrow, a: '#b47bff', bg: '#180f28' }
    : name.includes('Wrath')
    ? { src: ASSETS.kingdomWrath, a: '#ff5d38', bg: '#28100d' }
    : name.includes('Ruin')
    ? { src: ASSETS.kingdomRuin, a: '#b0a695', bg: '#1c1816' }
    : name.includes('Dominion')
    ? { src: ASSETS.kingdomDominion, a: '#c8a86b', bg: '#1b1610' }
    : name.includes('Pestilence')
    ? { src: ASSETS.kingdomPestilence, a: '#6bc4a6', bg: '#0f1c19' }
    : name.includes('Abyss')
    ? { src: ASSETS.kingdomAbyss, a: '#8f6bff', bg: '#0d0b22' }
    : { src: ASSETS.kingdomGreed, a: '#f0c45c', bg: '#20160b' };

  return (
    <div
      className="relative w-16 h-20 shrink-0 border overflow-hidden"
      style={{
        borderColor: `${info.a}88`,
        background: info.bg,
      }}
      aria-label={`${name} (${domain})`}
    >
      {!failed ? (
        <img
          src={info.src}
          alt={name}
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className="w-full h-full object-cover"
        />
      ) : (
        <div className="w-full h-full flex items-center justify-center">
          <Crown className="w-5 h-5" style={{ color: info.a }} />
        </div>
      )}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#07050a]/60 via-transparent to-transparent" />
      <BrassCorners color={info.a} />
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/*  4b. BESTIARY ENEMY PORTRAITS (All 14 Painted Gothic Oil Portraits)        */
/* -------------------------------------------------------------------------- */
const ENEMY_PORTRAIT_MAP: Record<EnemyKind, string> = {
  thrall: ASSETS.enemyThrall,
  hound: ASSETS.enemyHound,
  infantry: ASSETS.enemyInfantry,
  archer: ASSETS.enemyArcher,
  exorcist: ASSETS.enemyExorcist,
  knight: ASSETS.enemyKnight,
  berserker: ASSETS.enemyBerserker,
  warden: ASSETS.enemyWarden,
  wraith: ASSETS.enemyWraith,
  gargoyle: ASSETS.enemyGargoyle,
  juggernaut: ASSETS.enemyJuggernaut,
  assassin: ASSETS.enemyAssassin,
  necromancer: ASSETS.enemyNecromancer,
  pyromancer: ASSETS.enemyPyromancer,
  executioner: ASSETS.enemyExecutioner,
  valkyrie: ASSETS.enemyValkyrie,
  behemoth: ASSETS.enemyBehemoth,
  spore_stalker: ASSETS.enemySporeStalker,
  plague_bearer: ASSETS.enemyPlagueBearer,
  slag_brute: ASSETS.enemySlagBrute,
  chain_knight: ASSETS.enemyChainKnight,
  subjugator: ASSETS.enemySubjugator,
  iron_arbiter: ASSETS.enemyIronArbiter,
  rot_monk: ASSETS.enemyRotMonk,
  penitent_templar: ASSETS.enemyPenitentTemplar,
  mirror_stalker: ASSETS.enemyMirrorStalker,
  sovereign_guard: ASSETS.enemySovereignGuard,
  imperial_cantor: ASSETS.enemyImperialCantor,
  ash_maggot: ASSETS.enemyAshMaggot,
  briar_maw: ASSETS.enemyBriarMaw,
  cinder_scarab: ASSETS.enemyCinderScarab,
  gilded_colossus: ASSETS.enemyGildedColossus,
  seraph_moth: ASSETS.enemySeraphMoth,
  void_arachnid: ASSETS.enemyVoidArachnid,
  imperial_manticore: ASSETS.enemyImperialManticore,
  boss: ASSETS.enemyBoss,
};

export const EnemyPortrait: React.FC<{
  kind: EnemyKind;
  name: string;
  accent?: string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  portraitSrc?: string;
}> = ({ kind, name, accent = '#c8a86b', size = 'md', className = '', portraitSrc }) => {
  const src = portraitSrc || ENEMY_PORTRAIT_MAP[kind];
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    setFailed(false);
  }, [src]);
  const dims =
    size === 'lg' ? 'w-24 h-32' : size === 'sm' ? 'w-12 h-14' : 'w-16 h-20 sm:w-20 sm:h-24';

  return (
    <div
      className={`relative shrink-0 border overflow-hidden bg-[#09070c] ${dims} ${className}`}
      style={{ borderColor: `${accent}88` }}
      aria-label={`${name} portrait`}
    >
      {!failed ? (
        <img
          src={src}
          alt={name}
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className="w-full h-full object-cover object-top"
        />
      ) : (
        <div className="w-full h-full flex items-center justify-center">
          <Swords className="w-5 h-5" style={{ color: accent }} />
        </div>
      )}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#07050a]/65 via-transparent to-transparent" />
      <BrassCorners color={accent} />
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/*  5. CODEX ENDING & CHRONICLE CHAPTER PORTRAITS                             */
/* -------------------------------------------------------------------------- */
export const ENDING_IMAGE_MAP: Record<EndingId, string> = {
  absolute_sovereign: ASSETS.endingSovereign,
  end_of_all_things: ASSETS.endingEndOfAllThings,
  restored_kingdom: ASSETS.endingRestoredKingdom,
  ash_republic: ASSETS.endingCinderCovenant,
  eclipse_eternal: ASSETS.endingEclipseEternal,
  crimson_hegemone: ASSETS.endingCrimsonHegemony,
};

export const EndingPortrait: React.FC<{ id: EndingId; title: string; accent: string }> = ({
  id,
  title,
  accent,
}) => {
  const [failed, setFailed] = useState(false);
  const src = ENDING_IMAGE_MAP[id] || ASSETS.endingSovereign;
  return (
    <div
      className="relative w-24 h-16 shrink-0 border overflow-hidden bg-[#0a080f]"
      style={{ borderColor: `${accent}88` }}
    >
      {!failed ? (
        <img
          src={src}
          alt={title}
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className="w-full h-full object-cover"
        />
      ) : (
        <div className="w-full h-full flex items-center justify-center">
          <Crown className="w-6 h-6" style={{ color: accent }} />
        </div>
      )}
      <BrassCorners color={accent} />
    </div>
  );
};

export const ChapterPortrait: React.FC<{ chapterId: string; title: string; unlocked: boolean }> = ({
  chapterId,
  title,
  unlocked,
}) => {
  const [failed, setFailed] = useState(false);
  const byId: Record<string, string> = {
    ch_prologue: ASSETS.storyPrologueBetrayal,
    ch_cinder_keep: ASSETS.chronCinderKeep,
    ch_dual_authority: ASSETS.chronDualAuthority,
    ch_ashen: ASSETS.storyAct1AshenMarch,
    ch_forest: ASSETS.storyAct2IronwoodHunt,
    ch_wrath: ASSETS.storyAct3CrimsonSiege,
    ch_dominion: ASSETS.storyAct4DominionChains,
    ch_pale: ASSETS.kingdomRuin,
    ch_abyss: ASSETS.storyAct5ObsidianMirror,
    ch_forge_lore: ASSETS.chronForgeLore,
    ch_citadel: ASSETS.codexEmpires,
    ch_six_fates: ASSETS.chronSixFates,
  };
  const src =
    byId[chapterId] ??
    (chapterId.includes('prologue')
      ? ASSETS.storyPrologueBetrayal
      : chapterId.includes('ashen') || chapterId.includes('act_1') || chapterId.includes('throne')
      ? ASSETS.storyAct1AshenMarch
      : chapterId.includes('forest') || chapterId.includes('weeping') || chapterId.includes('act_2')
      ? ASSETS.storyAct2IronwoodHunt
      : chapterId.includes('crimson') || chapterId.includes('wrath') || chapterId.includes('act_3')
      ? ASSETS.storyAct3CrimsonSiege
      : chapterId.includes('dominion') || chapterId.includes('act_4')
      ? ASSETS.storyAct4DominionChains
      : chapterId.includes('pale') || chapterId.includes('kingdom')
      ? ASSETS.kingdomRuin
      : chapterId.includes('obsidian') || chapterId.includes('abyss') || chapterId.includes('act_5')
      ? ASSETS.storyAct5ObsidianMirror
      : chapterId.includes('citadel')
      ? ASSETS.codexEmpires
      : ASSETS.chronSixFates);

  return (
    <div className="relative w-16 h-20 sm:w-20 sm:h-24 shrink-0 border border-[#c8a86b]/35 overflow-hidden bg-[#09070c]">
      {!failed && unlocked ? (
        <img
          src={src}
          alt={title}
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className="w-full h-full object-cover"
        />
      ) : (
        <div className="w-full h-full flex items-center justify-center bg-gradient-to-b from-[#17121e] to-[#08060c]">
          {chapterId.includes('crimson') || chapterId.includes('wrath') ? (
            <Swords className="w-5 h-5 text-[#6d655e]" />
          ) : chapterId.includes('obsidian') || chapterId.includes('abyss') ? (
            <Sparkles className="w-5 h-5 text-[#6d655e]" />
          ) : (
            <Shield className="w-5 h-5 text-[#6d655e]" />
          )}
        </div>
      )}
      {unlocked && (
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#09070c]/55 via-transparent to-transparent" />
      )}
      <BrassCorners color={unlocked ? '#d8bc82' : '#4f4944'} />
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/*  6. DIALOGUE SPEAKER & DEMON KING PORTRAITS                                */
/* -------------------------------------------------------------------------- */
function resolveSpeakerPortraitSrc(speaker: string): string {
  const s = speaker.toLowerCase();
  if (s.includes('chaein') || s.includes('forsaken') || s.includes('sovereign of sorrow')) {
    return ASSETS.portraitForsakenSovereign;
  }
  if (s.includes('veydran') || s.includes('first knight')) {
    return ASSETS.portraitFirstKnight;
  }
  if (s.includes('malveris') || s.includes('grand vizier')) {
    return ASSETS.portraitGrandVizier;
  }
  if (s.includes('serepha') || s.includes('royal magister')) {
    return ASSETS.portraitRoyalMagister;
  }
  if (s.includes('orvath') || s.includes('blood steward')) {
    return ASSETS.portraitBloodSteward;
  }
  if (s.includes('kaelith') || s.includes('huntress')) {
    return ASSETS.portraitRoyalHuntress;
  }
  if (s.includes('thalor') || s.includes('high priest')) {
    return ASSETS.portraitHighPriest;
  }
  if (s.includes('demon emperor') || s.includes('first sovereign')) {
    return ASSETS.enemyBoss;
  }
  if (s.includes('vaelor') || s.includes('betrayer')) {
    return ASSETS.portraitVaelor;
  }
  if (s.includes('korrath')) {
    return ASSETS.portraitKorrath;
  }
  if (s.includes('warden')) {
    return ASSETS.enemyWarden;
  }
  if (s.includes('malakor') || s.includes('blood-crowned') || s.includes('wrath')) {
    return ASSETS.kingMalakor;
  }
  if (s.includes('morvath') || s.includes('entropic') || s.includes('ruin')) {
    return ASSETS.kingMorvath;
  }
  if (s.includes('aurex') || s.includes('fettered') || s.includes('dominion') || s.includes('chain')) {
    return ASSETS.kingAurex;
  }
  if (s.includes('vyra') || s.includes('blighted') || s.includes('pestilence')) {
    return ASSETS.kingVyra;
  }
  if (s.includes('seraphine') || s.includes('arch-inquisitor')) {
    return ASSETS.portraitSeraphine;
  }
  if (s.includes('inquisitor')) {
    return ASSETS.enemyExorcist;
  }
  if (s.includes('nyxara') || s.includes('mirror') || s.includes('abyss')) {
    return ASSETS.kingNyxara;
  }
  if (s.includes('malthor') || s.includes('gilded') || s.includes('greed')) {
    return ASSETS.kingMalthor;
  }
  if (s.includes('chronicle')) {
    return ASSETS.codexEmpires;
  }
  return ASSETS.titleKeyArt;
}

function resolveSpeakerSpriteSrc(speaker: string): { src: string; isChroma: boolean } {
  const s = speaker.toLowerCase();
  if (s.includes('chaein') || s.includes('forsaken') || s.includes('sovereign of sorrow')) {
    return { src: ASSETS.spriteSovereign, isChroma: true };
  }
  if (s.includes('veydran') || s.includes('first knight')) {
    return { src: ASSETS.spriteVeydran, isChroma: true };
  }
  if (s.includes('malveris') || s.includes('grand vizier')) {
    return { src: ASSETS.spriteMalveris, isChroma: true };
  }
  if (s.includes('serepha') || s.includes('royal magister')) {
    return { src: ASSETS.spriteSerepha, isChroma: true };
  }
  if (s.includes('orvath') || s.includes('blood steward')) {
    return { src: ASSETS.spriteOrvath, isChroma: true };
  }
  if (s.includes('kaelith') || s.includes('huntress')) {
    return { src: ASSETS.spriteKaelith, isChroma: true };
  }
  if (s.includes('thalor') || s.includes('high priest')) {
    return { src: ASSETS.spriteThalor, isChroma: true };
  }
  if (s.includes('demon emperor') || s.includes('first sovereign')) {
    return { src: ASSETS.spriteEmperor, isChroma: true };
  }
  if (s.includes('seraphine') || s.includes('arch-inquisitor')) {
    return { src: ASSETS.spriteSeraphine, isChroma: true };
  }
  if (s.includes('vaelor') || s.includes('betrayer')) {
    return { src: ASSETS.spriteVaelor, isChroma: true };
  }
  if (s.includes('korrath')) {
    return { src: ASSETS.spriteKorrath, isChroma: true };
  }
  if (s.includes('malakor')) {
    return { src: ASSETS.spriteMalakor, isChroma: true };
  }
  if (s.includes('aurex')) {
    return { src: ASSETS.spriteAurex, isChroma: true };
  }
  if (s.includes('nyxara')) {
    return { src: ASSETS.spriteNyxara, isChroma: true };
  }
  if (s.includes('vyra')) {
    return { src: ASSETS.spriteVyra, isChroma: true };
  }
  if (s.includes('morvath') || s.includes('malthor')) {
    return { src: ASSETS.spriteMorvath, isChroma: true };
  }
  if (s.includes('sentinel') || s.includes('guard')) {
    return { src: ASSETS.spriteSentinel, isChroma: true };
  }
  return { src: resolveSpeakerPortraitSrc(speaker), isChroma: false };
}

const ChronicleSymbolSeal: React.FC<{ accent: string }> = ({ accent }) => (
  <svg viewBox="0 0 96 112" className="w-full h-full block" aria-hidden="true">
    <defs>
      <radialGradient id="chronSealBg" cx="50%" cy="46%" r="65%">
        <stop offset="0%" stopColor="#2a1f16" />
        <stop offset="55%" stopColor="#120d14" />
        <stop offset="100%" stopColor="#07050a" />
      </radialGradient>
    </defs>
    <rect width="96" height="112" fill="url(#chronSealBg)" />
    {/* Outer astrolabe eclipse rings */}
    <circle cx="48" cy="56" r="35" fill="none" stroke={accent} strokeOpacity="0.32" strokeWidth="1.1" strokeDasharray="3 4" />
    <circle cx="48" cy="56" r="27" fill="none" stroke={accent} strokeOpacity="0.65" strokeWidth="1.3" />
    {/* Compass rays */}
    <line x1="48" y1="12" x2="48" y2="29" stroke={accent} strokeOpacity="0.72" strokeWidth="1.2" />
    <line x1="48" y1="83" x2="48" y2="100" stroke={accent} strokeOpacity="0.72" strokeWidth="1.2" />
    <line x1="10" y1="56" x2="21" y2="56" stroke={accent} strokeOpacity="0.55" strokeWidth="1.1" />
    <line x1="75" y1="56" x2="86" y2="56" stroke={accent} strokeOpacity="0.55" strokeWidth="1.1" />
    {/* Open Gothic Chronicle Tome */}
    <path
      d="M24 46 Q36 42 48 48 Q60 42 72 46 L72 72 Q60 67 48 74 Q36 67 24 72 Z"
      fill="#1b141a"
      stroke={accent}
      strokeWidth="1.5"
      strokeLinejoin="round"
    />
    <line x1="48" y1="48" x2="48" y2="74" stroke={accent} strokeWidth="1.4" />
    {/* Etched script lines inside pages */}
    <path d="M30 53 L43 55 M30 59 L43 61 M30 65 L40 66" stroke={accent} strokeOpacity="0.55" strokeWidth="1" strokeLinecap="round" />
    <path d="M66 53 L53 55 M66 59 L53 61 M66 65 L56 66" stroke={accent} strokeOpacity="0.55" strokeWidth="1" strokeLinecap="round" />
    {/* Crowning diamond eye / sovereign sigil */}
    <polygon points="48,22 55,34 48,43 41,34" fill={accent} fillOpacity="0.22" stroke={accent} strokeWidth="1.4" />
    <circle cx="48" cy="33" r="2.8" fill="#f7e7bf" />
    {/* Lower quill-point finial */}
    <polygon points="48,79 52,88 48,96 44,88" fill={accent} fillOpacity="0.7" />
  </svg>
);

export const SpeakerPortrait: React.FC<{
  speaker: string;
  accent: string;
  tone: 'sovereign' | 'retainer' | 'boss' | 'narrator';
}> = ({ speaker, accent, tone }) => {
  const isChronicle = speaker.toLowerCase().includes('chronicle') || tone === 'narrator';
  const src = resolveSpeakerPortraitSrc(speaker);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    setFailed(false);
  }, [src]);

  if (isChronicle) {
    return (
      <div
        className="relative w-20 h-24 sm:w-24 sm:h-28 shrink-0 overflow-hidden bg-[#0a080f] border shadow-[0_8px_28px_rgba(0,0,0,0.92)]"
        style={{
          borderColor: `${accent}aa`,
          boxShadow: `0 8px 28px rgba(0,0,0,0.92), inset 0 0 18px ${accent}24`,
        }}
        aria-label={`${speaker} emblem`}
      >
        <ChronicleSymbolSeal accent={accent} />
        <BrassCorners color={accent} />
      </div>
    );
  }

  return (
    <div
      className="relative w-20 h-24 sm:w-24 sm:h-28 shrink-0 overflow-hidden bg-[#0a080f] border shadow-[0_8px_28px_rgba(0,0,0,0.92)]"
      style={{
        borderColor: `${accent}aa`,
        boxShadow: `0 8px 28px rgba(0,0,0,0.92), inset 0 0 18px ${accent}24`,
      }}
    >
      {!failed ? (
        <img
          src={src}
          alt={speaker}
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className="w-full h-full object-cover object-top"
        />
      ) : (
        <div className="w-full h-full flex items-center justify-center bg-gradient-to-b from-[#17121e] to-[#08060c]">
          {tone === 'sovereign' ? (
            <Crown className="w-7 h-7" style={{ color: accent }} />
          ) : tone === 'boss' ? (
            <Swords className="w-7 h-7" style={{ color: accent }} />
          ) : tone === 'retainer' ? (
            <Shield className="w-7 h-7" style={{ color: accent }} />
          ) : (
            <Sparkles className="w-7 h-7" style={{ color: accent }} />
          )}
        </div>
      )}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#08060c]/75 via-transparent to-transparent" />
      <BrassCorners color={accent} />
    </div>
  );
};

const cutoutDataUrlCache = new Map<string, string>();

function useKeyedCutout(src: string, isChroma: boolean): string | null {
  const cacheKey = `${isChroma ? 'c' : 'b'}:${src}`;
  const [cutoutUrl, setCutoutUrl] = useState<string | null>(() => cutoutDataUrlCache.get(cacheKey) ?? null);

  useEffect(() => {
    let cancelled = false;
    if (cutoutDataUrlCache.has(cacheKey)) {
      setCutoutUrl(cutoutDataUrlCache.get(cacheKey)!);
      return;
    }
    setCutoutUrl(null);
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.referrerPolicy = 'no-referrer';
    img.onload = () => {
      if (cancelled) return;
      try {
        const maxDim = 560;
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const w = Math.max(1, Math.round(img.width * scale));
        const h = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        ctx.drawImage(img, 0, 0, w, h);
        const imageData = ctx.getImageData(0, 0, w, h);
        const data = imageData.data;

        if (isChroma) {
          // Pure chroma-green (#00FF00) removal with despill — keeps 100% of character pixels fully opaque
          for (let i = 0; i < data.length; i += 4) {
            const r = data[i];
            const g = data[i + 1];
            const b = data[i + 2];
            const greenExcess = g - Math.max(r, b);
            if (greenExcess > 52 && g > 110) {
              data[i + 3] = 0;
            } else if (greenExcess > 20 && g > 85) {
              // Edge pixel: despill green tint while keeping clean silhouette
              const factor = Math.max(0, Math.min(1, (52 - greenExcess) / 32));
              data[i + 1] = Math.min(g, Math.round(Math.max(r, b) * 1.05));
              data[i + 3] = factor < 0.35 ? 0 : 255;
            } else {
              // Guarantee 100% opaque character body
              data[i + 3] = 255;
              if (greenExcess > 4) {
                data[i + 1] = Math.round(Math.max(r, b));
              }
            }
          }
        } else {
          // Corner flood-fill for painted portraits WITHOUT deleting dark interior armor/hair
          const samples: Array<[number, number, number]> = [];
          const addSample = (px: number, py: number) => {
            const i = (py * w + px) * 4;
            samples.push([data[i], data[i + 1], data[i + 2]]);
          };
          for (const sx of [2, Math.floor(w * 0.12), Math.floor(w * 0.88), w - 3]) {
            addSample(Math.max(0, Math.min(w - 1, sx)), 2);
          }
          addSample(2, Math.floor(h * 0.18));
          addSample(w - 3, Math.floor(h * 0.18));

          const visited = new Uint8Array(w * h);
          const queue = new Int32Array(w * h * 2);
          let qHead = 0;
          let qTail = 0;

          const isBackdrop = (idx: number): boolean => {
            const o = idx * 4;
            const r = data[o];
            const g = data[o + 1];
            const b = data[o + 2];
            for (let s = 0; s < samples.length; s++) {
              const dr = r - samples[s][0];
              const dg = g - samples[s][1];
              const db = b - samples[s][2];
              if (dr * dr + dg * dg + db * db < 30 * 30) return true;
            }
            return false;
          };

          const push = (x: number, y: number) => {
            if (x < 0 || x >= w || y < 0 || y >= h) return;
            const idx = y * w + x;
            if (visited[idx]) return;
            visited[idx] = 1;
            if (isBackdrop(idx)) {
              queue[qTail++] = x;
              queue[qTail++] = y;
            }
          };

          for (let x = 0; x < w; x++) push(x, 0);
          for (let y = 0; y < Math.floor(h * 0.72); y++) {
            push(0, y);
            push(w - 1, y);
          }

          while (qHead < qTail) {
            const cx = queue[qHead++];
            const cy = queue[qHead++];
            data[(cy * w + cx) * 4 + 3] = 0;
            push(cx + 1, cy);
            push(cx - 1, cy);
            push(cx, cy + 1);
            push(cx, cy - 1);
          }
          // Guarantee non-keyed body remains 100% opaque
          for (let i = 0; i < data.length; i += 4) {
            if (data[i + 3] > 0) data[i + 3] = 255;
          }
        }

        ctx.putImageData(imageData, 0, 0);
        const url = canvas.toDataURL('image/png');
        cutoutDataUrlCache.set(cacheKey, url);
        if (!cancelled) setCutoutUrl(url);
      } catch {
        // Leave fallback masked display active
      }
    };
    img.src = src;
    return () => {
      cancelled = true;
    };
  }, [cacheKey, src, isChroma]);

  return cutoutUrl;
}

export const CutoutSpeakerPortrait: React.FC<{
  speaker: string;
  accent: string;
  tone: 'sovereign' | 'retainer' | 'boss' | 'narrator';
  align?: 'left' | 'right';
  active?: boolean;
}> = ({ speaker, accent, tone, align = 'left', active = true }) => {
  const isChronicle = speaker.toLowerCase().includes('chronicle') || tone === 'narrator';
  const resolved = resolveSpeakerSpriteSrc(speaker);
  const cutoutUrl = useKeyedCutout(resolved.src, resolved.isChroma);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [resolved.src]);

  if (isChronicle) {
    return null;
  }

  return (
    <div
      className={`pointer-events-none select-none flex items-end justify-center shrink-0 transition-[filter] duration-200 ${
        align === 'right' ? 'order-last' : ''
      }`}
      style={{
        filter: active
          ? `brightness(1) saturate(1.04) drop-shadow(0 12px 24px rgba(0,0,0,0.88)) drop-shadow(0 0 14px ${accent}38)`
          : 'brightness(0.38) saturate(0.55) drop-shadow(0 10px 20px rgba(0,0,0,0.92))',
      }}
      aria-label={`${speaker} character art`}
    >
      {!failed ? (
        <img
          src={cutoutUrl ?? resolved.src}
          alt={speaker}
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className="h-[68vh] sm:h-[78vh] md:h-[84vh] w-auto max-w-[44vw] object-contain object-bottom opacity-100"
          style={
            cutoutUrl
              ? { opacity: 1 }
              : {
                  opacity: 1,
                  WebkitMaskImage:
                    'radial-gradient(ellipse 72% 88% at 50% 45%, black 62%, transparent 98%)',
                  maskImage:
                    'radial-gradient(ellipse 72% 88% at 50% 45%, black 62%, transparent 98%)',
                }
          }
        />
      ) : null}
    </div>
  );
};

export const DemonKingPortrait: React.FC<{
  src: string;
  name: string;
  accent: string;
}> = ({ src, name, accent }) => {
  const [failed, setFailed] = useState(false);
  return (
    <div
      className="relative w-20 h-24 sm:w-24 sm:h-28 shrink-0 overflow-hidden bg-[#0a080f] border"
      style={{
        borderColor: `${accent}99`,
        boxShadow: `inset 0 0 18px ${accent}28`,
      }}
    >
      {!failed ? (
        <img
          src={src}
          alt={name}
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className="w-full h-full object-cover object-top"
        />
      ) : (
        <div className="w-full h-full flex items-center justify-center bg-gradient-to-b from-[#1b1522] to-[#08060c]">
          <Crown className="w-7 h-7" style={{ color: accent }} />
        </div>
      )}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#07050a]/72 via-transparent to-transparent" />
      <BrassCorners color={accent} />
    </div>
  );
};

