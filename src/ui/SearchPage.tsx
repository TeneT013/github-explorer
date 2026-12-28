import { Alert, Avatar, Button, Empty, Form, Input, Skeleton, Table, Tag, Tooltip } from 'antd';
import {
  ArrowRightOutlined,
  GithubOutlined,
  SearchOutlined,
  TeamOutlined,
  UserOutlined,
} from '@ant-design/icons';
import { Component } from 'react';
import { Link } from 'react-router-dom';
import type { SearchViewModel, SearchState } from '../application/SearchViewModel';
import type { GitHubUser } from '../domain/GitHubUser';
import { ReactiveView } from './ReactiveView';

interface Props {
  model: SearchViewModel;
  mode: 'blocks' | 'table';
  query: string;
  onSearch: (query: string) => void;
}
export class SearchPage extends ReactiveView<Props, SearchState> {
  constructor(props: Props) {
    super(props, props.model);
  }
  componentDidMount(): void {
    super.componentDidMount();
    this.syncQuery();
  }
  componentDidUpdate(previous: Props): void {
    if (previous.query !== this.props.query) this.syncQuery();
  }
  private syncQuery(): void {
    if (this.props.query !== this.state.query || this.state.status === 'idle')
      void this.props.model.search(this.props.query);
  }
  private detailUrl(user: GitHubUser): string {
    return `/detail/${encodeURIComponent(user.login)}?from=${this.props.mode}${this.props.query ? `&q=${encodeURIComponent(this.props.query)}` : ''}`;
  }
  render() {
    const { mode, onSearch, model } = this.props;
    const { query, status, result, error } = this.state;
    return (
      <>
        <section className="search-heading">
          <div>
            <span className="section-index">СООБЩЕСТВО / ОБЗОР</span>
            <h1>
              Найдите <span>своих людей.</span>
            </h1>
            <p className="muted">Разработчики, команды и идеи — всё начинается с поиска.</p>
          </div>
          <div className="heading-symbol" aria-hidden="true">
            ✳
          </div>
        </section>
        <section className="search-box" aria-label="Поиск пользователей GitHub">
          <Form
            key={this.props.query}
            onFinish={(values: { query: string }) => {
              const next = values.query?.trim() ?? '';
              if (next === this.props.query) void model.search(next);
              else onSearch(next);
            }}
            initialValues={{ query: this.props.query }}
          >
            <Form.Item name="query" noStyle>
              <Input
                aria-label="Поиск пользователей"
                prefix={<SearchOutlined />}
                placeholder="Логин, имя или поисковый запрос…"
                size="large"
                allowClear
              />
            </Form.Item>
            <Button type="primary" size="large" htmlType="submit" icon={<SearchOutlined />}>
              Search
            </Button>
          </Form>
          <div className="search-hint">
            Попробуйте <button onClick={() => onSearch('octocat')}>octocat</button>
            <span>или</span>
            <button onClick={() => onSearch('location:moscow')}>location:moscow</button>
            <Tooltip title="Поддерживается синтаксис поиска GitHub. Показываем первые 20 совпадений.">
              <span className="search-limit">До 20 результатов за запрос</span>
            </Tooltip>
          </div>
        </section>
        <div className="results-heading">
          <h2>
            {status === 'idle' ? 'Начните исследование' : 'Результаты поиска'}{' '}
            {result && <span className="result-count">{result.total.toLocaleString('ru-RU')}</span>}
          </h2>
          <span className="muted view-caption">
            {mode === 'blocks' ? 'В виде карточек' : 'В виде таблицы'}
          </span>
        </div>
        <div aria-live="polite" aria-busy={status === 'loading'}>
          {status === 'loading' && (
            <div className="user-grid">
              {Array.from({ length: 8 }, (_, index) => (
                <div className="user-card" key={index}>
                  <Skeleton active avatar paragraph={{ rows: 2 }} />
                </div>
              ))}
            </div>
          )}
          {status === 'error' && (
            <Alert
              type="error"
              showIcon
              title={error}
              action={<Button onClick={() => void model.search(query)}>Повторить</Button>}
            />
          )}
          {status === 'idle' && (
            <div className="empty-panel">
              <div className="empty-search-icon">
                <TeamOutlined />
              </div>
              <h3>Следующее знакомство — в одном поиске</h3>
              <p>
                Введите имя или логин GitHub в строке выше.
                <br />
                Мы найдём людей и покажем их публичные профили.
              </p>
              <Button icon={<SearchOutlined />} onClick={() => onSearch('octocat')}>
                Найти octocat
              </Button>
            </div>
          )}
          {status === 'success' && result?.users.length === 0 && (
            <div className="empty-panel">
              <Empty
                description={
                  <>
                    По запросу «{query}» ничего не найдено.
                    <br />
                    Попробуйте другое имя или логин.
                  </>
                }
              />
            </div>
          )}
          {status === 'success' && result && result.users.length > 0 && (
            <>
              {result.incomplete && (
                <Alert
                  className="form-alert"
                  type="warning"
                  showIcon
                  title="GitHub вернул неполные результаты. Уточните запрос или повторите поиск."
                />
              )}
              <p className="results-meta">
                Показано {result.users.length} из {result.total.toLocaleString('ru-RU')} · по
                релевантности
              </p>
              {mode === 'blocks' ? (
                <div className="user-grid">
                  {result.users.map((user) => (
                    <UserCard key={user.id} user={user} to={this.detailUrl(user)} />
                  ))}
                </div>
              ) : (
                <Table<GitHubUser>
                  className="users-table"
                  rowKey="id"
                  dataSource={[...result.users]}
                  pagination={false}
                  scroll={{ x: 620 }}
                  columns={[
                    {
                      title: 'Пользователь',
                      key: 'user',
                      render: (_, user) => (
                        <Link
                          className="table-user"
                          to={this.detailUrl(user)}
                          aria-label={`Открыть профиль ${user.login}`}
                        >
                          <Avatar
                            src={user.avatarUrl || undefined}
                            icon={<UserOutlined />}
                            size={42}
                          />
                          <strong>{user.login}</strong>
                        </Link>
                      ),
                    },
                    {
                      title: 'Тип аккаунта',
                      key: 'type',
                      render: (_, user) => <Tag>{user.typeLabel}</Tag>,
                    },
                    {
                      title: 'GitHub ID',
                      dataIndex: 'id',
                      key: 'id',
                      render: (id) => <span className="mono">#{id}</span>,
                    },
                    {
                      title: 'Профиль',
                      key: 'detail',
                      render: (_, user) => (
                        <Link className="profile-link" to={this.detailUrl(user)}>
                          Подробнее <ArrowRightOutlined />
                        </Link>
                      ),
                    },
                  ]}
                />
              )}
            </>
          )}
        </div>
      </>
    );
  }
}

class UserCard extends Component<{ user: GitHubUser; to: string }> {
  render() {
    const { user, to } = this.props;
    return (
      <Link to={to} className="user-card" aria-label={`Открыть профиль ${user.login}`}>
        <div className="card-top">
          <Avatar src={user.avatarUrl || undefined} icon={<UserOutlined />} size={62} />
          <span className="card-arrow">
            <ArrowRightOutlined />
          </span>
        </div>
        <h3>{user.login}</h3>
        <span className="card-handle">@{user.login}</span>
        <div className="card-bottom">
          <Tag>{user.typeLabel}</Tag>
          <GithubOutlined />
        </div>
      </Link>
    );
  }
}
