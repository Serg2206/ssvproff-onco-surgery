import { useEffect } from "react";

declare global {
  interface Window {
    FB: any;
  }
}

export function useFacebook() {
  useEffect(() => {
    // Initialize Facebook SDK
    if (window.FB) {
      window.FB.XFBML.parse();
    }
  }, []);

  const shareOnFacebook = (url: string, title: string, description: string) => {
    if (window.FB) {
      window.FB.ui(
        {
          method: "share",
          href: url,
          hashtag: "#SSVproff #Хирургия",
          quote: `${title} - ${description}`,
          display: "popup",
        },
        function (response: any) {
          console.log("Share response:", response);
        }
      );
    } else {
      // Fallback: open Facebook share dialog
      window.open(
        `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`,
        "_blank"
      );
    }
  };

  const shareToFacebookPage = async (
    pageId: string,
    message: string,
    link: string,
    accessToken: string
  ) => {
    try {
      const response = await fetch(
        `https://graph.facebook.com/v18.0/${pageId}/feed`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            message,
            link,
            access_token: accessToken,
          }),
        }
      );

      if (!response.ok) {
        throw new Error("Failed to post to Facebook page");
      }

      return await response.json();
    } catch (error) {
      console.error("Error posting to Facebook page:", error);
      throw error;
    }
  };

  return {
    shareOnFacebook,
    shareToFacebookPage,
  };
}
