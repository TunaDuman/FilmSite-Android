import React, { useCallback, useEffect, useState } from 'react';
import { FlatList, RefreshControl, StyleSheet, View } from 'react-native';
import {
  ActivityIndicator,
  Appbar,
  Button,
  Card,
  Chip,
  Dialog,
  Icon,
  Portal,
  Searchbar,
  Surface,
  Text,
  TextInput,
  useTheme,
} from 'react-native-paper';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { api } from '../services/api';
import PosterImage from '../components/PosterImage';
import AccountDialog from '../components/AccountDialog';
import type { Movie } from '../types';
import type { MoviesStackParamList } from '../navigation/AppNavigator';

type Props = NativeStackScreenProps<MoviesStackParamList, 'MoviesList'>;

export default function MoviesScreen({ navigation }: Props) {
  const theme = useTheme();
  const [movies, setMovies] = useState<Movie[]>([]);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const [idDialogVisible, setIdDialogVisible] = useState(false);
  const [movieIdInput, setMovieIdInput] = useState('');
  const [accountVisible, setAccountVisible] = useState(false);

  const fetchMovies = useCallback(async (searchQuery: string = '', isRefresh = false) => {
    if (isRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }
    setError('');
    try {
      const data = await api.getMovies(searchQuery);
      setMovies(data.results || []);
    } catch (err: any) {
      setError(err?.message || 'Filmler alınamadı.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchMovies();
  }, [fetchMovies]);

  const handleOpenById = () => {
    const trimmed = movieIdInput.trim();
    if (!trimmed || Number.isNaN(Number(trimmed))) {
      return;
    }
    setIdDialogVisible(false);
    setMovieIdInput('');
    navigation.navigate('MovieDetail', { movieId: Number(trimmed) });
  };

  const renderMovieCard = ({ item }: { item: Movie }) => (
    <Card
      mode="elevated"
      style={styles.card}
      onPress={() => navigation.navigate('MovieDetail', { movieId: item.id })}
    >
      <View style={styles.posterContainer}>
        <PosterImage path={item.poster_path} height={220} fallbackLabel="Afiş Yok" />
        <Chip
          compact
          style={[styles.idBadge, { backgroundColor: theme.colors.surface }]}
          textStyle={styles.idBadgeText}
        >
          #{item.id}
        </Chip>
      </View>
      <Card.Content style={styles.cardContent}>
        <Text variant="titleSmall" numberOfLines={2} style={styles.movieTitle}>
          {item.title}
        </Text>
        <View style={styles.ratingRow}>
          <Icon source="star" size={16} color={theme.colors.secondary} />
          <Text variant="labelMedium" style={{ color: theme.colors.onSurfaceVariant }}>
            {item.vote_average ? item.vote_average.toFixed(1) : '-'} / 10
          </Text>
        </View>
      </Card.Content>
    </Card>
  );

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <Appbar.Header elevated>
        <Appbar.Content
          title="Popüler Filmler"
          subtitle={`${movies.length} film listeleniyor`}
        />
        <Appbar.Action icon="pound" onPress={() => setIdDialogVisible(true)} />
        <Appbar.Action icon="account-circle" onPress={() => setAccountVisible(true)} />
      </Appbar.Header>

      <View style={styles.searchContainer}>
        <Searchbar
          placeholder="Film adıyla ara..."
          value={query}
          onChangeText={setQuery}
          onSubmitEditing={() => fetchMovies(query)}
          onClearIconPress={() => {
            setQuery('');
            fetchMovies('');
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
            Filmler yükleniyor...
          </Text>
        </View>
      ) : (
        <FlatList
          data={movies}
          keyExtractor={(item) => String(item.id)}
          renderItem={renderMovieCard}
          numColumns={2}
          columnWrapperStyle={styles.columnWrapper}
          contentContainerStyle={styles.listContent}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => fetchMovies(query, true)}
            />
          }
          ListEmptyComponent={
            <View style={styles.center}>
              <Icon source="filmstrip-off" size={48} color={theme.colors.onSurfaceVariant} />
              <Text
                variant="bodyLarge"
                style={{ color: theme.colors.onSurfaceVariant, marginTop: 12 }}
              >
                Gösterilecek film bulunamadı.
              </Text>
            </View>
          }
        />
      )}

      <Portal>
        <Dialog visible={idDialogVisible} onDismiss={() => setIdDialogVisible(false)}>
          <Dialog.Title>ID ile Film Getir</Dialog.Title>
          <Dialog.Content>
            <TextInput
              mode="outlined"
              label="TMDB Film ID"
              placeholder="Örn: 550"
              keyboardType="number-pad"
              value={movieIdInput}
              onChangeText={setMovieIdInput}
            />
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={() => setIdDialogVisible(false)}>İptal</Button>
            <Button mode="contained" onPress={handleOpenById}>
              Filme Git
            </Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>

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
  posterContainer: {
    position: 'relative',
  },
  idBadge: {
    position: 'absolute',
    top: 8,
    left: 8,
    opacity: 0.92,
  },
  idBadgeText: {
    fontSize: 11,
    fontWeight: '700',
  },
  cardContent: {
    paddingTop: 10,
    paddingBottom: 12,
  },
  movieTitle: {
    fontWeight: '600',
    minHeight: 40,
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 6,
  },
});
