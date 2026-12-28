import { expect, test } from '@playwright/test';

test('без Supabase закрытый адрес ведёт на инструкцию входа', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text());
  });
  await page.goto('/detail/octocat');
  await expect(page.getByRole('heading', { name: 'Рады вас видеть' })).toBeVisible();
  await expect(page.getByText('Подключите Supabase')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Войти в аккаунт' })).toBeDisabled();
  await expect(page.getByRole('button', { name: /GitHub$/ })).toBeDisabled();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(
    true,
  );
  await page.screenshot({
    path: `docs/screenshots/login-${test.info().project.name}.png`,
    fullPage: true,
  });
  expect(errors).toEqual([]);
});

test('поиск, смена представления, профиль и выход', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text());
  });
  // Подмена адаптера существует только в браузерном тесте. В приложении нет demo-входа.
  await page.route('**/src/infrastructure/SupabaseAuthService.ts', (route) =>
    route.fulfill({
      contentType: 'text/javascript',
      body: `
    export class AuthServiceFactory {
      static create() {
        let notify;
        const user = { id: 'test', login: 'test-developer', email: 'test@example.com', avatarUrl: null };
        return { configured: true,
          observe(next) { notify = next; next(user); return () => {}; },
          async signIn() { notify(user); }, async register() { notify(user); },
          async signInWithGitHub() { notify(user); }, async signOut() { notify(null); }
        };
      }
    }`,
    }),
  );
  const user = {
    id: 1,
    login: 'octocat',
    type: 'User',
    avatar_url: '',
    html_url: 'https://github.com/octocat',
    name: 'The Octocat',
    public_repos: 8,
    followers: 42,
    following: 12,
    bio: 'A friendly developer.',
  };
  await page.route('https://api.github.com/**', async (route) => {
    const url = new URL(route.request().url());
    if (url.pathname === '/search/users') {
      expect(url.searchParams.get('per_page')).toBe('20');
      await route.fulfill({
        json: {
          items: Array.from({ length: 20 }, (_, i) => ({
            ...user,
            id: i + 1,
            login: i === 0 ? 'octocat' : `developer-${i}`,
          })),
          total_count: 100,
          incomplete_results: false,
        },
      });
    } else await route.fulfill({ json: user });
  });
  await page.goto('/blocks');
  await page.getByRole('textbox', { name: 'Поиск пользователей' }).fill('octocat');
  await page.getByRole('textbox', { name: 'Поиск пользователей' }).press('Enter');
  await expect(page.locator('.user-card')).toHaveCount(20);
  await expect(page.getByRole('heading', { name: 'octocat', exact: true })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(
    true,
  );
  await page.screenshot({
    path: `docs/screenshots/blocks-${test.info().project.name}.png`,
    fullPage: true,
  });
  await page.getByRole('navigation').getByRole('link', { name: /Table/ }).click();
  await expect(page.getByRole('table')).toBeVisible();
  await expect(page).toHaveURL(/\/table\?q=octocat/);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(
    true,
  );
  await page.screenshot({
    path: `docs/screenshots/table-${test.info().project.name}.png`,
    fullPage: true,
  });
  await page.getByRole('link', { name: 'Открыть профиль octocat', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'The Octocat' })).toBeVisible();
  await expect(page.getByText('Тип пользователя')).toBeVisible();
  await expect(page.getByRole('link', { name: /Открыть GitHub/ })).toHaveAttribute(
    'href',
    'https://github.com/octocat',
  );
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(
    true,
  );
  await page.screenshot({
    path: `docs/screenshots/detail-${test.info().project.name}.png`,
    fullPage: true,
  });
  await page.getByRole('link', { name: /К результатам/ }).click();
  await expect(page).toHaveURL(/\/table\?q=octocat/);
  await page.getByRole('textbox', { name: 'Поиск пользователей' }).fill('');
  await page.getByRole('button', { name: /Search/ }).click();
  await expect(page.getByText('Начните исследование')).toBeVisible();
  await expect(page.getByRole('navigation').getByRole('link', { name: /Blocks/ })).toHaveAttribute(
    'href',
    '/blocks',
  );
  await page.locator('.account-button').click();
  await page.getByText('Log out — Выйти').click();
  await expect(page.getByRole('heading', { name: 'Рады вас видеть' })).toBeVisible();
  expect(errors).toEqual([]);
});
