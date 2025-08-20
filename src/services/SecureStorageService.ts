import * as Keychain from 'react-native-keychain';

const ACCESS_TOKEN_KEY = 'access_token';
const REFRESH_TOKEN_KEY = 'refresh_token';
const USER_DATA_KEY = 'user_data';

export class SecureStorageService {
  /**
   * Almacena tokens de forma segura
   * Siguiendo la documentación: "Storing Tokens Securely"
   */
  async saveTokens(accessToken: string, refreshToken: string): Promise<void> {
    try {
      console.log('Guardando tokens de forma segura...');
      
      // Guardar access token
      await Keychain.setInternetCredentials(
        ACCESS_TOKEN_KEY,
        'access_token',
        accessToken
      );
      
      // Guardar refresh token
      await Keychain.setInternetCredentials(
        REFRESH_TOKEN_KEY,
        'refresh_token',
        refreshToken
      );
      
      console.log('Tokens guardados exitosamente');
    } catch (error) {
      console.error('Error al guardar tokens:', error);
      throw error;
    }
  }

  /**
   * Obtiene el access token almacenado
   */
  async getAccessToken(): Promise<string | null> {
    try {
      const credentials = await Keychain.getInternetCredentials(ACCESS_TOKEN_KEY);
      if (credentials && credentials.password) {
        return credentials.password;
      }
      return null;
    } catch (error) {
      console.error('Error al obtener access token:', error);
      return null;
    }
  }

  /**
   * Obtiene el refresh token almacenado
   */
  async getRefreshToken(): Promise<string | null> {
    try {
      const credentials = await Keychain.getInternetCredentials(REFRESH_TOKEN_KEY);
      if (credentials && credentials.password) {
        return credentials.password;
      }
      return null;
    } catch (error) {
      console.error('Error al obtener refresh token:', error);
      return null;
    }
  }

  /**
   * Guarda datos del usuario de forma segura
   */
  async saveUserData(userData: any): Promise<void> {
    try {
      const userDataString = JSON.stringify(userData);
      await Keychain.setInternetCredentials(
        USER_DATA_KEY,
        'user_data',
        userDataString
      );
      console.log('Datos de usuario guardados exitosamente');
    } catch (error) {
      console.error('Error al guardar datos de usuario:', error);
      throw error;
    }
  }

  /**
   * Obtiene los datos del usuario almacenados
   */
  async getUserData(): Promise<any | null> {
    try {
      const credentials = await Keychain.getInternetCredentials(USER_DATA_KEY);
      if (credentials && credentials.password) {
        return JSON.parse(credentials.password);
      }
      return null;
    } catch (error) {
      console.error('Error al obtener datos de usuario:', error);
      return null;
    }
  }

  /**
   * Limpia todos los tokens y datos almacenados
   * Siguiendo la documentación: "Implementing Logout Functionality"
   */
  async clearAll(): Promise<void> {
    try {
      console.log('Limpiando todos los datos almacenados...');
      
      try {
        await Keychain.resetGenericPassword({ service: ACCESS_TOKEN_KEY });
      } catch (e) { /* ignore if not found */ }
      
      try {
        await Keychain.resetGenericPassword({ service: REFRESH_TOKEN_KEY });
      } catch (e) { /* ignore if not found */ }
      
      try {
        await Keychain.resetGenericPassword({ service: USER_DATA_KEY });
      } catch (e) { /* ignore if not found */ }
      
      console.log('Datos limpiados exitosamente');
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
      return !!(accessToken && refreshToken);
    } catch (error) {
      console.error('Error al verificar tokens almacenados:', error);
      return false;
    }
  }
}

export const secureStorageService = new SecureStorageService();