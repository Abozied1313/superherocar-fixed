import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { firebaseAuth, userService } from '@/config/firebase';

interface User {
  uid: string;
  email: string | null;
  displayName: string | null;
  phone: string;
  location: string;
  avatar: string;
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  register: (email: string, password: string, displayName: string) => Promise<{ success: boolean; error?: string }>;
  loginWithGoogle: () => Promise<{ success: boolean; error?: string }>;
  loginAsGuest: () => { success: boolean };
  logout: () => Promise<void>;
  deleteAccount: () => Promise<{ success: boolean; error?: string }>;
  updateUserProfile: (data: Partial<User>) => Promise<{ success: boolean; error?: string }>;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = firebaseAuth.onAuthChange(async (firebaseUser: any) => {
      if (firebaseUser) {
        // Get additional user data from Firestore
        const result = await userService.getProfile(firebaseUser.uid);
        if (result.success) {
          setUser({
            uid: firebaseUser.uid,
            email: firebaseUser.email,
            displayName: result.data?.displayName || firebaseUser.displayName,
            phone: result.data?.phone || '',
            location: result.data?.location || '',
            avatar: result.data?.avatar || firebaseUser.photoURL || ''
          });
        }
      } else {
        setUser(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    setLoading(true);
    const result = await firebaseAuth.signIn(email, password) as any;
    setLoading(false);
    if (result.success) {
      return { success: true };
    }
    return { success: false, error: result.error };
  }, []);

  const register = useCallback(async (email: string, password: string, displayName: string) => {
    setLoading(true);
    const result = await firebaseAuth.signUp(email, password, displayName) as any;
    setLoading(false);
    if (result.success) {
      return { success: true };
    }
    return { success: false, error: result.error };
  }, []);

  const loginWithGoogle = useCallback(async () => {
    setLoading(true);
    const result = await firebaseAuth.signInWithGoogle() as any;
    setLoading(false);
    if (result.success) {
      return { success: true };
    }
    return { success: false, error: result.error };
  }, []);

  const isProduction = import.meta.env.VITE_APP_ENV === 'production';

  const loginAsGuest = useCallback(() => {
    if (isProduction) {
      return { success: false };
    }
    setUser({
      uid: 'guest-user-id',
      email: 'guest@superherocar.com',
      displayName: 'ضيف',
      phone: '',
      location: '',
      avatar: '',
    });
    return { success: true };
  }, [isProduction]);

  const logout = useCallback(async () => {
    setLoading(true);
    // If it's a real Firebase user, sign out
    if (user && user.uid !== 'guest-user-id') {
      try {
        await firebaseAuth.signOut();
      } catch (e) {
        console.warn('Firebase signout failed:', e);
      }
    }
    setUser(null);
    setLoading(false);
  }, [user]);

  const deleteAccount = useCallback(async () => {
    if (!user) return { success: false, error: 'لا يوجد مستخدم مسجل حالياً' };

    if (user.uid === 'guest-user-id') {
      setUser(null);
      return { success: true };
    }

    setLoading(true);
    const result = await firebaseAuth.deleteAccount() as { success: boolean; error?: string };
    setLoading(false);

    if (result.success) {
      setUser(null);
      return { success: true };
    }
    return { success: false, error: result.error };
  }, [user]);

  const updateUserProfile = useCallback(async (data: Partial<User>) => {
    if (!user) return { success: false, error: 'No user logged in' };
    
    if (user.uid === 'guest-user-id') {
      setUser(prev => prev ? { ...prev, ...data } : null);
      return { success: true };
    }

    setLoading(true);
    const result = await userService.updateProfile(user.uid, data) as any;
    setLoading(false);
    
    if (result.success) {
      setUser(prev => prev ? { ...prev, ...data } : null);
      return { success: true };
    }
    return { success: false, error: result.error };
  }, [user]);

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isAuthenticated: !!user,
        login,
        register,
        loginWithGoogle,
        loginAsGuest,
        logout,
        deleteAccount,
        updateUserProfile
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
}

export default AuthContext;
