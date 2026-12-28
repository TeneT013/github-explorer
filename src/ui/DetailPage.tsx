import { Alert, Avatar, Button, Descriptions, Skeleton, Tag } from 'antd';
import {
  ArrowLeftOutlined,
  ArrowUpOutlined,
  EnvironmentOutlined,
  GithubOutlined,
  UserOutlined,
} from '@ant-design/icons';
import { Link } from 'react-router-dom';
import type { DetailViewModel, DetailState } from '../application/DetailViewModel';
import { ReactiveView } from './ReactiveView';

interface Props {
  model: DetailViewModel;
  login: string;
  backTo: string;
}
export class DetailPage extends ReactiveView<Props, DetailState> {
  constructor(props: Props) {
    super(props, props.model);
  }
  componentDidMount(): void {
    super.componentDidMount();
    void this.props.model.load(this.props.login);
  }
  componentDidUpdate(previous: Props): void {
    if (previous.login !== this.props.login) void this.props.model.load(this.props.login);
  }
  componentWillUnmount(): void {
    super.componentWillUnmount();
    this.props.model.dispose();
  }
  render() {
    const { user, loading, error } = this.state;
    return (
      <>
        <Link className="back-link" to={this.props.backTo}>
          <ArrowLeftOutlined /> К результатам поиска
        </Link>
        <div className="detail-heading">
          <span className="section-index">СООБЩЕСТВО / ПРОФИЛЬ</span>
          <h1>
            Ближе к <span>человеку.</span>
          </h1>
        </div>
        {loading && (
          <div className="detail-card">
            <Skeleton active avatar paragraph={{ rows: 6 }} />
          </div>
        )}
        {error && (
          <Alert
            type="error"
            showIcon
            title={error}
            action={
              <Button onClick={() => void this.props.model.load(this.props.login)}>
                Повторить
              </Button>
            }
          />
        )}
        {user && (
          <article className="detail-card">
            <div className="detail-identity">
              <Avatar src={user.avatarUrl || undefined} size={136} icon={<UserOutlined />} />
              <div>
                <Tag>{user.typeLabel}</Tag>
                <h2>{user.displayName}</h2>
                <p className="detail-login">@{user.login}</p>
                {user.location && (
                  <p className="muted">
                    <EnvironmentOutlined /> {user.location}
                  </p>
                )}
              </div>
              <Button
                className="github-profile-button"
                type="primary"
                size="large"
                href={user.profileUrl}
                target="_blank"
                rel="noopener noreferrer"
                icon={<GithubOutlined />}
              >
                Открыть GitHub <ArrowUpOutlined rotate={45} />
              </Button>
            </div>
            {user.bio && <p className="profile-bio">{user.bio}</p>}
            <div className="profile-stats">
              <div>
                <strong>{user.publicRepos.toLocaleString('ru-RU')}</strong>
                <span>Репозитории</span>
              </div>
              <div>
                <strong>{user.followers.toLocaleString('ru-RU')}</strong>
                <span>Подписчики</span>
              </div>
              <div>
                <strong>{user.following.toLocaleString('ru-RU')}</strong>
                <span>Подписки</span>
              </div>
            </div>
            <Descriptions
              title="Информация о профиле"
              column={{ xs: 1, sm: 2 }}
              items={[
                { key: 'login', label: 'Логин', children: user.login },
                { key: 'type', label: 'Тип пользователя', children: user.typeLabel },
                { key: 'name', label: 'Имя', children: user.name || 'Не указано' },
                { key: 'company', label: 'Компания', children: user.company || 'Не указана' },
                {
                  key: 'url',
                  label: 'Ссылка на профиль',
                  children: (
                    <a href={user.profileUrl} target="_blank" rel="noopener noreferrer">
                      {user.profileUrl}
                    </a>
                  ),
                  span: 'filled',
                },
              ]}
            />
          </article>
        )}
      </>
    );
  }
}
