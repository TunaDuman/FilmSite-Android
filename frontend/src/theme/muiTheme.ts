import {
  MD3DarkTheme,
  MD3LightTheme,
  adaptNavigationTheme,
  type MD3Theme,
} from 'react-native-paper';
import {
  DarkTheme as NavigationDarkTheme,
  DefaultTheme as NavigationDefaultTheme,
} from '@react-navigation/native';

export const muiLightTheme: MD3Theme = {
  ...MD3LightTheme,
  roundness: 12,
  colors: {
    ...MD3LightTheme.colors,
    primary: '#1976D2',
    onPrimary: '#FFFFFF',
    primaryContainer: '#D3E4FD',
    onPrimaryContainer: '#0D3C75',
    secondary: '#F59E0B',
    onSecondary: '#1E1B18',
    secondaryContainer: '#FEF3C7',
    onSecondaryContainer: '#78350F',
    tertiary: '#0288D1',
    background: '#F4F6F8',
    surface: '#FFFFFF',
    surfaceVariant: '#E9EEF5',
    onSurface: '#0F172A',
    onSurfaceVariant: '#475569',
    outline: '#CBD5E1',
    error: '#D32F2F',
    errorContainer: '#FDECEC',
    onErrorContainer: '#7F1D1D',
  },
};

export const muiDarkTheme: MD3Theme = {
  ...MD3DarkTheme,
  roundness: 12,
  colors: {
    ...MD3DarkTheme.colors,
    primary: '#60A5FA',
    onPrimary: '#0B1D36',
    primaryContainer: '#1E3A5F',
    onPrimaryContainer: '#DBEAFE',
    secondary: '#FBBF24',
    onSecondary: '#1C1400',
    secondaryContainer: '#452C00',
    onSecondaryContainer: '#FEF3C7',
    tertiary: '#38BDF8',
    background: '#0F172A',
    surface: '#1E293B',
    surfaceVariant: '#293548',
    onSurface: '#F8FAFC',
    onSurfaceVariant: '#94A3B8',
    outline: '#334155',
    error: '#F87171',
    errorContainer: '#451A1A',
    onErrorContainer: '#FECACA',
  },
};

const { LightTheme: AdaptedNavLight, DarkTheme: AdaptedNavDark } = adaptNavigationTheme({
  reactNavigationLight: NavigationDefaultTheme,
  reactNavigationDark: NavigationDarkTheme,
  materialLight: muiLightTheme,
  materialDark: muiDarkTheme,
});

export const navLightTheme = {
  ...AdaptedNavLight,
  fonts: NavigationDefaultTheme.fonts,
};

export const navDarkTheme = {
  ...AdaptedNavDark,
  fonts: NavigationDarkTheme.fonts,
};
