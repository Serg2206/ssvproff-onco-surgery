# SSVproff Surgical Journal

> **Профессиональный хирургический публицистический журнал для обмена знаниями, исследованиями и лучшими практиками в области хирургии**

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.9-blue.svg)](https://www.typescriptlang.org/)
[![React](https://img.shields.io/badge/React-19-61dafb.svg)](https://react.dev/)
[![Node.js](https://img.shields.io/badge/Node.js-22-339933.svg)](https://nodejs.org/)

## 📋 Описание

SSVproff Surgical Journal — это современная веб-платформа для публикации и обсуждения хирургических статей, исследований и клинических случаев. Журнал предоставляет профессионалам в области хирургии инструменты для:

- 📝 **Публикации статей** с поддержкой Markdown форматирования
- 💬 **Обсуждения** через систему комментариев с модерацией
- 🔍 **Поиска и фильтрации** по категориям и тегам
- 📊 **Аналитики** через Google Analytics интеграцию
- 📧 **Email рассылки** для подписчиков
- 🤖 **Telegram уведомлений** для администраторов
- 🔐 **Управления ролями** (администратор, участник, пользователь)
- 📱 **Адаптивного дизайна** для всех устройств
- 🌙 **Темной темы** для комфортного чтения

## 🎯 Основные возможности

### Для читателей
- Просмотр опубликованных статей
- Фильтрация по категориям
- Поиск по названию и содержимому
- Чтение комментариев других читателей
- Подписка на рассылку новых статей
- Социальный обмен (Facebook, Twitter)

### Для авторов
- Создание и редактирование статей
- Загрузка изображений обложки
- Добавление категорий и тегов
- Управление черновиками
- Просмотр комментариев читателей
- Отслеживание просмотров (Google Analytics)

### Для администраторов
- Модерация комментариев
- Управление пользователями и ролями
- Управление категориями
- Просмотр статистики
- Получение уведомлений в Telegram
- Управление контентом

## 🚀 Быстрый старт

### Требования
- Node.js 22+
- pnpm 10+
- MySQL/TiDB база данных
- Manus аккаунт (для OAuth)

### Установка

1. **Клонируйте репозиторий**
```bash
git clone https://github.com/Serg2206/ssvproff-onco-surgery.git
cd ssvproff-onco-surgery
```

2. **Установите зависимости**
```bash
pnpm install
```

3. **Настройте переменные окружения**
```bash
cp .env.example .env
# Отредактируйте .env файл с вашими данными
```

4. **Создайте базу данных**
```bash
pnpm db:push
```

5. **Запустите сервер разработки**
```bash
pnpm dev
```

6. **Откройте в браузере**
```
http://localhost:3000
```

## 📁 Структура проекта

```
surgical_journal/
├── client/                    # React фронтенд
│   ├── src/
│   │   ├── pages/            # Страницы приложения
│   │   ├── components/       # React компоненты
│   │   ├── hooks/            # Custom React hooks
│   │   ├── lib/              # Утилиты и библиотеки
│   │   ├── contexts/         # React контексты
│   │   ├── App.tsx           # Главный компонент
│   │   ├── main.tsx          # Точка входа
│   │   └── index.css         # Глобальные стили
│   ├── public/               # Статические файлы
│   └── index.html            # HTML шаблон
├── server/                    # Express сервер
│   ├── routers.ts            # tRPC процедуры
│   ├── db.ts                 # Функции работы с БД
│   ├── facebook.ts           # Facebook интеграция
│   ├── telegram.ts           # Telegram интеграция
│   ├── email-templates.ts    # Email шаблоны
│   ├── _core/                # Ядро приложения
│   └── *.test.ts             # Тесты
├── drizzle/                   # Миграции БД
│   └── schema.ts             # Схема БД
├── shared/                    # Общие типы и константы
├── storage/                   # S3 интеграция
├── package.json              # Зависимости
├── tsconfig.json             # TypeScript конфиг
├── vite.config.ts            # Vite конфиг
└── vitest.config.ts          # Vitest конфиг
```

## 🛠️ Технологический стек

### Frontend
- **React 19** — UI библиотека
- **TypeScript** — типизированный JavaScript
- **Tailwind CSS 4** — утилит-первый CSS фреймворк
- **Vite** — быстрый бандлер
- **shadcn/ui** — компоненты UI
- **tRPC** — типобезопасный RPC
- **Wouter** — маршрутизация
- **Framer Motion** — анимации

### Backend
- **Express 4** — веб-фреймворк
- **tRPC 11** — типобезопасный RPC
- **Drizzle ORM** — ORM для работы с БД
- **MySQL 2** — драйвер БД
- **Zod** — валидация схем
- **Jose** — JWT токены

### Интеграции
- **Manus OAuth** — аутентификация
- **Facebook SDK** — социальная интеграция
- **Google Analytics** — аналитика
- **Telegram Bot API** — уведомления
- **SendGrid/Mailgun** — Email рассылка
- **AWS S3** — хранилище файлов

### Тестирование
- **Vitest** — unit тесты
- **TypeScript** — type checking

## 📚 Документация

- **[QUICK_START.md](./QUICK_START.md)** — Быстрый старт за 5 минут
- **[DEPLOYMENT_GUIDE.md](./DEPLOYMENT_GUIDE.md)** — Руководство по развертыванию
- **[TECHNICAL_ARCHITECTURE.md](./TECHNICAL_ARCHITECTURE.md)** — Техническая архитектура
- **[INTEGRATIONS_GUIDE.md](./INTEGRATIONS_GUIDE.md)** — Руководство по интеграциям

## 🔧 Команды

```bash
# Разработка
pnpm dev              # Запустить сервер разработки
pnpm build            # Собрать для продакшена
pnpm start            # Запустить продакшн сервер

# Тестирование
pnpm test             # Запустить тесты
pnpm test:watch      # Запустить тесты в режиме наблюдения

# База данных
pnpm db:push         # Применить миграции
pnpm db:studio       # Открыть Drizzle Studio

# Качество кода
pnpm check           # TypeScript проверка
pnpm format          # Форматирование кода
```

## 🎨 Дизайн и стиль

### Цветовая схема
- **Primary**: Professional Blue (`oklch(0.55 0.15 260)`)
- **Secondary**: Teal/Cyan (`oklch(0.60 0.12 180)`)
- **Accent**: Teal (`oklch(0.60 0.12 180)`)
- **Background**: White/Dark Navy
- **Foreground**: Dark Blue/Light Gray

### Типографика
- **Заголовки**: Merriweather (serif)
- **Текст**: Inter (sans-serif)

### Адаптивность
- Mobile-first подход
- Breakpoints: sm (640px), md (768px), lg (1024px), xl (1280px), 2xl (1536px)
- Оптимизирована для всех устройств

## 🔐 Безопасность

- ✅ HTTPS/TLS для всех соединений
- ✅ OAuth 2.0 аутентификация
- ✅ JWT токены с коротким временем жизни
- ✅ Параметризованные SQL запросы (защита от SQL injection)
- ✅ Санитизация HTML контента (защита от XSS)
- ✅ CSRF токены для форм
- ✅ Управление ролями и правами доступа

## 📊 Тестирование

Проект включает 32 пройденных теста:

```
✓ server/articles.test.ts (15)
✓ server/integrations.test.ts (16)
✓ server/auth.logout.test.ts (1)

Test Files  3 passed (3)
     Tests  32 passed (32)
```

Запуск тестов:
```bash
pnpm test
```

## 🚀 Развертывание

### На Manus (рекомендуется)
1. Нажмите кнопку "Publish" в Management UI
2. Выберите или создайте checkpoint
3. Журнал будет развернут на `surgical-journal.manus.space`

### На собственном сервере
1. Подготовьте сервер с Node.js 22+
2. Клонируйте репозиторий
3. Установите зависимости: `pnpm install`
4. Создайте `.env` файл с конфигурацией
5. Запустите миграции: `pnpm db:push`
6. Соберите проект: `pnpm build`
7. Запустите сервер: `pnpm start`

### Переменные окружения

```env
# Database
DATABASE_URL=mysql://user:password@host:3306/database

# OAuth
VITE_APP_ID=your_app_id
OAUTH_SERVER_URL=https://api.manus.im
VITE_OAUTH_PORTAL_URL=https://oauth.manus.im

# Email
EMAIL_SERVICE_PROVIDER=sendgrid
EMAIL_API_KEY=your_api_key
EMAIL_FROM_ADDRESS=noreply@surgical-journal.manus.space

# Analytics
VITE_GA_MEASUREMENT_ID=G-XXXXXXXXXX

# Telegram
TELEGRAM_BOT_TOKEN=your_bot_token
TELEGRAM_CHAT_ID=your_chat_id

# Storage
AWS_ACCESS_KEY_ID=your_key
AWS_SECRET_ACCESS_KEY=your_secret
AWS_S3_BUCKET=your_bucket
AWS_S3_REGION=us-east-1
```

## 📈 Производительность

- ⚡ Vite для быстрой разработки
- 📦 Code splitting и lazy loading
- 🖼️ Оптимизация изображений
- 💾 Кэширование на уровне CDN
- 🔄 Оптимистичные обновления UI

## 🤝 Вклад

Приветствуются pull requests! Для больших изменений сначала откройте issue для обсуждения.

## 📄 Лицензия

Этот проект лицензирован под MIT License — см. файл [LICENSE](./LICENSE) для деталей.

## 👥 Авторы

- **Sergey Volkov** (@Serg2206) — создатель проекта
- **SSVproff Team** — разработка и поддержка

## 📞 Поддержка

- 📧 Email: ssvproff@surgical-journal.manus.space
- 🐛 Issues: [GitHub Issues](https://github.com/Serg2206/ssvproff-onco-surgery/issues)
- 💬 Discussions: [GitHub Discussions](https://github.com/Serg2206/ssvproff-onco-surgery/discussions)

## 🙏 Благодарности

Спасибо всем, кто способствует развитию этого проекта!

---

**Версия**: 1.0.0  
**Дата**: 5 декабря 2025 г.  
**Статус**: ✅ Готово к использованию
