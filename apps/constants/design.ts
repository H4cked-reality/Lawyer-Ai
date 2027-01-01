export type Palette = {
  background: string;
  sidebar: string;
  surface: string;
  surfaceRaised: string;
  sunken: string;
  glass: string;
  glassSoft: string;
  primary: string;
  onPrimary: string;
  primaryLight: string;
  accent: string;
  text: string;
  textLight: string;
  border: string;
  error: string;
  success: string;
  warning: string;
};

// Green throughout. Surfaces are translucent so the backdrop shows through them.
export const COLORS: Palette = {
  background: '#081811',
  sidebar: 'rgba(10,34,24,0.6)',
  surface: 'rgba(255,255,255,0.08)',
  surfaceRaised: 'rgba(255,255,255,0.12)',
  sunken: 'rgba(255,255,255,0.06)',
  glass: 'rgba(255,255,255,0.08)',
  glassSoft: 'rgba(255,255,255,0.05)',
  primary: '#6BD3AA',
  onPrimary: '#04211A',
  primaryLight: 'rgba(107,211,170,0.18)',
  accent: '#C9505F',
  text: '#EEF7F2',
  textLight: '#AFC4B9',
  border: 'rgba(255,255,255,0.14)',
  error: '#F08A85',
  success: '#6BD3AA',
  warning: '#DDB25C',
};

export const LIGHT_COLORS: Palette = {
  background: '#DCECE2',
  sidebar: 'rgba(255,255,255,0.5)',
  surface: 'rgba(255,255,255,0.6)',
  surfaceRaised: 'rgba(255,255,255,0.75)',
  sunken: 'rgba(255,255,255,0.42)',
  glass: 'rgba(255,255,255,0.55)',
  glassSoft: 'rgba(255,255,255,0.4)',
  primary: '#0E5A43',
  onPrimary: '#FFFFFF',
  primaryLight: 'rgba(14,90,67,0.13)',
  accent: '#A32638',
  text: '#08201A',
  textLight: '#3C5348',
  border: 'rgba(14,90,67,0.2)',
  error: '#B3261E',
  success: '#0E5A43',
  warning: '#855B00',
};

export const RADIUS = { sm: 10, md: 18, lg: 28, pill: 24 };

/** Solid green for the user's own messages, in both themes. */
export const BUBBLE = { fill: '#0E5A43', ink: '#FFFFFF' };

/** Login scene: fresh green day, emerald dusk, forest night. */
export const SKY = {
  ground: { day: '#86C5A1', dusk: '#2C7D5D', night: '#05201A' },
  far: { day: '#93CDAC', dusk: '#338666', night: '#072922' },
  outer: { day: '#A3D6B8', dusk: '#3B9171', night: '#0A352B' },
  inner: { day: '#BAE2C9', dusk: '#4AA282', night: '#0F4738' },
  sun: { day: '#F6FDF4', dusk: '#E3F8E4', night: '#C9F4DC' },
  ink: { day: '#05261B', dusk: '#F1FBF4', night: '#EAF8F0' },
};

export const BACKDROP = {
  light: { ground: ['#E4F2E9', '#BFDFCC'] as const, far: 'rgba(255,255,255,0.22)', near: 'rgba(122,190,152,0.2)' },
  dark: { ground: ['#0B2119', '#04100C'] as const, far: 'rgba(107,211,170,0.035)', near: 'rgba(107,211,170,0.06)' },
};

export const GLASS = {
  light: {
    wash: 'rgba(255,255,255,0.38)',
    dense: 'rgba(240,249,243,0.82)',
    deep: 'rgba(10,82,60,0.88)',
    sheen: ['rgba(255,255,255,0.5)', 'rgba(255,255,255,0.06)', 'rgba(255,255,255,0.24)'] as const,
    tintedSheen: ['rgba(255,255,255,0.16)', 'rgba(255,255,255,0)', 'rgba(255,255,255,0.06)'] as const,
    rim: 'rgba(255,255,255,0.7)',
    edge: 'inset 0 1px 1px rgba(255,255,255,0.9), inset 0 -1px 1px rgba(14,90,67,0.12)',
    shadow: '0 14px 40px rgba(8,62,44,0.16)',
  },
  dark: {
    wash: 'rgba(14,48,36,0.42)',
    dense: 'rgba(8,30,22,0.84)',
    deep: 'rgba(24,112,84,0.62)',
    sheen: ['rgba(255,255,255,0.13)', 'rgba(255,255,255,0.02)', 'rgba(255,255,255,0.06)'] as const,
    tintedSheen: ['rgba(255,255,255,0.14)', 'rgba(255,255,255,0)', 'rgba(255,255,255,0.05)'] as const,
    rim: 'rgba(255,255,255,0.16)',
    edge: 'inset 0 1px 1px rgba(255,255,255,0.28), inset 0 -1px 1px rgba(0,0,0,0.3)',
    shadow: '0 18px 48px rgba(0,0,0,0.38)',
  },
};

/** Width of the reading column shared by messages, welcome and composer. */
export const COLUMN = 760;
export const WIDE_BREAKPOINT = 900;

export function getPalette(dark: boolean): Palette {
  return dark ? COLORS : LIGHT_COLORS;
}

export const SHADOWS = {
  sm: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  md: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 4,
  },
  lg: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 8,
  },
};

export const ANIMATION = {
  springConfig: {
    damping: 15,
    stiffness: 150,
    mass: 1,
  },
  transition: {
    duration: 300,
    type: 'timing',
  },
};
