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
  pendingUser: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<boolean>;
  register: (
    name: string,
    email: string,
    password: string,
    phone: string,
    role: UserRole
  ) => Promise<boolean>;
  verifyEmailCode: (code: string) => Promise<boolean>;
  verifyPhoneCode: (code: string) => Promise<boolean>;
  updateUser: (updates: Partial<User>) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

const STORAGE_KEY = "@studio_current_user";
const USERS_STORAGE_KEY = "@studio_users";
const PENDING_KEY = "@studio_pending_user";

const MOCK_OTP = "123456";

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [pendingUser, setPendingUser] = useState<User | null>(null);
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
        const [storedUser, storedPending] = await Promise.all([
          AsyncStorage.getItem(STORAGE_KEY),
          AsyncStorage.getItem(PENDING_KEY),
        ]);
        if (storedUser) setUser(JSON.parse(storedUser) as User);
        if (storedPending) setPendingUser(JSON.parse(storedPending) as User);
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
        (u) =>
          u.email.toLowerCase() === email.toLowerCase() &&
          u.password === password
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
      phone: string,
      role: UserRole
    ): Promise<boolean> => {
      const users = await getUsers();
      if (users.find((u) => u.email.toLowerCase() === email.toLowerCase())) {
        return false;
      }
      const COLORS = [
        "#7C5CF6",
        "#00D4FF",
        "#FF6B6B",
        "#00C48C",
        "#FFB020",
        "#FF9500",
      ];
      const newUser: User = {
        id: `user-${Date.now()}`,
        name,
        email,
        password,
        phone,
        role,
        approved: role === "client" || role === "admin" ? true : false,
        avatarColor: COLORS[Math.floor(Math.random() * COLORS.length)],
        emailVerified: false,
        phoneVerified: false,
      };
      await AsyncStorage.setItem(PENDING_KEY, JSON.stringify(newUser));
      setPendingUser(newUser);
      return true;
    },
    [getUsers]
  );

  const verifyEmailCode = useCallback(
    async (code: string): Promise<boolean> => {
      if (code !== MOCK_OTP) return false;
      if (!pendingUser) return false;
      const updated = { ...pendingUser, emailVerified: true };
      await AsyncStorage.setItem(PENDING_KEY, JSON.stringify(updated));
      setPendingUser(updated);
      return true;
    },
    [pendingUser]
  );

  const verifyPhoneCode = useCallback(
    async (code: string): Promise<boolean> => {
      if (code !== MOCK_OTP) return false;
      if (!pendingUser) return false;
      const fullyVerified = {
        ...pendingUser,
        emailVerified: true,
        phoneVerified: true,
      };
      const users = await getUsers();
      const updated = [...users, fullyVerified];
      await AsyncStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(updated));
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(fullyVerified));
      await AsyncStorage.removeItem(PENDING_KEY);
      setUser(fullyVerified);
      setPendingUser(null);
      return true;
    },
    [pendingUser, getUsers]
  );

  const updateUser = useCallback(
    async (updates: Partial<User>) => {
      if (!user) return;
      const updated = { ...user, ...updates };
      setUser(updated);
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      const users = await getUsers();
      const updatedList = users.map((u) =>
        u.id === updated.id ? updated : u
      );
      await AsyncStorage.setItem(
        USERS_STORAGE_KEY,
        JSON.stringify(updatedList)
      );
    },
    [user, getUsers]
  );

  const logout = useCallback(async () => {
    setUser(null);
    await AsyncStorage.removeItem(STORAGE_KEY);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        pendingUser,
        loading,
        login,
        register,
        verifyEmailCode,
        verifyPhoneCode,
        updateUser,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
