import { create } from 'zustand';
import { createMMKV } from 'react-native-mmkv';

const storage = createMMKV({ id: 'sembi-auth' });
const AUTH_KEY = 'auth';

interface AuthState {
    accessToken: string | null;
    user: { id: string; name: string; email?: string; mobile?: string; role: string } | null;
    isAuthenticated: boolean;
    _hydrated: boolean;
    login: (token: string, user: AuthState['user']) => void;
    logout: () => void;
    setUser: (user: AuthState['user']) => void;
    hydrate: () => void;
}

function loadStoredAuth(): Partial<AuthState> | null {
    try {
        const raw = storage.getString(AUTH_KEY);
        if (!raw) return null;
        const parsed = JSON.parse(raw);
        if (parsed?.accessToken && parsed?.user) {
            return {
                accessToken: parsed.accessToken,
                user: parsed.user,
                isAuthenticated: true,
            };
        }
    } catch {
        // ignore
    }
    return null;
}

function saveAuth(token: string | null, user: AuthState['user']) {
    if (token && user) {
        storage.set(AUTH_KEY, JSON.stringify({ accessToken: token, user }));
    } else {
        storage.delete(AUTH_KEY);
    }
}

export const useAuthStore = create<AuthState>((set) => ({
    accessToken: null,
    user: null,
    isAuthenticated: false,
    _hydrated: false,
    login: (token, user) => {
        saveAuth(token, user);
        set({ accessToken: token, user, isAuthenticated: true });
    },
    logout: () => {
        saveAuth(null, null);
        set({ accessToken: null, user: null, isAuthenticated: false });
    },
    setUser: (user) => set({ user }),
    hydrate: () => {
        const stored = loadStoredAuth();
        if (stored) {
            set({ ...stored, _hydrated: true });
        } else {
            set({ _hydrated: true });
        }
    },
}));
