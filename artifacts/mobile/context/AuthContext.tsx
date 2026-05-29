import AsyncStorage from "@react-native-async-storage/async-storage";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { SEED_USERS, type User, type UserRole } from "@/data/seed";

interface AuthContextValue {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<boolean>;
  register: (
    name: string,
    email: string,
    password: string,
    role: UserRole
  ) => Promise<boolean>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

const STORAGE_KEY = "@studio_current_user";
const USERS_STORAGE_KEY = "@studio_users";

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  const getUsers = useCallback(async (): Promise<User[]> => {
    const stored = await AsyncStorage.getItem(USERS_STORAGE_KEY);
    if (stored) {
      return JSON.parse(stored) as User[];
    }
    await AsyncStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(SEED_USERS));
    return SEED_USERS;
  }, []);

  useEffect(() => {
    async function restore() {
      try {
        const stored = await AsyncStorage.getItem(STORAGE_KEY);
        if (stored) {
          setUser(JSON.parse(stored) as User);
        }
      } catch (_) {
      } finally {
        setLoading(false);
      }
    }
    restore();
  }, []);

  const login = useCallback(
    async (email: string, password: string): Promise<boolean> => {
      const users = await getUsers();
      const found = users.find(
        (u) => u.email.toLowerCase() === email.toLowerCase() && u.password === password
      );
      if (!found) return false;
      setUser(found);
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(found));
      return true;
    },
    [getUsers]
  );

  const register = useCallback(
    async (
      name: string,
      email: string,
      password: string,
      role: UserRole
    ): Promise<boolean> => {
      const users = await getUsers();
      if (users.find((u) => u.email.toLowerCase() === email.toLowerCase())) {
        return false;
      }
      const COLORS = ["#7C5CF6", "#00D4FF", "#FF6B6B", "#00C48C", "#FFB020", "#FF9500"];
      const newUser: User = {
        id: `user-${Date.now()}`,
        name,
        email,
        password,
        role,
        approved: role === "client" || role === "admin" ? true : false,
        avatarColor: COLORS[Math.floor(Math.random() * COLORS.length)],
      };
      const updated = [...users, newUser];
      await AsyncStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(updated));
      setUser(newUser);
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(newUser));
      return true;
    },
    [getUsers]
  );

  const logout = useCallback(async () => {
    setUser(null);
    await AsyncStorage.removeItem(STORAGE_KEY);
  }, []);

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
