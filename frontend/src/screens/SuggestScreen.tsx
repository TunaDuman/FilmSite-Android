import React, { useCallback, useEffect, useState } from 'react';
import { RefreshControl, ScrollView, StyleSheet, View } from 'react-native';
import {
  ActivityIndicator,
  Appbar,
  Button,
  Card,
  Chip,
  Divider,
  List,
  SegmentedButtons,
  Snackbar,
  Text,
  TextInput,
  useTheme,
} from 'react-native-paper';
import { useNavigation } from '@react-navigation/native';
import { api } from '../services/api';
import AccountDialog from '../components/AccountDialog';
import type { MovieReview, MovieSuggestion } from '../types';

export default function SuggestScreen() {
  const theme = useTheme();
  const navigation = useNavigation<any>();

  const [activeTab, setActiveTab] = useState<'suggest' | 'reviews'>('suggest');
  const [movieTitle, setMovieTitle] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [suggestions, setSuggestions] = useState<MovieSuggestion[]>([]);
  const [reviews, setReviews] = useState<MovieReview[]>([]);
  const [snackbarMessage, setSnackbarMessage] = useState('');
  const [accountVisible, setAccountVisible] = useState(false);

  const loadData = useCallback(async (isRefresh = false) => {
    if (isRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }

    try {
      const [sugRes, revRes] = await Promise.all([
        api.getSuggestions(),
        api.getAllReviews(),
      ]);
      setSuggestions(sugRes.results || []);
      setReviews(revRes.results || []);
    } catch (err: any) {
      setSnackbarMessage(err?.message || 'Veriler alınamadı.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleSubmitSuggestion = async () => {
    const trimmed = movieTitle.trim();
    if (!trimmed) {
      setSnackbarMessage('Lütfen bir film adı girin.');
      return;
    }

    setSubmitting(true);
    try {
      await api.suggestMovie(trimmed);
      setMovieTitle('');
      setSnackbarMessage(`"${trimmed}" önerisi kaydedildi.`);
      await loadData(true);
    } catch (err: any) {
      setSnackbarMessage(err?.message || 'Öneri gönderilemedi.');
    } finally {
      setSubmitting(false);
    }
  };

  const openMovieDetail = (movieId?: number) => {
    if (!movieId) {
      return;
    }
    navigation.navigate('MoviesTab', {
      screen: 'MovieDetail',
      params: { movieId },
    });
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <Appbar.Header elevated>
        <Appbar.Content title="Film Öner & Notlar" />
        <Appbar.Action icon="account-circle" onPress={() => setAccountVisible(true)} />
      </Appbar.Header>

      <View style={styles.segmentWrapper}>
        <SegmentedButtons
          value={activeTab}
          onValueChange={(val) => setActiveTab(val as 'suggest' | 'reviews')}
          buttons={[
            {
              value: 'suggest',
              label: `Öneriler (${suggestions.length})`,
              icon: 'send',
            },
            {
              value: 'reviews',
              label: `Notlarım (${reviews.length})`,
              icon: 'star-outline',
            },
          ]}
        />
      </View>

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" />
        </View>
      ) : (
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => loadData(true)}
            />
          }
        >
          {activeTab === 'suggest' ? (
            <>
              <Card mode="elevated" style={styles.sectionCard}>
                <Card.Title
                  title="Yeni Film Öner"
                  subtitle="Önermek istediğiniz filmin adını yazıp gönderin"
                />
                <Card.Content style={styles.formContent}>
                  <TextInput
                    mode="outlined"
                    label="Film Adı"
                    placeholder="Örn: Avengers Doomsday"
                    value={movieTitle}
                    onChangeText={setMovieTitle}
                  />
                  <Button
                    mode="contained"
                    icon="send"
                    loading={submitting}
                    disabled={submitting}
                    onPress={handleSubmitSuggestion}
                  >
                    Servise Gönder
                  </Button>
                </Card.Content>
              </Card>

              <Card mode="elevated" style={styles.sectionCard}>
                <Card.Title title={`Gönderdiğin Öneriler (${suggestions.length})`} />
                <Divider />
                {suggestions.length === 0 ? (
                  <Card.Content style={styles.emptyBox}>
                    <Text variant="bodyMedium" style={{ color: theme.colors.onSurfaceVariant }}>
                      Henüz film önerisi eklenmemiş.
                    </Text>
                  </Card.Content>
                ) : (
                  suggestions.map((item, idx) => (
                    <React.Fragment key={item.id}>
                      <List.Item
                        title={item.movie_title}
                        description={item.created_at}
                        left={(props) => <List.Icon {...props} icon="movie-plus" />}
                      />
                      {idx < suggestions.length - 1 && <Divider />}
                    </React.Fragment>
                  ))
                )}
              </Card>
            </>
          ) : (
            <View style={styles.reviewsList}>
              {reviews.length === 0 ? (
                <Card mode="elevated">
                  <Card.Content style={styles.emptyBox}>
                    <Text variant="bodyMedium" style={{ color: theme.colors.onSurfaceVariant }}>
                      Henüz hiçbir filme puan veya not vermedin.
                    </Text>
                  </Card.Content>
                </Card>
              ) : (
                reviews.map((rev) => (
                  <Card
                    key={rev.id}
                    mode="elevated"
                    onPress={() => openMovieDetail(rev.movie_id)}
                  >
                    <Card.Content style={styles.reviewCardContent}>
                      <View style={styles.reviewHeader}>
                        <Text variant="titleMedium" style={{ color: theme.colors.primary }}>
                          Film #{rev.movie_id}
                        </Text>
                        <Chip
                          compact
                          icon="star"
                          style={{ backgroundColor: theme.colors.secondaryContainer }}
                          textStyle={{ color: theme.colors.onSecondaryContainer }}
                        >
                          {rev.rating} / 10
                        </Chip>
                      </View>
                      <Text variant="bodyMedium" style={styles.reviewNote}>
                        {rev.note ? `"${rev.note}"` : 'Not bırakılmamış.'}
                      </Text>
                      <Text variant="labelSmall" style={{ color: theme.colors.onSurfaceVariant }}>
                        Güncelleme: {rev.updated_at || '-'}
                      </Text>
                    </Card.Content>
                  </Card>
                ))
              )}
            </View>
          )}
        </ScrollView>
      )}

      <Snackbar
        visible={Boolean(snackbarMessage)}
        onDismiss={() => setSnackbarMessage('')}
        duration={3000}
      >
        {snackbarMessage}
      </Snackbar>

      <AccountDialog visible={accountVisible} onDismiss={() => setAccountVisible(false)} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  segmentWrapper: {
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 8,
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 32,
    gap: 16,
  },
  sectionCard: {
    overflow: 'hidden',
  },
  formContent: {
    gap: 12,
  },
  emptyBox: {
    paddingVertical: 20,
    alignItems: 'center',
  },
  reviewsList: {
    gap: 12,
  },
  reviewCardContent: {
    gap: 8,
  },
  reviewHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  reviewNote: {
    lineHeight: 20,
  },
});
