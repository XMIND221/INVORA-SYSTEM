/** Palette Event OS — canonique mobile (port styles.css event-os-main) */
export const colors = {
  background: '#1A1A1F',
  card: '#212128',
  border: 'rgba(255, 255, 255, 0.08)',
  borderStrong: 'rgba(255, 255, 255, 0.16)',
  foreground: '#FAFAFA',
  mutedForeground: '#9CA3AF',
  primary: '#FAFAFA',
  primaryForeground: '#1A1A1F',
  surface: '#212128',
  surface2: '#282830',
  surface3: '#32323C',
  accent: '#6B8EFF',
  accentForeground: '#FAFAFA',
  gold: '#D4AF37',
  success: '#22C55E',
  warning: '#F59E0B',
  danger: '#EF4444',
  destructive: '#EF4444',
  glass: 'rgba(40, 40, 48, 0.85)',
  glassBorder: 'rgba(255, 255, 255, 0.12)',
  /** Alias rétrocompat */
  bg: '#1A1A1F',
  text: '#FAFAFA',
  muted: '#9CA3AF',
} as const;

export const gradients = {
  hero: ['#2A2A38', '#1A1A1F'] as const,
  gold: ['#E8C547', '#C9A227'] as const,
  inviter: ['#1A1028', '#0C0A09'] as const,
  vendre: ['#0F172A', '#080808'] as const,
} as const;
