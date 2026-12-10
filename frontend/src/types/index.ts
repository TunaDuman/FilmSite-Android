export type UserRole = 'movie_only' | 'actor_only' | 'both';

export interface PortalUser {
  id: string;
  email: string;
  role: UserRole;
}

export interface Movie {
  id: number;
  title: string;
  overview?: string;
  poster_path?: string | null;
  backdrop_path?: string | null;
  release_date?: string;
  vote_average?: number;
  vote_count?: number;
}

export interface MovieStats {
  totalVotes: number;
  averageRating: number;
}

export interface MovieReview {
  id?: number;
  movie_id?: number;
  user_id?: string;
  rating: number;
  note: string;
  updated_at?: string;
}

export interface MovieDetailResponse {
  movie: Movie;
  stats: MovieStats;
  userReview: MovieReview | null;
}

export interface Actor {
  id: number;
  name: string;
  profile_path?: string | null;
  popularity?: number;
  known_for_department?: string;
}

export interface MovieSuggestion {
  id: number;
  user_id: string;
  movie_title: string;
  created_at: string;
}
