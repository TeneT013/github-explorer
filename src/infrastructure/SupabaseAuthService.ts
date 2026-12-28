import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type { AuthService, SessionUser } from '../domain/contracts';
import { AppError } from '../domain/AppError';

export class SupabaseAuthService implements AuthService {
  constructor(
    private readonly client?: Pick<
      SupabaseClient['auth'],
      'onAuthStateChange' | 'signInWithPassword' | 'signUp' | 'signInWithOAuth' | 'signOut'
    >,
  ) {}
  private get redirectUrl() {
    const path = import.meta.env.BASE_URL + (import.meta.env.VITE_PAGES === 'true' ? 'login/' : 'login');
    return new URL(path, location.origin).href;
  }
  get configured() {
    return !!this.client;
  }
  private get auth() {
    if (!this.client) throw new AppError('Заполните .env.local по инструкции docs/SUPABASE.md.');
    return this.client;
  }
  observe(next: (user: SessionUser | null) => void, fail: (error: unknown) => void) {
    if (!this.client) {
      next(null);
      return () => {};
    }
    const params = new URLSearchParams(location.search);
    const failed = params.has('error') || new URLSearchParams(location.hash.slice(1)).has('error');
    const callback = failed || params.has('code');
    const {
      data: { subscription },
    } = this.auth.onAuthStateChange((event, session) => {
      const user = session?.user;
      if (callback && event === 'INITIAL_SESSION') {
        history.replaceState(history.state, '', location.pathname);
        if (!user) {
          fail(new AppError('Не удалось завершить вход. Повторите попытку в том же браузере.'));
          return;
        }
      }
      const meta = user?.user_metadata;
      next(
        user
          ? {
              id: user.id,
              email: user.email ?? null,
              login:
                meta?.user_name ||
                meta?.preferred_username ||
                user.email?.split('@')[0] ||
                'Пользователь',
              avatarUrl: meta?.avatar_url || null,
            }
          : null,
      );
    });
    return () => subscription.unsubscribe();
  }
  async signIn(email: string, password: string) {
    const { error } = await this.auth.signInWithPassword({ email, password });
    if (error) throw error;
  }
  async register(email: string, password: string) {
    const { data, error } = await this.auth.signUp({
      email,
      password,
      options: { emailRedirectTo: this.redirectUrl },
    });
    if (error) throw error;
    if (!data.session) return 'confirm' as const;
  }
  async signInWithGitHub() {
    const { error } = await this.auth.signInWithOAuth({
      provider: 'github',
      options: { redirectTo: this.redirectUrl },
    });
    if (error) throw error;
  }
  async signOut() {
    const { error } = await this.auth.signOut({ scope: 'local' });
    if (error) throw error;
  }
}
export class AuthServiceFactory {
  static create({ url, key }: { url?: string; key?: string }) {
    if (
      !url?.trim() ||
      !key?.trim() ||
      !URL.canParse(url) ||
      !url.startsWith('https://') ||
      !key.startsWith('sb_publishable_')
    )
      return new SupabaseAuthService();
    return new SupabaseAuthService(
      createClient(url.trim(), key.trim(), { auth: { flowType: 'pkce' } }).auth,
    );
  }
}
