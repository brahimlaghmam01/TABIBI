import { useState, useEffect, Suspense } from 'react';
import { Link, useLocation } from 'wouter';
import { useLanguage } from '@/contexts/LanguageContext';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { ArrowLeft, Lock, Eye, EyeOff, CheckCircle, Loader2 } from 'lucide-react';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api';

function getQueryParams(search: string): { token: string; email: string } {
  const params = new URLSearchParams(search);
  return {
    token: params.get('token') || '',
    email: params.get('email') || '',
  };
}

function ResetPasswordContent() {
  const { t, isRTL } = useLanguage();
  const { toast } = useToast();
  const [location] = useLocation();
  const { token, email: emailParam } = getQueryParams(location.split('?')[1] || '');

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!token) {
      setError(isRTL ? 'رابط إعادة التعيين غير صالح' : 'Lien de réinitialisation invalide');
    }
  }, [token, isRTL]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!token) {
      setError(isRTL ? 'رابط إعادة التعيين غير صالح' : 'Lien de réinitialisation invalide');
      return;
    }

    if (!password) {
      toast({
        title: isRTL ? 'خطأ' : 'Erreur',
        description: isRTL ? 'يرجى إدخال كلمة المرور الجديدة' : 'Veuillez entrer le nouveau mot de passe',
        variant: 'destructive',
      });
      return;
    }

    if (password.length < 6) {
      toast({
        title: isRTL ? 'خطأ' : 'Erreur',
        description: isRTL ? 'كلمة المرور يجب أن تكون 6 أحرف على الأقل' : 'Le mot de passe doit contenir au moins 6 caractères',
        variant: 'destructive',
      });
      return;
    }

    if (password !== confirmPassword) {
      toast({
        title: isRTL ? 'خطأ' : 'Erreur',
        description: isRTL ? 'كلمات المرور غير متطابقة' : 'Les mots de passe ne correspondent pas',
        variant: 'destructive',
      });
      return;
    }

    setIsLoading(true);

    try {
      const response = await fetch(`${API_URL}/auth/reset-password`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
        body: JSON.stringify({
          token,
          email: emailParam,
          password,
          password_confirmation: confirmPassword,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        setIsSuccess(true);
        toast({
          title: isRTL ? 'تم بنجاح' : 'Succès',
          description: isRTL ? 'تم إعادة تعيين كلمة المرور بنجاح' : 'Mot de passe réinitialisé avec succès',
        });
      } else {
        const errorMessage = data.message || data.error || (isRTL ? 'فشل إعادة تعيين كلمة المرور' : 'Échec de la réinitialisation');
        setError(errorMessage);
        toast({
          title: isRTL ? 'خطأ' : 'Erreur',
          description: errorMessage,
          variant: 'destructive',
        });
      }
    } catch (error) {
      const errorMessage = isRTL ? 'حدث خطأ في الاتصال بالخادم' : 'Erreur de connexion au serveur';
      setError(errorMessage);
      toast({
        title: isRTL ? 'خطأ' : 'Erreur',
        description: errorMessage,
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  if (error && !token) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-1 flex items-center justify-center bg-muted/30 py-12 px-4">
          <Card className="w-full max-w-md">
            <CardHeader className="text-center">
              <CardTitle className="text-2xl text-red-600">
                {isRTL ? 'رابط غير صالح' : 'Lien invalide'}
              </CardTitle>
              <CardDescription>
                {error}
              </CardDescription>
            </CardHeader>
            <CardFooter className="justify-center">
              <Link href="/forgot-password" className="flex items-center gap-2 text-sm text-primary hover:underline">
                <ArrowLeft className="h-4 w-4" />
                {isRTL ? 'طلب رابط جديد' : 'Demander un nouveau lien'}
              </Link>
            </CardFooter>
          </Card>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      
      <main className="flex-1 flex items-center justify-center bg-muted/30 py-12 px-4">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <CardTitle className="text-2xl">
              {isRTL ? 'إعادة تعيين كلمة المرور' : 'Réinitialiser le mot de passe'}
            </CardTitle>
            <CardDescription>
              {isRTL 
                ? 'أدخل كلمة المرور الجديدة الخاصة بك'
                : 'Entrez votre nouveau mot de passe'
              }
            </CardDescription>
          </CardHeader>
          
          {!isSuccess ? (
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <Label htmlFor="password">{isRTL ? 'كلمة المرور الجديدة' : 'Nouveau mot de passe'}</Label>
                  <div className="relative mt-1.5">
                    <Input
                      id="password"
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder={isRTL ? 'أدخل كلمة المرور الجديدة' : 'Entrez le nouveau mot de passe'}
                      className={isRTL ? 'pl-10' : 'pr-10'}
                      disabled={isLoading}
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
                  <Label htmlFor="confirmPassword">{isRTL ? 'تأكيد كلمة المرور' : 'Confirmer le mot de passe'}</Label>
                  <div className="relative mt-1.5">
                    <Input
                      id="confirmPassword"
                      type={showConfirmPassword ? 'text' : 'password'}
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder={isRTL ? 'أعد إدخال كلمة المرور' : 'Confirmez le mot de passe'}
                      className={isRTL ? 'pl-10' : 'pr-10'}
                      disabled={isLoading}
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className={`absolute top-0 h-full ${isRTL ? 'left-0' : 'right-0'}`}
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    >
                      {showConfirmPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </Button>
                  </div>
                </div>

                {error && (
                  <p className="text-sm text-red-500">{error}</p>
                )}

                <Button 
                  type="submit" 
                  className="w-full" 
                  disabled={isLoading}
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="ml-2 h-4 w-4 animate-spin" />
                      {isRTL ? 'جاري إعادة التعيين...' : 'Réinitialisation en cours...'}
                    </>
                  ) : (
                    <>
                      <Lock className="ml-2 h-4 w-4" />
                      {isRTL ? 'إعادة تعيين كلمة المرور' : 'Réinitialiser le mot de passe'}
                    </>
                  )}
                </Button>
              </form>
            </CardContent>
          ) : (
            <CardContent className="space-y-4">
              <div className="text-center py-4">
                <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <CheckCircle className="h-8 w-8 text-green-600" />
                </div>
                <h3 className="text-lg font-semibold mb-2">
                  {isRTL ? 'تم بنجاح!' : 'Succès!'}
                </h3>
                <p className="text-muted-foreground">
                  {isRTL 
                    ? 'تم إعادة تعيين كلمة المرور بنجاح. يمكنك الآن تسجيل الدخول بكلمة المرور الجديدة.'
                    : 'Votre mot de passe a été réinitialisé avec succès. Vous pouvez maintenant vous connecter avec votre nouveau mot de passe.'
                  }
                </p>
              </div>
              <Link href="/login">
                <Button className="w-full">
                  {isRTL ? 'تسجيل الدخول' : 'Se connecter'}
                </Button>
              </Link>
            </CardContent>
          )}
          
          <CardFooter className="justify-center">
            <Link href="/login" className="flex items-center gap-2 text-sm text-primary hover:underline">
              <ArrowLeft className="h-4 w-4" />
              {isRTL ? 'العودة لتسجيل الدخول' : 'Retour à la connexion'}
            </Link>
          </CardFooter>
        </Card>
      </main>

      <Footer />
    </div>
  );
}

export default function ResetPassword() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    }>
      <ResetPasswordContent />
    </Suspense>
  );
}

