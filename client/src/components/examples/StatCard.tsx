import StatCard from '../StatCard';
import { Calendar } from 'lucide-react';

export default function StatCardExample() {
  return (
    <div className="w-64">
      <StatCard
        title="المواعيد اليوم"
        value={24}
        icon={Calendar}
        trend={{ value: 12, isPositive: true }}
      />
    </div>
  );
}
