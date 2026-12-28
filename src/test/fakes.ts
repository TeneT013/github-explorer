import { vi } from 'vitest';
import { GitHubUser } from '../domain/GitHubUser';
import type { AuthService, SessionUser, UserRepository } from '../domain/contracts';

export const octocat = new GitHubUser({
  id: 1,
  login: 'octocat',
  type: 'User',
  avatar_url: 'https://avatars.githubusercontent.com/u/1',
  html_url: 'https://github.com/octocat',
  name: 'The Octocat',
  public_repos: 8,
});
export const result = { users: [octocat], total: 152, incomplete: false };
export class FakeAuth implements AuthService {
  configured = true;
  listener?: (user: SessionUser | null) => void;
  observe = vi.fn((next: (user: SessionUser | null) => void) => {
    this.listener = next;
    return () => {
      this.listener = undefined;
    };
  });
  signIn = vi.fn(async () => {
    this.emitUser();
  });
  register = vi.fn(async () => {
    this.emitUser();
  });
  signInWithGitHub = vi.fn(async () => {
    this.emitUser();
  });
  signOut = vi.fn(async () => {
    this.listener?.(null);
  });
  emitUser() {
    this.listener?.({ id: 'uid', login: 'tester', avatarUrl: null, email: 'tester@example.com' });
  }
}
export class FakeUsers implements UserRepository {
  search = vi.fn(async () => result);
  getByLogin = vi.fn(async () => octocat);
}
