import { useState } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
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
import { Clock, Save } from 'lucide-react';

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

  const [blockedDates, setBlockedDates] = useState<Date[]>([]);
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(undefined);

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
    console.log('Schedule updated:', day, field, value);
  };

  const toggleBlockedDate = () => {
    if (selectedDate) {
      const isBlocked = blockedDates.some(
        (d) => d.toDateString() === selectedDate.toDateString()
      );
      if (isBlocked) {
        setBlockedDates((prev) =>
          prev.filter((d) => d.toDateString() !== selectedDate.toDateString())
        );
      } else {
        setBlockedDates((prev) => [...prev, selectedDate]);
      }
      setSelectedDate(undefined);
    }
  };

  const handleSave = () => {
    toast({
      title: isRTL ? 'تم الحفظ' : 'Enregistré',
      description: isRTL ? 'تم حفظ الجدول بنجاح' : 'L\'emploi du temps a été enregistré',
    });
    console.log('Schedule saved:', { schedule, blockedDates });
  };

  const isDateBlocked = (date: Date) => {
    return blockedDates.some((d) => d.toDateString() === date.toDateString());
  };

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
                    blocked: blockedDates,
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
                      {blockedDates.map((date, index) => (
                        <span
                          key={index}
                          className="text-xs px-2 py-1 bg-destructive/10 text-destructive rounded"
                        >
                          {date.toLocaleDateString(isRTL ? 'ar-MA' : 'fr-FR')}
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
