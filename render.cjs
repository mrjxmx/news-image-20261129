// Front-page renderer for the make.fun news-image-20261129 entry.
// Builds frontpage.html from the day's story data and screenshots it to
// entry.png at exactly 1024x1024 with the puppeteer install in radar-tools.
// All artwork is drawn here as inline SVG; no photographs are used.
const fs = require('node:fs');
const path = require('node:path');
const puppeteer = require(path.join(process.env.HOME, 'workspace/makefun/radar-tools/node_modules/puppeteer'));

const DAY = 'Sunday 29 November 2026';

// Category colours, shared by chips, briefs dots and map pins.
const CAT = {
  POLITICS: '#31435f', CONFLICT: '#a31621', JUSTICE: '#5b3a7e',
  ENERGY: '#b35c12', TECHNOLOGY: '#0f6b6b', HEALTH: '#1e7a4f',
  ECONOMY: '#1e6b3a', SPORT: '#5a5a5a', DISASTER: '#b8860b',
  SCIENCE: '#274156',
};
const REGION_DOT = {
  EUROPE: '#2b5ea7', 'MIDDLE EAST': '#c46a1b', ASIA: '#7a4fa3',
  AFRICA: '#2e8b3a', AMERICAS: '#c0392b', OCEANIA: '#0f8b8d',
};

// The twelve featured stories. Every fact below was reported on the day.
const CARDS = [
  {
    n: 1, cat: 'POLITICS', region: 'EUROPE', place: 'MADRID', chip: 'CONFIRMED', time: '08:00 UTC',
    head: 'Spain votes in snap election with Vox in reach of power',
    body: '350 deputies and 209 senators are chosen today. Polls put Feijóo\u2019s People\u2019s Party first \u2014 and it may need far-right Vox to govern.',
    src: 'Guardian \u00b7 BBC \u00b7 CNBC', scene: 'spain',
  },
  {
    n: 2, cat: 'CONFLICT', region: 'MIDDLE EAST', place: 'STRAIT OF HORMUZ', chip: 'REPORTED', time: '05:40 UTC',
    head: 'Iran says two tankers hit mines in Hormuz; one ablaze',
    body: 'The Revolutionary Guards report mine strikes as the US blockade of Iranian ports holds. The dollar passed 3 million rials, a record.',
    src: 'Middle East Eye \u00b7 CBS News', scene: 'hormuz',
  },
  {
    n: 3, cat: 'CONFLICT', region: 'EUROPE', place: 'KYIV', chip: 'REPORTED', time: '06:15 UTC',
    head: 'Russia claims 1,246 drones downed; strikes kill at least 10',
    body: 'Moscow reports one of the war\u2019s biggest drone nights. Zelenskyy offers a front-line freeze for talks and rejects paying for the war.',
    src: 'CBS News \u00b7 Le Monde \u00b7 Al Jazeera', scene: 'ukraine',
  },
  {
    n: 4, cat: 'CONFLICT', region: 'MIDDLE EAST', place: 'RIYADH', chip: 'CONFIRMED', time: '07:30 UTC',
    head: 'Pakistan sends troops to Saudi Arabia after Houthi attacks',
    body: 'The coalition says it intercepted ballistic missiles aimed at Riyadh and the Eastern Province. The Houthis threaten Red Sea ports.',
    src: 'France 24 \u00b7 Al Jazeera \u00b7 CBS News', scene: 'riyadh',
  },
  {
    n: 5, cat: 'CONFLICT', region: 'ASIA', place: 'SHAN STATE', chip: 'REPORTED', time: '04:50 UTC',
    head: 'Myanmar airstrikes kill more than 60, wedding among targets',
    body: 'Four strikes over three days hit a wedding venue in Mobye and a market in Mrauk-U, witnesses and the NUG say.',
    src: 'Guardian \u00b7 BBC \u00b7 AFP', scene: 'myanmar',
  },
  {
    n: 6, cat: 'JUSTICE', region: 'ASIA', place: 'THE HAGUE', chip: 'CONFIRMED', time: '09:00 UTC',
    head: 'Duterte, 81, goes on trial at the ICC over drug-war killings',
    body: 'The former Philippine president faces crimes-against-humanity charges over a crackdown that killed thousands.',
    src: 'Guardian \u00b7 BBC \u00b7 Al Jazeera', scene: 'icc',
  },
  {
    n: 7, cat: 'POLITICS', region: 'MIDDLE EAST', place: 'JERUSALEM', chip: 'CONFIRMED', time: '07:05 UTC',
    head: 'Netanyahu meets Eisenkot over a rotating premiership',
    body: 'Netanyahu offers to let his rival serve first in a unity rotation. The deadline to form a government runs out in about a week.',
    src: 'BBC \u00b7 France 24 \u00b7 Al Jazeera', scene: 'israel',
  },
  {
    n: 8, cat: 'ENERGY', region: 'AMERICAS', place: 'SOUTH ATLANTIC', chip: 'CONFIRMED', time: '10:20 UTC',
    head: 'Tribunal votes 18\u20133 against Argentina on Falklands oil',
    body: 'The tribunal holds sovereignty lies outside its remit, so the bid to halt Sea Lion fails and drilling can proceed.',
    src: 'BBC \u00b7 CBS News \u00b7 MercoPress', scene: 'falklands',
  },
  {
    n: 9, cat: 'TECHNOLOGY', region: 'ASIA', place: 'PYONGYANG', chip: 'REPORTED', time: '03:35 UTC',
    head: 'Binance hack blamed on North Korea; $6.3bn taken in minutes',
    body: 'The exchange theft shook crypto prices. World Liberty\u2019s token fell over 50% overnight and the firm blamed Binance for the losses.',
    src: 'Yonhap \u00b7 CNBC \u00b7 Asharq Al-Awsat', scene: 'binance',
  },
  {
    n: 10, cat: 'HEALTH', region: 'AFRICA', place: 'ENTEBBE', chip: 'REPORTED', time: '06:45 UTC',
    head: 'Uganda starts Africa\u2019s first mRNA Ebola vaccine trial',
    body: 'The trial targets the Bundibugyo strain, which has no licensed vaccine. UVRI is running it together with Moderna.',
    src: 'Africanews', scene: 'uganda',
  },
  {
    n: 11, cat: 'ECONOMY', region: 'AFRICA', place: 'LAGOS', chip: 'REPORTED', time: '09:40 UTC',
    head: 'Dangote refinery plans an IPO valued near $47 billion',
    body: 'Listing the giant refinery would be Africa\u2019s biggest stock-market debut and could draw large new investment into Nigerian industry.',
    src: 'CNBC', scene: 'dangote',
  },
  {
    n: 12, cat: 'SPORT', region: 'AMERICAS', place: 'S\u00c3O PAULO', chip: 'CONFIRMED', time: '01:55 UTC',
    head: 'Palmeiras beat Estudiantes 1\u20130 to lift the Libertadores',
    body: 'One goal seals Palmeiras\u2019 fourth Copa Libertadores title. In the MLS playoffs, Son Heung-min scored twice as LAFC beat St. Louis.',
    src: 'FIFA \u00b7 Yonhap', scene: 'palmeiras',
  },
];

// One-line briefs, numbered 13-35. [region, city, text, source]
const BRIEFS = [
  ['EUROPE', 'Vienna', 'OPEC+ meets on 2027 quotas as the UAE quits', 'Reuters'],
  ['EUROPE', 'Paris', 'S&P turns France\u2019s A+ outlook negative', 'France 24'],
  ['AMERICAS', 'Indiana', 'United Fidelity Bank shut; $5.9bn, biggest US failure since 2024', 'CNN'],
  ['OCEANIA', 'Melbourne', 'Coalition wins Victoria; Wilson first woman elected premier', 'Guardian'],
  ['ASIA', 'Taipei', 'DPP gains in local elections; KMT holds capital', 'BBC'],
  ['ASIA', 'Beijing', 'Reunification \u201ccannot be stopped\u201d, China says', 'Al Jazeera'],
  ['EUROPE', 'Geneva', 'Measles deaths hit a historic low, WHO says', 'Africanews'],
  ['EUROPE', 'Tirana', 'Student protests turn violent; 30 injured', 'AFP'],
  ['EUROPE', 'Tbilisi', 'Tens of thousands march for an EU path', 'Tagesschau'],
  ['EUROPE', 'London', 'Welfare dept pulls systems offline after cyberattack', 'Guardian'],
  ['AMERICAS', 'Washington', 'Hackers reported inside Air Force Cloud One', 'Euronews'],
  ['AMERICAS', 'San Francisco', 'OpenAI countersues Apple over trade secrets', 'BBC'],
  ['EUROPE', 'Bern', 'Swiss vote on easing weapons exports', 'Al Jazeera'],
  ['ASIA', 'Tokyo', 'Births rise for the first time in 11 years', 'Japan Times'],
  ['ASIA', 'Tokyo', 'Malinin wins NHK Trophy, 9th straight Grand Prix', 'Guardian'],
  ['AMERICAS', 'Siguatepeque', 'Bus falls into ravine: 9 dead, 28 hurt', 'Reuters'],
  ['ASIA', 'Incheon', 'Two vessels collide; PM orders all-out rescue', 'Yonhap'],
  ['AMERICAS', 'Guayaquil', 'El Ni\u00f1o floods swamp Peru and Ecuador', 'Guardian'],
  ['AFRICA', 'Johannesburg', 'Mashaba elected mayor in ANC coalition deal', 'Africanews'],
  ['ASIA', 'Vientiane', 'Laos leaves the UN least-developed list', 'SCMP'],
  ['ASIA', 'Orbit', 'Pakistan\u2019s second astronaut flies with China', 'BBC Urdu'],
  ['EUROPE', 'Berlin', 'Ministers weigh a \u20ac10bn astronaut programme', 'Guardian'],
  ['OCEANIA', 'Canberra', 'Matildas beat Colombia 3\u20131; Catley\u2019s 150th cap', 'ABC'],
];

// The day in numbers: [figure, caption]
const STATS = [
  ['1,246', 'Ukrainian drones Russia says it downed overnight'],
  ['$6.3bn', 'taken in the Binance hack blamed on North Korea'],
  ['60+', 'killed in Myanmar airstrikes over three days'],
  ['18\u20133', 'tribunal vote against Argentina\u2019s Falklands bid'],
  ['$47bn', 'value put on the Dangote refinery listing'],
  ['\u20ac10bn', 'European astronaut programme before ministers'],
  ['350', 'deputies chosen in Spain\u2019s snap election'],
];

// Map pins for the 12 cards: [card number, lon, lat]
const PINS = [
  [1, -3.7, 40.4], [2, 56.3, 26.8], [3, 30.5, 50.4], [4, 46.7, 24.6],
  [5, 97.6, 19.5], [6, 4.3, 52.1], [7, 35.2, 31.8], [8, -58.6, -51.7],
  [9, 125.8, 39.0], [10, 32.4, 0.1], [11, 3.4, 6.5], [12, -46.6, -23.6],
];

// ---- Vignettes: small flat SVG scenes, each annotated with real story data.
const LBL = (x, y, s, anchor = 'start') =>
  `<text x="${x}" y="${y}" font-family="DejaVu Sans" font-weight="bold" font-size="10.5" fill="#ffffff" text-anchor="${anchor}" letter-spacing="0.4">${s}</text>`;
const SCENES = {
  spain: `<rect width="300" height="46" fill="#8c2b23"/>
    <rect x="0" y="0" width="300" height="9" fill="#c9a227"/><rect x="0" y="37" width="300" height="9" fill="#c9a227"/>
    <rect x="118" y="12" width="64" height="24" rx="2" fill="#e8e2d2"/><rect x="128" y="6" width="44" height="16" rx="2" fill="#f4efe2" stroke="#999"/>
    <path d="M138 14 l5 5 l9 -9" stroke="#a31621" stroke-width="2.6" fill="none"/>
    <rect x="112" y="33" width="76" height="4" fill="#5d1a14"/>
    ${LBL(10, 28, '350 SEATS')} ${LBL(290, 28, 'POLLS OPEN', 'end')}`,
  hormuz: `<rect width="300" height="46" fill="#16213e"/>
    <path d="M0 0 h300 v10 q-60 8 -120 2 q-90 -8 -180 2 z" fill="#cbb98a"/>
    <path d="M0 46 h300 v-9 q-70 -9 -140 -2 q-80 7 -160 -3 z" fill="#cbb98a"/>
    <g fill="#0d1526"><rect x="152" y="19" width="52" height="7"/><rect x="170" y="13" width="16" height="6"/><rect x="146" y="24" width="6" height="4"/><rect x="204" y="24" width="6" height="4"/></g>
    <g stroke="#e8e2d2" fill="none" stroke-width="1.4"><circle cx="118" cy="24" r="4"/><path d="M118 17 v-4 M118 35 v-4 M111 24 h-4 M129 24 h-4 M113 19 l-3 -3 M123 19 l3 -3 M113 29 l-3 3 M123 29 l3 3"/></g>
    <path d="M228 20 q12 -6 20 2" stroke="#e2574c" stroke-width="2" fill="none"/>
    ${LBL(8, 27, '2 TANKERS HIT')} ${LBL(292, 27, 'RIAL 3M / $', 'end')}`,
  ukraine: `<rect width="300" height="46" fill="#101c33"/>
    <g fill="#050a14"><rect x="8" y="26" width="26" height="20"/><rect x="42" y="20" width="20" height="26"/><rect x="238" y="24" width="24" height="22"/><rect x="268" y="18" width="22" height="28"/></g>
    <g stroke="#dfe7f2" stroke-width="1.8"><path d="M60 12 l10 10 M70 12 l-10 10"/><path d="M120 8 l9 9 M129 8 l-9 9"/><path d="M196 14 l9 9 M205 14 l-9 9"/><path d="M88 22 l7 7 M95 22 l-7 7"/><path d="M228 8 l8 8 M236 8 l-8 8"/></g>
    <g fill="#ffd98a"><circle cx="65" cy="17" r="2.2"/><circle cx="124" cy="12" r="2.2"/><circle cx="200" cy="18" r="2.2"/></g>
    ${LBL(8, 43, '1,246 DOWNED (RU CLAIM)')} ${LBL(292, 43, '\u226510 KILLED', 'end')}`,
  riyadh: `<rect width="300" height="46" fill="#1e4d2b"/>
    <path d="M30 32 q60 -22 120 -18 q70 4 120 -8" stroke="#ffd98a" stroke-width="2" fill="none" stroke-dasharray="5 4"/>
    <g fill="#0d2413"><path d="M196 10 l26 6 l-24 5 l4 6 l-8 1 l-3 -6 l-14 2 z"/><rect x="48" y="30" width="8" height="10"/><rect x="64" y="30" width="8" height="10"/><rect x="80" y="30" width="8" height="10"/></g>
    <path d="M110 14 q10 10 4 22 M132 10 q12 12 6 26" stroke="#e2574c" stroke-width="2" fill="none"/>
    ${LBL(8, 43, 'TROOPS DEPLOYED')} ${LBL(292, 43, 'MISSILES INTERCEPTED', 'end')}`,
  myanmar: `<rect width="300" height="46" fill="#4a2c4e"/>
    <g fill="#241028"><path d="M0 46 v-12 l24 -8 l14 8 v12 z"/><path d="M52 46 v-9 l20 -7 l12 7 v9 z"/><path d="M226 46 v-10 l22 -8 l14 8 v10 z"/></g>
    <g fill="#12081a"><path d="M120 8 l34 5 l-30 5 l6 5 l-10 1 l-4 -5 l-16 1 z"/></g>
    <g stroke="#ffb347" stroke-width="1.8"><path d="M96 30 l3 6 M104 28 l1 7 M88 28 l-2 7"/><path d="M238 26 l3 6 M246 24 l1 7"/></g>
    <g fill="#ffb347"><circle cx="99" cy="26" r="2.4"/><circle cx="241" cy="22" r="2.4"/></g>
    ${LBL(8, 43, '60+ KILLED')} ${LBL(292, 43, 'WEDDING VENUE HIT', 'end')}`,
  icc: `<rect width="300" height="46" fill="#2c3e50"/>
    <path d="M96 6 h108 l10 9 h-128 z" fill="#d8d2c0"/>
    <g fill="#e8e2d2"><rect x="106" y="17" width="9" height="18"/><rect x="128" y="17" width="9" height="18"/><rect x="150" y="17" width="9" height="18"/><rect x="172" y="17" width="9" height="18"/><rect x="194" y="17" width="9" height="18"/></g>
    <rect x="98" y="37" width="114" height="4" fill="#d8d2c0"/>
    <polygon points="250,10 274,18 270,27 246,19" fill="#ffd98a"/>
    <polygon points="257,23 279,37 275,41 253,27" fill="#ffd98a"/>
    <rect x="244" y="41" width="34" height="3.4" fill="#ffd98a"/>
    ${LBL(8, 28, 'TRIAL OPENS')} ${LBL(8, 43, 'AGED 81')}`,
  israel: `<rect width="300" height="46" fill="#31435f"/>
    <ellipse cx="150" cy="26" rx="52" ry="12" fill="#22314a"/>
    <g fill="#0e1a2e"><rect x="102" y="12" width="14" height="14" rx="2"/><rect x="184" y="12" width="14" height="14" rx="2"/></g>
    <path d="M120 9 a38 13 0 0 1 52 -2" stroke="#ffd98a" stroke-width="2" fill="none"/><path d="M172 4 l4 7 l-8 0 z" fill="#ffd98a"/>
    <path d="M180 40 a38 13 0 0 1 -52 2" stroke="#ffd98a" stroke-width="2" fill="none"/><path d="M128 45 l-4 -7 l8 0 z" fill="#ffd98a"/>
    ${LBL(8, 28, 'ROTATION OFFER')} ${LBL(292, 28, 'DEADLINE \u2248 1 WEEK', 'end')}`,
  falklands: `<rect width="300" height="46" fill="#0f4c4c"/>
    <path d="M30 30 q14 -10 26 -2 q10 6 -2 12 q-16 6 -24 -2 z" fill="#e8e2d2"/>
    <path d="M66 34 q10 -7 18 -1 q7 5 -2 9 q-11 4 -16 -1 z" fill="#e8e2d2"/>
    <g stroke="#0a2e2e" stroke-width="2.4"><path d="M196 38 v-20 M182 18 h30 M189 18 v-6 h16 v6"/></g>
    <rect x="176" y="38" width="46" height="3" fill="#0a2e2e"/>
    <path d="M240 14 q8 6 0 12 q-8 -6 0 -12" fill="#ffd98a"/>
    ${LBL(8, 16, '18\u20133 VOTE')} ${LBL(292, 16, 'SEA LION GO-AHEAD', 'end')}`,
  binance: `<rect width="300" height="46" fill="#3a2b10"/>
    <g stroke="#ffd98a" stroke-width="2.2" fill="none"><path d="M52 20 v-6 a10 10 0 0 1 19 -4"/><rect x="44" y="20" width="26" height="20" fill="#ffd98a" stroke="none"/><circle cx="57" cy="29" r="3.4" fill="#3a2b10"/><rect x="55.6" y="29" width="2.8" height="6" fill="#3a2b10"/></g>
    <path d="M182 10 l28 8 l24 -4 l32 12" stroke="#e2574c" stroke-width="2.4" fill="none"/><path d="M266 26 l-9 1 l5 -8 z" fill="#e2574c"/>
    <g fill="#c9a227"><circle cx="128" cy="34" r="6"/><circle cx="148" cy="37" r="5"/><circle cx="166" cy="34" r="6"/></g>
    ${LBL(88, 16, '$6.3BN GONE')} ${LBL(292, 43, 'TAKEN IN MINUTES', 'end')}`,
  uganda: `<rect width="300" height="46" fill="#0f6b6b"/>
    <polygon points="40,26 126,11 130,20 44,35" fill="#e8e2d2"/>
    <polygon points="126,11 140,9 142,17 128,20" fill="#cfd6da"/>
    <path d="M140 13 L168 8" stroke="#cfd6da" stroke-width="2"/>
    <polygon points="24,28 40,26 44,35 28,37" fill="#ffd98a"/>
    <polygon points="54,23 58,22.5 60,32 56,32.5" fill="#0f6b6b" opacity="0.5"/>
    <polygon points="80,19.5 84,19 86,28.5 82,29" fill="#0f6b6b" opacity="0.5"/>
    <rect x="238" y="22" width="17" height="20" rx="3" fill="#bfe3dd"/><rect x="242" y="17" width="9" height="5" fill="#8fb8b0"/><rect x="241" y="29" width="11" height="9" fill="#0f6b6b"/>
    ${LBL(52, 43, 'FIRST IN AFRICA')} ${LBL(292, 16, 'mRNA \u00b7 BUNDIBUGYO', 'end')}`,
  dangote: `<rect width="300" height="46" fill="#274156"/>
    <g fill="#101f30"><rect x="52" y="16" width="12" height="24"/><rect x="72" y="10" width="10" height="30"/><rect x="90" y="20" width="16" height="20"/><path d="M58 16 q14 -8 30 -2 M64 26 h44"/></g>
    <g fill="#e2574c"><rect x="56" y="11" width="4" height="4"/><rect x="75" y="5" width="4" height="4"/></g>
    <path d="M150 36 l36 -10 l26 4 l34 -14" stroke="#ffd98a" stroke-width="2.4" fill="none"/><path d="M246 16 l-10 0 l6 -8 z" fill="#ffd98a"/>
    <rect x="30" y="40" width="240" height="2.4" fill="#101f30"/>
    ${LBL(8, 16, '$47BN IPO')} ${LBL(292, 36, 'AFRICA\u2019S BIGGEST LISTING', 'end')}`,
  palmeiras: `<rect width="300" height="46" fill="#1e6b3a"/>
    <g fill="#d4a017"><path d="M122 6 h36 v6 h-36 z"/><path d="M128 12 h24 v10 a12 10 0 0 1 -24 0 z"/><path d="M128 14 q-14 -2 -10 8 q2 6 12 4 M152 14 q14 -2 10 8 q-2 6 -12 4" fill="none" stroke="#d4a017" stroke-width="3"/><rect x="136" y="30" width="8" height="5"/><rect x="128" y="35" width="24" height="4"/></g>
    <circle cx="188" cy="24" r="11" fill="#f4efe2"/><path d="M182 17 l6 4 l-2 7 h-8 l-2 -7 z" fill="#1a1a1a"/>
    ${LBL(8, 28, '1\u20130 FINAL')} ${LBL(292, 28, 'FOURTH STAR', 'end')}`,
};
const scene = (name) =>
  `<svg viewBox="0 0 300 46" preserveAspectRatio="none" width="100%" height="34" aria-hidden="true">${SCENES[name]}</svg>`;

// ---- World map: simplified continent polygons, equirectangular 330x150.
const LAND = '#ece1c6', LANDLINE = '#8a8266';
const CONTINENTS = [
  'M18,40 L34,30 L56,25 L78,29 L97,34 L109,43 L111,53 L99,59 L93,67 L99,76 L87,81 L68,72 L53,66 L39,58 L29,50 L21,45 Z',
  'M86,18 L103,14 L111,23 L97,31 L85,27 Z',
  'M107,75 L119,72 L127,81 L125,94 L118,108 L112,122 L105,129 L99,112 L100,93 L102,80 Z',
  'M157,63 L171,57 L187,60 L197,69 L201,82 L196,96 L188,110 L175,117 L165,104 L159,88 L156,74 Z',
  'M148,36 L168,27 L198,21 L238,19 L288,23 L319,33 L323,47 L301,58 L287,67 L273,60 L263,73 L251,85 L239,79 L229,89 L217,81 L207,66 L197,61 L187,51 L177,45 L168,41 L157,45 L149,41 Z',
  'M214,64 L229,64 L223,86 Z',
  'M237,77 L251,84 L245,98 L235,87 Z',
  'M250,98 L262,96 L264,103 L252,105 Z M268,100 L280,99 L281,106 L269,107 Z',
  'M271,103 L293,99 L307,106 L305,119 L288,123 L273,116 Z',
  'M162,33 L168,31 L169,38 L163,39 Z',
  'M290,50 L297,44 L300,50 L294,55 Z',
  'M318,128 L326,124 L327,131 L320,134 Z',
];
const mapX = (lon) => ((lon + 180) / 360) * 330;
const mapY = (lat) => ((82 - lat) / 140) * 150;
const worldMap = () => {
  const land = CONTINENTS.map((d) => `<path d="${d}" fill="${LAND}" stroke="${LANDLINE}" stroke-width="0.9"/>`).join('');
  const pins = PINS.map(([n, lon, lat]) => {
    const card = CARDS[n - 1];
    return `<g><circle cx="${mapX(lon).toFixed(1)}" cy="${mapY(lat).toFixed(1)}" r="7" fill="${REGION_DOT[card.region]}" stroke="#fff" stroke-width="1.2"/><text x="${mapX(lon).toFixed(1)}" y="${(mapY(lat) + 2.8).toFixed(1)}" font-family="DejaVu Sans" font-weight="bold" font-size="8" fill="#fff" text-anchor="middle">${n}</text></g>`;
  }).join('');
  return `<svg viewBox="0 0 330 150" width="268" height="122" preserveAspectRatio="none"><rect width="330" height="150" fill="#dde8ea"/>${land}${pins}</svg>`;
};

// ---- Page assembly.
const chipColor = (chip) => (chip === 'CONFIRMED' ? '#1e7a4f' : '#b8860b');
const cardHtml = (c) => `
  <article class="card">
    <div class="cardtop">
      <span class="cat" style="background:${CAT[c.cat]}">${c.cat}</span>
      <span class="num">\u2116 ${c.n}</span>
      <span class="chip" style="background:${chipColor(c.chip)}">${c.chip}</span>
      <span class="time">${c.time}</span>
    </div>
    <div class="scene">${scene(c.scene)}</div>
    <h3>${c.head}</h3>
    <p>${c.body}</p>
    <div class="src">${c.region} \u00b7 ${c.place} \u2014 ${c.src}</div>
  </article>`;

const briefsHtml = BRIEFS.map(([region, city, text, src], i) => `
  <div class="brief"><span class="bnum">${13 + i}</span><span class="bdot" style="background:${REGION_DOT[region]}"></span><b>${city}:</b> ${text} <i>(${src})</i></div>`).join('');

const statsHtml = STATS.map(([fig, cap]) => `
  <div class="stat"><div class="fig">${fig}</div><div class="cap">${cap}</div></div>`).join('');

const html = `<!doctype html>
<html><head><meta charset="utf-8"><style>
  * { margin:0; padding:0; box-sizing:border-box; }
  body { width:1024px; height:1024px; background:#f6f1e4; color:#1a1a1a; font-family:"DejaVu Sans", sans-serif; padding:10px 15px 0 15px; overflow:hidden; }
  .kicker { display:flex; justify-content:space-between; align-items:baseline; border-bottom:2.5px solid #1a1a1a; padding-bottom:3px; }
  .brand { color:#a31621; font-weight:bold; font-size:13.5px; letter-spacing:2.5px; }
  .audit { color:#555; font-size:10px; letter-spacing:1.2px; font-weight:bold; }
  .masthead { font-family:"DejaVu Serif", serif; font-weight:bold; font-size:51px; text-align:center; letter-spacing:0.5px; padding:2px 0 0 0; border-bottom:1px solid #1a1a1a; }
  .deck { color:#a31621; font-family:"DejaVu Serif", serif; font-style:italic; font-weight:bold; font-size:15.5px; text-align:center; line-height:1.28; padding:4px 26px 1px 26px; }
  .stats { display:flex; gap:6px; margin-top:5px; }
  .stat { flex:1; border:1px solid #a79d83; background:#fbf8ef; padding:3px 3px 2px 3px; text-align:center; }
  .stat .fig { font-family:"DejaVu Serif", serif; font-weight:bold; font-size:20px; }
  .stat .cap { font-size:7.6px; color:#444; line-height:1.22; margin-top:1px; }
  .ribbon { text-align:center; font-size:10px; font-weight:bold; letter-spacing:1.6px; color:#333; padding:4px 0 3px 0; border-bottom:2.5px solid #1a1a1a; }
  .ribbon b { padding:0 2px; }
  .grid { display:grid; grid-template-columns:repeat(3, 1fr); gap:7px; margin-top:6px; }
  .card { border:1px solid #b6ac90; background:#fbf8ef; padding:5px 7px 4px 7px; height:127px; overflow:hidden; }
  .cardtop { display:flex; align-items:center; gap:5px; }
  .cat { color:#fff; font-size:7.8px; font-weight:bold; letter-spacing:0.6px; padding:1.5px 5px; }
  .num { font-size:9px; font-weight:bold; color:#a31621; }
  .chip { color:#fff; font-size:7.4px; font-weight:bold; letter-spacing:0.5px; padding:1.5px 4px; }
  .time { margin-left:auto; font-size:8.6px; color:#555; font-weight:bold; }
  .scene { margin-top:3px; border:1px solid #8a8266; line-height:0; }
  .card h3 { font-family:"DejaVu Serif", serif; font-size:14px; line-height:1.13; margin-top:2px; }
  .card p { font-size:8.8px; line-height:1.2; color:#333; margin-top:1px; }
  .card .src { font-size:7.6px; color:#777; letter-spacing:0.4px; margin-top:1px; text-transform:uppercase; }
  .bottom { display:flex; gap:10px; margin-top:7px; }
  .mapbox { width:268px; flex:none; }
  .mapbox h4, .briefsbox h4 { font-family:"DejaVu Serif", serif; font-size:12.5px; letter-spacing:1px; border-bottom:1.5px solid #1a1a1a; padding-bottom:2px; margin-bottom:4px; }
  .maplegend { font-size:8.6px; color:#444; margin-top:3px; line-height:1.32; }
  .briefsbox { flex:1; }
  .briefs { column-count:3; column-gap:13px; }
  .brief { font-size:8.8px; line-height:1.2; margin-bottom:1.8px; break-inside:avoid; color:#222; }
  .brief .bnum { font-weight:bold; color:#a31621; margin-right:3px; }
  .brief .bdot { display:inline-block; width:6px; height:6px; border-radius:50%; margin-right:4px; }
  .brief i { color:#666; font-style:normal; }
  .datecheck { margin-top:6px; border-top:2.5px solid #a31621; padding-top:3px; font-size:8.6px; line-height:1.28; color:#333; }
  .datecheck b { color:#a31621; letter-spacing:1px; }
  .footer { margin-top:5px; background:#16213e; color:#f0ead6; display:flex; justify-content:space-between; padding:5px 10px; font-size:9px; letter-spacing:0.3px; }
</style></head>
<body>
  <div class="kicker">
    <span class="brand">THE WORLD IN ONE IMAGE</span>
    <span class="audit">35 STORIES \u00b7 6 REGIONS \u00b7 10 FIELDS \u00b7 EVERY ONE FROM THIS SUNDAY</span>
  </div>
  <div class="masthead">${DAY}</div>
  <div class="deck">Spain votes with the far right in reach of power \u2022 Two tankers hit mines in Hormuz as the blockade holds \u2022 Russia claims 1,246 drones downed over Ukraine</div>
  <div class="stats">${statsHtml}</div>
  <div class="ribbon"><b style="color:${REGION_DOT.EUROPE}">EUROPE 10</b> \u00b7 <b style="color:${REGION_DOT.ASIA}">ASIA 10</b> \u00b7 <b style="color:${REGION_DOT.AMERICAS}">AMERICAS 7</b> \u00b7 <b style="color:${REGION_DOT['MIDDLE EAST']}">MIDDLE EAST 3</b> \u00b7 <b style="color:${REGION_DOT.AFRICA}">AFRICA 3</b> \u00b7 <b style="color:${REGION_DOT.OCEANIA}">OCEANIA 2</b></div>
  <div class="grid">${CARDS.map(cardHtml).join('')}</div>
  <div class="bottom">
    <div class="mapbox">
      <h4>WHERE IT HAPPENED</h4>
      ${worldMap()}
      <div class="maplegend">Pins carry the card numbers, 1\u201312 \u2014 the 12 featured stories of the 35 on this page.</div>
    </div>
    <div class="briefsbox">
      <h4>ALSO ON SUNDAY\u2019S NEWSROOM \u2014 23 MORE DATED STORIES</h4>
      <div class="briefs">${briefsHtml}</div>
    </div>
  </div>
  <div class="datecheck"><b>DATE CHECK</b> \u2014 Left out on purpose, first reported before Sunday: COP31\u2019s close in Antalya (22 Nov) \u00b7 Brentford\u2019s 4\u20130 at Man United (Sat) \u00b7 the Asadabad school blast (Sat) \u00b7 California\u2019s M5.0 quake (Sat) \u00b7 Black Friday\u2019s $13.1bn online record (Fri). Not yet: Spain\u2019s count tonight \u00b7 OPEC+\u2019s quota decision. <b>HOW SURE</b>: CONFIRMED = 2+ outlets \u00b7 REPORTED = one outlet or one side\u2019s account.</div>
  <div class="footer">
    <span>Every story here happened or was first reported on ${DAY} \u00b7 0 speculation \u00b7 Original drawings, no photographs</span>
    <span>Reuters \u00b7 AP \u00b7 BBC \u00b7 Guardian \u00b7 Al Jazeera \u00b7 AFP \u00b7 CNBC \u00b7 France 24</span>
  </div>
</body></html>`;

fs.writeFileSync(path.join(__dirname, 'frontpage.html'), html);

(async () => {
  const browser = await puppeteer.launch({
    headless: true,
    args: ['--no-sandbox', '--disable-dev-shm-usage', '--force-color-profile=srgb'],
  });
  try {
    const page = await browser.newPage();
    await page.setViewport({ width: 1024, height: 1024, deviceScaleFactor: 1 });
    await page.goto('file://' + path.join(__dirname, 'frontpage.html'), { waitUntil: 'load' });
    await page.evaluate(() => document.fonts.ready);
    const out = path.join(__dirname, 'entry.png');
    await page.screenshot({ path: out, type: 'png' });
    const bytes = fs.statSync(out).size;
    console.log(`entry.png written: ${bytes} bytes`);
  } finally {
    await browser.close();
  }
})();
