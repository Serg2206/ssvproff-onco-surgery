# SSVproff Surgical Journal - Руководство по интеграциям

## 📧 Email Рассылка (Newsletter)

### Что реализовано:
- ✅ Компонент подписки на рассылку (`NewsletterSubscription.tsx`)
- ✅ tRPC процедура для подписки (`newsletter.subscribe`)
- ✅ Валидация email адреса

### Что нужно сделать:

#### 1. Выбрать Email сервис

**Вариант A: SendGrid (рекомендуется)**
- Бесплатный план: 100 писем/день
- Сайт: https://sendgrid.com/
- Документация: https://docs.sendgrid.com/

**Вариант B: Mailgun**
- Бесплатный план: 5000 писем/месяц
- Сайт: https://www.mailgun.com/
- Документация: https://documentation.mailgun.com/

**Вариант C: Resend (для современных приложений)**
- Бесплатный план: 100 писем/день
- Сайт: https://resend.com/
- Документация: https://resend.com/docs

#### 2. Получить API ключ

После регистрации в выбранном сервисе:
1. Получите API ключ
2. Добавьте его в переменные окружения:
   ```
   EMAIL_SERVICE_PROVIDER=sendgrid  # или mailgun, resend
   EMAIL_API_KEY=your_api_key_here
   EMAIL_FROM_ADDRESS=noreply@surgical-journal.manus.space
   ```

#### 3. Создать таблицу подписчиков

Добавьте в `drizzle/schema.ts`:
```typescript
export const newsletterSubscribers = mysqlTable("newsletter_subscribers", {
  id: int("id").autoincrement().primaryKey(),
  email: varchar("email", { length: 320 }).notNull().unique(),
  status: mysqlEnum("status", ["pending", "confirmed", "unsubscribed"]).default("pending"),
  confirmedAt: timestamp("confirmedAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});
```

Затем запустите:
```bash
pnpm db:push
```

#### 4. Обновить процедуру подписки

В `server/routers.ts` замените TODO:
```typescript
newsletter: router({
  subscribe: publicProcedure
    .input(z.object({ email: z.string().email() }))
    .mutation(async ({ input }) => {
      // Сохранить email в БД
      await db.insert(newsletterSubscribers).values({
        email: input.email,
        status: "pending",
      });
      
      // Отправить письмо подтверждения
      await sendConfirmationEmail(input.email);
      
      return { success: true };
    }),
}),
```

#### 5. Создать email шаблоны

Создайте файл `server/email-templates.ts`:
```typescript
export const confirmationEmailTemplate = (confirmUrl: string) => `
  <h1>Подтвердите подписку</h1>
  <p>Спасибо за подписку на SSVproff Surgical Journal!</p>
  <a href="${confirmUrl}">Подтвердить подписку</a>
`;

export const newArticleEmailTemplate = (article: Article) => `
  <h1>${article.title}</h1>
  <p>${article.excerpt}</p>
  <a href="https://surgical-journal.manus.space/articles/${article.slug}">
    Читать статью
  </a>
`;
```

---

## 📊 Google Analytics

### Что реализовано:
- ✅ Hook `useGoogleAnalytics` для отслеживания событий
- ✅ Функции для отслеживания просмотров статей, поиска, комментариев

### Что нужно сделать:

#### 1. Создать Google Analytics аккаунт

1. Перейдите на https://analytics.google.com/
2. Нажмите "Начать"
3. Создайте новое свойство для вашего сайта
4. Получите **Measurement ID** (формат: G-XXXXXXXXXX)

#### 2. Добавить Measurement ID в переменные окружения

```
VITE_GA_MEASUREMENT_ID=G-XXXXXXXXXX
```

#### 3. Добавить Google Analytics скрипт в HTML

В `client/index.html` добавьте перед `</head>`:
```html
<!-- Google Analytics -->
<script async src="https://www.googletagmanager.com/gtag/js?id=G-XXXXXXXXXX"></script>
<script>
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('js', new Date());
  gtag('config', 'G-XXXXXXXXXX');
</script>
```

#### 4. Использовать hook в компонентах

```typescript
import { useGoogleAnalytics } from '@/hooks/useGoogleAnalytics';

export default function ArticleDetail() {
  const { trackArticleView, trackCommentSubmit } = useGoogleAnalytics();
  
  useEffect(() => {
    trackArticleView(article.id, article.title);
  }, [article.id]);
  
  return (
    // ...
  );
}
```

#### 5. Настроить события в Google Analytics

1. Перейдите в Google Analytics → Events
2. Создайте пользовательские события:
   - `view_article` - просмотр статьи
   - `search` - поиск
   - `filter_category` - фильтрация по категориям
   - `submit_comment` - отправка комментария
   - `share` - социальный обмен
   - `subscribe_newsletter` - подписка на рассылку

#### 6. Создать дашборды

1. В Google Analytics создайте новый дашборд
2. Добавьте карточки для:
   - Количество просмотров статей
   - Популярные статьи
   - Источники трафика
   - Поведение пользователей
   - Конверсия подписок

---

## 🤖 Telegram Уведомления

### Что реализовано:
- ✅ Функции для отправки уведомлений в Telegram
- ✅ Уведомления о новых статьях
- ✅ Уведомления о новых комментариях
- ✅ Уведомления для администраторов
- ✅ Ежедневная статистика
- ✅ Уведомления об ошибках

### Что нужно сделать:

#### 1. Создать Telegram бота

1. Откройте Telegram и найдите **@BotFather**
2. Отправьте команду `/newbot`
3. Следуйте инструкциям:
   - Введите имя бота (например: SSVproff Journal Bot)
   - Введите username (должен заканчиваться на `_bot`)
4. Получите **Bot Token** (формат: 123456:ABC-DEF1234ghIkl-zyx57W2v1u123ew11)

#### 2. Получить Chat ID

1. Добавьте бота в Telegram (найдите по username)
2. Отправьте боту сообщение: `/start`
3. Откройте в браузере: `https://api.telegram.org/bot<YOUR_BOT_TOKEN>/getUpdates`
4. Найдите `chat.id` в ответе - это ваш **Chat ID**

#### 3. Добавить переменные окружения

```
TELEGRAM_BOT_TOKEN=123456:ABC-DEF1234ghIkl-zyx57W2v1u123ew11
TELEGRAM_CHAT_ID=123456789
```

#### 4. Использовать в коде

В `server/routers.ts` при публикации статьи:
```typescript
import { notifyNewArticle } from './telegram';

articles: router({
  publish: protectedProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ input }) => {
      const article = await publishArticle(input.id);
      
      // Отправить уведомление в Telegram
      await notifyNewArticle(article, ctx.user.name);
      
      return article;
    }),
}),
```

При создании комментария:
```typescript
import { notifyNewComment } from './telegram';

comments: router({
  create: protectedProcedure
    .input(z.object({ articleId: z.number(), content: z.string() }))
    .mutation(async ({ ctx, input }) => {
      const comment = await createComment({...});
      const article = await getArticleById(input.articleId);
      
      // Отправить уведомление в Telegram
      await notifyNewComment(comment, article.title, ctx.user.name);
      
      return comment;
    }),
}),
```

#### 5. Настроить ежедневную статистику

Создайте файл `server/jobs/daily-stats.ts`:
```typescript
import { notifyDailyStats } from '../telegram';
import { getDb } from '../db';

export async function sendDailyStats() {
  const db = await getDb();
  
  const stats = {
    articlesPublished: await getArticlesPublishedToday(db),
    commentsReceived: await getCommentsReceivedToday(db),
    newSubscribers: await getNewSubscribersToday(db),
    pageViews: await getPageViewsToday(db),
  };
  
  await notifyDailyStats(stats);
}
```

Затем запланируйте его с помощью cron:
```typescript
// В server/_core/index.ts
import cron from 'node-cron';
import { sendDailyStats } from '../jobs/daily-stats';

// Запускать каждый день в 9:00 утра
cron.schedule('0 9 * * *', sendDailyStats);
```

---

## 🎨 Цветовая схема

### Текущая схема: Medical Professional (Blue & Teal)

**Светлая тема:**
- Primary: Professional Blue (`oklch(0.55 0.15 260)`)
- Secondary: Teal/Cyan (`oklch(0.60 0.12 180)`)
- Background: White (`oklch(0.99 0.001 0)`)
- Foreground: Dark Blue (`oklch(0.20 0.01 260)`)

**Темная тема:**
- Primary: Bright Blue (`oklch(0.65 0.14 260)`)
- Secondary: Bright Teal (`oklch(0.65 0.12 180)`)
- Background: Dark Navy (`oklch(0.12 0.005 260)`)
- Foreground: Light Gray (`oklch(0.90 0.005 260)`)

### Как изменить цветовую схему:

1. Отредактируйте `client/src/index.css`
2. Измените значения в `:root` и `.dark` селекторах
3. Используйте OKLCH формат для лучшей перцептивной однородности

Примеры других профессиональных схем:
- **Green Medical**: Primary `oklch(0.50 0.12 140)`, Secondary `oklch(0.60 0.10 160)`
- **Purple Academic**: Primary `oklch(0.50 0.15 300)`, Secondary `oklch(0.60 0.12 280)`
- **Red Emergency**: Primary `oklch(0.55 0.18 30)`, Secondary `oklch(0.60 0.14 50)`

---

## 📱 Мобильная оптимизация

### Что реализовано:
- ✅ Responsive дизайн с Tailwind CSS
- ✅ Mobile-first подход
- ✅ Оптимизированные мета-теги
- ✅ Google Fonts для улучшенной типографики

### Что нужно проверить:

1. **Тестирование на мобильных устройствах:**
   - Chrome DevTools (F12 → Toggle device toolbar)
   - iOS Safari (если есть Mac)
   - Android Chrome

2. **Критические точки разрыва (Breakpoints):**
   - sm: 640px
   - md: 768px
   - lg: 1024px
   - xl: 1280px
   - 2xl: 1536px

3. **Оптимизация производительности:**
   - Сжатие изображений (WebP формат)
   - Lazy loading для изображений
   - Минификация CSS/JS
   - Кэширование браузера

---

## 🔐 Безопасность при интеграциях

### Защита API ключей:
- ✅ Никогда не коммитьте `.env` файлы
- ✅ Используйте переменные окружения
- ✅ Ограничивайте права доступа токенов
- ✅ Регулярно ротируйте ключи

### Защита данных пользователей:
- ✅ Используйте HTTPS для всех запросов
- ✅ Валидируйте входные данные
- ✅ Санитизируйте HTML контент
- ✅ Используйте CSRF токены для форм

---

## 📞 Поддержка и ресурсы

| Сервис | Документация | Статус |
|--------|-------------|--------|
| SendGrid | https://docs.sendgrid.com/ | ✅ Готово |
| Google Analytics | https://support.google.com/analytics | ✅ Готово |
| Telegram Bot API | https://core.telegram.org/bots/api | ✅ Готово |
| Mailgun | https://documentation.mailgun.com/ | 📝 Альтернатива |
| Resend | https://resend.com/docs | 📝 Альтернатива |

---

**Версия**: 1.0  
**Дата обновления**: 5 декабря 2025 г.
