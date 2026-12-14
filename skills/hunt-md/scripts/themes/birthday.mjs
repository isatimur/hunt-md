// Birthday: a sunny party table. Yellow gingham, teal tent backs, chunky rounded
// headlines and a hand-lettered clue. Picks up the colours of paper cups and bunting.

const INK = '#1b1b1b';
const SUN = '#ffd21f';
const TEAL = '#12b3a8';
const CREAM = '#fffdf3';

export default {
  id: 'birthday',
  label: 'Birthday party',
  mood: 'Sunny gingham, chunky rounded headlines, hand-lettered clues, teal and yellow.',
  fonts: ['Baloo+2:wght@500;700;800', 'Patrick+Hand'],
  css: `
.theme-birthday{--ink:${INK};--paper:${CREAM};--card:#ffffff;--tile:#fff3b0;--accent:#0e9d93;--on-accent:#ffffff;--accent2:${TEAL};--on-accent2:#ffffff;--muted:#5b5b52;--line:#eadf9f;
  --font-head:"Baloo 2","Arial Rounded MT Bold",system-ui,sans-serif;--font-body:"Baloo 2",system-ui,sans-serif;--font-hand:"Patrick Hand","Comic Sans MS",cursive}
.theme-birthday.cards{background-color:${CREAM};background-image:linear-gradient(90deg,rgba(255,210,31,.38) 50%,transparent 50%),linear-gradient(rgba(255,210,31,.38) 50%,transparent 50%);background-size:12mm 12mm}
.theme-birthday .tent{border-radius:4mm;border:.7mm solid ${INK};box-shadow:1.4mm 1.4mm 0 rgba(27,27,27,.18)}
.theme-birthday .tent-back{background:${TEAL};color:#fff}
.theme-birthday .back-label{color:#fff3b0;font-weight:700}
.theme-birthday .back-hide{font-weight:800;font-size:5.6mm}
.theme-birthday .back-meta{color:#e6fffc}
.theme-birthday .tent-face{border-top:.5mm dashed ${INK};background:#fffef7}
.theme-birthday .badge{background:${SUN};border:.6mm solid ${INK};border-radius:50%;font-weight:800;font-size:6.4mm}
.theme-birthday .tag{background:#e6fffc;color:#0b7e76;border-radius:5mm;padding:.8mm 2.6mm;font-weight:700;letter-spacing:.06em}
.theme-birthday .clue{font-size:1.06em;line-height:1.22}
.theme-birthday .tile{border-radius:1.6mm;border-width:.5mm;font-weight:800}
.theme-birthday .map-grid{fill:#d8cf94}
.theme-birthday .map-path{stroke:${TEAL};stroke-width:1.6;stroke-dasharray:.1 3.2}
.theme-birthday .map-start{fill:${SUN};stroke:${INK};stroke-width:.8}
.theme-birthday .map-x{stroke:#d6342b;stroke-width:2.2}
.theme-birthday .sheet-note{font-weight:500;background:${CREAM};width:max-content;margin:0 auto;padding:.6mm 3mm;border-radius:3mm;left:0;right:0}
.theme-birthday .page-title{font-weight:800;font-size:12mm}
.theme-birthday .page-kicker{font-weight:700;color:#0b7e76;background:#e6fffc;width:max-content;padding:.8mm 3mm;border-radius:4mm}
.theme-birthday .rnum{border-radius:50%;background:${SUN};color:${INK};border:.4mm solid ${INK};font-weight:800}
.theme-birthday .route-prize{border-radius:3mm}
.theme-birthday .checklist{border-radius:4mm;border:.6mm solid ${INK};background:#fff8cf;box-shadow:1.2mm 1.2mm 0 ${SUN}}
.theme-birthday.host,.theme-birthday.score{border-top:5mm solid ${SUN}}
.theme-birthday.cert{background:${CREAM};border:5mm solid ${SUN};box-shadow:inset 0 0 0 1.6mm ${TEAL}}
.theme-birthday .cert-title{font-weight:800}
.theme-birthday .cert-prize{color:#0b7e76;font-weight:800}
.theme-birthday .score-head{border-bottom-color:${TEAL}}
`,
};
