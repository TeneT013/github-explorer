# GitHub Pages

Проект публикуется из корня отдельного репозитория. Примеры ниже используют имя github-explorer. Замените OWNER на владельца репозитория. Если выбрали другое имя, замените его в адресах. Сборка получает путь автоматически через actions/configure-pages.

1. Создайте на GitHub пустой репозиторий github-explorer с доступной функцией Pages. При создании пропустите README, лицензию и .gitignore.
2. Откройте Settings → Pages. В Build and deployment → Source выберите GitHub Actions.
3. В Settings → Secrets and variables → Actions → Variables создайте две Repository variables через New repository variable. Скопируйте значения из локального .env.local без кавычек и без имени переменной. Нужны только `VITE_SUPABASE_URL` и `VITE_SUPABASE_PUBLISHABLE_KEY` (sb_publishable_). Они видны в клиентской сборке. Приватные ключи и GitHub Client Secret сюда не добавляйте.
4. В Supabase → Authentication → URL Configuration укажите Site URL `https://OWNER.github.io/github-explorer/`. В Redirect URLs добавьте `https://OWNER.github.io/github-explorer/login/` с завершающим слешем. Сохраните локальный адрес `http://127.0.0.1:5173/login` для разработки. Callback URL в GitHub OAuth App остаётся адресом Supabase с окончанием /auth/v1/callback.
5. В терминале из папки github-explorer выполните команды после замены OWNER.

```powershell
git remote add origin https://github.com/OWNER/github-explorer.git
git push -u origin main
```

6. Откройте Actions → GitHub Pages. После успешного deploy перейдите по ссылке из задания. Проверьте вход через GitHub, возврат к поиску, обновление страницы профиля и выход. Для письма подтверждения используйте тот же браузер.

Каждый push в main запускает ESLint, Vitest, проверку типов и сборку. Публикуется только dist. После изменения переменных повторно запустите workflow через Actions → GitHub Pages → Run workflow.

Команда `npm run build:pages` локально использует путь /github-explorer/. Для другого пути задайте PAGES_PATH. Страницы login, table и blocks получают отдельные index.html. Для прямого открытия /detail/логин GitHub Pages возвращает 404.html со статусом HTTP 404, после чего React Router отображает профиль или вход. Для обычной локальной разработки используется npm run dev.
