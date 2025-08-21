/* eslint-disable react-native/no-color-literals */
import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { Clipboard } from 'react-native';
import { useAuth } from '../context/AuthContext';
import { useTokenData } from '../hooks/useTokenData';

export const AppContent: React.FC = () => {
  const {
    isAuthenticated,
    accessToken,
    login,
    logout,
    loading,
  } = useAuth();
  const { userInfo, roles, session } = useTokenData();

  // Función para copiar token
  const copyToken = () => {
    if (accessToken) {
      Clipboard.setString(accessToken);
      Alert.alert('Token copiado', 'El token ha sido copiado al portapapeles');
    }
  };





  const handleLogin = async () => {
    try {
      await login();
    } catch (error) {
      Alert.alert(
        'Error de Autenticación',
        'No se pudo completar el proceso de autenticación. Por favor, inténtalo de nuevo.',
      );
    }
  };

  const handleLogout = async () => {
    try {
      await logout();
    } catch (error) {
      Alert.alert(
        'Error',
        'No se pudo cerrar la sesión. Por favor, inténtalo de nuevo.',
      );
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size='large' color='#007AFF' />
        <Text style={styles.loadingText}>Cargando...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>¡Hola Mundo!</Text>
      <Text style={styles.subtitle}>Aplicación React Native con Keycloak</Text>

      {!isAuthenticated ? (
        <View style={styles.loginSection}>
          <Text style={styles.description}>
            Presiona el botón para iniciar sesión con Keycloak
          </Text>
          <TouchableOpacity style={styles.loginButton} onPress={handleLogin}>
            <Text style={styles.loginButtonText}>Iniciar Sesión</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <View style={styles.userSection}>
          <Text style={styles.welcomeText}>¡Bienvenido!</Text>
          {userInfo && (
            <View style={styles.userCard}>
              <Text style={styles.userCardTitle}>Información del Usuario</Text>
              <Text style={styles.userInfoText}>ID: {userInfo.id}</Text>
              <Text style={styles.userInfoText}>Nombre: {userInfo.name}</Text>
              <Text style={styles.userInfoText}>Email: {userInfo.email}</Text>
              <Text style={styles.userInfoText}>
                Usuario: {userInfo.username}
              </Text>
              <Text style={styles.userInfoText}>
                Email Verificado: {userInfo.emailVerified ? 'Sí' : 'No'}
              </Text>
            </View>
          )}

          {roles && (
            <View style={styles.userCard}>
              <Text style={styles.userCardTitle}>Roles y Permisos</Text>
              <Text style={styles.userInfoText}>
                Roles: {roles.realmRoles.join(', ')}
              </Text>
              <Text style={styles.userInfoText}>
                Admin: {roles.isAdmin ? 'Sí' : 'No'}
              </Text>
              <Text style={styles.userInfoText}>
                Dealer: {roles.isDealer ? 'Sí' : 'No'}
              </Text>
            </View>
          )}

          {session && (
            <View style={styles.userCard}>
              <Text style={styles.userCardTitle}>Información de Sesión</Text>
              <Text style={styles.userInfoText}>
                Expira: {session.expiresAt.toLocaleString()}
              </Text>
              <Text style={styles.userInfoText}>
                Tiempo restante: {Math.floor(session.timeUntilExpiry / 60)} min
              </Text>
              <Text style={styles.userInfoText}>
                Estado: {session.isExpired ? 'Expirada' : 'Activa'}
              </Text>
            </View>
          )}

          {accessToken && (
            <View style={styles.tokenSection}>
              <View style={styles.tokenHeader}>
                <Text style={styles.tokenLabel}>Token de Acceso:</Text>
                <View style={styles.tokenActions}>
                  <TouchableOpacity
                    style={styles.copyButton}
                    onPress={copyToken}
                  >
                    <Text style={styles.copyButtonText}>Copiar</Text>
                  </TouchableOpacity>
                </View>
              </View>
              <Text
                style={styles.tokenText}
                numberOfLines={3}
                ellipsizeMode='middle'
              >
                {accessToken}
              </Text>
            </View>
          )}


          <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
            <Text style={styles.logoutButtonText}>Cerrar Sesión</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
    flex: 1,
    justifyContent: 'center',
    padding: 20,
  },
  copyButton: {
    backgroundColor: '#007AFF',
    borderRadius: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  copyButtonText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600',
  },
  description: {
    color: '#666',
    fontSize: 16,
    lineHeight: 22,
    marginBottom: 30,
    textAlign: 'center',
  },
  loadingContainer: {
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
    flex: 1,
    justifyContent: 'center',
  },
  loadingText: {
    color: '#666',
    fontSize: 16,
    marginTop: 10,
  },
  loginButton: {
    backgroundColor: '#007AFF',
    borderRadius: 8,
    elevation: 2,
    paddingHorizontal: 30,
    paddingVertical: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  loginButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  loginSection: {
    alignItems: 'center',
  },
  logoutButton: {
    backgroundColor: '#FF3B30',
    borderRadius: 8,
    elevation: 2,
    paddingHorizontal: 30,
    paddingVertical: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  logoutButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },


  subtitle: {
    color: '#666',
    fontSize: 16,
    marginBottom: 40,
    textAlign: 'center',
  },
  title: {
    color: '#333',
    fontSize: 32,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  tokenActions: {
    flexDirection: 'row',
  },
  tokenHeader: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
    width: '100%',
  },
  tokenLabel: {
    color: '#333',
    fontSize: 14,
    fontWeight: 'bold',
  },
  tokenSection: {
    marginTop: 10,
  },

  tokenText: {
    backgroundColor: '#f8f8f8',
    borderRadius: 4,
    color: '#666',
    fontFamily: 'monospace',
    fontSize: 12,
    padding: 8,
  },
  userCard: {
    backgroundColor: 'white',
    borderRadius: 8,
    elevation: 1,
    marginBottom: 15,
    padding: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    width: '100%',
  },
  userCardTitle: {
    color: '#007AFF',
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  userInfoText: {
    color: '#333',
    fontSize: 14,
    marginBottom: 5,
  },
  userSection: {
    alignItems: 'center',
  },

  welcomeText: {
    color: '#007AFF',
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 20,
  },
});
