import { describe, expect, it, vi } from 'vitest';
import { SearchViewModel } from './SearchViewModel';
import { DetailViewModel } from './DetailViewModel';
import { AuthViewModel } from './AuthViewModel';
import { FakeAuth, FakeUsers, octocat, result } from '../test/fakes';
import type { SearchResult, UserRepository } from '../domain/contracts';
import { AppError } from '../domain/AppError';

describe('ViewModel: сценарии и асинхронность', () => {
  it('поздний ответ старого поиска не заменяет новый результат', async () => {
    let resolveOld!: (result: SearchResult) => void;
    const repository: UserRepository = {
      search: vi
        .fn()
        .mockImplementationOnce(
          () =>
            new Promise((resolve) => {
              resolveOld = resolve;
            }),
        )
        .mockResolvedValueOnce(result),
      getByLogin: vi.fn(),
    };
    const model = new SearchViewModel(repository);
    const old = model.search('old');
    const oldSignal = vi.mocked(repository.search).mock.calls[0][1];
    await model.search('octocat');
    resolveOld({ users: [], total: 0, incomplete: false });
    await old;
    expect(oldSignal?.aborted).toBe(true);
    expect(model.getSnapshot()).toMatchObject({ query: 'octocat', status: 'success', result });
  });

  it('пустой и слишком длинный запрос не обращаются к API', async () => {
    const repo = new FakeUsers();
    const model = new SearchViewModel(repo);
    await model.search('   ');
    expect(model.getSnapshot().status).toBe('idle');
    await model.search('x'.repeat(257));
    expect(model.getSnapshot().status).toBe('error');
    expect(repo.search).not.toHaveBeenCalled();
  });

  it('сброс при выходе не позволяет старому ответу восстановить данные', async () => {
    let resolve!: (value: SearchResult) => void;
    const repo: UserRepository = {
      search: () =>
        new Promise((next) => {
          resolve = next;
        }),
      getByLogin: vi.fn(),
    };
    const model = new SearchViewModel(repo);
    const pending = model.search('octocat');
    model.reset();
    resolve(result);
    await pending;
    expect(model.getSnapshot()).toMatchObject({ status: 'idle', result: null });
  });

  it('профиль обрабатывает 404, повторный запрос и отмену при закрытии', async () => {
    const repo = new FakeUsers();
    repo.getByLogin.mockRejectedValueOnce(new AppError('Пользователь не найден', 404));
    const model = new DetailViewModel(repo);
    await model.load('missing');
    expect(model.getSnapshot()).toMatchObject({ error: 'Пользователь не найден', loading: false });
    await model.load('octocat');
    expect(model.getSnapshot().user).toBe(octocat);
    model.dispose();
  });

  it('авторизация ждёт SDK, передаёт пароль без trim и показывает ошибку', async () => {
    const service = new FakeAuth();
    const model = new AuthViewModel(service);
    model.start();
    model.start();
    expect(service.observe).toHaveBeenCalledTimes(1);
    expect(model.getSnapshot().ready).toBe(false);
    service.listener?.(null);
    service.signIn.mockRejectedValueOnce({ code: 'invalid_credentials' });
    await model.signIn(' user@example.com ', ' password ');
    expect(service.signIn).toHaveBeenCalledWith('user@example.com', ' password ');
    expect(model.getSnapshot()).toMatchObject({
      ready: true,
      busy: false,
      error: 'Проверьте email и пароль.',
    });
    await model.signInWithGitHub();
    expect(model.getSnapshot().user?.login).toBe('tester');
    await model.signOut();
    expect(model.getSnapshot().user).toBeNull();
    model.dispose();
    expect(service.listener).toBeUndefined();
  });
});
