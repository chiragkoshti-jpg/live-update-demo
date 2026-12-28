import type { File } from 'expo-file-system';
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { PropsWithChildren } from 'react';

import { ApiError, normaliseServer, request, uploadFile } from './api';
import type { Session, User } from './api';
import { getItem, removeItem, setItem } from './storage';

const TOKEN_KEY = 'token';
const SERVER_KEY = 'server';
const DEFAULT_SERVER = process.env.EXPO_PUBLIC_API_URL ?? '';

type RequestOptions = { method?: string; body?: object };

type Auth = {
  ready: boolean;
  signedIn: boolean;
  server: string;
  setServer: (server: string) => void;
  login: (email: string, password: string) => Promise<void>;
  register: (form: RegisterForm) => Promise<void>;
  logout: () => Promise<void>;
  call: <T>(path: string, options?: RequestOptions) => Promise<T>;
  upload: <T>(path: string, file: File, field: string) => Promise<T>;
  // Null after a restart, until the dashboard has loaded.
  user: User | null;
  setUser: (user: User) => void;
  updateProfile: (form: ProfileForm) => Promise<User>;
};

export type RegisterForm = { name: string; email: string; password: string; password_confirmation: string };
export type ProfileForm = RegisterForm & { current_password: string };

const AuthContext = createContext<Auth | null>(null);

export function useAuth(): Auth {
  const auth = useContext(AuthContext);
  if (!auth) throw new Error('useAuth must be used inside AuthProvider');
  return auth;
}

export function AuthProvider({ children }: PropsWithChildren) {
  const [ready, setReady] = useState(false);
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [server, setServer] = useState(DEFAULT_SERVER);

  useEffect(() => {
    (async () => {
      try {
        const [savedToken, savedServer] = await Promise.all([getItem(TOKEN_KEY), getItem(SERVER_KEY)]);
        setToken(savedToken);
        if (savedServer) setServer(savedServer);
      } finally {
        setReady(true);
      }
    })();
  }, []);

  const start = useCallback(async (path: string, body: object) => {
    const target = normaliseServer(server);
    const session = await request<Session>(target, path, { method: 'POST', body });
    await Promise.all([setItem(TOKEN_KEY, session.token), setItem(SERVER_KEY, target)]);
    setServer(target);
    setUser(session.user);
    setToken(session.token);
  }, [server]);

  const forget = useCallback(async () => {
    await removeItem(TOKEN_KEY);
    setToken(null);
    setUser(null);
  }, []);

  // Signs out on this phone when the backend no longer accepts the login.
  const guard = useCallback(
    async <T,>(reply: Promise<T>) => {
      try {
        return await reply;
      } catch (error) {
        if (error instanceof ApiError && error.status === 401) await forget();
        throw error;
      }
    },
    [forget],
  );

  const call = useCallback(
    <T,>(path: string, options: RequestOptions = {}) => guard(request<T>(server, path, { ...options, token })),
    [server, token, guard],
  );

  const upload = useCallback(
    <T,>(path: string, file: File, field: string) => guard(uploadFile<T>(server, path, file, field, token)),
    [server, token, guard],
  );

  const value = useMemo<Auth>(
    () => ({
      ready,
      signedIn: token !== null,
      server,
      setServer,
      call,
      upload,
      login: (email, password) => start('/login', { email, password }),
      register: (form) => start('/register', form),
      logout: async () => {
        // Sign out on this phone even when the backend cannot be reached.
        await call('/logout', { method: 'POST' }).catch(() => undefined);
        await forget();
      },
      user,
      setUser,
      updateProfile: async (form) => {
        const { user } = await call<{ user: User }>('/profile', { method: 'PUT', body: form });
        setUser(user);
        return user;
      },
    }),
    [ready, token, server, user, call, upload, start, forget],
  );

  return <AuthContext value={value}>{children}</AuthContext>;
}
