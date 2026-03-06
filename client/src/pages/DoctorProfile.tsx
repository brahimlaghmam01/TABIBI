import { useState, useEffect } from 'react';
import { useToast } from '@/hooks/use-toast';
import { useParams, useLocation } from 'wouter';
import { useLanguage } from '@/contexts/LanguageContext';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import ReviewCard from '@/components/ReviewCard';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Star,
  MapPin,
  Phone,
  Clock,
  CheckCircle,
  Sparkles,
  Calendar,
  MessageSquare,
  Share2,
  Heart,
  Loader2
} from 'lucide-react';

interface DoctorData {
  id: string;
  name: string;
  specialty: string;
  specialtyKey: string;
  city: string;
  cityKey: string;
  address: string;
  phone: string;
  price: number;
  rating: number;
  reviewCount: number;
  experience: number;
  isFeatured: boolean;
  isVerified: boolean;
  avatar?: string;
  bio: string;
  schedule: Record<string, { start: string; end: string } | null>;
}

interface ReviewData {
  id: string;
  patientName: string;
  rating: number;
  comment: string;
  date: string;
  helpfulCount: number;
}

export default function DoctorProfile() {
  const { t, isRTL } = useLanguage();
  const { id } = useParams<{ id: string }>();
  const [, setLocation] = useLocation();
  const [isFavorite, setIsFavorite] = useState(false);
  const [doctor, setDoctor] = useState<DoctorData | null>(null);
  const [reviews, setReviews] = useState<ReviewData[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    const fetchDoctor = async () => {
      setIsLoading(true);
      try {
        let response: Response;
        const token = localStorage.getItem('auth_token');

        // Support viewing the current authenticated doctor's profile via /doctor/profile or /doctor/me
        let url = '';
        if (id === 'profile' || id === 'me') {
          if (!token) {
            // Not authenticated; redirect to login for consistency
            setIsLoading(false);
            setDoctor(null);
            setLocation('/login');
            return;
          }
          url = '/api/doctors/me';
          response = await fetch(url, { headers: { Authorization: `Bearer ${token}` } });
        } else {
          url = `/api/doctors/${id}`;
          response = await fetch(url);
        }

        console.debug('[DoctorProfile] fetchDoctor requesting URL:', url, 'tokenPresent:', !!token);

        const contentType = response.headers.get('content-type') || '';
        let result: any = null;
        if (contentType.includes('application/json')) {
          result = await response.json();
        } else {
          const text = await response.text();
          console.error('Unexpected non-JSON response when fetching doctor', { status: response.status, body: text });
          toast({ title: isRTL ? 'خطأ' : 'Error', description: isRTL ? 'حدث خطأ أثناء تحميل ملف الطبيب' : 'Unexpected server response while loading doctor profile', variant: 'destructive' });
          throw new Error('Invalid server response');
        }

        if (result && result.success && result.data) {
          const doc = result.data;
          setDoctor({
            id: String(doc.id),
            name: doc.user?.name || 'Unknown',
            specialty: doc.specialty,
            specialtyKey: doc.specialty.toLowerCase().replace(/\s+/g, ''),
            city: doc.city || '',
            cityKey: (doc.city || '').toLowerCase().replace(/\s+/g, ''),
            address: doc.address || '',
            phone: doc.user?.phone || '',
            price: parseFloat(doc.price) || 0,
            rating: parseFloat(doc.rating) || 0,
            reviewCount: doc.total_reviews || 0,
            experience: doc.experience_years || 0,
            isFeatured: doc.is_featured,
            isVerified: doc.is_verified,
            avatar: doc.user?.avatar || undefined,
            bio: isRTL ? doc.bio : (doc.bio_fr || doc.bio),
            schedule: doc.schedules?.reduce((acc: Record<string, { start: string; end: string } | null>, s: { day_of_week: string; start_time: string; end_time: string }) => {
              acc[s.day_of_week.toLowerCase()] = { start: s.start_time, end: s.end_time };
              return acc;
            }, {
              monday: null, tuesday: null, wednesday: null, thursday: null,
              friday: null, saturday: null, sunday: null
            }) || {}
          });

          // Fetch reviews
          const reviewsResponse = await fetch(`/api/doctors/${id}/reviews`);
          const reviewsContentType = reviewsResponse.headers.get('content-type') || '';
          let reviewsResult: any = null;
          if (reviewsContentType.includes('application/json')) {
            reviewsResult = await reviewsResponse.json();
          } else {
            const text = await reviewsResponse.text();
            console.error('Unexpected non-JSON response when fetching reviews', { status: reviewsResponse.status, body: text });
            reviewsResult = null;
          }
          if (reviewsResult && reviewsResult.success && reviewsResult.data) {
            setReviews(reviewsResult.data.map((r: { id: number; user?: { name: string }; rating: number; comment: string; created_at: string }) => ({
              id: String(r.id),
              patientName: r.user?.name || 'Anonymous',
              rating: r.rating,
              comment: r.comment,
              date: new Date(r.created_at).toLocaleDateString(isRTL ? 'ar-MA' : 'fr-FR'),
              helpfulCount: 0
            })));
          }
        }
      } catch (error) {
        console.error('Failed to fetch doctor:', error);
      } finally {
        setIsLoading(false);
      }
    };

    if (id) {
      fetchDoctor();
    }
  }, [id, isRTL]);

  const days = [
    { key: 'monday', label: t('day.monday') },
    { key: 'tuesday', label: t('day.tuesday') },
    { key: 'wednesday', label: t('day.wednesday') },
    { key: 'thursday', label: t('day.thursday') },
    { key: 'friday', label: t('day.friday') },
    { key: 'saturday', label: t('day.saturday') },
    { key: 'sunday', label: t('day.sunday') },
  ];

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
          <div className="text-center">
            <h2 className="text-2xl font-bold mb-2">
              {isRTL ? 'الطبيب غير موجود' : 'Médecin non trouvé'}
            </h2>
            <Button onClick={() => setLocation('/doctors')}>
              {isRTL ? 'العودة للبحث' : 'Retour à la recherche'}
            </Button>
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
          {/* Doctor Header */}
          <Card className="mb-6 overflow-visible">
            <CardContent className="p-6">
              <div className="flex flex-col md:flex-row gap-6">
                <Avatar className="h-32 w-32 border-4 border-primary/20 mx-auto md:mx-0">
                  <AvatarImage src={doctor.avatar} alt={doctor.name} />
                  <AvatarFallback className="text-4xl bg-primary/10 text-primary">
                    {doctor.name.charAt(0)}
                  </AvatarFallback>
                </Avatar>

                <div className="flex-1 text-center md:text-start">
                  <div className="flex items-center justify-center md:justify-start gap-2 flex-wrap">
                    <h1 className="text-2xl md:text-3xl font-bold" data-testid="text-doctor-name">
                      {doctor.name}
                    </h1>
                    {doctor.isVerified && (
                      <CheckCircle className="h-6 w-6 text-primary" />
                    )}
                    {doctor.isFeatured && (
                      <Badge className="gap-1 bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400">
                        <Sparkles className="h-3 w-3" />
                        {t('doctor.featured')}
                      </Badge>
                    )}
                  </div>
                  <p className="text-lg text-muted-foreground mt-1" data-testid="text-doctor-specialty">
                    {t(`specialty.${doctor.specialtyKey}`)}
                  </p>

                  <div className="flex items-center justify-center md:justify-start gap-6 mt-4 flex-wrap">
                    <div className="flex items-center gap-1">
                      <Star className="h-5 w-5 fill-amber-400 text-amber-400" />
                      <span className="font-semibold">{doctor.rating}</span>
                      <span className="text-muted-foreground">({doctor.reviewCount} {t('doctor.reviews')})</span>
                    </div>
                    <div className="flex items-center gap-1 text-muted-foreground">
                      <MapPin className="h-5 w-5" />
                      <span>{t(`city.${doctor.cityKey}`)}</span>
                    </div>
                    <div className="flex items-center gap-1 text-muted-foreground">
                      <Clock className="h-5 w-5" />
                      <span>{doctor.experience} {isRTL ? 'سنة خبرة' : 'ans d\'expérience'}</span>
                    </div>
                  </div>

                  <div className="flex items-center justify-center md:justify-start gap-3 mt-6 flex-wrap">
                    <Button 
                      size="lg" 
                      className="gap-2"
                      onClick={() => setLocation(`/booking/${doctor.id}`)}
                      data-testid="button-book-appointment"
                    >
                      <Calendar className="h-5 w-5" />
                      {t('doctor.bookAppointment')}
                    </Button>
                    <Button 
                      variant="outline" 
                      size="lg" 
                      className="gap-2"
                      onClick={() => setLocation('/messages')}
                      data-testid="button-message-doctor"
                    >
                      <MessageSquare className="h-5 w-5" />
                      {isRTL ? 'رسالة' : 'Message'}
                    </Button>
                    <Button 
                      variant="ghost" 
                      size="icon"
                      onClick={() => setIsFavorite(!isFavorite)}
                      data-testid="button-favorite"
                    >
                      <Heart className={`h-5 w-5 ${isFavorite ? 'fill-red-500 text-red-500' : ''}`} />
                    </Button>
                    <Button variant="ghost" size="icon" data-testid="button-share">
                      <Share2 className="h-5 w-5" />
                    </Button>
                  </div>
                </div>

                <div className="text-center md:text-end">
                  <div className="text-3xl font-bold text-primary" data-testid="text-doctor-price">
                    {doctor.price} {t('common.currency')}
                  </div>
                  <p className="text-sm text-muted-foreground">{t('doctor.price')}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Main Content */}
            <div className="lg:col-span-2">
              <Tabs defaultValue="about" className="w-full">
                <TabsList className="w-full justify-start mb-4">
                  <TabsTrigger value="about" data-testid="tab-about">{t('doctor.about')}</TabsTrigger>
                  <TabsTrigger value="reviews" data-testid="tab-reviews">{t('doctor.reviews')}</TabsTrigger>
                </TabsList>
                <TabsContent value="about">
                  <Card className="overflow-visible">
                    <CardHeader>
                      <CardTitle>{t('doctor.bio')}</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-muted-foreground leading-relaxed" data-testid="text-doctor-bio">
                        {doctor.bio}
                      </p>
                    </CardContent>
                  </Card>
                </TabsContent>
                <TabsContent value="reviews">
                  <div className="space-y-4">
                    {reviews.length > 0 ? (
                      reviews.map((review) => (
                        <ReviewCard key={review.id} {...review} />
                      ))
                    ) : (
                      <div className="text-center py-8 text-muted-foreground">
                        {isRTL ? 'لا توجد تقييمات بعد' : 'Aucun avis pour le moment'}
                      </div>
                    )}
                  </div>
                </TabsContent>
              </Tabs>
            </div>

            {/* Sidebar */}
            <div className="space-y-6">
              {/* Contact Info */}
              <Card className="overflow-visible">
                <CardHeader>
                  <CardTitle className="text-lg">{isRTL ? 'معلومات الاتصال' : 'Informations de contact'}</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-start gap-3">
                    <MapPin className="h-5 w-5 text-muted-foreground mt-0.5" />
                    <div>
                      <p className="font-medium">{t('doctor.address')}</p>
                      <p className="text-sm text-muted-foreground">{doctor.address}</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <Phone className="h-5 w-5 text-muted-foreground mt-0.5" />
                    <div>
                      <p className="font-medium">{t('doctor.phone')}</p>
                      <p className="text-sm text-muted-foreground" dir="ltr">{doctor.phone}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Schedule */}
              <Card className="overflow-visible">
                <CardHeader>
                  <CardTitle className="text-lg">{t('doctor.schedule')}</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    {days.map((day) => {
                      const schedule = doctor.schedule[day.key as keyof typeof doctor.schedule];
                      return (
                        <div 
                          key={day.key} 
                          className="flex items-center justify-between text-sm"
                        >
                          <span className={schedule ? '' : 'text-muted-foreground'}>{day.label}</span>
                          <span className={schedule ? 'font-medium' : 'text-muted-foreground'}>
                            {schedule 
                              ? `${schedule.start} - ${schedule.end}` 
                              : (isRTL ? 'مغلق' : 'Fermé')
                            }
                          </span>
                        </div>
                      );
                    })}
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
