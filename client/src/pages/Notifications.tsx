import { useState, useEffect } from 'react';
import { useLocation } from 'wouter';
import { useLanguage } from '@/contexts/LanguageContext';
import { useAuth } from '@/contexts/AuthContext';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';

export default function Notifications() {
  const { t, isRTL } = useLanguage();
  const { isAuthenticated } = useAuth();
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const [notifications, setNotifications] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!isAuthenticated) {
      setLocation('/login');
      return;
    }

    const fetchNotifications = async () => {
      setIsLoading(true);
      try {
        const token = localStorage.getItem('auth_token');
        const res = await fetch('/api/notifications', {
          headers: { 'Authorization': `Bearer ${token}` },
        });
        const result = await res.json();
        if (result.success && result.data) {
          setNotifications(result.data.data || result.data);
        }
      } catch (err) {
        console.error('Failed to fetch notifications', err);
        toast({ title: isRTL ? 'خطأ' : 'Erreur', description: isRTL ? 'فشل في جلب الإشعارات' : 'Failed to load notifications', variant: 'destructive' });
      } finally {
        setIsLoading(false);
      }
    };

    fetchNotifications();
  }, [isAuthenticated, setLocation]);

  const markAsRead = async (id: string) => {
    try {
      const token = localStorage.getItem('auth_token');
      const res = await fetch(`/api/notifications/${id}/read`, {
        method: 'PATCH',
        headers: { 'Authorization': `Bearer ${token}` },
      });
      const result = await res.json();
      if (result.success) {
        setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, is_read: true } : n)));
        toast({ title: isRTL ? 'تم' : 'Done', description: isRTL ? 'تم وضع الإشعار كمقروء' : 'Notification marked as read' });
      }
    } catch (err) {
      console.error('Failed to mark notification', err);
      toast({ title: isRTL ? 'خطأ' : 'Erreur', description: isRTL ? 'فشل في وضع الإشعار كمقروء' : 'Failed to mark as read', variant: 'destructive' });
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1 bg-muted/30 py-8">
        <div className="container mx-auto px-4 max-w-3xl">
          <h1 className="text-2xl font-bold mb-4">{t('nav.notifications')}</h1>

          {isLoading ? (
            <Card className="overflow-visible">
              <CardContent className="py-12 text-center">Loading...</CardContent>
            </Card>
          ) : notifications.length === 0 ? (
            <Card className="overflow-visible">
              <CardContent className="py-12 text-center">{isRTL ? 'لا توجد إشعارات' : 'No notifications'}</CardContent>
            </Card>
          ) : (
            <div className="space-y-4">
              {notifications.map((n) => (
                <Card key={n.id} className={`overflow-visible ${n.is_read ? 'opacity-60' : ''}`}>
                  <CardHeader>
                    <CardTitle className="text-sm font-semibold">{n.title}</CardTitle>
                    <div className="text-xs text-muted-foreground">{new Date(n.created_at).toLocaleString()}</div>
                  </CardHeader>
                  <CardContent className="flex items-center justify-between gap-4">
                    <div className="flex-1 text-sm">{n.message}</div>
                    {!n.is_read && (
                      <div>
                        <Button size="sm" onClick={() => markAsRead(String(n.id))}>{isRTL ? 'وضع كمقروء' : 'Mark read'}</Button>
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
}
