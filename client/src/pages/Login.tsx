import { useState } from 'react';
import { Link, useLocation } from 'wouter';
import { useLanguage } from '@/contexts/LanguageContext';
import { useAuth, UserRole } from '@/contexts/AuthContext';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useToast } from '@/hooks/use-toast';
import { Eye, EyeOff, User, Stethoscope, Shield } from 'lucide-react';

export default function Login() {
  const { t, isRTL } = useLanguage();
  const { login } = useAuth();
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<'patient' | 'doctor' | 'admin'>('patient');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!email || !password) {
      toast({
        title: isRTL ? 'خطأ' : 'Erreur',
        description: isRTL ? 'يرجى ملء جميع الحقول' : 'Veuillez remplir tous les champs',
        variant: 'destructive',
      });
      return;
    }

    setIsLoading(true);

    const result = await login(email, password);

    setIsLoading(false);

    if (result.success) {
      toast({
        title: isRTL ? 'تم تسجيل الدخول' : 'Connexion réussie',
        description: isRTL ? 'مرحباً بك!' : 'Bienvenue!',
      });

      // Redirect based on selected tab (role)
      if (activeTab === 'admin') {
        setLocation('/admin');
      } else if (activeTab === 'doctor') {
        setLocation('/doctor/dashboard');
      } else {
        setLocation('/dashboard');
      }
    } else {
      toast({
        title: isRTL ? 'خطأ' : 'Erreur',
        description: result.error || (isRTL ? 'فشل تسجيل الدخول' : 'Échec de la connexion'),
        variant: 'destructive',
      });
    }
  };

  const roleIcons = {
    patient: User,
    doctor: Stethoscope,
    admin: Shield,
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      
      <main className="flex-1 flex items-center justify-center bg-muted/30 py-12 px-4">
        <Card className="w-full max-w-md overflow-visible">
          <CardHeader className="text-center">
            <CardTitle className="text-2xl">{t('nav.login')}</CardTitle>
            <CardDescription>
              {isRTL ? 'أدخل بياناتك للوصول إلى حسابك' : 'Entrez vos informations pour accéder à votre compte'}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as UserRole)} className="mb-6">
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="patient" className="gap-1" data-testid="tab-patient">
                  <User className="h-4 w-4" />
                  {t('auth.asPatient')}
                </TabsTrigger>
                <TabsTrigger value="doctor" className="gap-1" data-testid="tab-doctor">
                  <Stethoscope className="h-4 w-4" />
                  {t('auth.asDoctor')}
                </TabsTrigger>
                <TabsTrigger value="admin" className="gap-1" data-testid="tab-admin">
                  <Shield className="h-4 w-4" />
                  Admin
                </TabsTrigger>
              </TabsList>
            </Tabs>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label htmlFor="email">{t('auth.email')}</Label>
                <Input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="email@example.com"
                  className="mt-1.5"
                  data-testid="input-email"
                />
              </div>
              <div>
                <Label htmlFor="password">{t('auth.password')}</Label>
                <div className="relative mt-1.5">
                  <Input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className={isRTL ? 'pl-10' : 'pr-10'}
                    data-testid="input-password"
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className={`absolute top-0 h-full ${isRTL ? 'left-0' : 'right-0'}`}
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </Button>
                </div>
              </div>
              <div className="flex items-center justify-end">
                <Link href="/forgot-password" className="text-sm text-primary hover:underline">
                  {t('auth.forgotPassword')}
                </Link>
              </div>
              <Button 
                type="submit" 
                className="w-full" 
                disabled={isLoading}
                data-testid="button-login"
              >
                {isLoading ? t('common.loading') : t('auth.loginButton')}
              </Button>
            </form>
          </CardContent>
          <CardFooter className="justify-center">
            <p className="text-sm text-muted-foreground">
              {t('auth.noAccount')}{' '}
              <Link href="/register" className="text-primary hover:underline" data-testid="link-register">
                {t('nav.register')}
              </Link>
            </p>
          </CardFooter>
        </Card>
      </main>

      <Footer />
    </div>
  );
}
