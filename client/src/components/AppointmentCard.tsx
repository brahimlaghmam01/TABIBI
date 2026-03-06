import { useState } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { Calendar, Clock, MapPin, X, RefreshCw, MessageSquare } from 'lucide-react';

type AppointmentStatus = 'pending' | 'confirmed' | 'completed' | 'cancelled';

interface AppointmentCardProps {
  id: string;
  doctorName: string;
  doctorAvatar?: string;
  specialty: string;
  date: string;
  time: string;
  location: string;
  status: AppointmentStatus;
  reason?: string;
  onCancel?: (id: string) => void;
  onReschedule?: (id: string) => void;
  onMessage?: (id: string) => void;
}

export default function AppointmentCard({
  id,
  doctorName,
  doctorAvatar,
  specialty,
  date,
  time,
  location,
  status,
  reason,
  onCancel,
  onReschedule,
  onMessage,
}: AppointmentCardProps) {
  const { t, isRTL } = useLanguage();
  const [showCancelDialog, setShowCancelDialog] = useState(false);

  const statusConfig: Record<AppointmentStatus, { label: string; className: string }> = {
    pending: { 
      label: t('appointment.pending'), 
      className: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400' 
    },
    confirmed: { 
      label: t('appointment.confirmed'), 
      className: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' 
    },
    completed: { 
      label: t('appointment.completed'), 
      className: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400' 
    },
    cancelled: { 
      label: t('appointment.cancelled'), 
      className: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400' 
    },
  };

  const statusStyle = statusConfig[status];
  const canModify = status === 'pending' || status === 'confirmed';

  const handleCancel = () => {
    onCancel?.(id);
    setShowCancelDialog(false);
    console.log('Appointment cancelled:', id);
  };

  const handleReschedule = () => {
    onReschedule?.(id);
    console.log('Reschedule clicked:', id);
  };

  const handleMessage = () => {
    onMessage?.(id);
    console.log('Message clicked:', id);
  };

  return (
    <Card 
      className={`overflow-visible ${isRTL ? 'border-r-4' : 'border-l-4'} ${
        status === 'pending' ? 'border-r-amber-500 border-l-amber-500' :
        status === 'confirmed' ? 'border-r-green-500 border-l-green-500' :
        status === 'completed' ? 'border-r-blue-500 border-l-blue-500' :
        'border-r-red-500 border-l-red-500'
      }`}
      data-testid={`card-appointment-${id}`}
    >
      <CardContent className="p-4">
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div className="flex items-center gap-3">
            <Avatar className="h-12 w-12">
              <AvatarImage src={doctorAvatar} alt={doctorName} />
              <AvatarFallback>{doctorName.charAt(0)}</AvatarFallback>
            </Avatar>
            <div>
              <h4 className="font-semibold" data-testid={`text-appointment-doctor-${id}`}>{doctorName}</h4>
              <p className="text-sm text-muted-foreground">{specialty}</p>
              {reason && <p className="text-xs text-muted-foreground mt-1">{reason}</p>}
            </div>
          </div>
          <Badge className={statusStyle.className} data-testid={`badge-status-${id}`}>
            {statusStyle.label}
          </Badge>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mt-4">
          <div className="flex items-center gap-2 text-sm">
            <Calendar className="h-4 w-4 text-muted-foreground" />
            <span data-testid={`text-appointment-date-${id}`}>{date}</span>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <Clock className="h-4 w-4 text-muted-foreground" />
            <span data-testid={`text-appointment-time-${id}`}>{time}</span>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <MapPin className="h-4 w-4 text-muted-foreground" />
            <span className="truncate" data-testid={`text-appointment-location-${id}`}>{location}</span>
          </div>
        </div>

        {canModify && (
          <div className="flex items-center gap-2 mt-4 flex-wrap">
            <Button 
              variant="outline" 
              size="sm" 
              className="gap-1"
              onClick={handleMessage}
              data-testid={`button-message-${id}`}
            >
              <MessageSquare className="h-4 w-4" />
              {isRTL ? 'رسالة' : 'Message'}
            </Button>
            <Button 
              variant="outline" 
              size="sm" 
              className="gap-1"
              onClick={handleReschedule}
              data-testid={`button-reschedule-${id}`}
            >
              <RefreshCw className="h-4 w-4" />
              {t('appointment.reschedule')}
            </Button>
            <AlertDialog open={showCancelDialog} onOpenChange={setShowCancelDialog}>
              <AlertDialogTrigger asChild>
                <Button 
                  variant="outline" 
                  size="sm" 
                  className="gap-1 text-destructive"
                  data-testid={`button-cancel-${id}`}
                >
                  <X className="h-4 w-4" />
                  {t('appointment.cancelAppointment')}
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>{t('appointment.cancelAppointment')}</AlertDialogTitle>
                  <AlertDialogDescription>
                    {isRTL 
                      ? 'هل أنت متأكد من إلغاء هذا الموعد؟ لا يمكن التراجع عن هذا الإجراء.'
                      : 'Êtes-vous sûr de vouloir annuler ce rendez-vous? Cette action ne peut pas être annulée.'
                    }
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>{t('common.cancel')}</AlertDialogCancel>
                  <AlertDialogAction onClick={handleCancel} className="bg-destructive text-destructive-foreground">
                    {t('common.confirm')}
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
