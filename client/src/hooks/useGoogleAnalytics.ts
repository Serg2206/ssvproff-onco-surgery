/**
 * Google Analytics Integration Hook
 * Provides utilities for tracking page views and custom events
 */

export function useGoogleAnalytics() {
  /**
   * Track a page view
   */
  const trackPageView = (pagePath: string, pageTitle: string) => {
    if (typeof window !== 'undefined' && window.gtag) {
      window.gtag('config', import.meta.env.VITE_GA_MEASUREMENT_ID, {
        page_path: pagePath,
        page_title: pageTitle,
      });
    }
  };

  /**
   * Track a custom event
   */
  const trackEvent = (
    eventName: string,
    eventParams?: Record<string, string | number | boolean>
  ) => {
    if (typeof window !== 'undefined' && window.gtag) {
      window.gtag('event', eventName, eventParams);
    }
  };

  /**
   * Track article view
   */
  const trackArticleView = (articleId: number, articleTitle: string) => {
    trackEvent('view_article', {
      article_id: articleId,
      article_title: articleTitle,
    });
  };

  /**
   * Track article search
   */
  const trackSearch = (searchQuery: string, resultsCount: number) => {
    trackEvent('search', {
      search_term: searchQuery,
      results_count: resultsCount,
    });
  };

  /**
   * Track category filter
   */
  const trackCategoryFilter = (categoryName: string) => {
    trackEvent('filter_category', {
      category_name: categoryName,
    });
  };

  /**
   * Track comment submission
   */
  const trackCommentSubmit = (articleId: number) => {
    trackEvent('submit_comment', {
      article_id: articleId,
    });
  };

  /**
   * Track social share
   */
  const trackSocialShare = (platform: string, articleId: number) => {
    trackEvent('share', {
      method: platform,
      article_id: articleId,
    });
  };

  /**
   * Track newsletter subscription
   */
  const trackNewsletterSubscribe = (email: string) => {
    trackEvent('subscribe_newsletter', {
      email: email,
    });
  };

  return {
    trackPageView,
    trackEvent,
    trackArticleView,
    trackSearch,
    trackCategoryFilter,
    trackCommentSubmit,
    trackSocialShare,
    trackNewsletterSubscribe,
  };
}

// Declare gtag for TypeScript
declare global {
  interface Window {
    gtag: (command: string, id: string, config: any) => void;
  }
}
