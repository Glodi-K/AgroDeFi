import React, { createContext, useState, useContext, ReactNode, useEffect } from 'react';

// Types d'utilisateurs
export type UserType = 'agriculteur' | 'financeur' | 'admin' | 'preteur';

// Définition du type pour les données utilisateur agriculteur
export interface FarmerData {
  id?: string;
  fullName: string;
  email: string;
  phoneNumber: string;
  farmLocation: string;
  farmingActivity: string;
  farmSize: string;
  yearsOfExperience: string;
  nationalID: string;
}

// Définition du type pour les données utilisateur financeur
export interface FinanceurData {
  id?: string;
  fullName: string;
  email: string;
  phoneNumber: string;
  company: string;
  position: string;
}

// Définition du type pour les données utilisateur administrateur
export interface AdminData {
  id?: string;
  fullName: string;
  email: string;
  phoneNumber: string;
  role: string;
  accessLevel: string;
}

// Définition du type pour les données utilisateur prêteur
export interface PreteurData {
  id?: string;
  fullName: string;
  email: string;
  phoneNumber: string;
  institution: string;
  position: string;
  loanCapacity: string;
}

// Type union pour tous les types d'utilisateurs
export type UserData = FarmerData | FinanceurData | AdminData | PreteurData;

// Interface pour le contexte
interface UserContextType {
  userData: UserData | null;
  setUserData: (data: UserData) => void;
  isAuthenticated: boolean;
  setIsAuthenticated: (value: boolean) => void;
  userType: UserType;
  setUserType: (type: UserType) => void;
  userId: string | null;
  setUserId: (id: string | null) => void;
  logout: () => void;
}

// Création du contexte avec une valeur par défaut
const UserContext = createContext<UserContextType | undefined>(undefined);

// Hook personnalisé pour utiliser le contexte
export const useUser = () => {
  const context = useContext(UserContext);
  if (context === undefined) {
    throw new Error('useUser must be used within a UserProvider');
  }
  return context;
};

// Props pour le provider
interface UserProviderProps {
  children: ReactNode;
}

// Provider component
export const UserProvider: React.FC<UserProviderProps> = ({ children }) => {
  const [userData, setUserData] = useState<UserData | null>(() => {
    const savedUserData = localStorage.getItem('userData');
    return savedUserData ? JSON.parse(savedUserData) : null;
  });
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    return localStorage.getItem('token') !== null;
  });
  const [userType, setUserType] = useState<UserType>(() => {
    return (localStorage.getItem('userType') as UserType) || 'agriculteur';
  });
  const [userId, setUserId] = useState<string | null>(() => {
    return localStorage.getItem('userId');
  });
  
  // Vérifier périodiquement si le token est toujours valide
  useEffect(() => {
    const checkTokenValidity = () => {
      const token = localStorage.getItem('token');
      if (token) {
        try {
          // Décoder le token JWT pour vérifier l'expiration
          const payload = JSON.parse(atob(token.split('.')[1]));
          const currentTime = Date.now() / 1000;
          
          if (payload.exp < currentTime) {
            // Token expiré, déconnecter l'utilisateur
            logout();
          }
        } catch (error) {
          // Token invalide, déconnecter l'utilisateur
          logout();
        }
      }
    };
    
    // Vérifier immédiatement
    checkTokenValidity();
    
    // Vérifier toutes les 5 minutes
    const interval = setInterval(checkTokenValidity, 5 * 60 * 1000);
    
    return () => clearInterval(interval);
  }, []);

  const logout = () => {
    setUserData(null);
    setIsAuthenticated(false);
    setUserId(null);
    localStorage.removeItem('token');
    localStorage.removeItem('userType');
    localStorage.removeItem('userId');
    localStorage.removeItem('userData');
  };
  
  const setUserDataWithPersistence = (data: UserData) => {
    setUserData(data);
    localStorage.setItem('userData', JSON.stringify(data));
  };

  const setUserTypeWithPersistence = (type: UserType) => {
    setUserType(type);
    localStorage.setItem('userType', type);
  };

  const setIsAuthenticatedWithPersistence = (value: boolean) => {
    setIsAuthenticated(value);
    if (!value) {
      localStorage.removeItem('token');
      localStorage.removeItem('userType');
      localStorage.removeItem('userId');
      localStorage.removeItem('userData');
    }
  };

  const setUserIdWithPersistence = (id: string | null) => {
    setUserId(id);
    if (id) {
      localStorage.setItem('userId', id);
    } else {
      localStorage.removeItem('userId');
    }
  };

  return (
    <UserContext.Provider value={{ 
      userData, 
      setUserData: setUserDataWithPersistence, 
      isAuthenticated, 
      setIsAuthenticated: setIsAuthenticatedWithPersistence, 
      userType, 
      setUserType: setUserTypeWithPersistence,
      userId,
      setUserId: setUserIdWithPersistence,
      logout 
    }}>
      {children}
    </UserContext.Provider>
  );
};