import AsyncStorage from "@react-native-async-storage/async-storage";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import {
  SEED_BOOKINGS,
  SEED_SPACES,
  SEED_USERS,
  type Booking,
  type Space,
  type User,
} from "@/data/seed";

interface AppContextValue {
  spaces: Space[];
  bookings: Booking[];
  users: User[];
  addBooking: (booking: Omit<Booking, "id" | "createdAt">) => Promise<void>;
  updateBookingStatus: (
    id: string,
    status: Booking["status"]
  ) => Promise<void>;
  isSlotAvailable: (
    spaceId: string,
    date: string,
    startHour: number,
    endHour: number,
    excludeBookingId?: string
  ) => boolean;
  isTalentAvailable: (
    talentId: string,
    date: string,
    startHour: number,
    endHour: number
  ) => boolean;
  refreshUsers: () => Promise<void>;
  approveUser: (userId: string) => Promise<void>;
}

const AppContext = createContext<AppContextValue | null>(null);

const BOOKINGS_KEY = "@studio_bookings";
const USERS_KEY = "@studio_users";

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [spaces] = useState<Space[]>(SEED_SPACES);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [users, setUsers] = useState<User[]>([]);

  const loadData = useCallback(async () => {
    const [storedBookings, storedUsers] = await Promise.all([
      AsyncStorage.getItem(BOOKINGS_KEY),
      AsyncStorage.getItem(USERS_KEY),
    ]);

    if (storedBookings) {
      setBookings(JSON.parse(storedBookings) as Booking[]);
    } else {
      setBookings(SEED_BOOKINGS);
      await AsyncStorage.setItem(BOOKINGS_KEY, JSON.stringify(SEED_BOOKINGS));
    }

    if (storedUsers) {
      setUsers(JSON.parse(storedUsers) as User[]);
    } else {
      setUsers(SEED_USERS);
      await AsyncStorage.setItem(USERS_KEY, JSON.stringify(SEED_USERS));
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const refreshUsers = useCallback(async () => {
    const stored = await AsyncStorage.getItem(USERS_KEY);
    if (stored) setUsers(JSON.parse(stored) as User[]);
  }, []);

  const isSlotAvailable = useCallback(
    (
      spaceId: string,
      date: string,
      startHour: number,
      endHour: number,
      excludeBookingId?: string
    ): boolean => {
      return !bookings.some(
        (b) =>
          b.id !== excludeBookingId &&
          b.spaceId === spaceId &&
          b.date === date &&
          b.status !== "cancelled" &&
          b.startHour < endHour &&
          b.endHour > startHour
      );
    },
    [bookings]
  );

  const isTalentAvailable = useCallback(
    (
      talentId: string,
      date: string,
      startHour: number,
      endHour: number
    ): boolean => {
      return !bookings.some(
        (b) =>
          b.talentId === talentId &&
          b.date === date &&
          b.status !== "cancelled" &&
          b.startHour < endHour &&
          b.endHour > startHour
      );
    },
    [bookings]
  );

  const addBooking = useCallback(
    async (booking: Omit<Booking, "id" | "createdAt">) => {
      const newBooking: Booking = {
        ...booking,
        id: `booking-${Date.now()}`,
        createdAt: new Date().toISOString(),
      };
      const updated = [...bookings, newBooking];
      setBookings(updated);
      await AsyncStorage.setItem(BOOKINGS_KEY, JSON.stringify(updated));
    },
    [bookings]
  );

  const updateBookingStatus = useCallback(
    async (id: string, status: Booking["status"]) => {
      const updated = bookings.map((b) => (b.id === id ? { ...b, status } : b));
      setBookings(updated);
      await AsyncStorage.setItem(BOOKINGS_KEY, JSON.stringify(updated));
    },
    [bookings]
  );

  const approveUser = useCallback(
    async (userId: string) => {
      const updated = users.map((u) =>
        u.id === userId ? { ...u, approved: true } : u
      );
      setUsers(updated);
      await AsyncStorage.setItem(USERS_KEY, JSON.stringify(updated));
    },
    [users]
  );

  return (
    <AppContext.Provider
      value={{
        spaces,
        bookings,
        users,
        addBooking,
        updateBookingStatus,
        isSlotAvailable,
        isTalentAvailable,
        refreshUsers,
        approveUser,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used within AppProvider");
  return ctx;
}
