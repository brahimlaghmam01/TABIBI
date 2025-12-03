import { createContext, useContext, useState, ReactNode } from 'react';

export type UserRole = 'patient' | 'doctor' | 'admin';

export interface User {
  id: string;
  name: string;
  email: string;
  phone?: string;
  role: UserRole;
  avatar?: string;
  specialty?: string;
  city?: string;
}

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  login: (email: string, password: string, role: UserRole) => void;
  logout: () => void;
  register: (data: Partial<User> & { password: string }) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// todo: remove mock functionality
const mockUsers: Record<string, User> = {
  'patient@example.com': {
    id: '1',
    name: 'أحمد محمد',
    email: 'patient@example.com',
    phone: '+212 6 12 34 56 78',
    role: 'patient',
  },
  'doctor@example.com': {
    id: '2',
    name: 'د. فاطمة الزهراء',
    email: 'doctor@example.com',
    phone: '+212 6 87 65 43 21',
    role: 'doctor',
    specialty: 'cardiology',
    city: 'casablanca',
  },
  'admin@example.com': {
    id: '3',
    name: 'المسؤول',
    email: 'admin@example.com',
    role: 'admin',
  },
};

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);

  const login = (email: string, _password: string, role: UserRole) => {
    // todo: remove mock functionality - replace with actual API call
    const mockUser = mockUsers[email];
    if (mockUser && mockUser.role === role) {
      setUser(mockUser);
    } else {
      setUser({
        id: Math.random().toString(),
        name: role === 'patient' ? 'مريض جديد' : role === 'doctor' ? 'د. طبيب جديد' : 'مسؤول',
        email,
        role,
      });
    }
    console.log('Login triggered:', { email, role });
  };

  const logout = () => {
    setUser(null);
    console.log('Logout triggered');
  };

  const register = (data: Partial<User> & { password: string }) => {
    // todo: remove mock functionality - replace with actual API call
    const newUser: User = {
      id: Math.random().toString(),
      name: data.name || 'مستخدم جديد',
      email: data.email || '',
      phone: data.phone,
      role: data.role || 'patient',
      specialty: data.specialty,
      city: data.city,
    };
    setUser(newUser);
    console.log('Register triggered:', data);
  };

  return (
    <AuthContext.Provider value={{ user, isAuthenticated: !!user, login, logout, register }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
