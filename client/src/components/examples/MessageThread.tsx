import { useState } from 'react';
import { LanguageProvider } from '@/contexts/LanguageContext';
import MessageThread from '../MessageThread';

export default function MessageThreadExample() {
  // todo: remove mock functionality
  const [messages, setMessages] = useState([
    { id: '1', content: 'السلام عليكم، كيف حالك؟', senderId: 'other', timestamp: '10:30', isOwn: false },
    { id: '2', content: 'وعليكم السلام، الحمد لله بخير. كيف يمكنني مساعدتك؟', senderId: 'me', timestamp: '10:32', isOwn: true },
    { id: '3', content: 'أريد الاستفسار عن موعدي القادم', senderId: 'other', timestamp: '10:33', isOwn: false },
  ]);

  const handleSendMessage = (content: string) => {
    setMessages([...messages, {
      id: Date.now().toString(),
      content,
      senderId: 'me',
      timestamp: new Date().toLocaleTimeString('ar-MA', { hour: '2-digit', minute: '2-digit' }),
      isOwn: true,
    }]);
  };

  return (
    <LanguageProvider>
      <div className="h-96 border rounded-lg">
        <MessageThread
          recipientName="د. أحمد بنعلي"
          messages={messages}
          onSendMessage={handleSendMessage}
        />
      </div>
    </LanguageProvider>
  );
}
