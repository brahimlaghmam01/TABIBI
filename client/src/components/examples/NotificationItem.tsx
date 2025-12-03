import { LanguageProvider } from '@/contexts/LanguageContext';
import NotificationItem from '../NotificationItem';

export default function NotificationItemExample() {
  // todo: remove mock functionality
  const mockNotification = {
    id: '1',
    type: 'appointment' as const,
    title: 'موعد جديد',
    description: 'لديك موعد جديد مع المريض أحمد محمد غداً الساعة 10:00 صباحاً',
    timestamp: 'منذ 5 دقائق',
    isRead: false,
  };

  return (
    <LanguageProvider>
      <div className="max-w-md border rounded-lg">
        <NotificationItem {...mockNotification} onMarkRead={(id) => console.log('Mark read:', id)} />
      </div>
    </LanguageProvider>
  );
}
