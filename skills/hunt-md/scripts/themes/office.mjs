// Office: a case file for a team away day. Navy ink on blueprint grid, square
// stamped badges, condensed capitals and a monospaced clue line.

const NAVY = '#12284c';
const STAMP = '#c8102e';

export default {
  id: 'office',
  label: 'Office case file',
  mood: 'Blueprint grid, navy ink, square stamps and condensed capitals. For team days and desks.',
  fonts: ['IBM+Plex+Sans+Condensed:wght@500;700', 'IBM+Plex+Sans:wght@400;600', 'IBM+Plex+Mono:wght@400;500'],
  css: `
.theme-office{--ink:${NAVY};--paper:#f5f7fa;--card:#ffffff;--tile:#eaf0f8;--accent:${STAMP};--on-accent:#ffffff;--accent2:${NAVY};--on-accent2:#ffffff;--muted:#56637a;--line:#cfd8e6;
  --font-head:"IBM Plex Sans Condensed","Arial Narrow",system-ui,sans-serif;--font-body:"IBM Plex Sans",system-ui,sans-serif;--font-hand:"IBM Plex Mono",ui-monospace,Menlo,monospace}
.theme-office.cards,.theme-office.host,.theme-office.score{background-color:#f5f7fa;background-image:linear-gradient(rgba(18,40,76,.07) .2mm,transparent .2mm),linear-gradient(90deg,rgba(18,40,76,.07) .2mm,transparent .2mm);background-size:5mm 5mm}
.theme-office .tent{border:.5mm solid ${NAVY}}
.theme-office .tent-back{background:repeating-linear-gradient(-45deg,#e9eef6 0,#e9eef6 2mm,#f6f8fb 2mm,#f6f8fb 4mm)}
.theme-office .back-label{font-family:var(--font-head);font-weight:700;color:${STAMP};letter-spacing:.2em}
.theme-office .back-hide{font-family:var(--font-body);font-weight:600;font-size:4.8mm}
.theme-office .tent-face{border-top:.5mm dashed ${NAVY};box-shadow:inset 0 2mm 0 ${NAVY}}
.theme-office .face-top{margin-top:1.4mm}
.theme-office .badge{background:${NAVY};color:#fff;font-weight:700;border-radius:0;width:9.5mm;height:9.5mm}
.theme-office .tag{font-family:"IBM Plex Mono",monospace;letter-spacing:.16em;color:${STAMP};border:.35mm solid ${STAMP};padding:.6mm 2mm}
.theme-office .clue{font-size:.88em;line-height:1.35}
.theme-office .tile{border-radius:0;font-family:"IBM Plex Mono",monospace;font-weight:500;background:#eaf0f8}
.theme-office .codeline,.theme-office .map-steps{font-family:"IBM Plex Mono",monospace}
.theme-office .map-grid{fill:#9fb0cb}
.theme-office .map-path{stroke:${NAVY};stroke-width:1.2;stroke-dasharray:3 2}
.theme-office .map-start{fill:${NAVY}}
.theme-office .map-x{stroke:${STAMP};stroke-width:2.2}
.theme-office .page-title{font-weight:700;text-transform:uppercase;letter-spacing:.01em;font-size:11mm}
.theme-office .page-kicker{font-family:"IBM Plex Mono",monospace;color:${STAMP};border:.4mm solid ${STAMP};width:max-content;padding:.8mm 3mm}
.theme-office .rnum{border-radius:0}
.theme-office .route{font-family:var(--font-body)}
.theme-office .route-prize{border-radius:0;border-left:2mm solid ${STAMP}}
.theme-office .checklist{border-radius:0;background:#fff}
.theme-office.cert{border:2.5mm double ${NAVY};margin:8mm;width:calc(var(--pw) - 16mm);height:calc(var(--ph) - 16mm)}
.theme-office .cert-title{text-transform:uppercase;font-weight:700;letter-spacing:.02em}
.theme-office .cert-kicker{font-family:"IBM Plex Mono",monospace;color:${STAMP}}
.theme-office .cert-prize{font-weight:700}
.theme-office .score-head{text-transform:uppercase;letter-spacing:.06em}
`,
};
