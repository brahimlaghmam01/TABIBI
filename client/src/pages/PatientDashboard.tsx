import { useState, useEffect } from 'react';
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
import { Calendar, Clock, CheckCircle, XCircle, Search, Settings, Bell, Loader2, Home, MapPin } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

type AppointmentStatus = 'pending' | 'confirmed' | 'completed' | 'cancelled';

type HomeVisitStatus = 'pending' | 'accepted' | 'on_the_way' | 'arrived' | 'completed' | 'cancelled';

interface HomeVisit {
  id: number;
  doctor: { user: { name: string }; specialty: string };
  requested_date: string;
  address: string;
  status: HomeVisitStatus;
  notes?: string;
  home_visit_price?: number;
}

interface Appointment {
  id: string;
  doctorId: string;
  doctorName: string;
  specialty: string;
  date: string;
  time: string;
  location: string;
  status: AppointmentStatus;
  reason?: string;
}

export default function PatientDashboard() {
  const { t, isRTL } = useLanguage();
  const { user, isAuthenticated } = useAuth();
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [homeVisits, setHomeVisits] = useState<HomeVisit[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingHV, setIsLoadingHV] = useState(false);

  useEffect(() => {
    if (!isAuthenticated) {
      setLocation('/login');
      return;
    }

    // Redirect doctors to their dashboard
    if (user?.role === 'doctor') {
      setLocation('/doctor/dashboard');
      return;
    }

    const fetchAppointments = async () => {
      setIsLoading(true);
      try {
        const token = localStorage.getItem('auth_token');
        const response = await fetch('/api/appointments', {
          headers: {
            'Authorization': `Bearer ${token}`,
          },
        });
        const result = await response.json();

        const items = Array.isArray(result.data) ? result.data : result.data?.data;
        if (result.success && Array.isArray(items)) {
          const mappedAppointments: Appointment[] = items.map((apt: {
            id: number;
            doctor?: { id?: number; user?: { name: string }; specialty: string; city: string };
            appointment_date: string;
            start_time?: string;
            end_time?: string;
            notes?: string;
            status: string;
          }) => ({
            id: String(apt.id),
            doctorId: apt.doctor?.id ? String(apt.doctor.id) : '',
            doctorName: apt.doctor?.user?.name || 'Unknown',
            specialty: apt.doctor?.specialty || '',
            date: apt.appointment_date,
            time: apt.start_time ? `${apt.start_time}${apt.end_time ? ' - ' + apt.end_time : ''}` : '',
            location: apt.doctor?.city || '',
            status: apt.status as AppointmentStatus,
            reason: apt.notes || '',
          }));
          setAppointments(mappedAppointments);
        }
      } catch (error) {
        console.error('Failed to fetch appointments:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchAppointments();
    fetchHomeVisits();
  }, [isAuthenticated, setLocation]);

  const fetchHomeVisits = async () => {
    setIsLoadingHV(true);
    try {
      const token = localStorage.getItem('auth_token');
      const res = await fetch('/api/home-visits/patient', {
        headers: { Authorization: `Bearer ${token}` },
      });
      const result = await res.json();
      const items = Array.isArray(result.data) ? result.data : result.data?.data;
      if (result.success && Array.isArray(items)) {
        setHomeVisits(items as HomeVisit[]);
      }
    } catch (err) {
      console.error('Failed to fetch home visits', err);
    } finally {
      setIsLoadingHV(false);
    }
  };

  const upcomingAppointments = appointments.filter(
    (a) => a.status === 'confirmed' || a.status === 'pending'
  );
  const pastAppointments = appointments.filter(
    (a) => a.status === 'completed' || a.status === 'cancelled'
  );

  const handleCancelAppointment = async (id: string) => {
    try {
      const token = localStorage.getItem('auth_token');
      const response = await fetch(`/api/appointments/${id}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({ status: 'cancelled', cancellation_reason: 'Cancelled by patient' }),
      });
      const result = await response.json();

      if (result.success) {
        setAppointments((prev) =>
          prev.map((a) => (a.id === id ? { ...a, status: 'cancelled' as const } : a))
        );
        toast({
          title: isRTL ? 'تم إلغاء الموعد' : 'Rendez-vous annulé',
          description: isRTL ? 'تم إلغاء الموعد بنجاح' : 'Le rendez-vous a été annulé avec succès',
        });
      } else {
        toast({
          title: isRTL ? 'خطأ' : 'Erreur',
          description: result.message || (isRTL ? 'فشل في إلغاء الموعد' : 'Échec de l\'annulation'),
          variant: 'destructive',
        });
      }
    } catch (error) {
      console.error('Cancel appointment error:', error);
      toast({
        title: isRTL ? 'خطأ' : 'Erreur',
        description: isRTL ? 'حدث خطأ أثناء الإلغاء' : 'Une erreur s\'est produite',
        variant: 'destructive',
      });
    }
  };

  const hvStatusBadge = (status: HomeVisitStatus) => {
    const map: Record<HomeVisitStatus, { cls: string; label: string }> = {
      pending:    { cls: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-100', label: isRTL ? 'قيد الانتظار' : 'En attente' },
      accepted:   { cls: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-100',   label: isRTL ? 'مقبول' : 'Accepté' },
      on_the_way: { cls: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-100',       label: isRTL ? 'في الطريق' : 'En route' },
      arrived:    { cls: 'bg-indigo-100 text-indigo-800 dark:bg-indigo-900 dark:text-indigo-100', label: isRTL ? 'وصل' : 'Arrivé' },
      completed:  { cls: 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-100',       label: isRTL ? 'مكتمل' : 'Terminé' },
      cancelled:  { cls: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-100',           label: isRTL ? 'ملغي' : 'Annulé' },
    };
    const { cls, label } = map[status] ?? { cls: 'bg-gray-100 text-gray-800', label: status };
    return <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${cls}`}>{label}</span>;
  };

  const handleCancelHomeVisit = async (id: number) => {
    try {
      const token = localStorage.getItem('auth_token');
      const res = await fetch(`/api/home-visits/${id}/cancel`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      });
      const result = await res.json();
      if (result.success) {
        setHomeVisits((prev) => prev.map((v) => v.id === id ? { ...v, status: 'cancelled' as const } : v));
        toast({ title: isRTL ? 'تم الإلغاء' : 'Annulé', description: isRTL ? 'تم إلغاء طلب الزيارة' : 'Demande de visite annulée' });
      } else {
        toast({ title: isRTL ? 'خطأ' : 'Erreur', description: result.message, variant: 'destructive' });
      }
    } catch {
      toast({ title: isRTL ? 'خطأ' : 'Erreur', description: isRTL ? 'حدث خطأ' : 'Une erreur s\'est produite', variant: 'destructive' });
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-1 bg-muted/30 py-8 flex items-center justify-center">
          <Loader2 className="h-12 w-12 animate-spin text-primary" />
        </main>
        <Footer />
      </div>
    );
  }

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
              <TabsTrigger value="homevisits" data-testid="tab-homevisits">
                <Home className={`h-4 w-4 ${isRTL ? 'ml-1' : 'mr-1'}`} />
                {isRTL ? 'الزيارات المنزلية' : 'Visites à domicile'} ({homeVisits.length})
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
                  {upcomingAppointments.map(({ doctorId, ...appointment }) => (
                    <AppointmentCard
                      key={appointment.id}
                      {...appointment}
                      onCancel={handleCancelAppointment}
                      onReschedule={() => setLocation(`/booking/${doctorId}`)}
                      onMessage={() => setLocation('/messages')}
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

            <TabsContent value="homevisits">
              {isLoadingHV ? (
                <div className="flex justify-center py-12">
                  <Loader2 className="h-8 w-8 animate-spin text-primary" />
                </div>
              ) : homeVisits.length === 0 ? (
                <Card className="overflow-visible">
                  <CardContent className="py-12 text-center">
                    <Home className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                    <h3 className="font-semibold text-lg mb-2">
                      {isRTL ? 'لا توجد زيارات منزلية' : 'Aucune visite à domicile'}
                    </h3>
                    <p className="text-muted-foreground mb-4">
                      {isRTL
                        ? 'لم تقم بحجز أي زيارة منزلية بعد.'
                        : 'Vous n\'avez pas encore demandé de visite à domicile.'}
                    </p>
                    <Button onClick={() => setLocation('/home-visit')}>
                      {isRTL ? 'احجز زيارة منزلية' : 'Réserver une visite'}
                    </Button>
                  </CardContent>
                </Card>
              ) : (
                <div className="space-y-4">
                  {homeVisits.map((visit) => (
                    <Card key={visit.id} className="overflow-visible">
                      <CardContent className="p-4">
                        <div className="flex items-start justify-between gap-4 flex-wrap">
                          <div className="flex items-start gap-3">
                            <div className="bg-primary/10 rounded-full p-2 mt-1">
                              <Home className="h-5 w-5 text-primary" />
                            </div>
                            <div>
                              <h4 className="font-semibold">{visit.doctor?.user?.name || '—'}</h4>
                              <p className="text-sm text-muted-foreground">{visit.doctor?.specialty || ''}</p>
                              <div className="flex items-center gap-1 mt-1 text-sm text-muted-foreground">
                                <MapPin className="h-3.5 w-3.5" />
                                <span>{visit.address}</span>
                              </div>
                              <p className="text-xs text-muted-foreground mt-1">
                                {new Date(visit.requested_date).toLocaleDateString(isRTL ? 'ar-MA' : 'fr-MA', {
                                  weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
                                })}
                              </p>
                            </div>
                          </div>
                          <div className="flex flex-col items-end gap-2">
                            {hvStatusBadge(visit.status)}
                            {(visit.status === 'pending' || visit.status === 'accepted') && (
                              <Button
                                size="sm"
                                variant="outline"
                                className="text-red-600 border-red-300 hover:bg-red-50"
                                onClick={() => handleCancelHomeVisit(visit.id)}
                              >
                                <XCircle className={`h-4 w-4 ${isRTL ? 'ml-1' : 'mr-1'}`} />
                                {isRTL ? 'إلغاء' : 'Annuler'}
                              </Button>
                            )}
                          </div>
                        </div>
                        {visit.notes && (
                          <p className="text-sm text-muted-foreground mt-3 pt-3 border-t">{visit.notes}</p>
                        )}
                      </CardContent>
                    </Card>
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
