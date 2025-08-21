/* eslint-disable no-console */
import {
  authorize,
  refresh,
  AuthorizeResult,
  RefreshResult,
} from 'react-native-app-auth';
import { keycloakConfig } from '../config/keycloak.config';
import { secureStorageService } from './SecureStorageService';

export class AuthService {
  private config = keycloakConfig;

  /**
   * Inicia el proceso de autenticación
   * Siguiendo la documentación: "Initiating the Auth Process"
   */
  async login(): Promise<AuthorizeResult> {
    try {
      console.log('Iniciando proceso de autenticación con Keycloak...');
      const result = await authorize(this.config);
      console.log('Autenticación exitosa:', result);

      // Almacenar tokens de forma segura
      if (result.accessToken && result.refreshToken) {
        await secureStorageService.saveTokens(
          result.accessToken,
          result.refreshToken,
          result.accessTokenExpirationDate,
        );
      }

      // Almacenar datos del usuario si están disponibles
      if (result.idToken) {
        await secureStorageService.saveUserData({ idToken: result.idToken });
      }

      return result;
    } catch (error) {
      console.error('Error en autenticación:', error);
      throw error;
    }
  }

  /**
   * Refresca el token de acceso
   */
  async refreshToken(refreshToken: string): Promise<RefreshResult> {
    try {
      console.log('Refrescando token...');
      const result = await refresh(this.config, {
        refreshToken: refreshToken,
      });
      
      // Almacenar los nuevos tokens
      if (result.accessToken) {
        await secureStorageService.saveTokens(
          result.accessToken,
          result.refreshToken || refreshToken,
          result.accessTokenExpirationDate,
        );
      }
      
      console.log('Token refrescado exitosamente');
      return result;
    } catch (error) {
      console.error('Error al refrescar token:', error);
      throw error;
    }
  }

  /**
   * Implementa logout siguiendo la documentación: "Implementing Logout Functionality"
   */
  async logout(): Promise<void> {
    try {
      console.log('Cerrando sesión...');
      // Limpiar todos los tokens y datos almacenados
      await secureStorageService.clearAll();
      console.log('Logout completado exitosamente');
    } catch (error) {
      console.error('Error en logout:', error);
      throw error;
    }
  }

  /**
   * Verifica si hay una sesión activa
   */
  async hasActiveSession(): Promise<boolean> {
    return await secureStorageService.hasStoredTokens();
  }

  /**
   * Obtiene el access token almacenado
   */
  async getStoredAccessToken(): Promise<string | null> {
    return await secureStorageService.getAccessToken();
  }

  /**
   * Obtiene la fecha de expiración del access token almacenado
   */
  async getStoredAccessTokenExpirationDate(): Promise<string | null> {
    return await secureStorageService.getAccessTokenExpirationDate();
  }

  /**
   * Obtiene el id token almacenado
   */
  async getStoredIdToken(): Promise<string | null> {
    const userData = await secureStorageService.getUserData();
    return userData?.idToken || null;
  }

  /**
   * Obtiene la configuración actual
   */
  getConfig() {
    return this.config;
  }
}

export const authService = new AuthService();
