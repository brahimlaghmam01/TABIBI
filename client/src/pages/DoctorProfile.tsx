import { useState } from 'react';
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
  Heart
} from 'lucide-react';

// todo: remove mock functionality
const mockDoctor = {
  id: '1',
  name: 'د. فاطمة الزهراء',
  specialty: 'أمراض القلب',
  specialtyKey: 'cardiology',
  city: 'الدار البيضاء',
  cityKey: 'casablanca',
  address: 'شارع محمد الخامس، عمارة 23، الطابق 3',
  phone: '+212 5 22 12 34 56',
  price: 350,
  rating: 4.9,
  reviewCount: 156,
  experience: 15,
  isFeatured: true,
  isVerified: true,
  avatar: undefined as string | undefined,
  bio: 'طبيبة متخصصة في أمراض القلب والأوعية الدموية مع أكثر من 15 سنة من الخبرة. حاصلة على شهادة الدكتوراه من جامعة محمد الخامس بالرباط وتدريب متقدم في مستشفى جورج بومبيدو بباريس.',
  schedule: {
    monday: { start: '09:00', end: '17:00' },
    tuesday: { start: '09:00', end: '17:00' },
    wednesday: { start: '09:00', end: '13:00' },
    thursday: { start: '09:00', end: '17:00' },
    friday: { start: '09:00', end: '17:00' },
    saturday: { start: '09:00', end: '13:00' },
    sunday: null,
  },
};

const mockReviews = [
  {
    id: '1',
    patientName: 'سارة أحمد',
    rating: 5,
    comment: 'طبيبة ممتازة ومحترفة جداً. كانت لطيفة جداً وشرحت لي كل شيء بوضوح. أنصح بها بشدة.',
    date: '15 ديسمبر 2024',
    helpfulCount: 12,
  },
  {
    id: '2',
    patientName: 'محمد علي',
    rating: 5,
    comment: 'تجربة رائعة. الطبيبة صبورة جداً واستمعت لجميع أسئلتي. العيادة نظيفة ومرتبة.',
    date: '10 ديسمبر 2024',
    helpfulCount: 8,
  },
  {
    id: '3',
    patientName: 'أمينة حسن',
    rating: 4,
    comment: 'طبيبة جيدة جداً. كان الانتظار طويلاً قليلاً لكن الاستشارة كانت ممتازة.',
    date: '5 ديسمبر 2024',
    helpfulCount: 5,
  },
];

export default function DoctorProfile() {
  const { t, isRTL } = useLanguage();
  const { id } = useParams<{ id: string }>();
  const [, setLocation] = useLocation();
  const [isFavorite, setIsFavorite] = useState(false);

  const doctor = mockDoctor; // In real app, fetch by id

  const days = [
    { key: 'monday', label: t('day.monday') },
    { key: 'tuesday', label: t('day.tuesday') },
    { key: 'wednesday', label: t('day.wednesday') },
    { key: 'thursday', label: t('day.thursday') },
    { key: 'friday', label: t('day.friday') },
    { key: 'saturday', label: t('day.saturday') },
    { key: 'sunday', label: t('day.sunday') },
  ];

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
                    {mockReviews.map((review) => (
                      <ReviewCard key={review.id} {...review} />
                    ))}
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
