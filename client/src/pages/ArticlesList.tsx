import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2, Search } from "lucide-react";
import { useState } from "react";
import { Input } from "@/components/ui/input";

export default function ArticlesList() {
  const [searchQuery, setSearchQuery] = useState("");
  const [page, setPage] = useState(0);
  const pageSize = 10;

  const { data: articles, isLoading: articlesLoading } = trpc.articles.list.useQuery({
    limit: pageSize,
    offset: page * pageSize,
  });

  const { data: searchResults, isLoading: searchLoading } = trpc.articles.search.useQuery(
    { query: searchQuery, limit: pageSize, offset: 0 },
    { enabled: searchQuery.length > 0 }
  );

  const displayArticles = searchQuery ? searchResults : articles;
  const isLoading = searchQuery ? searchLoading : articlesLoading;

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(e.target.value);
    setPage(0);
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-4xl font-bold mb-4">Хирургический журнал SSVproff</h1>
        <p className="text-lg text-muted-foreground mb-6">
          Профессиональные публикации и исследования в области хирургии
        </p>

        {/* Search Bar */}
        <div className="relative mb-6">
          <Search className="absolute left-3 top-3 h-5 w-5 text-muted-foreground" />
          <Input
            placeholder="Поиск статей..."
            value={searchQuery}
            onChange={handleSearch}
            className="pl-10"
          />
        </div>
      </div>

      {/* Loading State */}
      {isLoading && (
        <div className="flex justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      )}

      {/* Articles Grid */}
      {!isLoading && displayArticles && displayArticles.length > 0 && (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 mb-8">
          {displayArticles.map((article) => (
            <Card key={article.id} className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <CardTitle className="line-clamp-2">{article.title}</CardTitle>
                <CardDescription>
                  {article.publishedAt
                    ? new Date(article.publishedAt).toLocaleDateString("ru-RU", {
                        year: "numeric",
                        month: "long",
                        day: "numeric",
                      })
                    : "Черновик"}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground line-clamp-3 mb-4">
                  {article.excerpt || article.content.substring(0, 150)}...
                </p>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-muted-foreground">
                    Просмотров: {article.viewCount}
                  </span>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      window.location.href = `/article/${article.slug}`;
                    }}
                  >
                    Читать
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Empty State */}
      {!isLoading && (!displayArticles || displayArticles.length === 0) && (
        <div className="text-center py-12">
          <p className="text-lg text-muted-foreground">
            {searchQuery ? "Статьи не найдены" : "Статьи еще не опубликованы"}
          </p>
        </div>
      )}

      {/* Pagination */}
      {!searchQuery && displayArticles && displayArticles.length > 0 && (
        <div className="flex justify-center gap-4 mt-8">
          <Button
            variant="outline"
            onClick={() => setPage(Math.max(0, page - 1))}
            disabled={page === 0}
          >
            Предыдущая
          </Button>
          <span className="flex items-center px-4">Страница {page + 1}</span>
          <Button
            variant="outline"
            onClick={() => setPage(page + 1)}
            disabled={!displayArticles || displayArticles.length < pageSize}
          >
            Следующая
          </Button>
        </div>
      )}
    </div>
  );
}
