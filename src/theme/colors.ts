export const palette = {
  bg: '#090D0A',
  card: '#111A13',
  surfaceSecondary: '#1A291E',
  input: '#1A291E',
  bgElevated: '#1A291E',
  border: '#304537',
  borderLight: '#405A47',
  primary: '#25864D',
  primaryLight: '#50B675',
  primaryDark: '#195E36',
  accent: '#8BD5A6',
  accentLight: '#D8F1DF',
  accentDark: '#25864D',
  warn: '#FFA726',
  danger: '#EF5350',
  win: '#50B675',
  loss: '#EF5350',
  text: '#F2F7F2',
  textSecondary: '#A9BCAD',
  textMuted: '#829788',
} as const;

export const chartSeries = [
  palette.primary,
  palette.accentDark,
  palette.primaryLight,
  palette.accent,
  '#B4E5C2',
];

export const performanceColors: Record<'attack' | 'defence' | 'movement' | 'recovery', string> = {
  attack: '#25864D',
  defence: '#55B578',
  movement: '#D1F2DB',
  recovery: '#BCF5A9',
};
