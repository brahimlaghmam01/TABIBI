import { useState } from 'react';
import { useLocation } from 'wouter';
import { useLanguage } from '@/contexts/LanguageContext';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Search, MapPin, Stethoscope } from 'lucide-react';

export default function HeroSection() {
  const { t, isRTL } = useLanguage();
  const [, setLocation] = useLocation();
  const [city, setCity] = useState('');
  const [specialty, setSpecialty] = useState('');

  const cities = [
    { value: 'casablanca', label: t('city.casablanca') },
    { value: 'rabat', label: t('city.rabat') },
    { value: 'marrakech', label: t('city.marrakech') },
    { value: 'fes', label: t('city.fes') },
    { value: 'tangier', label: t('city.tangier') },
    { value: 'agadir', label: t('city.agadir') },
    { value: 'meknes', label: t('city.meknes') },
    { value: 'oujda', label: t('city.oujda') },
  ];

  const specialties = [
    { value: 'general', label: t('specialty.general') },
    { value: 'cardiology', label: t('specialty.cardiology') },
    { value: 'dermatology', label: t('specialty.dermatology') },
    { value: 'pediatrics', label: t('specialty.pediatrics') },
    { value: 'gynecology', label: t('specialty.gynecology') },
    { value: 'ophthalmology', label: t('specialty.ophthalmology') },
    { value: 'dentistry', label: t('specialty.dentistry') },
    { value: 'orthopedics', label: t('specialty.orthopedics') },
    { value: 'psychiatry', label: t('specialty.psychiatry') },
    { value: 'neurology', label: t('specialty.neurology') },
  ];

  const handleSearch = () => {
    const params = new URLSearchParams();
    if (city) params.set('city', city);
    if (specialty) params.set('specialty', specialty);
    setLocation(`/search?${params.toString()}`);
    console.log('Search triggered:', { city, specialty });
  };

  return (
    <section className="relative min-h-[500px] md:min-h-[600px] flex items-center justify-center overflow-hidden">
      <div 
        className="absolute inset-0 bg-gradient-to-br from-primary/90 via-primary/80 to-primary/70"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.05'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
        }}
      />
      
      <div className="relative z-10 container mx-auto px-4 text-center">
        <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-white mb-6" data-testid="text-hero-title">
          {t('hero.title')}
        </h1>
        <p className="text-lg md:text-xl text-white/90 mb-10 max-w-2xl mx-auto" data-testid="text-hero-subtitle">
          {t('hero.subtitle')}
        </p>

        <div className="bg-white dark:bg-card rounded-lg p-4 md:p-6 shadow-xl max-w-4xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="relative">
              <MapPin className={`absolute top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground ${isRTL ? 'right-3' : 'left-3'}`} />
              <Select value={city} onValueChange={setCity}>
                <SelectTrigger className={`${isRTL ? 'pr-10' : 'pl-10'} h-12`} data-testid="select-city">
                  <SelectValue placeholder={t('search.selectCity')} />
                </SelectTrigger>
                <SelectContent>
                  {cities.map((c) => (
                    <SelectItem key={c.value} value={c.value}>
                      {c.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="relative">
              <Stethoscope className={`absolute top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground ${isRTL ? 'right-3' : 'left-3'}`} />
              <Select value={specialty} onValueChange={setSpecialty}>
                <SelectTrigger className={`${isRTL ? 'pr-10' : 'pl-10'} h-12`} data-testid="select-specialty">
                  <SelectValue placeholder={t('search.selectSpecialty')} />
                </SelectTrigger>
                <SelectContent>
                  {specialties.map((s) => (
                    <SelectItem key={s.value} value={s.value}>
                      {s.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <Button 
              size="lg" 
              className="h-12 gap-2" 
              onClick={handleSearch}
              data-testid="button-hero-search"
            >
              <Search className="h-5 w-5" />
              {t('search.button')}
            </Button>
          </div>
        </div>

        <div className="mt-12 flex flex-wrap items-center justify-center gap-8 text-white/80">
          <div className="text-center" data-testid="stat-doctors">
            <div className="text-3xl md:text-4xl font-bold text-white">+5000</div>
            <div className="text-sm">{isRTL ? 'طبيب مسجل' : 'Médecins inscrits'}</div>
          </div>
          <div className="text-center" data-testid="stat-patients">
            <div className="text-3xl md:text-4xl font-bold text-white">+100K</div>
            <div className="text-sm">{isRTL ? 'مريض راضي' : 'Patients satisfaits'}</div>
          </div>
          <div className="text-center" data-testid="stat-cities">
            <div className="text-3xl md:text-4xl font-bold text-white">50+</div>
            <div className="text-sm">{isRTL ? 'مدينة' : 'Villes'}</div>
          </div>
          <div className="text-center" data-testid="stat-appointments">
            <div className="text-3xl md:text-4xl font-bold text-white">+500K</div>
            <div className="text-sm">{isRTL ? 'موعد تم حجزه' : 'Rendez-vous réservés'}</div>
          </div>
        </div>
      </div>
    </section>
  );
}
