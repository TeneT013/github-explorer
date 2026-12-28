import type { UserRepository } from '../domain/contracts';
import type { GitHubUser } from '../domain/GitHubUser';
import { ErrorMessage } from '../domain/AppError';
import { ObservableModel } from './ObservableModel';

export interface DetailState {
  user: GitHubUser | null;
  loading: boolean;
  error: string | null;
}
export class DetailViewModel extends ObservableModel<DetailState> {
  private controller?: AbortController;
  private version = 0;
  constructor(private readonly users: UserRepository) {
    super({ user: null, loading: true, error: null });
  }
  async load(login: string): Promise<void> {
    this.controller?.abort();
    const version = ++this.version;
    this.controller = new AbortController();
    this.update({ loading: true, user: null, error: null });
    try {
      const user = await this.users.getByLogin(login, this.controller.signal);
      if (version === this.version) this.update({ loading: false, user });
    } catch (error) {
      if (version === this.version && !this.controller.signal.aborted)
        this.update({ loading: false, error: ErrorMessage.from(error) });
    }
  }
  dispose(): void {
    ++this.version;
    this.controller?.abort();
  }
}
