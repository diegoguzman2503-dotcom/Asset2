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
  SEED_POSTS,
  SEED_SPACES,
  SEED_USERS,
  type Booking,
  type Post,
  type Space,
  type User,
} from "@/data/seed";

interface AppContextValue {
  spaces: Space[];
  bookings: Booking[];
  users: User[];
  posts: Post[];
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
  addPost: (post: Omit<Post, "id" | "createdAt" | "likes">) => Promise<void>;
  likePost: (postId: string, userId: string) => Promise<void>;
  deletePost: (postId: string) => Promise<void>;
}

const AppContext = createContext<AppContextValue | null>(null);

const BOOKINGS_KEY = "@studio_bookings";
const USERS_KEY = "@studio_users";
const POSTS_KEY = "@studio_posts";

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [spaces] = useState<Space[]>(SEED_SPACES);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [posts, setPosts] = useState<Post[]>([]);

  const loadData = useCallback(async () => {
    const [storedBookings, storedUsers, storedPosts] = await Promise.all([
      AsyncStorage.getItem(BOOKINGS_KEY),
      AsyncStorage.getItem(USERS_KEY),
      AsyncStorage.getItem(POSTS_KEY),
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

    if (storedPosts) {
      setPosts(JSON.parse(storedPosts) as Post[]);
    } else {
      setPosts(SEED_POSTS);
      await AsyncStorage.setItem(POSTS_KEY, JSON.stringify(SEED_POSTS));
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
      const updated = bookings.map((b) =>
        b.id === id ? { ...b, status } : b
      );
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

  const addPost = useCallback(
    async (post: Omit<Post, "id" | "createdAt" | "likes">) => {
      const newPost: Post = {
        ...post,
        id: `post-${Date.now()}`,
        likes: [],
        createdAt: new Date().toISOString(),
      };
      const updated = [newPost, ...posts];
      setPosts(updated);
      await AsyncStorage.setItem(POSTS_KEY, JSON.stringify(updated));
    },
    [posts]
  );

  const likePost = useCallback(
    async (postId: string, userId: string) => {
      const updated = posts.map((p) => {
        if (p.id !== postId) return p;
        const liked = p.likes.includes(userId);
        return {
          ...p,
          likes: liked
            ? p.likes.filter((id) => id !== userId)
            : [...p.likes, userId],
        };
      });
      setPosts(updated);
      await AsyncStorage.setItem(POSTS_KEY, JSON.stringify(updated));
    },
    [posts]
  );

  const deletePost = useCallback(
    async (postId: string) => {
      const updated = posts.filter((p) => p.id !== postId);
      setPosts(updated);
      await AsyncStorage.setItem(POSTS_KEY, JSON.stringify(updated));
    },
    [posts]
  );

  return (
    <AppContext.Provider
      value={{
        spaces,
        bookings,
        users,
        posts,
        addBooking,
        updateBookingStatus,
        isSlotAvailable,
        isTalentAvailable,
        refreshUsers,
        approveUser,
        addPost,
        likePost,
        deletePost,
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
