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

// All hooks now at top - no early redirects here (handled by states)
// States moved up
    const [doctorExists, setDoctorExists] = useState<boolean | null>(null);

    const [doctorChecking, setDoctorChecking] = useState(false);
    const [appointments, setAppointments] = useState<Array<{id:string, patientName:string, time:string, status:string, reason?:string}>>([]);
    const [isLoadingAppointments, setIsLoadingAppointments] = useState(true);
    const [stats, setStats] = useState<any>(null);
    const [isLoadingStats, setIsLoadingStats] = useState(true);
    const [isInitializing, setIsInitializing] = useState(true);

    // Check doctor profile on mount if authenticated as doctor
    useEffect(() => {
      const checkDoctor = async () => {
        if (!isAuthenticated || user?.role !== 'doctor') {
          setIsInitializing(false);
          return;
        }
        setDoctorChecking(true);

        try {
          const token = localStorage.getItem('auth_token');
          const res = await fetch('/api/doctors/me', { headers: { Authorization: `Bearer ${token}` } });
          const result = await res.json();
          if (res.ok && result.success && result.data) {
            setDoctorExists(true);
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
          setIsInitializing(false);
        }
      };

      if (isAuthenticated && user?.role === 'doctor') {
        checkDoctor();
      } else {
        setIsInitializing(false);
      }
    }, [isAuthenticated, user?.role]);

    // Load appointments when doctor profile ready
    useEffect(() => {
      if (doctorExists === true) {
        fetchAppointments();
      }
    }, [doctorExists]);

    // Load stats when doctor profile ready
    useEffect(() => {
      if (doctorExists === true) {
        fetchStats();
      }
    }, [doctorExists]);

    // Initial loading or redirect conditions (AFTER all hooks)
    if (isInitializing || doctorExists === null) {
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

    // No-doctor-profile screen (AFTER all hooks)
    if (!isAuthenticated || user?.role !== 'doctor') {
      return (
        <div className="min-h-screen flex flex-col">
          <Header />
          <main className="flex-1 bg-muted/30 py-8 flex items-center justify-center">
            <div className="max-w-lg w-full px-4 text-center">
              <Card>
                <CardContent className="py-12">
                  <h2 className="text-2xl font-bold mb-2">
                    {isRTL ? 'لوحة تحكم المرضى' : 'Patient Dashboard'}
                  </h2>
                  <p className="text-muted-foreground mb-6">
                    {isRTL ? 'يرجى استخدام لوحة تحكم المريض' : 'Please use patient dashboard'}
                  </p>
                  <Button onClick={() => setLocation('/dashboard')} className="mr-2">
                    {isRTL ? 'لوحة المريض' : 'Patient Dashboard'}
                  </Button>
                  <Button variant="outline" onClick={() => setLocation('/')}>
                    {isRTL ? 'الرئيسية' : 'Home'}
                  </Button>
                </CardContent>
              </Card>
            </div>
          </main>
          <Footer />
        </div>
      );
    }

    if (doctorExists === false) {
      return (
        <div className="min-h-screen flex flex-col">
          <Header />
          <main className="flex-1 bg-muted/30 py-8 flex items-center justify-center">
            <div className="max-w-lg w-full px-4">
              <Card className="overflow-visible text-center">
                <CardContent className="py-12">
                  <h2 className="text-2xl font-bold mb-2">{isRTL ? 'ملف الطبيب غير موجود' : 'Doctor profile not found'}</h2>
                  <p className="text-muted-foreground mb-6">{isRTL ? 'الرجاء إكمال ملفك الطبي لعرض لوحة القيادة' : 'Please complete your doctor profile to view dashboard'}</p>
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
    // Functions (no hooks) - at top level after hooks, before conditions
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



    const fetchStats = async () => {
      setIsLoadingStats(true);
      try {
        const token = localStorage.getItem('auth_token');
        const res = await fetch(`/api/doctors/me/dashboard`, {
          headers: { 'Authorization': `Bearer ${token}` },
        });
        const result = await res.json();
        if (result.success && result.data) {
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
      const getStatusConfig = (s: string) => {
        switch(s.toLowerCase()) {
          case 'confirmed':
            return { className: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-100', label: t('appointment.confirmed') || 'Confirmed' };
          case 'pending':
            return { className: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-100', label: t('appointment.pending') || 'Pending' };
          case 'cancelled':
            return { className: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-100', label: t('appointment.cancelled') || 'Cancelled' };
          case 'completed':
            return { className: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-100', label: t('appointment.completed') || 'Completed' };
          default:
            return { className: 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-100', label: s };
        }
      };
      const config = getStatusConfig(status);
      return <Badge className={config.className}>{config.label}</Badge>;
    };

    const handleConfirmAppointment = async (id: string) => {
      toast({
        title: "Appointment confirmed",
        description: "The appointment has been confirmed.",
      });
      // TODO: API call
    };

    const handleRejectAppointment = async (id: string) => {
      toast({
        title: "Appointment rejected",
        description: "The appointment has been rejected.",
      });
      // TODO: API call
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
