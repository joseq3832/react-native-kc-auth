/* eslint-disable no-console */
import React, { createContext, useContext, useState, ReactNode } from 'react';
import { AuthorizeResult } from 'react-native-app-auth';
import { jwtDecode } from 'jwt-decode';
import { authService } from '../services/AuthService';

interface User {
  name?: string;
  email?: string;
  preferred_username?: string;
  given_name?: string;
  family_name?: string;
  idToken?: string;
  [key: string]: any;
}

interface AuthContextType {
  isAuthenticated: boolean;
  user: User | null;
  accessToken: string | null;
  refreshToken: string | null;
  login: () => Promise<void>;
  logout: () => void;
  loading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [refreshToken, setRefreshToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const login = async () => {
    try {
      setLoading(true);
      console.log('Iniciando login desde AuthContext...');

      // Siguiendo la documentación: "Initiating the Auth Process"
      const result: AuthorizeResult = await authService.login();

      // Almacenar tokens y datos del usuario
      setAccessToken(result.accessToken);
      setRefreshToken(result.refreshToken);
      setIsAuthenticated(true);

      // Si hay información del usuario en el token, la almacenamos
      if (result.idToken) {
        try {
          // Decodificar el JWT para obtener información del usuario
          const decodedToken = jwtDecode<any>(result.idToken);
          const userData: User = {
            idToken: result.idToken,
            name: decodedToken.name,
            email: decodedToken.email,
            preferred_username: decodedToken.preferred_username,
            given_name: decodedToken.given_name,
            family_name: decodedToken.family_name,
          };
          setUser(userData);
          console.log('Información del usuario:', userData);
        } catch (decodeError) {
          console.error('Error decodificando token:', decodeError);
          const userData: User = { idToken: result.idToken };
          setUser(userData);
        }
      }

      console.log('Login completado exitosamente');
    } catch (error) {
      console.error('Error en login:', error);
      setIsAuthenticated(false);
      setUser(null);
      setAccessToken(null);
      setRefreshToken(null);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    try {
      setLoading(true);
      console.log('Cerrando sesión...');
      await authService.logout();
      setIsAuthenticated(false);
      setUser(null);
      setAccessToken(null);
      setRefreshToken(null);
    } catch (error) {
      console.error('Error en logout:', error);
    } finally {
      setLoading(false);
    }
  };

  // Verificar sesión activa al inicializar
  React.useEffect(() => {
    const checkActiveSession = async () => {
      try {
        setLoading(true);
        const hasSession = await authService.hasActiveSession();
        if (hasSession) {
          const storedToken = await authService.getStoredAccessToken();
          if (storedToken) {
            setAccessToken(storedToken);
            setIsAuthenticated(true);

            // Intentar obtener información del usuario desde el token almacenado
            try {
              const storedIdToken = await authService.getStoredIdToken();
              if (storedIdToken) {
                const decodedToken = jwtDecode<any>(storedIdToken);
                const userData: User = {
                  idToken: storedIdToken,
                  name: decodedToken.name,
                  email: decodedToken.email,
                  preferred_username: decodedToken.preferred_username,
                  given_name: decodedToken.given_name,
                  family_name: decodedToken.family_name,
                };
                setUser(userData);
              }
            } catch (userError) {
              console.error(
                'Error obteniendo información del usuario:',
                userError,
              );
            }
          }
        }
      } catch (error) {
        console.error('Error verificando sesión:', error);
      } finally {
        setLoading(false);
      }
    };

    checkActiveSession();
  }, []);

  const value: AuthContextType = {
    isAuthenticated,
    user,
    accessToken,
    refreshToken,
    login,
    logout,
    loading,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
