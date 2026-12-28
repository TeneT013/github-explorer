import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { ConfigProvider } from 'antd';
import { describe, expect, it } from 'vitest';
import { Application } from '../application/Application';
import { AppRouter } from './AppRouter';
import { FakeAuth, FakeUsers } from '../test/fakes';

function setup(path = '/blocks?q=octocat') {
  const auth = new FakeAuth();
  const users = new FakeUsers();
  const app = new Application(auth, users);
  app.start();
  render(
    <ConfigProvider>
      <MemoryRouter initialEntries={[path]}>
        <AppRouter app={app} />
      </MemoryRouter>
    </ConfigProvider>,
  );
  return { auth, users, app };
}

describe('Маршруты и пользовательские сценарии', () => {
  it('не показывает закрытую страницу до восстановления Supabase-сессии', async () => {
    const { auth, users, app } = setup('/detail/octocat');
    expect(screen.queryByText('Ближе к')).not.toBeInTheDocument();
    expect(users.getByLogin).not.toHaveBeenCalled();
    act(() => auth.listener?.(null));
    expect(await screen.findByText('Рады вас видеть')).toBeInTheDocument();
    expect(users.getByLogin).not.toHaveBeenCalled();
    app.dispose();
  });
  it('вход возвращает к запрошенному профилю', async () => {
    const { auth, app } = setup('/detail/octocat?from=table&q=octocat');
    act(() => auth.listener?.(null));
    await screen.findByText('Рады вас видеть');
    fireEvent.click(screen.getByRole('button', { name: /GitHub$/ }));
    expect(await screen.findByRole('heading', { name: 'The Octocat' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /К результатам/ })).toHaveAttribute(
      'href',
      '/table?q=octocat',
    );
    app.dispose();
  });
  it('карточки → таблица → профиль; запрос сохраняется, выход закрывает приложение', async () => {
    const { auth, users, app } = setup();
    act(() => auth.emitUser());
    await screen.findByRole('heading', { name: 'octocat' });
    expect(users.search).toHaveBeenCalledTimes(1);
    fireEvent.click(screen.getByRole('link', { name: /Table/ }));
    expect(await screen.findByRole('table')).toBeInTheDocument();
    expect(users.search).toHaveBeenCalledTimes(1);
    fireEvent.click(screen.getByRole('link', { name: /Подробнее/ }));
    expect(await screen.findByRole('heading', { name: 'The Octocat' })).toBeInTheDocument();
    expect(screen.getByText('Тип пользователя')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Открыть GitHub/ })).toHaveAttribute(
      'href',
      'https://github.com/octocat',
    );
    fireEvent.click(screen.getByRole('button', { name: /tester/ }));
    fireEvent.click(await screen.findByText('Log out — Выйти'));
    expect(await screen.findByText('Рады вас видеть')).toBeInTheDocument();
    await waitFor(() => expect(app.search.getSnapshot().result).toBeNull());
    app.dispose();
  }, 20000);
});
