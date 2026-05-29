import { Feather } from "@expo/vector-icons";
import { router } from "expo-router";
import React, { useMemo } from "react";
import {
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { BookingCard } from "@/components/BookingCard";
import { StatCard } from "@/components/StatCard";
import { useApp } from "@/context/AppContext";
import { useAuth } from "@/context/AuthContext";
import { useColors } from "@/hooks/useColors";

export default function HomeScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const { bookings, spaces, users } = useApp();

  const s = styles(colors);

  const myBookings = useMemo(() => {
    if (!user) return [];
    if (user.role === "client") {
      return bookings
        .filter((b) => b.clientId === user.id && b.status !== "cancelled")
        .sort((a, b) => a.date.localeCompare(b.date));
    }
    if (user.role === "producer" || user.role === "photographer") {
      return bookings
        .filter((b) => b.talentId === user.id && b.status !== "cancelled")
        .sort((a, b) => a.date.localeCompare(b.date));
    }
    return [];
  }, [bookings, user]);

  const upcomingBookings = useMemo(() => {
    const today = new Date().toISOString().split("T")[0] as string;
    return myBookings.filter((b) => b.date >= today).slice(0, 3);
  }, [myBookings]);

  const totalRevenue = useMemo(() => {
    return bookings
      .filter((b) => b.status === "confirmed")
      .reduce((sum, b) => sum + b.totalAmount, 0);
  }, [bookings]);

  const pendingCount = useMemo(
    () => bookings.filter((b) => b.status === "pending").length,
    [bookings]
  );

  if (!user) return null;

  function renderClientHome() {
    const today = new Date().toISOString().split("T")[0] as string;
    const nextSession = upcomingBookings[0];

    return (
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={[
          s.scroll,
          {
            paddingTop: insets.top + (Platform_OS_web ? 67 : 16),
            paddingBottom: insets.bottom + 100,
          },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <View style={s.headerRow}>
          <View>
            <Text style={s.greeting}>
              Good {getGreeting()},
            </Text>
            <Text style={s.userName}>{user!.name.split(" ")[0]}</Text>
          </View>
          <TouchableOpacity
            style={[s.avatarBtn, { backgroundColor: user!.avatarColor ?? colors.primary }]}
            onPress={() => router.push("/(tabs)/profile")}
          >
            <Text style={s.avatarText}>{user!.name.charAt(0).toUpperCase()}</Text>
          </TouchableOpacity>
        </View>

        {nextSession ? (
          <View style={[s.nextSessionCard, { backgroundColor: colors.primary }]}>
            <View>
              <Text style={s.nextSessionLabel}>Next Session</Text>
              <Text style={s.nextSessionSpace}>
                {spaces.find((sp) => sp.id === nextSession.spaceId)?.name}
              </Text>
              <Text style={s.nextSessionDate}>
                {formatDate(nextSession.date)} · {HOURS[nextSession.startHour]}–{HOURS[nextSession.endHour]}
              </Text>
            </View>
            <Feather name="arrow-right-circle" size={28} color="rgba(255,255,255,0.8)" />
          </View>
        ) : (
          <TouchableOpacity
            style={[s.bookCta, { backgroundColor: colors.card, borderColor: colors.border }]}
            onPress={() => router.push("/new-booking")}
            activeOpacity={0.85}
          >
            <View style={[s.bookCtaIcon, { backgroundColor: `${colors.primary}15` }]}>
              <Feather name="plus" size={24} color={colors.primary} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[s.bookCtaTitle, { color: colors.foreground }]}>Book a Session</Text>
              <Text style={[s.bookCtaDesc, { color: colors.mutedForeground }]}>
                Browse spaces & talent availability
              </Text>
            </View>
            <Feather name="chevron-right" size={18} color={colors.mutedForeground} />
          </TouchableOpacity>
        )}

        <Text style={s.sectionTitle}>Your Sessions</Text>
        {upcomingBookings.length === 0 ? (
          <View style={s.emptyState}>
            <Feather name="calendar" size={32} color={colors.mutedForeground} />
            <Text style={s.emptyText}>No upcoming sessions</Text>
            <Text style={s.emptySubtext}>Book your first studio session below</Text>
            <TouchableOpacity
              style={[s.emptyBtn, { backgroundColor: colors.primary }]}
              onPress={() => router.push("/new-booking")}
            >
              <Text style={s.emptyBtnText}>Book Now</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={s.bookingsList}>
            {upcomingBookings.map((b) => (
              <BookingCard key={b.id} booking={b} />
            ))}
          </View>
        )}

        <TouchableOpacity
          style={[s.quickBookBtn, { backgroundColor: colors.primary }]}
          onPress={() => router.push("/new-booking")}
          activeOpacity={0.85}
        >
          <Feather name="plus" size={18} color="#fff" />
          <Text style={s.quickBookBtnText}>New Booking</Text>
        </TouchableOpacity>
      </ScrollView>
    );
  }

  function renderProducerHome() {
    const today = new Date().toISOString().split("T")[0] as string;
    const upcomingSessions = bookings
      .filter(
        (b) =>
          b.talentId === user!.id &&
          b.date >= today &&
          b.status !== "cancelled"
      )
      .sort((a, b) => a.date.localeCompare(b.date));

    const totalHours = upcomingSessions.reduce(
      (s, b) => s + (b.endHour - b.startHour),
      0
    );
    const totalEarnings = upcomingSessions.reduce(
      (s, b) => s + (b.totalAmount * 0.6),
      0
    );

    return (
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={[
          s.scroll,
          {
            paddingTop: insets.top + (Platform_OS_web ? 67 : 16),
            paddingBottom: insets.bottom + 100,
          },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <View style={s.headerRow}>
          <View>
            <Text style={s.greeting}>{getGreeting()},</Text>
            <Text style={s.userName}>{user!.name.split(" ")[0]}</Text>
          </View>
          <View style={[s.roleTag, { borderColor: colors.border }]}>
            <Feather name="headphones" size={11} color={colors.mutedForeground} />
            <Text style={[s.roleTagText, { color: colors.mutedForeground }]}>Producer</Text>
          </View>
        </View>

        <View style={s.statsRow}>
          <StatCard
            label="Upcoming"
            value={String(upcomingSessions.length)}
            icon="calendar"
            color="#7C5CF6"
          />
          <StatCard
            label="Hours"
            value={String(totalHours)}
            icon="clock"
            color="#00D4FF"
          />
          <StatCard
            label="Earnings"
            value={`$${Math.round(totalEarnings).toLocaleString()}`}
            icon="dollar-sign"
            color="#00C48C"
          />
        </View>

        {!user!.approved && (
          <View style={[s.approvalBanner, { backgroundColor: `${colors.warning}15`, borderColor: `${colors.warning}30` }]}>
            <Feather name="clock" size={16} color={colors.warning} />
            <Text style={[s.approvalBannerText, { color: colors.warning }]}>
              Your account is pending admin approval. You won't appear in talent
              searches until approved.
            </Text>
          </View>
        )}

        <Text style={s.sectionTitle}>Upcoming Sessions</Text>
        {upcomingSessions.length === 0 ? (
          <View style={s.emptyState}>
            <Feather name="headphones" size={32} color={colors.mutedForeground} />
            <Text style={s.emptyText}>No upcoming sessions</Text>
            <Text style={s.emptySubtext}>Sessions booked with you will appear here</Text>
          </View>
        ) : (
          <View style={s.bookingsList}>
            {upcomingSessions.slice(0, 5).map((b) => (
              <BookingCard key={b.id} booking={b} showClient />
            ))}
          </View>
        )}
      </ScrollView>
    );
  }

  function renderAdminHome() {
    const confirmedRevenue = bookings
      .filter((b) => b.status === "confirmed")
      .reduce((sum, b) => sum + b.totalAmount, 0);
    const pendingApprovals = users.filter(
      (u) => (u.role === "producer" || u.role === "photographer") && !u.approved
    );
    const today = new Date().toISOString().split("T")[0] as string;
    const todayBookings = bookings.filter((b) => b.date === today && b.status !== "cancelled");
    const totalBookings = bookings.filter((b) => b.status !== "cancelled").length;

    return (
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={[
          s.scroll,
          {
            paddingTop: insets.top + (Platform_OS_web ? 67 : 16),
            paddingBottom: insets.bottom + 100,
          },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <View style={s.headerRow}>
          <View>
            <Text style={s.greeting}>Studio Overview</Text>
            <Text style={s.userName}>Admin Panel</Text>
          </View>
          <Image
            source={require("@/assets/images/icon.png")}
            style={s.adminLogo}
          />
        </View>

        <View style={s.statsRow}>
          <StatCard
            label="Revenue"
            value={`$${(confirmedRevenue / 1000).toFixed(1)}k`}
            icon="trending-up"
            color="#00C48C"
          />
          <StatCard
            label="Bookings"
            value={String(totalBookings)}
            icon="calendar"
            color="#7C5CF6"
          />
        </View>
        <View style={[s.statsRow, { marginTop: 10 }]}>
          <StatCard
            label="Today"
            value={String(todayBookings.length)}
            icon="clock"
            color="#00D4FF"
          />
          <StatCard
            label="Pending"
            value={String(pendingCount)}
            icon="alert-circle"
            color="#FFB020"
          />
        </View>

        {pendingApprovals.length > 0 && (
          <>
            <Text style={s.sectionTitle}>Pending Approvals</Text>
            <View style={s.approvalsWrap}>
              {pendingApprovals.map((u) => (
                <PendingApprovalRow key={u.id} user={u} colors={colors} />
              ))}
            </View>
          </>
        )}

        <Text style={s.sectionTitle}>Recent Bookings</Text>
        <View style={s.bookingsList}>
          {bookings
            .filter((b) => b.status !== "cancelled")
            .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
            .slice(0, 5)
            .map((b) => (
              <BookingCard key={b.id} booking={b} showClient />
            ))}
        </View>
      </ScrollView>
    );
  }

  if (user.role === "admin") return renderAdminHome();
  if (user.role === "producer" || user.role === "photographer") return renderProducerHome();
  return renderClientHome();
}

function PendingApprovalRow({
  user,
  colors,
}: {
  user: import("@/data/seed").User;
  colors: ReturnType<typeof useColors>;
}) {
  const { approveUser } = useApp();

  return (
    <View
      style={[
        paStyles.row,
        { backgroundColor: colors.card, borderColor: colors.border },
      ]}
    >
      <View
        style={[paStyles.avatar, { backgroundColor: user.avatarColor ?? colors.primary }]}
      >
        <Text style={paStyles.avatarText}>{user.name.charAt(0).toUpperCase()}</Text>
      </View>
      <View style={{ flex: 1 }}>
        <Text style={[paStyles.name, { color: colors.foreground }]}>{user.name}</Text>
        <Text style={[paStyles.role, { color: colors.mutedForeground }]}>
          {user.role === "producer" ? "Producer" : "Photographer"}
        </Text>
      </View>
      <TouchableOpacity
        style={[paStyles.approveBtn, { backgroundColor: colors.success }]}
        onPress={() => approveUser(user.id)}
        activeOpacity={0.8}
      >
        <Text style={paStyles.approveBtnText}>Approve</Text>
      </TouchableOpacity>
    </View>
  );
}

const paStyles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 8,
  },
  avatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: { fontSize: 14, fontFamily: "Inter_700Bold", color: "#fff" },
  name: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
  role: { fontSize: 12, fontFamily: "Inter_400Regular" },
  approveBtn: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  approveBtnText: { fontSize: 12, fontFamily: "Inter_600SemiBold", color: "#fff" },
});

const HOURS = [
  "12am","1am","2am","3am","4am","5am","6am","7am","8am","9am","10am","11am",
  "12pm","1pm","2pm","3pm","4pm","5pm","6pm","7pm","8pm","9pm","10pm","11pm",
];

const Platform_OS_web = false;

function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return "Good morning";
  if (h < 17) return "Good afternoon";
  return "Good evening";
}

function formatDate(dateStr: string) {
  return new Date(dateStr + "T00:00:00").toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
  });
}

function styles(colors: ReturnType<typeof useColors>) {
  return StyleSheet.create({
    scroll: { paddingHorizontal: 20, flexGrow: 1 },
    headerRow: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "flex-start",
      marginBottom: 24,
    },
    greeting: {
      fontSize: 14,
      color: colors.mutedForeground,
      fontFamily: "Inter_400Regular",
    },
    userName: {
      fontSize: 24,
      fontFamily: "Inter_700Bold",
      color: colors.foreground,
    },
    avatarBtn: {
      width: 44,
      height: 44,
      borderRadius: 22,
      alignItems: "center",
      justifyContent: "center",
    },
    avatarText: { fontSize: 16, fontFamily: "Inter_700Bold", color: "#fff" },
    adminLogo: { width: 44, height: 44, borderRadius: 10 },
    nextSessionCard: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      borderRadius: 16,
      padding: 18,
      marginBottom: 24,
    },
    nextSessionLabel: {
      fontSize: 11,
      color: "rgba(255,255,255,0.7)",
      fontFamily: "Inter_500Medium",
      textTransform: "uppercase",
      letterSpacing: 1,
      marginBottom: 4,
    },
    nextSessionSpace: {
      fontSize: 18,
      fontFamily: "Inter_700Bold",
      color: "#fff",
      marginBottom: 4,
    },
    nextSessionDate: {
      fontSize: 13,
      color: "rgba(255,255,255,0.8)",
      fontFamily: "Inter_400Regular",
    },
    bookCta: {
      flexDirection: "row",
      alignItems: "center",
      gap: 12,
      padding: 16,
      borderRadius: 14,
      borderWidth: 1,
      marginBottom: 24,
    },
    bookCtaIcon: {
      width: 48,
      height: 48,
      borderRadius: 12,
      alignItems: "center",
      justifyContent: "center",
    },
    bookCtaTitle: { fontSize: 15, fontFamily: "Inter_600SemiBold", marginBottom: 2 },
    bookCtaDesc: { fontSize: 12, fontFamily: "Inter_400Regular" },
    statsRow: { flexDirection: "row", gap: 10, marginBottom: 4 },
    sectionTitle: {
      fontSize: 16,
      fontFamily: "Inter_700Bold",
      color: colors.foreground,
      marginBottom: 14,
      marginTop: 20,
    },
    bookingsList: { gap: 10 },
    emptyState: {
      alignItems: "center",
      paddingVertical: 32,
      gap: 8,
    },
    emptyText: {
      fontSize: 16,
      fontFamily: "Inter_600SemiBold",
      color: colors.foreground,
    },
    emptySubtext: {
      fontSize: 13,
      color: colors.mutedForeground,
      fontFamily: "Inter_400Regular",
      textAlign: "center",
    },
    emptyBtn: {
      marginTop: 8,
      paddingHorizontal: 20,
      paddingVertical: 10,
      borderRadius: 20,
    },
    emptyBtnText: { fontSize: 14, fontFamily: "Inter_600SemiBold", color: "#fff" },
    quickBookBtn: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 8,
      borderRadius: 12,
      height: 50,
      marginTop: 20,
    },
    quickBookBtnText: {
      color: "#fff",
      fontSize: 15,
      fontFamily: "Inter_600SemiBold",
    },
    approvalBanner: {
      flexDirection: "row",
      alignItems: "flex-start",
      gap: 10,
      padding: 14,
      borderRadius: 12,
      borderWidth: 1,
      marginBottom: 8,
    },
    approvalBannerText: {
      flex: 1,
      fontSize: 13,
      fontFamily: "Inter_400Regular",
      lineHeight: 19,
    },
    approvalsWrap: { gap: 0 },
    roleTag: {
      flexDirection: "row",
      alignItems: "center",
      gap: 5,
      paddingHorizontal: 10,
      paddingVertical: 6,
      borderRadius: 20,
      borderWidth: 1,
    },
    roleTagText: { fontSize: 12, fontFamily: "Inter_500Medium" },
  });
}
