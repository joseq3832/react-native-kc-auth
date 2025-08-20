export interface KeycloakConfig {
  issuer: string;
  clientId: string;
  redirectUrl: string;
  scopes: string[];
  serviceConfiguration?: {
    authorizationEndpoint: string;
    tokenEndpoint: string;
    revocationEndpoint: string;
    registrationEndpoint: string;
  };
}

// Configuración según la documentación
export const keycloakConfig: KeycloakConfig = {
  issuer: 'https://staging-auth.seminuevos.com/realms/develop',
  clientId: 'motor-seller',
  redirectUrl: 'org.reactjs.native.example.HolaMundoApp://oauth/callback',
  scopes: ['openid', 'profile', 'email'],
  serviceConfiguration: {
    authorizationEndpoint: 'https://staging-auth.seminuevos.com/realms/develop/protocol/openid-connect/auth',
    tokenEndpoint: 'https://staging-auth.seminuevos.com/realms/develop/protocol/openid-connect/token',
    revocationEndpoint: 'https://staging-auth.seminuevos.com/realms/develop/protocol/openid-connect/logout',
    registrationEndpoint: 'https://staging-auth.seminuevos.com/realms/develop/clients-registrations/openid-connect',
  },
};