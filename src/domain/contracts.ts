import type { GitHubUser } from './GitHubUser';

export interface SearchResult {
  readonly users: readonly GitHubUser[];
  readonly total: number;
  readonly incomplete: boolean;
}

export interface UserRepository {
  search(query: string, signal?: AbortSignal): Promise<SearchResult>;
  getByLogin(login: string, signal?: AbortSignal): Promise<GitHubUser>;
}

export interface SessionUser {
  readonly id: string;
  readonly login: string;
  readonly email: string | null;
  readonly avatarUrl: string | null;
}

export interface AuthService {
  readonly configured: boolean;
  observe(next: (user: SessionUser | null) => void, error: (error: unknown) => void): () => void;
  signIn(email: string, password: string): Promise<void>;
  register(email: string, password: string): Promise<void | 'confirm'>;
  signInWithGitHub(): Promise<void>;
  signOut(): Promise<void>;
}
