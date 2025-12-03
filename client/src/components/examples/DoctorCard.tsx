import { LanguageProvider } from '@/contexts/LanguageContext';
import DoctorCard from '../DoctorCard';

export default function DoctorCardExample() {
  // todo: remove mock functionality
  const mockDoctor = {
    id: '1',
    name: 'د. فاطمة الزهراء',
    specialty: 'أمراض القلب',
    specialtyKey: 'cardiology',
    city: 'الدار البيضاء',
    cityKey: 'casablanca',
    price: 350,
    rating: 4.8,
    reviewCount: 127,
    isFeatured: true,
    isVerified: true,
    isAvailableToday: true,
  };

  return (
    <LanguageProvider>
      <div className="max-w-2xl">
        <DoctorCard {...mockDoctor} />
      </div>
    </LanguageProvider>
  );
}
