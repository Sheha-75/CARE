import { createContext, useContext, useMemo, useState, ReactNode } from 'react';
import { CssBaseline, ThemeProvider, createTheme, alpha } from '@mui/material';

type Mode = 'light' | 'dark';

interface ThemeCtx {
  mode: Mode;
  toggle: () => void;
}

const Ctx = createContext<ThemeCtx>({ mode: 'dark', toggle: () => {} });
export const useThemeMode = () => useContext(Ctx);

/**
 * CARE DESIGN SYSTEM TOKENS - WINE DARK / DARK RED EDITION
 */
export const CARE_THEME = {
  // Brand Primary (Dark Red / Wine Dark)
  primary: '#9B1B30',
  primaryHover: '#7A1224',
  primaryGlow: 'rgba(155, 27, 48, 0.35)',
  accentWine: '#800020',

  // Dark Mode Tokens (Deep Obsidian Wine Dark)
  dark: {
    background: '#090507',
    surface: '#130B0F',
    surfaceHover: '#1B1015',
    border: '#2B151E',
    textPrimary: '#FDF8F9',
    textSecondary: '#A59299',
    riskHighBg: '#5C0F1D',
    riskHighText: '#FFA3B0',
    riskMedBg: '#593408',
    riskMedText: '#FDE047',
    riskLowBg: '#0F3820',
    riskLowText: '#86EFAC',
    neutral: '#A59299',
  },

  // Light Mode Tokens (Clean Velvet Rose / Light Wine Canvas)
  light: {
    background: '#FAF5F6',
    surface: '#FFFFFF',
    surfaceHover: '#F7EFF1',
    border: '#EAD7DC',
    textPrimary: '#1F0B11',
    textSecondary: '#6E5860',
    riskHighBg: '#FCE8EB',
    riskHighText: '#821425',
    riskMedBg: '#FFF7E6',
    riskMedText: '#854D0E',
    riskLowBg: '#EAF7EE',
    riskLowText: '#166534',
    neutral: '#6E5860',
  },
};

/** Backward-compatible theme tokens mapped to Wine Dark CARE theme & slate scale */
export const MONO = {
  black: '#090507',
  carbon: '#130B0F',
  white: '#FFFFFF',
  pureBlack: '#000000',
  pureWhite: '#FFFFFF',
  zinc50: '#FAF5F6',
  zinc100: '#F5EBED',
  zinc200: '#EAD7DC',
  zinc300: '#D6BDC4',
  zinc400: '#A59299',
  zinc500: '#6E5860',
  zinc600: '#524047',
  zinc700: '#38252C',
  zinc800: '#23131A',
  zinc900: '#150A0E',
  zinc950: '#090507',
  redPrimary: '#9B1B30',
  emerald: '#10B981',
  amber: '#F59E0B',
  cyan: '#9B1B30', // redirected to CARE wine dark
};

export function ThemeMode({ children }: { children: ReactNode }) {
  const [mode, setMode] = useState<Mode>(() =>
    (localStorage.getItem('care_theme') as Mode | null) ?? 'dark'
  );

  const toggle = () =>
    setMode((m) => {
      const n = m === 'dark' ? 'light' : 'dark';
      localStorage.setItem('care_theme', n);
      return n;
    });

  const isDark = mode === 'dark';
  const c = isDark ? CARE_THEME.dark : CARE_THEME.light;

  const theme = useMemo(
    () =>
      createTheme({
        palette: {
          mode,
          primary: {
            main: CARE_THEME.primary,
            dark: CARE_THEME.primaryHover,
            contrastText: '#FFFFFF',
          },
          secondary: {
            main: c.neutral,
          },
          background: {
            default: c.background,
            paper: c.surface,
          },
          text: {
            primary: c.textPrimary,
            secondary: c.textSecondary,
          },
          divider: c.border,
        },
        shape: { borderRadius: 10 },
        typography: {
          fontFamily: '"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
          h5: { fontWeight: 800, letterSpacing: '-0.02em' },
          h6: { fontWeight: 700, letterSpacing: '-0.01em' },
          subtitle1: { fontWeight: 700 },
          subtitle2: { fontWeight: 600 },
          body2: { letterSpacing: '-0.01em' },
        },
        components: {
          MuiCssBaseline: {
            styleOverrides: {
              html: { scrollBehavior: 'smooth' },
              body: {
                backgroundColor: c.background,
                color: c.textPrimary,
              },
              '::-webkit-scrollbar': { width: 5, height: 5 },
              '::-webkit-scrollbar-track': { background: 'transparent' },
              '::-webkit-scrollbar-thumb': {
                background: isDark ? '#524047' : '#D6BDC4',
                borderRadius: 3,
              },
            },
          },
          MuiCard: {
            styleOverrides: {
              root: {
                backgroundImage: 'none',
                backgroundColor: c.surface,
                border: `1px solid ${c.border}`,
                boxShadow: isDark
                  ? '0 4px 16px rgba(0, 0, 0, 0.4)'
                  : '0 1px 3px rgba(0, 0, 0, 0.05), 0 1px 2px rgba(0, 0, 0, 0.03)',
                borderRadius: 12,
                transition: 'border-color 0.2s, box-shadow 0.2s',
                '&:hover': {
                  borderColor: isDark ? '#38252C' : '#D6BDC4',
                },
              },
            },
          },
          MuiButton: {
            styleOverrides: {
              root: {
                textTransform: 'none',
                fontWeight: 600,
                borderRadius: 8,
              },
              containedPrimary: {
                backgroundColor: CARE_THEME.primary,
                color: '#FFFFFF',
                boxShadow: '0 2px 8px rgba(155, 27, 48, 0.4)',
                '&:hover': {
                  backgroundColor: CARE_THEME.primaryHover,
                  boxShadow: '0 4px 16px rgba(155, 27, 48, 0.6)',
                },
              },
              outlined: {
                borderColor: c.border,
                color: c.textPrimary,
                '&:hover': {
                  borderColor: isDark ? '#475569' : '#94A3B8',
                  backgroundColor: isDark ? alpha('#FFFFFF', 0.04) : alpha('#000000', 0.03),
                },
              },
            },
          },
          MuiChip: {
            styleOverrides: {
              root: {
                fontWeight: 600,
                fontSize: '0.72rem',
                borderRadius: 6,
              },
            },
          },
          MuiAppBar: {
            styleOverrides: {
              root: {
                backgroundImage: 'none',
                backgroundColor: isDark ? alpha(c.background, 0.95) : alpha(c.surface, 0.96),
                backdropFilter: 'blur(12px)',
                borderBottom: `1px solid ${c.border}`,
                boxShadow: 'none',
                color: c.textPrimary,
              },
            },
          },
          MuiDrawer: {
            styleOverrides: {
              paper: {
                backgroundImage: 'none',
                backgroundColor: isDark ? c.background : c.surface,
                borderRight: `1px solid ${c.border}`,
              },
            },
          },
        },
      }),
    [mode, c, isDark]
  );

  return (
    <Ctx.Provider value={{ mode, toggle }}>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        {children}
      </ThemeProvider>
    </Ctx.Provider>
  );
}
