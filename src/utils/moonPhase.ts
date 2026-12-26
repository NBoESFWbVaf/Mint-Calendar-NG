import { isSameDay } from './strftime';

export type MoonPhaseKind =
  | 'new-moon'
  | 'waxing-crescent'
  | 'first-quarter'
  | 'waxing-gibbous'
  | 'full-moon'
  | 'waning-gibbous'
  | 'last-quarter'
  | 'waning-crescent';

export interface MoonPhaseInfo {
  kind: MoonPhaseKind;
  /** Hemisphere-adjusted visual icon key (mirrors left/right on Southern Hemisphere). */
  visualKind: MoonPhaseKind;
  hemisphere: 'north' | 'south';
  illumination: number;
  elongationDeg: number;
  ageDays: number;
  labelDe: string;
  labelEn: string;
  subtitleDe: string;
  subtitleEn: string;
  descriptionDe: string;
  descriptionEn: string;
}

export interface MoonIconAsset {
  kind: MoonPhaseKind;
  filename: string;
  labelDe: string;
  labelEn: string;
  svg: string;
}

const SYNODIC_MONTH_DAYS = 29.530588853;
const DEG2RAD = Math.PI / 180;

const SOUTHERN_MIRROR_MAP: Record<MoonPhaseKind, MoonPhaseKind> = {
  'new-moon': 'new-moon',
  'waxing-crescent': 'waning-crescent',
  'first-quarter': 'last-quarter',
  'waxing-gibbous': 'waning-gibbous',
  'full-moon': 'full-moon',
  'waning-gibbous': 'waxing-gibbous',
  'last-quarter': 'first-quarter',
  'waning-crescent': 'waxing-crescent',
};

/**
 * Computes the astronomical moon phase using Jean Meeus's lunar elongation
 * algorithm (accurate to within minutes of USNO/NASA tables) and adapts the
 * visible orientation and local solar evaluation time to the observer's
 * geographic coordinates (latitude & longitude).
 */
export function getMoonPhaseForLocation(
  selectedDate: Date,
  latitude: number,
  longitude: number,
  referenceNow: Date = new Date()
): MoonPhaseInfo {
  const safeLat = Number.isFinite(latitude) ? latitude : 52.52;
  const safeLon = Number.isFinite(longitude) ? longitude : 13.405;
  const hemisphere: 'north' | 'south' = safeLat < 0 ? 'south' : 'north';

  // For today, evaluate the exact current instant; for other calendar dates,
  // evaluate 21:00 local solar time at the location's longitude.
  let evalUtcMs: number;
  if (isSameDay(selectedDate, referenceNow)) {
    evalUtcMs = referenceNow.getTime();
  } else {
    const localEveningUtcHour = 21 - safeLon / 15;
    evalUtcMs =
      Date.UTC(
        selectedDate.getFullYear(),
        selectedDate.getMonth(),
        selectedDate.getDate(),
        0,
        0,
        0
      ) +
      localEveningUtcHour * 3600000;
  }

  const jd = evalUtcMs / 86400000 + 2440587.5;
  const T = (jd - 2451545.0) / 36525.0;
  const T2 = T * T;
  const T3 = T2 * T;
  const T4 = T3 * T;

  // Mean elongation of the Moon from the Sun (degrees)
  const D =
    297.8501921 +
    445267.1114034 * T -
    0.0018819 * T2 +
    T3 / 545868 -
    T4 / 113065000;
  // Sun's mean anomaly (degrees)
  const M =
    357.5291092 +
    35999.0502909 * T -
    0.0001536 * T2 +
    T3 / 24490000;
  // Moon's mean anomaly (degrees)
  const Mp =
    134.9633964 +
    477198.8675055 * T +
    0.0087414 * T2 +
    T3 / 69699 -
    T4 / 14712000;

  const dRad = D * DEG2RAD;
  const mRad = M * DEG2RAD;
  const mpRad = Mp * DEG2RAD;

  let elongDeg =
    D +
    6.289 * Math.sin(mpRad) -
    2.1 * Math.sin(mRad) +
    1.274 * Math.sin(2 * dRad - mpRad) +
    0.658 * Math.sin(2 * dRad) -
    0.214 * Math.sin(2 * mpRad) -
    0.11 * Math.sin(dRad);

  elongDeg = ((elongDeg % 360) + 360) % 360;

  const illumination = Math.round(((1 - Math.cos(elongDeg * DEG2RAD)) / 2) * 100);
  const ageDays = (elongDeg / 360) * SYNODIC_MONTH_DAYS;

  // Classify into the 8 canonical moon phases (primary phases span ~±7° ≈ 1.15 days)
  let kind: MoonPhaseKind;
  if (elongDeg < 7 || elongDeg >= 353) {
    kind = 'new-moon';
  } else if (elongDeg < 83) {
    kind = 'waxing-crescent';
  } else if (elongDeg < 97) {
    kind = 'first-quarter';
  } else if (elongDeg < 173) {
    kind = 'waxing-gibbous';
  } else if (elongDeg < 187) {
    kind = 'full-moon';
  } else if (elongDeg < 263) {
    kind = 'waning-gibbous';
  } else if (elongDeg < 277) {
    kind = 'last-quarter';
  } else {
    kind = 'waning-crescent';
  }

  const visualKind = hemisphere === 'south' ? SOUTHERN_MIRROR_MAP[kind] : kind;
  const waxSideDe = hemisphere === 'south' ? 'Links' : 'Rechts';
  const waxSideLowerDe = hemisphere === 'south' ? 'links' : 'rechts';
  const wanSideDe = hemisphere === 'south' ? 'Rechts' : 'Links';
  const waxSideEn = hemisphere === 'south' ? 'left' : 'right';
  const wanSideEn = hemisphere === 'south' ? 'right' : 'left';

  const meta = getPhaseLabels(
    kind,
    waxSideDe,
    waxSideLowerDe,
    wanSideDe,
    waxSideEn,
    wanSideEn
  );

  return {
    kind,
    visualKind,
    hemisphere,
    illumination,
    elongationDeg: elongDeg,
    ageDays,
    ...meta,
  };
}

function getPhaseLabels(
  kind: MoonPhaseKind,
  waxSideDe: string,
  waxSideLowerDe: string,
  wanSideDe: string,
  waxSideEn: string,
  wanSideEn: string
) {
  switch (kind) {
    case 'new-moon':
      return {
        labelDe: 'Neumond',
        labelEn: 'New Moon',
        subtitleDe: '',
        subtitleEn: '',
        descriptionDe:
          'Die uns zugewandte Seite liegt im Schatten; der Mond ist kaum oder gar nicht sichtbar.',
        descriptionEn:
          'The side facing Earth lies in shadow; the Moon is barely or not visible.',
      };
    case 'waxing-crescent':
      return {
        labelDe: 'Zunehmende Sichel',
        labelEn: 'Waxing Crescent',
        subtitleDe: '',
        subtitleEn: '',
        descriptionDe: `${waxSideDe} leuchtet ein schmaler Bogen (vor allem kurz nach Sonnenuntergang).`,
        descriptionEn: `A thin illuminated crescent glows on the ${waxSideEn} (best seen shortly after sunset).`,
      };
    case 'first-quarter':
      return {
        labelDe: 'Zunehmender Halbmond',
        labelEn: 'First Quarter',
        subtitleDe: 'Erstes Viertel',
        subtitleEn: 'First Quarter',
        descriptionDe: `Die ${waxSideLowerDe === 'rechts' ? 'rechte' : 'linke'} Hälfte ist beleuchtet (Erstes Viertel).`,
        descriptionEn: `The ${waxSideEn} half is illuminated (First Quarter).`,
      };
    case 'waxing-gibbous':
      return {
        labelDe: 'Zunehmender Mond',
        labelEn: 'Waxing Gibbous',
        subtitleDe: '',
        subtitleEn: '',
        descriptionDe: `Mehr als die Hälfte ${waxSideLowerDe} ist hell.`,
        descriptionEn: `More than half of the ${waxSideEn} side is illuminated.`,
      };
    case 'full-moon':
      return {
        labelDe: 'Vollmond',
        labelEn: 'Full Moon',
        subtitleDe: '',
        subtitleEn: '',
        descriptionDe: 'Die gesamte uns zugewandte Seite ist beleuchtet.',
        descriptionEn: 'The entire side facing Earth is illuminated.',
      };
    case 'waning-gibbous':
      return {
        labelDe: 'Abnehmender Mond',
        labelEn: 'Waning Gibbous',
        subtitleDe: '',
        subtitleEn: '',
        descriptionDe: `${wanSideDe} ist mehr als die Hälfte sichtbar.`,
        descriptionEn: `More than half of the ${wanSideEn} side is visible.`,
      };
    case 'last-quarter':
      return {
        labelDe: 'Abnehmender Halbmond',
        labelEn: 'Last Quarter',
        subtitleDe: 'Letztes Viertel',
        subtitleEn: 'Last Quarter',
        descriptionDe: `Die ${wanSideDe === 'Links' ? 'linke' : 'rechte'} Hälfte ist hell (Letztes Viertel).`,
        descriptionEn: `The ${wanSideEn} half is illuminated (Last Quarter).`,
      };
    case 'waning-crescent':
      return {
        labelDe: 'Abnehmende Sichel',
        labelEn: 'Waning Crescent',
        subtitleDe: '',
        subtitleEn: '',
        descriptionDe: `${wanSideDe} bleibt nur noch ein schmaler Streifen (kurz vor Sonnenaufgang).`,
        descriptionEn: `Only a thin illuminated sliver remains on the ${wanSideEn} (shortly before sunrise).`,
      };
  }
}

/**
 * Custom 24x24 SVG icon set for all 8 moon phases.
 * Matches the visual contrast and warmth of WEATHER_ICON_SVGS on both light and dark themes.
 */
export const MOON_PHASE_SVGS: Record<MoonPhaseKind, string> = {
  'new-moon': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="24" height="24" fill="none">
  <circle cx="12" cy="12" r="9" fill="#334155" stroke="#64748B" stroke-width="1.3"/>
  <circle cx="12" cy="12" r="6.8" stroke="#475569" stroke-width="0.7" stroke-dasharray="2 2"/>
</svg>
`,
  'waxing-crescent': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="24" height="24" fill="none">
  <circle cx="12" cy="12" r="9" fill="#334155"/>
  <path d="M12 3 A9 9 0 0 1 12 21 A4.6 9 0 0 0 12 3 Z" fill="#FDE68A"/>
  <circle cx="12" cy="12" r="9" stroke="#64748B" stroke-width="1.2"/>
</svg>
`,
  'first-quarter': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="24" height="24" fill="none">
  <circle cx="12" cy="12" r="9" fill="#334155"/>
  <path d="M12 3 A9 9 0 0 1 12 21 L12 3 Z" fill="#FDE68A"/>
  <circle cx="12" cy="12" r="9" stroke="#64748B" stroke-width="1.2"/>
</svg>
`,
  'waxing-gibbous': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="24" height="24" fill="none">
  <circle cx="12" cy="12" r="9" fill="#334155"/>
  <path d="M12 3 A9 9 0 0 1 12 21 A4.6 9 0 0 1 12 3 Z" fill="#FDE68A"/>
  <circle cx="15.2" cy="9.4" r="1.4" fill="#F5C542" opacity="0.45"/>
  <circle cx="13.8" cy="15.2" r="1.8" fill="#F5C542" opacity="0.38"/>
  <circle cx="12" cy="12" r="9" stroke="#64748B" stroke-width="1.2"/>
</svg>
`,
  'full-moon': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="24" height="24" fill="none">
  <circle cx="12" cy="12" r="9" fill="#FDE68A" stroke="#D97706" stroke-width="1.2"/>
  <circle cx="9.2" cy="9.2" r="1.8" fill="#F5C542" opacity="0.48"/>
  <circle cx="14.8" cy="10.2" r="1.3" fill="#F5C542" opacity="0.42"/>
  <circle cx="12.4" cy="15.4" r="2.1" fill="#F5C542" opacity="0.36"/>
</svg>
`,
  'waning-gibbous': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="24" height="24" fill="none">
  <circle cx="12" cy="12" r="9" fill="#334155"/>
  <path d="M12 3 A9 9 0 0 0 12 21 A4.6 9 0 0 0 12 3 Z" fill="#FDE68A"/>
  <circle cx="8.8" cy="9.4" r="1.4" fill="#F5C542" opacity="0.45"/>
  <circle cx="10.2" cy="15.2" r="1.8" fill="#F5C542" opacity="0.38"/>
  <circle cx="12" cy="12" r="9" stroke="#64748B" stroke-width="1.2"/>
</svg>
`,
  'last-quarter': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="24" height="24" fill="none">
  <circle cx="12" cy="12" r="9" fill="#334155"/>
  <path d="M12 3 A9 9 0 0 0 12 21 L12 3 Z" fill="#FDE68A"/>
  <circle cx="12" cy="12" r="9" stroke="#64748B" stroke-width="1.2"/>
</svg>
`,
  'waning-crescent': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="24" height="24" fill="none">
  <circle cx="12" cy="12" r="9" fill="#334155"/>
  <path d="M12 3 A9 9 0 0 0 12 21 A4.6 9 0 0 1 12 3 Z" fill="#FDE68A"/>
  <circle cx="12" cy="12" r="9" stroke="#64748B" stroke-width="1.2"/>
</svg>
`,
};

export const MOON_PHASE_ASSETS: MoonIconAsset[] = [
  {
    kind: 'new-moon',
    filename: 'icons/moon-new-moon.svg',
    labelDe: 'Neumond',
    labelEn: 'New Moon',
    svg: MOON_PHASE_SVGS['new-moon'],
  },
  {
    kind: 'waxing-crescent',
    filename: 'icons/moon-waxing-crescent.svg',
    labelDe: 'Zunehmende Sichel',
    labelEn: 'Waxing Crescent',
    svg: MOON_PHASE_SVGS['waxing-crescent'],
  },
  {
    kind: 'first-quarter',
    filename: 'icons/moon-first-quarter.svg',
    labelDe: 'Zunehmender Halbmond (Erstes Viertel)',
    labelEn: 'First Quarter',
    svg: MOON_PHASE_SVGS['first-quarter'],
  },
  {
    kind: 'waxing-gibbous',
    filename: 'icons/moon-waxing-gibbous.svg',
    labelDe: 'Zunehmender Mond',
    labelEn: 'Waxing Gibbous',
    svg: MOON_PHASE_SVGS['waxing-gibbous'],
  },
  {
    kind: 'full-moon',
    filename: 'icons/moon-full-moon.svg',
    labelDe: 'Vollmond',
    labelEn: 'Full Moon',
    svg: MOON_PHASE_SVGS['full-moon'],
  },
  {
    kind: 'waning-gibbous',
    filename: 'icons/moon-waning-gibbous.svg',
    labelDe: 'Abnehmender Mond',
    labelEn: 'Waning Gibbous',
    svg: MOON_PHASE_SVGS['waning-gibbous'],
  },
  {
    kind: 'last-quarter',
    filename: 'icons/moon-last-quarter.svg',
    labelDe: 'Abnehmender Halbmond (Letztes Viertel)',
    labelEn: 'Last Quarter',
    svg: MOON_PHASE_SVGS['last-quarter'],
  },
  {
    kind: 'waning-crescent',
    filename: 'icons/moon-waning-crescent.svg',
    labelDe: 'Abnehmende Sichel',
    labelEn: 'Waning Crescent',
    svg: MOON_PHASE_SVGS['waning-crescent'],
  },
];
