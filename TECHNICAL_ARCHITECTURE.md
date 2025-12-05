# SSVproff Surgical Journal - Техническая архитектура

## 🏗️ Архитектура системы

```
┌─────────────────────────────────────────────────────────────┐
│                     КЛИЕНТСКАЯ ЧАСТЬ                        │
│  React 19 + Tailwind CSS 4 + TypeScript + Vite              │
│  ┌──────────────────────────────────────────────────────┐   │
│  │ Страницы:                                            │   │
│  │ • Home (главная с лентой Facebook)                   │   │
│  │ • ArticlesList (список статей с фильтрацией)         │   │
│  │ • ArticleDetail (полная статья + комментарии)        │   │
│  │ • AdminPanel (управление контентом)                  │   │
│  │ • UserProfile (профиль пользователя)                 │   │
│  └──────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────┘
                            ↕
                    (tRPC + JSON-RPC)
                            ↕
┌─────────────────────────────────────────────────────────────┐
│                     СЕРВЕРНАЯ ЧАСТЬ                         │
│  Express 4 + tRPC 11 + Node.js 22                           │
│  ┌──────────────────────────────────────────────────────┐   │
│  │ API Роутеры (tRPC процедуры):                        │   │
│  │ • articles.* (CRUD операции)                         │   │
│  │ • categories.* (управление категориями)              │   │
│  │ • comments.* (комментарии и модерация)               │   │
│  │ • auth.* (аутентификация)                            │   │
│  │ • facebook.* (интеграция с Facebook)                 │   │
│  │ • system.* (системные операции)                      │   │
│  └──────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────┘
                            ↕
┌─────────────────────────────────────────────────────────────┐
│                     БАЗА ДАННЫХ                             │
│  MySQL/TiDB (управляемая на Manus)                          │
│  ┌──────────────────────────────────────────────────────┐   │
│  │ Таблицы:                                             │   │
│  │ • users (пользователи)                               │   │
│  │ • articles (статьи)                                  │   │
│  │ • categories (категории)                             │   │
│  │ • article_tags (теги)                                │   │
│  │ • comments (комментарии)                             │   │
│  │ • article_authors (авторы)                           │   │
│  └──────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────┘
                            ↕
┌─────────────────────────────────────────────────────────────┐
│                   ВНЕШНИЕ СЕРВИСЫ                           │
│  ┌──────────────────────────────────────────────────────┐   │
│  │ • S3 (хранилище файлов и изображений)                │   │
│  │ • Facebook SDK (социальная интеграция)               │   │
│  │ • Manus OAuth (аутентификация)                       │   │
│  │ • CDN (доставка контента)                            │   │
│  └──────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────┘
```

---

## 📊 Схема базы данных

### Таблица: users
```sql
CREATE TABLE users (
  id INT PRIMARY KEY AUTO_INCREMENT,
  openId VARCHAR(64) UNIQUE NOT NULL,
  name TEXT,
  email VARCHAR(320),
  loginMethod VARCHAR(64),
  role ENUM('user', 'admin') DEFAULT 'user',
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  lastSignedIn TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### Таблица: articles
```sql
CREATE TABLE articles (
  id INT PRIMARY KEY AUTO_INCREMENT,
  title VARCHAR(500) NOT NULL,
  slug VARCHAR(500) UNIQUE NOT NULL,
  content LONGTEXT NOT NULL,
  excerpt TEXT,
  coverImage VARCHAR(500),
  authorId INT NOT NULL,
  categoryId INT,
  status ENUM('draft', 'published', 'archived') DEFAULT 'draft',
  viewCount INT DEFAULT 0,
  publishedAt TIMESTAMP,
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (authorId) REFERENCES users(id),
  FOREIGN KEY (categoryId) REFERENCES categories(id),
  INDEX (status),
  INDEX (publishedAt),
  FULLTEXT INDEX (title, content)
);
```

### Таблица: categories
```sql
CREATE TABLE categories (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(100) NOT NULL UNIQUE,
  slug VARCHAR(100) UNIQUE NOT NULL,
  description TEXT,
  color VARCHAR(7),
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
```

### Таблица: article_tags
```sql
CREATE TABLE article_tags (
  id INT PRIMARY KEY AUTO_INCREMENT,
  articleId INT NOT NULL,
  tag VARCHAR(100) NOT NULL,
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (articleId) REFERENCES articles(id) ON DELETE CASCADE,
  UNIQUE KEY (articleId, tag),
  INDEX (tag)
);
```

### Таблица: comments
```sql
CREATE TABLE comments (
  id INT PRIMARY KEY AUTO_INCREMENT,
  articleId INT NOT NULL,
  authorId INT NOT NULL,
  content TEXT NOT NULL,
  status ENUM('pending', 'approved', 'rejected') DEFAULT 'pending',
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (articleId) REFERENCES articles(id) ON DELETE CASCADE,
  FOREIGN KEY (authorId) REFERENCES users(id),
  INDEX (articleId),
  INDEX (status)
);
```

### Таблица: article_authors
```sql
CREATE TABLE article_authors (
  id INT PRIMARY KEY AUTO_INCREMENT,
  articleId INT NOT NULL,
  userId INT NOT NULL,
  role ENUM('author', 'contributor', 'editor') DEFAULT 'author',
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (articleId) REFERENCES articles(id) ON DELETE CASCADE,
  FOREIGN KEY (userId) REFERENCES users(id),
  UNIQUE KEY (articleId, userId)
);
```

---

## 🔄 Поток данных

### Создание статьи

```
1. Пользователь заполняет форму в React компоненте
   ↓
2. Валидация данных на клиенте (Zod схема)
   ↓
3. Отправка tRPC запроса: trpc.articles.create.useMutation()
   ↓
4. Сервер проверяет права доступа (protectedProcedure)
   ↓
5. Валидация на сервере
   ↓
6. Загрузка изображения в S3
   ↓
7. Сохранение в БД (articles таблица)
   ↓
8. Создание записей в article_authors и article_tags
   ↓
9. Опционально: публикация в Facebook
   ↓
10. Возврат результата клиенту
   ↓
11. Обновление UI (оптимистичное обновление)
```

### Чтение статей

```
1. Пользователь открывает страницу ArticlesList
   ↓
2. React компонент вызывает: trpc.articles.list.useQuery()
   ↓
3. Сервер получает параметры (limit, offset, categoryId, search)
   ↓
4. Выполняется SQL запрос с фильтрацией и сортировкой
   ↓
5. Результаты кэшируются на уровне CDN
   ↓
6. Возврат данных клиенту (с типизацией)
   ↓
7. React отображает список статей
```

### Комментирование

```
1. Пользователь пишет комментарий
   ↓
2. Отправка: trpc.comments.create.useMutation()
   ↓
3. Сервер проверяет аутентификацию
   ↓
4. Комментарий сохраняется со статусом 'pending'
   ↓
5. Администратор видит уведомление
   ↓
6. Администратор одобряет/отклоняет комментарий
   ↓
7. Комментарий становится видимым для всех (если одобрен)
```

---

## 🔐 Система аутентификации и авторизации

### Аутентификация

```
1. Пользователь нажимает "Войти"
   ↓
2. Перенаправление на Manus OAuth портал
   ↓
3. Пользователь вводит учетные данные
   ↓
4. OAuth сервер генерирует код
   ↓
5. Приложение обменивает код на токен
   ↓
6. Токен сохраняется в cookie (httpOnly, secure)
   ↓
7. Пользователь перенаправляется обратно в приложение
   ↓
8. Каждый запрос включает токен в заголовке
```

### Авторизация (роли)

| Роль | Может читать | Может создавать | Может редактировать | Может модерировать | Может управлять пользователями |
|------|--------------|-----------------|---------------------|-------------------|-------------------------------|
| User | ✅ | ❌ | ❌ | ❌ | ❌ |
| Contributor | ✅ | ✅ свои | ✅ свои | ❌ | ❌ |
| Admin | ✅ | ✅ все | ✅ все | ✅ | ✅ |

---

## 📡 API Процедуры (tRPC)

### Articles Router

```typescript
articles.list({
  limit: number,
  offset: number,
  categoryId?: number,
  search?: string,
  status?: 'draft' | 'published' | 'archived'
}) → Article[]

articles.getById(id: number) → Article | null

articles.create({
  title: string,
  content: string,
  categoryId: number,
  tags?: string[],
  coverImage?: File
}) → Article

articles.update(id: number, data: Partial<Article>) → Article

articles.delete(id: number) → boolean

articles.search(query: string) → Article[]

articles.getPopular(limit: number) → Article[]
```

### Categories Router

```typescript
categories.list() → Category[]

categories.create({
  name: string,
  description?: string,
  color?: string
}) → Category

categories.update(id: number, data: Partial<Category>) → Category

categories.delete(id: number) → boolean
```

### Comments Router

```typescript
comments.list(articleId: number) → Comment[]

comments.create({
  articleId: number,
  content: string
}) → Comment

comments.approve(id: number) → Comment

comments.reject(id: number) → boolean

comments.delete(id: number) → boolean
```

### Facebook Router

```typescript
facebook.generateOpenGraphTags(articleId: number) → {
  title: string,
  description: string,
  image: string,
  url: string
}

facebook.publishArticle(articleId: number) → {
  postId: string,
  url: string
}
```

---

## 🎨 Компоненты Frontend

### Структура папок

```
client/src/
├── pages/
│   ├── Home.tsx              # Главная страница
│   ├── ArticlesList.tsx      # Список статей
│   ├── ArticleDetail.tsx     # Полная статья
│   ├── AdminPanel.tsx        # Панель администратора
│   └── NotFound.tsx          # 404 страница
├── components/
│   ├── DashboardLayout.tsx   # Макет панели администратора
│   ├── FacebookPageFeed.tsx  # Встраивание Facebook ленты
│   ├── ArticleCard.tsx       # Карточка статьи
│   ├── CommentForm.tsx       # Форма комментария
│   └── ui/                   # shadcn/ui компоненты
├── hooks/
│   ├── useAuth.ts            # Хук аутентификации
│   ├── useFacebook.ts        # Хук Facebook интеграции
│   └── useArticles.ts        # Хук работы со статьями
├── lib/
│   ├── trpc.ts               # tRPC клиент
│   └── utils.ts              # Утилиты
└── contexts/
    └── ThemeContext.tsx      # Контекст темы
```

### Основные компоненты

#### Home.tsx
- Заголовок и описание журнала
- Кнопки "Читать статьи" и "Опубликовать"
- Встраивание Facebook ленты страницы SSVproff
- Последние статьи
- Популярные авторы

#### ArticlesList.tsx
- Список статей с пагинацией
- Фильтрация по категориям
- Поиск по названию
- Сортировка по дате и популярности
- Кнопки социального обмена

#### ArticleDetail.tsx
- Полный текст статьи
- Информация об авторе
- Дата публикации и категория
- Кнопка поделиться в Facebook (Open Graph)
- Комментарии читателей
- Форма для добавления комментария

#### AdminPanel.tsx
- Управление статьями (CRUD)
- Модерация комментариев
- Управление категориями
- Управление пользователями
- Статистика и аналитика

---

## 🚀 Оптимизация производительности

### Frontend

1. **Code Splitting**: Lazy loading компонентов
2. **Image Optimization**: Автоматическое сжатие и преобразование
3. **Caching**: Service Workers для оффлайн режима
4. **Minification**: Сжатие CSS и JavaScript
5. **Tree Shaking**: Удаление неиспользуемого кода

### Backend

1. **Database Indexing**: Индексы на часто используемых полях
2. **Query Optimization**: Использование JOIN вместо N+1 запросов
3. **Caching**: Redis для кэширования часто запрашиваемых данных
4. **Connection Pooling**: Переиспользование соединений с БД
5. **Compression**: GZIP для всех ответов

### Сеть

1. **CDN**: Глобальная сеть доставки контента
2. **HTTP/2**: Мультиплексирование запросов
3. **Lazy Loading**: Загрузка изображений при прокрутке
4. **Prefetching**: Предварительная загрузка ресурсов

---

## 📈 Масштабируемость

### Горизонтальное масштабирование

- Несколько инстансов приложения за балансировщиком нагрузки
- Распределенная база данных (TiDB)
- S3 для хранения файлов (неограниченная емкость)
- CDN для распределения контента

### Вертикальное масштабирование

- Увеличение ресурсов сервера (CPU, RAM)
- Оптимизация запросов к БД
- Кэширование на уровне приложения

### Мониторинг

- Метрики производительности (Prometheus)
- Логирование (ELK Stack)
- Трассировка запросов (Jaeger)
- Оповещения при аномалиях

---

## 🔒 Безопасность

### Защита от атак

1. **XSS (Cross-Site Scripting)**
   - Санитизация HTML
   - Content Security Policy (CSP)
   - Использование React (автоматическое экранирование)

2. **CSRF (Cross-Site Request Forgery)**
   - CSRF токены в формах
   - SameSite cookies

3. **SQL Injection**
   - Параметризованные запросы (Drizzle ORM)
   - Валидация входных данных

4. **Authentication Bypass**
   - Безопасное хранение паролей (bcrypt)
   - JWT с коротким временем жизни
   - Refresh tokens для продления сессии

### Шифрование

- HTTPS/TLS для всех соединений
- Шифрование данных в покое (S3)
- Шифрование данных в пути (SSL/TLS)

---

## 📊 Мониторинг и логирование

### Метрики

- Время ответа API
- Количество ошибок
- Использование ресурсов (CPU, память)
- Размер базы данных
- Количество активных пользователей

### Логи

- Логи приложения (Express)
- Логи БД (MySQL)
- Логи ошибок (Sentry)
- Логи доступа (Nginx)

### Алерты

- Высокий уровень ошибок (> 1%)
- Медленные запросы (> 1 сек)
- Высокое использование памяти (> 80%)
- Недоступность сервиса

---

## 🧪 Тестирование

### Unit Tests (Vitest)

- Тесты для tRPC процедур
- Тесты для функций БД
- Тесты для утилит

### Integration Tests

- Тесты взаимодействия компонентов
- Тесты API endpoints
- Тесты аутентификации

### E2E Tests

- Тесты пользовательских сценариев
- Тесты Facebook интеграции
- Тесты производительности

---

**Версия**: 1.0  
**Дата обновления**: 5 декабря 2025 г.
