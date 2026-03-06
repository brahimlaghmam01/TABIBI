import { useState, useEffect } from 'react';
import StatsChart from '@/components/StatsChart';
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

const mockRecentActivity = [
    { id: '1', type: 'appointment', text: 'موعد جديد من أحمد محمد', time: 'منذ 5 دقائق' },
    { id: '2', type: 'review', text: 'تقييم جديد 5 نجوم من سارة علي', time: 'منذ ساعة' },
    { id: '3', type: 'message', text: 'رسالة جديدة من محمد حسن', time: 'منذ ساعتين' },
    { id: '4', type: 'cancellation', text: 'إلغاء موعد من كريم الحسني', time: 'منذ 3 ساعات' },
  ];

  export default function DoctorDashboard() {
    const { t, isRTL } = useLanguage();
    const { user, isAuthenticated } = useAuth();
    const [, setLocation] = useLocation();
    const { toast } = useToast();

    // Redirect unauthenticated users to login
    if (!isAuthenticated) {
      setLocation('/login');
      return null;
    }

    // Redirect non-doctors to patient dashboard
    if (isAuthenticated && user?.role !== 'doctor') {
      setLocation('/dashboard');
      return null;
    }

    // For doctor users: lazily check whether a doctor profile exists on the server before deciding what to render
    const [doctorExists, setDoctorExists] = useState<boolean | null>(null);
    const [doctorChecking, setDoctorChecking] = useState(false);

    useEffect(() => {
      const checkDoctor = async () => {
        if (!isAuthenticated || user?.role !== 'doctor') return;
        setDoctorChecking(true);
        try {
          const token = localStorage.getItem('auth_token');
          const res = await fetch('/api/doctors/me', { headers: { Authorization: `Bearer ${token}` } });
          const result = await res.json();
          if (res.ok && result.success && result.data) {
            setDoctorExists(true);
            // If auth context still lacks doctorId (user logged in earlier), reload to refresh auth state
            if (!user?.doctorId) {
              window.location.reload();
            }
          } else {
            setDoctorExists(false);
          }
        } catch (err) {
          console.error('Failed to check doctor profile', err);
          setDoctorExists(false);
        } finally {
          setDoctorChecking(false);
        }
      };

      checkDoctor();
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [isAuthenticated, user?.role]);

    // Show a loader while we're checking
    if (isAuthenticated && user?.role === 'doctor' && (doctorChecking || doctorExists === null)) {
      return (
        <div className="min-h-screen flex flex-col">
          <Header />
          <main className="flex-1 bg-muted/30 py-8 flex items-center justify-center">
            <div className="max-w-lg w-full px-4">
              <Card className="overflow-visible text-center">
                <CardContent className="py-12">
                  <div className="text-sm text-muted-foreground">{isRTL ? 'جارٍ التحقق من ملف الطبيب...' : 'Checking doctor profile...'}</div>
                </CardContent>
              </Card>
            </div>
          </main>
          <Footer />
        </div>
      );
    }

    if (isAuthenticated && user?.role === 'doctor' && doctorExists === false) {
      return (
        <div className="min-h-screen flex flex-col">
          <Header />
          <main className="flex-1 bg-muted/30 py-8 flex items-center justify-center">
            <div className="max-w-lg w-full px-4">
              <Card className="overflow-visible text-center">
                <CardContent className="py-12">
                  <h2 className="text-2xl font-bold mb-2">{isRTL ? 'ملف الطبيب غير موجود' : 'Médecin non trouvé'}</h2>
                  <p className="text-muted-foreground mb-6">{isRTL ? 'الرجاء إكمال ملفك الطبي لعرض لوحة القيادة' : 'Please complete your doctor profile to view the dashboard'}</p>
                  <div className="flex items-center justify-center gap-4">
                    <Button onClick={() => setLocation('/doctor/settings')}>{isRTL ? 'تحديث الملف' : 'Complete profile'}</Button>
                    <Button variant="outline" onClick={() => setLocation('/') }>
                      {isRTL ? 'الرئيسية' : 'Home'}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>
          </main>
          <Footer />
        </div>
      );
    }

    const [appointments, setAppointments] = useState<Array<{id:string, patientName:string, time:string, status:string, reason?:string}>>([]);
    const [isLoadingAppointments, setIsLoadingAppointments] = useState(true);

    const [stats, setStats] = useState<any>(null);
    const [isLoadingStats, setIsLoadingStats] = useState(true);
    const fetchAppointments = async () => {
      setIsLoadingAppointments(true);
      try {
        const token = localStorage.getItem('auth_token');
        const response = await fetch('/api/appointments', {
          headers: {
            'Authorization': `Bearer ${token}`,
          },
        });
        const result = await response.json();
        if (result.success && result.data) {
          const mapped = result.data.map((apt: any) => ({
            id: String(apt.id),
            patientName: apt.patient?.name || 'Unknown',
            time: apt.start_time ? `${apt.start_time}${apt.end_time ? ' - ' + apt.end_time : ''}` : '',
            status: apt.status,
            reason: apt.notes || '',
          }));
          setAppointments(mapped);
        }
      } catch (err) {
        console.error('Failed to fetch doctor appointments', err);
      } finally {
        setIsLoadingAppointments(false);
      }
    };

    const handleConfirmAppointment = async (id: string) => {
      try {
        const token = localStorage.getItem('auth_token');
        const res = await fetch(`/api/appointments/${id}/status`, {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`,
          },
          body: JSON.stringify({ status: 'confirmed' }),
        });
        const result = await res.json();
        if (result.success) {
          setAppointments((prev) => prev.map((a) => (a.id === id ? { ...a, status: 'confirmed' } : a)));
          toast({ title: isRTL ? 'تم التأكيد' : 'Confirmé', description: isRTL ? 'تم تأكيد الموعد بنجاح' : 'Le rendez-vous a été confirmé' });
        } else {
          toast({ title: isRTL ? 'خطأ' : 'Erreur', description: result.message || 'Failed', variant: 'destructive' });
        }
      } catch (err) {
        console.error(err);
        toast({ title: isRTL ? 'خطأ' : 'Erreur', description: isRTL ? 'حدث خطأ' : 'An error occurred', variant: 'destructive' });
      }
    };

    const handleRejectAppointment = async (id: string) => {
      try {
        const token = localStorage.getItem('auth_token');
        const res = await fetch(`/api/appointments/${id}/status`, {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`,
          },
          body: JSON.stringify({ status: 'cancelled' }),
        });
        const result = await res.json();
        if (result.success) {
          setAppointments((prev) => prev.map((a) => (a.id === id ? { ...a, status: 'cancelled' } : a)));
          toast({ title: isRTL ? 'تم الرفض' : 'Refusé', description: isRTL ? 'تم رفض الموعد' : 'Le rendez-vous a été refusé' });
        } else {
          toast({ title: isRTL ? 'خطأ' : 'Erreur', description: result.message || 'Failed', variant: 'destructive' });
        }
      } catch (err) {
        console.error(err);
        toast({ title: isRTL ? 'خطأ' : 'Erreur', description: isRTL ? 'حدث خطأ' : 'An error occurred', variant: 'destructive' });
      }
    };

    // fetch appointments on mount
    useEffect(() => {
      fetchAppointments();
    }, []);

    // fetch stats once doctor's profile has been confirmed on the server
    useEffect(() => {
      if (user?.role === 'doctor' && doctorExists) {
        fetchStats();
      }
    }, [doctorExists, user?.role]);
    const fetchStats = async () => {
      setIsLoadingStats(true);
      try {
        const token = localStorage.getItem('auth_token');
        // use consolidated dashboard endpoint (server resolves `me` for the authenticated doctor)
        const res = await fetch(`/api/doctors/me/dashboard`, {
          headers: { 'Authorization': `Bearer ${token}` },
        });
        const result = await res.json();
        if (result.success && result.data) {
          // map to legacy keys expected by UI
          setStats({
            total_patients: result.data.patients?.total ?? 0,
            total_revenue: result.data.earnings?.total ?? 0,
            daily: result.data.charts?.daily ?? [],
            recent: result.data.recent ?? [],
            appointments: result.data.appointments ?? {},
            raw: result.data,
          });
        }
      } catch (err) {
        console.error('Failed to fetch stats', err);
      } finally {
        setIsLoadingStats(false);
      }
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
              value={isLoadingStats ? '—' : (stats?.total_patients ?? 0)}
              icon={Users}
              trend={isLoadingStats ? undefined : { value: Math.max(0, Math.floor((stats?.total_patients || 0) / 10)), isPositive: true }}
            />
            <StatCard
              title={t('dashboard.revenue')}
              value={isLoadingStats ? '—' : new Intl.NumberFormat(undefined, { style: 'currency', currency: 'MAD' }).format(stats?.total_revenue ?? 0)}
              icon={DollarSign}
              trend={isLoadingStats ? undefined : { value: 0, isPositive: true }}
            />
            <StatCard
              title={t('search.rating')}
              value="4.9"
              icon={Star}
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Chart + Appointments */}
            <div className="lg:col-span-2 space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">{isRTL ? 'الزيارات خلال آخر 30 يومًا' : 'Appointments - Last 30 days'}</CardTitle>
                </CardHeader>
                <CardContent>
                  {isLoadingStats ? (
                    <div className="text-sm text-muted-foreground">Loading chart...</div>
                  ) : (
                    <StatsChart data={stats?.daily || []} />
                  )}
                </CardContent>
              </Card>

              <Card className="overflow-visible">
                <CardHeader className="flex flex-row items-center justify-between gap-4 pb-4">
                  <CardTitle className="text-lg">{t('dashboard.todayAppointments')}</CardTitle>
                  <Button variant="outline" size="sm" onClick={() => setLocation('/doctor/appointments')}>
                    {t('common.seeAll')}
                  </Button>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {appointments.length === 0 ? (
                      <div className="text-sm text-muted-foreground">{isRTL ? 'لا مواعيد لليوم' : 'No appointments for today'}</div>
                    ) : (
                      appointments.map((appointment) => (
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
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Stats / Revenue / Recent Bookings */}
            <div className="space-y-6">
              <div className="grid grid-cols-1 gap-4">
                <StatCard title={t('dashboard.totalPatients')} value={isLoadingStats ? '—' : (stats?.total_patients ?? 0)} icon={Users} />
                <StatCard title={t('dashboard.revenue')} value={isLoadingStats ? '—' : new Intl.NumberFormat(undefined, { style: 'currency', currency: 'MAD' }).format(stats?.total_revenue ?? 0)} icon={DollarSign} />
                <div className="grid grid-cols-3 gap-2">
                  <StatCard title={isRTL ? 'قريب' : 'Upcoming'} value={isLoadingStats ? '—' : (stats?.upcoming_count ?? 0)} icon={Clock} />
                  <StatCard title={isRTL ? 'معلق' : 'Pending'} value={isLoadingStats ? '—' : (stats?.pending_count ?? 0)} icon={Bell} />
                  <StatCard title={isRTL ? 'مكتمل' : 'Completed'} value={isLoadingStats ? '—' : (stats?.completed_count ?? 0)} icon={CheckCircle} />
                </div>
              </div>

              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">{isRTL ? 'أحدث الحجوزات' : 'Recent Bookings'}</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {isLoadingStats ? (
                      <div className="text-sm text-muted-foreground">Loading...</div>
                    ) : stats?.recent && stats.recent.length > 0 ? (
                      stats.recent.map((r: any) => (
                        <div key={r.id} className="flex items-center justify-between">
                          <div>
                            <div className="font-medium">{r.patient_name}</div>
                            <div className="text-xs text-muted-foreground">{r.date} {r.start_time ? `@ ${r.start_time}` : ''}</div>
                          </div>
                          <div>{statusBadge(r.status)}</div>
                        </div>
                      ))
                    ) : (
                      <div className="text-sm text-muted-foreground">{isRTL ? 'لا توجد حجوزات حديثة' : 'No recent bookings'}</div>
                    )}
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
