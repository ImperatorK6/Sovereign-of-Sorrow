import {
  DerivedStats,
  EndingDef,
  PlayerSave,
  RegionDef,
  RegionId,
  RetainerDef,
  RetainerSkillNodeDef,
  SkillNodeDef,
  WeaponDef,
  WeaponId,
} from './types';

const assetPath = (file: string) => `${import.meta.env.BASE_URL}src/assets/images/${file}`;

export const ASSETS = {
  titleKeyArt: assetPath('title_key_art_1797956047882.jpg'),
  courtSanctuary: assetPath('court_sanctuary_1797956047898.jpg'),
  warMap: assetPath('region_war_map_1797956050028.jpg'),
  endingSovereign: assetPath('ending_sovereign_1797956050770.jpg'),
  portraitFirstKnight: assetPath('portrait_first_knight_1797995054675.jpg'),
  portraitGrandVizier: assetPath('portrait_grand_vizier_1797995055130.jpg'),
  portraitRoyalMagister: assetPath('portrait_royal_magister_1797995055518.jpg'),
  portraitBloodSteward: assetPath('portrait_blood_steward_1797996152857.jpg'),
  portraitRoyalHuntress: assetPath('portrait_royal_huntress_1797996151696.jpg'),
  portraitHighPriest: assetPath('portrait_high_priest_1797996153594.jpg'),
  portraitForsakenSovereign: assetPath('portrait_forsaken_sovereign_1798128569819.jpg'),
  kingdomSorrow: assetPath('kingdom_sorrow_1797996152670.jpg'),
  kingdomWrath: assetPath('kingdom_wrath_1797996152139.jpg'),
  kingdomRuin: assetPath('kingdom_ruin_1797996152911.jpg'),
  kingdomDominion: assetPath('kingdom_dominion_1797996180529.jpg'),
  kingdomPestilence: assetPath('kingdom_pestilence_1797996179167.jpg'),
  kingdomAbyss: assetPath('kingdom_abyss_1797996242854.jpg'),
  kingdomGreed: assetPath('kingdom_greed_1797996181377.jpg'),
  enemyThrall: assetPath('enemy_thrall_1797996271504.jpg'),
  enemyHound: assetPath('enemy_hound_1797996318119.jpg'),
  enemyInfantry: assetPath('enemy_infantry_1797996273645.jpg'),
  enemyArcher: assetPath('enemy_archer_1797996272213.jpg'),
  enemyExorcist: assetPath('enemy_exorcist_1797996273506.jpg'),
  portraitSeraphine: assetPath('portrait_inquisitor_seraphine_1798195273686.jpg'),
  enemyKnight: assetPath('enemy_knight_1797996182631.jpg'),
  enemyBerserker: assetPath('enemy_berserker_1797996273189.jpg'),
  enemyWarden: assetPath('enemy_warden_1797996186808.jpg'),
  enemyWraith: assetPath('enemy_wraith_1797996244574.jpg'),
  enemyGargoyle: assetPath('enemy_gargoyle_1797996244975.jpg'),
  enemyJuggernaut: assetPath('enemy_juggernaut_1797996273510.jpg'),
  enemyAssassin: assetPath('enemy_assassin_1797996243665.jpg'),
  enemyNecromancer: assetPath('enemy_necromancer_1797996244134.jpg'),
  enemyPyromancer: assetPath('enemy_pyromancer_1798128569936.jpg'),
  enemyExecutioner: assetPath('enemy_executioner_1798128569765.jpg'),
  enemyValkyrie: assetPath('enemy_valkyrie_1798128570852.jpg'),
  enemyBehemoth: assetPath('enemy_behemoth_1798128571209.jpg'),
  enemySporeStalker: assetPath('enemy_spore_stalker_1798128572565.jpg'),
  enemyPlagueBearer: assetPath('enemy_plague_bearer_1798128571462.jpg'),
  enemySlagBrute: assetPath('enemy_slag_brute_1798128590077.jpg'),
  enemyChainKnight: assetPath('enemy_chain_knight_1798128591145.jpg'),
  enemySubjugator: assetPath('enemy_subjugator_1798128594024.jpg'),
  enemyIronArbiter: assetPath('enemy_iron_arbiter_1798128592924.jpg'),
  enemyRotMonk: assetPath('enemy_rot_monk_1798128590449.jpg'),
  enemyPenitentTemplar: assetPath('enemy_penitent_templar_1798128589459.jpg'),
  enemyMirrorStalker: assetPath('enemy_mirror_stalker_1798128592915.jpg'),
  enemySovereignGuard: assetPath('enemy_sovereign_guard_1798128594148.jpg'),
  enemyImperialCantor: assetPath('enemy_imperial_cantor_1798128596610.jpg'),
  enemyAshMaggot: assetPath('enemy_ash_maggot_1798132161405.jpg'),
  enemyBriarMaw: assetPath('enemy_briar_maw_1798132161765.jpg'),
  enemyCinderScarab: assetPath('enemy_cinder_scarab_1798132161127.jpg'),
  enemyGildedColossus: assetPath('enemy_gilded_colossus_1798132162741.jpg'),
  enemySeraphMoth: assetPath('enemy_seraph_moth_1798132162974.jpg'),
  enemyVoidArachnid: assetPath('enemy_void_arachnid_1798132163227.jpg'),
  enemyImperialManticore: assetPath('enemy_imperial_manticore_1798132164139.jpg'),
  enemyBoss: assetPath('enemy_boss_1797996245871.jpg'),
  armoryShowcase: assetPath('armory_showcase_art_1797995056658.jpg'),
  skillsGrimoire: assetPath('skills_grimoire_art_1797995057798.jpg'),
  codexEmpires: assetPath('codex_empires_art_1797995057446.jpg'),
  kingMalakor: assetPath('king_malakor_1798014976942.jpg'),
  kingMorvath: assetPath('king_morvath_1798014978164.jpg'),
  kingAurex: assetPath('king_aurex_1798014979168.jpg'),
  kingVyra: assetPath('king_vyra_1798014977712.jpg'),
  kingNyxara: assetPath('king_nyxara_1798014981050.jpg'),
  kingMalthor: assetPath('king_malthor_1798014980098.jpg'),
  defeatAshenThrone: assetPath('defeat_ashen_throne_1798017652690.jpg'),
  defeatWeepingForest: assetPath('defeat_weeping_forest_1798017655005.jpg'),
  defeatCrimsonMarches: assetPath('defeat_crimson_marches_1798017655826.jpg'),
  defeatHollowDominion: assetPath('defeat_hollow_dominion_1798017655742.jpg'),
  defeatPaleKingdom: assetPath('defeat_pale_kingdom_1798017659000.jpg'),
  defeatObsidianDepths: assetPath('defeat_obsidian_depths_1798017656839.jpg'),
  dyingVaelor: assetPath('boss_dying_vaelor_1798018596573.jpg'),
  dyingKorrath: assetPath('boss_dying_korrath_1798018593635.jpg'),
  dyingMalakor: assetPath('boss_dying_malakor_1798018594327.jpg'),
  dyingAurex: assetPath('boss_dying_aurex_1798018594711.jpg'),
  dyingSeraphine: assetPath('boss_dying_seraphine_1798018595626.jpg'),
  dyingNyxara: assetPath('boss_dying_nyxara_1798018596204.jpg'),
  storyPrologueBetrayal: assetPath('story_prologue_betrayal_1798126801282.jpg'),
  storyAct1AshenMarch: assetPath('story_act1_ashen_march_1798126801087.jpg'),
  storyAct2IronwoodHunt: assetPath('story_act2_ironwood_hunt_1798126802213.jpg'),
  storyAct3CrimsonSiege: assetPath('story_act3_crimson_siege_1798126802097.jpg'),
  storyAct4DominionChains: assetPath('story_act4_dominion_chains_1798126802853.jpg'),
  storyAct5ObsidianMirror: assetPath('story_act5_obsidian_mirror_1798126803198.jpg'),
};

export const WEAPONS: WeaponDef[] = [
  {
    id: 'griefbringer',
    name: 'Griefbringer',
    category: 'Melee · Greatsword',
    style: 'Balanced dual-form authority',
    cost: 0,
    damageMult: 1.0,
    speedMult: 1.0,
    reach: 4.1,
    arcAngle: 2.0,
    sorrowGainMult: 1.0,
    staggerMult: 1.0,
    colorHex: '#5ec2d4',
    description:
      'Ancient ancestral greatsword bound to Sorrow and Destruction. Evolves with every fragment reclaimed.',
  },
  {
    id: 'ashfangs',
    name: 'Ashfangs',
    category: 'Melee · Dual Blades',
    style: 'Rapid combo & relentless mobility',
    cost: 160,
    damageMult: 0.82,
    speedMult: 1.48,
    reach: 3.1,
    arcAngle: 1.7,
    sorrowGainMult: 1.15,
    staggerMult: 0.72,
    colorHex: '#7ad8e8',
    description:
      'Twin curved blackened blades forged from fallen court iron. Built for dizzying chains and swift harvests.',
  },
  {
    id: 'ruinbreaker',
    name: 'Ruinbreaker',
    category: 'Melee · Great Axe',
    style: 'Armor-breaking stagger cleaves',
    cost: 280,
    damageMult: 1.28,
    speedMult: 0.84,
    reach: 4.0,
    arcAngle: 2.3,
    sorrowGainMult: 0.95,
    staggerMult: 1.55,
    colorHex: '#d64f3b',
    description:
      'Massive notched executioner axe that shatters shields and drives even Demon Lords to their knees.',
  },
  {
    id: 'mourning_edge',
    name: 'Mourning Edge',
    category: 'Melee · Scythe',
    style: 'Wide sweeps & rapid Sorrow gain',
    cost: 340,
    damageMult: 1.02,
    speedMult: 1.06,
    reach: 4.9,
    arcAngle: 2.65,
    sorrowGainMult: 1.45,
    staggerMult: 0.9,
    colorHex: '#8fa4ff',
    description:
      'Crescent reaper blade quenched in weeping obsidian wells. Harvests sorrow from entire ranks at once.',
  },
  {
    id: 'cataclysm_maul',
    name: 'Cataclysm Maul',
    category: 'Melee · Great Hammer',
    style: 'Shockwaves & brutal crowd control',
    cost: 420,
    damageMult: 1.45,
    speedMult: 0.74,
    reach: 3.9,
    arcAngle: 2.45,
    sorrowGainMult: 0.9,
    staggerMult: 1.8,
    colorHex: '#e85d38',
    description:
      'Monolithic iron hammer veined with volcanic slag. Every descent fractures stone and bone alike.',
  },
  {
    id: 'hollow_fists',
    name: 'Hollow Fists',
    category: 'Melee · Demonic Gauntlets',
    style: 'Close-range primordial brawling',
    cost: 480,
    damageMult: 0.96,
    speedMult: 1.42,
    reach: 2.8,
    arcAngle: 1.65,
    sorrowGainMult: 1.32,
    staggerMult: 1.25,
    colorHex: '#c8a86b',
    description:
      'Spiked articulated gauntlets that channel pure sovereign fury directly into every impact.',
  },
  {
    id: 'thronepiercer',
    name: 'Thronepiercer',
    category: 'Melee · Polearm',
    style: 'Long reach & sweeping control',
    cost: 560,
    damageMult: 1.15,
    speedMult: 0.98,
    reach: 5.4,
    arcAngle: 2.1,
    sorrowGainMult: 1.1,
    staggerMult: 1.18,
    colorHex: '#b470ff',
    description:
      'Royal war-glaive carried by the ancient guard before the betrayal. Outranges every spear in Hell.',
  },
  {
    id: 'soul_katana',
    name: 'Veilbreaker',
    category: 'Melee · Odachi Greatblade',
    style: 'Swift iaido arcs & lethal precision',
    cost: 380,
    damageMult: 1.08,
    speedMult: 1.36,
    reach: 4.5,
    arcAngle: 2.35,
    sorrowGainMult: 1.3,
    staggerMult: 0.95,
    colorHex: '#a38cff',
    description:
      'Moon-tempered obsidian katana that parts mist and plate alike in a single whisper of steel.',
  },
  {
    id: 'plague_halberd',
    name: 'Blightspire',
    category: 'Melee · War Halberd',
    style: 'Sweeping reach & blight siphon',
    cost: 440,
    damageMult: 1.18,
    speedMult: 0.96,
    reach: 5.2,
    arcAngle: 2.55,
    sorrowGainMult: 1.38,
    staggerMult: 1.28,
    colorHex: '#5ee0eb',
    description:
      'Beaked ironwood halberd steeped in cistern bile. Carves wide corridors through advancing squads.',
  },
  {
    id: 'chain_whip',
    name: 'Dominion Lash',
    category: 'Melee · Bladed Chain-Flail',
    style: 'Long whip arcs & heavy stagger',
    cost: 520,
    damageMult: 1.05,
    speedMult: 1.18,
    reach: 6.2,
    arcAngle: 2.95,
    sorrowGainMult: 1.26,
    staggerMult: 1.48,
    colorHex: '#e3bc68',
    description:
      'Articulated chain of gilded fetter-blades torn from Aurex’s vaults. Sweeps distant flanks in a flash.',
  },
  {
    id: 'eclipse_bow',
    name: 'Eclipse Longbow',
    category: 'Ranged · Greatbow',
    style: 'Twin eclipse arrows & volley shot',
    cost: 320,
    damageMult: 0.98,
    speedMult: 1.35,
    reach: 24.0,
    arcAngle: 0.8,
    sorrowGainMult: 1.22,
    staggerMult: 0.78,
    colorHex: '#b47bff',
    isRanged: true,
    rangedStyle: 'bow',
    projectileColor: 0xb47bff,
    projectileSpeed: 34,
    projectileCount: 1,
    description:
      'Curved horn bow strung with shadowlight. Light shots loose swift eclipse arrows; Heavy fires a piercing fan.',
  },
  {
    id: 'obsidian_arbalest',
    name: 'Siege Arbalest',
    category: 'Ranged · Heavy Crossbow',
    style: 'Armor-piercing bolts & spread burst',
    cost: 460,
    damageMult: 1.24,
    speedMult: 1.02,
    reach: 22.0,
    arcAngle: 0.9,
    sorrowGainMult: 0.98,
    staggerMult: 1.32,
    colorHex: '#f06238',
    isRanged: true,
    rangedStyle: 'crossbow',
    projectileColor: 0xff7b39,
    projectileSpeed: 38,
    projectileCount: 1,
    description:
      'Iron-limbed siege arbalest hurling superheated bolts that shatter shields from across the plaza.',
  },
  {
    id: 'abyssal_scepter',
    name: 'Void Scepter',
    category: 'Ranged · Arcane Staff',
    style: 'Homing sorrow orbs & astral burst',
    cost: 600,
    damageMult: 1.14,
    speedMult: 1.16,
    reach: 25.0,
    arcAngle: 1.0,
    sorrowGainMult: 1.5,
    staggerMult: 1.05,
    colorHex: '#8f6bff',
    isRanged: true,
    rangedStyle: 'staff',
    projectileColor: 0x9b70ff,
    projectileSpeed: 28,
    projectileCount: 2,
    description:
      'Primordial mirror-staff crowned with a fractured star. Channels twin amethyst orbs that track foes.',
  },
  {
    id: 'dusk_claymore',
    name: 'Duskrender',
    category: 'Melee · Flamberge Greatsword',
    style: 'Serrated wave arcs & wide cleaves',
    cost: 490,
    damageMult: 1.22,
    speedMult: 0.96,
    reach: 4.8,
    arcAngle: 2.55,
    sorrowGainMult: 1.24,
    staggerMult: 1.32,
    colorHex: '#d48cff',
    description:
      'Undulating dusk-forged flamberge that tears through armor and drags violet shadows behind every stroke.',
  },
  {
    id: 'cinder_cleaver',
    name: 'Pyre Cleaver',
    category: 'Melee · Volcanic Greatblade',
    style: 'Scorching heavy arcs & armor break',
    cost: 540,
    damageMult: 1.36,
    speedMult: 0.86,
    reach: 4.3,
    arcAngle: 2.35,
    sorrowGainMult: 1.04,
    staggerMult: 1.62,
    colorHex: '#ff642e',
    description:
      'Slab of quenched basalt edged with live embers from Malakor’s foundry. Crushes shields into ash.',
  },
  {
    id: 'seraph_rapier',
    name: 'Gilded Estoc',
    category: 'Melee · Duelist Rapier',
    style: 'Blistering speed & surgical precision',
    cost: 410,
    damageMult: 0.94,
    speedMult: 1.56,
    reach: 4.2,
    arcAngle: 1.55,
    sorrowGainMult: 1.35,
    staggerMult: 0.86,
    colorHex: '#f0d28d',
    description:
      'Slender gold-hilted duelist blade once borne by the Royal Guard. Punctures vitals faster than sight.',
  },
  {
    id: 'phantom_chakram',
    name: 'Moonring',
    category: 'Ranged · War Chakram',
    style: 'Twin crescent arcs & rapid returns',
    cost: 420,
    damageMult: 1.04,
    speedMult: 1.38,
    reach: 21.0,
    arcAngle: 1.1,
    sorrowGainMult: 1.32,
    staggerMult: 0.94,
    colorHex: '#63d6e8',
    isRanged: true,
    rangedStyle: 'chakram',
    projectileColor: 0x63d6e8,
    projectileSpeed: 31,
    projectileCount: 2,
    description:
      'Razor-edged silver ring bound with eclipse runes. Hurls twin spinning blades through advancing ranks.',
  },
  {
    id: 'ashen_handcannon',
    name: 'Ashen Culverin',
    category: 'Ranged · Handcannon',
    style: 'Heavy iron slugs & staggering blast',
    cost: 580,
    damageMult: 1.48,
    speedMult: 0.78,
    reach: 19.0,
    arcAngle: 0.95,
    sorrowGainMult: 0.92,
    staggerMult: 1.75,
    colorHex: '#ff8a3d',
    isRanged: true,
    rangedStyle: 'cannon',
    projectileColor: 0xff8a3d,
    projectileSpeed: 42,
    projectileCount: 1,
    description:
      'Gilded bronze siege pistol forged for royal executioners. Fires molten slugs that stagger even Demon Lords.',
  },
  {
    id: 'requiem_harp',
    name: 'Requiem Lyre',
    category: 'Ranged · War-Harp',
    style: 'Triple sorrow chords & spectral rain',
    cost: 640,
    damageMult: 0.96,
    speedMult: 1.18,
    reach: 26.0,
    arcAngle: 1.25,
    sorrowGainMult: 1.65,
    staggerMult: 0.98,
    colorHex: '#c48fff',
    isRanged: true,
    rangedStyle: 'harp',
    projectileColor: 0xc48fff,
    projectileSpeed: 29,
    projectileCount: 3,
    description:
      'Reliquary iron harp strung with weeping sinew. Every plucked chord sends a triad of spectral bolts singing forward.',
  },
  {
    id: 'iron_glaive',
    name: 'Ashwind Glaive',
    category: 'Melee · Crescent Glaive',
    style: 'Wide cavalry arcs & steady poise break',
    cost: 430,
    damageMult: 1.16,
    speedMult: 1.08,
    reach: 5.5,
    arcAngle: 2.5,
    sorrowGainMult: 1.2,
    staggerMult: 1.22,
    colorHex: '#7ad8e8',
    description:
      'Long-shafted crescent war-glaive balanced for sweeping charges across open viaducts and ruined squares.',
  },
  {
    id: 'eclipse_twinaxes',
    name: 'Sunder Twins',
    category: 'Melee · Twin War-Axes',
    style: 'Furious dual chops & high stagger',
    cost: 510,
    damageMult: 1.12,
    speedMult: 1.38,
    reach: 3.3,
    arcAngle: 2.0,
    sorrowGainMult: 1.14,
    staggerMult: 1.4,
    colorHex: '#e85d38',
    description:
      'Pair of notched obsidian hatchets carved to hack cleanly through heavy shields and berserker ribs.',
  },
  {
    id: 'starfall_lance',
    name: 'Starfall Lance',
    category: 'Melee · Imperial Lance',
    style: 'Extreme piercing thrust & royal reach',
    cost: 620,
    damageMult: 1.34,
    speedMult: 0.92,
    reach: 6.0,
    arcAngle: 1.45,
    sorrowGainMult: 1.12,
    staggerMult: 1.56,
    colorHex: '#f0d28d',
    description:
      'Spiral gilded jousting lance stolen from the Imperial Vanguard. Impales targets before they enter sword range.',
  },
  {
    id: 'blood_crossbow',
    name: 'Crimson Repeater',
    category: 'Ranged · Repeating Crossbow',
    style: 'Rapid triple-bolt volleys',
    cost: 520,
    damageMult: 0.88,
    speedMult: 1.44,
    reach: 23.0,
    arcAngle: 0.95,
    sorrowGainMult: 1.18,
    staggerMult: 0.9,
    colorHex: '#e6294b',
    isRanged: true,
    rangedStyle: 'repeater',
    projectileColor: 0xe6294b,
    projectileSpeed: 40,
    projectileCount: 3,
    description:
      'Clockwork ironwood repeater firing three lacquered crimson bolts in a whistling burst.',
  },
  {
    id: 'storm_orb',
    name: 'Tempest Sphere',
    category: 'Ranged · Storm Catalyst',
    style: 'Arcing storm bolts & chain shock',
    cost: 660,
    damageMult: 1.18,
    speedMult: 1.14,
    reach: 26.0,
    arcAngle: 1.2,
    sorrowGainMult: 1.56,
    staggerMult: 1.18,
    colorHex: '#68b4ff',
    isRanged: true,
    rangedStyle: 'orb',
    projectileColor: 0x68b4ff,
    projectileSpeed: 33,
    projectileCount: 2,
    description:
      'Floating iron astrolabe caging lightning stolen from the Abyss. Unleases twin crackling spheres on cast.',
  },
  {
    id: 'soul_flintlock',
    name: 'Weeper Pistols',
    category: 'Ranged · Twin Flintlocks',
    style: 'Dual quick-draw sorrow shots',
    cost: 550,
    damageMult: 1.1,
    speedMult: 1.42,
    reach: 20.0,
    arcAngle: 1.0,
    sorrowGainMult: 1.38,
    staggerMult: 1.12,
    colorHex: '#c8a86b',
    isRanged: true,
    rangedStyle: 'pistols',
    projectileColor: 0xe8c982,
    projectileSpeed: 44,
    projectileCount: 2,
    description:
      'Matched silver-inlaid dueling flintlocks chambered with compressed ash-essence for rapid twin volleys.',
  },
  {
    id: 'nightmare_claws',
    name: 'Nightmare Talons',
    category: 'Melee · Razor Claws',
    style: 'Savage multi-rend flurry & bleed sorrow',
    cost: 390,
    damageMult: 0.92,
    speedMult: 1.72,
    reach: 2.95,
    arcAngle: 1.85,
    sorrowGainMult: 1.48,
    staggerMult: 0.92,
    colorHex: '#f52855',
    description:
      'Articulated twin obsidian talons grafted across both forearms. Shreds armor in blistering predatory flurries.',
  },
  {
    id: 'seraph_fan',
    name: 'Eclipse Iron-Fan',
    category: 'Melee · War-Fan',
    style: 'Razor wind-arcs & agile poise',
    cost: 470,
    damageMult: 1.0,
    speedMult: 1.46,
    reach: 4.3,
    arcAngle: 2.75,
    sorrowGainMult: 1.44,
    staggerMult: 0.88,
    colorHex: '#d8b4ff',
    description:
      'Folding blackened steel war-fan tipped with silver crescents. Each snap slices a wide gale across flanking foes.',
  },
  {
    id: 'blight_censer',
    name: 'Weeping Censer',
    category: 'Melee · Flail Censer',
    style: 'Heavy swinging arcs & massive stagger',
    cost: 530,
    damageMult: 1.32,
    speedMult: 0.9,
    reach: 4.8,
    arcAngle: 2.6,
    sorrowGainMult: 1.25,
    staggerMult: 1.72,
    colorHex: '#5ec2d4',
    description:
      'Hollow bronze cathedral censer blazing with pale soul-incense, swung from a spiked iron chain to crush guards.',
  },
  {
    id: 'void_kusarigama',
    name: 'Mirror Kusarigama',
    category: 'Melee · Chain-Sickle',
    style: 'Dual-range whip & crescent reap',
    cost: 610,
    damageMult: 1.12,
    speedMult: 1.32,
    reach: 5.8,
    arcAngle: 2.9,
    sorrowGainMult: 1.52,
    staggerMult: 1.3,
    colorHex: '#9d7bff',
    description:
      'Curved abyssal sickle linked to a weighted obsidian plumb. Hooks distant enemies while reaping close ranks.',
  },
  {
    id: 'spine_greatbow',
    name: 'Ossein Greatbow',
    category: 'Ranged · Bone Greatbow',
    style: 'Colossal piercing rail-arrows',
    cost: 650,
    damageMult: 1.56,
    speedMult: 0.76,
    reach: 30.0,
    arcAngle: 0.75,
    sorrowGainMult: 1.12,
    staggerMult: 1.85,
    colorHex: '#e8d8b8',
    isRanged: true,
    rangedStyle: 'greatbow',
    projectileColor: 0xffe4b8,
    projectileSpeed: 48,
    projectileCount: 1,
    description:
      'Monumental dragon-rib greatbow anchored to the earth. Launches screaming bone lances that pierce winged beasts.',
  },
  {
    id: 'solar_javelin',
    name: 'Sunfall Javelins',
    category: 'Ranged · Winged Javelin',
    style: 'High-arcing radiant spears',
    cost: 590,
    damageMult: 1.28,
    speedMult: 1.12,
    reach: 27.0,
    arcAngle: 0.95,
    sorrowGainMult: 1.34,
    staggerMult: 1.4,
    colorHex: '#f5be58',
    isRanged: true,
    rangedStyle: 'javelin',
    projectileColor: 0xf5be58,
    projectileSpeed: 41,
    projectileCount: 1,
    description:
      'Quiver of forged gold-iron war javelins etched with eclipse runes. Built to skewer airborne Valkyries and Gargoyles.',
  },
  {
    id: 'blood_scythe',
    name: 'Sanguine Reaver',
    category: 'Melee · War-Scythe',
    style: 'Sweeping crimson harvest arcs',
    cost: 680,
    damageMult: 1.38,
    speedMult: 1.02,
    reach: 5.9,
    arcAngle: 3.1,
    sorrowGainMult: 1.56,
    staggerMult: 1.48,
    colorHex: '#e6294b',
    description:
      'Colossal executioner war-scythe forged from weeping iron. Reaps wide crescents of foes and drinks sorrow from every severed line.',
  },
  {
    id: 'iron_tonfa',
    name: 'Ashen Tonfas',
    category: 'Melee · Bladed Tonfas',
    style: 'Blistering twin guard-strikes',
    cost: 490,
    damageMult: 0.96,
    speedMult: 1.78,
    reach: 3.05,
    arcAngle: 1.9,
    sorrowGainMult: 1.42,
    staggerMult: 1.25,
    colorHex: '#d4b274',
    description:
      'Twin reinforced forearm steel tonfas edged with razor flanges. Rapidly batters poise while keeping the wielder tightly guarded.',
  },
  {
    id: 'eclipse_trident',
    name: 'Abyssal Trident',
    category: 'Melee · Three-Prong Trident',
    style: 'Long lunging triple-impale thrusts',
    cost: 640,
    damageMult: 1.32,
    speedMult: 1.18,
    reach: 5.75,
    arcAngle: 1.25,
    sorrowGainMult: 1.38,
    staggerMult: 1.52,
    colorHex: '#5ee0eb',
    description:
      'Ceremonial black-tide trident barbed for holding demons at bay. Fires forward with unstoppable piercing force.',
  },
  {
    id: 'cinder_brazier',
    name: 'Blight Brazier',
    category: 'Ranged · Ember Launcher',
    style: 'Scorching cone of molten bolts',
    cost: 720,
    damageMult: 1.06,
    speedMult: 1.48,
    reach: 19.5,
    arcAngle: 1.4,
    sorrowGainMult: 1.45,
    staggerMult: 1.1,
    colorHex: '#ff6a24',
    isRanged: true,
    rangedStyle: 'flamethrower',
    projectileColor: 0xff6a24,
    projectileSpeed: 29,
    projectileCount: 4,
    description:
      'Caged furnace gauntlet that hurls tight fans of white-hot brimstone embers, incinerating packs and swooping flyers alike.',
  },
  {
    id: 'astral_blades',
    name: 'Astral Sawblades',
    category: 'Ranged · Twin Chakrams',
    style: 'Fast piercing spinning rings',
    cost: 760,
    damageMult: 1.22,
    speedMult: 1.56,
    reach: 26.5,
    arcAngle: 1.2,
    sorrowGainMult: 1.58,
    staggerMult: 1.22,
    colorHex: '#b47bff',
    isRanged: true,
    rangedStyle: 'twinblades',
    projectileColor: 0xc292ff,
    projectileSpeed: 42,
    projectileCount: 2,
    description:
      'Pair of levitating moon-iron ring blades etched in violet runes. Slices clean through armored lines and returns with stolen sorrow.',
  },
  {
    id: 'thorn_whip',
    name: 'Briar Lash',
    category: 'Melee · Living Vine-Whip',
    style: 'Wide thorny pull-lashes & poison sorrow',
    cost: 620,
    damageMult: 1.08,
    speedMult: 1.38,
    reach: 6.4,
    arcAngle: 2.95,
    sorrowGainMult: 1.54,
    staggerMult: 1.24,
    colorHex: '#52e0a8',
    description:
      'Braided serpent-vine ripped from the Weeping Forest’s carnivorous roots, studded with weeping teal thorns that snag and tear flesh from afar.',
  },
  {
    id: 'grave_anchor',
    name: 'Abyssal Anchor',
    category: 'Melee · Colossal Sea-Anchor',
    style: 'Earth-shattering fluked drop slams',
    cost: 790,
    damageMult: 1.58,
    speedMult: 0.78,
    reach: 5.5,
    arcAngle: 2.55,
    sorrowGainMult: 1.18,
    staggerMult: 2.05,
    colorHex: '#7fa8c9',
    description:
      'Barnacled dreadnought anchor dragged up from the drowned vaults of Hell. Every downward fluke slam caves in stone shields and skulls.',
  },
  {
    id: 'eclipse_halberd',
    name: 'Eclipse Crescent',
    category: 'Melee · Solar Halberd',
    style: 'Radiant sweeping crescent & lance thrusts',
    cost: 820,
    damageMult: 1.44,
    speedMult: 1.1,
    reach: 6.0,
    arcAngle: 2.65,
    sorrowGainMult: 1.36,
    staggerMult: 1.62,
    colorHex: '#ffbe4a',
    description:
      'Gilded imperial pole-axe forged around a blazing sun-ring crescent. Combines wide execution sweeps with blistering forward armor thrusts.',
  },
  {
    id: 'bone_shotgun',
    name: 'Ossein Blunderbuss',
    category: 'Ranged · Marrow Scattergun',
    style: 'Wide bone-shrapnel blast cone',
    cost: 740,
    damageMult: 1.28,
    speedMult: 1.05,
    reach: 16.5,
    arcAngle: 1.55,
    sorrowGainMult: 1.32,
    staggerMult: 1.68,
    colorHex: '#e6d8c0',
    isRanged: true,
    rangedStyle: 'shotgun',
    projectileColor: 0xf0e0c0,
    projectileSpeed: 36,
    projectileCount: 6,
    description:
      'Flared dragon-skull blunderbuss crammed with razor marrow shards. Unloads a thunderous point-blank scatterblast that shreds charging beasts.',
  },
  {
    id: 'soul_lance_rail',
    name: 'Voidpiercer Lance',
    category: 'Ranged · Astral Railgun',
    style: 'Supersonic piercing violet beam',
    cost: 880,
    damageMult: 1.62,
    speedMult: 0.92,
    reach: 34.0,
    arcAngle: 0.7,
    sorrowGainMult: 1.46,
    staggerMult: 1.9,
    colorHex: '#c26eff',
    isRanged: true,
    rangedStyle: 'railgun',
    projectileColor: 0xc878ff,
    projectileSpeed: 64,
    projectileCount: 1,
    description:
      'Floating obsidian mirror-lance housing a trapped star core. Discharges an instant amethyst beam that cleaves cleanly through entire phalanxes.',
  },
  {
    id: 'ribcage_flail',
    name: 'Ossuary Pendulum',
    category: 'Melee · Living Bone Flail',
    style: 'Sweeping screaming-skull chain flail',
    cost: 760,
    damageMult: 1.44,
    speedMult: 0.96,
    reach: 6.2,
    arcAngle: 2.35,
    sorrowGainMult: 1.28,
    staggerMult: 1.65,
    colorHex: '#e6dcc5',
    description:
      'Articulated spinal column chained to a hollow screaming skull filled with boiling marrow. Whirls in wide, bone-shattering arcs that stagger shields.',
  },
  {
    id: 'clockwork_saw',
    name: 'Chrono-Shredder',
    category: 'Melee · Mechanical Ripper',
    style: 'Buzzing brass gear-saw grind',
    cost: 840,
    damageMult: 1.38,
    speedMult: 1.28,
    reach: 4.4,
    arcAngle: 1.5,
    sorrowGainMult: 1.22,
    staggerMult: 1.35,
    colorHex: '#f0b84c',
    description:
      'Blasphemous clocktower escapement forged into a roaring serrated wheel. Bites into armor plating with screeching brass sparks and relentless bleed.',
  },
  {
    id: 'parasite_symbiote',
    name: 'Abyssal Tendril',
    category: 'Melee · Living Tentacle Blade',
    style: 'Writhing eye-studded flesh lash',
    cost: 920,
    damageMult: 1.34,
    speedMult: 1.32,
    reach: 5.8,
    arcAngle: 2.1,
    sorrowGainMult: 1.52,
    staggerMult: 1.15,
    colorHex: '#d94c8e',
    description:
      'A severed leviathan nerve grafted to your gauntlet, blinking dozens of glowing eyes as it lashes across the arena and drinks life from wounds.',
  },
  {
    id: 'organ_pipe_cannon',
    name: 'Cathedral Dirge',
    category: 'Ranged · Acoustic Relic',
    style: 'Resonant sonic chord shock-rings',
    cost: 940,
    damageMult: 1.48,
    speedMult: 0.9,
    reach: 26.0,
    arcAngle: 1.2,
    sorrowGainMult: 1.44,
    staggerMult: 1.75,
    colorHex: '#d4af5f',
    isRanged: true,
    rangedStyle: 'organ',
    projectileColor: 0xf5cc68,
    projectileSpeed: 28,
    projectileCount: 3,
    description:
      'Shoulder-mounted brass cathedral organ pipes tuned to a cursed funeral hymn. Blasts thunderous sonic rings that rattle bones and shatter poise.',
  },
  {
    id: 'prism_kaleidoscope',
    name: 'Shattered Oculus',
    category: 'Ranged · Arcane Mirror',
    style: 'Refracted prismatic void shard volley',
    cost: 980,
    damageMult: 1.42,
    speedMult: 1.12,
    reach: 30.0,
    arcAngle: 1.0,
    sorrowGainMult: 1.58,
    staggerMult: 1.12,
    colorHex: '#6ef0ff',
    isRanged: true,
    rangedStyle: 'prism',
    projectileColor: 0x7ef2ff,
    projectileSpeed: 42,
    projectileCount: 5,
    description:
      'Spinning brass astrolabe framing a fractured glass eye. Splits sorrow into five dazzling prismatic shards that fan across airborne and grounded foes.',
  },
  {
    id: 'swarm_urn',
    name: 'Locust Ossuary',
    category: 'Ranged · Cursed Reliquary',
    style: 'Homing bone-moth plague swarm',
    cost: 960,
    damageMult: 1.26,
    speedMult: 1.18,
    reach: 28.0,
    arcAngle: 1.4,
    sorrowGainMult: 1.62,
    staggerMult: 1.05,
    colorHex: '#84f0a8',
    isRanged: true,
    rangedStyle: 'swarm',
    projectileColor: 0x76ffaa,
    projectileSpeed: 26,
    projectileCount: 6,
    description:
      'Sealed funeral urn weeping luminous jade smoke. Uncorks violent clouds of starved spectral bone-moths that twist outward to devour living flesh.',
  },
  {
    id: 'astral_spellsword',
    name: 'Starlight Spellsword',
    category: 'Ranged · Spellsword Blade',
    style: 'Crescent arcane blade-waves & sweeping slashes',
    cost: 1080,
    damageMult: 1.38,
    speedMult: 1.12,
    reach: 30.0,
    arcAngle: 1.5,
    sorrowGainMult: 1.52,
    staggerMult: 1.24,
    colorHex: '#66d9ff',
    isRanged: true,
    rangedStyle: 'spellsword',
    projectileColor: 0x5ce1ff,
    projectileSpeed: 40,
    projectileCount: 1,
    description:
      'Forged from fallen moonlight and blackened silver. Every draw carves the air into soaring crescent arcs of astral steel that bisect distant foes.',
  },
  {
    id: 'sovereign_arsenal',
    name: 'Gate of Ash',
    category: 'Ranged · Summoned Swords',
    style: 'Floating greatsword array launched toward foes',
    cost: 1240,
    damageMult: 1.44,
    speedMult: 1.08,
    reach: 34.0,
    arcAngle: 1.8,
    sorrowGainMult: 1.65,
    staggerMult: 1.36,
    colorHex: '#ffcf6b',
    isRanged: true,
    rangedStyle: 'summon_swords',
    projectileColor: 0xffd268,
    projectileSpeed: 44,
    projectileCount: 3,
    description:
      'A floating crown of golden-etched phantom greatswords hovering behind the Sovereign. At a thought they streak outward to impale locked enemies from every angle.',
  },
  {
    id: 'eclipse_bladeswarm',
    name: 'Eclipse Volley',
    category: 'Ranged · Phantom Claymores',
    style: 'Rapid homing barrage of cursed flying swords',
    cost: 1320,
    damageMult: 1.48,
    speedMult: 1.24,
    reach: 32.0,
    arcAngle: 1.9,
    sorrowGainMult: 1.72,
    staggerMult: 1.22,
    colorHex: '#d96bff',
    isRanged: true,
    rangedStyle: 'summon_swords',
    projectileColor: 0xd96bff,
    projectileSpeed: 48,
    projectileCount: 4,
    description:
      'Twin void-runed scabbards suspended in perpetual orbit. Summons merciless volleys of spinning obsidian blades that curve relentlessly toward airborne and grounded prey.',
  },
  {
    id: 'tarot_of_ash',
    name: 'Crimson Tarot',
    category: 'Ranged · Throwing Cards',
    style: 'Razor-edged spinning tarot fan arcs',
    cost: 680,
    damageMult: 1.24,
    speedMult: 1.38,
    reach: 28.0,
    arcAngle: 1.5,
    sorrowGainMult: 1.48,
    staggerMult: 0.96,
    colorHex: '#ff3b5c',
    isRanged: true,
    rangedStyle: 'cards',
    projectileColor: 0xff3b5c,
    projectileSpeed: 42,
    projectileCount: 3,
    rmbName: 'Fate Draw',
    rmbDescription: 'Deals a razor-sharp 7-card destiny fan that pierces lines of enemies and ignites a crimson sigil where the spread converges.',
    description:
      'A royal deck of gilded iron tarot blades steeped in blood-ink. Flicks spinning triple arcs across the battlefield to bleed and scorch entire formations.',
    longDescription:
      'Forged for the Sovereign’s court astrologer on the night the seven kings broke their oath, each card in the Crimson Tarot bears a blood-etched omen pressed from hammered razor-iron. A snap of the wrist sends three blazing cards spinning horizontally like miniature guillotines, capable of slicing straight through armored ranks before triggering bleeding gashes. Drawing the full spread on Right-Click deals seven cursed arcana at once in an expanding fan of ruby embers.',
  },
  {
    id: 'phantom_deck',
    name: 'Void Arcana Deck',
    category: 'Ranged · Cursed Cards',
    style: 'Homing occult shadow card volleys',
    cost: 960,
    damageMult: 1.32,
    speedMult: 1.32,
    reach: 31.0,
    arcAngle: 1.65,
    sorrowGainMult: 1.62,
    staggerMult: 1.08,
    colorHex: '#c46bff',
    isRanged: true,
    rangedStyle: 'cards',
    projectileColor: 0xc46bff,
    projectileSpeed: 39,
    projectileCount: 3,
    rmbName: 'Royal Flush',
    rmbDescription: 'Launches an orbiting vortex of 10 homing void cards that spiral outward, curving relentlessly toward airborne and retreating foes.',
    description:
      'Black-edged cards painted with hollow crowns and weeping moons. Every card curves through the air toward nearby souls, draining essence and slowing their stride.',
    longDescription:
      'Bound in moth-eaten velvet silk and sealed beneath three silver pins, the Void Arcana Deck refuses to stay stacked inside its case. Every dealt card hovers for a heartbeat, fixes its painted eyes upon the nearest beating heart, and whips along curved trajectories to pierce shields and curse flesh with violet sorrow. Unleashing Royal Flush spirals ten sovereign arcana outward in a relentless storm.',
  },
  {
    id: 'gilded_kunai_fan',
    name: 'Starlight Kunai',
    category: 'Ranged · Throwing Knives',
    style: 'Blistering rapid triple dagger throws',
    cost: 620,
    damageMult: 1.18,
    speedMult: 1.48,
    reach: 26.0,
    arcAngle: 1.4,
    sorrowGainMult: 1.36,
    staggerMult: 0.92,
    colorHex: '#9ef0e8',
    isRanged: true,
    rangedStyle: 'twinblades',
    projectileColor: 0x9ef0e8,
    projectileSpeed: 48,
    projectileCount: 3,
    rmbName: 'Blade Tempest',
    rmbDescription: 'Spins mid-step to fling a blistering 360° ring of wind-charged kunai that slice surrounding enemies with elevated critical strike chance.',
    description:
      'Feather-light ringed throwing blades tempered in gale-wind silver. Rapid bursts shred advancing packs and carve high-crit openings in boss armor.',
    longDescription:
      'Carried by the silent couriers of the Pale Kingdom, these hollow-ringed kunai scream like torn silk as they cross the courtyard. Their extreme throwing cadence turns the Sovereign into a blur of silver steel, stacking devastating critical strikes before foes can raise their halberds. Triggering Blade Tempest whips a gale-charged ring of knives in every direction.',
  },
  {
    id: 'requiem_warbell',
    name: 'Requiem War-Bell',
    category: 'Melee · Sacred Greatbell',
    style: 'Heavy resonance slams & golden shockwaves',
    cost: 880,
    damageMult: 1.46,
    speedMult: 0.88,
    reach: 4.5,
    arcAngle: 2.0,
    sorrowGainMult: 1.28,
    staggerMult: 1.72,
    colorHex: '#f5be58',
    rmbName: 'Last Toll',
    rmbDescription: 'Slams the bell lip into the stone floor, unleashing a colossal golden shockwave ring that shatters enemy poise and calls down radiant smite.',
    description:
      'A colossal fractured cathedral bell mounted to a bronze war-haft. Every crushing blow rings with blinding golden shockwaves that crack poise and smite the wicked.',
    longDescription:
      'Prized down from the shattered belfry of the Imperial Citadel after its chime cracked the marble pillars below, this immense bronze bell tolls with punishing weight. Swings arrive with thunderous resonance that shakes armor plates loose and exposes even armored colossi for swift execution. Calling the Last Toll fractures the floor beneath you in an overwhelming golden peal.',
  },
  {
    id: 'astral_grimoire',
    name: 'Tome of Ruin',
    category: 'Ranged · Spellbook',
    style: 'Floating runic bolts & lightning judgments',
    cost: 1020,
    damageMult: 1.34,
    speedMult: 1.2,
    reach: 32.0,
    arcAngle: 1.7,
    sorrowGainMult: 1.7,
    staggerMult: 1.18,
    colorHex: '#ffe066',
    isRanged: true,
    rangedStyle: 'prism',
    projectileColor: 0xffe066,
    projectileSpeed: 46,
    projectileCount: 2,
    rmbName: 'Forbidden Chapter',
    rmbDescription: 'Snaps the iron clasps open to rain crackling golden lightning pillars directly upon the aimed or locked target cluster.',
    description:
      'Chained obsidian codex that hovers open before the Sovereign. Turns its own gilded pages to fire piercing prismatic lightning arcs that shock and stun.',
    longDescription:
      'Only three chapters of the Tome of Ruin remain legible; the rest were burned to silence the thunder trapped inside its vellum. Held aloft by magnetic brass chains, it casts twin arcs of blinding lightning at every flick of the wrist, disrupting enemy casts and cracking shields. Right-Click tears open the Forbidden Chapter to call down judgment bolts where you aim.',
  },
  {
    id: 'mirror_parasol',
    name: 'Shattered Parasol',
    category: 'Melee · Blade-Umbrella',
    style: 'Acrobatic spinning frost-edge canopy cuts',
    cost: 760,
    damageMult: 1.22,
    speedMult: 1.32,
    reach: 4.1,
    arcAngle: 1.9,
    sorrowGainMult: 1.42,
    staggerMult: 1.14,
    colorHex: '#7fd8ff',
    rmbName: 'Silver Petal',
    rmbDescription: 'Whirls the bladed canopy into a freezing cyclone, slicing close-range foes, dragging minor enemies inward, and slowing survivors.',
    description:
      'Aristocratic dark-lace parasol ribbed with razor-edged frost silver. Blends graceful spinning slashes with sudden chilling thrusts.',
    longDescription:
      'Once held above the Pale Empress as she walked through ash storms, the Shattered Parasol conceals twelve honed icicle-steel ribs inside its silk canopy. Its rapid twirling combos cut wide graceful arcs while coating blades and armor in biting rime. Invoking Silver Petal whips the canopy into a tight freezing cyclone that draws attackers straight into its teeth.',
  },
  {
    id: 'chain_chakram_twin',
    name: 'Twin Eclipse Rings',
    category: 'Ranged · Boomerang Rings',
    style: 'Dual spinning fire-edged boomerang discs',
    cost: 1120,
    damageMult: 1.36,
    speedMult: 1.34,
    reach: 28.0,
    arcAngle: 1.75,
    sorrowGainMult: 1.5,
    staggerMult: 1.22,
    colorHex: '#ff7a24',
    isRanged: true,
    rangedStyle: 'chakram',
    projectileColor: 0xff7a24,
    projectileSpeed: 34,
    projectileCount: 2,
    rmbName: 'Orbit Rend',
    rmbDescription: 'Hurls twin solar-rimmed rings on a sweeping dual arc that scorch enemies on the way out and tear through them a second time on return.',
    description:
      'Paired obsidian-and-gold throwing chakrams rimmed with molten teeth. Spin violently through crowds, ignite flesh, and boomerang straight back to your hands.',
    longDescription:
      'Engineered in the iron foundry of the Crimson Marches, these twin ring-blades lock together into a glowing eclipse until flung. Each throw leaves your grasp completely, whirling at blistering speed to slice through ranks twice—first as they streak outward trailing embers, and again as they curve straight back into your palm. Orbit Rend widens their blazing return arc across the arena.',
  },
  {
    id: 'executioner_halberd',
    name: 'Oathbreaker Poleaxe',
    category: 'Melee · Royal Halberd',
    style: 'Long lunging cleaves & high-bleed sweeps',
    cost: 820,
    damageMult: 1.42,
    speedMult: 1.06,
    reach: 5.2,
    arcAngle: 1.65,
    sorrowGainMult: 1.24,
    staggerMult: 1.5,
    colorHex: '#d92638',
    rmbName: 'Guillotine Arc',
    rmbDescription: 'Vaults forward into a vicious overhead poleaxe drop, cleaving a wide crimson crescent wave that breaks guards and causes heavy bleeding.',
    description:
      'Towering spiked executioner halberd balanced for relentless forward momentum. Wide lunging sweeps keep packs bleeding and open bosses to devastating finishers.',
    longDescription:
      'Issued to the royal headsmen tasked with striking down traitorous dukes, the Oathbreaker Poleaxe marries the crushing hook of a heavy axe with the reach of a cavalry spear. Its balanced counterweight lets the Sovereign chain rapid sweeping arcs without losing momentum, carving deep arterial wounds into every target. Guillotine Arc drops its gilded edge cleanly through raised shields.',
  },
];

export const RETAINERS: RetainerDef[] = [
  {
    id: 'first_knight',
    title: 'First Knight',
    name: 'Lord Veydran',
    role: 'Military command & combat doctrine',
    upgradeLabel: 'Train Vanguard',
    maxRank: 5,
    baseCost: 80,
    costScale: 1.65,
    effectPerRank: '+8% attack damage & +10% stagger force',
    briefings: [
      'Our banners are ashes, Sire, yet twenty loyal spears still guard this vault. Strike The Ashen Throne first.',
      'The traitor garrison broke before your blade. The royal guard marches anew beneath Griefbringer.',
      'Malakor respects only carnage. Break his poise with Destruction strikes before he enters a frenzy.',
      'Imperial knights fight in locked phalanx. Sweep wide, dodge the crimson telegraph, then execute.',
      'Every banner of Hell now trembles when your horn sounds. The Citadel awaits your sentence.',
    ],
  },
  {
    id: 'grand_vizier',
    title: 'Grand Vizier',
    name: 'Malveris',
    role: 'Political intelligence & war strategy',
    upgradeLabel: 'Expand Spy Network',
    maxRank: 5,
    baseCost: 90,
    costScale: 1.7,
    effectPerRank: '+12% Essence harvested & bonus war spoils',
    briefings: [
      'They conspired to leave you nothing—because they feared the throne could never hold two primordials.',
      'Documents recovered from the Ashen keeps bear the wax seal of Dominion and the Imperial Court.',
      'Ruin and Pestilence watch from the shadows, waiting to devour whichever side bleeds first.',
      'Your silence deceived six kingdoms for a century. Now even the Emperor recalls your true name.',
      'Claim the imperial crown, shatter it, or wall off our restored realm. Whatever you decree, I record.',
    ],
  },
  {
    id: 'royal_magister',
    title: 'Royal Magister',
    name: 'Serepha',
    role: 'Sorrow & Destruction research',
    upgradeLabel: 'Refine Arcana',
    maxRank: 5,
    baseCost: 100,
    costScale: 1.7,
    effectPerRank: '+12 max Sorrow & -6% Destruction cost',
    briefings: [
      'Sorrow feeds Destruction. Harvest fallen remnants with V to awaken Griefbringer’s fuller edge.',
      'The dual authority is not merely infernal sorcery. It predates the Demon Emperor himself.',
      'When your Sorrow reservoir fills, invoke The Mourning Apocalypse to shatter all mortal limits.',
      'The Pale Kingdom’s exorcists cast hollow light—dodge perpendicular and sever their staves.',
      'The Emperor sealed half your soul behind fear and slander. Tonight those seals burn away.',
    ],
  },
  {
    id: 'blood_steward',
    title: 'Blood Steward',
    name: 'Orvath',
    role: 'Treasury, rations & war supplies',
    upgradeLabel: 'Stockpile Draughts',
    maxRank: 5,
    baseCost: 85,
    costScale: 1.65,
    effectPerRank: '+1 Blood Flask (at ranks 1, 3, 5) & stronger healing',
    briefings: [
      'Vaults run thin, Majesty, though crimson iron and ash-salt still remain for your campaign.',
      'Reclaimed supply roads now feed the sanctuary. Forges burn again beneath the Ashen Throne.',
      'Each fallen fortress pays tribute in Essence and tempered steel. Your armory grows formidable.',
      'Our granaries and foundries withstand siege. The royal court will not starve during the Imperial War.',
      'All treasuries of the seven kingdoms stand ready to kneel before our ledgers.',
    ],
  },
  {
    id: 'royal_huntress',
    title: 'Royal Huntress',
    name: 'Kaelith',
    role: 'Reconnaissance & weakness analysis',
    upgradeLabel: 'Mark Targets',
    maxRank: 5,
    baseCost: 90,
    costScale: 1.65,
    effectPerRank: '+5% critical strike chance & +5% move speed',
    briefings: [
      'Sentries in the Weeping Forest carry exorcist lamps. Watch their wind-up glow before striking.',
      'Berserkers of Wrath commit blindly to every leap. One sidestep exposes their unarmored backs.',
      'I tracked the Hollow Dominion’s chains to subterranean relays beneath the Obsidian Depths.',
      'The Demon Emperor fights in four distinct ascensions. Conserve your transformation for the end.',
      'My hounds have scouted every gate of the Citadel. No ambush survives your arrival.',
    ],
  },
  {
    id: 'high_priest',
    title: 'High Priest',
    name: 'Thalor',
    role: 'Primordial rites & vitality wards',
    upgradeLabel: 'Consecrate Sanctuary',
    maxRank: 5,
    baseCost: 95,
    costScale: 1.7,
    effectPerRank: '+25 max Vitality & steady HP regeneration',
    briefings: [
      'Before the Empire had seven thrones, there was Silence, Sorrow, and the Sovereign who bore them.',
      'The old altars remember your vow. Each reclaimed territory restores stone and blood alike.',
      'Do not mistake mercy for weakness, nor slaughter for wisdom. Authority defines what survives.',
      'Primordial fragments hum inside your armor. The Emperor’s dread grows sharper with every bell.',
      'When the final ash settles, choose what kind of ruler eternity will kneel before.',
    ],
  },
];

export const SKILL_NODES: SkillNodeDef[] = [
  // Sorrow branch
  {
    id: 'sorrow_1',
    branch: 'sorrow',
    name: 'Weeping Edge',
    cost: 1,
    tier: 1,
    description: '+20% Sorrow accumulated from weapon strikes and drains.',
  },
  {
    id: 'sorrow_2',
    branch: 'sorrow',
    name: 'Soul Leech',
    cost: 1,
    tier: 2,
    description: 'Sorrow Drain restores 40% more Vitality per enemy struck.',
  },
  {
    id: 'sorrow_3',
    branch: 'sorrow',
    name: 'Deep Reservoir',
    cost: 2,
    tier: 3,
    description: '+40 maximum Sorrow and faster natural Sorrow flow during combos.',
  },
  {
    id: 'sorrow_4',
    branch: 'sorrow',
    name: 'Avatar of Grief',
    cost: 2,
    tier: 4,
    description: 'Mourning Apocalypse lasts +5 seconds and siphons health on every hit.',
  },

  // Destruction branch
  {
    id: 'dest_1',
    branch: 'destruction',
    name: 'Shattering Blows',
    cost: 1,
    tier: 1,
    description: '+15% damage on all Heavy and Destruction strikes.',
  },
  {
    id: 'dest_2',
    branch: 'destruction',
    name: 'Ruinous Cleave',
    cost: 1,
    tier: 2,
    description: 'Heavy strikes deal +35% stagger to break enemy armor faster.',
  },
  {
    id: 'dest_3',
    branch: 'destruction',
    name: 'Cataclysmic Pulse',
    cost: 2,
    tier: 3,
    description: 'Heavy shockwave radius increased by 30% with lower Sorrow cost.',
  },
  {
    id: 'dest_4',
    branch: 'destruction',
    name: 'Crownbreaker',
    cost: 2,
    tier: 4,
    description: '+25% damage against staggered foes, commanders, and Demon Kings.',
  },

  // Sovereignty branch
  {
    id: 'sov_1',
    branch: 'sovereignty',
    name: 'Iron Constitution',
    cost: 1,
    tier: 1,
    description: '+45 max Vitality and 8% damage reduction.',
  },
  {
    id: 'sov_2',
    branch: 'sovereignty',
    name: 'Swift Shadow',
    cost: 1,
    tier: 2,
    description: '+25 max Stamina and +25% stamina recovery rate.',
  },
  {
    id: 'sov_3',
    branch: 'sovereignty',
    name: 'Imperial Harvest',
    cost: 2,
    tier: 3,
    description: '+30% Essence gained from enemies, executions, and remnants.',
  },
  {
    id: 'sov_4',
    branch: 'sovereignty',
    name: 'Unyielding Will',
    cost: 2,
    tier: 4,
    description: '+15% movement speed, +12% armor mitigation, and +20% execution heal.',
  },
];

export const RETAINER_SKILL_TREES: RetainerSkillNodeDef[] = [
  // First Knight — Lord Veydran
  {
    id: 'fk_core',
    retainerId: 'first_knight',
    tier: 1,
    branch: 'core',
    name: 'Vanguard Drill',
    shortStat: '+5% Damage / rank',
    description: 'Drills the royal guard in synchronized steelwork.',
    maxRank: 3,
    baseCost: 70,
    bonusPerRank: { baseDamagePct: 0.05 },
  },
  {
    id: 'fk_a2',
    retainerId: 'first_knight',
    tier: 2,
    branch: 'a',
    name: 'Executioner Doctrine',
    shortStat: '+7% Damage / rank',
    description: 'Focus every strike on breaking armored ribs and crowns.',
    maxRank: 3,
    baseCost: 95,
    bonusPerRank: { baseDamagePct: 0.07 },
  },
  {
    id: 'fk_a3',
    retainerId: 'first_knight',
    tier: 3,
    branch: 'a',
    name: 'Ashen Cleave',
    shortStat: '+9% Damage & +3% Crit',
    description: 'Master doctrine turning every heavy stroke into a decree of ruin.',
    maxRank: 2,
    baseCost: 140,
    bonusPerRank: { baseDamagePct: 0.09, critChance: 0.03 },
  },
  {
    id: 'fk_b2',
    retainerId: 'first_knight',
    tier: 2,
    branch: 'b',
    name: 'Shieldwall Phalanx',
    shortStat: '+4% Armor / rank',
    description: 'Hardens posture and absorbs punishing boss blows.',
    maxRank: 3,
    baseCost: 95,
    bonusPerRank: { armorReduction: 0.04 },
  },
  {
    id: 'fk_b3',
    retainerId: 'first_knight',
    tier: 3,
    branch: 'b',
    name: 'Iron Bastion',
    shortStat: '+40 HP & +4% Armor',
    description: 'Unbreakable royal vanguard discipline against siege waves.',
    maxRank: 2,
    baseCost: 140,
    bonusPerRank: { maxHp: 40, armorReduction: 0.04 },
  },

  // Grand Vizier — Malveris
  {
    id: 'gv_core',
    retainerId: 'grand_vizier',
    tier: 1,
    branch: 'core',
    name: 'Ledger of Debt',
    shortStat: '+8% Essence / rank',
    description: 'Extracts hidden tribute from every fallen garrison.',
    maxRank: 3,
    baseCost: 70,
    bonusPerRank: { harvestBonusPct: 0.08 },
  },
  {
    id: 'gv_a2',
    retainerId: 'grand_vizier',
    tier: 2,
    branch: 'a',
    name: 'War Profiteering',
    shortStat: '+12% Essence / rank',
    description: 'Converts captured banners directly into treasury Essence.',
    maxRank: 3,
    baseCost: 95,
    bonusPerRank: { harvestBonusPct: 0.12 },
  },
  {
    id: 'gv_a3',
    retainerId: 'grand_vizier',
    tier: 3,
    branch: 'a',
    name: 'Imperial Tithe',
    shortStat: '+15% Essence & +15 Sorrow',
    description: 'Even fallen captains pay tax to the reclaimed crown.',
    maxRank: 2,
    baseCost: 140,
    bonusPerRank: { harvestBonusPct: 0.15, maxSorrow: 15 },
  },
  {
    id: 'gv_b2',
    retainerId: 'grand_vizier',
    tier: 2,
    branch: 'b',
    name: 'Courtly Poison',
    shortStat: '+4% Crit / rank',
    description: 'Expose weak joints and political traitors before the blow lands.',
    maxRank: 3,
    baseCost: 95,
    bonusPerRank: { critChance: 0.04 },
  },
  {
    id: 'gv_b3',
    retainerId: 'grand_vizier',
    tier: 3,
    branch: 'b',
    name: 'Silent Edict',
    shortStat: '+6% Crit & +6% Damage',
    description: 'Assassination intelligence sharpened into lethal precision.',
    maxRank: 2,
    baseCost: 140,
    bonusPerRank: { critChance: 0.06, baseDamagePct: 0.06 },
  },

  // Royal Magister — Serepha
  {
    id: 'rm_core',
    retainerId: 'royal_magister',
    tier: 1,
    branch: 'core',
    name: 'Hollow Vessel',
    shortStat: '+10 Max Sorrow / rank',
    description: 'Expands the Sovereign’s inner reservoir of weeping power.',
    maxRank: 3,
    baseCost: 75,
    bonusPerRank: { maxSorrow: 10 },
  },
  {
    id: 'rm_a2',
    retainerId: 'royal_magister',
    tier: 2,
    branch: 'a',
    name: 'Ruin Conduit',
    shortStat: '-6% Destr. Cost / rank',
    description: 'Channels Destruction arts with far lower Sorrow expenditure.',
    maxRank: 3,
    baseCost: 100,
    bonusPerRank: { destructionCostPct: 0.06 },
  },
  {
    id: 'rm_a3',
    retainerId: 'royal_magister',
    tier: 3,
    branch: 'a',
    name: 'Eclipse Resonance',
    shortStat: '+15% Sorrow Gain & +2s Apoc',
    description: 'Prolongs The Mourning Apocalypse beyond mortal thresholds.',
    maxRank: 2,
    baseCost: 145,
    bonusPerRank: { sorrowBonusPct: 0.15, apocalypseDuration: 2 },
  },
  {
    id: 'rm_b2',
    retainerId: 'royal_magister',
    tier: 2,
    branch: 'b',
    name: 'Weeping Choir',
    shortStat: '+12% Sorrow Gain / rank',
    description: 'Accelerates Sorrow siphoning on every strike.',
    maxRank: 3,
    baseCost: 100,
    bonusPerRank: { sorrowBonusPct: 0.12 },
  },
  {
    id: 'rm_b3',
    retainerId: 'royal_magister',
    tier: 3,
    branch: 'b',
    name: 'Abyssal Tide',
    shortStat: '+25 Max Sorrow & +10% Gain',
    description: 'Overflowing primordial well fueling nonstop spellcasting.',
    maxRank: 2,
    baseCost: 145,
    bonusPerRank: { maxSorrow: 25, sorrowBonusPct: 0.1 },
  },

  // Blood Steward — Orvath
  {
    id: 'bs_core',
    retainerId: 'blood_steward',
    tier: 1,
    branch: 'core',
    name: 'Crimson Rations',
    shortStat: '+18 Vitality / rank',
    description: 'Fortifies your march with consecrated ash-salt draughts.',
    maxRank: 3,
    baseCost: 70,
    bonusPerRank: { maxHp: 18 },
  },
  {
    id: 'bs_a2',
    retainerId: 'blood_steward',
    tier: 2,
    branch: 'a',
    name: 'Distilled Vintage',
    shortStat: '+5% Flask Heal / rank',
    description: 'Enriches every Blood Flask with potent marrow alchemy.',
    maxRank: 3,
    baseCost: 95,
    bonusPerRank: { flaskHeal: 0.05 },
  },
  {
    id: 'bs_a3',
    retainerId: 'blood_steward',
    tier: 3,
    branch: 'a',
    name: 'Royal Reliquary',
    shortStat: '+1 Flask Charge / rank',
    description: 'Carries extra sealed flasks into the deepest boss sanctums.',
    maxRank: 2,
    baseCost: 150,
    bonusPerRank: { flaskMax: 1 },
  },
  {
    id: 'bs_b2',
    retainerId: 'blood_steward',
    tier: 2,
    branch: 'b',
    name: 'Siege Provisions',
    shortStat: '+12 Max Stamina / rank',
    description: 'Lighter rations allow longer sprints and aggressive combos.',
    maxRank: 3,
    baseCost: 95,
    bonusPerRank: { maxStamina: 12 },
  },
  {
    id: 'bs_b3',
    retainerId: 'blood_steward',
    tier: 3,
    branch: 'b',
    name: 'Endless March',
    shortStat: '+12% Stam Regen & +25 HP',
    description: 'Sustains relentless dodging and sprinting through every zone.',
    maxRank: 2,
    baseCost: 145,
    bonusPerRank: { staminaRegenPct: 0.12, maxHp: 25 },
  },

  // Royal Huntress — Kaelith
  {
    id: 'rh_core',
    retainerId: 'royal_huntress',
    tier: 1,
    branch: 'core',
    name: 'Stalker Stride',
    shortStat: '+4% Move Speed / rank',
    description: 'Paces your footwork across treacherous ravines and turns.',
    maxRank: 3,
    baseCost: 70,
    bonusPerRank: { moveSpeedPct: 0.04 },
  },
  {
    id: 'rh_a2',
    retainerId: 'royal_huntress',
    tier: 2,
    branch: 'a',
    name: 'Prey Mark',
    shortStat: '+4% Crit / rank',
    description: 'Highlights lethal openings in every beast and demon lord.',
    maxRank: 3,
    baseCost: 95,
    bonusPerRank: { critChance: 0.04 },
  },
  {
    id: 'rh_a3',
    retainerId: 'royal_huntress',
    tier: 3,
    branch: 'a',
    name: 'Moonlight Kill',
    shortStat: '+6% Crit & +5% Speed',
    description: 'Swift executioner instinct tailored for ranged and agile blades.',
    maxRank: 2,
    baseCost: 140,
    bonusPerRank: { critChance: 0.06, moveSpeedPct: 0.05 },
  },
  {
    id: 'rh_b2',
    retainerId: 'royal_huntress',
    tier: 2,
    branch: 'b',
    name: 'Gale Reflexes',
    shortStat: '+10% Stam Regen / rank',
    description: 'Recover stamina instantly after rolling past heavy cleaves.',
    maxRank: 3,
    baseCost: 95,
    bonusPerRank: { staminaRegenPct: 0.1 },
  },
  {
    id: 'rh_b3',
    retainerId: 'royal_huntress',
    tier: 3,
    branch: 'b',
    name: 'Shadow Wind',
    shortStat: '+8% Speed & +15 Stamina',
    description: 'Outrun siege barrages and reposition across vast arenas.',
    maxRank: 2,
    baseCost: 140,
    bonusPerRank: { moveSpeedPct: 0.08, maxStamina: 15 },
  },

  // High Priest — Thalor
  {
    id: 'hp_core',
    retainerId: 'high_priest',
    tier: 1,
    branch: 'core',
    name: 'Sanctuary Ward',
    shortStat: '+20 Vitality / rank',
    description: 'Wreathes the Sovereign in ancient primordial protection.',
    maxRank: 3,
    baseCost: 75,
    bonusPerRank: { maxHp: 20 },
  },
  {
    id: 'hp_a2',
    retainerId: 'high_priest',
    tier: 2,
    branch: 'a',
    name: 'Ashen Mend',
    shortStat: '+0.8 HP/s Regen / rank',
    description: 'Slowly knits wounds between skirmishes across long maps.',
    maxRank: 3,
    baseCost: 100,
    bonusPerRank: { hpRegen: 0.8 },
  },
  {
    id: 'hp_a3',
    retainerId: 'high_priest',
    tier: 3,
    branch: 'a',
    name: 'Immortal Pulse',
    shortStat: '+1.4 HP/s & +40 Vitality',
    description: 'Sustains royal vitality even inside cursed plague grounds.',
    maxRank: 2,
    baseCost: 145,
    bonusPerRank: { hpRegen: 1.4, maxHp: 40 },
  },
  {
    id: 'hp_b2',
    retainerId: 'high_priest',
    tier: 2,
    branch: 'b',
    name: 'Oath of Stone',
    shortStat: '+4% Armor / rank',
    description: 'Consecrated iron sigils blunt blades and unholy beams.',
    maxRank: 3,
    baseCost: 100,
    bonusPerRank: { armorReduction: 0.04 },
  },
  {
    id: 'hp_b3',
    retainerId: 'high_priest',
    tier: 3,
    branch: 'b',
    name: 'Sovereign Aegis',
    shortStat: '+5% Armor & +2s Apoc',
    description: 'Extends divine defiance during the final ascension.',
    maxRank: 2,
    baseCost: 145,
    bonusPerRank: { armorReduction: 0.05, apocalypseDuration: 2 },
  },
];

export const REGIONS: RegionDef[] = [
  {
    id: 'ashen_throne',
    act: 1,
    actLabel: 'Act I · The Fallen Crown',
    name: 'The Ashen Throne',
    kingdom: 'Kingdom of Sorrow',
    subtitle: 'Ruined capital overrun by traitors',
    bossName: 'Vaelor the Betrayer',
    bossTitle: 'Former Captain of the Guard',
    bossHp: 11500,
    bossDamage: 19,
    bossScale: 1.32,
    bossColor: 0x3b3544,
    bossAccent: 0xc8382b,
    recommendedLevel: 1,
    essenceReward: 160,
    fragmentName: 'Ashen Signet',
    skyColor: 0x15131c,
    fogColor: 0x181520,
    fogDensity: 0.022,
    groundBase: '#232028',
    groundAccent: '#393342',
    keyLightColor: 0xd9c2a3,
    keyLightIntensity: 2.1,
    hemiSky: 0x5c6882,
    hemiGround: 0x261d24,
    brazierColor: 0xff7b39,
    arenaRadius: 23,
    stages: [
      {
        type: 'bridge',
        name: 'Ashfall Causeway',
        subtitle: 'Stage I · Outer Gate',
        halfWidth: 11,
        halfLength: 26,
        enemies: { thrall: 4, infantry: 2, archer: 1 },
      },
      {
        type: 'courtyard',
        name: 'Shattered Courtyard',
        subtitle: 'Stage II · Inner Ward',
        halfWidth: 18,
        halfLength: 22,
        enemies: { infantry: 2, hound: 2, archer: 1, exorcist: 1, warden: 1 },
      },
      {
        type: 'sanctum',
        name: 'The Ashen Throne',
        subtitle: 'Stage III · Throne Sanctum',
        halfWidth: 23,
        halfLength: 23,
        enemies: { thrall: 2, knight: 1 },
      },
    ],
    waves: [
      { infantry: 4, exorcist: 0, berserker: 0, knight: 0 },
      { infantry: 3, exorcist: 1, berserker: 1, knight: 0 },
    ],
    mapPos: { x: 46, y: 52 },
    description:
      'Fight across the ruined Ashfall Causeway and Shattered Courtyard to reclaim the throne room and confront the traitor captain.',
  },
  {
    id: 'weeping_forest',
    act: 1,
    actLabel: 'Act I · The Fallen Crown',
    name: 'The Weeping Forest',
    kingdom: 'Kingdom of Pestilence Border',
    subtitle: 'Cursed woods haunted by demon hunters',
    bossName: 'Warden Korrath',
    bossTitle: 'Commander of the Silver Stake',
    bossHp: 16000,
    bossDamage: 24,
    bossScale: 1.38,
    bossColor: 0x2d3a36,
    bossAccent: 0x5ec2d4,
    recommendedLevel: 2,
    essenceReward: 220,
    fragmentName: 'Tear of the Hollow',
    skyColor: 0x11191d,
    fogColor: 0x142024,
    fogDensity: 0.024,
    groundBase: '#1b2422',
    groundAccent: '#2b3a36',
    keyLightColor: 0xb7d6d9,
    keyLightIntensity: 1.85,
    hemiSky: 0x5b8287,
    hemiGround: 0x161d19,
    brazierColor: 0x5ec2d4,
    arenaRadius: 24,
    stages: [
      {
        type: 'bridge',
        name: 'Mirestone Crossing',
        subtitle: 'Stage I · Cursed Path',
        halfWidth: 11,
        halfLength: 26,
        enemies: { hound: 3, thrall: 3, archer: 2 },
      },
      {
        type: 'courtyard',
        name: 'Gallows Clearing',
        subtitle: 'Stage II · Hunter Encampment',
        halfWidth: 19,
        halfLength: 22,
        enemies: { infantry: 2, archer: 2, exorcist: 2, knight: 1, warden: 1 },
      },
      {
        type: 'sanctum',
        name: 'Hollow Chapel',
        subtitle: 'Stage III · Silver Stake Altar',
        halfWidth: 24,
        halfLength: 24,
        enemies: { exorcist: 2, hound: 2 },
      },
    ],
    waves: [
      { infantry: 3, exorcist: 2, berserker: 0, knight: 1 },
      { infantry: 3, exorcist: 2, berserker: 1, knight: 1 },
    ],
    mapPos: { x: 74, y: 59 },
    description:
      'Mist-choked ironwoods where human exorcists, hounds, and crossbows stalk the border.',
  },
  {
    id: 'crimson_marches',
    act: 2,
    actLabel: 'Act II · The Kingdom Reclaimed',
    name: 'The Crimson Marches',
    kingdom: 'Kingdom of Wrath',
    subtitle: 'Scorched battlefield of war and blood',
    bossName: 'Malakor',
    bossTitle: 'Demon King of Wrath',
    bossHp: 22500,
    bossDamage: 30,
    bossScale: 1.52,
    bossColor: 0x3b1a18,
    bossAccent: 0xf0532c,
    recommendedLevel: 4,
    essenceReward: 340,
    fragmentName: 'Shard of Wrath',
    skyColor: 0x210f0d,
    fogColor: 0x29110e,
    fogDensity: 0.02,
    groundBase: '#2c1816',
    groundAccent: '#4b231e',
    keyLightColor: 0xffa675,
    keyLightIntensity: 2.35,
    hemiSky: 0x99412f,
    hemiGround: 0x1d0b0a,
    brazierColor: 0xff4a24,
    arenaRadius: 24,
    stages: [
      {
        type: 'bridge',
        name: 'Cinder Bridge',
        subtitle: 'Stage I · Scorched Approach',
        halfWidth: 11,
        halfLength: 26,
        enemies: { thrall: 4, hound: 2, berserker: 2 },
      },
      {
        type: 'courtyard',
        name: 'Slaughter Ring',
        subtitle: 'Stage II · Blood Garrison',
        halfWidth: 19,
        halfLength: 22,
        enemies: { infantry: 2, berserker: 2, archer: 2, knight: 2, warden: 1 },
      },
      {
        type: 'sanctum',
        name: 'Crucible of Wrath',
        subtitle: 'Stage III · Crimson Throne',
        halfWidth: 24,
        halfLength: 24,
        enemies: { berserker: 2, hound: 2 },
      },
    ],
    waves: [
      { infantry: 3, exorcist: 0, berserker: 3, knight: 1 },
      { infantry: 2, exorcist: 1, berserker: 3, knight: 2 },
    ],
    mapPos: { x: 27, y: 31 },
    description:
      'Volcanic ashfields littered with broken siege iron. Storm the Slaughter Ring before facing Malakor.',
  },
  {
    id: 'hollow_dominion',
    act: 3,
    actLabel: 'Act III · The Seven Sovereigns',
    name: 'The Hollow Dominion',
    kingdom: 'Kingdom of Dominion',
    subtitle: 'Iron fortress of chains and subjugation',
    bossName: 'Aurex',
    bossTitle: 'Sovereign of Chains',
    bossHp: 29500,
    bossDamage: 34,
    bossScale: 1.56,
    bossColor: 0x28272e,
    bossAccent: 0xc8a86b,
    recommendedLevel: 6,
    essenceReward: 420,
    fragmentName: 'Gilded Fetter',
    skyColor: 0x161419,
    fogColor: 0x1c1820,
    fogDensity: 0.02,
    groundBase: '#252229',
    groundAccent: '#3e3940',
    keyLightColor: 0xefd7a8,
    keyLightIntensity: 2.2,
    hemiSky: 0x73695e,
    hemiGround: 0x1a171c,
    brazierColor: 0xd9a84e,
    arenaRadius: 24,
    stages: [
      {
        type: 'bridge',
        name: 'Shackled Viaduct',
        subtitle: 'Stage I · Fortress Gate',
        halfWidth: 11,
        halfLength: 26,
        enemies: { infantry: 3, archer: 2, knight: 2 },
      },
      {
        type: 'courtyard',
        name: 'Courtyard of Iron',
        subtitle: 'Stage II · Vanguard Keep',
        halfWidth: 19,
        halfLength: 22,
        enemies: { knight: 3, exorcist: 2, berserker: 2, warden: 1 },
      },
      {
        type: 'sanctum',
        name: 'Chain Hall',
        subtitle: 'Stage III · Sovereign Seat',
        halfWidth: 24,
        halfLength: 24,
        enemies: { knight: 2, archer: 2 },
      },
    ],
    waves: [
      { infantry: 2, exorcist: 2, berserker: 2, knight: 2 },
      { infantry: 2, exorcist: 2, berserker: 2, knight: 3 },
    ],
    mapPos: { x: 65, y: 30 },
    description:
      'An austere iron citadel built by the architect of your political isolation.',
  },
  {
    id: 'pale_kingdom',
    act: 3,
    actLabel: 'Act III · The Seven Sovereigns',
    name: 'The Pale Kingdom',
    kingdom: 'Human Crusade & Ruin Front',
    subtitle: 'Sanctified marble ruined by entropy',
    bossName: 'Arch-Inquisitor Seraphine',
    bossTitle: 'Scourge of the Ashen Court',
    bossHp: 35500,
    bossDamage: 38,
    bossScale: 1.5,
    bossColor: 0x4b4844,
    bossAccent: 0xe6e0c8,
    recommendedLevel: 8,
    essenceReward: 500,
    fragmentName: 'Pale Halo',
    skyColor: 0x1f1e22,
    fogColor: 0x29272b,
    fogDensity: 0.022,
    groundBase: '#272526',
    groundAccent: '#403c3a',
    keyLightColor: 0xe6dcc8,
    keyLightIntensity: 1.58,
    hemiSky: 0x736f68,
    hemiGround: 0x1e1c1b,
    brazierColor: 0xd4be88,
    arenaRadius: 25,
    stages: [
      {
        type: 'bridge',
        name: 'Pilgrim Causeway',
        subtitle: 'Stage I · Outer Cloister',
        halfWidth: 11,
        halfLength: 26,
        enemies: { infantry: 3, archer: 3, hound: 2 },
      },
      {
        type: 'courtyard',
        name: 'Grand Nave',
        subtitle: 'Stage II · Inquisitor Plaza',
        halfWidth: 19,
        halfLength: 22,
        enemies: { exorcist: 3, knight: 2, berserker: 2, warden: 1 },
      },
      {
        type: 'sanctum',
        name: 'Sanctum of Ash',
        subtitle: 'Stage III · Cathedral Apse',
        halfWidth: 25,
        halfLength: 25,
        enemies: { exorcist: 2, knight: 2 },
      },
    ],
    waves: [
      { infantry: 3, exorcist: 3, berserker: 1, knight: 3 },
      { infantry: 2, exorcist: 3, berserker: 2, knight: 3 },
    ],
    mapPos: { x: 24, y: 68 },
    description:
      'White stone cathedral ruins where human zealots forged an unholy pact with the Kingdom of Ruin.',
  },
  {
    id: 'obsidian_depths',
    act: 4,
    actLabel: 'Act IV · The Imperial War',
    name: 'The Obsidian Depths',
    kingdom: 'Kingdom of Abyss',
    subtitle: 'Underground primordial monoliths',
    bossName: 'Nyxara',
    bossTitle: 'Sovereign of the Abyss',
    bossHp: 44500,
    bossDamage: 43,
    bossScale: 1.62,
    bossColor: 0x1a1730,
    bossAccent: 0x8f6bff,
    recommendedLevel: 10,
    essenceReward: 620,
    fragmentName: 'Primordial Mirror',
    skyColor: 0x0b0a18,
    fogColor: 0x100d24,
    fogDensity: 0.024,
    groundBase: '#151326',
    groundAccent: '#2b2548',
    keyLightColor: 0x9fa8ff,
    keyLightIntensity: 2.0,
    hemiSky: 0x4b4280,
    hemiGround: 0x0e0b1a,
    brazierColor: 0x8f6bff,
    arenaRadius: 25,
    stages: [
      {
        type: 'bridge',
        name: 'Abyssal Span',
        subtitle: 'Stage I · Sunken Chasm',
        halfWidth: 11,
        halfLength: 26,
        enemies: { thrall: 4, hound: 3, exorcist: 2 },
      },
      {
        type: 'courtyard',
        name: 'Vault of Mirrors',
        subtitle: 'Stage II · Primordial Gallery',
        halfWidth: 19,
        halfLength: 22,
        enemies: { knight: 3, berserker: 2, archer: 2, exorcist: 2, warden: 1 },
      },
      {
        type: 'sanctum',
        name: 'Abyssal Throne',
        subtitle: 'Stage III · Monolith Chamber',
        halfWidth: 25,
        halfLength: 25,
        enemies: { exorcist: 2, berserker: 2 },
      },
    ],
    waves: [
      { infantry: 2, exorcist: 3, berserker: 2, knight: 3 },
      { infantry: 2, exorcist: 3, berserker: 3, knight: 3 },
    ],
    mapPos: { x: 49, y: 79 },
    description:
      'Subterranean vaults older than the Infernal Empire, concealing the truth of your suppressed lineage.',
  },
  {
    id: 'imperial_citadel',
    act: 5,
    actLabel: 'Act V · The Last Sovereign',
    name: 'The Imperial Citadel',
    kingdom: 'Seat of the Demon Emperor',
    subtitle: 'Final judgment before the First Sovereign',
    bossName: 'The Demon Emperor',
    bossTitle: 'The First Sovereign',
    bossHp: 70000,
    bossDamage: 48,
    bossScale: 1.88,
    bossColor: 0x19131c,
    bossAccent: 0xe6b65c,
    isFinalBoss: true,
    phases: [
      'Phase I · The Imperial Sovereign',
      'Phase II · The First Demon',
      'Phase III · The Eternal Emperor',
      'Phase IV · The End of Hell',
    ],
    recommendedLevel: 12,
    essenceReward: 1200,
    fragmentName: 'Imperial Crown Shard',
    skyColor: 0x120c14,
    fogColor: 0x190e18,
    fogDensity: 0.018,
    groundBase: '#201924',
    groundAccent: '#3d2a34',
    keyLightColor: 0xffd18c,
    keyLightIntensity: 2.45,
    hemiSky: 0x6b4152,
    hemiGround: 0x140d14,
    brazierColor: 0xe6a844,
    arenaRadius: 27,
    stages: [
      {
        type: 'bridge',
        name: 'Bridge of Sovereigns',
        subtitle: 'Stage I · Imperial Approach',
        halfWidth: 12,
        halfLength: 28,
        enemies: { knight: 3, archer: 2, hound: 3 },
      },
      {
        type: 'courtyard',
        name: 'Hall of Seven Crowns',
        subtitle: 'Stage II · Royal Guard Bastion',
        halfWidth: 20,
        halfLength: 24,
        enemies: { knight: 3, berserker: 3, exorcist: 2, warden: 2 },
      },
      {
        type: 'sanctum',
        name: 'The Imperial Sanctum',
        subtitle: 'Stage III · Throne of the First Sovereign',
        halfWidth: 27,
        halfLength: 27,
        enemies: { knight: 2, exorcist: 2 },
      },
    ],
    waves: [{ infantry: 0, exorcist: 2, berserker: 0, knight: 3 }],
    mapPos: { x: 49, y: 26 },
    description:
      'Ascend the Bridge of Sovereigns and breach the Hall of Seven Crowns before ending the four ascensions of the First Sovereign.',
  },
];

export const ENDINGS: EndingDef[] = [
  {
    id: 'absolute_sovereign',
    numeral: 'Ending I',
    title: 'The Absolute Sovereign',
    subtitle: 'The Imperial Throne Claimed',
    epilogue:
      'You seated yourself upon the blackened dais while the surviving Demon Kings knelt in cold silence. The conspirators who mocked your quietness now obey your shadow, and the Infernal Empire enters an iron age shaped by Sorrow and Destruction alike.',
    accent: '#c8a86b',
  },
  {
    id: 'end_of_all_things',
    numeral: 'Ending II',
    title: 'The End of All Things',
    subtitle: 'The Old Order Annihilated',
    epilogue:
      'You rejected the crown and unsealed Griefbringer to its primordial core. Pillars of cold fire swallowed the Citadel, shattering the seven thrones into dust. No emperor, no rival court, and no chain survived the silence after extinction.',
    accent: '#c8382b',
  },
  {
    id: 'restored_kingdom',
    numeral: 'Ending III',
    title: 'The Restored Kingdom',
    subtitle: 'An Independent Sovereign State',
    epilogue:
      'Turning your back on the ruined Imperial seat, you marched home to The Ashen Throne with your loyal court intact. Neither servant nor tyrant to the six remaining realms, the Kingdom of Sorrow stands untouchable beyond the ash mist.',
    accent: '#5ec2d4',
  },
];

export const KINGDOM_LORE = [
  { name: 'Kingdom of Sorrow', domain: 'Sorrow & Destruction', note: 'Your betrayed realm, rebuilt from ash.' },
  { name: 'Kingdom of Wrath', domain: 'War & Bloodshed', note: 'Militaristic legions sworn to endless conquest.' },
  { name: 'Kingdom of Ruin', domain: 'Decay & Entropy', note: 'Opportunists who profit from fallen borders.' },
  { name: 'Kingdom of Dominion', domain: 'Control & Subjugation', note: 'Authoritarian architects of political chains.' },
  { name: 'Kingdom of Pestilence', domain: 'Corruption & Disease', note: 'Forbidden alchemy and blighted borderlands.' },
  { name: 'Kingdom of Abyss', domain: 'Darkness & Knowledge', note: 'Keepers of primordial vaults older than Hell.' },
  { name: 'Kingdom of Greed', domain: 'Consumption & Wealth', note: 'Merchants of blood debt and mercenary steel.' },
];

export interface DemonKingEntry {
  id: string;
  name: string;
  title: string;
  kingdom: string;
  domain: string;
  status: string;
  origin: string;
  signatureWeapon: string;
  personality: string;
  betrayalRole: string;
  weakness: string;
  accent: string;
  portraitSrc: string;
  lore: string;
  quote: string;
  combatNote: string;
}

export const DEMON_KING_LORE: DemonKingEntry[] = [
  {
    id: 'forsaken_sovereign',
    name: 'The Forsaken Sovereign',
    title: 'Demon King of Sorrow & Destruction',
    kingdom: 'Kingdom of Sorrow',
    domain: 'Dual Primordial Authority',
    status: 'Ascendant Heir',
    origin: 'Pre-Imperial Eclipse Bloodline',
    signatureWeapon: 'Griefbringer, Ancestral Greatsword',
    personality: 'Composed, mourning, relentless once roused',
    betrayalRole: 'Target of the Night of Seven Knives',
    weakness: 'Heavy commitment during dual-stance transitions',
    accent: '#b47bff',
    portraitSrc: ASSETS.portraitForsakenSovereign,
    lore: 'Cast down by a pact between jealous kings and the Imperial Court, he kept silence for a century until his blade drank again. His bloodline predates the seven crowns, binding grief and annihilation into a single vessel. Only six loyal retainers stayed beneath the ruined vault to watch the eclipse return.',
    quote: '“They mistook my silence for weakness. They will remember it as the silence before extinction.”',
    combatNote: 'Alternates between Sorrow siphons and Destruction armor-breaks before unleashing The Mourning Apocalypse.',
  },
  {
    id: 'malakor',
    name: 'Malakor the Blood-Crowned',
    title: 'Demon King of Wrath',
    kingdom: 'Kingdom of Wrath',
    domain: 'War & Bloodshed',
    status: 'Conqueror of the Marches',
    origin: 'Firstborn Champion of the Ash Caldera',
    signatureWeapon: 'Pyrebreaker, Molten War-Maul',
    personality: 'Fierce, proud, openly contemptuous of politics',
    betrayalRole: 'Led the frontal assault that broke the Western Wall',
    weakness: 'Predictable recovery after leaping lava slams',
    accent: '#f0532c',
    portraitSrc: ASSETS.kingMalakor,
    lore: 'Forged on the volcanic ashfields of the Crimson Marches, Malakor measures treaties only by the skulls stacked beneath his standard. He broke the northern border garrisons in a single burning week and laughed when the Emperor hailed his cruelty. Deep beneath his rage, he secretly respects any warrior who refuses to kneel.',
    quote: '“Strength writes every law in ash. If your crown still lives, come carve it out of my ribs.”',
    combatNote: 'Favors leaping cleaves and fiery shockwaves; bait the overhead slam and punish his exposed flank.',
  },
  {
    id: 'morvath_ruin',
    name: 'Morvath the Entropic',
    title: 'Demon King of Ruin',
    kingdom: 'Kingdom of Ruin',
    domain: 'Decay & Entropy',
    status: 'Architect of Rot',
    origin: 'Scribe of the Fallen White Basilica',
    signatureWeapon: 'Salt-Bell Censer & Blighted Halberd',
    personality: 'Patient, fatalistic, eerily soft-spoken',
    betrayalRole: 'Poisoned the border treaties and armed the Pale Crusade',
    weakness: 'Exposed when his inquisitor escorts fall',
    accent: '#9a8d7a',
    portraitSrc: ASSETS.kingMorvath,
    lore: 'Seldom seen upon the battlefield, Morvath lets famine, rust, and border collapse fight his wars before his armies ever march. His oath with human inquisitors turned the Pale Kingdom into a silent ossuary of marble dust. He believes every empire inevitably rots into salt.',
    quote: '“Why shatter a throne with iron when patience will crumble it to salt?”',
    combatNote: 'His vanguard fights behind heavy iron shields and censers; sprint through choke points and shatter their poise.',
  },
  {
    id: 'aurex',
    name: 'Aurex the Fettered',
    title: 'Demon King of Dominion',
    kingdom: 'Kingdom of Dominion',
    domain: 'Control & Subjugation',
    status: 'Master of Chains',
    origin: 'Grand Legislator of the Obsidian Senate',
    signatureWeapon: 'Scepter of the Gilded Shackle',
    personality: 'Cold, bureaucratic, obsessed with absolute hierarchy',
    betrayalRole: 'Drafted the isolation edicts and bought Vaelor’s treason',
    weakness: 'Destruction armor-break shatters his gilded wards',
    accent: '#c8a86b',
    portraitSrc: ASSETS.kingAurex,
    lore: 'The cold political mind who drafted the isolation edicts against the Kingdom of Sorrow. Inside the Hollow Dominion, every soldier wears a gilded shackle tied to Aurex’s decree—binding their will even after death. His subterranean vaults keep copies of every secret writ signed by the Emperor.',
    quote: '“Silence is not rebellion, exile. It is the first posture of obedience.”',
    combatNote: 'Commands armored phalanxes and relentless siege juggernauts; break his stance with Destruction arts.',
  },
  {
    id: 'vyra_pestilence',
    name: 'Vyra the Blighted',
    title: 'Demon Sovereign of Pestilence',
    kingdom: 'Kingdom of Pestilence',
    domain: 'Corruption & Plague',
    status: 'Keeper of the Miasma',
    origin: 'Arch-Alchemist of the Sunken Cisterns',
    signatureWeapon: 'Sporeglass Lantern & Venom Crook',
    personality: 'Clinical, curious, darkly maternal toward her blight',
    betrayalRole: 'Supplied spore-lamps that ruined the Weeping Forest',
    weakness: 'High-speed ranged fire disrupts her plague clouds',
    accent: '#5ec2d4',
    portraitSrc: ASSETS.kingVyra,
    lore: 'Born inside the sunken alchemical cisterns beyond the Weeping Forest, Vyra traded silver-bound remedies for blood oaths. Even the human Witch-Hunters unknowingly bear her spores upon their exorcist lamps. To Vyra, every living heart is simply an unfinished cauldron.',
    quote: '“Every wound you ignore becomes my kingdom’s lantern.”',
    combatNote: 'Her spore-beasts and plague bearers control narrow paths; sprint perpendicular to toxic clouds and pick off marksmen.',
  },
  {
    id: 'nyxara',
    name: 'Nyxara of the Mirror',
    title: 'Demon Queen of the Abyss',
    kingdom: 'Kingdom of Abyss',
    domain: 'Darkness & Forbidden Lore',
    status: 'Warden of the Vaults',
    origin: 'Keeper of the Pre-Imperial Monoliths',
    signatureWeapon: 'Eclipse Glass Blade & Mirror Astrolabe',
    personality: 'Enigmatic, perceptive, loyal only to primordial truth',
    betrayalRole: 'Refused to join the coup—yet sealed the mirror vaults',
    weakness: 'Close-range rush interrupts multi-orb incantations',
    accent: '#8f6bff',
    portraitSrc: ASSETS.kingNyxara,
    lore: 'Guardian of subterranean monoliths older than the Infernal Empire, Nyxara knows why the Demon Emperor fears the Forsaken lineage. She refuses to kneel to crown or corpse alike, testing every claimant who descends into her flooded dark. Beneath her mirror surface sleeps the true history of Hell.',
    quote: '“Look into the obsidian mirror and name the throne you think you deserve.”',
    combatNote: 'Summons wraiths and multi-orb curses; rush down casters swiftly before the chamber fills with projectiles.',
  },
  {
    id: 'malthor_greed',
    name: 'Malthor the Gilded',
    title: 'Demon King of Greed',
    kingdom: 'Kingdom of Greed',
    domain: 'Debt & Mercenary Steel',
    status: 'Lord of the Blood Ledger',
    origin: 'Merchant-Prince of the Gold Catacombs',
    signatureWeapon: 'Scales of Debt & Gilded Halberd',
    personality: 'Suave, ruthless, reduces crowns and oaths to coin',
    betrayalRole: 'Financed the siege engines and bribed the border captains',
    weakness: 'Guard deflections dismantle his mercenary bursts',
    accent: '#e6b84e',
    portraitSrc: ASSETS.kingMalthor,
    lore: 'Banker to seven wars and traitor to every treaty he co-signed, Malthor funded the steel that broke the Ashen Throne’s outer walls. His vaults weigh souls and kingdoms upon the same golden balance. Though no direct battlefield remains his fortress, his gold stains every banner in Hell.',
    quote: '“Every rebellion has a price. Tonight I will buy your defeat in advance.”',
    combatNote: 'Deploys armored enforcers and crossbow marksmen; watch sightlines carefully and use guard to deflect bolts.',
  },
  {
    id: 'demon_emperor',
    name: 'The Demon Emperor',
    title: 'The First Sovereign',
    kingdom: 'The Imperial Citadel',
    domain: 'Absolute Sovereignty',
    status: 'Supreme Ruler of Hell',
    origin: 'First Unifier of the Seven Abysses',
    signatureWeapon: 'Imperial Greatsword of the First Dawn',
    personality: 'Regal, paranoid, willing to burn Hell to hold his seat',
    betrayalRole: 'Orchestrated the entire coup out of terror of your lineage',
    weakness: 'Phase transitions pause briefly before golden eruptions',
    accent: '#f0b85c',
    portraitSrc: ASSETS.enemyBoss,
    lore: 'Millennia ago he unified the seven warring abysses beneath one obsidian banner—and buried the secret of the primordial dual bloodline beneath fear, slander, and exile. In his final throne room, he ascends through four terrible forms rather than surrender the seat he stole from silence.',
    quote: '“One throne. One voice. Eternity refuses to hold us both.”',
    combatNote: 'Four-phase final battle spanning melee cleaves, golden shockwaves, and sweeping projectile fans; save Mourning Apocalypse for Phase IV.',
  },
];

export interface BestiaryEntry {
  id?: string;
  kind: import('./types').EnemyKind;
  portraitSrc?: string;
  name: string;
  title: string;
  tier: 'Common' | 'Specialist' | 'Elite' | 'Boss';
  habitat: string;
  accent: string;
  description: string;
  tactic: string;
}

// Complete Imperial Bestiary: kingdom-exclusive enemies & Inquisitor Seraphine.
export const BESTIARY_LORE: BestiaryEntry[] = [
  // Kingdom I: The Ashen Throne (Kingdom of Sorrow — Betrayed Traitors)
  {
    kind: 'thrall',
    name: 'Hollow Thrall',
    title: 'Shackled Garrison Corpse',
    tier: 'Common',
    habitat: 'The Ashen Throne',
    accent: '#9a8d7a',
    description: 'Fallen palace retainers bound in iron chains and forced to carry notched cleavers for Vaelor.',
    tactic: 'Sweep wide arcs to harvest Sorrow swiftly before their numbers close around you.',
  },
  {
    kind: 'infantry',
    name: 'Traitor Halberdier',
    title: 'Mutinous Royal Guard',
    tier: 'Common',
    habitat: 'The Ashen Throne',
    accent: '#c84b3e',
    description: 'Former palace soldiers wearing torn crimson tabards over stolen steel plate.',
    tactic: 'Break their guard with Destruction heavy strikes or flank past their heater shield.',
  },
  {
    kind: 'assassin',
    name: 'Oathbreaker Shade',
    title: 'Knife of the Coup',
    tier: 'Specialist',
    habitat: 'The Ashen Throne',
    accent: '#c94c6b',
    description: 'Silent masked conspirators who unbarred the throne room gates on the Night of Seven Knives.',
    tactic: 'Hold Guard through their rapid flurry, then retaliate with a stagger cleave.',
  },
  {
    kind: 'warden',
    name: 'Ashen Jailer',
    title: 'Headsman of Chains',
    tier: 'Elite',
    habitat: 'The Ashen Throne',
    accent: '#d9382c',
    description: 'Iron-hooded dungeon keepers carrying massive butcher blades forged in your own capital.',
    tactic: 'Never trade blows head-on; roll through the horizontal sweep and punish their back.',
  },

  // Kingdom II: The Weeping Forest (Border of Pestilence)
  {
    kind: 'hound',
    name: 'Blight Hound',
    title: 'Spore-Mad Stalker',
    tier: 'Common',
    habitat: 'The Weeping Forest',
    accent: '#5ec2d4',
    description: 'Starved war hounds driven feral by glowing cistern spores clinging to the roots.',
    tactic: 'Watch for the low crouch before they lunge; sidestep and cleave during recovery.',
  },
  {
    kind: 'archer',
    name: 'Ironwood Arbalest',
    title: 'Canopy Marksman',
    tier: 'Specialist',
    habitat: 'The Weeping Forest',
    accent: '#d4a359',
    description: 'Silver-tipped crossbow hunters stalking the misty ravines beneath petrified boughs.',
    tactic: 'Sprint diagonally between trees or raise Guard to deflect incoming bolts.',
  },
  {
    kind: 'spore_stalker',
    name: 'Spore Stalker',
    title: 'Blighted Alchemical Runner',
    tier: 'Specialist',
    habitat: 'The Weeping Forest',
    accent: '#68d8b0',
    description: 'Twisted woodland thralls sprouting pale fungal spines that burst into chilling venom.',
    tactic: 'Dispatch them rapidly from range or interrupt their darting lunge with a quick slash.',
  },
  {
    kind: 'plague_bearer',
    name: 'Plague Bearer',
    title: 'Censer Brute of Vyra',
    tier: 'Elite',
    habitat: 'The Weeping Forest',
    accent: '#4cb89f',
    description: 'Bloated iron-masked zealots dragging smoking plague braziers through the sunken marshes.',
    tactic: 'Circle outside the sweeping censer arc and crack their posture with heavy strikes.',
  },

  // Kingdom III: The Crimson Marches (Kingdom of Wrath)
  {
    kind: 'berserker',
    name: 'Wrath Berserker',
    title: 'Blood-Oath Ravager',
    tier: 'Elite',
    habitat: 'The Crimson Marches',
    accent: '#ff5d38',
    description: 'Scarred war-champions howling to volcanic drums, swinging jagged axes with zero restraint.',
    tactic: 'Bait their leaping overhead swing and strike hard during their long pause.',
  },
  {
    kind: 'pyromancer',
    name: 'Ashen Pyromancer',
    title: 'Cinderflame Herald',
    tier: 'Specialist',
    habitat: 'The Crimson Marches',
    accent: '#ff7034',
    description: 'Scorched-robed cultists hurling triple-fan volcanic fireballs along narrow basalt bridges.',
    tactic: 'Roll sideways through their molten spread and interrupt their channeling quickly.',
  },
  {
    kind: 'executioner',
    name: 'Gallows Executioner',
    title: 'Butcher of the Furnace',
    tier: 'Elite',
    habitat: 'The Crimson Marches',
    accent: '#c8382b',
    description: 'Towering hulks dragging red-hot headsman cleavers across slag-soaked siege causeways.',
    tactic: 'Keep distance during the wide drag swing, then counter with Ruin Shatter.',
  },
  {
    kind: 'slag_brute',
    name: 'Slag Brute',
    title: 'Molten Siege Ogre',
    tier: 'Elite',
    habitat: 'The Crimson Marches',
    accent: '#ff8a3d',
    description: 'Colossal volcanic-plated ogres whose furnace mauls erupt with glowing ember waves.',
    tactic: 'Punish their slow wind-up from range or dodge behind them before the ground slam.',
  },

  // Kingdom IV: The Hollow Dominion (Kingdom of Dominion)
  {
    kind: 'juggernaut',
    name: 'Siege Juggernaut',
    title: 'Walking Iron Gate',
    tier: 'Elite',
    habitat: 'The Hollow Dominion',
    accent: '#c8703b',
    description: 'Fortress-knights sealed inside riveted plate, advancing behind spiked tower shields.',
    tactic: 'Use Destruction shockwaves to crack their guard and open them for Execution.',
  },
  {
    kind: 'chain_knight',
    name: 'Chain-Knight',
    title: 'Gilded Phalanx Sentinel',
    tier: 'Common',
    habitat: 'The Hollow Dominion',
    accent: '#c8a86b',
    description: 'Obedient soldiers bound by golden neck shackles tied directly to Aurex’s writ.',
    tactic: 'Outmaneuver their locked stance with rolling flanks or wide polearm sweeps.',
  },
  {
    kind: 'subjugator',
    name: 'Subjugator Enforcer',
    title: 'Overseer of Chains',
    tier: 'Specialist',
    habitat: 'The Hollow Dominion',
    accent: '#e3bc68',
    description: 'Armored taskmasters wielding barbed fetter-flails that punish hesitant retreats.',
    tactic: 'Time a block against the sweeping lash to disrupt their balance and counter swiftly.',
  },
  {
    kind: 'iron_arbiter',
    name: 'Iron Arbiter',
    title: 'Tribunal Marksman',
    tier: 'Specialist',
    habitat: 'The Hollow Dominion',
    accent: '#d8bc82',
    description: 'Masked gilded enforcers firing decree-inscribed bolts from raised battlements.',
    tactic: 'Sprint between pillars and silence them before multiple Arbiters crossfire.',
  },

  // Kingdom V: The Pale Kingdom (Pale Crusade & Ruin Front)
  {
    id: 'arch_inquisitor_seraphine',
    kind: 'boss',
    portraitSrc: ASSETS.portraitSeraphine,
    name: 'Arch-Inquisitor Seraphine',
    title: 'Scourge of the Ashen Court · Kingdom V Boss',
    tier: 'Boss',
    habitat: 'The Pale Kingdom',
    accent: '#e6d39c',
    description:
      'High executioner of the Pale Crusade who sealed an unholy pact with Morvath. Clad in cracked ivory plate beneath a spiked bronze sun-halo and bladed wings, she swings a smoking silver censer-mace through the marble nave.',
    tactic:
      'Watch for her diving seraph-lance thrust and silver scripture beams; guard her sweeping censer combo and shatter her poise inside the Sanctum of Ash.',
  },
  {
    kind: 'exorcist',
    name: 'Inquisitor Exorcist',
    title: 'Silver-Censer Hunter',
    tier: 'Specialist',
    habitat: 'The Pale Kingdom',
    accent: '#e6d39c',
    description: 'Sanctified zealots firing pale scripture bolts tuned against primordial demon blood.',
    tactic: 'Prioritize them first and dodge perpendicular to their glowing beams.',
  },
  {
    kind: 'valkyrie',
    name: 'Ruin Valkyrie',
    title: 'Winged Spear of Judgment',
    tier: 'Elite',
    habitat: 'The Pale Kingdom',
    accent: '#f0dfaa',
    description: 'Hovering winged zealots armed with radiant lances who dive across white marble squares.',
    tactic: 'Guard their diving thrust to shatter their poise beneath the cathedral arches.',
  },
  {
    kind: 'rot_monk',
    name: 'Rot Monk',
    title: 'Entropic Flagellant',
    tier: 'Common',
    habitat: 'The Pale Kingdom',
    accent: '#b0a695',
    description: 'Ash-wrapped penitents spreading decay and salt-dust wherever their ragged chains drag.',
    tactic: 'Clear packs cleanly with sweeping Sorrow attacks to refill your reservoir.',
  },
  {
    kind: 'penitent_templar',
    name: 'Penitent Templar',
    title: 'Marble Greatsword Zealot',
    tier: 'Elite',
    habitat: 'The Pale Kingdom',
    accent: '#e6e0c8',
    description: 'Towering alabaster-plated knights wielding massive blessed greatswords cracked with rot.',
    tactic: 'Parry their overhead vertical cleave for a devastating execution opening.',
  },

  // Kingdom VI: The Obsidian Depths (Kingdom of Abyss)
  {
    kind: 'wraith',
    name: 'Sorrow Wraith',
    title: 'Mirror-Echo Revenant',
    tier: 'Specialist',
    habitat: 'The Obsidian Depths',
    accent: '#68b4ff',
    description: 'Spectral echoes of drowned scholars drifting above black reflective glass.',
    tactic: 'Interrupt their hovering chant swiftly and drain them dry with Sorrow arts.',
  },
  {
    kind: 'necromancer',
    name: 'Ash Necromancer',
    title: 'Binder of Remnants',
    tier: 'Elite',
    habitat: 'The Obsidian Depths',
    accent: '#9f78ff',
    description: 'Crowned vault sorcerers channeling amethyst barrages from ancient mirror skulls.',
    tactic: 'Close distance rapidly before their overlapping orb volleys fill the vault.',
  },
  {
    kind: 'behemoth',
    name: 'Obsidian Behemoth',
    title: 'Horned Mirror Horror',
    tier: 'Elite',
    habitat: 'The Obsidian Depths',
    accent: '#b47bff',
    description: 'Colossal horned monsters plated in living black glass that shake entire caverns.',
    tactic: 'Chip from range while circling pillars, then finish with Mourning Apocalypse.',
  },
  {
    kind: 'mirror_stalker',
    name: 'Mirror Stalker',
    title: 'Glass-Blade Assassin',
    tier: 'Specialist',
    habitat: 'The Obsidian Depths',
    accent: '#8f6bff',
    description: 'Swift obsidian phantoms that leap from blind corners wielding twin reflective daggers.',
    tactic: 'Keep camera sweeping around turns and block their opening lunge.',
  },

  // Kingdom VII: The Imperial Citadel (Royal Imperial Vanguard)
  {
    kind: 'knight',
    name: 'Imperial Black-Steel Knight',
    title: 'Sallet Palace Sentinel',
    tier: 'Elite',
    habitat: 'The Imperial Citadel',
    accent: '#b6a89a',
    description: 'Veteran oath-bound knights guarding the Emperor’s grand avenue in blackened plate.',
    tactic: 'Time a perfect Guard to break their posture before finishing with an Execution.',
  },
  {
    kind: 'gargoyle',
    name: 'Obsidian Gargoyle',
    title: 'Citadel Spire Watcher',
    tier: 'Elite',
    habitat: 'The Imperial Citadel',
    accent: '#e69a3c',
    description: 'Living basalt sentinels veined with gold fire guarding every imperial bridge.',
    tactic: 'Stay agile around sweeping wing arcs and punish their heavy landing pause.',
  },
  {
    kind: 'sovereign_guard',
    name: 'Sovereign Guard',
    title: 'Gilded Royal Elite',
    tier: 'Elite',
    habitat: 'The Imperial Citadel',
    accent: '#f0d28d',
    description: 'Crown-helmed twin-blade honor guards sworn solely to the First Sovereign.',
    tactic: 'Expect double-arc combos; dodge past the second strike to strike their exposed back.',
  },
  {
    kind: 'imperial_cantor',
    name: 'Imperial Cantor',
    title: 'Solar Bell War-Caster',
    tier: 'Specialist',
    habitat: 'The Imperial Citadel',
    accent: '#ffd18c',
    description: 'Gold-masked choral mages tolling thunderous bells that launch burning solar orbs.',
    tactic: 'Rush through open sightlines and silence them before heavy guards pin you down.',
  },

  // Newly Manifested Kingdom Beasts, Insects, Flora & Colossi (1:1 Field-to-Codex)
  {
    kind: 'ash_maggot',
    name: 'Ember Ash-Maggot',
    title: 'Swarming Cinder Grub',
    tier: 'Common',
    habitat: 'The Ashen Throne',
    accent: '#f07834',
    description: 'Segmented furnace-born larvae that skitter in packs across scorched slate, glowing with molten coals beneath translucent ash plates.',
    tactic: 'Sweep with wide cleaves or area skills before the swarm surrounds your flanks.',
  },
  {
    kind: 'briar_maw',
    name: 'Weeping Briar-Maw',
    title: 'Carnivorous Mire Flora',
    tier: 'Specialist',
    habitat: 'The Weeping Forest',
    accent: '#4ae0b0',
    description: 'Towering demonic snap-plants rooted beside poisoned teal pools, whipping barbed vines and snapping luminescent tooth-filled maws.',
    tactic: 'Bait out their radial vine lash, then dash in to sever the stem or strike from flight.',
  },
  {
    kind: 'cinder_scarab',
    name: 'Cinder Scarab',
    title: 'Armored Magma Beetle',
    tier: 'Elite',
    habitat: 'The Crimson Marches',
    accent: '#ff5228',
    description: 'Bull-sized volcanic beetles encased in glossy obsidian carapace split with glowing magma seams that charge like living battering rams.',
    tactic: 'Sidestep their telegraphed bull-rush and break their posture with heavy Ruin strikes.',
  },
  {
    kind: 'gilded_colossus',
    name: 'Gilded Shield-Colossus',
    title: 'Hammered-Gold Vault Giant',
    tier: 'Elite',
    habitat: 'The Hollow Dominion',
    accent: '#f0c45c',
    description: 'Towering treasury automatons carrying cathedral-door shields of hammered gold that deflect frontal light blows with deafening clangs.',
    tactic: 'Flank behind their active shield wall or shatter their guard with heavy RMB slams.',
  },
  {
    kind: 'seraph_moth',
    name: 'Pale Seraph-Moth',
    title: 'Airborne Plague Lepidoptera',
    tier: 'Specialist',
    habitat: 'The Pale Kingdom',
    accent: '#dce4ff',
    description: 'Silent porcelain-winged moths drifting high beneath golden radiance, dusting battlefields with blinding plague spores and dives.',
    tactic: 'Take flight with double-Space wings or lock on with ranged weaponry to ground them.',
  },
  {
    kind: 'void_arachnid',
    name: 'Mirror Void-Arachnid',
    title: 'Phase-Blinking Glass Spider',
    tier: 'Specialist',
    habitat: 'The Obsidian Depths',
    accent: '#a970ff',
    description: 'Eight-legged obsidian predators crowned with violet mirror-crystal abdomens that shatter space to teleport directly behind prey.',
    tactic: 'Listen for the phase chime and roll sideways immediately as they blink into your rear.',
  },
  {
    kind: 'imperial_manticore',
    name: 'Imperial Manticore',
    title: 'Armored Scorpion-Lion',
    tier: 'Elite',
    habitat: 'The Imperial Citadel',
    accent: '#e8a84c',
    description: 'Royal war-beasts clad in gilded black plate, combining a roaring lion frame with a towering venomous scorpion tail that lashes at speed.',
    tactic: 'Watch for the crouch before their pouncing charge and punish the tail recovery.',
  },
];

export const DEFAULT_SAVE: PlayerSave = {
  version: 1,
  level: 1,
  xp: 0,
  essence: 120,
  skillPoints: 1,
  attributePoints: 2,
  attributes: {
    strength: 5,
    vitality: 5,
    endurance: 5,
    sorcery: 5,
  },
  weapon: 'griefbringer',
  unlockedWeapons: ['griefbringer'],
  weaponUpgrades: { griefbringer: 0 },
  unlockedSkills: [],
  retainerRanks: {
    first_knight: 0,
    grand_vizier: 0,
    royal_magister: 0,
    blood_steward: 0,
    royal_huntress: 0,
    high_priest: 0,
  },
  retainerSkillRanks: {},
  retainerSkillBranches: {
    first_knight: 'a',
    grand_vizier: 'a',
    royal_magister: 'a',
    blood_steward: 'a',
    royal_huntress: 'a',
    high_priest: 'a',
  },
  conqueredRegions: [],
  fragments: [],
  unlockedEndings: [],
  selectedRegion: 'ashen_throne',
  lastSanctuary: null,
  litSanctuaryIds: [],
  totalKills: 0,
  totalExecutions: 0,
  newGamePlus: 0,
  lastSavedAt: Date.now(),
};

const SAVE_KEY = 'sovereign_of_sorrow_save_v1';

export function loadSave(): PlayerSave {
  try {
    const raw = window.localStorage.getItem(SAVE_KEY);
    if (!raw) return structuredClone(DEFAULT_SAVE);
    const parsed = JSON.parse(raw) as Partial<PlayerSave>;
    return {
      ...structuredClone(DEFAULT_SAVE),
      ...parsed,
      attributes: {
        ...DEFAULT_SAVE.attributes,
        ...(parsed.attributes || {}),
      },
      retainerRanks: {
        ...DEFAULT_SAVE.retainerRanks,
        ...(parsed.retainerRanks || {}),
      },
      retainerSkillRanks: {
        ...(parsed.retainerSkillRanks || {}),
      },
      retainerSkillBranches: {
        ...DEFAULT_SAVE.retainerSkillBranches,
        ...(parsed.retainerSkillBranches || {}),
      },
      weaponUpgrades: {
        ...DEFAULT_SAVE.weaponUpgrades,
        ...(parsed.weaponUpgrades || {}),
      },
      lastSanctuary: parsed.lastSanctuary ?? null,
      litSanctuaryIds: Array.isArray(parsed.litSanctuaryIds) ? parsed.litSanctuaryIds : [],
    };
  } catch {
    return structuredClone(DEFAULT_SAVE);
  }
}

export function persistSave(save: PlayerSave): void {
  try {
    window.localStorage.setItem(
      SAVE_KEY,
      JSON.stringify({ ...save, lastSavedAt: Date.now() }),
    );
  } catch {
    // ignore storage errors
  }
}

export function xpForLevel(level: number): number {
  return Math.round(120 + (level - 1) * 85 + Math.pow(level - 1, 1.35) * 28);
}

export function getWeaponById(id: WeaponId): WeaponDef {
  return WEAPONS.find((w) => w.id === id) || WEAPONS[0];
}

export interface WeaponStrengthProfile {
  element: 'fire' | 'ice' | 'lightning' | 'poison' | 'bleed' | 'root' | 'void' | 'holy' | 'wind';
  color: number;
  hex: string;
  label: string;
  dmgBonus: number;
  critBonus: number;
  staggerBonus: number;
  lifestealPct: number;
  statusDescription: string;
  rmbName: string;
  rmbDescription: string;
  fullLore: string;
}

export function getWeaponStrengths(w: WeaponDef): WeaponStrengthProfile {
  const key = `${w.id} ${w.name} ${w.category} ${w.description}`.toLowerCase();
  const baseRmbName =
    w.rmbName ??
    (w.id === 'tarot_of_ash'
      ? 'Fate Draw'
      : w.id === 'phantom_deck'
      ? 'Royal Flush'
      : w.id === 'soul_flintlock'
      ? 'Deadeye'
      : w.id === 'organ_pipe_cannon'
      ? 'Crescendo'
      : w.id === 'clockwork_saw'
      ? 'Overdrive'
      : w.id === 'ribcage_flail'
      ? 'Cyclone'
      : w.id === 'parasite_symbiote'
      ? 'Siphon'
      : w.id === 'prism_kaleidoscope'
      ? 'Starburst'
      : w.id === 'swarm_urn'
      ? 'Plague'
      : w.id === 'astral_spellsword'
      ? 'Moonwave'
      : w.id === 'sovereign_arsenal' || w.id === 'eclipse_bladeswarm'
      ? 'Gate Volley'
      : w.id === 'bone_shotgun'
      ? 'Dragonsbreath'
      : w.id === 'soul_lance_rail'
      ? 'Railbeam'
      : w.id === 'blood_scythe'
      ? 'Harvest'
      : w.id === 'phantom_chakram' || w.id === 'chain_chakram_twin'
      ? 'Orbit Rend'
      : w.isRanged
      ? 'Art Volley'
      : 'Blade Art');

  const baseRmbDesc =
    w.rmbDescription ??
    (w.rangedStyle === 'cards'
      ? 'Deals an explosive fanned spread of razor-edged cards that slice straight through advancing lines and trigger bonus elemental effects.'
      : w.rangedStyle === 'chakram'
      ? 'Launches spinning boomerang rings that carve through targets on the outward arc and tear back through them on return.'
      : w.rangedStyle === 'summon_swords'
      ? 'Calls forth a floating storm of phantom blades that streak outward and curve relentlessly toward locked targets.'
      : w.rangedStyle === 'spellsword'
      ? 'Unleashes a wide soaring crescent wave of arcane steel that cleaves every enemy downrange.'
      : w.isRanged
      ? `Releases a heightened ${baseRmbName} barrage scaled to your damage and sorcery, shattering guard stances and stacking status.`
      : `Executes ${baseRmbName}, breaking active enemy shields, staggering armored foes, and triggering a sweeping shockwave.`);

  let element: WeaponStrengthProfile['element'] = 'void';
  let color = 0xb47bff;
  let hex = '#b47bff';
  let label = 'VOID';
  let dmgBonus = 1.1;
  let critBonus = 0.1;
  let staggerBonus = 1.15;
  let lifestealPct = 0.03;
  let statusDescription = 'Inflicts Void Curse: erodes enemy defenses, grants bonus Sorrow essence, and siphons 3% damage back as health.';

  if (/frost|ice|winter|glacier|chill|cryo|rime|snow|hail|cold|mourning_bow|parasol/.test(key)) {
    element = 'ice'; color = 0x7fd8ff; hex = '#7fd8ff'; label = 'FROST';
    dmgBonus = 1.06; critBonus = 0.08; staggerBonus = 1.12; lifestealPct = 0;
    statusDescription = 'Inflicts Frost: slows movement and attack speed heavily, with a strong chance to encase enemies solid in ice spikes.';
  } else if (/storm|thunder|lightning|volt|railgun|tempest|spark|arc|shock|clockwork|grimoire/.test(key)) {
    element = 'lightning'; color = 0xffe96e; hex = '#ffe96e'; label = 'SHOCK';
    dmgBonus = 1.1; critBonus = 0.14; staggerBonus = 1.24; lifestealPct = 0;
    statusDescription = 'Inflicts Shock: interrupts enemy casting, shreds poise bars rapidly, and chains arcs of bonus lightning damage.';
  } else if (/plague|blight|poison|venom|rot|parasite|spore|acid|pest|moth|swarm|fung/.test(key)) {
    element = 'poison'; color = 0x78e86e; hex = '#78e86e'; label = 'POISON';
    dmgBonus = 1.04; critBonus = 0.04; staggerBonus = 1.0; lifestealPct = 0.04;
    statusDescription = 'Inflicts Poison: stacks venomous damage-over-time that melts high-health foes while draining 4% life per hit.';
  } else if (/thorn|vine|root|anchor|chain|ribcage|snare|web|grave|prison|shackle|flail|kusarigama/.test(key)) {
    element = 'root'; color = 0x5fd49a; hex = '#5fd49a'; label = 'ROOTED';
    dmgBonus = 1.08; critBonus = 0.06; staggerBonus = 1.38; lifestealPct = 0;
    statusDescription = 'Inflicts Rooted: snares enemies to the stone floor in spectral shackles, preventing dodges and delivering heavy stagger.';
  } else if (/blood|crimson|bleed|scythe|fang|claw|rend|carve|katana|guillotine|sanguine|butcher|tarot|oathbreaker/.test(key)) {
    element = 'bleed'; color = 0xd92638; hex = '#d92638'; label = 'BLEED';
    dmgBonus = 1.12; critBonus = 0.16; staggerBonus = 1.05; lifestealPct = 0.06;
    statusDescription = 'Inflicts Bleed: opens rapid arterial hemorrhage damage-over-time, raises crit chance markedly, and heals 6% of damage dealt.';
  } else if (/flame|fire|hell|cinder|ember|pyro|ash|sun|solar|inferno|magma|slag|burn|ruinbreaker|cataclysm|twin eclipse/.test(key)) {
    element = 'fire'; color = 0xff7a24; hex = '#ff7a24'; label = 'BURN';
    dmgBonus = 1.18; critBonus = 0.08; staggerBonus = 1.22; lifestealPct = 0;
    statusDescription = 'Inflicts Burn: sears armor with persistent flames that deal heavy damage-over-time and boost raw strike output by +18%.';
  } else if (/seraph|holy|radiant|saint|halo|bell|organ|harp|gold|gilded|divine|judgment/.test(key)) {
    element = 'holy'; color = 0xf5d678; hex = '#f5d678'; label = 'SMITE';
    dmgBonus = 1.14; critBonus = 0.12; staggerBonus = 1.15; lifestealPct = 0.03;
    statusDescription = 'Inflicts Smite: calls down radiant judgment sparks that punish unholy foes, shatter poise, and restore 3% HP on hit.';
  } else if (/fan|wind|gale|zephyr|feather|wing|cyclon|kunai/.test(key)) {
    element = 'wind'; color = 0x9ef0e8; hex = '#9ef0e8'; label = 'GALE';
    dmgBonus = 1.05; critBonus = 0.18; staggerBonus = 1.08; lifestealPct = 0;
    statusDescription = 'Inflicts Gale: grants blistering attack cadence, +18% critical chance, and sweeping knockback gusts on combo finishers.';
  }

  const fullLore =
    w.longDescription ??
    `${w.description} Balanced for ${w.style.toLowerCase()}, this ${w.isRanged ? 'ranged armament' : 'close-quarters relic'} channels ${label.toLowerCase()} resonance across every strike. ${statusDescription} In battle it excels with ${Math.round(w.damageMult * 100)}% base damage scaling, ${Math.round(w.speedMult * 100)}% attack tempo, and ${Math.round(w.staggerMult * 100)}% poise break power.`;

  return {
    element,
    color,
    hex,
    label,
    dmgBonus,
    critBonus,
    staggerBonus,
    lifestealPct,
    statusDescription,
    rmbName: baseRmbName,
    rmbDescription: baseRmbDesc,
    fullLore,
  };
}

export function getRegionById(id: RegionId): RegionDef {
  return REGIONS.find((r) => r.id === id) || REGIONS[0];
}

export function getRetainerUpgradeCost(retainer: RetainerDef, rank: number): number {
  return Math.round(retainer.baseCost * Math.pow(retainer.costScale, rank));
}

export function getRetainerSkillCost(node: RetainerSkillNodeDef, rank: number): number {
  return Math.round(node.baseCost * (1 + rank * 0.55));
}

export function computeDerivedStats(save: PlayerSave): DerivedStats {
  const has = (id: string) => save.unlockedSkills.includes(id);
  const wpn = getWeaponById(save.weapon);
  const wpnRank = save.weaponUpgrades[save.weapon] || 0;
  const r = save.retainerRanks;
  const { strength, vitality, endurance, sorcery } = save.attributes;

  // Sum active Retainer Skill Tree bonuses (Core always applies; Tier 2/3 follow chosen active branch!)
  let tsHp = 0;
  let tsSorrow = 0;
  let tsStam = 0;
  let tsDmgPct = 0;
  let tsSorrowGainPct = 0;
  let tsCrit = 0;
  let tsRegen = 0;
  let tsHarvestPct = 0;
  let tsArmor = 0;
  let tsSpeedPct = 0;
  let tsDestCostPct = 0;
  let tsFlaskMax = 0;
  let tsFlaskHeal = 0;
  let tsStamRegenPct = 0;
  let tsApocDur = 0;

  const skRanks = save.retainerSkillRanks || {};
  const skBranches = save.retainerSkillBranches || {};
  for (const node of RETAINER_SKILL_TREES) {
    const rank = skRanks[node.id] || 0;
    if (rank <= 0) continue;
    if (node.branch !== 'core') {
      const activeBranch = skBranches[node.retainerId] || 'a';
      if (node.branch !== activeBranch) continue;
    }
    const b = node.bonusPerRank;
    if (b.maxHp) tsHp += b.maxHp * rank;
    if (b.maxSorrow) tsSorrow += b.maxSorrow * rank;
    if (b.maxStamina) tsStam += b.maxStamina * rank;
    if (b.baseDamagePct) tsDmgPct += b.baseDamagePct * rank;
    if (b.sorrowBonusPct) tsSorrowGainPct += b.sorrowBonusPct * rank;
    if (b.critChance) tsCrit += b.critChance * rank;
    if (b.hpRegen) tsRegen += b.hpRegen * rank;
    if (b.harvestBonusPct) tsHarvestPct += b.harvestBonusPct * rank;
    if (b.armorReduction) tsArmor += b.armorReduction * rank;
    if (b.moveSpeedPct) tsSpeedPct += b.moveSpeedPct * rank;
    if (b.destructionCostPct) tsDestCostPct += b.destructionCostPct * rank;
    if (b.flaskMax) tsFlaskMax += b.flaskMax * rank;
    if (b.flaskHeal) tsFlaskHeal += b.flaskHeal * rank;
    if (b.staminaRegenPct) tsStamRegenPct += b.staminaRegenPct * rank;
    if (b.apocalypseDuration) tsApocDur += b.apocalypseDuration * rank;
  }

  const maxHp =
    190 +
    vitality * 24 +
    save.level * 12 +
    r.high_priest * 25 +
    tsHp +
    (has('sov_1') ? 45 : 0);

  const maxSorrow =
    100 +
    sorcery * 8 +
    r.royal_magister * 12 +
    tsSorrow +
    (has('sorrow_3') ? 40 : 0);

  const maxStamina = 100 + endurance * 8 + tsStam + (has('sov_2') ? 25 : 0);

  const baseDamage =
    (28 + strength * 4.5 + save.level * 2.2) *
    wpn.damageMult *
    (1 + wpnRank * 0.14) *
    (1 + r.first_knight * 0.08 + tsDmgPct);

  const sorrowBonus =
    1 + sorcery * 0.045 + (has('sorrow_1') ? 0.2 : 0) + (wpn.sorrowGainMult - 1) + tsSorrowGainPct;

  const destructionCost = Math.max(
    12,
    Math.round(
      28 *
        Math.max(0.45, 1 - r.royal_magister * 0.06 - tsDestCostPct) *
        (has('dest_3') ? 0.85 : 1),
    ),
  );

  const critChance = Math.min(0.65, 0.08 + r.royal_huntress * 0.05 + sorcery * 0.008 + tsCrit);
  const hpRegen = r.high_priest * 0.9 + tsRegen;
  const harvestBonus = 1 + r.grand_vizier * 0.12 + tsHarvestPct + (has('sov_3') ? 0.3 : 0);
  const armorReduction = Math.min(
    0.6,
    save.conqueredRegions.length * 0.02 +
      (has('sov_1') ? 0.08 : 0) +
      (has('sov_4') ? 0.12 : 0) +
      tsArmor,
  );
  const moveSpeed = 7.4 * (1 + r.royal_huntress * 0.05 + (has('sov_4') ? 0.15 : 0) + tsSpeedPct);
  const apocalypseDuration = 10 + (has('sorrow_4') ? 5 : 0) + tsApocDur;
  const flaskMax = 2 + Math.ceil(r.blood_steward / 2) + tsFlaskMax;
  const flaskHeal = Math.min(0.95, 0.42 + r.blood_steward * 0.05 + tsFlaskHeal);
  const staminaRegen = 34 * (has('sov_2') ? 1.25 : 1) * (1 + tsStamRegenPct);

  return {
    maxHp: Math.round(maxHp),
    maxSorrow: Math.round(maxSorrow),
    maxStamina: Math.round(maxStamina),
    baseDamage,
    sorrowBonus,
    destructionCost,
    critChance,
    hpRegen,
    harvestBonus,
    armorReduction,
    moveSpeed,
    apocalypseDuration,
    flaskMax,
    flaskHeal,
    staminaRegen,
  };
}

export function getActNumber(save: PlayerSave): number {
  const c = save.conqueredRegions.length;
  if (c === 0) return 1;
  if (c <= 1) return 2;
  if (c <= 3) return 3;
  if (c <= 5) return 4;
  return 5;
}

export function isRegionUnlocked(save: PlayerSave, regionId: RegionId): boolean {
  const idx = REGIONS.findIndex((r) => r.id === regionId);
  if (idx <= 0) return true;
  if (save.conqueredRegions.includes(regionId)) return true;
  return save.conqueredRegions.includes(REGIONS[idx - 1].id);
}
