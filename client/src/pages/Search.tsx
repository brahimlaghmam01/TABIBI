import { useState, useEffect } from 'react';
import { useLocation, useSearch } from 'wouter';
import { useLanguage } from '@/contexts/LanguageContext';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import DoctorCard from '@/components/DoctorCard';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { Search as SearchIcon, Filter, X, Loader2 } from 'lucide-react';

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

export default function SearchPage() {
  const { t, isRTL } = useLanguage();
  const search = useSearch();
  const [, setLocation] = useLocation();

  const params = new URLSearchParams(search);
  const initialCity = params.get('city') || '';
  const initialSpecialty = params.get('specialty') || '';

  const [doctors, setDoctors] = useState<DoctorDisplay[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [city, setCity] = useState(initialCity);
  const [specialty, setSpecialty] = useState(initialSpecialty);
  const [searchQuery, setSearchQuery] = useState('');
  const [priceRange, setPriceRange] = useState([0, 1000]);
  const [availableToday, setAvailableToday] = useState(false);
  const [verifiedOnly, setVerifiedOnly] = useState(false);
  const [sortBy, setSortBy] = useState('rating');
  const [showFilters, setShowFilters] = useState(false);

  // Fetch doctors from API
  useEffect(() => {
    const fetchDoctors = async () => {
      setIsLoading(true);
      try {
        const queryParams = new URLSearchParams();
        if (city && city !== 'all') queryParams.append('city', city);
        if (specialty && specialty !== 'all') queryParams.append('specialty', specialty);

        const response = await fetch(`/api/doctors?${queryParams.toString()}`);
        const result = await response.json();

        if (result.success && result.data?.data) {
          const mappedDoctors: DoctorDisplay[] = result.data.data.map((doc: ApiDoctor) => ({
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
            isAvailableToday: false, // TODO: calculate from schedules
          }));
          setDoctors(mappedDoctors);
        }
      } catch (error) {
        console.error('Failed to fetch doctors:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchDoctors();
  }, [city, specialty]);

  const cities = [
    { value: 'casablanca', label: t('city.casablanca') },
    { value: 'rabat', label: t('city.rabat') },
    { value: 'marrakech', label: t('city.marrakech') },
    { value: 'fes', label: t('city.fes') },
    { value: 'tangier', label: t('city.tangier') },
    { value: 'agadir', label: t('city.agadir') },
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
  ];

  const filteredDoctors = doctors.filter((doctor) => {
    if (availableToday && !doctor.isAvailableToday) return false;
    if (verifiedOnly && !doctor.isVerified) return false;
    if (doctor.price < priceRange[0] || doctor.price > priceRange[1]) return false;
    if (searchQuery && !doctor.name.toLowerCase().includes(searchQuery.toLowerCase())) return false;
    return true;
  });

  const sortedDoctors = [...filteredDoctors].sort((a, b) => {
    if (sortBy === 'rating') return b.rating - a.rating;
    if (sortBy === 'price_asc') return a.price - b.price;
    if (sortBy === 'price_desc') return b.price - a.price;
    if (sortBy === 'reviews') return b.reviewCount - a.reviewCount;
    return 0;
  });

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      
      <main className="flex-1 bg-muted/30 py-8">
        <div className="container mx-auto px-4">
          {/* Search Bar */}
          <Card className="mb-6 overflow-visible">
            <CardContent className="p-4">
              <div className="flex flex-col md:flex-row gap-4">
                <div className="flex-1 relative">
                  <SearchIcon className={`absolute top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground ${isRTL ? 'right-3' : 'left-3'}`} />
                  <Input
                    placeholder={t('hero.searchPlaceholder')}
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className={`${isRTL ? 'pr-10' : 'pl-10'}`}
                    data-testid="input-search"
                  />
                </div>
                <Select value={city} onValueChange={setCity}>
                  <SelectTrigger className="md:w-48" data-testid="select-city-filter">
                    <SelectValue placeholder={t('search.selectCity')} />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">{isRTL ? 'كل المدن' : 'Toutes les villes'}</SelectItem>
                    {cities.map((c) => (
                      <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Select value={specialty} onValueChange={setSpecialty}>
                  <SelectTrigger className="md:w-48" data-testid="select-specialty-filter">
                    <SelectValue placeholder={t('search.selectSpecialty')} />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">{isRTL ? 'كل التخصصات' : 'Toutes les spécialités'}</SelectItem>
                    {specialties.map((s) => (
                      <SelectItem key={s.value} value={s.value}>{s.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Button 
                  variant="outline" 
                  className="md:hidden gap-2"
                  onClick={() => setShowFilters(!showFilters)}
                  data-testid="button-toggle-filters"
                >
                  <Filter className="h-4 w-4" />
                  {t('search.filters')}
                </Button>
              </div>
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
            {/* Filters Sidebar */}
            <div className={`${showFilters ? 'block' : 'hidden'} lg:block`}>
              <Card className="overflow-visible sticky top-20">
                <CardHeader className="flex flex-row items-center justify-between pb-3">
                  <CardTitle className="text-lg">{t('search.filters')}</CardTitle>
                  <Button 
                    variant="ghost" 
                    size="icon" 
                    className="lg:hidden"
                    onClick={() => setShowFilters(false)}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div>
                    <Label className="text-sm font-medium mb-3 block">
                      {t('search.price')} ({priceRange[0]} - {priceRange[1]} {t('common.currency')})
                    </Label>
                    <Slider
                      value={priceRange}
                      onValueChange={setPriceRange}
                      min={0}
                      max={1000}
                      step={50}
                      className="mt-2"
                      data-testid="slider-price"
                    />
                  </div>
                  <div className="space-y-3">
                    <div className="flex items-center gap-2">
                      <Checkbox
                        id="availableToday"
                        checked={availableToday}
                        onCheckedChange={(checked) => setAvailableToday(!!checked)}
                        data-testid="checkbox-available-today"
                      />
                      <Label htmlFor="availableToday" className="text-sm cursor-pointer">
                        {t('doctor.available')}
                      </Label>
                    </div>
                    <div className="flex items-center gap-2">
                      <Checkbox
                        id="verifiedOnly"
                        checked={verifiedOnly}
                        onCheckedChange={(checked) => setVerifiedOnly(!!checked)}
                        data-testid="checkbox-verified"
                      />
                      <Label htmlFor="verifiedOnly" className="text-sm cursor-pointer">
                        {t('doctor.verified')}
                      </Label>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Results */}
            <div className="lg:col-span-3">
              <div className="flex items-center justify-between mb-4 flex-wrap gap-4">
                <p className="text-muted-foreground" data-testid="text-results-count">
                  {sortedDoctors.length} {isRTL ? 'نتيجة' : 'résultats'}
                </p>
                <Select value={sortBy} onValueChange={setSortBy}>
                  <SelectTrigger className="w-48" data-testid="select-sort">
                    <SelectValue placeholder={t('search.sortBy')} />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="rating">{t('search.rating')}</SelectItem>
                    <SelectItem value="price_asc">{isRTL ? 'السعر: من الأقل' : 'Prix: croissant'}</SelectItem>
                    <SelectItem value="price_desc">{isRTL ? 'السعر: من الأعلى' : 'Prix: décroissant'}</SelectItem>
                    <SelectItem value="reviews">{isRTL ? 'عدد التقييمات' : 'Nombre d\'avis'}</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {isLoading ? (
                <Card className="overflow-visible">
                  <CardContent className="p-12 text-center">
                    <Loader2 className="h-12 w-12 mx-auto text-primary mb-4 animate-spin" />
                    <h3 className="font-semibold text-lg mb-2">
                      {isRTL ? 'جاري التحميل...' : 'Chargement...'}
                    </h3>
                  </CardContent>
                </Card>
              ) : sortedDoctors.length === 0 ? (
                <Card className="overflow-visible">
                  <CardContent className="p-12 text-center">
                    <SearchIcon className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                    <h3 className="font-semibold text-lg mb-2">{t('search.noResults')}</h3>
                    <p className="text-muted-foreground text-sm">
                      {isRTL
                        ? 'جرب تغيير معايير البحث للعثور على نتائج أكثر'
                        : 'Essayez de modifier vos critères de recherche pour trouver plus de résultats'
                      }
                    </p>
                  </CardContent>
                </Card>
              ) : (
                <div className="space-y-4">
                  {sortedDoctors.map((doctor) => (
                    <DoctorCard key={doctor.id} {...doctor} />
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
