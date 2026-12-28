import { AppError } from '../domain/AppError';
import { GitHubUser, type GitHubUserDto } from '../domain/GitHubUser';
import type { SearchResult, UserRepository } from '../domain/contracts';

export class GitHubUserRepository implements UserRepository {
  constructor(private readonly request: typeof fetch = globalThis.fetch.bind(globalThis)) {}

  async search(query: string, signal?: AbortSignal): Promise<SearchResult> {
    const params = new URLSearchParams({ q: query.trim(), per_page: '20', page: '1' });
    const data = await this.get<{
      items: GitHubUserDto[];
      total_count: number;
      incomplete_results: boolean;
    }>(`/search/users?${params}`, signal);
    return Object.freeze({
      users: Object.freeze(data.items.slice(0, 20).map((dto) => new GitHubUser(dto))),
      total: data.total_count,
      incomplete: data.incomplete_results,
    });
  }

  async getByLogin(login: string, signal?: AbortSignal): Promise<GitHubUser> {
    return new GitHubUser(
      await this.get<GitHubUserDto>(`/users/${encodeURIComponent(login)}`, signal),
    );
  }

  private async get<T>(path: string, signal?: AbortSignal): Promise<T> {
    const response = await this.request(`https://api.github.com${path}`, {
      signal,
      headers: { Accept: 'application/vnd.github+json' },
    });
    if (!response.ok) {
      const limited =
        response.status === 429 ||
        (response.status === 403 &&
          (response.headers.get('x-ratelimit-remaining') === '0' ||
            response.headers.has('retry-after')));
      const message = limited
        ? 'Достигнут лимит GitHub API. Подождите немного и повторите поиск.'
        : response.status === 404
          ? 'Пользователь не найден. Возможно, аккаунт переименован или удалён.'
          : response.status === 422
            ? 'GitHub не принял запрос. Проверьте синтаксис и длину поиска.'
            : response.status === 403
              ? 'GitHub ограничил доступ. Повторите запрос позже.'
              : 'GitHub временно недоступен. Попробуйте ещё раз.';
      throw new AppError(message, response.status);
    }
    return response.json() as Promise<T>;
  }
}
