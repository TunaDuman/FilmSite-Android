import React, { useCallback, useEffect, useState } from 'react';
import { FlatList, RefreshControl, StyleSheet, View } from 'react-native';
import {
  ActivityIndicator,
  Appbar,
  Card,
  Icon,
  Searchbar,
  Surface,
  Text,
  useTheme,
} from 'react-native-paper';
import { api } from '../services/api';
import PosterImage from '../components/PosterImage';
import AccountDialog from '../components/AccountDialog';
import type { Actor } from '../types';

export default function ActorsScreen() {
  const theme = useTheme();
  const [actors, setActors] = useState<Actor[]>([]);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [accountVisible, setAccountVisible] = useState(false);

  const fetchActors = useCallback(async (searchQuery: string = '', isRefresh = false) => {
    if (isRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }
    setError('');
    try {
      const data = await api.getActors(searchQuery);
      setActors(data.results || []);
    } catch (err: any) {
      setError(err?.message || 'Oyuncular alınamadı.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchActors();
  }, [fetchActors]);

  const renderActorCard = ({ item }: { item: Actor }) => (
    <Card mode="elevated" style={styles.card}>
      <PosterImage
        path={item.profile_path}
        height={210}
        iconName="account-outline"
        fallbackLabel="Fotoğraf Yok"
      />
      <Card.Content style={styles.cardContent}>
        <Text variant="titleSmall" numberOfLines={2} style={styles.actorName}>
          {item.name}
        </Text>
        <View style={styles.popularityRow}>
          <Icon source="fire" size={16} color={theme.colors.secondary} />
          <Text variant="labelMedium" style={{ color: theme.colors.onSurfaceVariant }}>
            Popülerlik: {item.popularity ? item.popularity.toFixed(1) : '-'}
          </Text>
        </View>
      </Card.Content>
    </Card>
  );

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <Appbar.Header elevated>
        <Appbar.Content
          title="Popüler Oyuncular"
          subtitle={`${actors.length} oyuncu listeleniyor`}
        />
        <Appbar.Action icon="account-circle" onPress={() => setAccountVisible(true)} />
      </Appbar.Header>

      <View style={styles.searchContainer}>
        <Searchbar
          placeholder="Oyuncu adıyla ara..."
          value={query}
          onChangeText={setQuery}
          onSubmitEditing={() => fetchActors(query)}
          onClearIconPress={() => {
            setQuery('');
            fetchActors('');
          }}
          elevation={1}
        />
      </View>

      {Boolean(error) && (
        <Surface
          elevation={0}
          style={[styles.errorBox, { backgroundColor: theme.colors.errorContainer }]}
        >
          <Text variant="bodyMedium" style={{ color: theme.colors.onErrorContainer }}>
            {error}
          </Text>
        </Surface>
      )}

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" />
          <Text variant="bodyMedium" style={styles.loadingText}>
            Oyuncular yükleniyor...
          </Text>
        </View>
      ) : (
        <FlatList
          data={actors}
          keyExtractor={(item) => String(item.id)}
          renderItem={renderActorCard}
          numColumns={2}
          columnWrapperStyle={styles.columnWrapper}
          contentContainerStyle={styles.listContent}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => fetchActors(query, true)}
            />
          }
          ListEmptyComponent={
            <View style={styles.center}>
              <Icon source="account-off-outline" size={48} color={theme.colors.onSurfaceVariant} />
              <Text
                variant="bodyLarge"
                style={{ color: theme.colors.onSurfaceVariant, marginTop: 12 }}
              >
                Gösterilecek oyuncu bulunamadı.
              </Text>
            </View>
          }
        />
      )}

      <AccountDialog visible={accountVisible} onDismiss={() => setAccountVisible(false)} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  searchContainer: {
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 8,
  },
  errorBox: {
    marginHorizontal: 16,
    marginBottom: 8,
    padding: 12,
    borderRadius: 12,
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
  loadingText: {
    marginTop: 12,
  },
  listContent: {
    paddingHorizontal: 12,
    paddingBottom: 24,
  },
  columnWrapper: {
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  card: {
    width: '48.5%',
    overflow: 'hidden',
  },
  cardContent: {
    paddingTop: 10,
    paddingBottom: 12,
  },
  actorName: {
    fontWeight: '600',
    minHeight: 40,
  },
  popularityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 6,
  },
});
