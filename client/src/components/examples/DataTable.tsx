import { useState } from 'react';
import { LanguageProvider } from '@/contexts/LanguageContext';
import DataTable from '../DataTable';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Eye, Trash2 } from 'lucide-react';

export default function DataTableExample() {
  const [currentPage, setCurrentPage] = useState(1);

  // todo: remove mock functionality
  const mockData = [
    { id: '1', name: 'أحمد محمد', email: 'ahmed@example.com', status: 'active' },
    { id: '2', name: 'سارة علي', email: 'sara@example.com', status: 'pending' },
    { id: '3', name: 'محمد حسن', email: 'mohamed@example.com', status: 'inactive' },
  ];

  const columns = [
    { key: 'name', header: 'الاسم' },
    { key: 'email', header: 'البريد الإلكتروني' },
    {
      key: 'status',
      header: 'الحالة',
      render: (item: typeof mockData[0]) => (
        <Badge variant={item.status === 'active' ? 'default' : item.status === 'pending' ? 'secondary' : 'outline'}>
          {item.status === 'active' ? 'نشط' : item.status === 'pending' ? 'معلق' : 'غير نشط'}
        </Badge>
      ),
    },
    {
      key: 'actions',
      header: 'الإجراءات',
      render: (item: typeof mockData[0]) => (
        <div className="flex items-center gap-1">
          <Button variant="ghost" size="icon"><Eye className="h-4 w-4" /></Button>
          <Button variant="ghost" size="icon" className="text-destructive"><Trash2 className="h-4 w-4" /></Button>
        </div>
      ),
    },
  ];

  return (
    <LanguageProvider>
      <div className="max-w-2xl">
        <DataTable
          data={mockData}
          columns={columns}
          currentPage={currentPage}
          totalPages={3}
          onPageChange={setCurrentPage}
        />
      </div>
    </LanguageProvider>
  );
}
