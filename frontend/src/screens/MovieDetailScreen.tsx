import React, { useCallback, useEffect, useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';
import {
  ActivityIndicator,
  Appbar,
  Button,
  Card,
  Chip,
  Divider,
  Icon,
  Snackbar,
  Surface,
  Text,
  TextInput,
  useTheme,
} from 'react-native-paper';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { api } from '../services/api';
import PosterImage from '../components/PosterImage';
import type { MovieDetailResponse } from '../types';
import type { MoviesStackParamList } from '../navigation/AppNavigator';

type Props = NativeStackScreenProps<MoviesStackParamList, 'MovieDetail'>;

const RATING_VALUES = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];

export default function MovieDetailScreen({ route, navigation }: Props) {
  const { movieId } = route.params;
  const theme = useTheme();

  const [data, setData] = useState<MovieDetailResponse | null>(null);
  const [rating, setRating] = useState<number>(8);
  const [note, setNote] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [snackbarMessage, setSnackbarMessage] = useState('');

  const loadMovie = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.getMovieById(movieId);
      setData(res);
      if (res.userReview) {
        setRating(res.userReview.rating);
        setNote(res.userReview.note || '');
      }
    } catch (err: any) {
      setError(err?.message || 'Film bilgisi alınamadı.');
    } finally {
      setLoading(false);
    }
  }, [movieId]);

  useEffect(() => {
    loadMovie();
  }, [loadMovie]);

  const handleSaveReview = async () => {
    setSaving(true);
    try {
      await api.addReview(movieId, rating, note);
      setSnackbarMessage('Puan ve notunuz başarıyla kaydedildi.');
      await loadMovie();
    } catch (err: any) {
      setSnackbarMessage(err?.message || 'Kayıt sırasında hata oluştu.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <Appbar.Header elevated>
        <Appbar.BackAction onPress={() => navigation.goBack()} />
        <Appbar.Content title={data?.movie?.title || `Film #${movieId}`} />
      </Appbar.Header>

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" />
          <Text variant="bodyMedium" style={styles.loadingText}>
            Film detayları yükleniyor...
          </Text>
        </View>
      ) : error || !data?.movie ? (
        <View style={styles.center}>
          <Icon source="alert-circle-outline" size={48} color={theme.colors.error} />
          <Text variant="bodyLarge" style={{ color: theme.colors.error, marginTop: 12 }}>
            {error || 'Film bulunamadı.'}
          </Text>
          <Button mode="outlined" onPress={loadMovie} style={{ marginTop: 16 }}>
            Tekrar Dene
          </Button>
        </View>
      ) : (
        <KeyboardAvoidingView
          style={styles.flex}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <ScrollView contentContainerStyle={styles.scrollContent}>
            <Card mode="elevated" style={styles.heroCard}>
              <PosterImage path={data.movie.poster_path} height={360} fallbackLabel="Afiş Yok" />
              <Card.Content style={styles.heroBody}>
                <View style={styles.metaRow}>
                  <Chip compact icon="pound">
                    ID: {data.movie.id}
                  </Chip>
                  <Chip compact icon="star">
                    TMDB: {data.movie.vote_average?.toFixed(1) ?? '-'}
                  </Chip>
                  {Boolean(data.movie.release_date) && (
                    <Chip compact icon="calendar">
                      {data.movie.release_date}
                    </Chip>
                  )}
                </View>

                <Text variant="headlineSmall" style={styles.title}>
                  {data.movie.title}
                </Text>
                <Text
                  variant="bodyMedium"
                  style={[styles.overview, { color: theme.colors.onSurfaceVariant }]}
                >
                  {data.movie.overview || 'Bu film için Türkçe özet bulunmuyor.'}
                </Text>
              </Card.Content>
            </Card>

            <View style={styles.statsRow}>
              <Surface elevation={1} style={styles.statCard}>
                <Text variant="labelMedium" style={{ color: theme.colors.onSurfaceVariant }}>
                  Portal Ortalaması
                </Text>
                <Text variant="headlineSmall" style={styles.statValue}>
                  {data.stats.averageRating} / 10
                </Text>
                <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant }}>
                  {data.stats.totalVotes} oy
                </Text>
              </Surface>

              <Surface
                elevation={1}
                style={[
                  styles.statCard,
                  { backgroundColor: theme.colors.primaryContainer },
                ]}
              >
                <Text
                  variant="labelMedium"
                  style={{ color: theme.colors.onPrimaryContainer }}
                >
                  Senin Puanın
                </Text>
                <Text
                  variant="headlineSmall"
                  style={[styles.statValue, { color: theme.colors.onPrimaryContainer }]}
                >
                  {data.userReview ? `${data.userReview.rating} / 10` : 'Henüz Yok'}
                </Text>
                <Text
                  variant="bodySmall"
                  numberOfLines={2}
                  style={{ color: theme.colors.onPrimaryContainer }}
                >
                  {data.userReview?.note ? `"${data.userReview.note}"` : 'Not eklenmedi'}
                </Text>
              </Surface>
            </View>

            <Card mode="elevated" style={styles.formCard}>
              <Card.Title
                title="Puan ve Not Ekle / Güncelle"
                subtitle="1 ile 10 arasında puanınızı seçin"
              />
              <Divider />
              <Card.Content style={styles.formContent}>
                <View style={styles.ratingChipGrid}>
                  {RATING_VALUES.map((num) => (
                    <Chip
                      key={num}
                      selected={rating === num}
                      showSelectedOverlay
                      mode={rating === num ? 'flat' : 'outlined'}
                      onPress={() => setRating(num)}
                      style={styles.ratingChip}
                    >
                      {num}
                    </Chip>
                  ))}
                </View>

                <TextInput
                  mode="outlined"
                  label="Film Hakkındaki Notunuz"
                  placeholder="Düşüncelerinizi buraya yazın..."
                  multiline
                  numberOfLines={4}
                  value={note}
                  onChangeText={setNote}
                  style={styles.noteInput}
                />

                <Button
                  mode="contained"
                  icon="content-save"
                  loading={saving}
                  disabled={saving}
                  onPress={handleSaveReview}
                  contentStyle={styles.saveBtnContent}
                >
                  Puan ve Notu Kaydet
                </Button>
              </Card.Content>
            </Card>
          </ScrollView>
        </KeyboardAvoidingView>
      )}

      <Snackbar
        visible={Boolean(snackbarMessage)}
        onDismiss={() => setSnackbarMessage('')}
        duration={3000}
      >
        {snackbarMessage}
      </Snackbar>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  flex: {
    flex: 1,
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
  scrollContent: {
    padding: 16,
    paddingBottom: 32,
    gap: 16,
  },
  heroCard: {
    overflow: 'hidden',
  },
  heroBody: {
    paddingTop: 16,
  },
  metaRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 12,
  },
  title: {
    fontWeight: '700',
    marginBottom: 8,
  },
  overview: {
    lineHeight: 22,
  },
  statsRow: {
    flexDirection: 'row',
    gap: 12,
  },
  statCard: {
    flex: 1,
    padding: 16,
    borderRadius: 16,
    gap: 4,
  },
  statValue: {
    fontWeight: '700',
  },
  formCard: {
    overflow: 'hidden',
  },
  formContent: {
    paddingTop: 16,
    gap: 16,
  },
  ratingChipGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  ratingChip: {
    minWidth: 48,
    justifyContent: 'center',
  },
  noteInput: {
    minHeight: 100,
  },
  saveBtnContent: {
    paddingVertical: 4,
  },
});
