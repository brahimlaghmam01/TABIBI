import { useState } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import ConversationList from '@/components/ConversationList';
import MessageThread from '@/components/MessageThread';
import { Card, CardContent } from '@/components/ui/card';
import { MessageSquare } from 'lucide-react';

// todo: remove mock functionality
const mockConversations = [
  { id: '1', name: 'د. فاطمة الزهراء', lastMessage: 'شكراً لك، موعدك مؤكد', timestamp: '10:30', unreadCount: 2 },
  { id: '2', name: 'د. أحمد بنعلي', lastMessage: 'هل يمكنني مساعدتك؟', timestamp: 'أمس', unreadCount: 0 },
  { id: '3', name: 'د. ليلى العلوي', lastMessage: 'الموعد يوم الخميس', timestamp: '15/12', unreadCount: 1 },
];

const mockMessages: Record<string, Array<{ id: string; content: string; senderId: string; timestamp: string; isOwn: boolean }>> = {
  '1': [
    { id: '1', content: 'السلام عليكم، أود الاستفسار عن موعدي', senderId: 'me', timestamp: '10:20', isOwn: true },
    { id: '2', content: 'وعليكم السلام، موعدك يوم الخميس الساعة 10:00 صباحاً', senderId: 'other', timestamp: '10:25', isOwn: false },
    { id: '3', content: 'شكراً لك، موعدك مؤكد', senderId: 'other', timestamp: '10:30', isOwn: false },
  ],
  '2': [
    { id: '1', content: 'مرحباً دكتور', senderId: 'me', timestamp: 'أمس', isOwn: true },
    { id: '2', content: 'أهلاً، هل يمكنني مساعدتك؟', senderId: 'other', timestamp: 'أمس', isOwn: false },
  ],
  '3': [
    { id: '1', content: 'هل الموعد لا يزال قائماً؟', senderId: 'me', timestamp: '15/12', isOwn: true },
    { id: '2', content: 'نعم، الموعد يوم الخميس', senderId: 'other', timestamp: '15/12', isOwn: false },
  ],
};

export default function Messages() {
  const { t, isRTL } = useLanguage();
  const [selectedConversation, setSelectedConversation] = useState<string | null>(null);
  const [conversations, setConversations] = useState(mockConversations);
  const [allMessages, setAllMessages] = useState(mockMessages);

  const selectedRecipient = conversations.find((c) => c.id === selectedConversation);
  const currentMessages = selectedConversation ? allMessages[selectedConversation] || [] : [];

  const handleSendMessage = (content: string) => {
    if (selectedConversation) {
      const newMessage = {
        id: Date.now().toString(),
        content,
        senderId: 'me',
        timestamp: new Date().toLocaleTimeString(isRTL ? 'ar-MA' : 'fr-FR', { hour: '2-digit', minute: '2-digit' }),
        isOwn: true,
      };
      setAllMessages((prev) => ({
        ...prev,
        [selectedConversation]: [...(prev[selectedConversation] || []), newMessage],
      }));
      setConversations((prev) =>
        prev.map((c) =>
          c.id === selectedConversation
            ? { ...c, lastMessage: content, timestamp: newMessage.timestamp }
            : c
        )
      );
    }
  };

  const handleSelectConversation = (id: string) => {
    setSelectedConversation(id);
    setConversations((prev) =>
      prev.map((c) => (c.id === id ? { ...c, unreadCount: 0 } : c))
    );
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      
      <main className="flex-1 bg-muted/30">
        <div className="container mx-auto px-4 py-8">
          <h1 className="text-2xl font-bold mb-6">{t('nav.messages')}</h1>
          
          <Card className="overflow-hidden h-[calc(100vh-250px)] min-h-[500px]">
            <CardContent className="p-0 h-full">
              <div className="grid grid-cols-1 md:grid-cols-3 h-full">
                <div className="md:col-span-1 h-full border-b md:border-b-0">
                  <ConversationList
                    conversations={conversations}
                    selectedId={selectedConversation}
                    onSelect={handleSelectConversation}
                  />
                </div>
                <div className="md:col-span-2 h-full">
                  {selectedConversation && selectedRecipient ? (
                    <MessageThread
                      recipientName={selectedRecipient.name}
                      messages={currentMessages}
                      onSendMessage={handleSendMessage}
                    />
                  ) : (
                    <div className="h-full flex items-center justify-center text-center p-8">
                      <div>
                        <MessageSquare className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
                        <h3 className="font-semibold text-lg mb-2">
                          {isRTL ? 'اختر محادثة' : 'Sélectionnez une conversation'}
                        </h3>
                        <p className="text-muted-foreground text-sm">
                          {isRTL 
                            ? 'اختر محادثة من القائمة لبدء المراسلة'
                            : 'Sélectionnez une conversation dans la liste pour commencer à discuter'
                          }
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>

      <Footer />
    </div>
  );
}
