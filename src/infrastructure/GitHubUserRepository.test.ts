import { describe, expect, it, vi } from 'vitest';
import { GitHubUserRepository } from './GitHubUserRepository';

const dto = {
  id: 1,
  login: 'octocat',
  avatar_url: '',
  html_url: 'https://github.com/octocat',
  type: 'User',
};
describe('GitHub API adapter', () => {
  it('кодирует поиск и запрашивает только первую страницу из 20 записей', async () => {
    const request = vi.fn<typeof fetch>().mockResolvedValue(
      new Response(
        JSON.stringify({
          items: Array.from({ length: 25 }, () => dto),
          total_count: 100,
          incomplete_results: true,
        }),
      ),
    );
    const result = await new GitHubUserRepository(request).search(' location:moscow & test ');
    const url = new URL(String(request.mock.calls[0][0]));
    expect(url.searchParams.get('q')).toBe('location:moscow & test');
    expect(url.searchParams.get('per_page')).toBe('20');
    expect(url.searchParams.get('page')).toBe('1');
    expect(result.users).toHaveLength(20);
    expect(result.incomplete).toBe(true);
    expect(result.users[0].displayName).toBe('octocat');
  });
  it.each([404, 422, 429, 500])('обрабатывает HTTP %s', async (status) => {
    const request = vi.fn<typeof fetch>().mockResolvedValue(new Response('{}', { status }));
    await expect(new GitHubUserRepository(request).getByLogin('missing')).rejects.toMatchObject({
      status,
    });
  });
  it('распознаёт rate limit 403', async () => {
    const request = vi
      .fn<typeof fetch>()
      .mockResolvedValue(
        new Response('{}', { status: 403, headers: { 'x-ratelimit-remaining': '0' } }),
      );
    await expect(new GitHubUserRepository(request).search('test')).rejects.toThrow(
      'лимит GitHub API',
    );
  });
  it('кодирует логин и передаёт AbortSignal', async () => {
    const request = vi.fn<typeof fetch>().mockResolvedValue(new Response(JSON.stringify(dto)));
    const controller = new AbortController();
    await new GitHubUserRepository(request).getByLogin('a/b', controller.signal);
    expect(request).toHaveBeenCalledWith(
      'https://api.github.com/users/a%2Fb',
      expect.objectContaining({ signal: controller.signal }),
    );
  });
});
