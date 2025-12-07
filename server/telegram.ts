/**
 * Telegram Bot Integration
 * Sends notifications to Telegram when new articles are published or comments are made
 */

import { Article, Comment } from "../drizzle/schema";

const TELEGRAM_BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN;
const TELEGRAM_CHAT_ID = process.env.TELEGRAM_CHAT_ID;
const TELEGRAM_API_URL = "https://api.telegram.org";

interface TelegramMessage {
  chat_id: string;
  text: string;
  parse_mode: "HTML" | "Markdown";
  disable_web_page_preview?: boolean;
}

/**
 * Send a message to Telegram
 */
async function sendTelegramMessage(message: TelegramMessage): Promise<boolean> {
  if (!TELEGRAM_BOT_TOKEN || !TELEGRAM_CHAT_ID) {
    console.warn("[Telegram] Bot token or chat ID not configured");
    return false;
  }

  try {
    const response = await fetch(
      `${TELEGRAM_API_URL}/bot${TELEGRAM_BOT_TOKEN}/sendMessage`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...message,
          chat_id: TELEGRAM_CHAT_ID,
        }),
      }
    );

    if (!response.ok) {
      console.error("[Telegram] Failed to send message:", response.statusText);
      return false;
    }

    return true;
  } catch (error) {
    console.error("[Telegram] Error sending message:", error);
    return false;
  }
}

/**
 * Notify about new published article
 */
export async function notifyNewArticle(article: Article, authorName: string) {
  const message: TelegramMessage = {
    chat_id: TELEGRAM_CHAT_ID!,
    text: `
<b>📰 Новая статья опубликована</b>

<b>${article.title}</b>

<i>Автор:</i> ${authorName}
<i>Дата:</i> ${new Date(article.publishedAt || new Date()).toLocaleDateString("ru-RU")}

${article.excerpt ? `<i>Описание:</i> ${article.excerpt}` : ""}

<a href="https://surgical-journal.manus.space/articles/${article.slug}">Читать статью →</a>
    `.trim(),
    parse_mode: "HTML",
  };

  return sendTelegramMessage(message);
}

/**
 * Notify about new comment (admin notification)
 */
export async function notifyNewComment(
  comment: Comment,
  articleTitle: string,
  authorName: string
) {
  const message: TelegramMessage = {
    chat_id: TELEGRAM_CHAT_ID!,
    text: `
<b>💬 Новый комментарий</b>

<b>Статья:</b> ${articleTitle}
<b>Автор:</b> ${authorName}

<i>Комментарий:</i>
${comment.content}

<a href="https://surgical-journal.manus.space/articles/${articleTitle}#comments">Модерировать →</a>
    `.trim(),
    parse_mode: "HTML",
  };

  return sendTelegramMessage(message);
}

/**
 * Notify about pending comments (admin notification)
 */
export async function notifyPendingComments(count: number) {
  const message: TelegramMessage = {
    chat_id: TELEGRAM_CHAT_ID!,
    text: `
<b>⏳ Ожидающие модерации комментарии</b>

У вас есть <b>${count}</b> комментариев, ожидающих модерации.

<a href="https://surgical-journal.manus.space/admin/comments">Перейти в панель модерации →</a>
    `.trim(),
    parse_mode: "HTML",
  };

  return sendTelegramMessage(message);
}

/**
 * Notify about daily statistics (admin notification)
 */
export async function notifyDailyStats(stats: {
  articlesPublished: number;
  commentsReceived: number;
  newSubscribers: number;
  pageViews: number;
}) {
  const message: TelegramMessage = {
    chat_id: TELEGRAM_CHAT_ID!,
    text: `
<b>📊 Ежедневная статистика</b>

📝 Опубликовано статей: ${stats.articlesPublished}
💬 Получено комментариев: ${stats.commentsReceived}
👥 Новых подписчиков: ${stats.newSubscribers}
👁️ Просмотров: ${stats.pageViews}
    `.trim(),
    parse_mode: "HTML",
  };

  return sendTelegramMessage(message);
}

/**
 * Notify about system errors (admin notification)
 */
export async function notifyError(error: Error, context: string) {
  const message: TelegramMessage = {
    chat_id: TELEGRAM_CHAT_ID!,
    text: `
<b>⚠️ Ошибка системы</b>

<b>Контекст:</b> ${context}
<b>Ошибка:</b> ${error.message}

<i>Время:</i> ${new Date().toLocaleString("ru-RU")}
    `.trim(),
    parse_mode: "HTML",
  };

  return sendTelegramMessage(message);
}
