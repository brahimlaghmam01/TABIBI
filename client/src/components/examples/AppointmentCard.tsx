import { LanguageProvider } from '@/contexts/LanguageContext';
import AppointmentCard from '../AppointmentCard';

export default function AppointmentCardExample() {
  // todo: remove mock functionality
  const mockAppointment = {
    id: '1',
    doctorName: 'د. أحمد بنعلي',
    specialty: 'أمراض القلب',
    date: '2024-12-15',
    time: '10:30',
    location: 'شارع محمد الخامس، الدار البيضاء',
    status: 'confirmed' as const,
  };

  return (
    <LanguageProvider>
      <div className="max-w-2xl">
        <AppointmentCard {...mockAppointment} />
      </div>
    </LanguageProvider>
  );
}
