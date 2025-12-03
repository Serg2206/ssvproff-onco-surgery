import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Stethoscope, BookOpen, Users, TrendingUp } from "lucide-react";
import { getLoginUrl } from "@/const";

export default function Home() {
  const { user, isAuthenticated } = useAuth();

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-b from-slate-50 to-white">
      {/* Navigation */}
      <nav className="border-b bg-white sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <Stethoscope className="h-8 w-8 text-blue-600" />
            <h1 className="text-2xl font-bold text-slate-900">SSVproff</h1>
          </div>
          <div className="flex gap-4">
            <Button variant="ghost" onClick={() => (window.location.href = "/articles")}>
              Статьи
            </Button>
            {isAuthenticated ? (
              <Button variant="outline" onClick={() => (window.location.href = "/profile")}>
                Профиль
              </Button>
            ) : (
              <Button onClick={() => (window.location.href = getLoginUrl())}>
                Войти
              </Button>
            )}
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="container mx-auto px-4 py-20 text-center">
        <h2 className="text-5xl font-bold mb-6 text-slate-900">
          Профессиональный хирургический журнал
        </h2>
        <p className="text-xl text-slate-600 mb-8 max-w-2xl mx-auto">
          Платформа для обмена знаниями, исследованиями и лучшими практиками в области хирургии
        </p>
        <div className="flex gap-4 justify-center">
          <Button size="lg" onClick={() => (window.location.href = "/articles")}>
            Читать статьи
          </Button>
          {isAuthenticated && (
            <Button size="lg" variant="outline" onClick={() => (window.location.href = "/submit-article")}>
              Опубликовать статью
            </Button>
          )}
        </div>
      </section>

      {/* Features Section */}
      <section className="bg-slate-50 py-16">
        <div className="container mx-auto px-4">
          <h3 className="text-3xl font-bold text-center mb-12 text-slate-900">Возможности</h3>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card>
              <CardHeader>
                <BookOpen className="h-8 w-8 text-blue-600 mb-2" />
                <CardTitle>Статьи</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-slate-600">
                  Доступ к профессиональным публикациям и исследованиям
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <Users className="h-8 w-8 text-blue-600 mb-2" />
                <CardTitle>Сообщество</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-slate-600">
                  Взаимодействие с коллегами и обмен опытом
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <TrendingUp className="h-8 w-8 text-blue-600 mb-2" />
                <CardTitle>Тренды</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-slate-600">
                  Следите за последними тенденциями в хирургии
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <Stethoscope className="h-8 w-8 text-blue-600 mb-2" />
                <CardTitle>Экспертиза</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-slate-600">
                  Материалы от ведущих специалистов отрасли
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Latest Articles Section */}
      <section className="container mx-auto px-4 py-16">
        <h3 className="text-3xl font-bold mb-8 text-slate-900">Последние публикации</h3>
        <div className="grid md:grid-cols-3 gap-6 mb-8">
          {[1, 2, 3].map((i) => (
            <Card key={i} className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <CardTitle className="line-clamp-2">
                  Инновационные методы в хирургии #{i}
                </CardTitle>
                <CardDescription>
                  {new Date().toLocaleDateString("ru-RU", {
                    year: "numeric",
                    month: "long",
                    day: "numeric",
                  })}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-slate-600 line-clamp-3 mb-4">
                  Исследование новых подходов и технологий в современной хирургии...
                </p>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => (window.location.href = "/articles")}
                >
                  Читать
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
        <div className="text-center">
          <Button
            variant="outline"
            size="lg"
            onClick={() => (window.location.href = "/articles")}
          >
            Все статьи
          </Button>
        </div>
      </section>

      {/* CTA Section */}
      <section className="bg-blue-600 text-white py-16">
        <div className="container mx-auto px-4 text-center">
          <h3 className="text-3xl font-bold mb-4">Станьте частью сообщества</h3>
          <p className="text-lg mb-8 opacity-90">
            Делитесь своими знаниями и опытом с профессионалами
          </p>
          {!isAuthenticated ? (
            <Button
              size="lg"
              variant="secondary"
              onClick={() => (window.location.href = getLoginUrl())}
            >
              Присоединиться
            </Button>
          ) : (
            <Button
              size="lg"
              variant="secondary"
              onClick={() => (window.location.href = "/submit-article")}
            >
              Опубликовать статью
            </Button>
          )}
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-900 text-white py-8">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-4 gap-8 mb-8">
            <div>
              <h4 className="font-bold mb-4 flex items-center gap-2">
                <Stethoscope className="h-5 w-5" />
                SSVproff
              </h4>
              <p className="text-sm text-slate-400">
                Профессиональный хирургический журнал
              </p>
            </div>
            <div>
              <h5 className="font-bold mb-4">Навигация</h5>
              <ul className="space-y-2 text-sm text-slate-400">
                <li>
                  <a href="/articles" className="hover:text-white transition">
                    Статьи
                  </a>
                </li>
                <li>
                  <a href="/categories" className="hover:text-white transition">
                    Категории
                  </a>
                </li>
              </ul>
            </div>
            <div>
              <h5 className="font-bold mb-4">Ресурсы</h5>
              <ul className="space-y-2 text-sm text-slate-400">
                <li>
                  <a href="#" className="hover:text-white transition">
                    О журнале
                  </a>
                </li>
                <li>
                  <a href="#" className="hover:text-white transition">
                    Контакты
                  </a>
                </li>
              </ul>
            </div>
            <div>
              <h5 className="font-bold mb-4">Социальные сети</h5>
              <ul className="space-y-2 text-sm text-slate-400">
                <li>
                  <a
                    href="https://facebook.com/SSVproff"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-white transition"
                  >
                    Facebook
                  </a>
                </li>
              </ul>
            </div>
          </div>
          <div className="border-t border-slate-800 pt-8 text-center text-sm text-slate-400">
            <p>&copy; 2024 SSVproff Surgical Journal. Все права защищены.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
