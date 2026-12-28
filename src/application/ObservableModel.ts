/** Observer с неизменяемыми снимками состояния. Подписчик получает новый объект при изменении. */
export abstract class ObservableModel<S> {
  private readonly listeners = new Set<() => void>();
  protected constructor(private state: Readonly<S>) {}
  readonly getSnapshot = (): Readonly<S> => this.state;
  readonly subscribe = (listener: () => void): (() => void) => {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  };
  protected update(patch: Partial<S>): void {
    this.state = Object.freeze({ ...this.state, ...patch });
    this.listeners.forEach((listener) => listener());
  }
}
