import { LanguageProvider } from '@/contexts/LanguageContext';
import SpecialtyCard from '../SpecialtyCard';

export default function SpecialtyCardExample() {
  return (
    <LanguageProvider>
      <div className="w-48">
        <SpecialtyCard specialtyKey="cardiology" doctorCount={234} />
      </div>
    </LanguageProvider>
  );
}
