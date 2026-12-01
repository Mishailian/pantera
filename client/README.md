# Pantera 2.0 — Frontend Architecture

**Pantera** — автономный сервис управления заявками на снабжение предприятия, разрабатываемый на Next.js и TypeScript.

Система проектируется с возможностью последующей интеграции в единую производственную платформу Factory Platform.

## 1. Технологический стек

| Назначение | Технология |
|---|---|
| Frontend | Next.js (App Router) |
| Язык | TypeScript (strict) |
| UI | React, Tailwind CSS, shadcn/ui |
| Иконки | Lucide React |
| Состояние | Redux Toolkit |
| API и кэширование | RTK Query |
| Валидация | Zod |
| Backend | Flask (отдельный сервис) |
| База данных | PostgreSQL |
| Unit-тесты | Vitest |
| Component-тесты | React Testing Library |
| Мокирование API | MSW |
| E2E-тесты | Playwright |
| Развёртывание | Docker, Nginx |

## 2. Структура проекта

```text
client/
├── public/                     # Статические ресурсы
│   ├── images/
│   └── icons/
│
├── src/
│   ├── app/                    # Маршрутизация Next.js
│   │   ├── layout.tsx          # Корневой layout
│   │   ├── page.tsx            # Главная страница
│   │   ├── globals.css         # Глобальные стили
│   │   ├── not-found.tsx       # Страница 404
│   │   ├── (auth)/             # Маршруты авторизации
│   │   └── (dashboard)/        # Рабочая область
│   │
│   ├── features/               # Бизнес-модули
│   │   ├── auth/
│   │   ├── requests/
│   │   ├── approvals/
│   │   ├── profile/
│   │   ├── users/
│   │   ├── tags/
│   │   ├── history/
│   │   ├── documents/
│   │   └── assistant/          # Будущий AI-помощник
│   │
│   ├── components/
│   │   ├── ui/                 # Общие UI-компоненты
│   │   └── layout/             # Sidebar, Header, Shell
│   │
│   ├── shared/
│   │   ├── api/                # Общая инфраструктура API
│   │   ├── config/             # Конфигурация приложения
│   │   ├── hooks/              # Общие React-хуки
│   │   ├── lib/                # Утилиты
│   │   ├── types/              # Общие типы
│   │   └── constants/          # Константы
│   │
│   ├── providers/              # React Providers
│   ├── store/                  # Redux Store
│   └── integrations/           # Внешние интеграции
│
├── test/                       # Все тесты приложения
│   ├── app/
│   ├── features/
│   ├── components/
│   ├── shared/
│   ├── providers/
│   ├── store/
│   └── integrations/
│
├── .env.local
├── .dockerignore
├── Dockerfile
├── next.config.ts
├── tsconfig.json
├── eslint.config.mjs
├── postcss.config.mjs
├── vitest.config.ts
├── playwright.config.ts
├── package.json
└── package-lock.json
```

Папки создаются по мере необходимости. Не требуется заранее создавать все перечисленные модули.

## 3. Назначение директорий

### `src/app/` — маршрутизация

Содержит страницы и layout Next.js App Router.

| Файл | Назначение |
|---|---|
| `page.tsx` | Страница конкретного URL |
| `layout.tsx` | Общая оболочка вложенных страниц |
| `loading.tsx` | Интерфейс загрузки |
| `error.tsx` | Обработка ошибок дочерних компонентов |
| `not-found.tsx` | Страница 404 |
| `route.ts` | HTTP endpoint |
| `template.tsx` | Оболочка с повторным монтированием |

Структура маршрутов Пантеры:

```text
app/
├── layout.tsx
├── page.tsx
│
├── (auth)/
│   └── auth/
│       └── page.tsx
│
└── (dashboard)/
    ├── layout.tsx
    ├── profile/
    │   └── page.tsx
    │
    ├── profile-history/
    │   ├── page.tsx
    │   ├── layout.tsx
    │   ├── department/page/[page]/page.tsx
    │   ├── my/page/[page]/page.tsx
    │   ├── accounts/page/[page]/page.tsx
    │   └── deleted/page/[page]/page.tsx
    │
    ├── store/
    │   ├── page.tsx
    │   ├── page/[page]/page.tsx
    │   └── [postId]/page.tsx
    │
    ├── undeclared/
    │   ├── page.tsx
    │   ├── page/[page]/page.tsx
    │   └── [postId]/page.tsx
    │
    ├── archived/
    │   ├── page.tsx
    │   ├── page/[page]/page.tsx
    │   └── [postId]/page.tsx
    │
    ├── my-requests/[postId]/page.tsx
    ├── users/page.tsx
    ├── addPost/page.tsx
    └── tagList/page.tsx
```

Правила:

- `(dashboard)` и `(auth)` не отображаются в URL.
- `[page]` и `[postId]` являются динамическими сегментами.
- `layout.tsx` содержит общую оболочку, а не бизнес-логику.
- `page.tsx` подключает компоненты из `features/`.
- Страницы с одинаковой оболочкой размещаются внутри одной Route Group.

### `src/features/` — бизнес-модули

Основная директория функциональности Пантеры.

| Модуль | Назначение |
|---|---|
| `auth/` | Вход, выход, сессии |
| `requests/` | Создание и обработка заявок |
| `approvals/` | Согласование и подписание |
| `profile/` | Профиль пользователя |
| `users/` | Управление пользователями |
| `tags/` | Теги и категории |
| `history/` | История операций |
| `documents/` | Формирование документов |
| `assistant/` | Будущий AI-помощник снабжения |

Пример структуры модуля:

```text
features/requests/
├── api/                # RTK Query endpoints
├── components/         # UI заявок
├── hooks/              # Хуки заявок
├── model/              # Типы, схемы, Redux slices
├── views/              # Представления страниц
└── utils/              # Локальные утилиты
```

Пример размещения:

```text
features/requests/
├── api/
│   └── requests.api.ts
├── components/
│   ├── RequestCard.tsx
│   ├── RequestTable.tsx
│   └── RequestFilters.tsx
├── model/
│   ├── request.types.ts
│   └── request.schema.ts
└── views/
    ├── RequestsView.tsx
    └── RequestDetailsView.tsx
```

Бизнес-модуль должен по возможности содержать всю специфичную для него функциональность.

### `src/components/` — общие компоненты

Содержит компоненты, применяемые в разных модулях приложения.

```text
components/
├── ui/
│   ├── button.tsx
│   ├── input.tsx
│   ├── dialog.tsx
│   └── table.tsx
│
└── layout/
    ├── Sidebar.tsx
    ├── Header.tsx
    └── DashboardShell.tsx
```

- `ui/` — универсальные элементы интерфейса.
- `layout/` — компоненты основной оболочки приложения.

Компоненты, относящиеся только к заявкам, должны находиться в `features/requests/components/`, а не в общей директории.

### `src/shared/` — общая инфраструктура

```text
shared/
├── api/
│   └── baseApi.ts
├── config/
│   ├── routes.ts
│   ├── navigation.ts
│   └── permissions.ts
├── hooks/
│   └── useDebounce.ts
├── lib/
│   └── formatDate.ts
├── types/
│   └── pagination.ts
└── constants/
    └── pagination.ts
```

Назначение:

- `api/` — базовый API-клиент, общая обработка ошибок.
- `config/` — маршруты, навигация, настройки приложения.
- `hooks/` — универсальные React-хуки.
- `lib/` — вспомогательные функции.
- `types/` — типы, используемые несколькими модулями.
- `constants/` — общие фиксированные значения.

`shared/` не должен превращаться в хранилище всей бизнес-логики.

### `src/providers/` — провайдеры

Общие React-провайдеры приложения.

```text
providers/
└── AppProviders.tsx
```

Используется для подключения Redux Provider и других клиентских контекстов.

### `src/store/` — Redux

```text
store/
├── store.ts
└── hooks.ts
```

- `store.ts` — создание и конфигурация Redux Store.
- `hooks.ts` — типизированные хуки Redux.

Redux slices отдельных модулей располагаются в соответствующих `features/*/model/`.

В Next.js Store создаётся через фабрику для изоляции состояния между запросами. Не следует хранить пользовательский Redux Store в глобальном серверном singleton.

### `src/integrations/` — интеграции

Подготовка к подключению внешних систем и будущей Factory Platform.

```text
integrations/
├── platform/
└── erp/
```

Возможные интеграции:

- Общая авторизация и SSO.
- Интеграция с 1С.
- Обмен данными со складским сервисом.
- Обмен событиями с другими сервисами платформы.

Интеграции не должны напрямую изменять внутреннее состояние или данные чужого сервиса.

### `public/` — статические ресурсы

```text
public/
├── images/
└── icons/
```

Изображения, логотипы и другие публичные файлы.

Содержимое `public/` доступно пользователям через HTTP. Конфиденциальные документы и секреты там хранить запрещено.

## 4. Тестирование

Все тесты находятся исключительно в корневой директории `test/`.

**Структура `test/` зеркально повторяет `src/`.**

Пример:

```text
src/
├── components/layout/Sidebar.tsx
├── features/requests/components/RequestCard.tsx
└── shared/lib/formatDate.ts

test/
├── components/layout/Sidebar.test.tsx
├── features/requests/components/RequestCard.test.tsx
└── shared/lib/formatDate.test.ts
```

Используемые инструменты:

| Инструмент | Назначение |
|---|---|
| Vitest | Unit и integration |
| React Testing Library | Тестирование компонентов |
| MSW | Мокирование HTTP API |
| Playwright | E2E-тестирование |

Основные правила:

- Все тесты размещаются в `test/`.
- Тесты именуются `*.test.ts` или `*.test.tsx`.
- Тестовые файлы не смешиваются с исходниками.
- API-запросы в unit/integration-тестах мокируются.
- Тесты не должны использовать production-базу.
- Для E2E запускается отдельное тестовое окружение.
- Критичные операции снабжения проверяются автоматическими тестами.

## 5. Управление зависимостями

Зависимости делятся на две категории.

### `dependencies`

Библиотеки, необходимые приложению во время работы или включаемые в его сборку.

Примеры:

- Next.js
- React
- Redux Toolkit
- React Redux
- Zod
- Lucide React

Установка:

```bash
npm install <package>
```

### `devDependencies`

Инструменты разработки, сборки и тестирования.

Примеры:

- TypeScript
- ESLint
- Vitest
- Playwright
- React Testing Library
- MSW
- jsdom

Установка:

```bash
npm install -D <package>
```

Некоторые библиотеки из `devDependencies` необходимы при сборке, но не требуются при запуске готового приложения.

### Основные правила

- Не устанавливать библиотеки без необходимости.
- Не дублировать функциональность зависимостей.
- Использовать один `package.json` и `package-lock.json`.
- Фиксировать lock-файл в Git.
- Разделять зависимости разработки и production.
- Проверять необходимость старых библиотек при переносе с Vite.

## 6. Production и Docker

Production-приложение собирается отдельно от среды разработки.

Next.js использует standalone output:

```ts
// next.config.ts

import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
};

export default nextConfig;
```

### Стадии сборки

```text
Development
    │
    ▼
Dependencies
    │ npm ci
    ▼
Build
    │ npm run build
    ▼
Standalone
    │
    ▼
Production
    └── node server.js
```

### Dockerfile

```dockerfile
FROM node:24-alpine AS deps

WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci


FROM node:24-alpine AS builder

WORKDIR /app

COPY --from=deps /app/node_modules ./node_modules
COPY . .

RUN npm run build


FROM node:24-alpine AS runner

WORKDIR /app

ENV NODE_ENV=production
ENV PORT=3000
ENV HOSTNAME=0.0.0.0

COPY --from=builder /app/.next/standalone ./
COPY --from=builder /app/.next/static ./.next/static
COPY --from=builder /app/public ./public

EXPOSE 3000

CMD ["node", "server.js"]
```

`public/` должен существовать в проекте. При его отсутствии соответствующая команда копирования требует корректировки.

### `.dockerignore`

```dockerignore
node_modules
.next
.git
test
coverage
playwright-report
test-results
.env*
!.env.example
```

### Принципы production

- Production-сервер получает собранное приложение.
- Тестовые библиотеки не копируются в runtime-образ.
- ESLint, TypeScript и Playwright не нужны для запуска standalone-сервера.
- Сборка выполняется отдельно от production runtime.
- Секреты передаются через переменные окружения.
- Права доступа проверяются backend-сервисом.
- CI выполняет проверки перед развёртыванием.

## 7. Команды разработки

```bash
# Локальная разработка
npm run dev

# Проверка типов
npm run typecheck

# Линтинг
npm run lint

# Unit / Integration
npm run test

# E2E
npm run test:e2e

# Production-сборка
npm run build
```

Команды `typecheck`, `test` и `test:e2e` необходимо определить в `package.json` при настройке тестирования.

## 8. Архитектурные принципы

1. **Feature-based architecture.** Код группируется по функциональным модулям.
2. **App Router.** `app/` отвечает за маршруты и композицию страниц.
3. **Разделение ответственности.** UI, состояние, API и бизнес-логика не смешиваются.
4. **TypeScript strict.** Типизация обязательна для нового кода.
5. **Единая API-инфраструктура.** RTK Query с разделением endpoints по модулям.
6. **Минимальные зависимости.** Новые библиотеки добавляются только при обоснованной необходимости.
7. **Изолированное тестирование.** Все тесты располагаются в `test/`.
8. **Безопасность.** Доступ к данным и операциям проверяется сервером, а не только интерфейсом.
9. **Независимость сервиса.** Pantera может запускаться отдельно от Factory Platform.
10. **Расширяемость.** Интеграции и новые модули добавляются без переписывания основного приложения.

## 9. Правила размещения кода

| Что создаём | Куда помещаем |
|---|---|
| Новая страница | `src/app/` |
| Бизнес-модуль | `src/features/` |
| Таблица заявок | `src/features/requests/components/` |
| API заявок | `src/features/requests/api/` |
| Типы заявки | `src/features/requests/model/` |
| Общая кнопка | `src/components/ui/` |
| Sidebar | `src/components/layout/` |
| Общий API-клиент | `src/shared/api/` |
| Конфигурация маршрутов | `src/shared/config/` |
| Универсальный хук | `src/shared/hooks/` |
| Общая утилита | `src/shared/lib/` |
| Redux Store | `src/store/` |
| React Provider | `src/providers/` |
| Интеграция с платформой | `src/integrations/` |
| Тест файла | `test/` + путь относительно `src/` |

## 10. Текущее состояние и развитие

На первом этапе разрабатывается только frontend на Next.js + TypeScript.

Порядок работ:

1. Создать структуру Next.js.
2. Реализовать Root Layout и Dashboard Layout.
3. Перенести Sidebar, Header и навигацию.
4. Подключить Redux Toolkit и RTK Query.
5. Перенести авторизацию и серверную проверку прав.
6. Перенести основные модули снабжения.
7. Настроить автоматические тесты.
8. Подключить Flask API.
9. Настроить production-сборку и Docker.
10. Подготовить интеграцию с Factory Platform.

Flask и PostgreSQL на этапе создания frontend-архитектуры остаются без изменений.

**Главная цель архитектуры:** обеспечить понятную структуру, независимость модулей, минимальные production-зависимости, возможность тестирования и дальнейшее расширение Пантеры как самостоятельного сервиса снабжения.
