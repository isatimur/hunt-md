// Pirate: a treasure-map parchment. Burnt edges, ink-brown type, blackletter
// headlines and a red wax accent.

const INK = '#2d1b0e';
const WAX = '#8c1c13';
const SEA = '#1f4455';

export default {
  id: 'pirate',
  label: 'Pirate parchment',
  mood: 'Burnt parchment, blackletter headlines, ink-brown type and a wax-red accent.',
  fonts: ['Pirata+One', 'IM+Fell+English:ital@0;1', 'IM+Fell+English+SC'],
  css: `
.theme-pirate{--ink:${INK};--paper:#ead9ac;--card:#f1e3b9;--tile:#f6ebc8;--accent:${WAX};--on-accent:#f6ebc8;--accent2:${SEA};--on-accent2:#f6ebc8;--muted:#6b5232;--line:#c9b27a;
  --font-head:"Pirata One","Palatino Linotype",serif;--font-body:"IM Fell English","Palatino Linotype",Georgia,serif;--font-hand:"IM Fell English",Georgia,serif}
.theme-pirate.cards,.theme-pirate.host,.theme-pirate.score,.theme-pirate.cert{background:radial-gradient(ellipse at 50% 40%,#f1e3b9 0,#e6d3a0 60%,#cfb27a 100%);box-shadow:inset 0 0 22mm rgba(94,56,16,.5)}
.theme-pirate .tent{border:.6mm solid ${INK};box-shadow:inset 0 0 7mm rgba(94,56,16,.45)}
.theme-pirate .tent-back{background:rgba(120,78,28,.22);color:${INK}}
.theme-pirate .back-label{color:${WAX};font-family:"IM Fell English SC",serif;letter-spacing:.18em}
.theme-pirate .back-hide{font-family:var(--font-head);font-size:6.4mm}
.theme-pirate .tent-face{border-top:.45mm dashed ${INK}}
.theme-pirate .badge{background:${INK};color:#f2d98e;border-radius:50%;box-shadow:0 0 0 .5mm #f1e3b9,0 0 0 1.1mm ${INK};font-size:6.4mm}
.theme-pirate .tag{font-family:"IM Fell English SC",serif;color:${WAX};letter-spacing:.14em;font-size:3.5mm}
.theme-pirate .clue{font-style:italic;font-size:1.04em;line-height:1.2}
.theme-pirate .tile{border-radius:.6mm;border-color:${INK}}
.theme-pirate .map-grid{fill:#b99a62}
.theme-pirate .map-path{stroke:${WAX};stroke-width:1.5;stroke-dasharray:3.2 2.2}
.theme-pirate .map-start{fill:${INK}}
.theme-pirate .map-x{stroke:${WAX};stroke-width:2.8}
.theme-pirate .sheet-note{font-style:italic;font-size:3.2mm}
.theme-pirate .page-title{font-size:13mm;color:${INK}}
.theme-pirate .page-kicker{font-family:"IM Fell English SC",serif;color:${WAX};font-size:3.8mm}
.theme-pirate .page-meta{font-style:italic;font-size:3.8mm}
.theme-pirate .rnum{border-radius:50%;background:${INK};color:#f2d98e}
.theme-pirate .route{font-size:calc(var(--s,1) * 3.6mm)}
.theme-pirate .route-prize{background:${WAX};border-radius:.8mm}
.theme-pirate .checklist{border:.5mm solid ${INK};background:rgba(255,246,214,.55);box-shadow:inset 0 0 0 .9mm rgba(241,227,185,.9),inset 0 0 0 1.3mm ${INK}}
.theme-pirate .cert-title{font-size:21mm}
.theme-pirate.cert{box-shadow:inset 0 0 22mm rgba(94,56,16,.5),inset 0 0 0 5mm rgba(0,0,0,0),inset 0 0 0 5.5mm ${INK}}
.theme-pirate .cert-prize{color:${WAX};font-size:9mm}
.theme-pirate .cert-hunt,.theme-pirate .cert-for{font-style:italic}
`,
};
