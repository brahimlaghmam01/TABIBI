import { LanguageProvider } from '@/contexts/LanguageContext';
import SubscriptionCard from '../SubscriptionCard';

export default function SubscriptionCardExample() {
  // todo: remove mock functionality
  const mockPlan = {
    id: 'premium',
    name: 'الباقة المميزة',
    nameKey: 'premium',
    price: 499,
    period: 'monthly' as const,
    features: [
      'عدد غير محدود من المواعيد',
      'ظهور متميز في البحث',
      'رسائل مباشرة مع المرضى',
      'تقارير وإحصائيات متقدمة',
      'دعم فني على مدار الساعة',
    ],
    isPopular: true,
  };

  return (
    <LanguageProvider>
      <div className="w-80">
        <SubscriptionCard {...mockPlan} onSubscribe={(id) => console.log('Subscribe:', id)} />
      </div>
    </LanguageProvider>
  );
}
