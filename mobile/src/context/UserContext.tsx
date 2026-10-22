import React, { createContext, useContext, useState, ReactNode, useEffect, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface UserData {
  id: string;
  name: string;
  mobile: string;
  location: string;
  craftCategory: string;
  experience: string;
  language: string;
  products: any[];
  orders: any[];
  token: string;
}

interface UserContextType {
  user: UserData;
  updateUser: (data: Partial<UserData>) => void;
  addProduct: (product: any) => void;
  addOrder: (order: any) => void;
  logout: () => void;
  isLoading: boolean;
}

const defaultUser: UserData = {
  id: '',
  name: '',
  mobile: '',
  location: '',
  craftCategory: '',
  experience: '',
  language: 'hi',
  products: [],
  orders: [],
  token: '',
};

const UserContext = createContext<UserContextType>({
  user: defaultUser,
  updateUser: () => {},
  addProduct: () => {},
  addOrder: () => {},
  logout: () => {},
  isLoading: true,
});

export function UserProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserData>(defaultUser);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadUser();
  }, []);

  const loadUser = async () => {
    try {
      const stored = await AsyncStorage.getItem('user_data');
      if (stored) {
        const parsed = JSON.parse(stored);
        setUser({ ...defaultUser, ...parsed });
      }
    } catch (e) {
      console.log('Failed to load user data');
    } finally {
      setIsLoading(false);
    }
  };

  const updateUser = useCallback(async (data: Partial<UserData>) => {
    setUser(prev => {
      const updated = { ...prev, ...data };
      AsyncStorage.setItem('user_data', JSON.stringify(updated)).catch(() => {});
      return updated;
    });
  }, []);

  const addProduct = useCallback((product: any) => {
    setUser(prev => {
      const updated = { ...prev, products: [...prev.products, product] };
      AsyncStorage.setItem('user_data', JSON.stringify(updated)).catch(() => {});
      return updated;
    });
  }, []);

  const addOrder = useCallback((order: any) => {
    setUser(prev => {
      const updated = { ...prev, orders: [...prev.orders, order] };
      AsyncStorage.setItem('user_data', JSON.stringify(updated)).catch(() => {});
      return updated;
    });
  }, []);

  const logout = useCallback(async () => {
    setUser(defaultUser);
    await AsyncStorage.removeItem('user_data');
    await AsyncStorage.removeItem('auth_token');
  }, []);

  return (
    <UserContext.Provider value={{ user, updateUser, addProduct, addOrder, logout, isLoading }}>
      {children}
    </UserContext.Provider>
  );
}

export const useUser = () => useContext(UserContext);
