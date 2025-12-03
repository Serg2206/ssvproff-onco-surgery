import { useEffect } from "react";

interface FacebookPageFeedProps {
  pageId?: string;
  width?: number;
  height?: number;
  showFacebook?: boolean;
  showPosts?: boolean;
  showCover?: boolean;
}

export function FacebookPageFeed({
  pageId = "SSVproff",
  width = 500,
  height = 500,
  showFacebook = true,
  showPosts = true,
  showCover = true,
}: FacebookPageFeedProps) {
  useEffect(() => {
    // Parse Facebook plugins after component mounts
    if (window.FB) {
      window.FB.XFBML.parse();
    }
  }, []);

  return (
    <div className="facebook-page-feed">
      <iframe
        src={`https://www.facebook.com/plugins/page.php?href=https%3A%2F%2Fwww.facebook.com%2F${pageId}&tabs=timeline&width=${width}&height=${height}&small_header=${!showCover}&adapt_container_width=true&hide_cover=${!showCover}&show_facepile=${showFacebook}&appId=YOUR_APP_ID`}
        width={width}
        height={height}
        style={{ border: "none", overflow: "hidden" }}
        scrolling="no"
        frameBorder="0"
        allowFullScreen={true}
        allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share"
      ></iframe>
    </div>
  );
}

export function FacebookShareButton({
  url,
  quote,
  hashtag,
}: {
  url: string;
  quote?: string;
  hashtag?: string;
}) {
  useEffect(() => {
    if (window.FB) {
      window.FB.XFBML.parse();
    }
  }, []);

  return (
    <div
      className="fb-share-button"
      data-href={url}
      data-layout="button_count"
      data-size="large"
      data-quote={quote}
      data-hashtag={hashtag}
    ></div>
  );
}

export function FacebookLikeButton({ url }: { url: string }) {
  useEffect(() => {
    if (window.FB) {
      window.FB.XFBML.parse();
    }
  }, []);

  return (
    <div
      className="fb-like"
      data-href={url}
      data-width=""
      data-layout="button_count"
      data-action="like"
      data-size="large"
      data-share="true"
    ></div>
  );
}

export function FacebookComments({ url }: { url: string }) {
  useEffect(() => {
    if (window.FB) {
      window.FB.XFBML.parse();
    }
  }, []);

  return (
    <div
      className="fb-comments"
      data-href={url}
      data-width="100%"
      data-numposts="5"
    ></div>
  );
}
