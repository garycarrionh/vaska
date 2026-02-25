import { useState, useEffect } from 'react';
import type { User } from '@/types';

export function useUserAuth() {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const storedUser = localStorage.getItem('vaska-current-user');
    if (storedUser) {
      setCurrentUser(JSON.parse(storedUser));
    }
    setIsLoading(false);
  }, []);

  const login = (phone: string, users: User[]): { success: boolean; user?: User; message?: string } => {
    const user = users.find(u => u.phone === phone);
    
    if (!user) {
      return { success: false, message: 'Usuario no encontrado. Por favor regístrate primero.' };
    }

    setCurrentUser(user);
    localStorage.setItem('vaska-current-user', JSON.stringify(user));
    return { success: true, user };
  };

  const logout = () => {
    setCurrentUser(null);
    localStorage.removeItem('vaska-current-user');
  };

  const updateCurrentUser = (users: User[]) => {
    if (currentUser) {
      const updatedUser = users.find(u => u.id === currentUser.id);
      if (updatedUser) {
        setCurrentUser(updatedUser);
        localStorage.setItem('vaska-current-user', JSON.stringify(updatedUser));
      }
    }
  };

  return {
    currentUser,
    isLoading,
    login,
    logout,
    updateCurrentUser,
    isLoggedIn: !!currentUser,
  };
}
