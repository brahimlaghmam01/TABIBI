import { createContext, useContext, useState, useEffect, ReactNode, useCallback } from 'react';
import { setAuthToken, removeAuthToken } from '@/lib/queryClient';
import { useLocation } from 'wouter';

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
  doctorId?: string;
}

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  logout: () => void;
  register: (data: RegisterData) => Promise<{ success: boolean; error?: string }>;
  refreshUser: () => Promise<void>;
}

interface RegisterData {
  name: string;
  email: string;
  password: string;
  password_confirmation: string;
  phone?: string;
  role: 'patient' | 'doctor';
  specialty?: string;
}

interface ApiUser {
  id: number;
  name: string;
  email: string;
  phone?: string;
  role: UserRole;
  avatar?: string;
  doctor?: {
    id?: number;
    specialty?: string;
    city?: string;
  };
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const API_BASE_URL = '/api';

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [, setLocation] = useLocation();

  // Check for existing token on mount
  useEffect(() => {
    const token = localStorage.getItem('auth_token');
    if (token) {
      fetchCurrentUser();
    } else {
      setIsLoading(false);
    }
  }, []);

  // Helper function to redirect based on role
  const redirectBasedOnRole = (role: UserRole) => {
    switch (role) {
      case 'admin':
        setLocation('/admin');
        break;
      case 'doctor':
        setLocation('/doctor/dashboard');
        break;
      case 'patient':
      default:
        setLocation('/patient/dashboard');
        break;
    }
  };

  const fetchCurrentUser = async () => {
    try {
      const token = localStorage.getItem('auth_token');
      if (!token) {
        setIsLoading(false);
        return;
      }

      const response = await fetch(`${API_BASE_URL}/auth/me`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (response.ok) {
        const result = await response.json();
        const apiUser: ApiUser = result.data;
        setUser({
          id: String(apiUser.id),
          name: apiUser.name,
          email: apiUser.email,
          phone: apiUser.phone,
          role: apiUser.role,
          avatar: apiUser.avatar,
          specialty: apiUser.doctor?.specialty,
          city: apiUser.doctor?.city,
          doctorId: apiUser.doctor?.id ? String(apiUser.doctor.id) : undefined,
        });
      } else {
        removeAuthToken();
      }
    } catch (error) {
      console.error('Failed to fetch current user:', error);
      removeAuthToken();
    } finally {
      setIsLoading(false);
    }
  };

  const login = useCallback(async (email: string, password: string): Promise<{ success: boolean; error?: string }> => {
    try {
      const response = await fetch(`${API_BASE_URL}/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
      });

      const result = await response.json();

      if (response.ok && result.success) {
        const { user: apiUser, token } = result.data;
        setAuthToken(token);
        
        const userData = {
          id: String(apiUser.id),
          name: apiUser.name,
          email: apiUser.email,
          phone: apiUser.phone,
          role: apiUser.role,
          avatar: apiUser.avatar,
          specialty: apiUser.doctor?.specialty,
          city: apiUser.doctor?.city,
          doctorId: apiUser.doctor?.id ? String(apiUser.doctor.id) : undefined,
        };
        
        setUser(userData);
        
        // Redirect based on actual role from API response
        redirectBasedOnRole(apiUser.role);
        
        return { success: true };
      } else {
        return { success: false, error: result.message || 'Login failed' };
      }
    } catch (error) {
      console.error('Login error:', error);
      return { success: false, error: 'Network error. Please try again.' };
    }
  }, []);

  const logout = useCallback(() => {
    const token = localStorage.getItem('auth_token');
    if (token) {
      fetch(`${API_BASE_URL}/auth/logout`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      }).catch(console.error);
    }
    removeAuthToken();
    setUser(null);
  }, []);

  const register = useCallback(async (data: RegisterData): Promise<{ success: boolean; error?: string }> => {
    try {
      const response = await fetch(`${API_BASE_URL}/auth/register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });

      const result = await response.json();

      if (response.ok && result.success) {
        const { user: apiUser, token } = result.data;
        setAuthToken(token);
        
        const userData = {
          id: String(apiUser.id),
          name: apiUser.name,
          email: apiUser.email,
          phone: apiUser.phone,
          role: apiUser.role,
          avatar: apiUser.avatar,
        };
        
        setUser(userData);
        
        // Redirect based on actual role from API response
        redirectBasedOnRole(apiUser.role);
        
        return { success: true };
      } else {
        const errorMsg = result.errors
          ? Object.values(result.errors).flat().join(', ')
          : result.message || 'Registration failed';
        return { success: false, error: errorMsg };
      }
    } catch (error) {
      console.error('Register error:', error);
      return { success: false, error: 'Network error. Please try again.' };
    }
  }, []);

  return (
    <AuthContext.Provider value={{ user, isAuthenticated: !!user, isLoading, login, logout, register }}>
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
