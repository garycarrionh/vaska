import { useLocalStorage } from './useLocalStorage';
import type { User } from '@/types';

export function useUsers() {
  const [users, setUsers] = useLocalStorage<User[]>('vaska-users', []);

  const addUser = (user: Omit<User, 'id' | 'stamps' | 'createdAt'>) => {
    const newUser: User = {
      ...user,
      id: Date.now().toString(),
      stamps: 0,
      createdAt: new Date().toISOString(),
    };
    setUsers([...users, newUser]);
    return newUser;
  };

  const getUserByPhone = (phone: string): User | undefined => {
    return users.find(u => u.phone === phone);
  };

  const addStamp = (userId: string) => {
    setUsers(users.map(u => {
      if (u.id === userId) {
        const newStamps = u.stamps + 1;
        // Reset stamps if they reach 10 (they get a free cake)
        return { ...u, stamps: newStamps >= 10 ? 0 : newStamps };
      }
      return u;
    }));
  };

  const resetStamps = (userId: string) => {
    setUsers(users.map(u => u.id === userId ? { ...u, stamps: 0 } : u));
  };

  const setStamps = (userId: string, stamps: number) => {
    setUsers(users.map(u => u.id === userId ? { ...u, stamps } : u));
  };

  const deleteUser = (userId: string) => {
    setUsers(users.filter(u => u.id !== userId));
  };

  const getUserStats = () => {
    const totalUsers = users.length;
    const usersWithFreeCake = users.filter(u => u.stamps >= 9).length;
    const totalStamps = users.reduce((acc, u) => acc + u.stamps, 0);
    return { totalUsers, usersWithFreeCake, totalStamps };
  };

  // Funciones de ordenamiento
  const getUsersSortedByName = () => {
    return [...users].sort((a, b) => a.name.localeCompare(b.name));
  };

  const getUsersSortedByDate = () => {
    return [...users].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  };

  return {
    users,
    addUser,
    getUserByPhone,
    addStamp,
    resetStamps,
    setStamps,
    deleteUser,
    getUserStats,
    getUsersSortedByName,
    getUsersSortedByDate,
  };
}
