import type { AuthService, SessionUser } from '../domain/contracts';
import { ErrorMessage } from '../domain/AppError';
import { ObservableModel } from './ObservableModel';

export interface AuthState {
  user: SessionUser | null;
  ready: boolean;
  busy: boolean;
  confirm?: boolean;
  error: string | null;
}

export class AuthViewModel extends ObservableModel<AuthState> {
  private stop?: () => void;
  readonly configured: boolean;
  constructor(private readonly service: AuthService) {
    super({ user: null, ready: false, busy: false, confirm: false, error: null });
    this.configured = service.configured;
  }
  start(): void {
    if (this.stop) return;
    this.stop = this.service.observe(
      (user) => this.update({ user, ready: true }),
      (error) => this.update({ user: null, ready: true, error: ErrorMessage.from(error) }),
    );
  }
  dispose(): void {
    this.stop?.();
    this.stop = undefined;
  }
  clearError(): void {
    this.update({ confirm: false, error: null });
  }
  signIn(email: string, password: string): Promise<void> {
    return this.run(() => this.service.signIn(email.trim(), password));
  }
  register(email: string, password: string): Promise<void> {
    return this.run(async () => {
      if ((await this.service.register(email.trim(), password)) === 'confirm')
        this.update({ confirm: true });
    });
  }
  signInWithGitHub(): Promise<void> {
    return this.run(() => this.service.signInWithGitHub());
  }
  signOut(): Promise<void> {
    return this.run(() => this.service.signOut());
  }
  private async run(action: () => Promise<void>): Promise<void> {
    if (this.getSnapshot().busy) return;
    this.update({ busy: true, confirm: false, error: null });
    try {
      await action();
    } catch (error) {
      this.update({ error: ErrorMessage.from(error) });
    } finally {
      this.update({ busy: false });
    }
  }
}
