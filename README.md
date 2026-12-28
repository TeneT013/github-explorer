# GitHub Explorer

Учебное SPA на **React 19, TypeScript, Vite и Ant Design**. Поиск пользователей GitHub в карточках и таблице, подробный профиль и Supabase Authentication. Bootstrap не используется.

## Запуск

Нужен Node.js 22.12+ (проверено на 24.18) и npm.

```powershell
cd github-explorer
npm ci
Copy-Item .env.example .env.local
# Заполните .env.local публичной конфигурацией Supabase
npm run dev
```

Откройте адрес из терминала (обычно http://127.0.0.1:5173). Без настройки Supabase доступна страница входа с инструкцией, защищённые маршруты закрыты.

Подключение email и GitHub: **[docs/SUPABASE.md](docs/SUPABASE.md)**.

## Возможности

- `/login`: email/password, регистрация с подтверждением пароля, GitHub OAuth через Supabase.
- `/blocks`: запрос по кнопке Search или Enter, первые 20 результатов в карточках.
- `/table`: тот же поиск в таблице; запрос сохраняется при переключении представления.
- `/detail/:login`: аватар, логин, тип, ссылка GitHub, имя, биография и статистика.
- Закрытые маршруты ожидают восстановления сессии. После входа открывается исходно запрошенная страница.
- Верхняя навигация, аватар и имя пользователя, меню Log out.
- Загрузка, пустая выдача, повтор запроса, HTTP-ошибки и ограничения GitHub API.
- Отмена старых запросов и защита от гонки ответов; сброс результатов при выходе.
- Адаптивная сетка, мобильный интерфейс, русская локализация, доступные подписи полей.

## Архитектура и ООП

Основной подход — **MVVM**, дополненный **Observer**, **Adapter** и внедрением зависимостей. Данные и сценарии реализованы классами. Основные React-представления также классовые; небольшие функции связывают Router hooks с их props. Это адаптация MVVM к однонаправленному потоку React, а не классическая двусторонняя привязка.

```text
src/
  domain/           Модель пользователя, контракты, ошибки
  infrastructure/   Адаптеры GitHub REST API и Supabase SDK
  application/      ObservableModel, ViewModel, composition root
  ui/               Классовые представления и маршрутизация
  test/             Тестовое окружение и подменяемые зависимости
docs/               Обоснование решений, настройка, приёмка
```

Подробности: [архитектура](docs/ARCHITECTURE.md), [анализ заметок Obsidian](docs/STUDY-NOTES.md), [соответствие ТЗ и проверки](docs/TESTING.md).

## Команды

| Команда              | Назначение                                          |
| -------------------- | --------------------------------------------------- |
| `npm run dev`        | Разработка с HMR                                    |
| `npm run lint`       | ESLint                                              |
| `npm test`           | Автоматические тесты Vitest + React Testing Library |
| `npm run test:watch` | Тесты в режиме наблюдения                           |
| `npm run build`      | Строгая проверка TypeScript и production-сборка     |
| `npm run preview`    | Локальный просмотр production-сборки                |
| `npm run check`      | Линтер, тесты и сборка последовательно              |

## Развёртывание

Дополнительные команды: `npm run test:e2e` — сценарии Chrome desktop/mobile; `npm run test:production` — проверка входа и защищённого адреса production-сборки; `npm run format` / `npm run format:check` — Prettier.

Браузерные тесты используют установленный Google Chrome (`channel: chrome`). При отсутствии Chrome установите его или замените channel в `playwright.config.ts` и установите браузер Playwright. Скриншоты находятся в `docs/screenshots/`; защищённые экраны в них сняты с тестовыми данными.

Для публикации на GitHub Pages следуйте [инструкции](docs/DEPLOY.md). Сборка и публикация выполняются через GitHub Actions.

Supabase SDK управляет сессией в браузере. Маршрутная защита ограничивает UI приложения; публичный GitHub API сам по себе доступен без входа. Приложение не содержит приватного backend API.

## Документация API

- [GitHub: поиск пользователей](https://docs.github.com/en/rest/search/search#search-users).
- [GitHub: профиль пользователя](https://docs.github.com/en/rest/users/users#get-a-user).
- [Supabase Auth](https://supabase.com/docs/guides/auth)
