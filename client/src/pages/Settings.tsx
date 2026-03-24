import { useState, useEffect } from 'react';
import { useLocation } from 'wouter';
import { useLanguage } from '@/contexts/LanguageContext';
import { useAuth } from '@/contexts/AuthContext';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';

export default function Settings() {
  const { t, isRTL } = useLanguage();
  const { user, isAuthenticated } = useAuth();
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const [isLoading, setIsLoading] = useState(false);
  const [doctor, setDoctor] = useState<any | null>(null);
  const [form, setForm] = useState({
    name: '',
    phone: '',
    specialty: '',
    bio: '',
    price: '',
    city: '',
    address: '',
    experience_years: '',
  });

  useEffect(() => {
    if (!isAuthenticated) {
      setLocation('/login');
      return;
    }

    if (user) {
      setForm((f) => ({ ...f, name: user.name || '', phone: user.phone || '' }));
    }

    const loadDoctor = async () => {
      if (user?.role !== 'doctor') return;
      try {
        const token = localStorage.getItem('auth_token');
        const res = await fetch('/api/doctors/me', { headers: { Authorization: `Bearer ${token}` } });
        const result = await res.json();
        if (res.ok && result.success) {
          if (result.data) {
            setDoctor(result.data);
            setForm((f) => ({
              ...f,
              specialty: result.data.specialty || '',
              bio: result.data.bio || '',
              price: result.data.price ? String(result.data.price) : '',
              city: result.data.city || '',
              address: result.data.address || '',
              experience_years: result.data.experience_years ? String(result.data.experience_years) : '',
            }));
          }
        }
      } catch (err) {
        console.error('Failed to load doctor profile', err);
      }
    };

    loadDoctor();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, isAuthenticated]);

  const handleChange = (key: string, value: string) => setForm((f) => ({ ...f, [key]: value }));

  const handleSave = async () => {
    setIsLoading(true);
    try {
      const token = localStorage.getItem('auth_token');
      const headers = { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` };

      // --- 1. Always save core user info (name, phone) ---
      const userRes = await fetch('/api/auth/profile', {
        method: 'PATCH',
        headers,
        body: JSON.stringify({ name: form.name, phone: form.phone }),
      });
      const userResult = await userRes.json();
      if (!userRes.ok || !userResult.success) {
        toast({ title: isRTL ? 'خطأ' : 'Erreur', description: userResult.message || 'Failed to update account', variant: 'destructive' });
        setIsLoading(false);
        return;
      }

      // --- 2. If doctor, also save the doctor-specific fields ---
      if (user?.role === 'doctor') {
        const payload: any = {
          specialty: form.specialty,
          bio: form.bio,
          price: form.price ? Number(form.price) : undefined,
          city: form.city,
          address: form.address,
          experience_years: form.experience_years ? Number(form.experience_years) : undefined,
        };

        const endpoint = doctor?.id ? `/api/doctors/${doctor.id}` : '/api/doctors/me';
        const method = doctor?.id ? 'PUT' : 'POST';

        const docRes = await fetch(endpoint, { method, headers, body: JSON.stringify(payload) });
        const docResult = await docRes.json();

        if (docRes.ok && docResult.success) {
          setDoctor(docResult.data);
        } else {
          toast({ title: isRTL ? 'خطأ' : 'Erreur', description: docResult.message || 'Failed to update doctor profile', variant: 'destructive' });
          setIsLoading(false);
          return;
        }
      }

      toast({ title: isRTL ? 'تم الحفظ' : 'Saved', description: isRTL ? 'تم تحديث الملف الشخصي' : 'Profile updated successfully' });
      setIsLoading(false);
    } catch (err) {
      console.error('Failed to save profile', err);
      toast({ title: isRTL ? 'خطأ' : 'Erreur', description: isRTL ? 'فشل في الحفظ' : 'Failed to save', variant: 'destructive' });
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1 bg-muted/30 py-8">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>{isRTL ? 'الحساب' : 'Account'}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label>Name</Label>
                  <Input value={form.name} onChange={(e) => handleChange('name', e.target.value)} />
                </div>
                <div>
                  <Label>Phone</Label>
                  <Input value={form.phone} onChange={(e) => handleChange('phone', e.target.value)} />
                </div>
                <div className="flex items-center gap-3">
                  <Button onClick={handleSave} disabled={isLoading}>{isLoading ? (isRTL ? 'جارٍ الحفظ...' : 'Saving...') : (isRTL ? 'حفظ' : 'Save')}</Button>
                </div>
              </CardContent>
            </Card>

            {user?.role === 'doctor' && (
              <Card>
                <CardHeader>
                  <CardTitle>{isRTL ? 'ملف الطبيب' : 'Doctor profile'}</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <Label>Specialty</Label>
                    <Input value={form.specialty} onChange={(e) => handleChange('specialty', e.target.value)} />
                  </div>
                  <div>
                    <Label>Bio</Label>
                    <Textarea value={form.bio} onChange={(e) => handleChange('bio', e.target.value)} />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <Label>Price (MAD)</Label>
                      <Input value={form.price} onChange={(e) => handleChange('price', e.target.value)} />
                    </div>
                    <div>
                      <Label>City</Label>
                      <Input value={form.city} onChange={(e) => handleChange('city', e.target.value)} />
                    </div>
                  </div>
                  <div>
                    <Label>Address</Label>
                    <Input value={form.address} onChange={(e) => handleChange('address', e.target.value)} />
                  </div>
                  <div>
                    <Label>Experience (years)</Label>
                    <Input value={form.experience_years} onChange={(e) => handleChange('experience_years', e.target.value)} />
                  </div>
                  <div className="flex items-center gap-3">
                    <Button onClick={handleSave} disabled={isLoading}>{isLoading ? (isRTL ? 'جارٍ الحفظ...' : 'Saving...') : (isRTL ? 'حفظ' : 'Save')}</Button>
                    <Button variant="outline" onClick={() => setLocation('/doctor/dashboard')}>{isRTL ? 'لوحة الطبيب' : 'Doctor dashboard'}</Button>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
