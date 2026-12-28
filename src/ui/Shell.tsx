import { Component, type ReactNode } from 'react';
import { Alert, Avatar, Button, Dropdown } from 'antd';
import {
  AppstoreOutlined,
  DownOutlined,
  GithubOutlined,
  LogoutOutlined,
  TableOutlined,
  UserOutlined,
} from '@ant-design/icons';
import { Link } from 'react-router-dom';
import type { AuthState, AuthViewModel } from '../application/AuthViewModel';

interface Props {
  model: AuthViewModel;
  state: Readonly<AuthState>;
  pathname: string;
  query: string;
  children: ReactNode;
}
export class Shell extends Component<Props> {
  render() {
    const { model, state, pathname, query, children } = this.props;
    const suffix = query ? `?q=${encodeURIComponent(query)}` : '';
    return (
      <div className="app-shell">
        <header className="topbar">
          <div className="topbar-inner">
            <Link
              to={`/blocks${suffix}`}
              className="wordmark wordmark-dark"
              aria-label="GitHub Explorer — главная"
            >
              <span className="brand-icon">
                <GithubOutlined />
              </span>{' '}
              github<span className="brand-light">explorer</span>
            </Link>
            <nav className="main-nav" aria-label="Основная навигация">
              <Link
                className={pathname === '/blocks' ? 'active' : ''}
                aria-current={pathname === '/blocks' ? 'page' : undefined}
                to={`/blocks${suffix}`}
              >
                <AppstoreOutlined /> Blocks
              </Link>
              <Link
                className={pathname === '/table' ? 'active' : ''}
                aria-current={pathname === '/table' ? 'page' : undefined}
                to={`/table${suffix}`}
              >
                <TableOutlined /> Table
              </Link>
            </nav>
            <Dropdown
              menu={{
                items: [
                  {
                    key: 'logout',
                    label: 'Log out — Выйти',
                    icon: <LogoutOutlined />,
                    disabled: state.busy,
                  },
                ],
                onClick: () => void model.signOut(),
              }}
              trigger={['click']}
            >
              <Button className="account-button" type="text" loading={state.busy}>
                <Avatar size={30} src={state.user?.avatarUrl} icon={<UserOutlined />} />
                <span className="account-login">{state.user?.login}</span>
                <DownOutlined />
              </Button>
            </Dropdown>
          </div>
        </header>
        <main className="main-content">
          {state.error && (
            <Alert
              className="form-alert"
              type="error"
              showIcon
              title={state.error}
              closable
              onClose={() => model.clearError()}
            />
          )}
          {children}
        </main>
        <footer className="app-footer">
          <span>
            <GithubOutlined /> Данные из GitHub API
          </span>
          <span>
            Создано для любопытных <span className="footer-spark">✳</span>
          </span>
        </footer>
      </div>
    );
  }
}
