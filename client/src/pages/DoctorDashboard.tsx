import { useState } from 'react';
import { useLocation } from 'wouter';
import { useLanguage } from '@/contexts/LanguageContext';
import { useAuth } from '@/contexts/AuthContext';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import StatCard from '@/components/StatCard';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { 
  Calendar, 
  Users, 
  DollarSign, 
  Star, 
  Clock, 
  CheckCircle, 
  XCircle, 
  MessageSquare,
  Settings,
  Bell
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

// todo: remove mock functionality
const mockTodayAppointments = [
  { id: '1', patientName: 'أحمد محمد', time: '09:00', status: 'confirmed', reason: 'فحص دوري' },
  { id: '2', patientName: 'سارة علي', time: '10:30', status: 'pending', reason: 'استشارة' },
  { id: '3', patientName: 'محمد حسن', time: '11:30', status: 'confirmed', reason: 'متابعة' },
  { id: '4', patientName: 'فاطمة أحمد', time: '14:00', status: 'confirmed', reason: 'فحص أول' },
];

const mockRecentActivity = [
  { id: '1', type: 'appointment', text: 'موعد جديد من أحمد محمد', time: 'منذ 5 دقائق' },
  { id: '2', type: 'review', text: 'تقييم جديد 5 نجوم من سارة علي', time: 'منذ ساعة' },
  { id: '3', type: 'message', text: 'رسالة جديدة من محمد حسن', time: 'منذ ساعتين' },
  { id: '4', type: 'cancellation', text: 'إلغاء موعد من كريم الحسني', time: 'منذ 3 ساعات' },
];

export default function DoctorDashboard() {
  const { t, isRTL } = useLanguage();
  const { user } = useAuth();
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const [appointments, setAppointments] = useState(mockTodayAppointments);

  const handleConfirmAppointment = (id: string) => {
    setAppointments((prev) =>
      prev.map((a) => (a.id === id ? { ...a, status: 'confirmed' } : a))
    );
    toast({
      title: isRTL ? 'تم التأكيد' : 'Confirmé',
      description: isRTL ? 'تم تأكيد الموعد بنجاح' : 'Le rendez-vous a été confirmé',
    });
  };

  const handleRejectAppointment = (id: string) => {
    setAppointments((prev) =>
      prev.map((a) => (a.id === id ? { ...a, status: 'cancelled' } : a))
    );
    toast({
      title: isRTL ? 'تم الرفض' : 'Refusé',
      description: isRTL ? 'تم رفض الموعد' : 'Le rendez-vous a été refusé',
    });
  };

  const statusBadge = (status: string) => {
    const config: Record<string, { label: string; className: string }> = {
      confirmed: { 
        label: isRTL ? 'مؤكد' : 'Confirmé', 
        className: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' 
      },
      pending: { 
        label: isRTL ? 'معلق' : 'En attente', 
        className: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400' 
      },
      cancelled: { 
        label: isRTL ? 'ملغي' : 'Annulé', 
        className: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400' 
      },
    };
    const { label, className } = config[status] || config.pending;
    return <Badge className={className}>{label}</Badge>;
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      
      <main className="flex-1 bg-muted/30 py-8">
        <div className="container mx-auto px-4">
          {/* Welcome Section */}
          <div className="flex items-center justify-between mb-8 flex-wrap gap-4">
            <div className="flex items-center gap-4">
              <Avatar className="h-16 w-16">
                <AvatarImage src={user?.avatar} alt={user?.name} />
                <AvatarFallback className="text-xl">{user?.name?.charAt(0) || 'د'}</AvatarFallback>
              </Avatar>
              <div>
                <h1 className="text-2xl font-bold" data-testid="text-welcome">
                  {t('dashboard.welcome')}، {user?.name || 'د. طبيب'}
                </h1>
                <p className="text-muted-foreground">
                  {isRTL ? 'إليك ملخص يومك' : 'Voici le résumé de votre journée'}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="outline" size="icon" onClick={() => setLocation('/notifications')}>
                <Bell className="h-5 w-5" />
              </Button>
              <Button variant="outline" size="icon" onClick={() => setLocation('/doctor/settings')}>
                <Settings className="h-5 w-5" />
              </Button>
              <Button onClick={() => setLocation('/doctor/schedule')} className="gap-2" data-testid="button-manage-schedule">
                <Calendar className="h-5 w-5" />
                {isRTL ? 'إدارة الجدول' : 'Gérer le planning'}
              </Button>
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            <StatCard
              title={t('dashboard.todayAppointments')}
              value={appointments.filter((a) => a.status !== 'cancelled').length}
              icon={Calendar}
            />
            <StatCard
              title={t('dashboard.totalPatients')}
              value="1,234"
              icon={Users}
              trend={{ value: 12, isPositive: true }}
            />
            <StatCard
              title={t('dashboard.revenue')}
              value="45,600 MAD"
              icon={DollarSign}
              trend={{ value: 8, isPositive: true }}
            />
            <StatCard
              title={t('search.rating')}
              value="4.9"
              icon={Star}
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Today's Appointments */}
            <div className="lg:col-span-2">
              <Card className="overflow-visible">
                <CardHeader className="flex flex-row items-center justify-between gap-4 pb-4">
                  <CardTitle className="text-lg">{t('dashboard.todayAppointments')}</CardTitle>
                  <Button variant="outline" size="sm" onClick={() => setLocation('/doctor/appointments')}>
                    {t('common.seeAll')}
                  </Button>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {appointments.map((appointment) => (
                      <div 
                        key={appointment.id}
                        className="flex items-center justify-between gap-4 p-4 rounded-lg border"
                        data-testid={`appointment-${appointment.id}`}
                      >
                        <div className="flex items-center gap-3">
                          <Avatar className="h-10 w-10">
                            <AvatarFallback>{appointment.patientName.charAt(0)}</AvatarFallback>
                          </Avatar>
                          <div>
                            <h4 className="font-medium">{appointment.patientName}</h4>
                            <p className="text-sm text-muted-foreground">{appointment.reason}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-4 flex-wrap justify-end">
                          <div className="text-end">
                            <p className="font-medium">{appointment.time}</p>
                            {statusBadge(appointment.status)}
                          </div>
                          {appointment.status === 'pending' && (
                            <div className="flex items-center gap-1">
                              <Button 
                                size="icon" 
                                variant="ghost"
                                onClick={() => handleConfirmAppointment(appointment.id)}
                                data-testid={`button-confirm-${appointment.id}`}
                              >
                                <CheckCircle className="h-5 w-5 text-green-600" />
                              </Button>
                              <Button 
                                size="icon" 
                                variant="ghost"
                                onClick={() => handleRejectAppointment(appointment.id)}
                                data-testid={`button-reject-${appointment.id}`}
                              >
                                <XCircle className="h-5 w-5 text-red-600" />
                              </Button>
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Recent Activity */}
            <div>
              <Card className="overflow-visible">
                <CardHeader>
                  <CardTitle className="text-lg">{t('dashboard.recentActivity')}</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {mockRecentActivity.map((activity) => (
                      <div key={activity.id} className="flex items-start gap-3">
                        <div className={`p-2 rounded-full ${
                          activity.type === 'appointment' ? 'bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400' :
                          activity.type === 'review' ? 'bg-amber-100 text-amber-600 dark:bg-amber-900/30 dark:text-amber-400' :
                          activity.type === 'message' ? 'bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-400' :
                          'bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400'
                        }`}>
                          {activity.type === 'appointment' ? <Calendar className="h-4 w-4" /> :
                           activity.type === 'review' ? <Star className="h-4 w-4" /> :
                           activity.type === 'message' ? <MessageSquare className="h-4 w-4" /> :
                           <XCircle className="h-4 w-4" />}
                        </div>
                        <div className="flex-1">
                          <p className="text-sm">{activity.text}</p>
                          <p className="text-xs text-muted-foreground">{activity.time}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
