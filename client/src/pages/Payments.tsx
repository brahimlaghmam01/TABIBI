import { useState, useEffect } from 'react';
import { useToast } from '@/hooks/use-toast';
import { useLocation } from 'wouter';
import { useLanguage } from '@/contexts/LanguageContext';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  CreditCard, 
  DollarSign, 
  Calendar, 
  CheckCircle, 
  XCircle, 
  Clock,
  Loader2,
  Filter,
  Download,
  Plus
} from 'lucide-react';

interface PaymentData {
  id: number;
  doctor_id: number;
  doctor?: {
    user?: {
      name: string;
    };
    specialty: string;
  };
  appointment_id?: number;
  amount: number;
  currency: string;
  payment_method: string;
  status: string;
  description?: string;
  paid_at?: string;
  created_at: string;
}

export default function Payments() {
  const { t, isRTL } = useLanguage();
  const [, setLocation] = useLocation();
  const [payments, setPayments] = useState<PaymentData[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('all');
  const { toast } = useToast();

  useEffect(() => {
    fetchPayments();
  }, []);

  const fetchPayments = async () => {
    setIsLoading(true);
    try {
      const token = localStorage.getItem('auth_token');
      const response = await fetch('/api/payments', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) throw new Error('Failed to fetch payments');

      const result = await response.json();
      if (result.success) {
        setPayments(result.data.data || result.data || []);
      }
    } catch (error) {
      console.error('Error fetching payments:', error);
      toast({
        title: isRTL ? 'خطأ' : 'Error',
        description: isRTL ? 'فشل في تحميل المدفوعات' : 'Failed to load payments',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const getStatusBadge = (status: string) => {
    const statusConfig = {
      completed: { color: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400', icon: CheckCircle },
      pending: { color: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400', icon: Clock },
      failed: { color: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400', icon: XCircle },
      processing: { color: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400', icon: Loader2 },
      refunded: { color: 'bg-gray-100 text-gray-700 dark:bg-gray-900/30 dark:text-gray-400', icon: DollarSign },
    };

    const config = statusConfig[status as keyof typeof statusConfig] || statusConfig.pending;
    const Icon = config.icon;

    return (
      <Badge className={`${config.color} gap-1`}>
        <Icon className="h-3 w-3" />
        {t(`payment.status.${status}`)}
      </Badge>
    );
  };

  const getMethodLabel = (method: string) => {
    const methods: Record<string, string> = {
      stripe: 'Stripe',
      paypal: 'PayPal',
      cash: isRTL ? 'نقدي' : 'Espèces',
      bank_transfer: isRTL ? 'تحويل بنكي' : 'Virement',
    };
    return methods[method] || method;
  };

  const filteredPayments = payments.filter(payment => {
    if (activeTab === 'all') return true;
    return payment.status === activeTab;
  });

  const totalAmount = payments
    .filter(p => p.status === 'completed')
    .reduce((sum, p) => sum + p.amount, 0);

  const pendingAmount = payments
    .filter(p => p.status === 'pending')
    .reduce((sum, p) => sum + p.amount, 0);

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

      <main className="flex-1 bg-muted/30 py-8">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
            <div>
              <h1 className="text-3xl font-bold" data-testid="page-title">
                {isRTL ? 'المدفوعات' : 'Paiements'}
              </h1>
              <p className="text-muted-foreground mt-1">
                {isRTL ? 'شاهد جميع مدفوعاتك وتاريخها' : 'View all your payments and transaction history'}
              </p>
            </div>
            <Button className="gap-2">
              <Plus className="h-4 w-4" />
              {isRTL ? 'دفع جديد' : 'Nouveau paiement'}
            </Button>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center gap-4">
                  <div className="p-3 bg-primary/10 rounded-lg">
                    <DollarSign className="h-6 w-6 text-primary" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">
                      {isRTL ? 'المبلغ الإجمالي' : 'Total Amount'}
                    </p>
                    <p className="text-2xl font-bold">{totalAmount.toFixed(2)} MAD</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center gap-4">
                  <div className="p-3 bg-yellow-100 dark:bg-yellow-900/30 rounded-lg">
                    <Clock className="h-6 w-6 text-yellow-600 dark:text-yellow-400" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">
                      {isRTL ? 'في الانتظار' : 'Pending'}
                    </p>
                    <p className="text-2xl font-bold">{pendingAmount.toFixed(2)} MAD</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center gap-4">
                  <div className="p-3 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
                    <CreditCard className="h-6 w-6 text-blue-600 dark:text-blue-400" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">
                      {isRTL ? 'إجمالي المعاملات' : 'Total Transactions'}
                    </p>
                    <p className="text-2xl font-bold">{payments.length}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Filter Tabs */}
          <Tabs value={activeTab} onValueChange={setActiveTab} className="mb-6">
            <TabsList>
              <TabsTrigger value="all">{isRTL ? 'الكل' : 'Tous'}</TabsTrigger>
              <TabsTrigger value="completed">{isRTL ? 'مكتمل' : 'Complétés'}</TabsTrigger>
              <TabsTrigger value="pending">{isRTL ? 'قيد الانتظار' : 'En attente'}</TabsTrigger>
              <TabsTrigger value="failed">{isRTL ? 'فشل' : 'Échoués'}</TabsTrigger>
            </TabsList>
          </Tabs>

          {/* Payments List */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CreditCard className="h-5 w-5" />
                {isRTL ? 'سجل المدفوعات' : 'Historique des paiements'}
              </CardTitle>
            </CardHeader>
            <CardContent>
              {filteredPayments.length > 0 ? (
                <div className="space-y-4">
                  {filteredPayments.map((payment) => (
                    <div
                      key={payment.id}
                      className="flex flex-col md:flex-row md:items-center justify-between p-4 border rounded-lg gap-4"
                    >
                      <div className="flex items-start gap-4">
                        <div className="p-2 bg-muted rounded-lg">
                          <CreditCard className="h-5 w-5 text-muted-foreground" />
                        </div>
                        <div>
                          <p className="font-medium">
                            {payment.doctor?.user?.name || isRTL ? 'طبيب' : 'Docteur'} - {payment.doctor?.specialty}
                          </p>
                          <p className="text-sm text-muted-foreground">
                            {getMethodLabel(payment.payment_method)}
                            {payment.description && ` • ${payment.description}`}
                          </p>
                          <div className="flex items-center gap-2 mt-1 text-sm text-muted-foreground">
                            <Calendar className="h-3 w-3" />
                            {new Date(payment.created_at).toLocaleDateString(isRTL ? 'ar-MA' : 'fr-FR')}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-4">
                        <div className="text-right">
                          <p className="text-lg font-bold">{payment.amount.toFixed(2)} {payment.currency}</p>
                          {getStatusBadge(payment.status)}
                        </div>
                        <Button variant="ghost" size="icon">
                          <Download className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12">
                  <CreditCard className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                  <p className="text-muted-foreground">
                    {isRTL ? 'لا توجد مدفوعات' : 'Aucun paiement trouvé'}
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </main>

      <Footer />
    </div>
  );
}

