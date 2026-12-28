# Настройка Supabase Auth

Для локального запуска используйте один адрес http://127.0.0.1:5173 во всех настройках. В проекте используются только Auth и публичный API GitHub. Таблицы и миграции не нужны.

1. В [Supabase Dashboard](https://supabase.com/dashboard) создайте проект через New project. Сохраните пароль БД отдельно. В Connect скопируйте Project URL, в Project Settings → API Keys скопируйте Publishable key с префиксом sb_publishable_.
2. В корне github-explorer создайте .env.local по образцу .env.example. В VITE_SUPABASE_URL вставьте URL вида https://PROJECT_REF.supabase.co без /auth/v1. В VITE_SUPABASE_PUBLISHABLE_KEY вставьте публичный ключ. Ключи secret и service_role, пароль БД и GitHub Client Secret в клиент не добавляйте.
3. В Authentication → URL Configuration задайте Site URL равным http://127.0.0.1:5173 и добавьте http://127.0.0.1:5173/login в Redirect URLs.
4. В Authentication → Providers включите Email и разрешите регистрацию. При включённом Confirm email откройте ссылку из письма в том же браузере и профиле, где начали регистрацию. При отключённом подтверждении сессия создаётся сразу.
5. В Authentication → Providers → GitHub скопируйте Callback URL. В [GitHub OAuth Apps](https://github.com/settings/developers) выберите New OAuth App, задайте имя GitHub Explorer, Homepage URL http://127.0.0.1:5173 и вставьте в Authorization callback URL адрес из Supabase вида https://PROJECT_REF.supabase.co/auth/v1/callback.
6. Зарегистрируйте OAuth App и создайте Client Secret. Вставьте Client ID и Client Secret в настройки GitHub в Supabase, включите провайдер и сохраните.
7. Запустите npm run dev -- --port 5173 --strictPort. После изменения .env.local перезапустите Vite. Для GitHub Pages используйте [отдельные адреса](DEPLOY.md).

## Проверка

Откройте /table?q=octocat, войдите через GitHub и проверьте возврат к таблице. Обновите страницу, проверьте логин и аватар, выберите Log out. Отдельно проверьте регистрацию и вход по email. Если после OAuth открывается главная вместо /login, сверьте Redirect URLs, включая порт и hostname. При ошибке redirect_uri_mismatch проверьте callback в GitHub. При ошибке обмена кода повторите вход в том же браузере.

[GitHub OAuth](https://supabase.com/docs/guides/auth/social-login/auth-github) · [Email](https://supabase.com/docs/guides/auth/passwords) · [Redirect URLs](https://supabase.com/docs/guides/auth/redirect-urls)
