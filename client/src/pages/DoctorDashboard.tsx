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
import { Switch } from '@/components/ui/switch';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Calendar,
  Users,
  DollarSign,
  Star,
  Clock,
  CheckCircle,
  XCircle,
  Settings,
  Bell,
  Home
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

type HomeVisitStatus = 'pending' | 'accepted' | 'on_the_way' | 'arrived' | 'completed' | 'cancelled';

interface DoctorHomeVisit {
  id: number;
  patient: { name: string };
  requested_date: string;
  address: string;
  status: HomeVisitStatus;
  notes?: string;
  home_visit_price?: number;
}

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
  const [appointments, setAppointments] = useState<Array<{ id: string, patientName: string, time: string, status: string, reason?: string }>>([]);
  const [isLoadingAppointments, setIsLoadingAppointments] = useState(true);
  const [stats, setStats] = useState<any>(null);
  const [isLoadingStats, setIsLoadingStats] = useState(true);
  const [isInitializing, setIsInitializing] = useState(true);

  // Doctor's incoming home visit requests
  const [doctorHomeVisits, setDoctorHomeVisits] = useState<DoctorHomeVisit[]>([]);
  const [isLoadingDoctorHV, setIsLoadingDoctorHV] = useState(false);

  // Home visit settings state
  const [hvEnabled, setHvEnabled] = useState(false);
  const [hvPrice, setHvPrice] = useState('');
  const [hvDistance, setHvDistance] = useState('');
  const [isLoadingHV, setIsLoadingHV] = useState(false);
  const [isSavingHV, setIsSavingHV] = useState(false);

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

  // Load home visit settings when doctor profile ready
  useEffect(() => {
    if (doctorExists === true) {
      fetchHomeVisitSettings();
    }
  }, [doctorExists]);

  // Load doctor's incoming home visit requests when doctor profile ready
  useEffect(() => {
    if (doctorExists === true) {
      fetchDoctorHomeVisits();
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
                  <Button variant="outline" onClick={() => setLocation('/')}>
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
      const items = Array.isArray(result.data) ? result.data : result.data?.data;
      if (result.success && Array.isArray(items)) {
        const mapped = items.map((apt: any) => ({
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



  const fetchHomeVisitSettings = async () => {
    setIsLoadingHV(true);
    try {
      const token = localStorage.getItem('auth_token');
      const res = await fetch('/api/doctors/me/home-visit-setting', {
        headers: { Authorization: `Bearer ${token}` },
      });
      const result = await res.json();
      if (result.success && result.data) {
        setHvEnabled(!!result.data.is_available);
        setHvPrice(result.data.home_visit_price ? String(result.data.home_visit_price) : '');
        setHvDistance(result.data.max_distance_km ? String(result.data.max_distance_km) : '');
      }
    } catch (err) {
      console.error('Failed to fetch home visit settings', err);
    } finally {
      setIsLoadingHV(false);
    }
  };

  const fetchDoctorHomeVisits = async () => {
    setIsLoadingDoctorHV(true);
    try {
      const token = localStorage.getItem('auth_token');
      const res = await fetch('/api/home-visits/doctor', {
        headers: { Authorization: `Bearer ${token}` },
      });
      const result = await res.json();
      const items = Array.isArray(result.data) ? result.data : result.data?.data;
      if (result.success && Array.isArray(items)) {
        setDoctorHomeVisits(items as DoctorHomeVisit[]);
      }
    } catch (err) {
      console.error('Failed to fetch doctor home visits', err);
    } finally {
      setIsLoadingDoctorHV(false);
    }
  };

  const saveHomeVisitSettings = async () => {
    setIsSavingHV(true);
    try {
      const token = localStorage.getItem('auth_token');
      const res = await fetch('/api/doctors/me/home-visit-setting', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          is_available: hvEnabled,
          home_visit_price: hvPrice ? Number(hvPrice) : 0,
          max_distance_km: hvDistance ? Number(hvDistance) : 10,
        }),
      });
      const result = await res.json();
      if (result.success) {
        toast({
          title: isRTL ? 'تم الحفظ' : 'Enregistré',
          description: isRTL
            ? hvEnabled ? 'أنت الآن متاح للزيارات المنزلية' : 'تم إيقاف الزيارات المنزلية'
            : hvEnabled ? 'Vous acceptez désormais les visites à domicile' : 'Visites à domicile désactivées',
        });
      } else {
        toast({ title: isRTL ? 'خطأ' : 'Erreur', description: result.message, variant: 'destructive' });
      }
    } catch {
      toast({ title: isRTL ? 'خطأ' : 'Erreur', description: isRTL ? 'حدث خطأ' : 'Une erreur s\'est produite', variant: 'destructive' });
    } finally {
      setIsSavingHV(false);
    }
  };

  const handleHomeVisitStatus = async (id: number, status: 'accepted' | 'cancelled') => {
    try {
      const token = localStorage.getItem('auth_token');
      const body: Record<string, string> = { status };
      if (status === 'cancelled') body.cancellation_reason = 'Rejected by doctor';
      const res = await fetch(`/api/home-visits/${id}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify(body),
      });
      const result = await res.json();
      if (result.success) {
        setDoctorHomeVisits((prev) =>
          prev.map((v) => v.id === id ? { ...v, status } : v)
        );
        toast({
          title: status === 'accepted'
            ? (isRTL ? 'تم قبول الزيارة' : 'Visite acceptée')
            : (isRTL ? 'تم رفض الزيارة' : 'Visite refusée'),
          description: isRTL ? 'تم إرسال إشعار للمريض' : 'Le patient a été notifié',
        });
      } else {
        toast({ title: isRTL ? 'خطأ' : 'Erreur', description: result.message, variant: 'destructive' });
      }
    } catch {
      toast({ title: isRTL ? 'خطأ' : 'Erreur', description: isRTL ? 'حدث خطأ' : 'Une erreur s\'est produite', variant: 'destructive' });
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

  const statusBadge = (status: string) => {
    const getStatusConfig = (s: string) => {
      switch (s.toLowerCase()) {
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
    try {
      const token = localStorage.getItem('auth_token');
      const response = await fetch(`/api/appointments/${id}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({ status: 'confirmed' }),
      });
      const result = await response.json();
      if (result.success) {
        setAppointments((prev) =>
          prev.map((a) => (a.id === id ? { ...a, status: 'confirmed' } : a))
        );
        toast({
          title: isRTL ? 'تم تأكيد الموعد' : 'Rendez-vous confirmé',
          description: isRTL ? 'تم إرسال إشعار للمريض' : 'Le patient a été notifié',
        });
      } else {
        toast({ title: isRTL ? 'خطأ' : 'Erreur', description: result.message, variant: 'destructive' });
      }
    } catch {
      toast({ title: isRTL ? 'خطأ' : 'Erreur', description: isRTL ? 'حدث خطأ' : 'Une erreur s\'est produite', variant: 'destructive' });
    }
  };

  const handleRejectAppointment = async (id: string) => {
    try {
      const token = localStorage.getItem('auth_token');
      const response = await fetch(`/api/appointments/${id}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({ status: 'cancelled', cancellation_reason: 'Rejected by doctor' }),
      });
      const result = await response.json();
      if (result.success) {
        setAppointments((prev) =>
          prev.map((a) => (a.id === id ? { ...a, status: 'cancelled' } : a))
        );
        toast({
          title: isRTL ? 'تم رفض الموعد' : 'Rendez-vous refusé',
          description: isRTL ? 'تم إرسال إشعار للمريض' : 'Le patient a été notifié',
        });
      } else {
        toast({ title: isRTL ? 'خطأ' : 'Erreur', description: result.message, variant: 'destructive' });
      }
    } catch {
      toast({ title: isRTL ? 'خطأ' : 'Erreur', description: isRTL ? 'حدث خطأ' : 'Une erreur s\'est produite', variant: 'destructive' });
    }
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
                          <div className="flex items-center gap-2 flex-wrap justify-end">
                            <div className="text-end">
                              <p className="font-medium">{appointment.time}</p>
                              {statusBadge(appointment.status)}
                            </div>
                            {appointment.status === 'pending' && (
                              <>
                                <Button
                                  size="sm"
                                  variant="outline"
                                  className="text-green-600 border-green-600 hover:bg-green-50"
                                  onClick={() => handleConfirmAppointment(appointment.id)}
                                >
                                  <CheckCircle className="h-4 w-4 mr-1" />
                                  {isRTL ? 'قبول' : 'Accepter'}
                                </Button>
                                <Button
                                  size="sm"
                                  variant="outline"
                                  className="text-red-600 border-red-600 hover:bg-red-50"
                                  onClick={() => handleRejectAppointment(appointment.id)}
                                >
                                  <XCircle className="h-4 w-4 mr-1" />
                                  {isRTL ? 'رفض' : 'Refuser'}
                                </Button>
                              </>
                            )}
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </CardContent>
              </Card>

              {/* Home Visit Requests Card */}
              <Card className="overflow-visible">
                <CardHeader className="flex flex-row items-center justify-between gap-4 pb-4">
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Home className="h-5 w-5 text-primary" />
                    {isRTL ? 'طلبات الزيارة المنزلية' : 'Demandes de visite à domicile'}
                    {doctorHomeVisits.filter((v) => v.status === 'pending').length > 0 && (
                      <span className="ml-2 inline-flex items-center justify-center rounded-full bg-red-500 text-white text-xs w-5 h-5">
                        {doctorHomeVisits.filter((v) => v.status === 'pending').length}
                      </span>
                    )}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {isLoadingDoctorHV ? (
                    <div className="text-sm text-muted-foreground">{isRTL ? 'جارٍ التحميل...' : 'Chargement...'}</div>
                  ) : doctorHomeVisits.length === 0 ? (
                    <div className="text-sm text-muted-foreground py-4 text-center">
                      {isRTL ? 'لا توجد طلبات زيارة منزلية' : 'Aucune demande de visite à domicile'}
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {doctorHomeVisits.map((visit) => (
                        <div key={visit.id} className="flex items-start justify-between gap-4 p-4 rounded-lg border flex-wrap">
                          <div className="flex items-start gap-3">
                            <Avatar className="h-10 w-10">
                              <AvatarFallback>{visit.patient?.name?.charAt(0) || '?'}</AvatarFallback>
                            </Avatar>
                            <div>
                              <h4 className="font-medium">{visit.patient?.name || '—'}</h4>
                              <p className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5">
                                <Home className="h-3.5 w-3.5" />
                                {visit.address}
                              </p>
                              <p className="text-xs text-muted-foreground mt-0.5">
                                {new Date(visit.requested_date).toLocaleDateString(isRTL ? 'ar-MA' : 'fr-MA', {
                                  weekday: 'short', year: 'numeric', month: 'short', day: 'numeric',
                                })}
                              </p>
                              {visit.notes && (
                                <p className="text-xs text-muted-foreground mt-1 italic">"{visit.notes}"</p>
                              )}
                            </div>
                          </div>
                          <div className="flex flex-col items-end gap-2">
                            {hvStatusBadge(visit.status)}
                            {visit.status === 'pending' && (
                              <div className="flex gap-2">
                                <Button
                                  size="sm"
                                  variant="outline"
                                  className="text-green-600 border-green-600 hover:bg-green-50"
                                  onClick={() => handleHomeVisitStatus(visit.id, 'accepted')}
                                >
                                  <CheckCircle className={`h-4 w-4 ${isRTL ? 'ml-1' : 'mr-1'}`} />
                                  {isRTL ? 'قبول' : 'Accepter'}
                                </Button>
                                <Button
                                  size="sm"
                                  variant="outline"
                                  className="text-red-600 border-red-600 hover:bg-red-50"
                                  onClick={() => handleHomeVisitStatus(visit.id, 'cancelled')}
                                >
                                  <XCircle className={`h-4 w-4 ${isRTL ? 'ml-1' : 'mr-1'}`} />
                                  {isRTL ? 'رفض' : 'Refuser'}
                                </Button>
                              </div>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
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

              {/* Home Visit Settings Card */}
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Home className="h-5 w-5 text-primary" />
                    {isRTL ? 'الزيارة المنزلية' : 'Visite à domicile'}
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {isLoadingHV ? (
                    <div className="text-sm text-muted-foreground">{isRTL ? 'جارٍ التحميل...' : 'Chargement...'}</div>
                  ) : (
                    <>
                      {/* Toggle */}
                      <div className="flex items-center justify-between rounded-lg border p-3 bg-muted/30">
                        <div>
                          <p className="font-medium text-sm">
                            {isRTL ? 'قبول الزيارات المنزلية' : 'Accepter les visites'}
                          </p>
                          <p className="text-xs text-muted-foreground mt-0.5">
                            {hvEnabled
                              ? (isRTL ? 'أنت متاح حالياً' : 'Vous êtes disponible')
                              : (isRTL ? 'غير متاح حالياً' : 'Non disponible')}
                          </p>
                        </div>
                        <div dir="ltr">
                          <Switch
                            checked={hvEnabled}
                            onCheckedChange={setHvEnabled}
                          />
                        </div>
                      </div>

                      {/* Price + Distance (shown when enabled) */}
                      {hvEnabled && (
                        <div className="space-y-3">
                          <div>
                            <Label className="text-sm">{isRTL ? 'سعر الزيارة (درهم)' : 'Prix visite (MAD)'}</Label>
                            <Input
                              type="number"
                              min="0"
                              value={hvPrice}
                              onChange={(e) => setHvPrice(e.target.value)}
                              placeholder="200"
                              className="mt-1"
                            />
                          </div>
                          <div>
                            <Label className="text-sm">{isRTL ? 'أقصى مسافة (كم)' : 'Distance max (km)'}</Label>
                            <Input
                              type="number"
                              min="1"
                              value={hvDistance}
                              onChange={(e) => setHvDistance(e.target.value)}
                              placeholder="15"
                              className="mt-1"
                            />
                          </div>
                        </div>
                      )}

                      <Button
                        className="w-full"
                        onClick={saveHomeVisitSettings}
                        disabled={isSavingHV}
                        variant={hvEnabled ? 'default' : 'outline'}
                      >
                        {isSavingHV
                          ? (isRTL ? 'جارٍ الحفظ...' : 'Enregistrement...')
                          : (isRTL ? 'حفظ الإعدادات' : 'Enregistrer')}
                      </Button>
                    </>
                  )}
                </CardContent>
              </Card>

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
