import { useLocation } from 'wouter';
import { useLanguage } from '@/contexts/LanguageContext';
import { Card, CardContent } from '@/components/ui/card';
import { 
  Heart, 
  Eye, 
  Stethoscope, 
  Brain, 
  Bone,
  Baby,
  Activity,
  Smile
} from 'lucide-react';
import { LucideIcon } from 'lucide-react';

interface SpecialtyCardProps {
  specialtyKey: string;
  doctorCount: number;
  icon?: LucideIcon;
}

const specialtyIcons: Record<string, LucideIcon> = {
  general: Stethoscope,
  cardiology: Heart,
  dermatology: Activity,
  pediatrics: Baby,
  gynecology: Activity,
  ophthalmology: Eye,
  dentistry: Smile,
  orthopedics: Bone,
  psychiatry: Brain,
  neurology: Brain,
};

export default function SpecialtyCard({ specialtyKey, doctorCount, icon }: SpecialtyCardProps) {
  const { t, isRTL } = useLanguage();
  const [, setLocation] = useLocation();
  
  const Icon = icon || specialtyIcons[specialtyKey] || Stethoscope;

  const handleClick = () => {
    setLocation(`/search?specialty=${specialtyKey}`);
    console.log('Specialty clicked:', specialtyKey);
  };

  return (
    <Card 
      className="cursor-pointer hover-elevate overflow-visible" 
      onClick={handleClick}
      data-testid={`card-specialty-${specialtyKey}`}
    >
      <CardContent className="p-6 text-center">
        <div className="w-14 h-14 mx-auto mb-4 rounded-full bg-primary/10 flex items-center justify-center">
          <Icon className="h-7 w-7 text-primary" />
        </div>
        <h3 className="font-semibold mb-1" data-testid={`text-specialty-name-${specialtyKey}`}>
          {t(`specialty.${specialtyKey}`)}
        </h3>
        <p className="text-sm text-muted-foreground" data-testid={`text-specialty-count-${specialtyKey}`}>
          {doctorCount} {isRTL ? 'طبيب' : 'médecins'}
        </p>
      </CardContent>
    </Card>
  );
}
