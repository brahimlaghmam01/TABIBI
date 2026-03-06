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
    <section className="relative min-h-[560px] md:min-h-[680px] overflow-hidden">
      {/* Background gradient + subtle texture */}
      <div className="absolute inset-0 bg-gradient-to-br from-slate-800 via-teal-700 to-emerald-500 opacity-95" />
      <div className="absolute -right-24 top-0 w-[480px] h-[480px] rounded-full bg-gradient-to-tr from-white/6 to-white/2 blur-3xl opacity-30 transform rotate-12" />

      <div className="relative z-10 container mx-auto px-6 py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Left content */}
          <div className="lg:col-span-7 text-left text-white">
            <h1 className="text-[48px] md:text-[72px] lg:text-[84px] leading-tight font-extrabold tracking-tight mb-6">
              {t('hero.title') || 'Find Your Perfect Doctor'}
            </h1>

            <p className="max-w-2xl text-lg md:text-xl text-white/90 mb-8">
              {t('hero.subtitle') || 'Connect with qualified healthcare professionals in your area. Book appointments, consult online, and manage your health journey with ease.'}
            </p>

            <div className="flex items-center gap-4 mb-12">
              <Button 
                size="lg"
                className="bg-white text-slate-900 font-semibold px-6 py-3 rounded-full shadow-lg hover:bg-white/90"
                onClick={() => setLocation('/search')}
              >
                {t('hero.findDoctors')}
              </Button>
              <Button 
                size="lg"
                variant="outline"
                className="border border-white/30 text-white px-6 py-3 rounded-full hover:bg-white/10"
                onClick={() => setLocation('/register')}
              >
                {t('hero.getStarted')}
              </Button>
            </div>

            {/* Feature cards */}
            <div className="flex flex-col md:flex-row gap-4 items-start">
              <div className="bg-white/6 rounded-2xl p-4 w-full md:w-48 shadow-lg">
                <div className="text-3xl font-bold text-teal-200 mb-2">5000+</div>
                <div className="text-sm text-white/90 font-semibold mb-1">{t('hero.verifiedDoctors')}</div>
                <div className="text-xs text-white/70">{t('hero.verifiedDoctorsDesc')}</div>
              </div>

              <div className="bg-white/6 rounded-2xl p-4 w-full md:w-48 shadow-lg">
                <div className="text-3xl font-bold text-teal-200 mb-2">50+</div>
                <div className="text-sm text-white/90 font-semibold mb-1">{t('hero.specialties')}</div>
                <div className="text-xs text-white/70">{t('hero.specialtiesDesc')}</div>
              </div>

              <div className="bg-white/6 rounded-2xl p-4 w-full md:w-48 shadow-lg hidden md:block">
                <div className="text-3xl font-bold text-teal-200 mb-2">24/7</div>
                <div className="text-sm text-white/90 font-semibold mb-1">{t('hero.available')}</div>
                <div className="text-xs text-white/70">{t('hero.availableDesc')}</div>
              </div>
            </div>
          </div>

          {/* Right image */}
          <div className="lg:col-span-5 flex items-center justify-center lg:justify-end">
            <div className="relative w-[360px] h-[520px] lg:w-[460px] lg:h-[640px]">
              <div className="absolute inset-0 rounded-[40px] overflow-hidden shadow-2xl ring-1 ring-white/10">
                <img
                  src="https://hips.hearstapps.com/hmg-prod/images/portrait-of-a-happy-young-doctor-in-his-clinic-royalty-free-image-1661432441.jpg?crop=0.66698xw:1xh;center,top&resize=640:*"
                  alt="Female doctor"
                  className="w-full h-full object-cover brightness-110"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent" />
              </div>

              <div className="absolute -left-10 -bottom-8 w-36 h-36 rounded-full bg-gradient-to-tr from-pink-400 to-yellow-300 opacity-80 blur-sm" />
              <div className="absolute -right-8 top-8 w-24 h-24 rounded-full bg-gradient-to-tr from-cyan-300 to-blue-500 opacity-70 blur-sm" />
            </div>
          </div>
        </div>

        {/* Search card preserved below hero */}
        <div className="mt-12 bg-white dark:bg-card rounded-lg p-4 md:p-6 shadow-xl max-w-4xl mx-auto">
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
      </div>
    </section>
  );
}
