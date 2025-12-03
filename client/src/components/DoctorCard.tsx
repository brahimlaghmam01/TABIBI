import { useLocation } from 'wouter';
import { useLanguage } from '@/contexts/LanguageContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Star, MapPin, Clock, CheckCircle, Sparkles } from 'lucide-react';

interface DoctorCardProps {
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
  isFeatured?: boolean;
  isVerified?: boolean;
  isAvailableToday?: boolean;
}

export default function DoctorCard({
  id,
  name,
  specialty,
  specialtyKey,
  city,
  cityKey,
  price,
  rating,
  reviewCount,
  avatar,
  isFeatured = false,
  isVerified = false,
  isAvailableToday = false,
}: DoctorCardProps) {
  const { t, isRTL } = useLanguage();
  const [, setLocation] = useLocation();

  const handleViewProfile = () => {
    setLocation(`/doctor/${id}`);
    console.log('View profile clicked:', id);
  };

  const handleBookAppointment = () => {
    setLocation(`/booking/${id}`);
    console.log('Book appointment clicked:', id);
  };

  return (
    <Card className="hover-elevate overflow-visible" data-testid={`card-doctor-${id}`}>
      <CardContent className="p-6">
        <div className="flex gap-4">
          <Avatar className="h-20 w-20 border-2 border-primary/20">
            <AvatarImage src={avatar} alt={name} />
            <AvatarFallback className="text-xl bg-primary/10 text-primary">
              {name.charAt(0)}
            </AvatarFallback>
          </Avatar>

          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-2 flex-wrap">
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className="font-semibold text-lg" data-testid={`text-doctor-name-${id}`}>{name}</h3>
                  {isVerified && (
                    <CheckCircle className="h-4 w-4 text-primary" data-testid={`icon-verified-${id}`} />
                  )}
                </div>
                <p className="text-muted-foreground text-sm" data-testid={`text-doctor-specialty-${id}`}>
                  {t(`specialty.${specialtyKey}`) !== `specialty.${specialtyKey}` ? t(`specialty.${specialtyKey}`) : specialty}
                </p>
              </div>
              {isFeatured && (
                <Badge variant="secondary" className="gap-1 bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400">
                  <Sparkles className="h-3 w-3" />
                  {t('doctor.featured')}
                </Badge>
              )}
            </div>

            <div className="flex items-center gap-4 mt-2 flex-wrap">
              <div className="flex items-center gap-1">
                <MapPin className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm text-muted-foreground" data-testid={`text-doctor-city-${id}`}>
                  {t(`city.${cityKey}`) !== `city.${cityKey}` ? t(`city.${cityKey}`) : city}
                </span>
              </div>
              <div className="flex items-center gap-1">
                <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                <span className="text-sm font-medium" data-testid={`text-doctor-rating-${id}`}>{rating.toFixed(1)}</span>
                <span className="text-sm text-muted-foreground">({reviewCount})</span>
              </div>
            </div>

            <div className="flex items-center justify-between mt-4 flex-wrap gap-2">
              <div className="flex items-center gap-3 flex-wrap">
                <div className="text-primary font-semibold" data-testid={`text-doctor-price-${id}`}>
                  {price} {t('common.currency')}
                </div>
                {isAvailableToday && (
                  <Badge variant="outline" className="gap-1 text-green-600 border-green-600">
                    <Clock className="h-3 w-3" />
                    {t('doctor.available')}
                  </Badge>
                )}
              </div>
              <div className="flex items-center gap-2">
                <Button 
                  variant="outline" 
                  size="sm" 
                  onClick={handleViewProfile}
                  data-testid={`button-view-profile-${id}`}
                >
                  {t('doctor.viewProfile')}
                </Button>
                <Button 
                  size="sm" 
                  onClick={handleBookAppointment}
                  data-testid={`button-book-${id}`}
                >
                  {t('doctor.bookAppointment')}
                </Button>
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
