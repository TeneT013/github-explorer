# Результаты проверок

После перехода на Supabase прошли ESLint, TypeScript, сборка Vite и 19 тестов Vitest. Все четыре сценария Playwright в Chrome прошли на dev-сервере. Проверены гостевой доступ без настроек, поиск, таблица, профиль и выход на двух размерах экрана. Защищённые сценарии используют подмены авторизации и GitHub API. Тесты адаптера проверяют ответы SDK, включая ожидание письма и параметры OAuth. Пользователь завершил [настройку Supabase](SUPABASE.md) и подтвердил работу приложения. Доставку писем и обмен кода GitHub автоматические тесты не проверяли.

## Снимки

- [Вход desktop](screenshots/login-desktop.png), [вход mobile](screenshots/login-mobile.png).
- [Карточки desktop](screenshots/blocks-desktop.png), [карточки mobile](screenshots/blocks-mobile.png).
- [Таблица desktop](screenshots/table-desktop.png), [таблица mobile](screenshots/table-mobile.png).
- [Профиль desktop](screenshots/detail-desktop.png), [профиль mobile](screenshots/detail-mobile.png).
