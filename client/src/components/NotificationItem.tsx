import { useLanguage } from '@/contexts/LanguageContext';
import { Button } from '@/components/ui/button';
import { Calendar, MessageSquare, Star, CheckCircle, Bell } from 'lucide-react';
import { LucideIcon } from 'lucide-react';

type NotificationType = 'appointment' | 'message' | 'review' | 'confirmation' | 'general';

interface NotificationItemProps {
  id: string;
  type: NotificationType;
  title: string;
  description: string;
  timestamp: string;
  isRead: boolean;
  onMarkRead: (id: string) => void;
  onClick?: (id: string) => void;
}

const notificationIcons: Record<NotificationType, LucideIcon> = {
  appointment: Calendar,
  message: MessageSquare,
  review: Star,
  confirmation: CheckCircle,
  general: Bell,
};

const notificationColors: Record<NotificationType, string> = {
  appointment: 'bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400',
  message: 'bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-400',
  review: 'bg-amber-100 text-amber-600 dark:bg-amber-900/30 dark:text-amber-400',
  confirmation: 'bg-primary/10 text-primary',
  general: 'bg-muted text-muted-foreground',
};

export default function NotificationItem({
  id,
  type,
  title,
  description,
  timestamp,
  isRead,
  onMarkRead,
  onClick,
}: NotificationItemProps) {
  const { isRTL } = useLanguage();
  const Icon = notificationIcons[type];

  const handleClick = () => {
    if (!isRead) {
      onMarkRead(id);
    }
    onClick?.(id);
    console.log('Notification clicked:', id);
  };

  return (
    <div
      className={`flex items-start gap-3 p-4 cursor-pointer hover-elevate rounded-lg ${!isRead ? 'bg-primary/5' : ''}`}
      onClick={handleClick}
      data-testid={`notification-${id}`}
    >
      <div className={`p-2 rounded-full ${notificationColors[type]}`}>
        <Icon className="h-4 w-4" />
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-2">
          <h4 className={`text-sm ${!isRead ? 'font-semibold' : 'font-medium'}`} data-testid={`text-notification-title-${id}`}>
            {title}
          </h4>
          {!isRead && (
            <div className="h-2 w-2 rounded-full bg-primary flex-shrink-0 mt-1" />
          )}
        </div>
        <p className="text-sm text-muted-foreground line-clamp-2 mt-1" data-testid={`text-notification-desc-${id}`}>
          {description}
        </p>
        <p className="text-xs text-muted-foreground mt-2">{timestamp}</p>
      </div>
    </div>
  );
}
