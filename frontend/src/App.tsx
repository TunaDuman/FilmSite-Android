import React from 'react';
import { StatusBar } from 'react-native';
import { Auth0Provider } from 'react-native-auth0';
import { NavigationContainer } from '@react-navigation/native';
import { PaperProvider } from 'react-native-paper';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { ENV } from './config/env';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider, useAppTheme } from './context/ThemeContext';
import AppNavigator from './navigation/AppNavigator';

function AppShell() {
  const { isDark, paperTheme, navigationTheme } = useAppTheme();

  return (
    <PaperProvider theme={paperTheme}>
      <StatusBar
        barStyle={isDark ? 'light-content' : 'dark-content'}
        backgroundColor={paperTheme.colors.surface}
      />
      <AuthProvider>
        <NavigationContainer theme={navigationTheme}>
          <AppNavigator />
        </NavigationContainer>
      </AuthProvider>
    </PaperProvider>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <Auth0Provider
        domain={ENV.AUTH0_DOMAIN || 'dev-xxxxxx.us.auth0.com'}
        clientId={ENV.AUTH0_CLIENT_ID || 'AUTH0_CLIENT_ID'}
      >
        <ThemeProvider>
          <AppShell />
        </ThemeProvider>
      </Auth0Provider>
    </SafeAreaProvider>
  );
}
