# Архитектура

## Почему MVVM

Два экрана показывают одну поисковую выдачу. `SearchViewModel` хранит её независимо от конкретного представления, а `SearchPage` отображает карточки либо таблицу. У профиля и авторизации собственные ViewModel. React декларативно обновляет интерфейс после изменения состояния, поэтому MVVM с наблюдаемым состоянием здесь проще, чем ручной DOM-презентер MVP.

```mermaid
classDiagram
  class UserRepository {
    <<interface>>
    search(query, signal)
    getByLogin(login, signal)
  }
  class AuthService {
    <<interface>>
    observe(next, error)
    signIn(email, password)
    register(email, password)
    signInWithGitHub()
    signOut()
  }
  UserRepository <|.. GitHubUserRepository
  AuthService <|.. SupabaseAuthService
  ObservableModel <|-- SearchViewModel
  ObservableModel <|-- DetailViewModel
  ObservableModel <|-- AuthViewModel
  SearchViewModel --> UserRepository
  DetailViewModel --> UserRepository
  AuthViewModel --> AuthService
  GitHubUserRepository --> GitHubUser
  ReactiveView <|-- SearchPage
  ReactiveView <|-- DetailPage
  SearchPage --> SearchViewModel
  DetailPage --> DetailViewModel
  Application --> AuthViewModel
  Application --> SearchViewModel
```

## Обязанности классов

| Класс                  | Ответственность                                                                      |
| ---------------------- | ------------------------------------------------------------------------------------ |
| `GitHubUser`           | Неизменяемая доменная сущность, безопасная ссылка на профиль, отображаемое имя и тип |
| `GitHubUserRepository` | HTTP, преобразование DTO в модели, первые 20 результатов, ошибки GitHub              |
| `SupabaseAuthService`  | Adapter для Supabase SDK, отображение Supabase User в SessionUser                    |
| `AuthServiceFactory`   | Выбор адаптера по доступности конфигурации                                           |
| `ObservableModel<S>`   | Инкапсуляция снимка состояния и подписки Observer                                    |
| `AuthViewModel`        | Восстановление сессии, занятость формы, команды входа и выхода                       |
| `SearchViewModel`      | Состояние поиска, валидация, отмена, защита от устаревшего ответа                    |
| `DetailViewModel`      | Загрузка профиля и отмена при закрытии страницы                                      |
| `Application`          | Composition root, создание ViewModel и очистка выдачи после выхода                   |
| `ReactiveView<P,S>`    | Подписка классового React-компонента и её очистка                                    |
| `AuthGate`             | Ожидание сессии и перенаправление гостя                                              |

## Принципы ООП и SOLID

Инкапсуляция: поля состояния и HTTP-методы скрыты, состояние изменяется только через команды ViewModel. Снимки состояния и сущности заморожены. Наследование применяется к общему поведению Observer и жизненному циклу подписок, без глубокой иерархии экранов. Полиморфизм: настоящие адаптеры и тестовые подмены реализуют одинаковые интерфейсы.

SRP: API, сессия, сценарии и отображение разделены. DIP: ViewModel зависит от `UserRepository`/`AuthService`, а не от fetch или Supabase SDK. ISP: два небольших контракта вместо универсального сервиса. Новую реализацию API можно внедрить через конструктор, не изменяя ViewModel (OCP). Подмены придерживаются контрактов (LSP).

Глобальный Singleton и Service Locator не нужны: `main.tsx` явно собирает один `Application`. Redux для такого объёма состояния добавил бы лишний слой; Observer решает текущую задачу без него.

## Поток поиска

SearchPage и DetailPage загружаются через React.lazy. Vite/Rolldown разделяет зависимости на части с целевым размером 350 КБ исходного кода, сохраняя порядок исполнения модулей (`strictExecutionOrder`). Настройка основана на [документации codeSplitting](https://rolldown.rs/reference/OutputOptions.codeSplitting).

1. Search или Enter отправляет форму, а Router обновляет `?q=`.
2. Представление передаёт запрос в `SearchViewModel.search()`.
3. Предыдущий запрос отменяется. Счётчик версии запрещает позднему ответу изменить новый экран даже у транспорта, игнорирующего abort.
4. Repository делает `GET /search/users?q=...&per_page=20&page=1` и преобразует DTO.
5. ViewModel публикует новый снимок; `ReactiveView` вызывает React `setState`.
6. `/blocks` и `/table` используют один экземпляр ViewModel. Переход между ними сохраняет запрос без повторного успешного запроса.

Пустой запрос очищает выдачу, превышение 256 символов даёт понятную ошибку. Ошибочная выдача не оставляет на экране старые результаты. `incomplete_results` показывается предупреждением. Автоматический поиск на каждый символ не выполняется.

## Авторизация

До первого события `onAuthStateChange` показывается индикатор, закрытые компоненты не монтируются. При отсутствии пользователя выполняется переход `/login`, исходный путь сохраняется в router state. После успешного входа возвращаем только разрешённый внутренний путь, а не произвольный URL.

Supabase Auth использует signInWithPassword, signUp и signInWithOAuth. Для GitHub применяется PKCE с возвратом на /login. Исходный маршрут сохраняется в sessionStorage и проверяется роутером. Логин берётся из user_name, preferred_username или email. При регистрации без сессии интерфейс предлагает проверить почту. Выход действует в текущем браузере.

Выход подтверждается событием Supabase, после чего очищается поисковое состояние и закрытые страницы демонтируются. При ошибке выхода текущая сессия сохраняется и показывается ошибка.

## Ограничения

Защита маршрутов не превращает публичный GitHub API в приватный. Токен Supabase не подходит для авторизации GitHub REST API. Поиск выполняется без GitHub-токена; лимит поиска может быть достигнут независимо от входа в Supabase. Пагинация не предусмотрена ТЗ: отображаются только первые 20 совпадений.

Hooks React Router требуют функций-компонентов, поэтому `RoutingAdapter`, `SearchRoute`, `DetailRoute` — тонкие функциональные мосты. Бизнес-сценарии, состояние и основные UI-компоненты реализованы классами. Двусторонний binding из классического MVVM заменён явными командами и props React.
