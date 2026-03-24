import { useState } from 'react';
import { Link, useLocation } from 'wouter';
import { useLanguage } from '@/contexts/LanguageContext';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { ArrowLeft, Mail, Loader2 } from 'lucide-react';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api';

export default function ForgotPassword() {
  const { t, isRTL } = useLanguage();
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!email) {
      toast({
        title: isRTL ? 'خطأ' : 'Erreur',
        description: isRTL ? 'يرجى إدخال البريد الإلكتروني' : 'Veuillez entrer votre email',
        variant: 'destructive',
      });
      return;
    }

    setIsLoading(true);

    try {
      const response = await fetch(`${API_URL}/auth/forgot-password`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
        body: JSON.stringify({ email }),
      });

      const data = await response.json();

      if (response.ok) {
        setIsSubmitted(true);
        toast({
          title: isRTL ? 'تم الإرسال' : 'Email envoyé',
          description: isRTL 
            ? 'تحقق من بريدك الإلكتروني للحصول على رابط إعادة تعيين كلمة المرور' 
            : 'Vérifiez votre email pour le lien de réinitialisation',
        });
        
        // In development, log the reset URL
        if (data.data?.reset_url) {
          console.log('Password reset URL:', data.data.reset_url);
        }
      } else {
        toast({
          title: isRTL ? 'خطأ' : 'Erreur',
          description: data.message || data.error || (isRTL ? 'فشل إرسال الطلب' : 'Échec de l\'envoi'),
          variant: 'destructive',
        });
      }
    } catch (error) {
      toast({
        title: isRTL ? 'خطأ' : 'Erreur',
        description: isRTL ? 'حدث خطأ في الاتصال بالخادم' : 'Erreur de connexion au serveur',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      
      <main className="flex-1 flex items-center justify-center bg-muted/30 py-12 px-4">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <CardTitle className="text-2xl">
              {isRTL ? 'نسيت كلمة المرور؟' : 'Mot de passe oublié?'}
            </CardTitle>
            <CardDescription>
              {isRTL 
                ? 'أدخل بريدك الإلكتروني وسنرسل لك رابطاً لإعادة تعيين كلمة المرور'
                : 'Entrez votre email et nous vous enverrons un lien pour réinitialiser votre mot de passe'
              }
            </CardDescription>
          </CardHeader>
          
          {!isSubmitted ? (
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <Label htmlFor="email">{t('auth.email')}</Label>
                  <div className="relative mt-1.5">
                    <Input
                      id="email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="email@example.com"
                      className={isRTL ? 'pr-10' : 'pl-10'}
                      dir="ltr"
                      disabled={isLoading}
                    />
                    <Mail className={`absolute top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground ${isRTL ? 'right-3' : 'left-3'}`} />
                  </div>
                </div>

                <Button 
                  type="submit" 
                  className="w-full" 
                  disabled={isLoading}
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="ml-2 h-4 w-4 animate-spin" />
                      {isRTL ? 'جاري الإرسال...' : 'Envoi en cours...'}
                    </>
                  ) : (
                    isRTL ? 'إرسال رابط إعادة التعيين' : 'Envoyer le lien de réinitialisation'
                  )}
                </Button>
              </form>
            </CardContent>
          ) : (
            <CardContent className="space-y-4">
              <div className="text-center py-4">
                <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Mail className="h-8 w-8 text-green-600" />
                </div>
                <p className="text-muted-foreground">
                  {isRTL 
                    ? 'تم إرسال رابط إعادة تعيين كلمة المرور إلى بريدك الإلكتروني'
                    : 'Un lien de réinitialisation a été envoyé à votre email'
                  }
                </p>
              </div>
              <Button 
                onClick={() => setIsSubmitted(false)}
                variant="outline" 
                className="w-full"
              >
                {isRTL ? 'إرسال مرة أخرى' : 'Renvoyer le lien'}
              </Button>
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

