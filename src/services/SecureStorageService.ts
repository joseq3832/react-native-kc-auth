/* eslint-disable no-console */
import AsyncStorage from '@react-native-async-storage/async-storage';

const ACCESS_TOKEN_KEY = 'access_token';
const REFRESH_TOKEN_KEY = 'refresh_token';
const ACCESS_TOKEN_EXPIRATION_KEY = 'access_token_expiration';
const USER_DATA_KEY = 'user_data';

export class SecureStorageService {
  /**
   * Guarda los tokens de acceso y refresh
   */
  async saveTokens(accessToken: string, refreshToken: string, accessTokenExpirationDate?: string): Promise<void> {
    try {
      console.log('Guardando tokens...');
      await AsyncStorage.setItem(ACCESS_TOKEN_KEY, accessToken);
      await AsyncStorage.setItem(REFRESH_TOKEN_KEY, refreshToken);
      
      if (accessTokenExpirationDate) {
        await AsyncStorage.setItem(ACCESS_TOKEN_EXPIRATION_KEY, accessTokenExpirationDate);
      }
      
      console.log('Tokens guardados exitosamente');
    } catch (error) {
      console.error('Error al guardar tokens:', error);
      throw error;
    }
  }

  /**
   * Obtiene el access token
   */
  async getAccessToken(): Promise<string | null> {
    try {
      const token = await AsyncStorage.getItem(ACCESS_TOKEN_KEY);
      return token && token.trim() !== '' ? token : null;
    } catch (error) {
      console.error('Error al obtener access token:', error);
      return null;
    }
  }

  /**
   * Obtiene el refresh token
   */
  async getRefreshToken(): Promise<string | null> {
    try {
      const token = await AsyncStorage.getItem(REFRESH_TOKEN_KEY);
      return token && token.trim() !== '' ? token : null;
    } catch (error) {
      console.error('Error al obtener refresh token:', error);
      return null;
    }
  }

  /**
   * Obtiene la fecha de expiración del access token
   */
  async getAccessTokenExpirationDate(): Promise<string | null> {
    try {
      const expirationDate = await AsyncStorage.getItem(ACCESS_TOKEN_EXPIRATION_KEY);
      return expirationDate && expirationDate.trim() !== '' ? expirationDate : null;
    } catch (error) {
      console.error('Error al obtener fecha de expiración del token:', error);
      return null;
    }
  }

  /**
   * Guarda datos de usuario
   */
  async saveUserData(userData: any): Promise<void> {
    try {
      console.log('Guardando datos de usuario...');
      await AsyncStorage.setItem(USER_DATA_KEY, JSON.stringify(userData));
      console.log('Datos de usuario guardados exitosamente');
    } catch (error) {
      console.error('Error al guardar datos de usuario:', error);
      throw error;
    }
  }

  /**
   * Obtiene los datos del usuario
   */
  async getUserData(): Promise<any | null> {
    try {
      const userData = await AsyncStorage.getItem(USER_DATA_KEY);
      if (userData && userData.trim() !== '') {
        return JSON.parse(userData);
      }
      return null;
    } catch (error) {
      console.error('Error al obtener datos de usuario:', error);
      return null;
    }
  }

  /**
   * Limpia todos los tokens y datos almacenados
   */
  async clearAll(): Promise<void> {
    try {
      console.log('Limpiando todos los datos almacenados...');

      await AsyncStorage.removeItem(ACCESS_TOKEN_KEY);
      await AsyncStorage.removeItem(REFRESH_TOKEN_KEY);
      await AsyncStorage.removeItem(ACCESS_TOKEN_EXPIRATION_KEY);
      await AsyncStorage.removeItem(USER_DATA_KEY);

      console.log('Todos los datos han sido eliminados exitosamente');
    } catch (error) {
      console.error('Error al limpiar datos:', error);
      throw error;
    }
  }

  /**
   * Verifica si hay tokens almacenados
   */
  async hasStoredTokens(): Promise<boolean> {
    try {
      const accessToken = await this.getAccessToken();
      const refreshToken = await this.getRefreshToken();

      const hasTokens = !!(accessToken && refreshToken);
      console.log('¿Tiene tokens almacenados?', hasTokens);

      return hasTokens;
    } catch (error) {
      console.error('Error al verificar tokens:', error);
      return false;
    }
  }
}

export const secureStorageService = new SecureStorageService();
