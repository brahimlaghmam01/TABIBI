import { useState } from 'react';
import { LanguageProvider } from '@/contexts/LanguageContext';
import ConversationList from '../ConversationList';

export default function ConversationListExample() {
  const [selectedId, setSelectedId] = useState<string | null>(null);

  // todo: remove mock functionality
  const mockConversations = [
    { id: '1', name: 'د. أحمد بنعلي', lastMessage: 'شكراً لك، موعدك مؤكد', timestamp: '10:30', unreadCount: 2 },
    { id: '2', name: 'سارة محمد', lastMessage: 'هل يمكنني تغيير الموعد؟', timestamp: 'أمس', unreadCount: 0 },
    { id: '3', name: 'محمد علي', lastMessage: 'تم إلغاء الموعد', timestamp: '15/12', unreadCount: 1 },
  ];

  return (
    <LanguageProvider>
      <div className="h-80 w-80 border rounded-lg">
        <ConversationList
          conversations={mockConversations}
          selectedId={selectedId}
          onSelect={setSelectedId}
        />
      </div>
    </LanguageProvider>
  );
}
