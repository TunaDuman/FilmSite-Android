import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Avatar, Button, Surface, Text, useTheme } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import { isAuth0Configured } from '../config/env';
import { usePortalAuth } from '../context/AuthContext';

export default function LoginScreen() {
  const theme = useTheme();
  const { login, loading, authError } = usePortalAuth();
  const configured = isAuth0Configured();

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: theme.colors.background }]}>
      <View style={styles.container}>
        <Surface elevation={3} style={[styles.card, { backgroundColor: theme.colors.surface }]}>
          <Avatar.Icon
            size={68}
            icon="movie-open"
            style={[styles.icon, { backgroundColor: theme.colors.primaryContainer }]}
            color={theme.colors.onPrimaryContainer}
          />

          <Text variant="headlineSmall" style={styles.title}>
            TMDB Portal
          </Text>
          <Text
            variant="bodyMedium"
            style={[styles.subtitle, { color: theme.colors.onSurfaceVariant }]}
          >
            Devam etmek için Auth0 güvenli giriş ekranı üzerinden oturum açın.
          </Text>

          {!configured && (
            <Surface
              elevation={0}
              style={[
                styles.alertBox,
                { backgroundColor: theme.colors.secondaryContainer },
              ]}
            >
              <Text
                variant="bodySmall"
                style={{ color: theme.colors.onSecondaryContainer }}
              >
                Uyarı: frontend/.env dosyasında AUTH0_DOMAIN veya AUTH0_CLIENT_ID tanımlı değil.
                Ayarladıktan sonra uygulamayı yeniden derleyin.
              </Text>
            </Surface>
          )}

          {Boolean(authError) && (
            <Surface
              elevation={0}
              style={[
                styles.alertBox,
                { backgroundColor: theme.colors.errorContainer },
              ]}
            >
              <Text variant="bodySmall" style={{ color: theme.colors.onErrorContainer }}>
                {authError}
              </Text>
            </Surface>
          )}

          <Button
            mode="contained"
            icon="login"
            loading={loading}
            disabled={loading}
            onPress={login}
            contentStyle={styles.buttonContent}
            style={styles.button}
          >
            Auth0 ile Giriş Yap
          </Button>
        </Surface>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
  },
  container: {
    flex: 1,
    justifyContent: 'center',
    padding: 24,
  },
  card: {
    borderRadius: 20,
    padding: 28,
    alignItems: 'center',
  },
  icon: {
    marginBottom: 16,
  },
  title: {
    fontWeight: '700',
    marginBottom: 8,
    textAlign: 'center',
  },
  subtitle: {
    textAlign: 'center',
    marginBottom: 24,
    lineHeight: 20,
  },
  alertBox: {
    width: '100%',
    borderRadius: 12,
    padding: 12,
    marginBottom: 16,
  },
  button: {
    width: '100%',
    borderRadius: 12,
  },
  buttonContent: {
    paddingVertical: 6,
  },
});
