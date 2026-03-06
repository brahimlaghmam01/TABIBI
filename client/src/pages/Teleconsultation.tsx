import { useState, useEffect } from 'react';
import { useLocation } from 'wouter';
import { useLanguage } from '@/contexts/LanguageContext';
import { useAuth } from '@/contexts/AuthContext';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Calendar } from '@/components/ui/calendar';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { useToast } from '@/hooks/use-toast';
import { 
  Video, Clock, Search, Filter, Loader2, 
  CheckCircle, AlertCircle, Monitor
} from 'lucide-react';
import { format } from 'date-fns';
import { ar, fr } from 'date-fns/locale';

interface TeleconsultDoctor {
  id: string;
  name: string;
  specialty: string;
  rating: number;
  teleconsult_price: number;
  session_duration: number;
  video_enabled: boolean;
  avatar?: string;
  is_verified: boolean;
}

export default function Teleconsultation() {
  const { t, isRTL, language } = useLanguage();
  const { isAuthenticated } = useAuth();
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const [doctors, setDoctors] = useState<TeleconsultDoctor[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedDoctor, setSelectedDoctor] = useState<TeleconsultDoctor | null>(null);
  const [showBookingDialog, setShowBookingDialog] = useState(false);

  // Search filters
  const [specialty, setSpecialty] = useState('');

  // Booking form
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(undefined);
  const [selectedTime, setSelectedTime] = useState('');
  const [patientSymptoms, setPatientSymptoms] = useState('');
  const [consentGiven, setConsentGiven] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const timeSlots = [
    '09:00', '09:30', '10:00', '10:30', '11:00', '11:30',
    '14:00', '14:30', '15:00', '15:30', '16:00', '16:30', '17:00'
  ];

  useEffect(() => {
    fetchDoctors();
  }, [specialty]);

  const fetchDoctors = async () => {
    setIsLoading(true);
    try {
      const params = new URLSearchParams();
      if (specialty) params.append('specialty', specialty);
      
      const response = await fetch(`/api/doctors/teleconsult?${params.toString()}`);
      const result = await response.json();
      
      if (result.success) {
        setDoctors(result.data.map((doc: TeleconsultDoctor) => ({
          ...doc,
          id: String(doc.id),
        })));
      }
    } catch (error) {
      console.error('Failed to fetch doctors:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleBookConsultation = (doctor: TeleconsultDoctor) => {
    if (!isAuthenticated) {
      setLocation('/login');
      return;
    }
    setSelectedDoctor(doctor);
    setShowBookingDialog(true);
  };

  const handleSubmitBooking = async () => {
    if (!selectedDoctor || !selectedDate || !selectedTime || !consentGiven) {
      toast({
        title: isRTL ? 'خطأ' : 'Erreur',
        description: isRTL ? 'يرجى ملء جميع الحقول والموافقة على الشروط' : 'Veuillez remplir tous les champs et accepter les conditions',
        variant: 'destructive',
      });
      return;
    }

    setIsSubmitting(true);
    try {
      const token = localStorage.getItem('auth_token');
      const scheduledAt = `${format(selectedDate, 'yyyy-MM-dd')} ${selectedTime}:00`;
      
      const response = await fetch('/api/teleconsultations', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
          doctor_id: selectedDoctor.id,
          scheduled_at: scheduledAt,
          patient_symptoms: patientSymptoms,
          consent: true,
        }),
      });

      const result = await response.json();
      
      if (result.success) {
        toast({
          title: isRTL ? 'تم الحجز' : 'Réservation confirmée',
          description: isRTL ? 'تم حجز موعد الاستشارة بنجاح' : 'Votre consultation a été réservée',
        });
        setShowBookingDialog(false);
        setLocation('/patient/teleconsultations');
      } else {
        toast({
          title: isRTL ? 'خطأ' : 'Erreur',
          description: result.message,
          variant: 'destructive',
        });
      }
    } catch (error) {
      console.error('Booking error:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className={`min-h-screen bg-gray-50 ${isRTL ? 'rtl' : 'ltr'}`}>
      <Header />

      <main className="container mx-auto px-4 py-8">
        {/* Hero Section */}
        <div className="bg-gradient-to-r from-blue-600 to-blue-500 rounded-2xl p-8 mb-8 text-white">
          <div className="flex items-center gap-4 mb-4">
            <Video className="h-12 w-12" />
            <div>
              <h1 className="text-3xl font-bold">
                {isRTL ? 'استشارة عن بعد' : 'Téléconsultation'}
              </h1>
              <p className="text-white/80">
                {isRTL ? 'تحدث مع طبيب عبر الفيديو من أي مكان' : 'Consultez un médecin par vidéo depuis n\'importe où'}
              </p>
            </div>
          </div>
        </div>

        {/* Search Filters */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Filter className="h-5 w-5" />
              {isRTL ? 'البحث عن طبيب' : 'Rechercher un médecin'}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label>{isRTL ? 'التخصص' : 'Spécialité'}</Label>
                <Select value={specialty} onValueChange={setSpecialty}>
                  <SelectTrigger>
                    <SelectValue placeholder={isRTL ? 'اختر التخصص' : 'Choisir la spécialité'} />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">{isRTL ? 'الكل' : 'Tous'}</SelectItem>
                    <SelectItem value="طب عام">{isRTL ? 'طب عام' : 'Médecine générale'}</SelectItem>
                    <SelectItem value="طب الأطفال">{isRTL ? 'طب الأطفال' : 'Pédiatrie'}</SelectItem>
                    <SelectItem value="طب نفسي">{isRTL ? 'طب نفسي' : 'Psychiatrie'}</SelectItem>
                    <SelectItem value="أمراض جلدية">{isRTL ? 'أمراض جلدية' : 'Dermatologie'}</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="flex items-end">
                <Button onClick={fetchDoctors} className="w-full">
                  <Search className="h-4 w-4 mr-2" />
                  {isRTL ? 'بحث' : 'Rechercher'}
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Doctors List */}
        {isLoading ? (
          <div className="flex justify-center items-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : doctors.length === 0 ? (
          <Card className="p-8 text-center">
            <AlertCircle className="h-12 w-12 mx-auto text-gray-400 mb-4" />
            <p className="text-gray-500">
              {isRTL ? 'لا يوجد أطباء متاحين حالياً' : 'Aucun médecin disponible actuellement'}
            </p>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {doctors.map((doctor) => (
              <Card key={doctor.id} className="overflow-hidden hover:shadow-lg transition-shadow">
                <CardContent className="p-6">
                  <div className="flex items-start gap-4">
                    <div className="w-16 h-16 rounded-full bg-blue-100 flex items-center justify-center">
                      {doctor.avatar ? (
                        <img src={doctor.avatar} alt={doctor.name} className="w-full h-full rounded-full object-cover" />
                      ) : (
                        <span className="text-2xl font-bold text-blue-600">{doctor.name.charAt(0)}</span>
                      )}
                    </div>
                    <div className="flex-1">
                      <h3 className="font-semibold text-lg">{doctor.name}</h3>
                      <p className="text-sm text-gray-500">{doctor.specialty}</p>
                      <div className="flex items-center gap-1 mt-1">
                        <span className="text-yellow-500">★</span>
                        <span className="text-sm">{doctor.rating}</span>
                      </div>
                    </div>
                  </div>
                  <div className="mt-4 space-y-2">
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <Clock className="h-4 w-4" />
                      <span>{doctor.session_duration} {isRTL ? 'دقيقة' : 'min'}</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <Monitor className="h-4 w-4" />
                      <span>{doctor.video_enabled ? (isRTL ? 'فيديو متاح' : 'Vidéo disponible') : (isRTL ? 'صوت فقط' : 'Audio uniquement')}</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm font-semibold text-blue-600">
                      <span>{doctor.teleconsult_price} MAD</span>
                    </div>
                  </div>
                  <Button
                    className="w-full mt-4 bg-blue-600 hover:bg-blue-700"
                    onClick={() => handleBookConsultation(doctor)}
                  >
                    <Video className="h-4 w-4 mr-2" />
                    {isRTL ? 'حجز استشارة' : 'Réserver une consultation'}
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </main>

      {/* Booking Dialog */}
      <Dialog open={showBookingDialog} onOpenChange={setShowBookingDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>
              {isRTL ? 'حجز استشارة عن بعد' : 'Réserver une téléconsultation'}
            </DialogTitle>
            <DialogDescription>
              {selectedDoctor && (
                <span>{isRTL ? `مع الدكتور ${selectedDoctor.name}` : `Avec Dr. ${selectedDoctor.name}`}</span>
              )}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div>
              <Label>{isRTL ? 'التاريخ' : 'Date'} *</Label>
              <Calendar
                mode="single"
                selected={selectedDate}
                onSelect={setSelectedDate}
                locale={language === 'ar' ? ar : fr}
                disabled={(date) => date < new Date()}
                className="rounded-md border"
              />
            </div>

            <div>
              <Label>{isRTL ? 'الوقت' : 'Heure'} *</Label>
              <Select value={selectedTime} onValueChange={setSelectedTime}>
                <SelectTrigger>
                  <SelectValue placeholder={isRTL ? 'اختر الوقت' : 'Choisir l\'heure'} />
                </SelectTrigger>
                <SelectContent>
                  {timeSlots.map((time) => (
                    <SelectItem key={time} value={time}>{time}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label>{isRTL ? 'الأعراض' : 'Symptômes'}</Label>
              <Textarea
                value={patientSymptoms}
                onChange={(e) => setPatientSymptoms(e.target.value)}
                placeholder={isRTL ? 'صف أعراضك' : 'Décrivez vos symptômes'}
              />
            </div>

            <div className="flex items-start gap-2">
              <Checkbox
                id="consent"
                checked={consentGiven}
                onCheckedChange={(checked) => setConsentGiven(checked as boolean)}
              />
              <Label htmlFor="consent" className="text-sm leading-relaxed">
                {isRTL
                  ? 'أوافق على شروط الاستشارة عن بعد وأفهم أن هذه الخدمة لا تحل محل الفحص الطبي المباشر'
                  : 'J\'accepte les conditions de téléconsultation et je comprends que ce service ne remplace pas un examen médical en personne'}
              </Label>
            </div>

            <Button
              className="w-full bg-blue-600 hover:bg-blue-700"
              onClick={handleSubmitBooking}
              disabled={isSubmitting || !consentGiven}
            >
              {isSubmitting ? (
                <Loader2 className="h-4 w-4 animate-spin mr-2" />
              ) : (
                <CheckCircle className="h-4 w-4 mr-2" />
              )}
              {isRTL ? 'تأكيد الحجز' : 'Confirmer la réservation'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      <Footer />
    </div>
  );
}

