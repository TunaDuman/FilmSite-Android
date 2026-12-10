import React from 'react';
import { StyleSheet, View } from 'react-native';
import {
  Avatar,
  Button,
  Chip,
  Dialog,
  Divider,
  List,
  Portal,
  Switch,
  Text,
  useTheme,
} from 'react-native-paper';
import { usePortalAuth } from '../context/AuthContext';
import { useAppTheme } from '../context/ThemeContext';

interface AccountDialogProps {
  visible: boolean;
  onDismiss: () => void;
}

const ROLE_LABELS: Record<string, string> = {
  movie_only: 'Sadece Filmler',
  actor_only: 'Sadece Oyuncular',
  both: 'Tam Erişim',
};

export default function AccountDialog({ visible, onDismiss }: AccountDialogProps) {
  const theme = useTheme();
  const { portalUser, logout } = usePortalAuth();
  const { isDark, toggleTheme } = useAppTheme();

  if (!portalUser) {
    return null;
  }

  const handleLogout = async () => {
    onDismiss();
    await logout();
  };

  return (
    <Portal>
      <Dialog visible={visible} onDismiss={onDismiss}>
        <Dialog.Title>Hesap Bilgileri</Dialog.Title>
        <Dialog.Content>
          <View style={styles.profileRow}>
            <Avatar.Icon size={48} icon="account" />
            <View style={styles.profileMeta}>
              <Text variant="titleMedium" numberOfLines={1}>
                {portalUser.email}
              </Text>
              <Chip
                compact
                icon="shield-account"
                style={[styles.roleChip, { backgroundColor: theme.colors.primaryContainer }]}
                textStyle={{ color: theme.colors.onPrimaryContainer }}
              >
                {ROLE_LABELS[portalUser.role] || portalUser.role}
              </Chip>
            </View>
          </View>

          <Divider style={styles.divider} />

          <List.Item
            title="Karanlık Tema"
            description="Material Design 3 koyu görünüm"
            left={(props) => <List.Icon {...props} icon="theme-light-dark" />}
            right={() => <Switch value={isDark} onValueChange={toggleTheme} />}
          />
        </Dialog.Content>
        <Dialog.Actions>
          <Button onPress={onDismiss}>Kapat</Button>
          <Button
            mode="contained"
            buttonColor={theme.colors.error}
            textColor={theme.colors.onError}
            icon="logout"
            onPress={handleLogout}
          >
            Çıkış Yap
          </Button>
        </Dialog.Actions>
      </Dialog>
    </Portal>
  );
}

const styles = StyleSheet.create({
  profileRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  profileMeta: {
    flex: 1,
    gap: 6,
  },
  roleChip: {
    alignSelf: 'flex-start',
  },
  divider: {
    marginVertical: 14,
  },
});
