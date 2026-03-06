export const colors = {
  primary: {
    main: '#111a3b',
    light: '#1a2347',
    dark: '#0d1429'
  },
  accent: {
    main: '#f59e0b',
    light: '#fbbf24',
    dark: '#d97706'
  },
  gold: {
    main: '#f9bc18',
    light: '#fcd34d',
    dark: '#f59e0b'
  },
  slate: {
    50: '#f8fafc',
    100: '#f1f5f9',
    200: '#e2e8f0',
    300: '#cbd5e1',
    400: '#94a3b8',
    500: '#64748b',
    600: '#475569',
    700: '#334155',
    800: '#1e293b',
    900: '#0f172a'
  }
};

export const gradients = {
  primary: `linear-gradient(135deg, ${colors.primary.main} 0%, ${colors.primary.light} 100%)`,
  accent: `linear-gradient(135deg, ${colors.accent.main} 0%, ${colors.gold.main} 100%)`,
  background: `linear-gradient(135deg, ${colors.slate[50]} 0%, ${colors.slate[100]} 100%)`
};

export const shadows = {
  sm: '0 1px 2px 0 rgb(0 0 0 / 0.05)',
  md: '0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)',
  lg: '0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)',
  xl: '0 20px 25px -5px rgb(0 0 0 / 0.1), 0 8px 10px -6px rgb(0 0 0 / 0.1)'
};

export const borderRadius = {
  sm: '0.375rem',
  md: '0.5rem',
  lg: '0.75rem',
  xl: '1rem',
  '2xl': '1.5rem',
  '3xl': '2rem',
  full: '9999px'
};