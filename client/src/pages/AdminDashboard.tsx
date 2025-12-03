import { useState } from 'react';
import { useLocation } from 'wouter';
import { useLanguage } from '@/contexts/LanguageContext';
import { useAuth } from '@/contexts/AuthContext';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import StatCard from '@/components/StatCard';
import DataTable from '@/components/DataTable';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Users, 
  Stethoscope, 
  Calendar, 
  DollarSign,
  Eye,
  CheckCircle,
  XCircle,
  Trash2,
  TrendingUp
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

// todo: remove mock functionality
const mockDoctors = [
  { id: '1', name: 'د. فاطمة الزهراء', email: 'fatima@example.com', specialty: 'أمراض القلب', status: 'active', subscription: 'premium' },
  { id: '2', name: 'د. أحمد بنعلي', email: 'ahmed@example.com', specialty: 'طب الأطفال', status: 'pending', subscription: 'basic' },
  { id: '3', name: 'د. ليلى العلوي', email: 'laila@example.com', specialty: 'الأمراض الجلدية', status: 'active', subscription: 'professional' },
];

const mockPatients = [
  { id: '1', name: 'سارة محمد', email: 'sara@example.com', phone: '+212 6 12 34 56 78', appointments: 5 },
  { id: '2', name: 'محمد علي', email: 'mohamed@example.com', phone: '+212 6 87 65 43 21', appointments: 3 },
  { id: '3', name: 'أمينة حسن', email: 'amina@example.com', phone: '+212 6 11 22 33 44', appointments: 8 },
];

const mockAppointments = [
  { id: '1', patient: 'سارة محمد', doctor: 'د. فاطمة الزهراء', date: '2024-12-18', status: 'confirmed' },
  { id: '2', patient: 'محمد علي', doctor: 'د. أحمد بنعلي', date: '2024-12-20', status: 'pending' },
  { id: '3', patient: 'أمينة حسن', doctor: 'د. ليلى العلوي', date: '2024-12-22', status: 'completed' },
];

export default function AdminDashboard() {
  const { t, isRTL } = useLanguage();
  const { user } = useAuth();
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const [currentPage, setCurrentPage] = useState(1);

  const handleApproveDoctor = (id: string) => {
    toast({
      title: isRTL ? 'تمت الموافقة' : 'Approuvé',
      description: isRTL ? 'تمت الموافقة على الطبيب' : 'Le médecin a été approuvé',
    });
    console.log('Approve doctor:', id);
  };

  const handleRejectDoctor = (id: string) => {
    toast({
      title: isRTL ? 'تم الرفض' : 'Refusé',
      description: isRTL ? 'تم رفض الطبيب' : 'Le médecin a été refusé',
      variant: 'destructive',
    });
    console.log('Reject doctor:', id);
  };

  const doctorColumns = [
    { key: 'name', header: isRTL ? 'الاسم' : 'Nom' },
    { key: 'specialty', header: isRTL ? 'التخصص' : 'Spécialité' },
    { 
      key: 'status', 
      header: isRTL ? 'الحالة' : 'Statut',
      render: (item: typeof mockDoctors[0]) => (
        <Badge variant={item.status === 'active' ? 'default' : 'secondary'}>
          {item.status === 'active' ? (isRTL ? 'نشط' : 'Actif') : (isRTL ? 'معلق' : 'En attente')}
        </Badge>
      ),
    },
    { 
      key: 'subscription', 
      header: isRTL ? 'الاشتراك' : 'Abonnement',
      render: (item: typeof mockDoctors[0]) => (
        <Badge variant="outline">{item.subscription}</Badge>
      ),
    },
    {
      key: 'actions',
      header: isRTL ? 'الإجراءات' : 'Actions',
      render: (item: typeof mockDoctors[0]) => (
        <div className="flex items-center gap-1">
          <Button variant="ghost" size="icon" data-testid={`button-view-${item.id}`}>
            <Eye className="h-4 w-4" />
          </Button>
          {item.status === 'pending' && (
            <>
              <Button 
                variant="ghost" 
                size="icon"
                onClick={() => handleApproveDoctor(item.id)}
                data-testid={`button-approve-${item.id}`}
              >
                <CheckCircle className="h-4 w-4 text-green-600" />
              </Button>
              <Button 
                variant="ghost" 
                size="icon"
                onClick={() => handleRejectDoctor(item.id)}
                data-testid={`button-reject-${item.id}`}
              >
                <XCircle className="h-4 w-4 text-red-600" />
              </Button>
            </>
          )}
          <Button variant="ghost" size="icon" className="text-destructive" data-testid={`button-delete-${item.id}`}>
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      ),
    },
  ];

  const patientColumns = [
    { key: 'name', header: isRTL ? 'الاسم' : 'Nom' },
    { key: 'email', header: isRTL ? 'البريد الإلكتروني' : 'Email' },
    { key: 'phone', header: isRTL ? 'الهاتف' : 'Téléphone' },
    { key: 'appointments', header: isRTL ? 'المواعيد' : 'Rendez-vous' },
    {
      key: 'actions',
      header: isRTL ? 'الإجراءات' : 'Actions',
      render: (item: typeof mockPatients[0]) => (
        <div className="flex items-center gap-1">
          <Button variant="ghost" size="icon"><Eye className="h-4 w-4" /></Button>
          <Button variant="ghost" size="icon" className="text-destructive"><Trash2 className="h-4 w-4" /></Button>
        </div>
      ),
    },
  ];

  const appointmentColumns = [
    { key: 'patient', header: isRTL ? 'المريض' : 'Patient' },
    { key: 'doctor', header: isRTL ? 'الطبيب' : 'Médecin' },
    { key: 'date', header: isRTL ? 'التاريخ' : 'Date' },
    { 
      key: 'status', 
      header: isRTL ? 'الحالة' : 'Statut',
      render: (item: typeof mockAppointments[0]) => {
        const statusConfig: Record<string, { label: string; className: string }> = {
          confirmed: { label: isRTL ? 'مؤكد' : 'Confirmé', className: 'bg-green-100 text-green-700' },
          pending: { label: isRTL ? 'معلق' : 'En attente', className: 'bg-amber-100 text-amber-700' },
          completed: { label: isRTL ? 'مكتمل' : 'Terminé', className: 'bg-blue-100 text-blue-700' },
        };
        const { label, className } = statusConfig[item.status] || statusConfig.pending;
        return <Badge className={className}>{label}</Badge>;
      },
    },
  ];

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      
      <main className="flex-1 bg-muted/30 py-8">
        <div className="container mx-auto px-4">
          <div className="mb-8">
            <h1 className="text-2xl font-bold">{t('admin.dashboard')}</h1>
            <p className="text-muted-foreground">
              {isRTL ? 'مرحباً بك في لوحة الإدارة' : 'Bienvenue dans le panneau d\'administration'}
            </p>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            <StatCard
              title={t('dashboard.totalDoctors')}
              value="5,234"
              icon={Stethoscope}
              trend={{ value: 12, isPositive: true }}
            />
            <StatCard
              title={t('dashboard.totalPatients')}
              value="124,567"
              icon={Users}
              trend={{ value: 8, isPositive: true }}
            />
            <StatCard
              title={t('dashboard.totalAppointments')}
              value="567,890"
              icon={Calendar}
              trend={{ value: 15, isPositive: true }}
            />
            <StatCard
              title={t('dashboard.revenue')}
              value="2.5M MAD"
              icon={DollarSign}
              trend={{ value: 20, isPositive: true }}
            />
          </div>

          {/* Tabs */}
          <Tabs defaultValue="doctors" className="w-full">
            <TabsList className="mb-4">
              <TabsTrigger value="doctors" data-testid="tab-doctors">
                {t('admin.doctors')}
              </TabsTrigger>
              <TabsTrigger value="patients" data-testid="tab-patients">
                {t('admin.patients')}
              </TabsTrigger>
              <TabsTrigger value="appointments" data-testid="tab-appointments">
                {t('admin.appointments')}
              </TabsTrigger>
              <TabsTrigger value="statistics" data-testid="tab-statistics">
                {t('admin.statistics')}
              </TabsTrigger>
            </TabsList>

            <TabsContent value="doctors">
              <Card className="overflow-visible">
                <CardHeader className="flex flex-row items-center justify-between gap-4">
                  <CardTitle>{t('admin.doctors')}</CardTitle>
                  <Badge variant="secondary">
                    {mockDoctors.filter((d) => d.status === 'pending').length} {isRTL ? 'في انتظار الموافقة' : 'en attente'}
                  </Badge>
                </CardHeader>
                <CardContent>
                  <DataTable
                    data={mockDoctors}
                    columns={doctorColumns}
                    currentPage={currentPage}
                    totalPages={3}
                    onPageChange={setCurrentPage}
                  />
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="patients">
              <Card className="overflow-visible">
                <CardHeader>
                  <CardTitle>{t('admin.patients')}</CardTitle>
                </CardHeader>
                <CardContent>
                  <DataTable
                    data={mockPatients}
                    columns={patientColumns}
                    currentPage={currentPage}
                    totalPages={5}
                    onPageChange={setCurrentPage}
                  />
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="appointments">
              <Card className="overflow-visible">
                <CardHeader>
                  <CardTitle>{t('admin.appointments')}</CardTitle>
                </CardHeader>
                <CardContent>
                  <DataTable
                    data={mockAppointments}
                    columns={appointmentColumns}
                    currentPage={currentPage}
                    totalPages={10}
                    onPageChange={setCurrentPage}
                  />
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="statistics">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Card className="overflow-visible">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <TrendingUp className="h-5 w-5" />
                      {isRTL ? 'نمو المستخدمين' : 'Croissance des utilisateurs'}
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="h-64 flex items-center justify-center text-muted-foreground">
                      {isRTL ? 'رسم بياني للنمو' : 'Graphique de croissance'}
                    </div>
                  </CardContent>
                </Card>
                <Card className="overflow-visible">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <DollarSign className="h-5 w-5" />
                      {isRTL ? 'الإيرادات الشهرية' : 'Revenus mensuels'}
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="h-64 flex items-center justify-center text-muted-foreground">
                      {isRTL ? 'رسم بياني للإيرادات' : 'Graphique des revenus'}
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>
          </Tabs>
        </div>
      </main>

      <Footer />
    </div>
  );
}
