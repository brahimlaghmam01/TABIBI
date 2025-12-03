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
import { Search as SearchIcon, Filter, X } from 'lucide-react';

// todo: remove mock functionality
const mockDoctors = [
  {
    id: '1',
    name: 'د. فاطمة الزهراء',
    specialty: 'أمراض القلب',
    specialtyKey: 'cardiology',
    city: 'الدار البيضاء',
    cityKey: 'casablanca',
    price: 350,
    rating: 4.9,
    reviewCount: 156,
    isFeatured: true,
    isVerified: true,
    isAvailableToday: true,
  },
  {
    id: '2',
    name: 'د. أحمد بنعلي',
    specialty: 'أمراض القلب',
    specialtyKey: 'cardiology',
    city: 'الدار البيضاء',
    cityKey: 'casablanca',
    price: 300,
    rating: 4.8,
    reviewCount: 98,
    isVerified: true,
    isAvailableToday: false,
  },
  {
    id: '3',
    name: 'د. ليلى العلوي',
    specialty: 'أمراض القلب',
    specialtyKey: 'cardiology',
    city: 'الدار البيضاء',
    cityKey: 'casablanca',
    price: 400,
    rating: 4.7,
    reviewCount: 87,
    isVerified: true,
    isAvailableToday: true,
  },
  {
    id: '4',
    name: 'د. محمد الحسني',
    specialty: 'طب عام',
    specialtyKey: 'general',
    city: 'الرباط',
    cityKey: 'rabat',
    price: 200,
    rating: 4.6,
    reviewCount: 234,
    isVerified: true,
    isAvailableToday: true,
  },
  {
    id: '5',
    name: 'د. سعاد المنصوري',
    specialty: 'طب الأطفال',
    specialtyKey: 'pediatrics',
    city: 'مراكش',
    cityKey: 'marrakech',
    price: 250,
    rating: 4.9,
    reviewCount: 312,
    isFeatured: true,
    isVerified: true,
    isAvailableToday: false,
  },
];

export default function SearchPage() {
  const { t, isRTL } = useLanguage();
  const search = useSearch();
  const [, setLocation] = useLocation();
  
  const params = new URLSearchParams(search);
  const initialCity = params.get('city') || '';
  const initialSpecialty = params.get('specialty') || '';

  const [city, setCity] = useState(initialCity);
  const [specialty, setSpecialty] = useState(initialSpecialty);
  const [searchQuery, setSearchQuery] = useState('');
  const [priceRange, setPriceRange] = useState([0, 1000]);
  const [availableToday, setAvailableToday] = useState(false);
  const [verifiedOnly, setVerifiedOnly] = useState(false);
  const [sortBy, setSortBy] = useState('rating');
  const [showFilters, setShowFilters] = useState(false);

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

  const filteredDoctors = mockDoctors.filter((doctor) => {
    if (city && doctor.cityKey !== city) return false;
    if (specialty && doctor.specialtyKey !== specialty) return false;
    if (availableToday && !doctor.isAvailableToday) return false;
    if (verifiedOnly && !doctor.isVerified) return false;
    if (doctor.price < priceRange[0] || doctor.price > priceRange[1]) return false;
    if (searchQuery && !doctor.name.includes(searchQuery)) return false;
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

              {sortedDoctors.length === 0 ? (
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
