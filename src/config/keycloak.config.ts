import { type AuthConfiguration } from 'react-native-app-auth';

// Configuración según la documentación
export const keycloakConfig: AuthConfiguration = {
  issuer: 'https://staging-auth.seminuevos.com/realms/develop',
  clientId: 'motor-seller',
  redirectUrl: 'org.reactjs.native.example.HolaMundoApp://oauth/callback',
  scopes: ['openid', 'profile', 'email'],
  iosPrefersEphemeralSession: true,
  serviceConfiguration: {
    authorizationEndpoint:
      'https://staging-auth.seminuevos.com/realms/develop/protocol/openid-connect/auth',
    tokenEndpoint:
      'https://staging-auth.seminuevos.com/realms/develop/protocol/openid-connect/token',
    revocationEndpoint:
      'https://staging-auth.seminuevos.com/realms/develop/protocol/openid-connect/logout',
    registrationEndpoint:
      'https://staging-auth.seminuevos.com/realms/develop/clients-registrations/openid-connect',
  },
  usePKCE: true,
  // iosCustomBrowser: 'safari'
};
