import { useState } from 'react';
import { Link, useLocation } from 'wouter';
import { useLanguage } from '@/contexts/LanguageContext';
import { useAuth } from '@/contexts/AuthContext';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { Eye, EyeOff, User, Stethoscope } from 'lucide-react';

export default function Register() {
  const { t, isRTL } = useLanguage();
  const { register } = useAuth();
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
    specialty: '',
    city: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<'patient' | 'doctor'>('patient');

  const cities = [
    { value: 'casablanca', label: t('city.casablanca') },
    { value: 'rabat', label: t('city.rabat') },
    { value: 'marrakech', label: t('city.marrakech') },
    { value: 'fes', label: t('city.fes') },
    { value: 'tangier', label: t('city.tangier') },
    { value: 'agadir', label: t('city.agadir') },
  ];

  const specialties = [
    { value: 'general', label: t('specialty.general') },
    { value: 'cardiology', label: t('specialty.cardiology') },
    { value: 'dermatology', label: t('specialty.dermatology') },
    { value: 'pediatrics', label: t('specialty.pediatrics') },
    { value: 'gynecology', label: t('specialty.gynecology') },
    { value: 'ophthalmology', label: t('specialty.ophthalmology') },
    { value: 'dentistry', label: t('specialty.dentistry') },
    { value: 'orthopedics', label: t('specialty.orthopedics') },
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.name || !formData.email || !formData.password) {
      toast({
        title: isRTL ? 'خطأ' : 'Erreur',
        description: isRTL ? 'يرجى ملء جميع الحقول المطلوبة' : 'Veuillez remplir tous les champs requis',
        variant: 'destructive',
      });
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      toast({
        title: isRTL ? 'خطأ' : 'Erreur',
        description: isRTL ? 'كلمات المرور غير متطابقة' : 'Les mots de passe ne correspondent pas',
        variant: 'destructive',
      });
      return;
    }

    if (formData.password.length < 6) {
      toast({
        title: isRTL ? 'خطأ' : 'Erreur',
        description: isRTL ? 'كلمة المرور يجب أن تكون 6 أحرف على الأقل' : 'Le mot de passe doit contenir au moins 6 caractères',
        variant: 'destructive',
      });
      return;
    }

    setIsLoading(true);

    const result = await register({
      name: formData.name,
      email: formData.email,
      phone: formData.phone || undefined,
      password: formData.password,
      password_confirmation: formData.confirmPassword,
      role: activeTab,
      specialty: activeTab === 'doctor' ? formData.specialty : undefined,
    });

    setIsLoading(false);

    if (result.success) {
      toast({
        title: isRTL ? 'تم التسجيل بنجاح' : 'Inscription réussie',
        description: isRTL ? 'مرحباً بك في طبيبي!' : 'Bienvenue sur Tabibii!',
      });

      // Redirect based on role
      if (activeTab === 'doctor') {
        setLocation('/doctor/dashboard');
      } else {
        setLocation('/dashboard');
      }
    } else {
      toast({
        title: isRTL ? 'خطأ' : 'Erreur',
        description: result.error || (isRTL ? 'فشل التسجيل' : 'Échec de l\'inscription'),
        variant: 'destructive',
      });
    }
  };

  const updateFormData = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      
      <main className="flex-1 flex items-center justify-center bg-muted/30 py-12 px-4">
        <Card className="w-full max-w-lg overflow-visible">
          <CardHeader className="text-center">
            <CardTitle className="text-2xl">{t('nav.register')}</CardTitle>
            <CardDescription>
              {isRTL ? 'أنشئ حسابك الجديد' : 'Créez votre nouveau compte'}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as 'patient' | 'doctor')} className="mb-6">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="patient" className="gap-2" data-testid="tab-patient">
                  <User className="h-4 w-4" />
                  {t('auth.asPatient')}
                </TabsTrigger>
                <TabsTrigger value="doctor" className="gap-2" data-testid="tab-doctor">
                  <Stethoscope className="h-4 w-4" />
                  {t('auth.asDoctor')}
                </TabsTrigger>
              </TabsList>
            </Tabs>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label htmlFor="name">{t('auth.fullName')}</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => updateFormData('name', e.target.value)}
                  placeholder={isRTL ? 'أدخل اسمك الكامل' : 'Entrez votre nom complet'}
                  className="mt-1.5"
                  data-testid="input-name"
                />
              </div>

              <div>
                <Label htmlFor="email">{t('auth.email')}</Label>
                <Input
                  id="email"
                  type="email"
                  value={formData.email}
                  onChange={(e) => updateFormData('email', e.target.value)}
                  placeholder="email@example.com"
                  className="mt-1.5"
                  data-testid="input-email"
                />
              </div>

              <div>
                <Label htmlFor="phone">{t('auth.phone')}</Label>
                <Input
                  id="phone"
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => updateFormData('phone', e.target.value)}
                  placeholder="+212 6 XX XX XX XX"
                  className="mt-1.5"
                  dir="ltr"
                  data-testid="input-phone"
                />
              </div>

              {activeTab === 'doctor' && (
                <>
                  <div>
                    <Label>{t('search.specialty')}</Label>
                    <Select value={formData.specialty} onValueChange={(v) => updateFormData('specialty', v)}>
                      <SelectTrigger className="mt-1.5" data-testid="select-specialty">
                        <SelectValue placeholder={t('search.selectSpecialty')} />
                      </SelectTrigger>
                      <SelectContent>
                        {specialties.map((s) => (
                          <SelectItem key={s.value} value={s.value}>{s.label}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label>{t('search.city')}</Label>
                    <Select value={formData.city} onValueChange={(v) => updateFormData('city', v)}>
                      <SelectTrigger className="mt-1.5" data-testid="select-city">
                        <SelectValue placeholder={t('search.selectCity')} />
                      </SelectTrigger>
                      <SelectContent>
                        {cities.map((c) => (
                          <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </>
              )}

              <div>
                <Label htmlFor="password">{t('auth.password')}</Label>
                <div className="relative mt-1.5">
                  <Input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    value={formData.password}
                    onChange={(e) => updateFormData('password', e.target.value)}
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

              <div>
                <Label htmlFor="confirmPassword">{t('auth.confirmPassword')}</Label>
                <Input
                  id="confirmPassword"
                  type="password"
                  value={formData.confirmPassword}
                  onChange={(e) => updateFormData('confirmPassword', e.target.value)}
                  placeholder="••••••••"
                  className="mt-1.5"
                  data-testid="input-confirm-password"
                />
              </div>

              <Button 
                type="submit" 
                className="w-full" 
                disabled={isLoading}
                data-testid="button-register"
              >
                {isLoading ? t('common.loading') : t('auth.registerButton')}
              </Button>
            </form>
          </CardContent>
          <CardFooter className="justify-center">
            <p className="text-sm text-muted-foreground">
              {t('auth.hasAccount')}{' '}
              <Link href="/login" className="text-primary hover:underline" data-testid="link-login">
                {t('nav.login')}
              </Link>
            </p>
          </CardFooter>
        </Card>
      </main>

      <Footer />
    </div>
  );
}
