// Holiday: a winter-night card. Ivory paper, berry red, pine green and a thread
// of gold. Candy-cane edge, ornament badges and a classic italic clue.

const RED = '#a4172d';
const PINE = '#17402f';
const GOLD = '#b8902a';

export default {
  id: 'holiday',
  label: 'Holiday ornament',
  mood: 'Ivory, berry red, pine and gold. Candy-cane edge, ornament badges, classic italic clues.',
  fonts: ['Mountains+of+Christmas:wght@700', 'Cormorant+Garamond:ital,wght@0,500;0,700;1,500;1,700'],
  css: `
.theme-holiday{--ink:#2a1a1c;--paper:#fbf6ea;--card:#fffdf6;--tile:#fbeccd;--accent:${RED};--on-accent:#ffffff;--accent2:${PINE};--on-accent2:#fdf6e3;--muted:#6b5a55;--line:#e6d9bb;
  --font-head:"Mountains of Christmas","Palatino Linotype",Georgia,serif;--font-body:"Cormorant Garamond",Georgia,serif;--font-hand:"Cormorant Garamond",Georgia,serif}
.theme-holiday::before{content:"";position:absolute;left:0;right:0;top:0;height:4.5mm;background:repeating-linear-gradient(-45deg,${RED} 0,${RED} 2.6mm,#fff 2.6mm,#fff 5.2mm);z-index:2}
.theme-holiday.cards{background:radial-gradient(circle at 20% 10%,rgba(184,144,42,.12) 0,transparent 30%),#fbf6ea}
.theme-holiday .cards,.theme-holiday.cards{padding-top:16mm}
.theme-holiday .tent{border:.5mm solid ${GOLD};box-shadow:inset 0 0 0 1.2mm ${CARD_BG()},inset 0 0 0 1.6mm ${RED}}
.theme-holiday .tent-back{background:${RED} radial-gradient(rgba(255,230,160,.35) .5mm,transparent .6mm) 0 0/5mm 5mm;color:#fff}
.theme-holiday .back-label{color:#ffe6a0;letter-spacing:.2em;font-weight:700}
.theme-holiday .back-hide{font-size:6.2mm;font-weight:700;color:#fff}
.theme-holiday .back-meta{color:#ffd9d9;font-style:italic;font-size:3.4mm}
.theme-holiday .tent-face{border-top:.45mm dashed ${GOLD};padding-inline:8mm}
.theme-holiday .badge{background:${RED};color:#fff;border-radius:50%;border:.7mm solid ${GOLD};box-shadow:0 0 0 .6mm ${RED};font-size:6mm}
.theme-holiday .tag{color:${PINE};font-style:italic;font-size:3.8mm;letter-spacing:.06em;text-transform:none;font-weight:700}
.theme-holiday .clue{font-style:italic;font-weight:600;font-size:1.12em;line-height:1.2}
.theme-holiday .tile{border-color:${GOLD};border-radius:50%/40%;font-weight:700;color:${PINE}}
.theme-holiday .map-grid{fill:#dccb9d}
.theme-holiday .map-path{stroke:${RED};stroke-width:1.4;stroke-dasharray:.1 3}
.theme-holiday .map-start{fill:${PINE}}
.theme-holiday .map-x{stroke:${GOLD};stroke-width:2.4}
.theme-holiday .sheet-note{font-style:italic;font-size:3.2mm}
.theme-holiday .page-title{color:${RED};font-size:11.5mm}
.theme-holiday .page-kicker{font-style:italic;text-transform:none;font-size:4.4mm;letter-spacing:.04em;color:${PINE};font-weight:700}
.theme-holiday .page-meta{font-style:italic;font-size:3.8mm}
.theme-holiday .rnum{border-radius:50%;background:${RED};border:.5mm solid ${GOLD}}
.theme-holiday .route{font-size:calc(var(--s,1) * 3.7mm);line-height:1.2}
.theme-holiday .route-prize{background:${PINE};border:.5mm solid ${GOLD}}
.theme-holiday .checklist{border-color:${GOLD};box-shadow:inset 0 0 0 .8mm #fffdf6,inset 0 0 0 1.2mm ${RED};padding:4.6mm 5mm;font-size:3.7mm}
.theme-holiday.host,.theme-holiday.score,.theme-holiday.cert{padding-top:18mm}
.theme-holiday.cert{box-shadow:inset 0 0 0 4mm #fbf6ea,inset 0 0 0 4.6mm ${GOLD},inset 0 0 0 6mm #fbf6ea,inset 0 0 0 6.5mm ${RED}}
.theme-holiday .cert-title{color:${RED}}
.theme-holiday .cert-prize{color:${PINE}}
.theme-holiday .cert-hunt,.theme-holiday .cert-for{font-style:italic;font-size:5mm}
`,
};

function CARD_BG() {
  return '#fffdf6';
}
