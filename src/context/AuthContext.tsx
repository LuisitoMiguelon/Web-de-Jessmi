import React, { createContext, useContext, useEffect, useState } from 'react';
import { apiRequest, getToken, setToken } from '../api/httpClient';
import { resolveServerUrl } from '../api/serverResolver';
import type { RolUsuario, Usuario } from '../types';

interface AuthContextValue {
  user: Usuario | null;
  activeRole: RolUsuario;
  isAuthenticated: boolean;
  login: (username: string, password: string) => Promise<Usuario>;
  logout: () => void;
  setActiveRole: (rol: RolUsuario) => void;
  switchMode: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);
const USER_KEY = 'jessmi_user';
const MODE_KEY = 'jessmi_active_role';

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<Usuario | null>(() => {
    const raw = sessionStorage.getItem(USER_KEY);
    if (!raw || !getToken()) return null;
    try {
      return JSON.parse(raw) as Usuario;
    } catch {
      return null;
    }
  });

  const [activeRole, setActiveRoleState] = useState<RolUsuario>(() => {
    const saved = sessionStorage.getItem(MODE_KEY) as RolUsuario | null;
    if (saved === 'ADMIN' || saved === 'VENDEDOR') return saved;
    return user?.rol || 'VENDEDOR';
  });

  const logout = () => {
    setToken(null);
    sessionStorage.removeItem(USER_KEY);
    sessionStorage.removeItem(MODE_KEY);
    setUser(null);
  };

  useEffect(() => {
    resolveServerUrl().catch(() => undefined);
    const onUnauth = () => logout();
    window.addEventListener('jessmi:unauthorized', onUnauth);
    return () => window.removeEventListener('jessmi:unauthorized', onUnauth);
  }, []);

  const setActiveRole = (rol: RolUsuario) => {
    setActiveRoleState(rol);
    sessionStorage.setItem(MODE_KEY, rol);
  };

  const login = async (username: string, password: string): Promise<Usuario> => {
    await resolveServerUrl(true);
    const res = await apiRequest<{ token: string; usuario: Usuario }>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ username: username.trim(), password }),
    });
    setToken(res.token);
    sessionStorage.setItem(USER_KEY, JSON.stringify(res.usuario));
    setUser(res.usuario);
    setActiveRole(res.usuario.rol);
    return res.usuario;
  };

  const switchMode = () => {
    if (user?.rol !== 'ADMIN') return;
    setActiveRole(activeRole === 'ADMIN' ? 'VENDEDOR' : 'ADMIN');
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        activeRole: user?.rol === 'ADMIN' ? activeRole : 'VENDEDOR',
        isAuthenticated: Boolean(user && getToken()),
        login,
        logout,
        setActiveRole,
        switchMode,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
