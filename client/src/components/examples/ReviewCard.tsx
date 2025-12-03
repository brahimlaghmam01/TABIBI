import { LanguageProvider } from '@/contexts/LanguageContext';
import ReviewCard from '../ReviewCard';

export default function ReviewCardExample() {
  // todo: remove mock functionality
  const mockReview = {
    id: '1',
    patientName: 'سارة أحمد',
    rating: 5,
    comment: 'طبيب ممتاز ومحترف جداً. كان لطيفاً جداً وشرح لي كل شيء بوضوح. أنصح به بشدة.',
    date: '15 ديسمبر 2024',
    helpfulCount: 12,
  };

  return (
    <LanguageProvider>
      <div className="max-w-md">
        <ReviewCard {...mockReview} />
      </div>
    </LanguageProvider>
  );
}
