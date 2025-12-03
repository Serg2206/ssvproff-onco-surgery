/**
 * Facebook Integration Helper
 * Handles posting to Facebook page and managing social sharing
 */

interface FacebookPostOptions {
  message: string;
  link: string;
  picture?: string;
  description?: string;
  caption?: string;
}

/**
 * Post an article to a Facebook page
 * Requires: Facebook Page ID and a valid Page Access Token
 */
export async function postToFacebookPage(
  pageId: string,
  accessToken: string,
  options: FacebookPostOptions
): Promise<{ id: string; success: boolean }> {
  try {
    const url = `https://graph.facebook.com/v18.0/${pageId}/feed`;

    const body = {
      message: options.message,
      link: options.link,
      ...(options.picture && { picture: options.picture }),
      ...(options.description && { description: options.description }),
      ...(options.caption && { caption: options.caption }),
      access_token: accessToken,
    };

    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    });

    if (!response.ok) {
      const error = await response.json();
      console.error("Facebook API Error:", error);
      throw new Error(`Facebook API error: ${error.error?.message || "Unknown error"}`);
    }

    const data = await response.json();
    return {
      id: data.id,
      success: true,
    };
  } catch (error) {
    console.error("Error posting to Facebook:", error);
    throw error;
  }
}

/**
 * Get Facebook page info
 */
export async function getFacebookPageInfo(
  pageId: string,
  accessToken: string
): Promise<any> {
  try {
    const url = `https://graph.facebook.com/v18.0/${pageId}?fields=id,name,picture,fan_count,about&access_token=${accessToken}`;

    const response = await fetch(url);

    if (!response.ok) {
      throw new Error("Failed to fetch Facebook page info");
    }

    return await response.json();
  } catch (error) {
    console.error("Error fetching Facebook page info:", error);
    throw error;
  }
}

/**
 * Generate Open Graph meta tags for an article
 */
export function generateOpenGraphTags(
  article: {
    title: string;
    slug: string;
    excerpt?: string | null;
    content?: string | null;
    publishedAt?: Date | null;
  },
  baseUrl: string
): Record<string, string> {
  return {
    "og:type": "article",
    "og:title": article.title,
    "og:description": article.excerpt || article.content?.substring(0, 160) || "",
    "og:url": `${baseUrl}/article/${article.slug}`,
    "og:image": `${baseUrl}/og-image.png`,
    "og:site_name": "SSVproff Surgical Journal",
    "article:published_time": article.publishedAt?.toISOString() || new Date().toISOString(),
    "article:author": "SSVproff",
    "article:section": "Surgery",
  };
}

/**
 * Create a shareable link for an article
 */
export function createShareableLink(
  articleSlug: string,
  baseUrl: string,
  platform: "facebook" | "twitter" | "linkedin" = "facebook"
): string {
  const articleUrl = `${baseUrl}/article/${articleSlug}`;

  switch (platform) {
    case "facebook":
      return `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(articleUrl)}`;
    case "twitter":
      return `https://twitter.com/intent/tweet?url=${encodeURIComponent(articleUrl)}&text=Check%20out%20this%20article%20on%20SSVproff`;
    case "linkedin":
      return `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(articleUrl)}`;
    default:
      return articleUrl;
  }
}
