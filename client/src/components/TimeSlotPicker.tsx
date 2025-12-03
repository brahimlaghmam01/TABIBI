import { useState } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Clock } from 'lucide-react';

interface TimeSlot {
  time: string;
  available: boolean;
}

interface TimeSlotPickerProps {
  morningSlots: TimeSlot[];
  afternoonSlots: TimeSlot[];
  selectedTime: string | null;
  onSelectTime: (time: string) => void;
}

export default function TimeSlotPicker({
  morningSlots,
  afternoonSlots,
  selectedTime,
  onSelectTime,
}: TimeSlotPickerProps) {
  const { t } = useLanguage();

  const renderSlots = (slots: TimeSlot[]) => (
    <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
      {slots.map((slot) => (
        <Button
          key={slot.time}
          variant={selectedTime === slot.time ? 'default' : 'outline'}
          size="sm"
          disabled={!slot.available}
          onClick={() => onSelectTime(slot.time)}
          className={`${!slot.available ? 'opacity-50 cursor-not-allowed' : ''}`}
          data-testid={`button-time-${slot.time.replace(':', '')}`}
        >
          {slot.time}
        </Button>
      ))}
    </div>
  );

  return (
    <Card className="overflow-visible">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-lg">
          <Clock className="h-5 w-5" />
          {t('booking.selectTime')}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <div>
          <h4 className="font-medium text-sm mb-3">{t('booking.morning')} (8:00 - 12:00)</h4>
          {renderSlots(morningSlots)}
        </div>
        <div>
          <h4 className="font-medium text-sm mb-3">{t('booking.afternoon')} (14:00 - 18:00)</h4>
          {renderSlots(afternoonSlots)}
        </div>
      </CardContent>
    </Card>
  );
}
