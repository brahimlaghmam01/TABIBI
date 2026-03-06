import { useState, useEffect } from 'react';
import { useLocation } from 'wouter';
import { useLanguage } from '@/contexts/LanguageContext';
import { useAuth } from '@/contexts/AuthContext';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { 
  FileText, Download, Mail, Calendar, User, 
  Loader2, AlertCircle, QrCode, Pill
} from 'lucide-react';
import { format } from 'date-fns';
import { ar, fr } from 'date-fns/locale';

interface PrescriptionItem {
  id: string;
  medication_name: string;
  dosage: string;
  frequency: string;
  duration: string;
  instructions?: string;
}

interface Prescription {
  id: string;
  prescription_number: string;
  prescription_date: string;
  valid_until?: string;
  diagnosis?: string;
  doctor: {
    user: { name: string };
    specialty: string;
  };
  items: PrescriptionItem[];
}

export default function Prescriptions() {
  const { isRTL, language } = useLanguage();
  const { isAuthenticated, user } = useAuth();
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const [prescriptions, setPrescriptions] = useState<Prescription[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedPrescription, setSelectedPrescription] = useState<Prescription | null>(null);

  useEffect(() => {
    if (!isAuthenticated) {
      setLocation('/login');
      return;
    }
    fetchPrescriptions();
  }, [isAuthenticated]);

  const fetchPrescriptions = async () => {
    setIsLoading(true);
    try {
      const token = localStorage.getItem('auth_token');
      const endpoint = user?.role === 'doctor' ? '/api/prescriptions/doctor' : '/api/prescriptions/patient';
      
      const response = await fetch(endpoint, {
        headers: { 'Authorization': `Bearer ${token}` },
      });
      const result = await response.json();
      
      if (result.success) {
        setPrescriptions(result.data.data || result.data);
      }
    } catch (error) {
      console.error('Failed to fetch prescriptions:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDownload = async (prescription: Prescription) => {
    try {
      const token = localStorage.getItem('auth_token');
      const response = await fetch(`/api/prescriptions/${prescription.id}/download`, {
        headers: { 'Authorization': `Bearer ${token}` },
      });
      
      if (response.ok) {
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `prescription_${prescription.prescription_number}.pdf`;
        a.click();
        window.URL.revokeObjectURL(url);
      }
    } catch (error) {
      toast({
        title: isRTL ? 'خطأ' : 'Erreur',
        description: isRTL ? 'فشل تحميل الوصفة' : 'Échec du téléchargement',
        variant: 'destructive',
      });
    }
  };

  return (
    <div className={`min-h-screen bg-gray-50 ${isRTL ? 'rtl' : 'ltr'}`}>
      <Header />
      
      <main className="container mx-auto px-4 py-8">
        <div className="flex items-center gap-4 mb-8">
          <FileText className="h-8 w-8 text-primary" />
          <h1 className="text-3xl font-bold">
            {isRTL ? 'الوصفات الطبية' : 'Ordonnances'}
          </h1>
        </div>

        {isLoading ? (
          <div className="flex justify-center items-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : prescriptions.length === 0 ? (
          <Card className="p-8 text-center">
            <AlertCircle className="h-12 w-12 mx-auto text-gray-400 mb-4" />
            <p className="text-gray-500">
              {isRTL ? 'لا توجد وصفات طبية' : 'Aucune ordonnance'}
            </p>
          </Card>
        ) : (
          <div className="grid gap-6">
            {prescriptions.map((prescription) => (
              <Card key={prescription.id} className="overflow-hidden">
                <CardHeader className="bg-primary/5">
                  <div className="flex justify-between items-start">
                    <div>
                      <CardTitle className="flex items-center gap-2">
                        <FileText className="h-5 w-5" />
                        {prescription.prescription_number}
                      </CardTitle>
                      <div className="flex items-center gap-4 mt-2 text-sm text-gray-600">
                        <span className="flex items-center gap-1">
                          <Calendar className="h-4 w-4" />
                          {format(new Date(prescription.prescription_date), 'PPP', { locale: language === 'ar' ? ar : fr })}
                        </span>
                        <span className="flex items-center gap-1">
                          <User className="h-4 w-4" />
                          {prescription.doctor.user.name}
                        </span>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button size="sm" variant="outline" onClick={() => handleDownload(prescription)}>
                        <Download className="h-4 w-4 mr-1" />
                        PDF
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="pt-4">
                  {prescription.diagnosis && (
                    <p className="text-sm text-gray-600 mb-4">
                      <strong>{isRTL ? 'التشخيص:' : 'Diagnostic:'}</strong> {prescription.diagnosis}
                    </p>
                  )}
                  <div className="space-y-3">
                    {prescription.items.map((item, index) => (
                      <div key={item.id} className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg">
                        <Pill className="h-5 w-5 text-primary mt-0.5" />
                        <div>
                          <p className="font-medium">{item.medication_name}</p>
                          <p className="text-sm text-gray-600">
                            {item.dosage} - {item.frequency} - {item.duration}
                          </p>
                          {item.instructions && (
                            <p className="text-sm text-gray-500 mt-1">{item.instructions}</p>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}

