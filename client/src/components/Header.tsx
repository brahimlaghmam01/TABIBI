import { useState, useEffect } from 'react';
import { Link, useLocation } from 'wouter';
import { useLanguage } from '@/contexts/LanguageContext';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import LanguageSwitcher from './LanguageSwitcher';
import { Menu, User, Calendar, MessageSquare, Settings, LogOut, Stethoscope, Bell } from 'lucide-react';
import { navLinks as sharedNavLinks } from '@/lib/navLinks';

export default function Header() {
  const { t, isRTL } = useLanguage();
  const { user, isAuthenticated, logout } = useAuth();
  const [location, setLocation] = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    if (!isAuthenticated) {
      setUnreadCount(0);
      return;
    }
    const fetchUnread = async () => {
      try {
        const token = localStorage.getItem('auth_token');
        const res = await fetch('/api/notifications', {
          headers: { Authorization: `Bearer ${token}` },
        });
        const result = await res.json();
        if (result.success && result.data) {
          const items: any[] = result.data.data || result.data;
          setUnreadCount(items.filter((n: any) => !n.is_read).length);
        }
      } catch {
        // ignore
      }
    };
    fetchUnread();
    const interval = setInterval(fetchUnread, 60000); // refresh every minute
    return () => clearInterval(interval);
  }, [isAuthenticated, location]); // re-fetch when navigating away from /notifications

  const navLinks = sharedNavLinks.map((l) => ({ ...l, label: t(l.key) }));

  const handleNavClick = (href: string) => {
    setLocation(href);
    setMobileOpen(false);
  };

  return (
    <header className="fixed sticky top-0 z-50 w-full backdrop-blur">
      <div className="container mx-auto px-4 py-4">
        <div className="flex h-auto items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-2" data-testid="link-logo">
            <img src="/tabibi-logo.png" alt="TABIBI Logo" className="h-10 w-10" />
            <span className="text-xl font-bold text-primary">طبيبي</span>
          </Link>

          <nav className="hidden md:flex items-center gap-3 bg-white/10 dark:bg-white/5 rounded-full p-1 shadow-sm">
            {navLinks.slice(0, 4).map((link) => (
              <button
                key={link.href}
                onClick={() => setLocation(link.href)}
                className={`px-4 py-2 rounded-full font-medium transition-all ${
                  location === link.href
                    ? 'bg-white text-slate-900 shadow-md'
                    : 'text-foreground/80 hover:text-foreground'
                }`}
                data-testid={`link-nav-${link.href.replace('/', '') || 'home'}`}
              >
                {link.label}
              </button>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <LanguageSwitcher />

            {/* Notification Bell — only shown when logged in */}
            {isAuthenticated && user && (
              <Button
                variant="ghost"
                size="icon"
                className="relative"
                onClick={() => setLocation('/notifications')}
                data-testid="button-notifications"
                title={t('nav.notifications')}
              >
                <Bell className="h-5 w-5" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-destructive text-[10px] font-bold text-destructive-foreground">
                    {unreadCount > 9 ? '9+' : unreadCount}
                  </span>
                )}
              </Button>
            )}

            {isAuthenticated && user ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="relative h-10 w-10 rounded-full" data-testid="button-user-menu">
                    <Avatar className="h-10 w-10">
                      <AvatarImage src={user.avatar} alt={user.name} />
                      <AvatarFallback>{user.name.charAt(0)}</AvatarFallback>
                    </Avatar>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-56" align={isRTL ? 'start' : 'end'}>
                  <div className="flex items-center gap-2 p-2">
                    <Avatar className="h-8 w-8">
                      <AvatarImage src={user.avatar} alt={user.name} />
                      <AvatarFallback>{user.name.charAt(0)}</AvatarFallback>
                    </Avatar>
                    <div className="flex flex-col">
                      <span className="text-sm font-medium">{user.name}</span>
                      <span className="text-xs text-muted-foreground">{user.email}</span>
                    </div>
                  </div>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={() => setLocation('/dashboard')} data-testid="menu-dashboard">
                    <User className={`h-4 w-4 ${isRTL ? 'ml-2' : 'mr-2'}`} />
                    {t('nav.dashboard')}
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setLocation('/appointments')} data-testid="menu-appointments">
                    <Calendar className={`h-4 w-4 ${isRTL ? 'ml-2' : 'mr-2'}`} />
                    {t('nav.appointments')}
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setLocation('/messages')} data-testid="menu-messages">
                    <MessageSquare className={`h-4 w-4 ${isRTL ? 'ml-2' : 'mr-2'}`} />
                    {t('nav.messages')}
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setLocation('/notifications')} data-testid="menu-notifications" className="flex items-center justify-between">
                    <span className="flex items-center">
                      <Bell className={`h-4 w-4 ${isRTL ? 'ml-2' : 'mr-2'}`} />
                      {t('nav.notifications')}
                    </span>
                    {unreadCount > 0 && (
                      <span className="flex h-5 w-5 items-center justify-center rounded-full bg-destructive text-[10px] font-bold text-destructive-foreground">
                        {unreadCount > 9 ? '9+' : unreadCount}
                      </span>
                    )}
                  </DropdownMenuItem>
                  {user.role === 'doctor' && (
                    <DropdownMenuItem onClick={() => setLocation('/doctor/schedule')} data-testid="menu-schedule">
                      <Stethoscope className={`h-4 w-4 ${isRTL ? 'ml-2' : 'mr-2'}`} />
                      {t('nav.schedule')}
                    </DropdownMenuItem>
                  )}
                  <DropdownMenuItem onClick={() => setLocation('/settings')} data-testid="menu-settings">
                    <Settings className={`h-4 w-4 ${isRTL ? 'ml-2' : 'mr-2'}`} />
                    {t('nav.settings')}
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={logout} data-testid="menu-logout">
                    <LogOut className={`h-4 w-4 ${isRTL ? 'ml-2' : 'mr-2'}`} />
                    {t('nav.logout')}
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <div className="hidden md:flex items-center gap-2">
                <Button variant="ghost" onClick={() => setLocation('/login')} data-testid="button-login">
                  {t('nav.login')}
                </Button>
                <Button onClick={() => setLocation('/register')} data-testid="button-register">
                  {t('nav.register')}
                </Button>
              </div>
            )}

            <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
              <SheetTrigger asChild className="md:hidden">
                <Button variant="ghost" size="icon" data-testid="button-mobile-menu">
                  <Menu className="h-5 w-5" />
                </Button>
              </SheetTrigger>
              <SheetContent side={isRTL ? 'right' : 'left'} className="w-80">
                <nav className="flex flex-col gap-4 mt-8">
                  {isAuthenticated && user && (
                    <div className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg mb-2">
                      <Avatar className="h-10 w-10">
                        <AvatarImage src={user.avatar} alt={user.name} />
                        <AvatarFallback>{user.name.charAt(0)}</AvatarFallback>
                      </Avatar>
                      <div className="flex flex-col">
                        <span className="font-medium">{user.name}</span>
                        <span className="text-xs text-muted-foreground">{user.email}</span>
                      </div>
                    </div>
                  )}
                  {navLinks.map((link) => (
                    <Button
                      key={link.href}
                      variant="ghost"
                      className="justify-start"
                      onClick={() => handleNavClick(link.href)}
                    >
                      {link.label}
                    </Button>
                  ))}
                  {isAuthenticated && user ? (
                    <>
                      <Button variant="ghost" className="justify-start gap-2" onClick={() => handleNavClick('/dashboard')}>
                        <User className="h-4 w-4" />
                        {t('nav.dashboard')}
                      </Button>
                      <Button variant="ghost" className="justify-start gap-2" onClick={() => handleNavClick('/appointments')}>
                        <Calendar className="h-4 w-4" />
                        {t('nav.appointments')}
                      </Button>
                      <Button variant="ghost" className="justify-start gap-2" onClick={() => handleNavClick('/messages')}>
                        <MessageSquare className="h-4 w-4" />
                        {t('nav.messages')}
                      </Button>
                      <Button variant="ghost" className="justify-start gap-2 w-full" onClick={() => handleNavClick('/notifications')}>
                        <span className="relative flex items-center gap-2">
                          <Bell className="h-4 w-4" />
                          {unreadCount > 0 && (
                            <span className="absolute -top-1 -left-1 flex h-4 w-4 items-center justify-center rounded-full bg-destructive text-[9px] font-bold text-destructive-foreground">
                              {unreadCount > 9 ? '9+' : unreadCount}
                            </span>
                          )}
                        </span>
                        {t('nav.notifications')}
                        {unreadCount > 0 && (
                          <span className="ml-auto flex h-5 w-5 items-center justify-center rounded-full bg-destructive text-[10px] font-bold text-destructive-foreground">
                            {unreadCount > 9 ? '9+' : unreadCount}
                          </span>
                        )}
                      </Button>
                      <Button variant="ghost" className="justify-start gap-2" onClick={() => handleNavClick('/settings')}>
                        <Settings className="h-4 w-4" />
                        {t('nav.settings')}
                      </Button>
                      <Button variant="outline" className="justify-start gap-2 text-destructive" onClick={() => { logout(); setMobileOpen(false); }}>
                        <LogOut className="h-4 w-4" />
                        {t('nav.logout')}
                      </Button>
                    </>
                  ) : (
                    <>
                      <Button variant="outline" onClick={() => handleNavClick('/login')}>
                        {t('nav.login')}
                      </Button>
                      <Button onClick={() => handleNavClick('/register')}>
                        {t('nav.register')}
                      </Button>
                    </>
                  )}
                </nav>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </div>
    </header>
  );
}
