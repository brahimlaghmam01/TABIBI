import { useState, useEffect } from 'react';
import { useLocation } from 'wouter';
import { useLanguage } from '@/contexts/LanguageContext';
import { useAuth } from '@/contexts/AuthContext';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Calendar } from '@/components/ui/calendar';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { Clock, Save, Loader2 } from 'lucide-react';

interface DaySchedule {
  enabled: boolean;
  start: string;
  end: string;
}

type WeekSchedule = Record<string, DaySchedule>;

const timeSlots = [
  '08:00', '08:30', '09:00', '09:30', '10:00', '10:30', '11:00', '11:30',
  '12:00', '12:30', '13:00', '13:30', '14:00', '14:30', '15:00', '15:30',
  '16:00', '16:30', '17:00', '17:30', '18:00', '18:30', '19:00', '19:30', '20:00'
];

export default function DoctorSchedule() {
  const { t, isRTL } = useLanguage();
  const { toast } = useToast();
  const { user, isAuthenticated } = useAuth();
  const [, setLocation] = useLocation();

  if (!isAuthenticated) {
    setLocation('/login');
    return null;
  }

  if (isAuthenticated && user?.role !== 'doctor') {
    setLocation('/dashboard');
    return null;
  }

  // todo: remove mock functionality
  const [schedule, setSchedule] = useState<WeekSchedule>({
    monday: { enabled: true, start: '09:00', end: '17:00' },
    tuesday: { enabled: true, start: '09:00', end: '17:00' },
    wednesday: { enabled: true, start: '09:00', end: '13:00' },
    thursday: { enabled: true, start: '09:00', end: '17:00' },
    friday: { enabled: true, start: '09:00', end: '17:00' },
    saturday: { enabled: true, start: '09:00', end: '13:00' },
    sunday: { enabled: false, start: '09:00', end: '17:00' },
  });

  const [blockedDates, setBlockedDates] = useState<Array<{id?: number; date: string}>>([]);
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(undefined);
  const [isLoading, setIsLoading] = useState(true);
  const [fetchError, setFetchError] = useState<string | null>(null);

  const days = [
    { key: 'monday', label: t('day.monday') },
    { key: 'tuesday', label: t('day.tuesday') },
    { key: 'wednesday', label: t('day.wednesday') },
    { key: 'thursday', label: t('day.thursday') },
    { key: 'friday', label: t('day.friday') },
    { key: 'saturday', label: t('day.saturday') },
    { key: 'sunday', label: t('day.sunday') },
  ];

  const updateDaySchedule = (day: string, field: keyof DaySchedule, value: string | boolean) => {
    setSchedule((prev) => ({
      ...prev,
      [day]: { ...prev[day], [field]: value },
    }));
  };

  const loadData = async () => {
    setFetchError(null);

    if (!isAuthenticated || user?.role !== 'doctor') {
      setFetchError(isRTL ? 'غير مسموح' : 'Not allowed');
      setIsLoading(false);
      return;
    }

    if (!user?.doctorId) {
      setFetchError(isRTL ? 'ملف الطبيب غير موجود. يرجى إنشاء ملف طبيب.' : 'Doctor profile not found. Please complete your doctor profile.');
      setIsLoading(false);
      return;
    }

    try {
      const token = localStorage.getItem('auth_token');
      // fetch schedules
      const res = await fetch(`/api/doctors/${user.doctorId}/schedules`, {
        headers: { 'Authorization': `Bearer ${token}` },
      });

      if (!res.ok) {
        try {
          const body = await res.json();
          setFetchError(body.message || res.statusText);
        } catch (e) {
          setFetchError(res.statusText || 'Failed to fetch schedules');
        }
        setIsLoading(false);
        return;
      }

      const schedulesRes = await res.json();
      if (schedulesRes.success && schedulesRes.data) {
        const byDay: WeekSchedule = { ...schedule };
        schedulesRes.data.forEach((s: any) => {
          const day = s.day_of_week as string;
          if (byDay[day]) {
            const start = s.start_time ? String(s.start_time).slice(0,5) : byDay[day].start;
            const end = s.end_time ? String(s.end_time).slice(0,5) : byDay[day].end;
            byDay[day] = { enabled: !!s.is_available, start, end };
          }
        });
        setSchedule(byDay);
      }

      // fetch blocked dates
      const bRes = await fetch(`/api/doctors/${user.doctorId}/blocked-dates`, {
        headers: { 'Authorization': `Bearer ${token}` },
      });

      if (!bRes.ok) {
        try {
          const body = await bRes.json();
          setFetchError(body.message || bRes.statusText);
        } catch (e) {
          setFetchError(bRes.statusText || 'Failed to fetch blocked dates');
        }
      } else {
        const blockedRes = await bRes.json();
        if (blockedRes.success && blockedRes.data) {
          setBlockedDates(blockedRes.data.map((b: any) => ({ id: b.id, date: b.date })));
        }
      }
    } catch (err: any) {
      console.error('Failed to load schedule data', err);
      setFetchError(err?.message || 'Network error');
    } finally {
      setIsLoading(false);
    }
  };

  // load on mount
  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const toggleBlockedDate = async () => {
    if (!selectedDate || !user?.doctorId) return;

    const dateStr = selectedDate.toISOString().split('T')[0];
    const existing = blockedDates.find((b) => b.date === dateStr);
    const token = localStorage.getItem('auth_token');

    try {
      if (existing) {
        // remove
        const res = await fetch(`/api/doctors/${user.doctorId}/blocked-dates/${existing.id}`, {
          method: 'DELETE',
          headers: { 'Authorization': `Bearer ${token}` },
        });
        const result = await res.json();
        if (result.success) {
          setBlockedDates((prev) => prev.filter((b) => b.date !== dateStr));
        }
      } else {
        // add
        const res = await fetch(`/api/doctors/${user.doctorId}/blocked-dates`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
          body: JSON.stringify({ date: dateStr }),
        });
        const result = await res.json();
        if (result.success && result.data) {
          setBlockedDates((prev) => [...prev, { id: result.data.id, date: result.data.date }]);
        }
      }
    } catch (err) {
      console.error('Failed to toggle blocked date', err);
    } finally {
      setSelectedDate(undefined);
    }
  };

  const handleSave = async () => {
    if (!user?.doctorId) {
      toast({ title: isRTL ? 'خطأ' : 'Erreur', description: isRTL ? 'غير مسموح' : 'Not allowed', variant: 'destructive' });
      return;
    }

    try {
      const token = localStorage.getItem('auth_token');
      const payload = {
        schedules: Object.entries(schedule).map(([day, s]) => ({
          day_of_week: day,
          start_time: s.start,
          end_time: s.end,
          slot_duration: 30,
          is_available: !!s.enabled,
        })),
      };

      const res = await fetch(`/api/doctors/${user.doctorId}/schedules`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify(payload),
      });

      const result = await res.json();
      if (result.success) {
        toast({ title: isRTL ? 'تم الحفظ' : 'Saved', description: isRTL ? 'تم حفظ الجدول بنجاح' : 'Schedule saved' });
        // optionally reload schedules
        loadData();
      } else {
        toast({ title: isRTL ? 'خطأ' : 'Erreur', description: result.message || 'Failed', variant: 'destructive' });
      }
    } catch (err) {
      console.error('Failed to save schedule', err);
      toast({ title: isRTL ? 'خطأ' : 'Erreur', description: isRTL ? 'فشل في الحفظ' : 'Failed to save', variant: 'destructive' });
    }
  };

  const isDateBlocked = (date: Date) => {
    const dateStr = date.toISOString().split('T')[0];
    return blockedDates.some((b) => b.date === dateStr);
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

  if (fetchError) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-1 bg-muted/30 py-8 flex items-center justify-center">
          <div className="text-center max-w-lg w-full px-4">
            <h2 className="text-2xl font-bold mb-2">{isRTL ? 'خطأ' : 'Error'}</h2>
            <p className="text-sm text-destructive mb-4">{fetchError}</p>
            <div className="flex items-center justify-center gap-4">
              <Button onClick={loadData}>{isRTL ? 'إعادة المحاولة' : 'Retry'}</Button>
              <Button variant="outline" onClick={() => setLocation('/doctor/dashboard')}>{isRTL ? 'لوحة الطبيب' : 'Doctor dashboard'}</Button>
              <Button variant="ghost" onClick={() => setLocation('/doctor/settings')}>{isRTL ? 'تحديث الملف' : 'Edit profile'}</Button>
            </div>
          </div>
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
          <div className="flex items-center justify-between mb-8 flex-wrap gap-4">
            <div>
              <h1 className="text-2xl font-bold">{t('nav.schedule')}</h1>
              <p className="text-muted-foreground">
                {isRTL ? 'إدارة أوقات عملك وأيام الإجازة' : 'Gérez vos horaires de travail et vos jours de congé'}
              </p>
            </div>
            <Button onClick={handleSave} className="gap-2" data-testid="button-save-schedule">
              <Save className="h-5 w-5" />
              {t('common.save')}
            </Button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Weekly Schedule */}
            <Card className="overflow-visible">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg">
                  <Clock className="h-5 w-5" />
                  {isRTL ? 'أوقات العمل الأسبوعية' : 'Horaires hebdomadaires'}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {days.map((day) => (
                  <div 
                    key={day.key} 
                    className={`flex items-center justify-between gap-4 p-3 rounded-lg border ${
                      !schedule[day.key].enabled ? 'bg-muted/50' : ''
                    }`}
                    data-testid={`day-schedule-${day.key}`}
                  >
                    <div className="flex items-center gap-3 min-w-[120px]">
                      <Switch
                        checked={schedule[day.key].enabled}
                        onCheckedChange={(checked) => updateDaySchedule(day.key, 'enabled', checked)}
                        data-testid={`switch-${day.key}`}
                      />
                      <Label className={!schedule[day.key].enabled ? 'text-muted-foreground' : ''}>
                        {day.label}
                      </Label>
                    </div>
                    {schedule[day.key].enabled && (
                      <div className="flex items-center gap-2 flex-wrap">
                        <Select
                          value={schedule[day.key].start}
                          onValueChange={(v) => updateDaySchedule(day.key, 'start', v)}
                        >
                          <SelectTrigger className="w-24" data-testid={`select-start-${day.key}`}>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {timeSlots.map((time) => (
                              <SelectItem key={time} value={time}>{time}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <span className="text-muted-foreground">-</span>
                        <Select
                          value={schedule[day.key].end}
                          onValueChange={(v) => updateDaySchedule(day.key, 'end', v)}
                        >
                          <SelectTrigger className="w-24" data-testid={`select-end-${day.key}`}>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {timeSlots.map((time) => (
                              <SelectItem key={time} value={time}>{time}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    )}
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* Blocked Dates */}
            <Card className="overflow-visible">
              <CardHeader>
                <CardTitle className="text-lg">
                  {isRTL ? 'أيام الإجازة والتواريخ المحظورة' : 'Congés et dates bloquées'}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground mb-4">
                  {isRTL 
                    ? 'اختر التواريخ التي لا تريد استقبال مرضى فيها'
                    : 'Sélectionnez les dates où vous ne souhaitez pas recevoir de patients'
                  }
                </p>
                <Calendar
                  mode="single"
                  selected={selectedDate}
                  onSelect={setSelectedDate}
                  disabled={(date) => date < new Date()}
                  modifiers={{
                    blocked: (date: Date) => blockedDates.some((b) => new Date(b.date).toDateString() === date.toDateString()),
                  }}
                  modifiersStyles={{
                    blocked: { backgroundColor: 'hsl(var(--destructive))', color: 'white', borderRadius: '6px' },
                  }}
                  className="rounded-md border"
                />
                {selectedDate && (
                  <div className="mt-4 flex items-center justify-between gap-4 p-3 rounded-lg border">
                    <span className="text-sm">
                      {selectedDate.toLocaleDateString(isRTL ? 'ar-MA' : 'fr-FR', {
                        weekday: 'long',
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric',
                      })}
                    </span>
                    <Button
                      variant={isDateBlocked(selectedDate) ? 'outline' : 'destructive'}
                      size="sm"
                      onClick={toggleBlockedDate}
                      data-testid="button-toggle-block"
                    >
                      {isDateBlocked(selectedDate)
                        ? (isRTL ? 'إلغاء الحظر' : 'Débloquer')
                        : (isRTL ? 'حظر التاريخ' : 'Bloquer')
                      }
                    </Button>
                  </div>
                )}
                {blockedDates.length > 0 && (
                  <div className="mt-4">
                    <h4 className="font-medium text-sm mb-2">
                      {isRTL ? 'التواريخ المحظورة:' : 'Dates bloquées:'}
                    </h4>
                    <div className="flex flex-wrap gap-2">
                      {blockedDates.map((b, index) => (
                        <span
                          key={index}
                          className="text-xs px-2 py-1 bg-destructive/10 text-destructive rounded"
                        >
                          {new Date(b.date).toLocaleDateString(isRTL ? 'ar-MA' : 'fr-FR')}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
