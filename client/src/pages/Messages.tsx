import { useState, useEffect } from 'react';
import { useLocation } from 'wouter';
import { useLanguage } from '@/contexts/LanguageContext';
import { useAuth } from '@/contexts/AuthContext';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import ConversationList from '@/components/ConversationList';
import MessageThread from '@/components/MessageThread';
import { Card, CardContent } from '@/components/ui/card';
import { MessageSquare, Loader2 } from 'lucide-react';

interface Conversation {
  id: string;
  name: string;
  lastMessage: string;
  timestamp: string;
  unreadCount: number;
}

interface Message {
  id: string;
  content: string;
  senderId: string;
  timestamp: string;
  isOwn: boolean;
}

export default function Messages() {
  const { t, isRTL } = useLanguage();
  const { user, isAuthenticated } = useAuth();
  const [, setLocation] = useLocation();
  const [selectedConversation, setSelectedConversation] = useState<string | null>(null);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [allMessages, setAllMessages] = useState<Record<string, Message[]>>({});
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!isAuthenticated) {
      setLocation('/login');
      return;
    }

    const fetchConversations = async () => {
      setIsLoading(true);
      try {
        const token = localStorage.getItem('auth_token');
        const response = await fetch('/api/messages/conversations', {
          headers: {
            'Authorization': `Bearer ${token}`,
          },
        });
        const result = await response.json();

        if (result.success && result.data) {
          const mappedConversations: Conversation[] = result.data.map((conv: {
            id: number;
            other_user?: { name: string };
            last_message?: { content: string; created_at: string };
            unread_count: number;
          }) => ({
            id: String(conv.id),
            name: conv.other_user?.name || 'Unknown',
            lastMessage: conv.last_message?.content || '',
            timestamp: conv.last_message?.created_at
              ? new Date(conv.last_message.created_at).toLocaleTimeString(isRTL ? 'ar-MA' : 'fr-FR', { hour: '2-digit', minute: '2-digit' })
              : '',
            unreadCount: conv.unread_count || 0,
          }));
          setConversations(mappedConversations);
        }
      } catch (error) {
        console.error('Failed to fetch conversations:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchConversations();
  }, [isAuthenticated, setLocation, isRTL]);

  const selectedRecipient = conversations.find((c) => c.id === selectedConversation);
  const currentMessages = selectedConversation ? allMessages[selectedConversation] || [] : [];

  const handleSendMessage = async (content: string) => {
    if (selectedConversation) {
      const newMessage: Message = {
        id: Date.now().toString(),
        content,
        senderId: 'me',
        timestamp: new Date().toLocaleTimeString(isRTL ? 'ar-MA' : 'fr-FR', { hour: '2-digit', minute: '2-digit' }),
        isOwn: true,
      };

      // Optimistically update UI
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

      // Send to API
      try {
        const token = localStorage.getItem('auth_token');
        await fetch('/api/messages', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`,
          },
          body: JSON.stringify({
            conversation_id: selectedConversation,
            content,
          }),
        });
      } catch (error) {
        console.error('Failed to send message:', error);
      }
    }
  };

  const handleSelectConversation = async (id: string) => {
    setSelectedConversation(id);
    setConversations((prev) =>
      prev.map((c) => (c.id === id ? { ...c, unreadCount: 0 } : c))
    );

    // Fetch messages for this conversation
    if (!allMessages[id]) {
      try {
        const token = localStorage.getItem('auth_token');
        const response = await fetch(`/api/messages/conversations/${id}`, {
          headers: {
            'Authorization': `Bearer ${token}`,
          },
        });
        const result = await response.json();

        if (result.success && result.data) {
          const mappedMessages: Message[] = result.data.map((msg: {
            id: number;
            content: string;
            sender_id: number;
            created_at: string;
          }) => ({
            id: String(msg.id),
            content: msg.content,
            senderId: String(msg.sender_id),
            timestamp: new Date(msg.created_at).toLocaleTimeString(isRTL ? 'ar-MA' : 'fr-FR', { hour: '2-digit', minute: '2-digit' }),
            isOwn: msg.sender_id === Number(user?.id),
          }));
          setAllMessages((prev) => ({
            ...prev,
            [id]: mappedMessages,
          }));
        }
      } catch (error) {
        console.error('Failed to fetch messages:', error);
      }
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-1 bg-muted/30 py-8 flex items-center justify-center">
          <Loader2 className="h-12 w-12 animate-spin text-primary" />
        </main>
        <Footer />
      </div>
    );
  }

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
