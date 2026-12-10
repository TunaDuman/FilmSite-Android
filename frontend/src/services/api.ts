import AsyncStorage from '@react-native-async-storage/async-storage';
import { ENV } from '../config/env';
import type {
  Actor,
  Movie,
  MovieDetailResponse,
  MovieReview,
  MovieSuggestion,
  PortalUser,
} from '../types';

const TOKEN_STORAGE_KEY = 'portal_token';
let cachedToken: string | null = null;

export async function setToken(token: string): Promise<void> {
  cachedToken = token;
  await AsyncStorage.setItem(TOKEN_STORAGE_KEY, token);
}

export async function clearToken(): Promise<void> {
  cachedToken = null;
  await AsyncStorage.removeItem(TOKEN_STORAGE_KEY);
}

export async function getToken(): Promise<string | null> {
  if (cachedToken) {
    return cachedToken;
  }
  cachedToken = await AsyncStorage.getItem(TOKEN_STORAGE_KEY);
  return cachedToken;
}

async function request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const token = await getToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };

  const res = await fetch(`${ENV.API_URL}${endpoint}`, {
    ...options,
    headers,
  });

  const text = await res.text();
  let data: any;
  try {
    data = text ? JSON.parse(text) : {};
  } catch {
    throw new Error(`Sunucu Hatası (${res.status}): ${text}`);
  }

  if (!res.ok) {
    throw new Error(data.error || 'Beklenmeyen bir hata oluştu.');
  }

  return data as T;
}

export const api = {
  getMe: () => request<{ user: PortalUser }>('/api/me'),
  getMovies: (query: string = '') =>
    request<{ results: Movie[] }>(
      `/api/movies${query.trim() ? `?query=${encodeURIComponent(query.trim())}` : ''}`
    ),
  getMovieById: (id: number | string) => request<MovieDetailResponse>(`/api/movies/${id}`),
  addReview: (id: number | string, rating: number, note: string) =>
    request<{ success: boolean }>(`/api/movies/${id}/review`, {
      method: 'POST',
      body: JSON.stringify({ rating, note }),
    }),
  suggestMovie: (movieTitle: string) =>
    request<{ success: boolean; message: string }>('/api/movies/suggest', {
      method: 'POST',
      body: JSON.stringify({ movieTitle }),
    }),
  getSuggestions: () => request<{ results: MovieSuggestion[] }>('/api/movies/suggestions'),
  getAllReviews: () => request<{ results: MovieReview[] }>('/api/movies/reviews'),
  getActors: (query: string = '') =>
    request<{ results: Actor[] }>(
      `/api/actors${query.trim() ? `?query=${encodeURIComponent(query.trim())}` : ''}`
    ),
};
