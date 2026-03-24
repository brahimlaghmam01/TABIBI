import { useState, useEffect } from 'react';
import { useToast } from '@/hooks/use-toast';
import { useLanguage } from '@/contexts/LanguageContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { 
  Calendar, 
  Clock, 
  Plus, 
  Trash2, 
  Loader2, 
  AlertTriangle,
  CheckCircle,
  X
} from 'lucide-react';

interface ScheduleException {
  id: number;
  date: string;
  end_date?: string;
  start_time?: string;
  end_time?: string;
  type: string;
  reason?: string;
}

interface ScheduleExceptionsProps {
  doctorId?: number;
  isEditable?: boolean;
}

export default function ScheduleExceptions({ doctorId, isEditable = false }: ScheduleExceptionsProps) {
  const { t, isRTL } = useLanguage();
  const { toast } = useToast();

  const [exceptions, setExceptions] = useState<ScheduleException[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showAddForm, setShowAddForm] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  // Form state
  const [formData, setFormData] = useState({
    date: '',
    end_date: '',
    start_time: '',
    end_time: '',
    type: 'unavailable',
    reason: '',
  });

  useEffect(() => {
    fetchExceptions();
  }, [doctorId]);

  const fetchExceptions = async () => {
    setIsLoading(true);
    try {
      const token = localStorage.getItem('auth_token');
      const url = doctorId 
        ? `/api/doctors/${doctorId}/schedule-exceptions`
        : '/api/doctors/me/schedule-exceptions';
      
      const response = await fetch(url, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) throw new Error('Failed to fetch exceptions');

      const result = await response.json();
      if (result.success) {
        setExceptions(result.data || []);
      }
    } catch (error) {
      console.error('Error fetching exceptions:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddException = async () => {
    if (!formData.date || !formData.type) {
      toast({
        title: isRTL ? 'خطأ' : 'Error',
        description: isRTL ? 'يرجى ملء الحقول المطلوبة' : 'Please fill required fields',
        variant: 'destructive',
      });
      return;
    }

    setIsSaving(true);
    try {
      const token = localStorage.getItem('auth_token');
      const response = await fetch('/api/doctors/me/schedule-exceptions', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      if (!response.ok) throw new Error('Failed to add exception');

      const result = await response.json();
      if (result.success) {
        setExceptions(prev => [...prev, result.data]);
        setShowAddForm(false);
        resetForm();
        toast({
          title: isRTL ? 'تم' : 'Success',
          description: isRTL ? 'تمت إضافة الاستثناء بنجاح' : 'Exception added successfully',
        });
      }
    } catch (error) {
      console.error('Error adding exception:', error);
      toast({
        title: isRTL ? 'خطأ' : 'Error',
        description: isRTL ? 'فشل في إضافة الاستثناء' : 'Failed to add exception',
        variant: 'destructive',
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteException = async (id: number) => {
    try {
      const token = localStorage.getItem('auth_token');
      const response = await fetch(`/api/doctors/me/schedule-exceptions/${id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (!response.ok) throw new Error('Failed to delete exception');

      setExceptions(prev => prev.filter(e => e.id !== id));
      toast({
        title: isRTL ? 'تم' : 'Success',
        description: isRTL ? 'تم حذف الاستثناء' : 'Exception deleted',
      });
    } catch (error) {
      console.error('Error deleting exception:', error);
      toast({
        title: isRTL ? 'خطأ' : 'Error',
        description: isRTL ? 'فشل في حذف الاستثناء' : 'Failed to delete exception',
        variant: 'destructive',
      });
    }
  };

  const resetForm = () => {
    setFormData({
      date: '',
      end_date: '',
      start_time: '',
      end_time: '',
      type: 'unavailable',
      reason: '',
    });
  };

  const getTypeBadge = (type: string) => {
    const types: Record<string, { color: string; label: string }> = {
      holiday: { color: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400', label: isRTL ? 'عطلة' : 'Congé' },
      sick_leave: { color: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400', label: isRTL ? 'إجازة مرضية' : 'Maladie' },
      special_hours: { color: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400', label: isRTL ? 'ساعات خاصة' : 'Horaires spéciaux' },
      meeting: { color: 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400', label: isRTL ? 'اجتماع' : 'Réunion' },
      unavailable: { color: 'bg-gray-100 text-gray-700 dark:bg-gray-900/30 dark:text-gray-400', label: isRTL ? 'غير متاح' : 'Indisponible' },
      other: { color: 'bg-muted text-muted-foreground', label: isRTL ? 'أخرى' : 'Autre' },
    };

    const config = types[type] || types.unavailable;
    return <Badge className={config.color}>{config.label}</Badge>;
  };

  const isUpcoming = (date: string) => {
    return new Date(date) >= new Date();
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-8">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  const upcomingExceptions = exceptions.filter(e => isUpcoming(e.date));
  const pastExceptions = exceptions.filter(e => !isUpcoming(e.date));

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold flex items-center gap-2">
            <Calendar className="h-5 w-5" />
            {isRTL ? 'الاستثناءات والغيابات' : 'Exceptions et absences'}
          </h3>
          <p className="text-sm text-muted-foreground">
            {isRTL 
              ? 'إدارة أيام الغياب والساعات الاستثنائية' 
              : 'Gérer les jours d\'absence et les horaires exceptionnels'}
          </p>
        </div>
        {isEditable && (
          <Button onClick={() => setShowAddForm(true)} className="gap-2">
            <Plus className="h-4 w-4" />
            {isRTL ? 'إضافة استثناء' : 'Ajouter une exception'}
          </Button>
        )}
      </div>

      {/* Add Form */}
      {showAddForm && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">{isRTL ? 'إضافة استثناء جديد' : 'Ajouter une nouvelle exception'}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>{isRTL ? 'التاريخ *' : 'Date *'}</Label>
                <Input
                  type="date"
                  value={formData.date}
                  onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                  min={new Date().toISOString().split('T')[0]}
                />
              </div>

              <div className="space-y-2">
                <Label>{isRTL ? 'حتى تاريخ (اختياري)' : 'Jusqu\'au (optionnel)'}</Label>
                <Input
                  type="date"
                  value={formData.end_date}
                  onChange={(e) => setFormData({ ...formData, end_date: e.target.value })}
                  min={formData.date || new Date().toISOString().split('T')[0]}
                />
              </div>

              <div className="space-y-2">
                <Label>{isRTL ? 'الوقت من (للساعات الخاصة)' : 'De (pour horaires spéciaux)'}</Label>
                <Input
                  type="time"
                  value={formData.start_time}
                  onChange={(e) => setFormData({ ...formData, start_time: e.target.value })}
                />
              </div>

              <div className="space-y-2">
                <Label>{isRTL ? 'الوقت إلى (للساعات الخاصة)' : 'À (pour horaires spéciaux)'}</Label>
                <Input
                  type="time"
                  value={formData.end_time}
                  onChange={(e) => setFormData({ ...formData, end_time: e.target.value })}
                />
              </div>

              <div className="space-y-2">
                <Label>{isRTL ? 'النوع *' : 'Type *'}</Label>
                <select
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  value={formData.type}
                  onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                >
                  <option value="unavailable">{isRTL ? 'غير متاح' : 'Indisponible'}</option>
                  <option value="holiday">{isRTL ? 'عطلة' : 'Congé'}</option>
                  <option value="sick_leave">{isRTL ? 'إجازة مرضية' : 'Maladie'}</option>
                  <option value="special_hours">{isRTL ? 'ساعات خاصة' : 'Horaires spéciaux'}</option>
                  <option value="meeting">{isRTL ? 'اجتماع' : 'Réunion'}</option>
                  <option value="other">{isRTL ? 'أخرى' : 'Autre'}</option>
                </select>
              </div>

              <div className="space-y-2">
                <Label>{isRTL ? 'السبب (اختياري)' : 'Raison (optionnel)'}</Label>
                <Input
                  value={formData.reason}
                  onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
                  placeholder={isRTL ? 'أدخل السبب...' : 'Entrez la raison...'}
                />
              </div>
            </div>

            <div className="flex justify-end gap-3 mt-6">
              <Button variant="outline" onClick={() => { setShowAddForm(false); resetForm(); }}>
                {isRTL ? 'إلغاء' : 'Annuler'}
              </Button>
              <Button onClick={handleAddException} disabled={isSaving}>
                {isSaving ? (
                  <Loader2 className="h-4 w-4 animate-spin mr-2" />
                ) : null}
                {isRTL ? 'حفظ' : 'Enregistrer'}
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Upcoming Exceptions */}
      {upcomingExceptions.length > 0 && (
        <div className="space-y-3">
          <h4 className="font-medium flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 text-yellow-500" />
            {isRTL ? 'القادمة' : 'À venir'}
          </h4>
          <div className="grid gap-3">
            {upcomingExceptions.map((exception) => (
              <Card key={exception.id} className="overflow-hidden">
                <CardContent className="p-4">
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-3">
                      <div className="p-2 bg-muted rounded-lg">
                        <Calendar className="h-5 w-5 text-muted-foreground" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <p className="font-medium">
                            {new Date(exception.date).toLocaleDateString(isRTL ? 'ar-MA' : 'fr-FR')}
                            {exception.end_date && ` - ${new Date(exception.end_date).toLocaleDateString(isRTL ? 'ar-MA' : 'fr-FR')}`}
                          </p>
                          {getTypeBadge(exception.type)}
                        </div>
                        {(exception.start_time || exception.end_time) && (
                          <p className="text-sm text-muted-foreground flex items-center gap-1 mt-1">
                            <Clock className="h-3 w-3" />
                            {exception.start_time || '00:00'} - {exception.end_time || '23:59'}
                          </p>
                        )}
                        {exception.reason && (
                          <p className="text-sm text-muted-foreground mt-1">{exception.reason}</p>
                        )}
                      </div>
                    </div>
                    {isEditable && (
                      <Button 
                        variant="ghost" 
                        size="icon"
                        onClick={() => handleDeleteException(exception.id)}
                        className="text-red-500 hover:text-red-700"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Past Exceptions */}
      {pastExceptions.length > 0 && (
        <div className="space-y-3">
          <h4 className="font-medium flex items-center gap-2">
            <CheckCircle className="h-4 w-4 text-green-500" />
            {isRTL ? 'السابقة' : 'Passées'}
          </h4>
          <div className="grid gap-3">
            {pastExceptions.slice(0, 3).map((exception) => (
              <Card key={exception.id} className="overflow-hidden opacity-70">
                <CardContent className="p-4">
                  <div className="flex items-start gap-3">
                    <div className="p-2 bg-muted rounded-lg">
                      <Calendar className="h-5 w-5 text-muted-foreground" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <p className="font-medium">
                          {new Date(exception.date).toLocaleDateString(isRTL ? 'ar-MA' : 'fr-FR')}
                        </p>
                        {getTypeBadge(exception.type)}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Empty State */}
      {exceptions.length === 0 && !showAddForm && (
        <div className="text-center py-8">
          <Calendar className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
          <p className="text-muted-foreground">
            {isRTL ? 'لا توجد استثناءات مجدولة' : 'Aucune exception programmée'}
          </p>
        </div>
      )}
    </div>
  );
}

