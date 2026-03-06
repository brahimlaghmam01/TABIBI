import { useState, useEffect } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import HeroSection from '@/components/HeroSection';
import DoctorCard from '@/components/DoctorCard';
import SpecialtyCard from '@/components/SpecialtyCard';
import { Button } from '@/components/ui/button';
import { ArrowLeft, ArrowRight, Shield, Clock, Users, CheckCircle, Loader2 } from 'lucide-react';
import { useLocation } from 'wouter';

interface ApiDoctor {
  id: number;
  user_id: number;
  specialty: string;
  bio: string;
  bio_fr: string;
  price: string;
  city: string;
  is_featured: boolean;
  is_verified: boolean;
  rating: string;
  total_reviews: number;
  user: {
    id: number;
    name: string;
    email: string;
    avatar: string | null;
  };
}

interface DoctorDisplay {
  id: string;
  name: string;
  specialty: string;
  specialtyKey: string;
  city: string;
  cityKey: string;
  price: number;
  rating: number;
  reviewCount: number;
  avatar?: string;
  isFeatured: boolean;
  isVerified: boolean;
  isAvailableToday: boolean;
}

const specialties = [
  { key: 'general', count: 1250 },
  { key: 'cardiology', count: 234 },
  { key: 'dermatology', count: 189 },
  { key: 'pediatrics', count: 312 },
  { key: 'gynecology', count: 278 },
  { key: 'ophthalmology', count: 156 },
  { key: 'dentistry', count: 423 },
  { key: 'orthopedics', count: 134 },
];

export default function Home() {
  const { t, isRTL } = useLanguage();
  const [, setLocation] = useLocation();
  const [featuredDoctors, setFeaturedDoctors] = useState<DoctorDisplay[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchFeaturedDoctors = async () => {
      try {
        const response = await fetch('/api/doctors?featured=1');
        const result = await response.json();

        if (result.success && result.data?.data) {
          const mappedDoctors: DoctorDisplay[] = result.data.data.slice(0, 3).map((doc: ApiDoctor) => ({
            id: String(doc.id),
            name: doc.user?.name || 'Unknown',
            specialty: doc.specialty,
            specialtyKey: doc.specialty.toLowerCase().replace(/\s+/g, ''),
            city: doc.city || '',
            cityKey: (doc.city || '').toLowerCase().replace(/\s+/g, ''),
            price: parseFloat(doc.price) || 0,
            rating: parseFloat(doc.rating) || 0,
            reviewCount: doc.total_reviews || 0,
            avatar: doc.user?.avatar || undefined,
            isFeatured: doc.is_featured,
            isVerified: doc.is_verified,
            isAvailableToday: false,
          }));
          setFeaturedDoctors(mappedDoctors);
        }
      } catch (error) {
        console.error('Failed to fetch featured doctors:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchFeaturedDoctors();
  }, []);

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      
      <main className="flex-1">
        <HeroSection />

        {/* Specialties Section */}
        <section className="py-16 bg-background">
          <div className="container mx-auto px-4">
            <div className="flex items-center justify-between mb-8 flex-wrap gap-4">
              <div>
                <h2 className="text-2xl md:text-3xl font-bold" data-testid="text-specialties-title">
                  {isRTL ? 'التخصصات الطبية' : 'Spécialités médicales'}
                </h2>
                <p className="text-muted-foreground mt-2">
                  {isRTL ? 'اختر التخصص الذي تبحث عنه' : 'Choisissez la spécialité que vous recherchez'}
                </p>
              </div>
              <Button variant="outline" onClick={() => setLocation('/search')} data-testid="button-view-all-specialties">
                {t('common.seeAll')}
                {isRTL ? <ArrowLeft className="h-4 w-4 mr-2" /> : <ArrowRight className="h-4 w-4 ml-2" />}
              </Button>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-4">
              {specialties.map((specialty) => (
                <SpecialtyCard
                  key={specialty.key}
                  specialtyKey={specialty.key}
                  doctorCount={specialty.count}
                />
              ))}
            </div>
          </div>
        </section>

        {/* Featured Doctors Section */}
        <section className="py-16 bg-muted/30">
          <div className="container mx-auto px-4">
            <div className="flex items-center justify-between mb-8 flex-wrap gap-4">
              <div>
                <h2 className="text-2xl md:text-3xl font-bold" data-testid="text-featured-doctors-title">
                  {isRTL ? 'الأطباء المميزون' : 'Médecins en vedette'}
                </h2>
                <p className="text-muted-foreground mt-2">
                  {isRTL ? 'أفضل الأطباء المعتمدين في المغرب' : 'Les meilleurs médecins certifiés au Maroc'}
                </p>
              </div>
              <Button variant="outline" onClick={() => setLocation('/doctors')} data-testid="button-view-all-doctors">
                {t('common.seeAll')}
                {isRTL ? <ArrowLeft className="h-4 w-4 mr-2" /> : <ArrowRight className="h-4 w-4 ml-2" />}
              </Button>
            </div>
            {isLoading ? (
              <div className="flex justify-center py-12">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
              </div>
            ) : featuredDoctors.length > 0 ? (
              <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
                {featuredDoctors.map((doctor) => (
                  <DoctorCard key={doctor.id} {...doctor} />
                ))}
              </div>
            ) : (
              <div className="text-center py-12 text-muted-foreground">
                {isRTL ? 'لا يوجد أطباء مميزون حالياً' : 'Aucun médecin en vedette pour le moment'}
              </div>
            )}
          </div>
        </section>

        {/* Features Section */}
        <section className="py-16 bg-background">
          <div className="container mx-auto px-4">
            <div className="text-center mb-12">
              <h2 className="text-2xl md:text-3xl font-bold" data-testid="text-features-title">
                {isRTL ? 'لماذا تختار طبيبي؟' : 'Pourquoi choisir Tabibii?'}
              </h2>
              <p className="text-muted-foreground mt-2 max-w-2xl mx-auto">
                {isRTL 
                  ? 'نقدم لك أفضل تجربة لحجز المواعيد الطبية في المغرب'
                  : 'Nous vous offrons la meilleure expérience de réservation de rendez-vous médicaux au Maroc'
                }
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
              <div className="text-center">
                <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-primary/10 flex items-center justify-center">
                  <Shield className="h-8 w-8 text-primary" />
                </div>
                <h3 className="font-semibold mb-2">{isRTL ? 'أطباء موثوقون' : 'Médecins vérifiés'}</h3>
                <p className="text-sm text-muted-foreground">
                  {isRTL ? 'جميع الأطباء معتمدون ومرخصون' : 'Tous les médecins sont certifiés et agréés'}
                </p>
              </div>
              <div className="text-center">
                <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-primary/10 flex items-center justify-center">
                  <Clock className="h-8 w-8 text-primary" />
                </div>
                <h3 className="font-semibold mb-2">{isRTL ? 'حجز سريع' : 'Réservation rapide'}</h3>
                <p className="text-sm text-muted-foreground">
                  {isRTL ? 'احجز موعدك في أقل من دقيقة' : 'Prenez rendez-vous en moins d\'une minute'}
                </p>
              </div>
              <div className="text-center">
                <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-primary/10 flex items-center justify-center">
                  <Users className="h-8 w-8 text-primary" />
                </div>
                <h3 className="font-semibold mb-2">{isRTL ? 'تقييمات حقيقية' : 'Avis authentiques'}</h3>
                <p className="text-sm text-muted-foreground">
                  {isRTL ? 'اقرأ تقييمات المرضى الحقيقية' : 'Lisez les avis des vrais patients'}
                </p>
              </div>
              <div className="text-center">
                <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-primary/10 flex items-center justify-center">
                  <CheckCircle className="h-8 w-8 text-primary" />
                </div>
                <h3 className="font-semibold mb-2">{isRTL ? 'تأكيد فوري' : 'Confirmation instantanée'}</h3>
                <p className="text-sm text-muted-foreground">
                  {isRTL ? 'احصل على تأكيد موعدك فوراً' : 'Obtenez la confirmation de votre rendez-vous instantanément'}
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="py-16 bg-primary text-primary-foreground">
          <div className="container mx-auto px-4 text-center">
            <h2 className="text-2xl md:text-3xl font-bold mb-4">
              {isRTL ? 'هل أنت طبيب؟' : 'Vous êtes médecin?'}
            </h2>
            <p className="mb-8 max-w-2xl mx-auto opacity-90">
              {isRTL 
                ? 'انضم إلى شبكتنا وابدأ في استقبال مرضى جدد اليوم. سجل مجاناً واحصل على حساب طبيب.'
                : 'Rejoignez notre réseau et commencez à recevoir de nouveaux patients dès aujourd\'hui. Inscrivez-vous gratuitement et obtenez un compte médecin.'
              }
            </p>
            <div className="flex items-center justify-center gap-4 flex-wrap">
              <Button 
                variant="secondary" 
                size="lg"
                onClick={() => setLocation('/doctor/register')}
                data-testid="button-doctor-signup"
              >
                {isRTL ? 'سجل كطبيب' : 'S\'inscrire en tant que médecin'}
              </Button>
              <Button 
                variant="outline" 
                size="lg"
                className="bg-transparent border-primary-foreground text-primary-foreground hover:bg-primary-foreground/10"
                onClick={() => setLocation('/subscriptions')}
                data-testid="button-view-plans"
              >
                {isRTL ? 'عرض الباقات' : 'Voir les forfaits'}
              </Button>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
