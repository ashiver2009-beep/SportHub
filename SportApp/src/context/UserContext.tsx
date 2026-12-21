import React, { createContext, useState, useContext } from 'react';

type UserContextType = {
  selectedRole: string;
  setSelectedRole: (role: string) => void;
};

const UserContext = createContext<UserContextType | undefined>(undefined);

// Обязательно export function (без default)
export function UserProvider({ children }: { children: React.ReactNode }) {
  const [selectedRole, setSelectedRole] = useState('Спортсмен');

  return (
    <UserContext.Provider value={{ selectedRole, setSelectedRole }}>
      {children}
    </UserContext.Provider>
  );
}

export function useUser() {
  const context = useContext(UserContext);
  if (!context) {
    throw new Error('useUser must be used within a UserProvider');
  }
  return context;
}