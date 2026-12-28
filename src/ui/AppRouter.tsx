import { Component, useMemo, lazy, Suspense, type ReactNode } from 'react';
import {
  Navigate,
  Route,
  Routes,
  useLocation,
  useParams,
  useSearchParams,
  Link,
} from 'react-router-dom';
import { Result, Spin } from 'antd';
import type { Application } from '../application/Application';
import type { AuthState } from '../application/AuthViewModel';
import { ReactiveView } from './ReactiveView';
import { LoginPage } from './LoginPage';
import { Shell } from './Shell';

const callbackDestination = new URLSearchParams(window.location.search).has('code')
  ? sessionStorage.getItem('github-return')
  : null;
sessionStorage.removeItem('github-return');
const SearchPage = lazy(() =>
  import('./SearchPage').then((module) => ({ default: module.SearchPage })),
);
const DetailPage = lazy(() =>
  import('./DetailPage').then((module) => ({ default: module.DetailPage })),
);

interface GateProps {
  app: Application;
  loginPage?: boolean;
  returnTo: string;
  children?: ReactNode;
}
class AuthGate extends ReactiveView<GateProps, AuthState> {
  constructor(props: GateProps) {
    super(props, props.app.auth);
  }
  render() {
    if (!this.state.ready)
      return (
        <div className="page-loading">
          <Spin size="large" description="Восстанавливаем сессию…">
            <div />
          </Spin>
        </div>
      );
    if (this.props.loginPage)
      return this.state.user ? (
        <Navigate to={this.props.returnTo} replace />
      ) : (
        <LoginPage returnTo={this.props.returnTo} model={this.props.app.auth} state={this.state} />
      );
    if (!this.state.user)
      return <Navigate to="/login" state={{ returnTo: this.props.returnTo }} replace />;
    return this.props.children;
  }
}

class AuthenticatedShell extends ReactiveView<
  { app: Application; pathname: string; query: string; children: ReactNode },
  AuthState
> {
  constructor(props: AuthenticatedShell['props']) {
    super(props, props.app.auth);
  }
  render() {
    return (
      <Shell
        model={this.props.app.auth}
        state={this.state}
        pathname={this.props.pathname}
        query={this.props.query}
      >
        {this.props.children}
      </Shell>
    );
  }
}

/** Тонкие функции ниже адаптируют hooks Router к классовым представлениям. */
function SearchRoute({ app, mode }: { app: Application; mode: 'blocks' | 'table' }) {
  const [params, setParams] = useSearchParams();
  return (
    <SearchPage
      model={app.search}
      mode={mode}
      query={params.get('q') ?? ''}
      onSearch={(query) => setParams(query ? { q: query } : {})}
    />
  );
}

function DetailRoute({ app }: { app: Application }) {
  const { login = '' } = useParams();
  const [params] = useSearchParams();
  const model = useMemo(() => app.createDetail(), [app]);
  const from = params.get('from') === 'table' ? 'table' : 'blocks';
  const query = params.get('q');
  return (
    <DetailPage
      model={model}
      login={login}
      backTo={`/${from}${query ? `?q=${encodeURIComponent(query)}` : ''}`}
    />
  );
}

function RoutingAdapter({ app }: { app: Application }) {
  const location = useLocation();
  const pathname = location.pathname.replace(/\/+$/, '') || '/';
  const query =
    new URLSearchParams(location.search).get('q') ??
    (['/blocks', '/table'].includes(pathname) ? '' : app.search.getSnapshot().query);
  const requested: unknown = location.state?.returnTo ?? callbackDestination;
  const returnTo =
    typeof requested === 'string' && /^\/(blocks|table|detail\/[^/?#]+)(\?|$)/.test(requested)
      ? requested
      : '/blocks';
  return (
    <Routes>
      <Route path="/login" element={<AuthGate app={app} loginPage returnTo={returnTo} />} />
      <Route
        path="*"
        element={
          <AuthGate app={app} returnTo={pathname + location.search}>
            <AuthenticatedShell app={app} pathname={pathname} query={query}>
              <Routes>
                <Route path="/" element={<Navigate to="/blocks" replace />} />
                <Route path="/blocks" element={<SearchRoute app={app} mode="blocks" />} />
                <Route path="/table" element={<SearchRoute app={app} mode="table" />} />
                <Route path="/detail/:login" element={<DetailRoute app={app} />} />
                <Route
                  path="*"
                  element={
                    <Result
                      status="404"
                      title="Страница не найдена"
                      subTitle="Похоже, этой страницы здесь нет."
                      extra={<Link to="/blocks">Вернуться к поиску</Link>}
                    />
                  }
                />
              </Routes>
            </AuthenticatedShell>
          </AuthGate>
        }
      />
    </Routes>
  );
}

export class AppRouter extends Component<{ app: Application }> {
  render() {
    return (
      <Suspense
        fallback={
          <div className="page-loading">
            <Spin description="Загружаем страницу…">
              <div />
            </Spin>
          </div>
        }
      >
        <RoutingAdapter app={this.props.app} />
      </Suspense>
    );
  }
}
