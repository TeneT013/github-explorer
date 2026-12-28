import type { UserRepository, SearchResult } from '../domain/contracts';
import { ErrorMessage } from '../domain/AppError';
import { ObservableModel } from './ObservableModel';

export interface SearchState {
  query: string;
  status: 'idle' | 'loading' | 'success' | 'error';
  result: SearchResult | null;
  error: string | null;
}

export class SearchViewModel extends ObservableModel<SearchState> {
  private controller?: AbortController;
  private version = 0;
  constructor(private readonly users: UserRepository) {
    super({ query: '', status: 'idle', result: null, error: null });
  }
  async search(input: string): Promise<void> {
    const query = input.trim();
    this.controller?.abort();
    const version = ++this.version;
    if (!query) {
      this.update({ query, status: 'idle', result: null, error: null });
      return;
    }
    if (query.length > 256) {
      this.update({
        query,
        status: 'error',
        result: null,
        error: 'Поисковый запрос должен содержать не больше 256 символов.',
      });
      return;
    }
    this.controller = new AbortController();
    this.update({ query, status: 'loading', result: null, error: null });
    try {
      const result = await this.users.search(query, this.controller.signal);
      if (version === this.version) this.update({ result, status: 'success' });
    } catch (error) {
      if (version === this.version && !this.controller.signal.aborted)
        this.update({ status: 'error', error: ErrorMessage.from(error) });
    }
  }
  reset(): void {
    ++this.version;
    this.controller?.abort();
    this.update({ query: '', status: 'idle', result: null, error: null });
  }
}
