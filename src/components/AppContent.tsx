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
import { useAuth } from '../context/AuthContext';

export const AppContent: React.FC = () => {
  const { isAuthenticated, user, login, logout, loading } = useAuth();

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
          {user && (
            <View style={styles.userInfo}>
              <Text style={styles.userInfoText}>
                Nombre:{' '}
                {user.name || user.preferred_username || 'No disponible'}
              </Text>
              {user.email && (
                <Text style={styles.userInfoText}>Email: {user.email}</Text>
              )}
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
  userInfo: {
    backgroundColor: 'white',
    borderRadius: 8,
    elevation: 1,
    marginBottom: 30,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  userInfoText: {
    color: '#333',
    fontSize: 16,
    marginBottom: 5,
  },
  userSection: {
    alignItems: 'center',
  },
  welcomeText: {
    color: '#333',
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 20,
  },
});
