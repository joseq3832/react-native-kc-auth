import { useMemo } from 'react';
import { jwtDecode } from 'jwt-decode';
import { useAuth } from '../context/AuthContext';

export interface TokenData {
  // Metadatos del token
  exp: number;
  iat: number;
  auth_time: number;
  jti: string;
  iss: string;
  aud: string;
  sub: string;
  typ: string;
  azp: string;
  sid: string;
  acr: string;
  scope: string;

  // Información del usuario
  email_verified: boolean;
  name: string;
  preferred_username: string;
  given_name: string;
  family_name: string;
  email: string;

  // Permisos y roles
  'allowed-origins': string[];
  realm_access: {
    roles: string[];
  };
  resource_access: {
    [key: string]: {
      roles: string[];
    };
  };
}

export interface UseTokenDataReturn {
  tokenData: TokenData | null;
  userInfo: {
    id: string;
    name: string;
    email: string;
    firstName: string;
    lastName: string;
    username: string;
    emailVerified: boolean;
  } | null;
  roles: {
    realmRoles: string[];
    resourceRoles: { [resource: string]: { roles: string[] } };
    hasRole: (role: string, resource?: string) => boolean;
    isAdmin: boolean;
    isDealer: boolean;
    isUser: boolean;
  } | null;
  session: {
    sessionId: string;
    issuedAt: Date;
    expiresAt: Date;
    authTime: Date;
    isExpired: boolean;
    timeUntilExpiry: number;
  } | null;
  permissions: {
    canManageAccount: boolean;
    canViewProfile: boolean;
    canManageAccountLinks: boolean;
  } | null;
}

export const useTokenData = (): UseTokenDataReturn => {
  const { accessToken } = useAuth();

  const tokenData = useMemo(() => {
    if (!accessToken) return null;

    try {
      return jwtDecode<TokenData>(accessToken);
    } catch (error) {
      return null;
    }
  }, [accessToken]);

  const userInfo = useMemo(() => {
    if (!tokenData) return null;

    return {
      id: tokenData.sub,
      name: tokenData.name,
      email: tokenData.email,
      firstName: tokenData.given_name,
      lastName: tokenData.family_name,
      username: tokenData.preferred_username,
      emailVerified: tokenData.email_verified,
    };
  }, [tokenData]);

  const roles = useMemo(() => {
    if (!tokenData) return null;

    const realmRoles = tokenData.realm_access?.roles || [];
    const resourceRoles = tokenData.resource_access || {};

    const hasRole = (role: string, resource?: string): boolean => {
      if (resource) {
        return resourceRoles[resource]?.roles?.includes(role) || false;
      }
      return realmRoles.includes(role);
    };

    return {
      realmRoles,
      resourceRoles,
      hasRole,
      isAdmin: hasRole('admin'),
      isDealer: hasRole('dealer'),
      isUser: hasRole('user'),
    };
  }, [tokenData]);

  const session = useMemo(() => {
    if (!tokenData) return null;

    const now = Math.floor(Date.now() / 1000);
    const issuedAt = new Date(tokenData.iat * 1000);
    const expiresAt = new Date(tokenData.exp * 1000);
    const authTime = new Date(tokenData.auth_time * 1000);

    return {
      sessionId: tokenData.sid,
      issuedAt,
      expiresAt,
      authTime,
      isExpired: now >= tokenData.exp,
      timeUntilExpiry: Math.max(0, tokenData.exp - now),
    };
  }, [tokenData]);

  const permissions = useMemo(() => {
    if (!tokenData || !roles) return null;

    return {
      canManageAccount: roles.hasRole('manage-account', 'account'),
      canViewProfile: roles.hasRole('view-profile', 'account'),
      canManageAccountLinks: roles.hasRole('manage-account-links', 'account'),
    };
  }, [tokenData, roles]);

  return {
    tokenData,
    userInfo,
    roles,
    session,
    permissions,
  };
};
