import type { AuthService, UserRepository } from '../domain/contracts';
import { AuthViewModel } from './AuthViewModel';
import { SearchViewModel } from './SearchViewModel';
import { DetailViewModel } from './DetailViewModel';

/** Composition root: явное внедрение зависимостей без глобального Service Locator. */
export class Application {
  readonly auth: AuthViewModel;
  readonly search: SearchViewModel;
  private stop?: () => void;
  constructor(
    auth: AuthService,
    private readonly users: UserRepository,
  ) {
    this.auth = new AuthViewModel(auth);
    this.search = new SearchViewModel(users);
  }
  createDetail(): DetailViewModel {
    return new DetailViewModel(this.users);
  }
  start(): void {
    if (this.stop) return;
    this.auth.start();
    this.stop = this.auth.subscribe(() => {
      if (!this.auth.getSnapshot().user) this.search.reset();
    });
  }
  dispose(): void {
    this.stop?.();
    this.stop = undefined;
    this.auth.dispose();
    this.search.reset();
  }
}
