export type UserRole = 'movie_only' | 'actor_only' | 'both';

export interface AuthUser {
  id: string;
  email: string;
  role: UserRole;
}

export type Bindings = {
  DB: D1Database;
  TMDB_API_KEY: string;
  AUTH0_DOMAIN: string;
};

export type Variables = {
  user: AuthUser;
};
