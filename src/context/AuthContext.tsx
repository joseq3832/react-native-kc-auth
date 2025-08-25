/* eslint-disable no-console */
import React, {
  createContext,
  useContext,
  useState,
  ReactNode,
  useEffect,
  useRef,
} from 'react';
import { AuthorizeResult } from 'react-native-app-auth';
import { jwtDecode } from 'jwt-decode';
import { authService } from '../services/AuthService';
import { secureStorageService } from '../services/SecureStorageService';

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
  accessTokenExpirationDate: string | null;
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
  const [accessTokenExpirationDate, setAccessTokenExpirationDate] = useState<
    string | null
  >(null);
  const [loading, setLoading] = useState(false);
  const refreshTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isRefreshingRef = useRef(false);

  // Función para programar el refresh automático
  const scheduleTokenRefresh = (expirationDate: string) => {
    if (refreshTimeoutRef.current) {
      clearTimeout(refreshTimeoutRef.current);
      refreshTimeoutRef.current = null;
    }

    const expirationTime = new Date(expirationDate).getTime();
    const currentTime = Date.now();
    const timeUntilExpiration = expirationTime - currentTime;

    console.log(
      `Tiempo hasta expiración: ${timeUntilExpiration / 1000} segundos`,
    );

    // Refrescar 5 minutos antes de la expiración o inmediatamente si queda menos tiempo
    const fiveMinutes = 1 * 60 * 1000;
    const refreshTime =
      timeUntilExpiration <= fiveMinutes
        ? 1000 // Refrescar casi inmediatamente si queda menos de 5 minutos
        : timeUntilExpiration - fiveMinutes;

    console.log(`Token refresh programado en ${refreshTime / 1000} segundos`);

    refreshTimeoutRef.current = setTimeout(() => {
      console.log('Ejecutando refresh automático programado');
      refreshTokenAutomatically();
    }, refreshTime);
  };

  // Función para refresh automático
  const refreshTokenAutomatically = async () => {
    if (isRefreshingRef.current) {
      console.log('Ya hay un refresh en proceso, ignorando solicitud');
      return;
    }

    // Obtener el refresh token directamente del almacenamiento seguro
    const currentRefreshToken = await secureStorageService.getRefreshToken();

    if (!currentRefreshToken) {
      console.error('No hay refresh token disponible, cerrando sesión');
      logout();
      return;
    }

    try {
      isRefreshingRef.current = true;
      console.log('Refrescando token automáticamente...');

      const result = await authService.refreshToken(currentRefreshToken);
      console.log('Resultado del refresh:', result);

      // Actualizar tokens
      setAccessToken(result.accessToken);
      if (result.refreshToken) {
        setRefreshToken(result.refreshToken);
      }
      if (result.accessTokenExpirationDate) {
        setAccessTokenExpirationDate(result.accessTokenExpirationDate);

        // Programar el próximo refresh
        console.log(
          `Nueva fecha de expiración: ${result.accessTokenExpirationDate}`,
        );
        scheduleTokenRefresh(result.accessTokenExpirationDate);
      } else {
        console.warn('No se recibió fecha de expiración en el refresh');
      }

      console.log('Token refrescado automáticamente con éxito');
    } catch (error) {
      console.error('Error en refresh automático:', error);
      // Si falla el refresh, hacer logout
      logout();
    } finally {
      isRefreshingRef.current = false;
    }
  };

  const login = async () => {
    try {
      setLoading(true);
      console.log('Iniciando login desde AuthContext...');

      // Siguiendo la documentación: "Initiating the Auth Process"
      const result: AuthorizeResult = await authService.login();

      // Almacenar tokens y datos del usuario
      setAccessToken(result.accessToken);
      setRefreshToken(result.refreshToken);
      setAccessTokenExpirationDate(result.accessTokenExpirationDate);
      setIsAuthenticated(true);

      // Configurar refresh automático
      scheduleTokenRefresh(result.accessTokenExpirationDate);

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
      setAccessTokenExpirationDate(null);

      // Limpiar timeout de refresh
      if (refreshTimeoutRef.current) {
        clearTimeout(refreshTimeoutRef.current);
        refreshTimeoutRef.current = null;
      }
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
    } catch (error) {
      console.error('Error en logout:', error);
    } finally {
      // Limpiar estados siempre, independientemente de si hay error
      setIsAuthenticated(false);
      setUser(null);
      setAccessToken(null);
      setRefreshToken(null);
      setAccessTokenExpirationDate(null);

      // Limpiar timeout de refresh
      if (refreshTimeoutRef.current) {
        clearTimeout(refreshTimeoutRef.current);
        refreshTimeoutRef.current = null;
      }
      
      setLoading(false);
    }
  };

  // Cargar tokens guardados y programar refresh al iniciar
  useEffect(() => {
    const loadSavedTokens = async () => {
      try {
        const savedAccessToken = await authService.getStoredAccessToken();
        const savedRefreshToken = await secureStorageService.getRefreshToken();
        const savedExpirationDate =
          await secureStorageService.getAccessTokenExpirationDate();

        if (savedAccessToken && savedRefreshToken && savedExpirationDate) {
          setAccessToken(savedAccessToken);
          setRefreshToken(savedRefreshToken);
          setAccessTokenExpirationDate(savedExpirationDate);
          setIsAuthenticated(true);

          // Verificar si el token aún es válido
          const expirationTime = new Date(savedExpirationDate).getTime();
          const currentTime = Date.now();

          if (expirationTime > currentTime) {
            console.log('Token cargado, programando refresh automático');
            scheduleTokenRefresh(savedExpirationDate);

            // Decodificar token para obtener info del usuario
            try {
              const decodedToken = jwtDecode<any>(savedAccessToken);
              setUser({
                name: decodedToken.name,
                email: decodedToken.email,
                preferred_username: decodedToken.preferred_username,
                given_name: decodedToken.given_name,
                family_name: decodedToken.family_name,
              });
            } catch (error) {
              console.error('Error decodificando token guardado:', error);
            }
          } else {
            // Token expirado, intentar refresh inmediato
            console.log('Token expirado, intentando refresh inmediato');
            refreshTokenAutomatically();
          }
        }
      } catch (error) {
        console.error('Error cargando tokens guardados:', error);
      }
    };

    loadSavedTokens();

    // Limpiar timeout al desmontar el componente
    return () => {
      if (refreshTimeoutRef.current) {
        clearTimeout(refreshTimeoutRef.current);
      }
    };
  }, []);

  // Verificar sesión activa al inicializar
  useEffect(() => {
    const checkActiveSession = async () => {
      try {
        setLoading(true);
        const hasSession = await authService.hasActiveSession();
        if (hasSession) {
          const storedToken = await authService.getStoredAccessToken();
          if (storedToken) {
            setAccessToken(storedToken);
            setIsAuthenticated(true);

            // Intentar obtener la fecha de expiración almacenada
            const storedExpirationDate =
              await authService.getStoredAccessTokenExpirationDate();
            if (storedExpirationDate) {
              setAccessTokenExpirationDate(storedExpirationDate);
              scheduleTokenRefresh(storedExpirationDate);
            } else {
              // Si no hay fecha almacenada, intentar obtenerla del token
              try {
                const decodedToken = jwtDecode<any>(storedToken);
                if (decodedToken.exp) {
                  const expirationDate = new Date(
                    decodedToken.exp * 1000,
                  ).toISOString();
                  setAccessTokenExpirationDate(expirationDate);
                  scheduleTokenRefresh(expirationDate);
                }
              } catch (tokenError) {
                console.error(
                  'Error decodificando token para obtener expiración:',
                  tokenError,
                );
              }
            }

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
    accessTokenExpirationDate,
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
