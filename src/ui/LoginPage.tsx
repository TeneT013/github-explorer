import { Component } from 'react';
import { Alert, Button, Divider, Form, Input, Segmented, Tag } from 'antd';
import {
  ArrowRightOutlined,
  GithubOutlined,
  LockOutlined,
  MailOutlined,
  SafetyCertificateOutlined,
} from '@ant-design/icons';
import type { AuthViewModel, AuthState } from '../application/AuthViewModel';

interface Props {
  returnTo: string;
  model: AuthViewModel;
  state: Readonly<AuthState>;
}
interface State {
  mode: 'login' | 'register';
}
export class LoginPage extends Component<Props, State> {
  state: State = { mode: 'login' };
  render() {
    const { model, state } = this.props;
    const registering = this.state.mode === 'register';
    return (
      <main className="auth-page">
        <section className="auth-story">
          <div className="wordmark">
            <span className="brand-icon">
              <GithubOutlined />
            </span>{' '}
            github<span className="brand-light">explorer</span>
          </div>
          <div className="story-copy">
            <Tag className="eyebrow-tag">ЛЮДИ, КОТОРЫЕ СОЗДАЮТ</Tag>
            <h1>
              За каждым кодом
              <br />
              стоит <em>человек.</em>
            </h1>
            <p>
              Откройте для себя сообщество GitHub.
              <br />
              Находите разработчиков, изучайте профили
              <br className="desktop-break" /> и вдохновляйтесь тем, что они создают.
            </p>
            <div className="orbit-art" aria-hidden="true">
              <div className="orbit orbit-one" />
              <div className="orbit orbit-two" />
              <div className="code-core">&lt; / &gt;</div>
              <span className="code-node node-one">git</span>
              <span className="code-node node-two">{'{ }'}</span>
              <span className="code-node node-three">+</span>
              <span className="orbit-caption">connected by curiosity</span>
            </div>
          </div>
          <div className="story-footer">
            <span className="live-dot" /> Открытый код. Общие идеи. Новые знакомства.
          </div>
        </section>
        <section className="auth-form-panel">
          <div className="auth-form-wrap">
            <span className="section-index">01 / НАЧАЛО РАБОТЫ</span>
            <h2>{registering ? 'Создайте аккаунт' : 'Рады вас видеть'}</h2>
            <p className="muted auth-subtitle">
              {registering
                ? 'Присоединяйтесь и начните исследовать.'
                : 'Войдите, чтобы продолжить исследование.'}
            </p>
            <Segmented
              block
              value={this.state.mode}
              options={[
                { label: 'Вход', value: 'login' },
                { label: 'Регистрация', value: 'register' },
              ]}
              onChange={(mode) => {
                model.clearError();
                this.setState({ mode: mode as State['mode'] });
              }}
              disabled={state.busy}
            />
            {!model.configured && (
              <Alert
                className="config-alert"
                type="info"
                showIcon
                title="Подключите Supabase"
                description="Заполните .env.local по инструкции docs/SUPABASE.md и перезапустите Vite. После настройки вход станет доступен."
              />
            )}
            {state.confirm && (
              <Alert
                className="form-alert"
                type="info"
                showIcon
                title="Проверьте почту"
                description="Для завершения регистрации откройте ссылку из письма в этом браузере. Если аккаунт уже есть, перейдите на вкладку «Вход»."
              />
            )}
            {state.error && (
              <Alert className="form-alert" type="error" showIcon title={state.error} />
            )}
            <Form
              key={this.state.mode}
              layout="vertical"
              requiredMark={false}
              disabled={state.busy || !model.configured}
              onFinish={(values: { email: string; password: string }) =>
                void (registering
                  ? model.register(values.email, values.password)
                  : model.signIn(values.email, values.password))
              }
            >
              <Form.Item
                label="Электронная почта"
                name="email"
                rules={[
                  { required: true, message: 'Укажите email' },
                  {
                    type: 'email',
                    message: 'Введите корректный email',
                    transform: (value: string) => value?.trim(),
                  },
                ]}
              >
                <Input
                  prefix={<MailOutlined />}
                  placeholder="you@example.com"
                  autoComplete="email"
                  size="large"
                />
              </Form.Item>
              <Form.Item
                label="Пароль"
                name="password"
                rules={[
                  { required: true, message: 'Введите пароль' },
                  ...(registering ? [{ min: 6, message: 'Минимум 6 символов' }] : []),
                ]}
              >
                <Input.Password
                  prefix={<LockOutlined />}
                  placeholder={registering ? 'Минимум 6 символов' : 'Ваш пароль'}
                  autoComplete={registering ? 'new-password' : 'current-password'}
                  size="large"
                />
              </Form.Item>
              {registering && (
                <Form.Item
                  label="Повторите пароль"
                  name="confirm"
                  dependencies={['password']}
                  rules={[
                    { required: true, message: 'Повторите пароль' },
                    ({ getFieldValue }) => ({
                      validator(_, value) {
                        return !value || getFieldValue('password') === value
                          ? Promise.resolve()
                          : Promise.reject(new Error('Пароли не совпадают'));
                      },
                    }),
                  ]}
                >
                  <Input.Password autoComplete="new-password" size="large" placeholder="Ещё раз" />
                </Form.Item>
              )}
              <Button
                className="submit-button"
                type="primary"
                htmlType="submit"
                size="large"
                block
                loading={state.busy}
              >
                {registering ? 'Создать аккаунт' : 'Войти в аккаунт'} <ArrowRightOutlined />
              </Button>
            </Form>
            <Divider plain>или продолжите через</Divider>
            <Button
              size="large"
              block
              icon={<GithubOutlined />}
              disabled={!model.configured || state.busy}
              onClick={() => {
                sessionStorage.setItem('github-return', this.props.returnTo);
                void model.signInWithGitHub();
              }}
            >
              GitHub
            </Button>
            <p className="auth-security">
              <SafetyCertificateOutlined /> Защищённый вход через Supabase
            </p>
          </div>
          <footer className="auth-footer">
            GITHUB EXPLORER <span>Находите своих.</span>
          </footer>
        </section>
      </main>
    );
  }
}
