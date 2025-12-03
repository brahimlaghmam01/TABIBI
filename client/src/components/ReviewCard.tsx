import { useLanguage } from '@/contexts/LanguageContext';
import { Card, CardContent } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Star, ThumbsUp } from 'lucide-react';

interface ReviewCardProps {
  id: string;
  patientName: string;
  patientAvatar?: string;
  rating: number;
  comment: string;
  date: string;
  helpfulCount: number;
  onHelpful?: (id: string) => void;
}

export default function ReviewCard({
  id,
  patientName,
  patientAvatar,
  rating,
  comment,
  date,
  helpfulCount,
  onHelpful,
}: ReviewCardProps) {
  const { t, isRTL } = useLanguage();

  const handleHelpful = () => {
    onHelpful?.(id);
    console.log('Helpful clicked:', id);
  };

  return (
    <Card className="overflow-visible" data-testid={`card-review-${id}`}>
      <CardContent className="p-4">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <Avatar className="h-10 w-10">
              <AvatarImage src={patientAvatar} alt={patientName} />
              <AvatarFallback>{patientName.charAt(0)}</AvatarFallback>
            </Avatar>
            <div>
              <h4 className="font-medium text-sm" data-testid={`text-review-patient-${id}`}>{patientName}</h4>
              <p className="text-xs text-muted-foreground" data-testid={`text-review-date-${id}`}>{date}</p>
            </div>
          </div>
          <div className="flex items-center gap-1" data-testid={`rating-${id}`}>
            {[...Array(5)].map((_, i) => (
              <Star
                key={i}
                className={`h-4 w-4 ${i < rating ? 'fill-amber-400 text-amber-400' : 'text-muted-foreground'}`}
              />
            ))}
          </div>
        </div>
        
        <p className="mt-3 text-sm text-muted-foreground" data-testid={`text-review-comment-${id}`}>
          {comment}
        </p>

        <div className="flex items-center justify-end mt-3">
          <Button 
            variant="ghost" 
            size="sm" 
            className="gap-1 text-muted-foreground"
            onClick={handleHelpful}
            data-testid={`button-helpful-${id}`}
          >
            <ThumbsUp className="h-4 w-4" />
            {t('review.helpful')} ({helpfulCount})
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
