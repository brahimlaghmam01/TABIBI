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
  Home, MapPin, Search, Filter, Loader2,
  CheckCircle, AlertCircle 
} from 'lucide-react';
import { format } from 'date-fns';
import { ar, fr } from 'date-fns/locale';

interface HomeVisitDoctor {
  id: string;
  name: string;
  specialty: string;
  rating: number;
  home_visit_price: number;
  max_distance_km: number;
  avatar?: string;
  is_verified: boolean;
}

const moroccanCities = [
  'الدار البيضاء', 'الرباط', 'فاس', 'مراكش', 'طنجة', 
  'أكادير', 'مكناس', 'وجدة', 'القنيطرة', 'تطوان'
];

export default function HomeVisit() {
  const { isRTL, language } = useLanguage();
  const { isAuthenticated } = useAuth();
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const [doctors, setDoctors] = useState<HomeVisitDoctor[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedDoctor, setSelectedDoctor] = useState<HomeVisitDoctor | null>(null);
  const [showBookingDialog, setShowBookingDialog] = useState(false);

  // Search filters – 'all' is used as the "no filter" sentinel (empty string breaks Radix UI Select)
  const [city, setCity] = useState('all');
  const [specialty, setSpecialty] = useState('all');

  // Booking form
  const [bookingCity, setBookingCity] = useState('');
  const [neighborhood, setNeighborhood] = useState('');
  const [fullAddress, setFullAddress] = useState('');
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(undefined);
  const [patientNotes, setPatientNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    fetchDoctors();
  }, [city, specialty]);

  const fetchDoctors = async () => {
    setIsLoading(true);
    try {
      const params = new URLSearchParams();
      if (city && city !== 'all') params.append('city', city);
      if (specialty && specialty !== 'all') params.append('specialty', specialty);
      
      const response = await fetch(`/api/doctors/home-visit?${params.toString()}`);
      const result = await response.json();
      
      if (result.success) {
        setDoctors((result.data || []).map((doc: HomeVisitDoctor) => ({
          ...doc,
          id: String(doc.id),
        })));
      } else {
        setDoctors([]);
      }
    } catch (error) {
      console.error('Failed to fetch doctors:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleBookVisit = (doctor: HomeVisitDoctor) => {
    if (!isAuthenticated) {
      setLocation('/login');
      return;
    }
    setSelectedDoctor(doctor);
    setShowBookingDialog(true);
  };

  const handleSubmitBooking = async () => {
    if (!selectedDoctor || !bookingCity || !fullAddress || !selectedDate) {
      toast({
        title: isRTL ? 'خطأ' : 'Erreur',
        description: isRTL ? 'يرجى ملء جميع الحقول المطلوبة' : 'Veuillez remplir tous les champs requis',
        variant: 'destructive',
      });
      return;
    }

    setIsSubmitting(true);
    try {
      const token = localStorage.getItem('auth_token');
      const response = await fetch('/api/home-visits', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
          doctor_id: selectedDoctor.id,
          city: bookingCity,
          neighborhood,
          full_address: fullAddress,
          requested_date: format(selectedDate, 'yyyy-MM-dd'),
          patient_notes: patientNotes,
        }),
      });

      const result = await response.json();
      
      if (result.success) {
        toast({
          title: isRTL ? 'تم إرسال الطلب' : 'Demande envoyée',
          description: isRTL ? 'سيتم الرد على طلبك قريباً' : 'Votre demande sera traitée bientôt',
        });
        setShowBookingDialog(false);
        setLocation('/dashboard');
      } else {
        toast({
          title: isRTL ? 'خطأ' : 'Erreur',
          description: result.message,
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

  return (
    <div className={`min-h-screen bg-gray-50 ${isRTL ? 'rtl' : 'ltr'}`}>
      <Header />

      <main className="container mx-auto px-4 py-8">
        {/* Hero Section */}
        <div className="bg-gradient-to-r from-primary to-primary/80 rounded-2xl p-8 mb-8 text-white">
          <div className="flex items-center gap-4 mb-4">
            <Home className="h-12 w-12" />
            <div>
              <h1 className="text-3xl font-bold">
                {isRTL ? 'طبيب في المنزل' : 'Médecin à domicile'}
              </h1>
              <p className="text-white/80">
                {isRTL ? 'احصل على رعاية طبية في راحة منزلك' : 'Recevez des soins médicaux dans le confort de votre maison'}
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
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <Label>{isRTL ? 'المدينة' : 'Ville'}</Label>
                <Select value={city} onValueChange={setCity}>
                  <SelectTrigger>
                    <SelectValue placeholder={isRTL ? 'اختر المدينة' : 'Choisir la ville'} />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">{isRTL ? 'الكل' : 'Tous'}</SelectItem>
                    {moroccanCities.map((c) => (
                      <SelectItem key={c} value={c}>{c}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>{isRTL ? 'التخصص' : 'Spécialité'}</Label>
                <Select value={specialty} onValueChange={setSpecialty}>
                  <SelectTrigger>
                    <SelectValue placeholder={isRTL ? 'اختر التخصص' : 'Choisir la spécialité'} />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">{isRTL ? 'الكل' : 'Tous'}</SelectItem>
                    <SelectItem value="طب عام">{isRTL ? 'طب عام' : 'Médecine générale'}</SelectItem>
                    <SelectItem value="طب الأطفال">{isRTL ? 'طب الأطفال' : 'Pédiatrie'}</SelectItem>
                    <SelectItem value="طب القلب">{isRTL ? 'طب القلب' : 'Cardiologie'}</SelectItem>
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
                    <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center">
                      {doctor.avatar ? (
                        <img src={doctor.avatar} alt={doctor.name} className="w-full h-full rounded-full object-cover" />
                      ) : (
                        <span className="text-2xl font-bold text-primary">{doctor.name.charAt(0)}</span>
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
                      <MapPin className="h-4 w-4" />
                      <span>{isRTL ? `حتى ${doctor.max_distance_km} كم` : `Jusqu'à ${doctor.max_distance_km} km`}</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm font-semibold text-primary">
                      <span>{doctor.home_visit_price} MAD</span>
                    </div>
                  </div>
                  <Button
                    className="w-full mt-4"
                    onClick={() => handleBookVisit(doctor)}
                  >
                    <Home className="h-4 w-4 mr-2" />
                    {isRTL ? 'طلب زيارة منزلية' : 'Demander une visite'}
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
              {isRTL ? 'طلب زيارة منزلية' : 'Demander une visite à domicile'}
            </DialogTitle>
            <DialogDescription>
              {selectedDoctor && (
                <span>{isRTL ? `مع الدكتور ${selectedDoctor.name}` : `Avec Dr. ${selectedDoctor.name}`}</span>
              )}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div>
              <Label>{isRTL ? 'المدينة' : 'Ville'} *</Label>
              <Select value={bookingCity} onValueChange={setBookingCity}>
                <SelectTrigger>
                  <SelectValue placeholder={isRTL ? 'اختر المدينة' : 'Choisir la ville'} />
                </SelectTrigger>
                <SelectContent>
                  {moroccanCities.map((c) => (
                    <SelectItem key={c} value={c}>{c}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label>{isRTL ? 'الحي' : 'Quartier'}</Label>
              <Input
                value={neighborhood}
                onChange={(e) => setNeighborhood(e.target.value)}
                placeholder={isRTL ? 'اسم الحي' : 'Nom du quartier'}
              />
            </div>

            <div>
              <Label>{isRTL ? 'العنوان الكامل' : 'Adresse complète'} *</Label>
              <Textarea
                value={fullAddress}
                onChange={(e) => setFullAddress(e.target.value)}
                placeholder={isRTL ? 'العنوان التفصيلي' : 'Adresse détaillée'}
              />
            </div>

            <div>
              <Label>{isRTL ? 'التاريخ المطلوب' : 'Date souhaitée'} *</Label>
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
              <Label>{isRTL ? 'ملاحظات' : 'Notes'}</Label>
              <Textarea
                value={patientNotes}
                onChange={(e) => setPatientNotes(e.target.value)}
                placeholder={isRTL ? 'أي معلومات إضافية للطبيب' : 'Informations supplémentaires pour le médecin'}
              />
            </div>

            <Button
              className="w-full"
              onClick={handleSubmitBooking}
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <Loader2 className="h-4 w-4 animate-spin mr-2" />
              ) : (
                <CheckCircle className="h-4 w-4 mr-2" />
              )}
              {isRTL ? 'تأكيد الطلب' : 'Confirmer la demande'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      <Footer />
    </div>
  );
}

