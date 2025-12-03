import { useState } from 'react';
import { useLocation } from 'wouter';
import { useLanguage } from '@/contexts/LanguageContext';
import { useAuth } from '@/contexts/AuthContext';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import AppointmentCard from '@/components/AppointmentCard';
import StatCard from '@/components/StatCard';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Calendar, Clock, CheckCircle, XCircle, Search, Settings, Bell } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

type AppointmentStatus = 'pending' | 'confirmed' | 'completed' | 'cancelled';

interface MockAppointment {
  id: string;
  doctorName: string;
  specialty: string;
  date: string;
  time: string;
  location: string;
  status: AppointmentStatus;
}

// todo: remove mock functionality
const mockAppointments: MockAppointment[] = [
  {
    id: '1',
    doctorName: 'د. فاطمة الزهراء',
    specialty: 'أمراض القلب',
    date: '2024-12-18',
    time: '10:30',
    location: 'شارع محمد الخامس، الدار البيضاء',
    status: 'confirmed',
  },
  {
    id: '2',
    doctorName: 'د. أحمد بنعلي',
    specialty: 'طب الأطفال',
    date: '2024-12-20',
    time: '14:00',
    location: 'شارع الحسن الثاني، الرباط',
    status: 'pending',
  },
  {
    id: '3',
    doctorName: 'د. ليلى العلوي',
    specialty: 'الأمراض الجلدية',
    date: '2024-11-15',
    time: '09:00',
    location: 'شارع فيكتور هوغو، مراكش',
    status: 'completed',
  },
];

export default function PatientDashboard() {
  const { t, isRTL } = useLanguage();
  const { user } = useAuth();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  
  const [appointments, setAppointments] = useState(mockAppointments);

  const upcomingAppointments = appointments.filter(
    (a) => a.status === 'confirmed' || a.status === 'pending'
  );
  const pastAppointments = appointments.filter(
    (a) => a.status === 'completed' || a.status === 'cancelled'
  );

  const handleCancelAppointment = (id: string) => {
    setAppointments((prev) =>
      prev.map((a) => (a.id === id ? { ...a, status: 'cancelled' as const } : a))
    );
    toast({
      title: isRTL ? 'تم إلغاء الموعد' : 'Rendez-vous annulé',
      description: isRTL ? 'تم إلغاء الموعد بنجاح' : 'Le rendez-vous a été annulé avec succès',
    });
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
                <AvatarFallback className="text-xl">{user?.name?.charAt(0) || 'م'}</AvatarFallback>
              </Avatar>
              <div>
                <h1 className="text-2xl font-bold" data-testid="text-welcome">
                  {t('dashboard.welcome')}، {user?.name || 'مستخدم'}
                </h1>
                <p className="text-muted-foreground">
                  {isRTL ? 'إليك ملخص مواعيدك' : 'Voici le résumé de vos rendez-vous'}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="outline" size="icon" onClick={() => setLocation('/notifications')}>
                <Bell className="h-5 w-5" />
              </Button>
              <Button variant="outline" size="icon" onClick={() => setLocation('/settings')}>
                <Settings className="h-5 w-5" />
              </Button>
              <Button onClick={() => setLocation('/search')} className="gap-2" data-testid="button-new-appointment">
                <Search className="h-5 w-5" />
                {isRTL ? 'حجز موعد جديد' : 'Nouveau rendez-vous'}
              </Button>
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            <StatCard
              title={t('appointment.upcoming')}
              value={upcomingAppointments.length}
              icon={Calendar}
            />
            <StatCard
              title={t('appointment.pending')}
              value={appointments.filter((a) => a.status === 'pending').length}
              icon={Clock}
            />
            <StatCard
              title={t('appointment.completed')}
              value={pastAppointments.filter((a) => a.status === 'completed').length}
              icon={CheckCircle}
            />
            <StatCard
              title={t('appointment.cancelled')}
              value={appointments.filter((a) => a.status === 'cancelled').length}
              icon={XCircle}
            />
          </div>

          {/* Appointments Tabs */}
          <Tabs defaultValue="upcoming" className="w-full">
            <TabsList className="mb-4">
              <TabsTrigger value="upcoming" data-testid="tab-upcoming">
                {t('appointment.upcoming')} ({upcomingAppointments.length})
              </TabsTrigger>
              <TabsTrigger value="past" data-testid="tab-past">
                {t('appointment.past')} ({pastAppointments.length})
              </TabsTrigger>
            </TabsList>
            
            <TabsContent value="upcoming">
              {upcomingAppointments.length === 0 ? (
                <Card className="overflow-visible">
                  <CardContent className="py-12 text-center">
                    <Calendar className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                    <h3 className="font-semibold text-lg mb-2">{t('appointment.noAppointments')}</h3>
                    <p className="text-muted-foreground mb-4">
                      {isRTL 
                        ? 'ليس لديك مواعيد قادمة. ابحث عن طبيب واحجز موعدك الآن.'
                        : 'Vous n\'avez pas de rendez-vous à venir. Trouvez un médecin et prenez rendez-vous.'
                      }
                    </p>
                    <Button onClick={() => setLocation('/search')}>
                      {isRTL ? 'ابحث عن طبيب' : 'Rechercher un médecin'}
                    </Button>
                  </CardContent>
                </Card>
              ) : (
                <div className="space-y-4">
                  {upcomingAppointments.map((appointment) => (
                    <AppointmentCard
                      key={appointment.id}
                      {...appointment}
                      onCancel={handleCancelAppointment}
                      onReschedule={(id) => setLocation(`/booking/${id}`)}
                      onMessage={(id) => setLocation('/messages')}
                    />
                  ))}
                </div>
              )}
            </TabsContent>

            <TabsContent value="past">
              {pastAppointments.length === 0 ? (
                <Card className="overflow-visible">
                  <CardContent className="py-12 text-center">
                    <Clock className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                    <h3 className="font-semibold text-lg mb-2">{t('appointment.noAppointments')}</h3>
                    <p className="text-muted-foreground">
                      {isRTL ? 'لا توجد مواعيد سابقة' : 'Aucun rendez-vous passé'}
                    </p>
                  </CardContent>
                </Card>
              ) : (
                <div className="space-y-4">
                  {pastAppointments.map((appointment) => (
                    <AppointmentCard
                      key={appointment.id}
                      {...appointment}
                    />
                  ))}
                </div>
              )}
            </TabsContent>
          </Tabs>
        </div>
      </main>

      <Footer />
    </div>
  );
}
