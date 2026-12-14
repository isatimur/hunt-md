// Theme registry. To add a theme: copy a theme file, give it a new id,
// import it here, and add the id to the "theme" enum in both schema files.

import birthday from './birthday.mjs';
import office from './office.mjs';
import outdoor from './outdoor.mjs';
import holiday from './holiday.mjs';
import pirate from './pirate.mjs';

export const THEMES = Object.fromEntries([birthday, office, outdoor, holiday, pirate].map((t) => [t.id, t]));
export const THEME_IDS = Object.keys(THEMES);
export const DEFAULT_THEME = 'birthday';
