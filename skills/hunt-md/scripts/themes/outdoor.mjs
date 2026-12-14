// Outdoor: a trail guide. Forest green and warm orange on sun-bleached paper,
// slab headlines, hexagon trail markers and stitched card edges.

const FOREST = '#24493a';
const TRAIL = '#d8682a';
const PAPER = '#f4ecd6';

export default {
  id: 'outdoor',
  label: 'Outdoor trail guide',
  mood: 'Forest green and trail orange, slab headlines, hexagon trail markers, stitched edges.',
  fonts: ['Bitter:wght@600;800', 'Nunito+Sans:wght@400;700', 'Kalam:wght@400;700'],
  css: `
.theme-outdoor{--ink:#1f2f26;--paper:${PAPER};--card:#fbf6e6;--tile:#e3efd8;--accent:${TRAIL};--on-accent:#ffffff;--accent2:${FOREST};--on-accent2:#f4ecd6;--muted:#5d6a58;--line:#d6cba8;
  --font-head:"Bitter","Rockwell",Georgia,serif;--font-body:"Nunito Sans",system-ui,sans-serif;--font-hand:"Kalam","Segoe Print",cursive}
.theme-outdoor.cards{background-color:${PAPER};background-image:radial-gradient(rgba(36,73,58,.1) .35mm,transparent .4mm);background-size:4mm 4mm}
.theme-outdoor .tent{border:.8mm solid ${FOREST};border-radius:2mm;outline:.35mm dashed ${FOREST};outline-offset:-2.2mm}
.theme-outdoor .tent-back{background:${FOREST};color:#f4ecd6}
.theme-outdoor .back-label{color:#f6b684;font-weight:700}
.theme-outdoor .back-hide{font-weight:800;color:#fff}
.theme-outdoor .back-meta{color:#cfe0c8}
.theme-outdoor .tent-face{border-top:.5mm dashed ${FOREST};background:#fbf6e6}
.theme-outdoor .badge{background:${FOREST};color:#f4ecd6;font-weight:800;clip-path:polygon(25% 3%,75% 3%,100% 50%,75% 97%,25% 97%,0 50%);width:11.5mm;height:11.5mm}
.theme-outdoor .tag{color:${TRAIL};font-weight:700;letter-spacing:.14em}
.theme-outdoor .clue{font-size:.94em;line-height:1.28}
.theme-outdoor .tile{border-radius:1mm;border-color:${FOREST};font-weight:800}
.theme-outdoor .map-grid{fill:#b9c5a8}
.theme-outdoor .map-path{stroke:${TRAIL};stroke-width:1.5;stroke-dasharray:4 2.4}
.theme-outdoor .map-start{fill:${FOREST}}
.theme-outdoor .map-x{stroke:#b3261e;stroke-width:2.3}
.theme-outdoor .page-title{font-weight:800;font-size:10mm;color:${FOREST}}
.theme-outdoor .page-kicker{font-weight:700;color:${TRAIL}}
.theme-outdoor .rnum{clip-path:polygon(25% 3%,75% 3%,100% 50%,75% 97%,25% 97%,0 50%);width:7.4mm;height:7.4mm;background:${FOREST}}
.theme-outdoor .route-prize{border-radius:1.5mm}
.theme-outdoor .checklist{border-radius:2mm;border:.6mm solid ${FOREST};outline:.3mm dashed ${FOREST};outline-offset:-1.6mm;background:#fbf6e6}
.theme-outdoor.host,.theme-outdoor.score{border-top:4mm solid ${FOREST};border-bottom:1.6mm solid ${TRAIL}}
.theme-outdoor.cert{border:3mm solid ${FOREST};box-shadow:inset 0 0 0 1.4mm ${PAPER},inset 0 0 0 1.9mm ${TRAIL}}
.theme-outdoor .cert-title{font-weight:800;color:${FOREST}}
.theme-outdoor .cert-prize{color:${TRAIL}}
`,
};
