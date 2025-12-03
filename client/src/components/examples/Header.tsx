import { LanguageProvider } from '@/contexts/LanguageContext';
import { AuthProvider } from '@/contexts/AuthContext';
import Header from '../Header';

export default function HeaderExample() {
  return (
    <LanguageProvider>
      <AuthProvider>
        <Header />
      </AuthProvider>
    </LanguageProvider>
  );
}
