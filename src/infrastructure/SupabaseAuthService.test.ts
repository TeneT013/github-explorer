import { it, expect, vi } from 'vitest';
import { AuthServiceFactory, SupabaseAuthService } from './SupabaseAuthService';
import { AuthViewModel } from '../application/AuthViewModel';
function setup() {
  const sdk = {
    signUp: vi.fn(),
    signInWithPassword: vi.fn(),
    signInWithOAuth: vi.fn(),
    signOut: vi.fn(),
    onAuthStateChange: vi.fn(),
  };
  const service = new SupabaseAuthService(sdk);
  return { sdk, service };
}
it('закрывает вход без публичных параметров', () => {
  expect(AuthServiceFactory.create({}).configured).toBe(false);
});
it('ожидает подтверждения почты и обрабатывает ошибку входа из ответа SDK', async () => {
  const { sdk, service } = setup();
  const model = new AuthViewModel(service);
  sdk.signUp.mockResolvedValue({ data: { session: null }, error: null });
  await model.register('test@example.com', 'password');
  expect(model.getSnapshot()).toMatchObject({ confirm: true, user: null });
  sdk.signInWithPassword.mockResolvedValue({ error: { code: 'email_not_confirmed' } });
  await model.signIn('test@example.com', 'password');
  expect(model.getSnapshot().error).toContain('Подтвердите');
});
it('использует GitHub и возвращается на локальный /login', async () => {
  const { sdk, service } = setup();
  sdk.signInWithOAuth.mockResolvedValue({ error: null });
  await service.signInWithGitHub();
  expect(sdk.signInWithOAuth).toHaveBeenCalledWith({
    provider: 'github',
    options: { redirectTo: location.origin + '/login' },
  });
});
it('восстанавливает логин и аватар, обрабатывает выход и отписку', () => {
  const { sdk, service } = setup();
  const unsubscribe = vi.fn(),
    next = vi.fn();
  sdk.onAuthStateChange.mockReturnValue({ data: { subscription: { unsubscribe } } });
  const stop = service.observe(next, vi.fn());
  const notify = sdk.onAuthStateChange.mock.calls[0][0];
  notify('INITIAL_SESSION', {
    user: { id: '1', user_metadata: { user_name: 'octocat', avatar_url: 'avatar' } },
  });
  expect(next).toHaveBeenCalledWith(
    expect.objectContaining({ login: 'octocat', avatarUrl: 'avatar' }),
  );
  notify('SIGNED_OUT', null);
  expect(next).toHaveBeenLastCalledWith(null);
  stop();
  expect(unsubscribe).toHaveBeenCalledOnce();
});
