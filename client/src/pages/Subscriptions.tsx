import { useState } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import SubscriptionCard from '@/components/SubscriptionCard';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';

export default function Subscriptions() {
  const { t, isRTL } = useLanguage();
  const { toast } = useToast();
  const [isYearly, setIsYearly] = useState(false);

  // todo: remove mock functionality
  const plans = [
    {
      id: 'basic',
      nameKey: 'basic',
      name: isRTL ? 'الباقة الأساسية' : 'Forfait basique',
      monthlyPrice: 199,
      yearlyPrice: 1990,
      features: isRTL ? [
        'حتى 50 موعد شهرياً',
        'ملف طبيب أساسي',
        'إشعارات بالبريد الإلكتروني',
        'دعم عبر البريد',
      ] : [
        'Jusqu\'à 50 rendez-vous/mois',
        'Profil médecin basique',
        'Notifications par email',
        'Support par email',
      ],
    },
    {
      id: 'premium',
      nameKey: 'premium',
      name: isRTL ? 'الباقة المميزة' : 'Forfait premium',
      monthlyPrice: 499,
      yearlyPrice: 4990,
      features: isRTL ? [
        'عدد غير محدود من المواعيد',
        'ظهور متميز في البحث',
        'رسائل مباشرة مع المرضى',
        'تقارير وإحصائيات متقدمة',
        'دعم فني على مدار الساعة',
      ] : [
        'Rendez-vous illimités',
        'Mise en avant dans la recherche',
        'Messagerie directe avec patients',
        'Rapports et statistiques avancés',
        'Support 24/7',
      ],
      isPopular: true,
    },
    {
      id: 'professional',
      nameKey: 'professional',
      name: isRTL ? 'الباقة الاحترافية' : 'Forfait professionnel',
      monthlyPrice: 999,
      yearlyPrice: 9990,
      features: isRTL ? [
        'كل مميزات الباقة المميزة',
        'موقع طبيب مخصص',
        'تكامل مع نظام إدارة العيادة',
        'تسويق عبر وسائل التواصل',
        'مدير حساب مخصص',
        'تدريب شخصي',
      ] : [
        'Tout du forfait premium',
        'Site médecin personnalisé',
        'Intégration gestion de cabinet',
        'Marketing réseaux sociaux',
        'Gestionnaire de compte dédié',
        'Formation personnalisée',
      ],
    },
  ];

  const handleSubscribe = (planId: string) => {
    toast({
      title: isRTL ? 'جاري المعالجة' : 'Traitement en cours',
      description: isRTL 
        ? 'سيتم توجيهك إلى صفحة الدفع...'
        : 'Vous serez redirigé vers la page de paiement...',
    });
    console.log('Subscribe clicked:', planId, isYearly ? 'yearly' : 'monthly');
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      
      <main className="flex-1 bg-muted/30 py-12">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h1 className="text-3xl md:text-4xl font-bold mb-4">
              {isRTL ? 'اختر الباقة المناسبة لك' : 'Choisissez le forfait qui vous convient'}
            </h1>
            <p className="text-muted-foreground max-w-2xl mx-auto mb-8">
              {isRTL 
                ? 'ابدأ مجاناً لمدة 14 يوماً. لا حاجة لبطاقة ائتمان.'
                : 'Commencez gratuitement pendant 14 jours. Aucune carte de crédit requise.'
              }
            </p>

            <div className="flex items-center justify-center gap-4">
              <Label className={!isYearly ? 'font-semibold' : 'text-muted-foreground'}>
                {t('subscription.monthly')}
              </Label>
              <Switch
                checked={isYearly}
                onCheckedChange={setIsYearly}
                data-testid="switch-billing-period"
              />
              <Label className={isYearly ? 'font-semibold' : 'text-muted-foreground'}>
                {t('subscription.yearly')}
                <span className="text-primary text-sm mr-1 ml-1">
                  ({isRTL ? 'وفر 20%' : 'Économisez 20%'})
                </span>
              </Label>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto">
            {plans.map((plan) => (
              <SubscriptionCard
                key={plan.id}
                id={plan.id}
                name={plan.name}
                nameKey={plan.nameKey}
                price={isYearly ? plan.yearlyPrice : plan.monthlyPrice}
                period={isYearly ? 'yearly' : 'monthly'}
                features={plan.features}
                isPopular={plan.isPopular}
                onSubscribe={handleSubscribe}
              />
            ))}
          </div>

          <div className="mt-16 text-center">
            <h2 className="text-2xl font-bold mb-4">
              {isRTL ? 'أسئلة شائعة' : 'Questions fréquentes'}
            </h2>
            <div className="max-w-3xl mx-auto text-start space-y-6">
              <div>
                <h3 className="font-semibold mb-2">
                  {isRTL ? 'هل يمكنني إلغاء اشتراكي في أي وقت؟' : 'Puis-je annuler mon abonnement à tout moment?'}
                </h3>
                <p className="text-muted-foreground text-sm">
                  {isRTL 
                    ? 'نعم، يمكنك إلغاء اشتراكك في أي وقت. سيظل حسابك نشطاً حتى نهاية فترة الفوترة الحالية.'
                    : 'Oui, vous pouvez annuler votre abonnement à tout moment. Votre compte restera actif jusqu\'à la fin de la période de facturation en cours.'
                  }
                </p>
              </div>
              <div>
                <h3 className="font-semibold mb-2">
                  {isRTL ? 'هل توفرون فترة تجريبية؟' : 'Proposez-vous une période d\'essai?'}
                </h3>
                <p className="text-muted-foreground text-sm">
                  {isRTL 
                    ? 'نعم، نوفر فترة تجريبية مجانية لمدة 14 يوماً لجميع الباقات. لا حاجة لإدخال بيانات بطاقة الائتمان.'
                    : 'Oui, nous offrons un essai gratuit de 14 jours pour tous les forfaits. Aucune carte de crédit requise.'
                  }
                </p>
              </div>
              <div>
                <h3 className="font-semibold mb-2">
                  {isRTL ? 'ما هي طرق الدفع المتاحة؟' : 'Quels sont les modes de paiement disponibles?'}
                </h3>
                <p className="text-muted-foreground text-sm">
                  {isRTL 
                    ? 'نقبل بطاقات الائتمان (Visa, Mastercard) والتحويل البنكي وPayPal.'
                    : 'Nous acceptons les cartes de crédit (Visa, Mastercard), les virements bancaires et PayPal.'
                  }
                </p>
              </div>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
