import { useState, useEffect } from 'react';
import { useParams, useLocation } from 'wouter';
import { useLanguage } from '@/contexts/LanguageContext';
import { useAuth } from '@/contexts/AuthContext';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import TimeSlotPicker from '@/components/TimeSlotPicker';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Calendar } from '@/components/ui/calendar';
import { useToast } from '@/hooks/use-toast';
import { ArrowLeft, ArrowRight, CheckCircle, MapPin, Star, Loader2 } from 'lucide-react';
import { format, addMinutes } from 'date-fns';
import { ar, fr } from 'date-fns/locale';

interface DoctorData {
  id: string;
  name: string;
  specialty: string;
  specialtyKey: string;
  city: string;
  cityKey: string;
  address: string;
  price: number;
  rating: number;
  reviewCount: number;
  avatar?: string;
}

const morningSlots = [
  { time: '08:00', available: true },
  { time: '08:30', available: true },
  { time: '09:00', available: false },
  { time: '09:30', available: true },
  { time: '10:00', available: true },
  { time: '10:30', available: false },
  { time: '11:00', available: true },
  { time: '11:30', available: true },
];

const afternoonSlots = [
  { time: '14:00', available: true },
  { time: '14:30', available: true },
  { time: '15:00', available: true },
  { time: '15:30', available: false },
  { time: '16:00', available: true },
  { time: '16:30', available: true },
  { time: '17:00', available: false },
  { time: '17:30', available: true },
];

export default function Booking() {
  const { t, isRTL, language } = useLanguage();
  const { isAuthenticated, user } = useAuth();
  const { id } = useParams<{ id: string }>();
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const [doctor, setDoctor] = useState<DoctorData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(undefined);
  const [selectedTime, setSelectedTime] = useState<string | null>(null);
  const [reason, setReason] = useState('');
  const [step, setStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [fetchError, setFetchError] = useState<string | null>(null);

  const fetchDoctor = async () => {
    setIsLoading(true);
    setFetchError(null);
    try {
      const response = await fetch(`/api/doctors/${id}`);

      if (!response.ok) {
        // Try parse JSON error body
        try {
          const err = await response.json();
          setFetchError(err.message || response.statusText);
        } catch (e) {
          setFetchError(response.statusText || 'Failed to fetch doctor');
        }
        setDoctor(null);
        return;
      }

      const result = await response.json();

      if (result.success && result.data) {
        const doc = result.data;
        setDoctor({
          id: String(doc.id),
          name: doc.user?.name || 'Unknown',
          specialty: doc.specialty,
          specialtyKey: doc.specialty.toLowerCase().replace(/\s+/g, ''),
          city: doc.city || '',
          cityKey: (doc.city || '').toLowerCase().replace(/\s+/g, ''),
          address: doc.address || '',
          price: parseFloat(doc.price) || 0,
          rating: parseFloat(doc.rating) || 0,
          reviewCount: doc.total_reviews || 0,
          avatar: doc.user?.avatar || undefined,
        });
        setFetchError(null);
      } else {
        setDoctor(null);
        setFetchError(result.message || 'Doctor not found');
      }
    } catch (error: any) {
      console.error('Failed to fetch doctor:', error);
      setDoctor(null);
      setFetchError(error?.message || 'Network error');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (id) {
      fetchDoctor();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const handleConfirmBooking = async () => {
    if (!isAuthenticated) {
      setLocation('/login');
      return;
    }

    if (!selectedDate || !selectedTime || !doctor) {
      toast({
        title: isRTL ? 'خطأ' : 'Erreur',
        description: isRTL ? 'يرجى اختيار التاريخ والوقت' : 'Veuillez sélectionner la date et l\'heure',
        variant: 'destructive',
      });
      return;
    }

    // Prevent doctors from creating bookings from the client side as well
    if (user?.role !== 'patient') {
      toast({
        title: isRTL ? 'غير مسموح' : 'Non autorisé',
        description: isRTL ? 'الأطباء لا يمكنهم حجز مواعيد' : 'Doctors cannot create bookings',
        variant: 'destructive',
      });
      return;
    }

    setIsSubmitting(true);

    try {
      const token = localStorage.getItem('auth_token');
      const [hoursStr, minutesStr] = (selectedTime || '').split(':');
      const startHour = Number(hoursStr);
      const startMin = Number(minutesStr);
      const startDateTime = new Date(selectedDate as Date);
      startDateTime.setHours(startHour, startMin, 0, 0);
      const endDateTime = addMinutes(startDateTime, 30);
      const start_time = format(startDateTime, 'HH:mm');
      const end_time = format(endDateTime, 'HH:mm');

      const response = await fetch('/api/appointments', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
          doctor_id: Number(doctor.id),
          appointment_date: format(selectedDate as Date, 'yyyy-MM-dd'),
          start_time,
          end_time,
          notes: reason,
        }),
      });

      const result = await response.json();

      if (result.success) {
        setStep(3);
      } else {
        const errMsg = result.errors
          ? Object.values(result.errors).flat().join(', ')
          : result.message || (isRTL ? 'فشل في حجز الموعد' : 'Échec de la réservation');

        toast({
          title: isRTL ? 'خطأ' : 'Erreur',
          description: errMsg,
          variant: 'destructive',
        });
      }
    } catch (error) {
      console.error('Booking error:', error);
      toast({
        title: isRTL ? 'خطأ' : 'Erreur',
        description: isRTL ? 'حدث خطأ أثناء الحجز' : 'Une erreur s\'est produite',
        variant: 'destructive',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const formattedDate = selectedDate
    ? format(selectedDate, 'EEEE, d MMMM yyyy', { locale: language === 'ar' ? ar : fr })
    : '';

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

  if (!doctor) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-1 bg-muted/30 py-8 flex items-center justify-center">
          <div className="text-center max-w-lg w-full px-4">
            <h2 className="text-2xl font-bold mb-2">
              {isRTL ? 'الطبيب غير موجود' : 'Médecin non trouvé'}
            </h2>
            {fetchError && (
              <p className="text-sm text-destructive mb-4">{fetchError}</p>
            )}
            <div className="flex items-center justify-center gap-4">
              <Button onClick={() => setLocation('/doctors')}>{isRTL ? 'العودة للبحث' : 'Retour à la recherche'}</Button>
              <Button variant="outline" onClick={fetchDoctor} data-testid="button-retry-doctor">{isRTL ? 'إعادة المحاولة' : 'Réessayer'}</Button>
            </div>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  // If a logged in user is a doctor, disallow booking
  if (isAuthenticated && user?.role === 'doctor') {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-1 bg-muted/30 py-8 flex items-center justify-center">
          <div className="max-w-lg w-full px-4">
            <Card className="overflow-visible text-center">
              <CardContent className="py-12">
                <h2 className="text-2xl font-bold mb-2">{isRTL ? 'غير مسموح' : 'Not allowed'}</h2>
                <p className="text-muted-foreground mb-6">
                  {isRTL ? 'لا يمكن للأطباء حجز مواعيد. يرجى تسجيل الدخول كـ مريض.' : 'Doctors cannot book appointments. Please log in as a patient.'}
                </p>
                <div className="flex items-center justify-center gap-4">
                  <Button onClick={() => setLocation('/doctor/dashboard')}>{isRTL ? 'لوحة الطبيب' : 'Doctor dashboard'}</Button>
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

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      
      <main className="flex-1 bg-muted/30 py-8">
        <div className="container mx-auto px-4 max-w-4xl">
          {/* Progress Steps */}
          <div className="flex items-center justify-center gap-4 mb-8">
            {[1, 2, 3].map((s) => (
              <div key={s} className="flex items-center gap-2">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                  s <= step 
                    ? 'bg-primary text-primary-foreground' 
                    : 'bg-muted text-muted-foreground'
                }`}>
                  {s < step ? <CheckCircle className="h-5 w-5" /> : s}
                </div>
                {s < 3 && (
                  <div className={`w-12 h-1 ${s < step ? 'bg-primary' : 'bg-muted'}`} />
                )}
              </div>
            ))}
          </div>

          {/* Doctor Info Card */}
          <Card className="mb-6 overflow-visible">
            <CardContent className="p-4">
              <div className="flex items-center gap-4">
                <Avatar className="h-16 w-16">
                  <AvatarFallback className="text-xl bg-primary/10 text-primary">
                    {doctor.name.charAt(0)}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1">
                  <h2 className="font-semibold text-lg">{doctor.name}</h2>
                  <p className="text-muted-foreground text-sm">{t(`specialty.${doctor.specialtyKey}`)}</p>
                  <div className="flex items-center gap-4 mt-1 text-sm">
                    <div className="flex items-center gap-1">
                      <MapPin className="h-4 w-4 text-muted-foreground" />
                      <span className="text-muted-foreground">{t(`city.${doctor.cityKey}`)}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                      <span>{doctor.rating}</span>
                    </div>
                  </div>
                </div>
                <div className="text-end">
                  <div className="text-xl font-bold text-primary">{doctor.price} {t('common.currency')}</div>
                  <p className="text-xs text-muted-foreground">{t('doctor.price')}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {step === 1 && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card className="overflow-visible">
                <CardHeader>
                  <CardTitle className="text-lg">{t('booking.selectDate')}</CardTitle>
                </CardHeader>
                <CardContent>
                  <Calendar
                    mode="single"
                    selected={selectedDate}
                    onSelect={setSelectedDate}
                    disabled={(date) => date < new Date() || date.getDay() === 0}
                    className="rounded-md border"
                  />
                </CardContent>
              </Card>

              {selectedDate && (
                <TimeSlotPicker
                  morningSlots={morningSlots}
                  afternoonSlots={afternoonSlots}
                  selectedTime={selectedTime}
                  onSelectTime={setSelectedTime}
                />
              )}
            </div>
          )}

          {step === 1 && selectedDate && selectedTime && (
            <div className="mt-6 flex justify-end">
              <Button 
                size="lg" 
                onClick={() => setStep(2)}
                className="gap-2"
                data-testid="button-next-step"
              >
                {t('common.next')}
                {isRTL ? <ArrowLeft className="h-5 w-5" /> : <ArrowRight className="h-5 w-5" />}
              </Button>
            </div>
          )}

          {step === 2 && (
            <Card className="overflow-visible">
              <CardHeader>
                <CardTitle>{isRTL ? 'تفاصيل الموعد' : 'Détails du rendez-vous'}</CardTitle>
                <CardDescription>
                  {formattedDate} {isRTL ? 'الساعة' : 'à'} {selectedTime}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div>
                  <Label htmlFor="reason">{t('booking.reason')}</Label>
                  <Textarea
                    id="reason"
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                    placeholder={isRTL ? 'صف سبب زيارتك...' : 'Décrivez le motif de votre visite...'}
                    className="mt-2"
                    rows={4}
                    data-testid="input-reason"
                  />
                </div>

                <div className="flex items-center justify-between gap-4 pt-4 border-t">
                  <Button 
                    variant="outline" 
                    onClick={() => setStep(1)}
                    className="gap-2"
                    data-testid="button-back"
                  >
                    {isRTL ? <ArrowRight className="h-5 w-5" /> : <ArrowLeft className="h-5 w-5" />}
                    {t('common.back')}
                  </Button>
                  <Button 
                    size="lg" 
                    onClick={handleConfirmBooking}
                    disabled={isSubmitting}
                    data-testid="button-confirm"
                  >
                    {isSubmitting 
                      ? t('common.loading') 
                      : t('booking.confirm')
                    }
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          {step === 3 && (
            <Card className="overflow-visible text-center">
              <CardContent className="py-12">
                <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center">
                  <CheckCircle className="h-10 w-10 text-green-600 dark:text-green-400" />
                </div>
                <h2 className="text-2xl font-bold mb-2">{t('booking.success')}</h2>
                <p className="text-muted-foreground mb-6 max-w-md mx-auto">
                  {isRTL 
                    ? `تم حجز موعدك مع ${doctor.name} يوم ${formattedDate} الساعة ${selectedTime}`
                    : `Votre rendez-vous avec ${doctor.name} est confirmé pour le ${formattedDate} à ${selectedTime}`
                  }
                </p>
                <div className="flex items-center justify-center gap-4 flex-wrap">
                  <Button onClick={() => setLocation('/appointments')} data-testid="button-view-appointments">
                    {t('nav.appointments')}
                  </Button>
                  <Button variant="outline" onClick={() => setLocation('/')} data-testid="button-go-home">
                    {t('nav.home')}
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
