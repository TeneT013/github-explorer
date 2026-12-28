import { Component } from 'react';
import type { ObservableModel } from '../application/ObservableModel';

/** Общий жизненный цикл подписки для классовых React-представлений. */
export abstract class ReactiveView<P, S> extends Component<P, Readonly<S>> {
  private unsubscribe?: () => void;
  protected constructor(
    props: P,
    protected readonly model: ObservableModel<S>,
  ) {
    super(props);
    this.state = model.getSnapshot();
  }
  componentDidMount(): void {
    this.unsubscribe = this.model.subscribe(() => this.setState(this.model.getSnapshot()));
    this.setState(this.model.getSnapshot());
  }
  componentWillUnmount(): void {
    this.unsubscribe?.();
  }
}
