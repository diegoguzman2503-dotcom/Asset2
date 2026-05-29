import { Feather } from "@expo/vector-icons";
import { router } from "expo-router";
import React, { useMemo, useState } from "react";
import {
  FlatList,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { BookingCard } from "@/components/BookingCard";
import { useApp } from "@/context/AppContext";
import { useAuth } from "@/context/AuthContext";
import { useColors } from "@/hooks/useColors";
import type { Booking } from "@/data/seed";

type Filter = "upcoming" | "past" | "all";

export default function BookingsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const { bookings, updateBookingStatus } = useApp();

  const [filter, setFilter] = useState<Filter>("upcoming");

  const s = styles(colors);

  const myBookings = useMemo(() => {
    if (!user) return [] as Booking[];
    if (user.role === "client") {
      return bookings.filter((b) => b.clientId === user.id);
    }
    if (user.role === "producer" || user.role === "photographer") {
      return bookings.filter((b) => b.talentId === user.id);
    }
    return bookings;
  }, [bookings, user]);

  const filtered = useMemo(() => {
    const today = new Date().toISOString().split("T")[0] as string;
    return myBookings
      .filter((b) => {
        if (filter === "upcoming") return b.date >= today && b.status !== "cancelled";
        if (filter === "past") return b.date < today || b.status === "cancelled";
        return true;
      })
      .sort((a, b) =>
        filter === "past"
          ? b.date.localeCompare(a.date)
          : a.date.localeCompare(b.date)
      );
  }, [myBookings, filter]);

  const counts = useMemo(() => {
    const today = new Date().toISOString().split("T")[0] as string;
    return {
      upcoming: myBookings.filter(
        (b) => b.date >= today && b.status !== "cancelled"
      ).length,
      past: myBookings.filter(
        (b) => b.date < today || b.status === "cancelled"
      ).length,
      all: myBookings.length,
    };
  }, [myBookings]);

  const isAdmin = user?.role === "admin";
  const topPad = insets.top + (Platform.OS === "web" ? 67 : 16);

  return (
    <View style={[s.root, { backgroundColor: colors.background }]}>
      <View style={[s.header, { paddingTop: topPad }]}>
        <Text style={s.title}>{isAdmin ? "All Bookings" : "My Bookings"}</Text>

        <View style={s.filterRow}>
          {(["upcoming", "past", "all"] as Filter[]).map((f) => (
            <TouchableOpacity
              key={f}
              style={[s.filterBtn, filter === f && { backgroundColor: colors.primary }]}
              onPress={() => setFilter(f)}
              activeOpacity={0.8}
            >
              <Text style={[s.filterBtnText, filter === f && { color: "#fff" }]}>
                {f.charAt(0).toUpperCase() + f.slice(1)}{" "}
                <Text style={[s.filterCount, filter === f && { color: "rgba(255,255,255,0.7)" }]}>
                  {counts[f]}
                </Text>
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <BookingCard
            booking={item}
            showClient={isAdmin || user?.role === "producer" || user?.role === "photographer"}
            onPress={
              isAdmin
                ? () => {
                    if (item.status === "pending") {
                      updateBookingStatus(item.id, "confirmed");
                    }
                  }
                : undefined
            }
          />
        )}
        contentContainerStyle={s.list}
        showsVerticalScrollIndicator={false}
        ItemSeparatorComponent={() => <View style={{ height: 10 }} />}
        ListEmptyComponent={
          <View style={s.empty}>
            <Feather name="calendar" size={36} color={colors.mutedForeground} />
            <Text style={s.emptyTitle}>No bookings</Text>
            <Text style={s.emptySubtext}>
              {filter === "upcoming"
                ? "No upcoming sessions scheduled"
                : "No past sessions found"}
            </Text>
            {user?.role === "client" && filter === "upcoming" && (
              <TouchableOpacity
                style={[s.bookBtn, { backgroundColor: colors.primary }]}
                onPress={() => router.push("/new-booking")}
              >
                <Text style={s.bookBtnText}>Book a Session</Text>
              </TouchableOpacity>
            )}
          </View>
        }
      />
    </View>
  );
}

function styles(colors: ReturnType<typeof useColors>) {
  return StyleSheet.create({
    root: { flex: 1 },
    header: {
      paddingHorizontal: 20,
      paddingBottom: 14,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
    },
    title: {
      fontSize: 26,
      fontFamily: "Inter_700Bold",
      color: colors.foreground,
      marginBottom: 14,
    },
    filterRow: { flexDirection: "row", gap: 8 },
    filterBtn: {
      paddingHorizontal: 14,
      paddingVertical: 7,
      borderRadius: 20,
      backgroundColor: colors.secondary,
      borderWidth: 1,
      borderColor: colors.border,
    },
    filterBtnText: {
      fontSize: 12,
      fontFamily: "Inter_500Medium",
      color: colors.mutedForeground,
    },
    filterCount: {
      fontSize: 11,
      color: colors.mutedForeground,
    },
    list: { padding: 20, paddingBottom: 100 },
    empty: { alignItems: "center", paddingTop: 60, gap: 10 },
    emptyTitle: {
      fontSize: 17,
      fontFamily: "Inter_600SemiBold",
      color: colors.foreground,
    },
    emptySubtext: {
      fontSize: 13,
      color: colors.mutedForeground,
      fontFamily: "Inter_400Regular",
      textAlign: "center",
    },
    bookBtn: {
      marginTop: 8,
      paddingHorizontal: 20,
      paddingVertical: 10,
      borderRadius: 20,
    },
    bookBtnText: { fontSize: 14, fontFamily: "Inter_600SemiBold", color: "#fff" },
  });
}
