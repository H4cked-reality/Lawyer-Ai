export const COLORS = {
  background: '#0B1220',
  sidebar: '#101827',
  surface: '#172235',
  surfaceRaised: '#1D2A40',
  glass: 'rgba(23, 34, 53, 0.78)',
  primary: '#C6A66B',
  primaryLight: 'rgba(198, 166, 107, 0.16)',
  text: '#F4F0E8',
  textLight: '#9CA8B8',
  border: '#29364A',
  error: '#E16D70',
  success: '#3EAA83',
  warning: '#D9A441',
  glassSoft: 'rgba(244, 240, 232, 0.06)',
};

export const LIGHT_COLORS = {
  background: '#F3F5F8',
  sidebar: '#E8EDF4',
  surface: '#FFFFFF',
  surfaceRaised: '#FFFFFF',
  glass: 'rgba(255, 255, 255, 0.88)',
  primary: '#97743A',
  primaryLight: 'rgba(151, 116, 58, 0.14)',
  text: '#182333',
  textLight: '#536276',
  border: '#D6DDE7',
  error: '#BC4549',
  success: '#257B5B',
  warning: '#966B12',
  glassSoft: 'rgba(24, 35, 51, 0.04)',
};

export function getPalette(dark: boolean) {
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
