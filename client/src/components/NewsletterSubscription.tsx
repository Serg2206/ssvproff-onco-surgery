import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { toast } from 'sonner';
import { Mail, CheckCircle } from 'lucide-react';
import { trpc } from '@/lib/trpc';

/**
 * Newsletter Subscription Component
 * Allows users to subscribe to email updates
 */
export default function NewsletterSubscription() {
  const [email, setEmail] = useState('');
  const [isSubscribed, setIsSubscribed] = useState(false);
  const subscriptionMutation = trpc.newsletter.subscribe.useMutation();

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!email || !email.includes('@')) {
      toast.error('Пожалуйста, введите корректный email адрес');
      return;
    }

    try {
      await subscriptionMutation.mutateAsync({ email });
      setIsSubscribed(true);
      setEmail('');
      toast.success('Спасибо за подписку! Проверьте вашу почту.');
    } catch (error) {
      toast.error('Ошибка при подписке. Попробуйте позже.');
      console.error('Newsletter subscription error:', error);
    }
  };

  if (isSubscribed) {
    return (
      <div className="bg-accent/10 border border-accent rounded-lg p-6 text-center">
        <CheckCircle className="w-12 h-12 text-accent mx-auto mb-3" />
        <h3 className="text-lg font-semibold text-foreground mb-2">
          Спасибо за подписку!
        </h3>
        <p className="text-muted-foreground">
          Вы будете получать обновления о новых статьях на вашу почту
        </p>
      </div>
    );
  }

  return (
    <div className="bg-gradient-to-r from-primary/5 to-accent/5 border border-primary/20 rounded-lg p-6">
      <div className="flex items-start gap-4">
        <Mail className="w-6 h-6 text-primary mt-1 flex-shrink-0" />
        <div className="flex-1">
          <h3 className="text-lg font-semibold text-foreground mb-2">
            Подпишитесь на рассылку
          </h3>
          <p className="text-muted-foreground mb-4">
            Получайте уведомления о новых статьях и исследованиях прямо на вашу почту
          </p>
          <form onSubmit={handleSubscribe} className="flex gap-2">
            <Input
              type="email"
              placeholder="Ваш email адрес"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={subscriptionMutation.isPending}
              className="flex-1"
            />
            <Button
              type="submit"
              disabled={subscriptionMutation.isPending}
              className="bg-primary hover:bg-primary/90"
            >
              {subscriptionMutation.isPending ? 'Подписка...' : 'Подписаться'}
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}
