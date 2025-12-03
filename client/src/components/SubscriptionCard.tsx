import { useLanguage } from '@/contexts/LanguageContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Check, Sparkles } from 'lucide-react';

interface SubscriptionCardProps {
  id: string;
  name: string;
  nameKey: string;
  price: number;
  period: 'monthly' | 'yearly';
  features: string[];
  isPopular?: boolean;
  isCurrent?: boolean;
  onSubscribe: (id: string) => void;
}

export default function SubscriptionCard({
  id,
  name,
  nameKey,
  price,
  period,
  features,
  isPopular = false,
  isCurrent = false,
  onSubscribe,
}: SubscriptionCardProps) {
  const { t, isRTL } = useLanguage();

  const handleSubscribe = () => {
    onSubscribe(id);
    console.log('Subscribe clicked:', id);
  };

  return (
    <Card 
      className={`overflow-visible relative ${isPopular ? 'border-primary shadow-lg' : ''}`}
      data-testid={`card-subscription-${id}`}
    >
      {isPopular && (
        <Badge className="absolute -top-3 left-1/2 -translate-x-1/2 gap-1">
          <Sparkles className="h-3 w-3" />
          {isRTL ? 'الأكثر شعبية' : 'Le plus populaire'}
        </Badge>
      )}
      <CardHeader className="text-center pb-2">
        <CardTitle className="text-xl">{t(`subscription.${nameKey}`) !== `subscription.${nameKey}` ? t(`subscription.${nameKey}`) : name}</CardTitle>
        <CardDescription>
          {isRTL ? 'للأطباء المحترفين' : 'Pour les médecins professionnels'}
        </CardDescription>
      </CardHeader>
      <CardContent className="text-center">
        <div className="mb-6">
          <span className="text-4xl font-bold">{price}</span>
          <span className="text-muted-foreground"> {t('common.currency')}</span>
          <span className="text-muted-foreground text-sm">
            /{period === 'monthly' ? (isRTL ? 'شهر' : 'mois') : (isRTL ? 'سنة' : 'an')}
          </span>
        </div>
        <ul className="space-y-3 text-sm">
          {features.map((feature, index) => (
            <li key={index} className="flex items-center gap-2">
              <Check className="h-4 w-4 text-primary flex-shrink-0" />
              <span>{feature}</span>
            </li>
          ))}
        </ul>
      </CardContent>
      <CardFooter>
        <Button 
          className="w-full" 
          variant={isPopular ? 'default' : 'outline'}
          disabled={isCurrent}
          onClick={handleSubscribe}
          data-testid={`button-subscribe-${id}`}
        >
          {isCurrent ? t('subscription.currentPlan') : t('subscription.subscribe')}
        </Button>
      </CardFooter>
    </Card>
  );
}
