import { useState } from 'react';
import { LanguageProvider } from '@/contexts/LanguageContext';
import TimeSlotPicker from '../TimeSlotPicker';

export default function TimeSlotPickerExample() {
  const [selectedTime, setSelectedTime] = useState<string | null>(null);

  // todo: remove mock functionality
  const morningSlots = [
    { time: '08:00', available: true },
    { time: '08:30', available: true },
    { time: '09:00', available: false },
    { time: '09:30', available: true },
    { time: '10:00', available: true },
    { time: '10:30', available: false },
    { time: '11:00', available: true },
    { time: '11:30', available: true },
  ];

  const afternoonSlots = [
    { time: '14:00', available: true },
    { time: '14:30', available: true },
    { time: '15:00', available: true },
    { time: '15:30', available: false },
    { time: '16:00', available: true },
    { time: '16:30', available: true },
    { time: '17:00', available: false },
    { time: '17:30', available: true },
  ];

  return (
    <LanguageProvider>
      <div className="max-w-md">
        <TimeSlotPicker
          morningSlots={morningSlots}
          afternoonSlots={afternoonSlots}
          selectedTime={selectedTime}
          onSelectTime={setSelectedTime}
        />
      </div>
    </LanguageProvider>
  );
}
