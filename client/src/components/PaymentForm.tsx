import { useState } from 'react';
import { useToast } from '@/hooks/use-toast';
import { useLanguage } from '@/contexts/LanguageContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { CheckCircle, CreditCard, Building, Wallet, Loader2, Shield } from 'lucide-react';

interface PaymentFormProps {
  amount: number;
  doctorId: number;
  appointmentId?: number;
  onSuccess?: (paymentId: number) => void;
  onCancel?: () => void;
}

export default function PaymentForm({ amount, doctorId, appointmentId, onSuccess, onCancel }: PaymentFormProps) {
  const { t, isRTL } = useLanguage();
  const { toast } = useToast();
  
  const [paymentMethod, setPaymentMethod] = useState<string>('stripe');
  const [isProcessing, setIsProcessing] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const paymentMethods = [
    { 
      id: 'stripe', 
      name: isRTL ? 'بطاقة الائتمان' : 'Carte de crédit',
      icon: CreditCard,
      description: isRTL ? 'الدفع عبر Stripe' : 'Payer via Stripe'
    },
    { 
      id: 'paypal', 
      name: 'PayPal', 
      icon: Wallet,
      description: isRTL ? 'الدفع عبر PayPal' : 'Payer via PayPal'
    },
    { 
      id: 'bank_transfer', 
      name: isRTL ? 'تحويل بنكي' : 'Virement bancaire',
      icon: Building,
      description: isRTL ? 'تحويل مباشر من حسابك' : 'Virement depuis votre compte'
    },
    { 
      id: 'cash', 
      name: isRTL ? 'نقدي عند الوصول' : 'Espèces à l\'arrivée',
      icon: Wallet,
      description: isRTL ? 'ادفع نقدياً عند موعدك' : 'Payer en espèces lors du rendez-vous'
    },
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsProcessing(true);

    try {
      const token = localStorage.getItem('auth_token');
      
      const response = await fetch('/api/payments', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          doctor_id: doctorId,
          appointment_id: appointmentId,
          amount: amount,
          payment_method: paymentMethod,
          description: isRTL ? 'دفع تكاليف الاستشارة' : 'Paiement des frais de consultation',
        }),
      });

      if (!response.ok) throw new Error('Payment failed');

      const result = await response.json();
      
      if (result.success) {
        setIsSuccess(true);
        
        if (paymentMethod === 'stripe' || paymentMethod === 'paypal') {
          // In real implementation, redirect to payment provider
          toast({
            title: isRTL ? 'جاري التحويل...' : 'Redirection...',
            description: isRTL 
              ? 'سيتم توجيهك إلى مزود الدفع' 
              : 'Vous serez redirigé vers le processeur de paiement',
          });
        }
        
        if (onSuccess) {
          onSuccess(result.data.id);
        }
      }
    } catch (error) {
      console.error('Payment error:', error);
      toast({
        title: isRTL ? 'خطأ في الدفع' : 'Erreur de paiement',
        description: isRTL 
          ? 'فشل في معالجة الدفع. يرجى المحاولة مرة أخرى.' 
          : 'Échec du traitement du paiement. Veuillez réessayer.',
        variant: 'destructive',
      });
    } finally {
      setIsProcessing(false);
    }
  };

  if (isSuccess) {
    return (
      <Card className="w-full max-w-md mx-auto">
        <CardContent className="pt-6 text-center">
          <div className="w-16 h-16 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center mx-auto mb-4">
            <CheckCircle className="h-8 w-8 text-green-600 dark:text-green-400" />
          </div>
          <h3 className="text-xl font-semibold mb-2">
            {isRTL ? 'تم الدفع بنجاح!' : 'Paiement réussi!'}
          </h3>
          <p className="text-muted-foreground mb-4">
            {isRTL 
              ? 'شكراً لك. سيتم تأكيد موعدك قريباً.' 
              : 'Merci. Votre rendez-vous sera confirmé sous peu.'}
          </p>
          <Button onClick={onCancel} className="w-full">
            {isRTL ? 'العودة' : 'Retour'}
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="w-full max-w-md mx-auto">
      <CardHeader>
        <CardTitle>{isRTL ? 'إتمام الدفع' : 'Finaliser le paiement'}</CardTitle>
        <CardDescription>
          {isRTL 
            ? 'اختر طريقة الدفع المناسبة لك' 
            : 'Choisissez votre méthode de paiement préférée'}
        </CardDescription>
      </CardHeader>
      <form onSubmit={handleSubmit}>
        <CardContent className="space-y-6">
          {/* Amount Display */}
          <div className="bg-muted p-4 rounded-lg">
            <div className="flex justify-between items-center">
              <span className="text-muted-foreground">
                {isRTL ? 'المبلغ الإجمالي' : 'Montant total'}
              </span>
              <span className="text-2xl font-bold">{amount.toFixed(2)} MAD</span>
            </div>
          </div>

          {/* Payment Methods */}
          <div className="space-y-3">
            <Label>{isRTL ? 'طريقة الدفع' : 'Méthode de paiement'}</Label>
            <RadioGroup 
              value={paymentMethod} 
              onValueChange={setPaymentMethod}
              className="space-y-3"
            >
              {paymentMethods.map((method) => (
                <div key={method.id}>
                  <RadioGroupItem 
                    value={method.id} 
                    id={method.id} 
                    className="peer sr-only" 
                  />
                  <Label
                    htmlFor={method.id}
                    className={`flex items-center gap-4 p-4 border rounded-lg cursor-pointer transition-colors hover:bg-muted/50 peer-data-[state=checked]:border-primary peer-data-[state=checked]:bg-primary/5 ${
                      paymentMethod === method.id ? 'border-primary bg-primary/5' : ''
                    }`}
                  >
                    <method.icon className="h-5 w-5 text-muted-foreground" />
                    <div className="flex-1">
                      <p className="font-medium">{method.name}</p>
                      <p className="text-sm text-muted-foreground">{method.description}</p>
                    </div>
                  </Label>
                </div>
              ))}
            </RadioGroup>
          </div>

          {/* Card Details (for Stripe) */}
          {paymentMethod === 'stripe' && (
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="card-number">{isRTL ? 'رقم البطاقة' : 'Numéro de carte'}</Label>
                <Input 
                  id="card-number" 
                  placeholder="4242 4242 4242 4242"
                  disabled={isProcessing}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="expiry">{isRTL ? 'تاريخ الانتهاء' : 'Expiration'}</Label>
                  <Input 
                    id="expiry" 
                    placeholder="MM/YY"
                    disabled={isProcessing}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="cvc">CVC</Label>
                  <Input 
                    id="cvc" 
                    placeholder="123"
                    disabled={isProcessing}
                  />
                </div>
              </div>
            </div>
          )}

          {/* Security Notice */}
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Shield className="h-4 w-4" />
            <span>
              {isRTL 
                ? 'معاملاتك آمنة ومشفرة' 
                : 'Vos transactions sont sécurisées et cryptées'}
            </span>
          </div>
        </CardContent>

        <CardFooter className="flex gap-3">
          <Button 
            type="button" 
            variant="outline" 
            onClick={onCancel}
            disabled={isProcessing}
            className="flex-1"
          >
            {isRTL ? 'إلغاء' : 'Annuler'}
          </Button>
          <Button 
            type="submit" 
            disabled={isProcessing}
            className="flex-1"
          >
            {isProcessing ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin mr-2" />
                {isRTL ? 'جاري المعالجة...' : 'Traitement...'}
              </>
            ) : (
              <>
                {t('common.pay')} {amount.toFixed(2)} MAD
              </>
            )}
          </Button>
        </CardFooter>
      </form>
    </Card>
  );
}

