import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { build } from 'esbuild';
import PDFDocument from 'pdfkit';

const ROOT = process.cwd();
const OUT_PUBLIC = path.join(ROOT, 'public', 'sovereign-of-sorrow-compendium.pdf');

// Bundle live TS game data with import.meta.env.BASE_URL stubbed out
async function loadGameData() {
  const tmpOut = '/tmp/sos-compendium-bundle.mjs';
  await build({
    stdin: {
      contents: `
        export * from './src/game/data.ts';
        export * from './src/game/story.ts';
      `,
      resolveDir: ROOT,
      loader: 'ts',
    },
    bundle: true,
    platform: 'node',
    format: 'esm',
    outfile: tmpOut,
    define: {
      'import.meta.env.BASE_URL': '""',
    },
    logLevel: 'silent',
  });
  const mod = await import(`${pathToFileURL(tmpOut).href}?t=${Date.now()}`);
  try {
    fs.unlinkSync(tmpOut);
  } catch {
    // ignore cleanup error
  }
  return mod;
}

// Palette — warm illuminated ivory parchment interior with obsidian & antique gold cover
const PALETTE = {
  obsidian: '#0B0910',
  obsidianCard: '#15111D',
  parchment: '#F6F0E4',
  parchmentAlt: '#EDE4D3',
  parchmentCard: '#FBF8F1',
  ink: '#1E1823',
  inkMuted: '#564B5C',
  inkSoft: '#776B78',
  gold: '#A6833E',
  goldBright: '#D4B26A',
  goldLight: '#E8D5A8',
  violet: '#5B348A',
  crimson: '#8C2528',
  rule: '#D5C6A7',
};

const FONTS = {
  serif: '/usr/share/fonts/truetype/dejavu/DejaVuSerif.ttf',
  serifBold: '/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf',
  serifItalic: '/usr/share/fonts/truetype/liberation/LiberationSerif-Italic.ttf',
  serifBoldItalic: '/usr/share/fonts/truetype/liberation/LiberationSerif-BoldItalic.ttf',
  sans: '/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf',
  sansBold: '/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf',
};

// Page geometry (US Letter: 612 x 792 pt)
const PAGE_W = 612;
const PAGE_H = 792;
const MX = 48;
const MY_TOP = 54;
const MY_BOT = 52;
const CW = PAGE_W - MX * 2;
const MAX_Y = PAGE_H - MY_BOT;

function resolveImgPath(assetUrl: string | undefined): string | null {
  if (!assetUrl) return null;
  const rel = assetUrl.replace(/^\//, '');
  const abs = path.join(ROOT, rel);
  if (fs.existsSync(abs) && fs.statSync(abs).size > 200) return abs;
  return null;
}

function drawSafeImage(
  doc: PDFKit.PDFDocument,
  assetUrl: string | undefined,
  x: number,
  y: number,
  w: number,
  h: number,
  opts: { border?: string; fit?: 'cover' | 'contain'; bg?: string } = {},
) {
  const border = opts.border ?? PALETTE.gold;
  const bg = opts.bg ?? '#120E19';
  doc.save();
  doc.rect(x, y, w, h).fill(bg);
  const abs = resolveImgPath(assetUrl);
  if (abs) {
    try {
      doc.save();
      doc.rect(x, y, w, h).clip();
      if (opts.fit === 'contain') {
        doc.image(abs, x, y, { fit: [w, h], align: 'center', valign: 'center' });
      } else {
        doc.image(abs, x, y, { cover: [w, h], align: 'center', valign: 'center' });
      }
      doc.restore();
    } catch {
      // Fallback empty dark frame if JPEG fails to decode
    }
  }
  doc.lineWidth(0.8).strokeColor(border).rect(x, y, w, h).stroke();
  doc.restore();
}

function paintParchmentBg(doc: PDFKit.PDFDocument) {
  doc.save();
  doc.rect(0, 0, PAGE_W, PAGE_H).fill(PALETTE.parchment);
  // Subtle outer frame border
  doc.lineWidth(0.5).strokeColor('#D8CAAE').rect(24, 24, PAGE_W - 48, PAGE_H - 48).stroke();
  doc.lineWidth(0.3).strokeColor('#E3D8C2').rect(27, 27, PAGE_W - 54, PAGE_H - 54).stroke();
  doc.restore();
}

function sanitizeText(s: string | undefined | null): string {
  if (!s) return '';
  return String(s).replace(/[\u200B-\u200D\uFEFF]/g, '').trim();
}

async function main() {
  const data = await loadGameData();
  const {
    ASSETS,
    RETAINERS,
    SKILL_NODES,
    RETAINER_SKILL_TREES,
    WEAPONS,
    REGIONS,
    ENDINGS,
    CRAFTING_MATERIALS,
    ARMY_TACTICS,
    KINGDOM_LORE,
    DEMON_KING_LORE,
    BESTIARY_LORE,
    CHRONICLE_CHAPTERS,
    ZONE_LORE_WHISPERS,
    PROLOGUE_SEQUENCE,
    REGION_INTROS,
    BOSS_DIALOGUES,
    BOSS_KEY_DIALOGUES,
    BOSS_KEY_DEFEAT_DIALOGUES,
    VICTORY_DIALOGUES,
    FORTRESS_DIALOGUES,
    ZONE_ENTRY_DIALOGUES,
  } = data;

  fs.mkdirSync(path.dirname(OUT_PUBLIC), { recursive: true });

  const doc = new PDFDocument({
    size: 'LETTER',
    margins: { top: MY_TOP, bottom: MY_BOT, left: MX, right: MX },
    bufferPages: true,
    autoFirstPage: true,
    info: {
      Title: 'Sovereign of Sorrow — The Complete Imperial Compendium',
      Author: 'Imperial Archives of Cinder Bastion',
      Subject: 'Complete Codex, Chronicles, Characters, Endings & Story Archive',
    },
  });

  doc.registerFont('Serif', FONTS.serif);
  doc.registerFont('SerifBold', FONTS.serifBold);
  doc.registerFont('SerifItalic', FONTS.serifItalic);
  doc.registerFont('SerifBoldItalic', FONTS.serifBoldItalic);
  doc.registerFont('Sans', FONTS.sans);
  doc.registerFont('SansBold', FONTS.sansBold);

  const chunks: Buffer[] = [];
  doc.on('data', (c: Buffer) => chunks.push(c));
  const finished = new Promise<Buffer>((resolve) => {
    doc.on('end', () => resolve(Buffer.concat(chunks)));
  });

  // Track section titles for running headers + TOC
  const pageSectionMap = new Map<number, string>();
  const tocEntries: Array<{ num: string; title: string; subtitle: string; page: number }> = [];
  let currentSection = 'Imperial Compendium';
  let pageCount = 1;
  let y = MY_TOP;

  const newParchmentPage = (sectionLabel?: string) => {
    if (sectionLabel) currentSection = sectionLabel;
    doc.addPage({ size: 'LETTER', margins: { top: MY_TOP, bottom: MY_BOT, left: MX, right: MX } });
    pageCount += 1;
    paintParchmentBg(doc);
    pageSectionMap.set(pageCount, currentSection);
    y = MY_TOP;
  };

  const ensureSpace = (needed: number) => {
    if (y + needed > MAX_Y) {
      newParchmentPage();
    }
  };

  const drawPartDivider = (
    numeral: string,
    title: string,
    subtitle: string,
    bannerAsset?: string,
    accent = PALETTE.violet,
  ) => {
    newParchmentPage(title);
    tocEntries.push({ num: numeral, title, subtitle, page: pageCount });

    // Full-width dark obsidian chapter header band
    const bandH = bannerAsset ? 235 : 155;
    doc.save();
    doc.rect(0, 0, PAGE_W, bandH).fill(PALETTE.obsidian);
    const abs = resolveImgPath(bannerAsset);
    if (abs) {
      try {
        doc.save();
        doc.rect(0, 0, PAGE_W, bandH).clip();
        doc.fillOpacity(0.32);
        doc.image(abs, 0, 0, { cover: [PAGE_W, bandH], align: 'center', valign: 'center' });
        doc.restore();
      } catch {
        // ignore
      }
    }
    doc.fillOpacity(0.62).rect(0, 0, PAGE_W, bandH).fill('#0B0910');
    doc.fillOpacity(1);
    doc.rect(0, bandH - 3, PAGE_W, 3).fill(PALETTE.goldBright);

    doc.font('SansBold').fontSize(9.5).fillColor(PALETTE.goldBright);
    doc.text(numeral.toUpperCase(), MX, bannerAsset ? 88 : 48, {
      width: CW,
      align: 'center',
      characterSpacing: 3.2,
    });
    doc.font('SerifBold').fontSize(28).fillColor('#F5EFE4');
    doc.text(title, MX, bannerAsset ? 112 : 70, { width: CW, align: 'center' });

    // Accent hairline divider
    doc.lineWidth(1.0).strokeColor(accent).moveTo(PAGE_W / 2 - 58, bannerAsset ? 156 : 112).lineTo(PAGE_W / 2 + 58, bannerAsset ? 156 : 112).stroke();

    doc.font('SerifItalic').fontSize(11.5).fillColor('#D6CBBE');
    doc.text(subtitle, MX + 36, bannerAsset ? 170 : 124, {
      width: CW - 72,
      align: 'center',
      lineGap: 3,
    });
    doc.restore();

    y = bandH + 26;
  };

  const drawSubHeading = (label: string, accent = PALETTE.crimson) => {
    ensureSpace(96);
    doc.save();
    doc.font('SansBold').fontSize(8).fillColor(accent);
    doc.text(label.toUpperCase(), MX, y, { width: CW, characterSpacing: 1.8 });
    y += 14;
    doc.lineWidth(0.9).strokeColor(PALETTE.gold).moveTo(MX, y).lineTo(MX + CW, y).stroke();
    y += 12;
    doc.restore();
  };

  const drawSectionTitle = (title: string, subtitle?: string) => {
    ensureSpace(subtitle ? 105 : 88);
    doc.font('SerifBold').fontSize(15.5).fillColor(PALETTE.ink);
    doc.text(title, MX, y, { width: CW });
    y = doc.y + 2;
    if (subtitle) {
      doc.font('SerifItalic').fontSize(9.5).fillColor(PALETTE.inkMuted);
      doc.text(subtitle, MX, y, { width: CW });
      y = doc.y + 4;
    }
    doc.lineWidth(0.75).strokeColor(PALETTE.gold).moveTo(MX, y).lineTo(MX + CW, y).stroke();
    y += 10;
  };

  // =========================================================================
  // COVER PAGE (Page 1)
  // =========================================================================
  pageSectionMap.set(1, 'Cover');
  doc.rect(0, 0, PAGE_W, PAGE_H).fill(PALETTE.obsidian);
  const coverImg = resolveImgPath(ASSETS.titleKeyArt);
  if (coverImg) {
    try {
      doc.save();
      doc.rect(0, 0, PAGE_W, PAGE_H).clip();
      doc.fillOpacity(0.45);
      doc.image(coverImg, 0, 0, { cover: [PAGE_W, PAGE_H], align: 'center', valign: 'center' });
      doc.restore();
    } catch {
      // ignore
    }
  }
  doc.save();
  doc.fillOpacity(0.54).rect(0, 0, PAGE_W, PAGE_H).fill('#09070D');
  doc.fillOpacity(1);
  doc.restore();

  // Double antique gold ornamental frame
  doc.lineWidth(1.5).strokeColor(PALETTE.goldBright).rect(28, 28, PAGE_W - 56, PAGE_H - 56).stroke();
  doc.lineWidth(0.6).strokeColor(PALETTE.gold).rect(34, 34, PAGE_W - 68, PAGE_H - 68).stroke();

  // Corner diamonds
  [
    [34, 34],
    [PAGE_W - 34, 34],
    [34, PAGE_H - 34],
    [PAGE_W - 34, PAGE_H - 34],
  ].forEach(([cx, cy]) => {
    doc.save();
    doc.translate(cx, cy).rotate(45);
    doc.rect(-4, -4, 8, 8).fill(PALETTE.goldBright);
    doc.restore();
  });

  doc.font('SansBold').fontSize(9).fillColor(PALETTE.goldBright);
  doc.text('THE IMPERIAL ARCHIVES OF CINDER BASTION', MX, 118, {
    width: CW,
    align: 'center',
    characterSpacing: 3.4,
  });

  doc.font('SerifBold').fontSize(42).fillColor('#F7F1E6');
  doc.text('SOVEREIGN', MX, 206, { width: CW, align: 'center', characterSpacing: 4 });
  doc.font('SerifItalic').fontSize(19).fillColor(PALETTE.goldBright);
  doc.text('of', MX, 256, { width: CW, align: 'center', characterSpacing: 2 });
  doc.font('SerifBold').fontSize(42).fillColor('#F7F1E6');
  doc.text('SORROW', MX, 282, { width: CW, align: 'center', characterSpacing: 5 });

  doc.lineWidth(1.0).strokeColor(PALETTE.goldBright).moveTo(PAGE_W / 2 - 90, 346).lineTo(PAGE_W / 2 + 90, 346).stroke();
  doc.font('SerifItalic').fontSize(15).fillColor('#E0D6C7');
  doc.text('The Complete Compendium', MX, 362, { width: CW, align: 'center' });
  doc.font('Sans').fontSize(10).fillColor('#BEB3C4');
  doc.text('CODEX · CHRONICLES · CHARACTERS · ENDINGS · STORY ARCHIVE', MX, 390, {
    width: CW,
    align: 'center',
    characterSpacing: 1.4,
  });

  // Cover archive summary box
  const statBoxY = 582;
  doc.save();
  doc.rect(MX + 34, statBoxY, CW - 68, 84).fillOpacity(0.84).fill('#120E19');
  doc.opacity(1);
  doc.lineWidth(0.75).strokeColor(PALETTE.gold).rect(MX + 34, statBoxY, CW - 68, 84).stroke();
  const coverStats = [
    { val: String(CHRONICLE_CHAPTERS.length), lbl: 'CHRONICLES' },
    { val: String(RETAINERS.length + DEMON_KING_LORE.length + 4), lbl: 'CHARACTERS' },
    { val: String(BESTIARY_LORE.length), lbl: 'BESTIARY' },
    { val: String(ENDINGS.length), lbl: 'ENDINGS' },
  ];
  const cellW = (CW - 68) / coverStats.length;
  coverStats.forEach((st, i) => {
    const sx = MX + 34 + i * cellW;
    doc.font('SerifBold').fontSize(22).fillColor(PALETTE.goldBright);
    doc.text(st.val, sx, statBoxY + 18, { width: cellW, align: 'center' });
    doc.font('SansBold').fontSize(7.5).fillColor('#CFC5D6');
    doc.text(st.lbl, sx, statBoxY + 50, { width: cellW, align: 'center', characterSpacing: 1.4 });
    if (i > 0) {
      doc.lineWidth(0.4).strokeColor('#4C3D26').moveTo(sx, statBoxY + 16).lineTo(sx, statBoxY + 68).stroke();
    }
  });
  doc.restore();

  doc.font('SerifItalic').fontSize(10.5).fillColor('#A89BAE');
  doc.text('“They mistook my silence for weakness. They will remember it as the silence before extinction.”', MX + 48, 694, {
    width: CW - 96,
    align: 'center',
  });
  doc.font('Sans').fontSize(8).fillColor('#7A6F82');
  doc.text('Compiled from the Royal Archives · First Complete Edition', MX, 730, {
    width: CW,
    align: 'center',
    characterSpacing: 1.0,
  });

  // =========================================================================
  // TABLE OF CONTENTS (Page 2 — populated dynamically via bufferPages at end)
  // =========================================================================
  newParchmentPage('Table of Contents');
  const tocPageIndex = pageCount - 1; // 0-indexed page buffer index

  // =========================================================================
  // PART I: THE CHRONICLE OF SORROW
  // =========================================================================
  drawPartDivider(
    'Part I',
    'The Chronicle of Sorrow',
    'Twelve imperial chapters tracing the betrayal of the Kingdom of Sorrow, the seven-realm reconquest, and the threads of eternity.',
    ASSETS.storyPrologueBetrayal,
    PALETTE.violet,
  );

  const chapterArtById: Record<string, string> = {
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

  for (const ch of CHRONICLE_CHAPTERS) {
    const imgW = 148;
    const imgH = 98;
    const textW = CW - imgW - 18;
    doc.font('Serif').fontSize(9.5);
    const sumH = doc.heightOfString(sanitizeText(ch.summary), { width: textW - 22, lineGap: 2.2 });
    doc.font('SerifItalic').fontSize(9);
    const quoteH = doc.heightOfString(sanitizeText(ch.quote), { width: textW - 32 });
    const cardH = Math.max(imgH + 22, 46 + sumH + quoteH + 24);
    ensureSpace(cardH + 14);

    doc.save();
    doc.rect(MX, y, CW, cardH).fill(PALETTE.parchmentCard);
    doc.lineWidth(0.6).strokeColor(PALETTE.rule).rect(MX, y, CW, cardH).stroke();
    doc.rect(MX, y, 3, cardH).fill(PALETTE.violet);
    doc.restore();

    drawSafeImage(doc, chapterArtById[ch.id] ?? ASSETS.codexEmpires, MX + 11, y + 11, imgW, imgH, {
      border: PALETTE.gold,
    });

    const tx = MX + imgW + 24;
    let ty = y + 11;
    const regionLabel = ch.regionId
      ? `  ·  ${REGIONS.find((r: { id: string; name: string }) => r.id === ch.regionId)?.name ?? ch.regionId}`
      : '';
    doc.font('SansBold').fontSize(7.5).fillColor(PALETTE.violet);
    doc.text(`${ch.act.toUpperCase()}${regionLabel.toUpperCase()}`, tx, ty, { width: textW - 22, characterSpacing: 1.1 });
    ty += 12;

    doc.font('SerifBold').fontSize(13).fillColor(PALETTE.ink);
    doc.text(sanitizeText(ch.title), tx, ty, { width: textW - 22 });
    ty = doc.y + 5;

    doc.font('Serif').fontSize(9.3).fillColor(PALETTE.inkMuted);
    doc.text(sanitizeText(ch.summary), tx, ty, { width: textW - 22, lineGap: 2.2 });
    ty = doc.y + 7;

    doc.lineWidth(1.5).strokeColor(PALETTE.violet).moveTo(tx, ty + 1).lineTo(tx, ty + quoteH + 2).stroke();
    doc.font('SerifItalic').fontSize(9).fillColor(PALETTE.ink);
    doc.text(sanitizeText(ch.quote), tx + 8, ty, { width: textW - 32 });

    y += cardH + 12;
  }

  // Regional Zone Lore Whispers
  drawSubHeading('Whispers Across the Realms · Field Notes', PALETTE.gold);
  const whisperEntries = Object.entries(ZONE_LORE_WHISPERS as Record<string, string>);
  for (const [key, whisper] of whisperEntries) {
    ensureSpace(34);
    const label = key.replace(/_/g, ' ').replace(/\b\w/g, (m) => m.toUpperCase());
    doc.font('SerifBold').fontSize(9.5).fillColor(PALETTE.crimson);
    doc.text(`${label}:`, MX + 6, y, { continued: true, width: CW - 12 });
    doc.font('SerifItalic').fontSize(9.5).fillColor(PALETTE.inkMuted);
    doc.text(`  “${sanitizeText(whisper)}”`, { width: CW - 12 });
    y = doc.y + 6;
  }

  // =========================================================================
  // PART II: DRAMATIS PERSONAE (CHARACTERS)
  // =========================================================================
  drawPartDivider(
    'Part II',
    'Dramatis Personae',
    'The Forsaken Sovereign, the six loyal retainers of Cinder Bastion, their court skill trees, the Demon Kings, and the wardens who stood against them.',
    ASSETS.courtSanctuary,
    PALETTE.crimson,
  );

  // 2A. Royal Court Retainers + Skill Trees
  drawSubHeading('The Six Loyal Retainers · Court of Cinder Bastion', PALETTE.gold);
  const retainerPortraitMap: Record<string, string> = {
    first_knight: ASSETS.portraitFirstKnight,
    grand_vizier: ASSETS.portraitGrandVizier,
    royal_magister: ASSETS.portraitRoyalMagister,
    blood_steward: ASSETS.portraitBloodSteward,
    royal_huntress: ASSETS.portraitRoyalHuntress,
    high_priest: ASSETS.portraitHighPriest,
  };
  const retainerRoomMap: Record<string, string> = {
    first_knight: 'Barracks & War Table',
    grand_vizier: "Grand Vizier's Study",
    royal_magister: 'Arcane Sanctum',
    blood_steward: 'East Octagonal Treasure Vault',
    royal_huntress: "Hunter's Lodge & Forge",
    high_priest: 'Grand Chapel',
  };

  for (const ret of RETAINERS) {
    const skills = (RETAINER_SKILL_TREES as Array<{
      id: string;
      retainerId: string;
      name: string;
      shortStat?: string;
      description?: string;
      branch?: string;
      maxRank?: number;
      tier?: number;
    }>).filter((s) => s.retainerId === ret.id);

    const briefText = (ret.briefings ?? []).join('\n• ');
    doc.font('SerifItalic').fontSize(8.6);
    const briefH = doc.heightOfString(`• ${briefText}`, { width: CW - 126, lineGap: 1.8 });
    const headerH = Math.max(122, 60 + briefH);
    const skillRowsH = skills.length > 0 ? 18 + Math.ceil(skills.length / 2) * 48 : 0;
    const totalH = headerH + skillRowsH + 20;
    ensureSpace(Math.min(totalH, 260));

    doc.save();
    doc.rect(MX, y, CW, headerH + 10).fill(PALETTE.parchmentCard);
    doc.lineWidth(0.7).strokeColor(PALETTE.rule).rect(MX, y, CW, headerH + 10).stroke();
    doc.restore();

    drawSafeImage(doc, retainerPortraitMap[ret.id], MX + 10, y + 10, 86, 112, { border: PALETTE.gold });
    const tx = MX + 110;
    let ty = y + 10;

    doc.font('SansBold').fontSize(7.5).fillColor(PALETTE.crimson);
    doc.text(`${ret.title.toUpperCase()}  ·  POST: ${(retainerRoomMap[ret.id] ?? 'Cinder Bastion').toUpperCase()}`, tx, ty, {
      width: CW - 124,
      characterSpacing: 0.9,
    });
    ty += 12;

    doc.font('SerifBold').fontSize(15).fillColor(PALETTE.ink);
    doc.text(ret.name, tx, ty, { width: CW - 124 });
    ty = doc.y + 2;

    doc.font('Sans').fontSize(8.5).fillColor(PALETTE.inkMuted);
    doc.text(`Role: ${ret.role}  ·  Doctrine: ${ret.effectPerRank}  ·  Max Rank: ${ret.maxRank}`, tx, ty, {
      width: CW - 124,
    });
    ty = doc.y + 7;

    doc.font('SansBold').fontSize(7).fillColor(PALETTE.gold);
    doc.text('CAMPAIGN BRIEFINGS', tx, ty, { width: CW - 124, characterSpacing: 1.2 });
    ty += 10;

    doc.font('SerifItalic').fontSize(8.4).fillColor(PALETTE.inkMuted);
    doc.text(`• ${briefText}`, tx, ty, { width: CW - 124, lineGap: 1.6 });

    y += headerH + 16;

    if (skills.length > 0) {
      ensureSpace(24);
      doc.font('SansBold').fontSize(7.5).fillColor(PALETTE.violet);
      doc.text(`COURT SKILL TREE — ${ret.name.toUpperCase()} (${skills.length} NODES)`, MX + 4, y, {
        width: CW - 8,
        characterSpacing: 1.0,
      });
      y += 12;

      const colW = (CW - 12) / 2;
      for (let i = 0; i < skills.length; i += 2) {
        const pair = skills.slice(i, i + 2);
        const rowH = 44;
        ensureSpace(rowH + 6);
        pair.forEach((sk, ci) => {
          const sx = MX + ci * (colW + 12);
          doc.save();
          doc.rect(sx, y, colW, rowH).fill(PALETTE.parchmentAlt);
          doc.lineWidth(0.4).strokeColor(PALETTE.rule).rect(sx, y, colW, rowH).stroke();
          doc.restore();
          doc.font('SerifBold').fontSize(8.3).fillColor(PALETTE.ink);
          doc.text(`${sk.name}${sk.tier ? ` (Tier ${sk.tier})` : ''}`, sx + 7, y + 4, {
            width: colW - 14,
            ellipsis: true,
            lineBreak: false,
          });
          if (sk.shortStat) {
            doc.font('SansBold').fontSize(7.1).fillColor(PALETTE.violet);
            doc.text(sanitizeText(sk.shortStat), sx + 7, y + 15, {
              width: colW - 14,
              ellipsis: true,
              lineBreak: false,
            });
          }
          doc.font('Serif').fontSize(7.4).fillColor(PALETTE.inkMuted);
          doc.text(sanitizeText(sk.description || ''), sx + 7, y + 25, {
            width: colW - 14,
            height: 17,
            ellipsis: true,
          });
        });
        y += rowH + 5;
      }
      y += 10;
    }
  }

  // 2A-bis. The Sovereign's Primordial Skill Tree
  drawSubHeading(`The Sovereign's Skill Tree · ${SKILL_NODES.length} Primordial Nodes`, PALETTE.violet);
  const colW2 = (CW - 12) / 2;
  for (let i = 0; i < SKILL_NODES.length; i += 2) {
    const pair = SKILL_NODES.slice(i, i + 2);
    const rowH = 42;
    ensureSpace(rowH + 6);
    pair.forEach((sk: any, ci: number) => {
      const sx = MX + ci * (colW2 + 12);
      const bColor =
        sk.branch === 'sorrow' ? PALETTE.violet : sk.branch === 'destruction' ? PALETTE.crimson : PALETTE.gold;
      doc.save();
      doc.rect(sx, y, colW2, rowH).fill(PALETTE.parchmentCard);
      doc.lineWidth(0.45).strokeColor(PALETTE.rule).rect(sx, y, colW2, rowH).stroke();
      doc.rect(sx, y, 2.5, rowH).fill(bColor);
      doc.restore();
      doc.font('SerifBold').fontSize(8.4).fillColor(PALETTE.ink);
      doc.text(`${sk.name}  (Tier ${sk.tier} · ${String(sk.branch).toUpperCase()})`, sx + 8, y + 5, {
        width: colW2 - 14,
        ellipsis: true,
        lineBreak: false,
      });
      doc.font('Serif').fontSize(7.5).fillColor(PALETTE.inkMuted);
      doc.text(sanitizeText(sk.description), sx + 8, y + 17, {
        width: colW2 - 14,
        height: 22,
        ellipsis: true,
      });
    });
    y += rowH + 5;
  }
  y += 10;

  // 2B. Demon Kings & The Sovereign
  drawSubHeading('The Sovereign & The Demon Kings', PALETTE.crimson);
  for (const dk of DEMON_KING_LORE) {
    doc.font('Serif').fontSize(9.0);
    const loreH = doc.heightOfString(sanitizeText(dk.lore), { width: CW - 134, lineGap: 2.0 });
    const metaH = 74;
    const combatH = doc.heightOfString(`Combat Note: ${sanitizeText(dk.combatNote)}`, { width: CW - 134 });
    const quoteH = doc.heightOfString(sanitizeText(dk.quote), { width: CW - 140 });
    const cardH = Math.max(150, 44 + metaH + loreH + combatH + quoteH + 22);
    ensureSpace(cardH + 12);

    doc.save();
    doc.rect(MX, y, CW, cardH).fill(PALETTE.parchmentCard);
    doc.lineWidth(0.7).strokeColor(PALETTE.rule).rect(MX, y, CW, cardH).stroke();
    doc.rect(MX, y, 4, cardH).fill(dk.accent || PALETTE.crimson);
    doc.restore();

    drawSafeImage(doc, dk.portraitSrc, MX + 12, y + 12, 98, 126, { border: dk.accent || PALETTE.gold });
    const tx = MX + 122;
    let ty = y + 12;

    doc.font('SansBold').fontSize(7.3).fillColor(PALETTE.crimson);
    doc.text(`${dk.kingdom.toUpperCase()}  ·  ${dk.status.toUpperCase()}`, tx, ty, {
      width: CW - 134,
      characterSpacing: 1.0,
    });
    ty += 11;

    doc.font('SerifBold').fontSize(14.5).fillColor(PALETTE.ink);
    doc.text(dk.name, tx, ty, { width: CW - 134 });
    ty = doc.y + 1;

    doc.font('SerifItalic').fontSize(9.3).fillColor(PALETTE.violet);
    doc.text(`${dk.title} — ${dk.domain}`, tx, ty, { width: CW - 134 });
    ty = doc.y + 6;

    // Compact metadata grid
    const metaLines = [
      `Origin: ${dk.origin}  |  Weapon: ${dk.signatureWeapon}`,
      `Temperament: ${dk.personality}`,
      `Betrayal Role: ${dk.betrayalRole}`,
      `Weakness: ${dk.weakness}`,
    ];
    doc.font('Sans').fontSize(7.6).fillColor(PALETTE.inkMuted);
    for (const ml of metaLines) {
      doc.text(ml, tx, ty, { width: CW - 134 });
      ty = doc.y + 2;
    }
    ty += 4;

    doc.font('Serif').fontSize(9.0).fillColor(PALETTE.ink);
    doc.text(sanitizeText(dk.lore), tx, ty, { width: CW - 134, lineGap: 2.0 });
    ty = doc.y + 5;

    doc.font('Sans').fontSize(7.8).fillColor(PALETTE.inkMuted);
    doc.text(`Combat Note: ${sanitizeText(dk.combatNote)}`, tx, ty, { width: CW - 134 });
    ty = doc.y + 5;

    doc.font('SerifItalic').fontSize(8.8).fillColor(PALETTE.violet);
    doc.text(sanitizeText(dk.quote), tx, ty, { width: CW - 134 });

    y += cardH + 12;
  }

  // 2C. Notable Regional Bosses, Wardens & Supporting Characters
  const notableBossIds = ['vaelor_the_betrayer', 'inquisitor_seraphine', 'warden_korrath'];
  const notableFromBestiary = BESTIARY_LORE.filter(
    (b: { id?: string; tier: string }) =>
      b.tier === 'Boss' && (!b.id || notableBossIds.includes(b.id) || !DEMON_KING_LORE.some((d: { id: string }) => d.id === b.id)),
  );
  const supportCharacters = [
    {
      name: 'Ash Guard Sentinel',
      title: 'Veteran Spear of Cinder Bastion',
      origin: 'Cinder Bastion · Courtyard & Ramparts',
      portrait: ASSETS.enemySovereignGuard,
      bio: 'One of the twenty loyal soldiers who survived the Night of Seven Knives inside the ruined vault. Marches under Lord Veydran’s banner alongside Ash Guard Battle Mages into every campaign across the seven demon kingdoms.',
    },
  ];

  drawSubHeading('Regional Wardens, Sub-Bosses & Supporting Forces', PALETTE.violet);
  for (const nb of notableFromBestiary) {
    ensureSpace(88);
    doc.save();
    doc.rect(MX, y, CW, 76).fill(PALETTE.parchmentCard);
    doc.lineWidth(0.55).strokeColor(PALETTE.rule).rect(MX, y, CW, 76).stroke();
    doc.restore();
    drawSafeImage(doc, nb.portraitSrc ?? ASSETS.enemyBoss, MX + 8, y + 8, 52, 60, { border: nb.accent || PALETTE.gold });
    const tx = MX + 70;
    doc.font('SerifBold').fontSize(11).fillColor(PALETTE.ink);
    doc.text(`${nb.name}  `, tx, y + 9, { continued: true, width: CW - 82 });
    doc.font('Sans').fontSize(7.8).fillColor(PALETTE.crimson).text(`· ${nb.title}`);
    doc.font('SansBold').fontSize(7.2).fillColor(PALETTE.inkSoft).text(`Region: ${nb.habitat}`, tx, y + 25);
    doc.font('Serif').fontSize(8.5).fillColor(PALETTE.inkMuted).text(sanitizeText(nb.description), tx, y + 36, {
      width: CW - 82,
      lineGap: 1.5,
      height: 36,
      ellipsis: true,
    });
    y += 84;
  }

  for (const sc of supportCharacters) {
    ensureSpace(88);
    doc.save();
    doc.rect(MX, y, CW, 76).fill(PALETTE.parchmentCard);
    doc.lineWidth(0.55).strokeColor(PALETTE.rule).rect(MX, y, CW, 76).stroke();
    doc.restore();
    drawSafeImage(doc, sc.portrait, MX + 8, y + 8, 52, 60, { border: PALETTE.gold });
    const tx = MX + 70;
    doc.font('SerifBold').fontSize(11).fillColor(PALETTE.ink).text(sc.name, tx, y + 9, { width: CW - 82 });
    doc.font('SansBold').fontSize(7.2).fillColor(PALETTE.violet).text(`${sc.title.toUpperCase()}  ·  ${sc.origin.toUpperCase()}`, tx, y + 24, { width: CW - 82 });
    doc.font('Serif').fontSize(8.6).fillColor(PALETTE.inkMuted).text(sc.bio, tx, y + 37, {
      width: CW - 82,
      lineGap: 1.6,
    });
    y += 84;
  }

  // =========================================================================
  // PART III: THE IMPERIAL CODEX (Kingdoms, Bestiary, Materials, Tactics)
  // =========================================================================
  drawPartDivider(
    'Part III',
    'The Imperial Codex',
    'The Seven Demon Kingdoms, the Imperial Campaign Atlas, the Complete Bestiary, Forge Materials & Resource Guide, and Army Doctrines.',
    ASSETS.codexEmpires,
    PALETTE.gold,
  );

  // 3A. Seven Demon Kingdoms
  drawSubHeading('The Seven Demon Kingdoms · Imperial Survey', PALETTE.gold);
  const kingdomImgByName: Record<string, string> = {
    'Kingdom of Sorrow': ASSETS.kingdomSorrow,
    'Kingdom of Wrath': ASSETS.kingdomWrath,
    'Kingdom of Ruin': ASSETS.kingdomRuin,
    'Kingdom of Dominion': ASSETS.kingdomDominion,
    'Kingdom of Pestilence': ASSETS.kingdomPestilence,
    'Kingdom of Abyss': ASSETS.kingdomAbyss,
    'Kingdom of Greed': ASSETS.kingdomGreed,
  };
  for (const k of KINGDOM_LORE) {
    ensureSpace(64);
    doc.save();
    doc.rect(MX, y, CW, 54).fill(PALETTE.parchmentCard);
    doc.lineWidth(0.55).strokeColor(PALETTE.rule).rect(MX, y, CW, 54).stroke();
    doc.restore();
    drawSafeImage(doc, kingdomImgByName[k.name] ?? ASSETS.codexEmpires, MX + 6, y + 6, 74, 42, { border: PALETTE.gold });
    doc.font('SerifBold').fontSize(11.5).fillColor(PALETTE.ink).text(k.name, MX + 90, y + 9, { width: CW - 102 });
    doc.font('SansBold').fontSize(7.4).fillColor(PALETTE.gold).text(`DOMAIN: ${k.domain.toUpperCase()}`, MX + 90, y + 25, { width: CW - 102 });
    doc.font('Serif').fontSize(9.0).fillColor(PALETTE.inkMuted).text(k.note, MX + 90, y + 36, { width: CW - 102 });
    y += 61;
  }

  // 3B. Campaign Regions Atlas
  drawSubHeading('Campaign Regions & Battlegrounds', PALETTE.crimson);
  for (const reg of REGIONS) {
    const drops = CRAFTING_MATERIALS.filter((m: { regions: string[] }) => m.regions.includes(reg.id)).map(
      (m: { name: string }) => m.name,
    );
    ensureSpace(68);
    doc.save();
    doc.rect(MX, y, CW, 58).fill(PALETTE.parchmentAlt);
    doc.lineWidth(0.5).strokeColor(PALETTE.rule).rect(MX, y, CW, 58).stroke();
    doc.restore();
    doc.font('SerifBold').fontSize(11).fillColor(PALETTE.ink);
    doc.text(`${reg.name}  `, MX + 10, y + 7, { continued: true });
    doc.font('SansBold').fontSize(7.5).fillColor(PALETTE.crimson).text(`·  REC. LV ${reg.recommendedLevel}  ·  ${reg.bossName}`);
    doc.font('Serif').fontSize(8.5).fillColor(PALETTE.inkMuted).text(sanitizeText(reg.lore), MX + 10, y + 23, {
      width: CW - 20,
      lineGap: 1.4,
      height: 20,
      ellipsis: true,
    });
    doc.font('Sans').fontSize(7.4).fillColor(PALETTE.violet).text(
      `Essence Reward: ${reg.essenceReward}  ·  Regional Forge Drops: ${drops.join(', ') || 'Standard Salvage'}`,
      MX + 10,
      y + 42,
      { width: CW - 20 },
    );
    y += 65;
  }

  // 3C. Complete Imperial Bestiary
  drawSubHeading(`The Imperial Bestiary · ${BESTIARY_LORE.length} Catalogued Foes`, PALETTE.violet);
  const enemyPortraitFallback: Record<string, string> = {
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

  for (const entry of BESTIARY_LORE) {
    ensureSpace(70);
    const tierColor =
      entry.tier === 'Boss'
        ? PALETTE.crimson
        : entry.tier === 'Elite'
        ? PALETTE.violet
        : entry.tier === 'Specialist'
        ? PALETTE.gold
        : PALETTE.inkSoft;
    doc.save();
    doc.rect(MX, y, CW, 62).fill(PALETTE.parchmentCard);
    doc.lineWidth(0.45).strokeColor(PALETTE.rule).rect(MX, y, CW, 62).stroke();
    doc.rect(MX, y, 2.5, 62).fill(tierColor);
    doc.restore();
    drawSafeImage(
      doc,
      entry.portraitSrc || enemyPortraitFallback[entry.kind] || ASSETS.enemyBoss,
      MX + 8,
      y + 6,
      42,
      50,
      { border: entry.accent || PALETTE.gold },
    );
    const tx = MX + 59;
    doc.font('SerifBold').fontSize(9.8).fillColor(PALETTE.ink).text(entry.name, tx, y + 6, { continued: true });
    doc.font('SansBold').fontSize(6.8).fillColor(tierColor).text(`   [${entry.tier.toUpperCase()}]  ·  ${entry.habitat}`);
    doc.font('SerifItalic').fontSize(7.7).fillColor(PALETTE.inkSoft).text(entry.title, tx, y + 18, { width: CW - 68 });
    doc.font('Serif').fontSize(7.9).fillColor(PALETTE.inkMuted).text(sanitizeText(entry.description), tx, y + 29, {
      width: CW - 68,
      height: 18,
      ellipsis: true,
    });
    doc.font('Sans').fontSize(7.2).fillColor(PALETTE.violet).text(`Tactic: ${sanitizeText(entry.tactic)}`, tx, y + 48, {
      width: CW - 68,
      ellipsis: true,
      lineBreak: false,
    });
    y += 67;
  }

  // 3D. Crafting Materials & Where to Find Them
  drawSubHeading(`Forge Materials & Resource Atlas · ${CRAFTING_MATERIALS.length} Resources`, PALETTE.gold);
  for (const mat of CRAFTING_MATERIALS) {
    ensureSpace(64);
    const regNames = mat.regions
      .map((rid: string) => REGIONS.find((r: { id: string; name: string }) => r.id === rid)?.name ?? rid)
      .join(', ');
    doc.save();
    doc.rect(MX, y, CW, 56).fill(PALETTE.parchmentCard);
    doc.lineWidth(0.5).strokeColor(PALETTE.rule).rect(MX, y, CW, 56).stroke();
    doc.rect(MX, y, 4, 56).fill(mat.accent || PALETTE.gold);
    doc.restore();
    doc.font('SerifBold').fontSize(10.5).fillColor(PALETTE.ink).text(mat.name, MX + 12, y + 7, { continued: true });
    doc.font('SansBold').fontSize(7.2).fillColor(PALETTE.gold).text(`   ·  ${mat.rarity.toUpperCase()}`);
    doc.font('Serif').fontSize(8.2).fillColor(PALETTE.inkMuted).text(sanitizeText(mat.description), MX + 12, y + 21, {
      width: CW - 24,
    });
    doc.font('Sans').fontSize(7.3).fillColor(PALETTE.inkSoft).text(
      `Regions: ${regNames}   |   Drops: ${mat.droppedBy.join(', ')}   |   Chests: ${mat.chestSources}`,
      MX + 12,
      y + 35,
      { width: CW - 24, lineGap: 1.2 },
    );
    y += 63;
  }

  // 3E. Royal Armory — Weapons of Cinder Bastion
  drawSubHeading(`The Royal Arsenal · ${WEAPONS.length} Relic Weapons`, PALETTE.violet);
  for (const wp of WEAPONS) {
    doc.font('Serif').fontSize(8.2);
    const descH = doc.heightOfString(sanitizeText(wp.description), { width: CW - 24, lineGap: 1.2 });
    const cardH = Math.max(48, 22 + descH + 18);
    ensureSpace(cardH + 6);
    doc.save();
    doc.rect(MX, y, CW, cardH).fill(PALETTE.parchmentCard);
    doc.lineWidth(0.5).strokeColor(PALETTE.rule).rect(MX, y, CW, cardH).stroke();
    doc.rect(MX, y, 3.5, cardH).fill(wp.colorHex || PALETTE.gold);
    doc.restore();
    doc.font('SerifBold').fontSize(10.5).fillColor(PALETTE.ink).text(wp.name, MX + 12, y + 6, { continued: true });
    doc.font('SansBold').fontSize(7.2).fillColor(PALETTE.violet).text(`   ·  ${wp.category.toUpperCase()}  ·  ${wp.style.toUpperCase()}`);
    doc.font('Serif').fontSize(8.2).fillColor(PALETTE.inkMuted).text(sanitizeText(wp.description), MX + 12, doc.y + 3, {
      width: CW - 24,
      lineGap: 1.2,
    });
    doc.font('Sans').fontSize(7.2).fillColor(PALETTE.inkSoft).text(
      `Power: ${wp.damageMult}x  |  Speed: ${wp.speedMult}x  |  Reach: ${wp.reach}m  |  Stagger: ${wp.staggerMult}x  |  Sorrow Gain: ${wp.sorrowGainMult}x`,
      MX + 12,
      doc.y + 4,
      { width: CW - 24 },
    );
    y += cardH + 6;
  }

  // 3F. Imperial Army Tactics
  drawSubHeading('Imperial Army Doctrines · Command Protocols', PALETTE.crimson);
  for (const tac of ARMY_TACTICS) {
    ensureSpace(46);
    doc.save();
    doc.rect(MX, y, CW, 38).fill(PALETTE.parchmentAlt);
    doc.lineWidth(0.45).strokeColor(PALETTE.rule).rect(MX, y, CW, 38).stroke();
    doc.restore();
    doc.font('SerifBold').fontSize(10).fillColor(PALETTE.ink).text(tac.name, MX + 10, y + 6, { continued: true });
    doc.font('SansBold').fontSize(7.2).fillColor(PALETTE.crimson).text(`   ·  ${(tac.tagline ?? tac.shortLabel ?? '').toUpperCase()}`);
    doc.font('Serif').fontSize(8.3).fillColor(PALETTE.inkMuted).text(
      sanitizeText(tac.description ?? tac.effect ?? ''),
      MX + 10,
      y + 20,
      { width: CW - 20, ellipsis: true, lineBreak: false },
    );
    y += 44;
  }

  // =========================================================================
  // PART IV: THE SIX ENDINGS & EPILOGUES
  // =========================================================================
  drawPartDivider(
    'Part IV',
    'The Six Endings',
    'Six divergent threads woven from mercy, tyranny, ruin, loyalty, and conquest across the Seven Demon Kingdoms.',
    ASSETS.endingSovereign,
    PALETTE.gold,
  );

  const endingImgMap: Record<string, string> = {
    absolute_sovereign: ASSETS.endingSovereign,
    end_of_all_things: ASSETS.endingEndOfAllThings,
    restored_kingdom: ASSETS.endingRestoredKingdom,
    ash_republic: ASSETS.endingCinderCovenant,
    eclipse_eternal: ASSETS.endingEclipseEternal,
    crimson_hegemone: ASSETS.endingCrimsonHegemony,
  };

  for (const end of ENDINGS) {
    const tx = MX + 170;
    const tw = CW - 184;
    doc.font('Serif').fontSize(8.8);
    const epH = doc.heightOfString(sanitizeText(end.epilogue), { width: tw, lineGap: 1.8 });
    doc.font('SansBold').fontSize(7.1);
    const pathH = doc.heightOfString(`PATH: ${sanitizeText(end.unlockHint)}`, { width: tw });
    const cardH = Math.max(118, 48 + epH + pathH + 18);
    ensureSpace(cardH + 10);

    doc.save();
    doc.rect(MX, y, CW, cardH).fill(PALETTE.parchmentCard);
    doc.lineWidth(0.75).strokeColor(PALETTE.rule).rect(MX, y, CW, cardH).stroke();
    doc.rect(MX, y, 4, cardH).fill(end.accent || PALETTE.gold);
    doc.restore();

    drawSafeImage(doc, endingImgMap[end.id] ?? ASSETS.endingSovereign, MX + 12, y + 12, 146, 92, {
      border: end.accent || PALETTE.gold,
    });
    doc.font('SansBold').fontSize(7.5).fillColor(PALETTE.crimson);
    doc.text(end.numeral.toUpperCase(), tx, y + 12, { width: tw, characterSpacing: 1.5 });
    doc.font('SerifBold').fontSize(14).fillColor(PALETTE.ink).text(end.title, tx, y + 23, { width: tw });
    doc.font('SerifItalic').fontSize(9.2).fillColor(PALETTE.violet).text(end.subtitle, tx, doc.y + 1, { width: tw });
    doc.font('Serif').fontSize(8.8).fillColor(PALETTE.inkMuted).text(sanitizeText(end.epilogue), tx, doc.y + 5, {
      width: tw,
      lineGap: 1.8,
    });
    doc.font('SansBold').fontSize(7.1).fillColor(PALETTE.gold).text(`PATH: ${sanitizeText(end.unlockHint)}`, tx, doc.y + 6, {
      width: tw,
    });
    y += cardH + 12;
  }

  // =========================================================================
  // PART V: STORY & DIALOGUE ARCHIVE
  // =========================================================================
  drawPartDivider(
    'Part V',
    'Story & Dialogue Archive',
    'Complete Imperial transcript of the Prologue, Fortress Court exchanges, Region Introductions, Boss Confrontations, and Victory Epilogues.',
    ASSETS.storyAct1AshenMarch,
    PALETTE.violet,
  );

  const renderSequence = (seq: any, headingOverride?: string) => {
    if (!seq || !Array.isArray(seq.lines) || seq.lines.length === 0) return;
    const title = headingOverride || seq.title || 'Imperial Record';
    drawSectionTitle(title, seq.subtitle);
    for (const line of seq.lines) {
      const speaker = sanitizeText(line.speaker || 'Narrator');
      const role = line.role ? ` (${sanitizeText(line.role)})` : '';
      const text = sanitizeText(line.text || '');
      doc.font('Serif').fontSize(8.8);
      const textH = doc.heightOfString(text, { width: CW - 18, lineGap: 1.8 });
      const choicesH =
        Array.isArray(line.choices) && line.choices.length > 0
          ? line.choices.reduce(
              (acc: number, ch: any) =>
                acc +
                doc.heightOfString(`• ${sanitizeText(ch.label)}${ch.response ? ` — “${sanitizeText(ch.response)}”` : ''}`, {
                  width: CW - 34,
                }) +
                2,
              6,
            )
          : 0;
      ensureSpace(16 + textH + choicesH + 6);
      doc.font('SansBold').fontSize(7.5).fillColor(PALETTE.crimson);
      doc.text(`${speaker.toUpperCase()}${role}`, MX + 4, y, { width: CW - 8 });
      y = doc.y + 1;
      doc.font('Serif').fontSize(8.7).fillColor(PALETTE.ink);
      doc.text(text, MX + 10, y, { width: CW - 18, lineGap: 1.8 });
      y = doc.y + 2;
      if (Array.isArray(line.choices) && line.choices.length > 0) {
        doc.font('SerifItalic').fontSize(8.0).fillColor(PALETTE.violet);
        for (const ch of line.choices) {
          const resp = ch.response ? ` — “${sanitizeText(ch.response)}”` : '';
          doc.text(`• ${sanitizeText(ch.label)}${resp}`, MX + 20, y, { width: CW - 34 });
          y = doc.y + 1.5;
        }
      }
      y += 5;
    }
    y += 6;
  };

  renderSequence(PROLOGUE_SEQUENCE, 'Prologue — The Night of Seven Knives');

  drawSubHeading('Bastion Court & Retainer Dialogues', PALETTE.gold);
  for (const [key, seq] of Object.entries(FORTRESS_DIALOGUES as Record<string, any>)) {
    renderSequence(seq, seq.title || key.replace(/_/g, ' ').toUpperCase());
  }

  drawSubHeading('Regional Campaign Introductions', PALETTE.crimson);
  for (const [rid, seq] of Object.entries(REGION_INTROS as Record<string, any>)) {
    const rName = REGIONS.find((r: { id: string; name: string }) => r.id === rid)?.name ?? rid;
    renderSequence(seq, `${rName} — Entry`);
  }

  drawSubHeading('Boss Confrontations & Defeat Transcripts', PALETTE.violet);
  for (const [rid, seq] of Object.entries(BOSS_DIALOGUES as Record<string, any>)) {
    const rName = REGIONS.find((r: { id: string; name: string }) => r.id === rid)?.name ?? rid;
    renderSequence(seq, `${rName} — Boss Confrontation`);
  }
  for (const [bk, seq] of Object.entries(BOSS_KEY_DIALOGUES as Record<string, any>)) {
    renderSequence(seq, `${bk.toUpperCase()} — Encounter`);
  }
  for (const [bk, seq] of Object.entries(BOSS_KEY_DEFEAT_DIALOGUES as Record<string, any>)) {
    renderSequence(seq, `${bk.toUpperCase()} — Final Words`);
  }
  for (const [rid, seq] of Object.entries(VICTORY_DIALOGUES as Record<string, any>)) {
    const rName = REGIONS.find((r: { id: string; name: string }) => r.id === rid)?.name ?? rid;
    renderSequence(seq, `${rName} — Victory Epilogue`);
  }
  if (ZONE_ENTRY_DIALOGUES) {
    drawSubHeading('Zone Entry Dispatches', PALETTE.gold);
    for (const [zk, seq] of Object.entries(ZONE_ENTRY_DIALOGUES as Record<string, any>)) {
      renderSequence(seq, seq?.title || zk.replace(/_/g, ' '));
    }
  }

  // =========================================================================
  // RENDER TABLE OF CONTENTS ON PAGE 2 + RUNNING HEADERS / FOOTERS ON ALL PAGES
  // =========================================================================
  const totalPages = doc.bufferedPageRange().count;

  // Populate TOC page (index 1)
  doc.switchToPage(tocPageIndex);
  doc.save();
  doc.font('SansBold').fontSize(8.5).fillColor(PALETTE.gold);
  doc.text('IMPERIAL ARCHIVES', MX, 82, { width: CW, align: 'center', characterSpacing: 3.0 });
  doc.font('SerifBold').fontSize(26).fillColor(PALETTE.ink);
  doc.text('Table of Contents', MX, 102, { width: CW, align: 'center' });
  doc.lineWidth(1.0).strokeColor(PALETTE.gold).moveTo(PAGE_W / 2 - 70, 140).lineTo(PAGE_W / 2 + 70, 140).stroke();

  let tocY = 178;
  for (const entry of tocEntries) {
    doc.save();
    doc.rect(MX, tocY, CW, 76).fill(PALETTE.parchmentCard);
    doc.lineWidth(0.6).strokeColor(PALETTE.rule).rect(MX, tocY, CW, 76).stroke();
    doc.rect(MX, tocY, 4, 76).fill(PALETTE.gold);
    doc.restore();

    doc.font('SansBold').fontSize(8).fillColor(PALETTE.crimson);
    doc.text(entry.num.toUpperCase(), MX + 18, tocY + 13, { characterSpacing: 1.8 });
    doc.font('SerifBold').fontSize(15).fillColor(PALETTE.ink);
    doc.text(entry.title, MX + 18, tocY + 26, { width: CW - 108 });
    doc.font('SerifItalic').fontSize(8.6).fillColor(PALETTE.inkMuted);
    doc.text(entry.subtitle, MX + 18, tocY + 47, { width: CW - 108, ellipsis: true, lineBreak: false });

    // Page number right badge
    doc.font('SerifBold').fontSize(18).fillColor(PALETTE.violet);
    doc.text(String(entry.page), MX + CW - 76, tocY + 23, { width: 58, align: 'right' });
    doc.font('Sans').fontSize(6.8).fillColor(PALETTE.inkSoft);
    doc.text('PAGE', MX + CW - 76, tocY + 47, { width: 58, align: 'right', characterSpacing: 1.2 });

    tocY += 92;
  }

  // Archive summary footer note on TOC page
  doc.font('SerifItalic').fontSize(9.5).fillColor(PALETTE.inkMuted);
  doc.text(
    `This volume compiles ${CHRONICLE_CHAPTERS.length} Chronicle chapters, ${RETAINERS.length} Royal Court retainers with branching skill trees, ${DEMON_KING_LORE.length} Demon King dossiers, ${BESTIARY_LORE.length} catalogued foes, ${CRAFTING_MATERIALS.length} forge resources, ${ENDINGS.length} campaign endings, and the complete dialogue archive (${totalPages} pages total).`,
    MX + 24,
    PAGE_H - 122,
    { width: CW - 48, align: 'center', lineGap: 3 },
  );
  doc.restore();

  // Add running headers & footers to every interior page (skip Cover = index 0 & full-bleed Part divider pages)
  const dividerPages = new Set(tocEntries.map((e) => e.page));
  for (let i = 1; i < totalPages; i++) {
    const pNum = i + 1;
    doc.switchToPage(i);
    if (!dividerPages.has(pNum)) {
      doc.save();
      doc.font('SansBold').fontSize(6.8).fillColor(PALETTE.inkSoft);
      doc.text((pageSectionMap.get(pNum) || 'Imperial Compendium').toUpperCase(), MX, 31, {
        width: CW / 2,
        characterSpacing: 1.2,
      });
      doc.font('SerifItalic').fontSize(7.5).fillColor(PALETTE.inkSoft);
      doc.text('Sovereign of Sorrow · Complete Compendium', MX + CW / 2, 30, {
        width: CW / 2,
        align: 'right',
      });
      doc.lineWidth(0.35).strokeColor(PALETTE.rule).moveTo(MX, 43).lineTo(MX + CW, 43).stroke();
      doc.restore();
    }
    doc.save();
    doc.lineWidth(0.35).strokeColor(PALETTE.rule).moveTo(MX, PAGE_H - 40).lineTo(MX + CW, PAGE_H - 40).stroke();
    doc.font('Serif').fontSize(8.2).fillColor(PALETTE.inkMuted);
    doc.text(`${pNum}  /  ${totalPages}`, MX, PAGE_H - 34, { width: CW, align: 'center' });
    doc.restore();
  }

  doc.end();
  const pdfBuffer = await finished;
  fs.writeFileSync(OUT_PUBLIC, pdfBuffer);

  console.log(
    `Generated PDF successfully: ${OUT_PUBLIC} (${(pdfBuffer.length / (1024 * 1024)).toFixed(2)} MB, ${totalPages} pages)`,
  );
}

main().catch((err) => {
  console.error('Failed to generate compendium PDF:', err);
  process.exit(1);
});
