import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2, ArrowLeft, Share2, MessageCircle, Facebook } from "lucide-react";
import { useParams } from "wouter";
import { useState } from "react";
import { Textarea } from "@/components/ui/textarea";
import { Streamdown } from "streamdown";
import { useAuth } from "@/_core/hooks/useAuth";
import { useFacebook } from "@/hooks/useFacebook";

function ShareButtons({ article }: { article: any }) {
  const { shareOnFacebook } = useFacebook();

  const handleShare = () => {
    const url = window.location.href;
    const title = article.title;
    const description = article.excerpt || article.content.substring(0, 100);

    shareOnFacebook(url, title, description);
  };

  return (
    <div className="flex gap-4 py-6 border-t border-b flex-wrap">
      <Button
        variant="outline"
        size="sm"
        onClick={handleShare}
        className="flex items-center gap-2"
      >
        <Facebook className="h-4 w-4" />
        Facebook
      </Button>
      <Button
        variant="outline"
        size="sm"
        onClick={() => {
          const url = window.location.href;
          if (navigator.share) {
            navigator.share({ title: article.title, url });
          } else {
            window.open(
              `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`,
              "_blank"
            );
          }
        }}
      >
        <Share2 className="mr-2 h-4 w-4" />
        Поделиться
      </Button>
    </div>
  );
}

export default function ArticleDetail() {
  const { slug } = useParams<{ slug: string }>();
  const { user } = useAuth();
  const [commentText, setCommentText] = useState("");
  const [showCommentForm, setShowCommentForm] = useState(false);

  const { data: article, isLoading: articleLoading } = trpc.articles.getBySlug.useQuery({
    slug: slug || "",
  });

  const { data: comments } = trpc.comments.getByArticle.useQuery(
    { articleId: article?.id || 0 },
    { enabled: !!article?.id }
  );

  const createCommentMutation = trpc.comments.create.useMutation({
    onSuccess: () => {
      setCommentText("");
      setShowCommentForm(false);
    },
  });

  const handleSubmitComment = async () => {
    if (!article || !commentText.trim()) return;

    await createCommentMutation.mutate({
      articleId: article.id,
      content: commentText,
    });
  };

  if (articleLoading) {
    return (
      <div className="flex justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!article) {
    return (
      <div className="container mx-auto px-4 py-8">
        <Button
          variant="ghost"
          onClick={() => (window.location.href = "/articles")}
          className="mb-4"
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Вернуться к статьям
        </Button>
        <div className="text-center py-12">
          <p className="text-lg text-muted-foreground">Статья не найдена</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      {/* Header */}
      <Button
        variant="ghost"
        onClick={() => (window.location.href = "/articles")}
        className="mb-4"
      >
        <ArrowLeft className="mr-2 h-4 w-4" />
        Вернуться к статьям
      </Button>

      <article className="mb-8">
        <header className="mb-6">
          <h1 className="text-4xl font-bold mb-4">{article.title}</h1>
          <div className="flex flex-wrap gap-4 text-sm text-muted-foreground mb-4">
            <span>
              {article.publishedAt
                ? new Date(article.publishedAt).toLocaleDateString("ru-RU", {
                    year: "numeric",
                    month: "long",
                    day: "numeric",
                  })
                : "Черновик"}
            </span>
            <span>•</span>
            <span>Просмотров: {article.viewCount}</span>
          </div>
          {article.excerpt && (
            <p className="text-lg text-muted-foreground italic">{article.excerpt}</p>
          )}
        </header>

        {/* Content */}
        <div className="prose prose-sm max-w-none mb-8">
          <Streamdown>{article.content}</Streamdown>
        </div>

        {/* Share Buttons */}
        <ShareButtons article={article} />
      </article>

      {/* Comments Section */}
      <section className="mb-8">
        <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
          <MessageCircle className="h-6 w-6" />
          Комментарии ({comments?.length || 0})
        </h2>

        {/* Comment Form */}
        {user ? (
          <Card className="mb-6">
            <CardHeader>
              <CardTitle className="text-lg">Добавить комментарий</CardTitle>
            </CardHeader>
            <CardContent>
              {!showCommentForm ? (
                <Button onClick={() => setShowCommentForm(true)} variant="outline" className="w-full">
                  Написать комментарий...
                </Button>
              ) : (
                <div className="space-y-4">
                  <Textarea
                    placeholder="Ваш комментарий..."
                    value={commentText}
                    onChange={(e) => setCommentText(e.target.value)}
                    rows={4}
                  />
                  <div className="flex gap-2">
                    <Button
                      onClick={handleSubmitComment}
                      disabled={!commentText.trim() || createCommentMutation.isPending}
                    >
                      {createCommentMutation.isPending ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          Отправка...
                        </>
                      ) : (
                        "Отправить"
                      )}
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => {
                        setShowCommentForm(false);
                        setCommentText("");
                      }}
                    >
                      Отмена
                    </Button>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        ) : (
          <Card className="mb-6 bg-muted">
            <CardContent className="pt-6">
              <p className="text-muted-foreground">
                <Button variant="link" className="p-0 h-auto" onClick={() => window.location.href = "/login"}>
                  Войдите
                </Button>
                {" "}чтобы оставить комментарий
              </p>
            </CardContent>
          </Card>
        )}

        {/* Comments List */}
        {comments && comments.length > 0 ? (
          <div className="space-y-4">
            {comments.map((comment) => (
              <Card key={comment.id}>
                <CardContent className="pt-6">
                  <p className="text-sm text-muted-foreground mb-2">
                    {new Date(comment.createdAt).toLocaleDateString("ru-RU")}
                  </p>
                  <p>{comment.content}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <p className="text-muted-foreground text-center py-8">Комментариев еще нет</p>
        )}
      </section>
    </div>
  );
}
