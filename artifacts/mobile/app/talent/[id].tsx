import { Feather } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import React, { useMemo } from "react";
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useApp } from "@/context/AppContext";
import { useAuth } from "@/context/AuthContext";
import { useColors } from "@/hooks/useColors";

export default function TalentDetailScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { users, bookings, spaces } = useApp();
  const { user: currentUser } = useAuth();

  const talent = useMemo(() => users.find((u) => u.id === id), [users, id]);

  const upcomingSessions = useMemo(() => {
    const today = new Date().toISOString().split("T")[0] as string;
    return bookings
      .filter(
        (b) =>
          b.talentId === id &&
          b.date >= today &&
          b.status !== "cancelled"
      )
      .sort((a, b) => a.date.localeCompare(b.date))
      .slice(0, 5);
  }, [bookings, id]);

  if (!talent) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.background, alignItems: "center", justifyContent: "center" }}>
        <Text style={{ color: colors.foreground }}>Profile not found</Text>
      </View>
    );
  }

  const roleColor = talent.avatarColor ?? colors.primary;
  const s = styles(colors);

  return (
    <View style={[s.root, { backgroundColor: colors.background }]}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={[s.heroSection, { paddingTop: insets.top + 12 }]}>
          <TouchableOpacity style={s.backBtn} onPress={() => router.back()}>
            <Feather name="arrow-left" size={20} color={colors.foreground} />
          </TouchableOpacity>

          <View
            style={[s.avatar, { backgroundColor: roleColor }]}
          >
            <Text style={s.avatarText}>{talent.name.charAt(0).toUpperCase()}</Text>
          </View>

          <Text style={s.name}>{talent.name}</Text>
          <View style={s.roleRow}>
            <Feather
              name={talent.role === "producer" ? "headphones" : "camera"}
              size={12}
              color={roleColor}
            />
            <Text style={[s.roleText, { color: roleColor }]}>
              {talent.role === "producer"
                ? "In-House Producer"
                : "Photographer / Film Maker"}
            </Text>
          </View>

          {talent.approved && (
            <View style={[s.verifiedBadge, { backgroundColor: `${colors.success}15` }]}>
              <Feather name="check-circle" size={12} color={colors.success} />
              <Text style={[s.verifiedText, { color: colors.success }]}>
                Verified Professional
              </Text>
            </View>
          )}
        </View>

        <View style={s.rateSection}>
          <Text style={[s.rate, { color: roleColor }]}>${talent.hourlyRate}</Text>
          <Text style={[s.rateUnit, { color: colors.mutedForeground }]}>/hour</Text>
        </View>

        <View style={s.content}>
          {talent.bio && (
            <>
              <Text style={s.sectionTitle}>About</Text>
              <Text style={[s.bio, { color: colors.mutedForeground }]}>{talent.bio}</Text>
            </>
          )}

          {talent.specialties && talent.specialties.length > 0 && (
            <>
              <Text style={s.sectionTitle}>Specialties</Text>
              <View style={s.tags}>
                {talent.specialties.map((sp) => (
                  <View
                    key={sp}
                    style={[
                      s.tag,
                      {
                        backgroundColor: `${roleColor}12`,
                        borderColor: `${roleColor}25`,
                      },
                    ]}
                  >
                    <Text style={[s.tagText, { color: roleColor }]}>{sp}</Text>
                  </View>
                ))}
              </View>
            </>
          )}

          {upcomingSessions.length > 0 && (
            <>
              <Text style={s.sectionTitle}>Schedule</Text>
              <View style={s.schedule}>
                {upcomingSessions.map((b) => {
                  const space = spaces.find((sp) => sp.id === b.spaceId);
                  const dateObj = new Date(b.date + "T00:00:00");
                  return (
                    <View
                      key={b.id}
                      style={[
                        s.scheduleRow,
                        {
                          backgroundColor: colors.card,
                          borderColor: colors.border,
                        },
                      ]}
                    >
                      <View
                        style={[s.scheduleDot, { backgroundColor: space?.accentColor ?? colors.primary }]}
                      />
                      <View>
                        <Text style={[s.scheduleDate, { color: colors.foreground }]}>
                          {dateObj.toLocaleDateString("en-US", {
                            weekday: "short",
                            month: "short",
                            day: "numeric",
                          })}
                        </Text>
                        <Text style={[s.scheduleTime, { color: colors.mutedForeground }]}>
                          {HOURS[b.startHour]}–{HOURS[b.endHour]} · {space?.name}
                        </Text>
                      </View>
                    </View>
                  );
                })}
              </View>
            </>
          )}
        </View>
      </ScrollView>

      {currentUser?.role === "client" && (
        <View
          style={[
            s.footer,
            {
              backgroundColor: colors.background,
              borderTopColor: colors.border,
              paddingBottom: insets.bottom + 16,
            },
          ]}
        >
          <TouchableOpacity
            style={[s.bookBtn, { backgroundColor: roleColor }]}
            onPress={() =>
              router.push({
                pathname: "/new-booking",
                params: { talentId: talent.id },
              })
            }
            activeOpacity={0.85}
          >
            <Feather name="calendar" size={17} color="#fff" />
            <Text style={s.bookBtnText}>Book with {talent.name.split(" ")[0]}</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}

const HOURS = [
  "12am","1am","2am","3am","4am","5am","6am","7am","8am","9am","10am","11am",
  "12pm","1pm","2pm","3pm","4pm","5pm","6pm","7pm","8pm","9pm","10pm","11pm",
];

function styles(colors: ReturnType<typeof useColors>) {
  return StyleSheet.create({
    root: { flex: 1 },
    heroSection: {
      alignItems: "center",
      paddingHorizontal: 20,
      paddingBottom: 20,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
    },
    backBtn: {
      alignSelf: "flex-start",
      width: 40,
      height: 40,
      borderRadius: 10,
      backgroundColor: colors.secondary,
      alignItems: "center",
      justifyContent: "center",
      marginBottom: 20,
    },
    avatar: {
      width: 80,
      height: 80,
      borderRadius: 40,
      alignItems: "center",
      justifyContent: "center",
      marginBottom: 14,
    },
    avatarText: { fontSize: 30, fontFamily: "Inter_700Bold", color: "#fff" },
    name: {
      fontSize: 22,
      fontFamily: "Inter_700Bold",
      color: colors.foreground,
      marginBottom: 6,
    },
    roleRow: { flexDirection: "row", alignItems: "center", gap: 5, marginBottom: 10 },
    roleText: { fontSize: 13, fontFamily: "Inter_500Medium" },
    verifiedBadge: {
      flexDirection: "row",
      alignItems: "center",
      gap: 5,
      paddingHorizontal: 12,
      paddingVertical: 5,
      borderRadius: 20,
    },
    verifiedText: { fontSize: 12, fontFamily: "Inter_500Medium" },
    rateSection: {
      flexDirection: "row",
      alignItems: "baseline",
      justifyContent: "center",
      gap: 3,
      paddingVertical: 16,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
    },
    rate: { fontSize: 32, fontFamily: "Inter_700Bold" },
    rateUnit: { fontSize: 16, fontFamily: "Inter_400Regular" },
    content: { padding: 20, gap: 0 },
    sectionTitle: {
      fontSize: 13,
      fontFamily: "Inter_700Bold",
      color: colors.foreground,
      textTransform: "uppercase",
      letterSpacing: 1,
      marginTop: 20,
      marginBottom: 10,
    },
    bio: {
      fontSize: 14,
      fontFamily: "Inter_400Regular",
      lineHeight: 22,
    },
    tags: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
    tag: {
      paddingHorizontal: 12,
      paddingVertical: 5,
      borderRadius: 20,
      borderWidth: 1,
    },
    tagText: { fontSize: 12, fontFamily: "Inter_500Medium" },
    schedule: { gap: 8 },
    scheduleRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: 12,
      padding: 12,
      borderRadius: 10,
      borderWidth: 1,
    },
    scheduleDot: { width: 8, height: 8, borderRadius: 4 },
    scheduleDate: { fontSize: 13, fontFamily: "Inter_600SemiBold", marginBottom: 2 },
    scheduleTime: { fontSize: 12, fontFamily: "Inter_400Regular" },
    footer: {
      paddingHorizontal: 20,
      paddingTop: 16,
      borderTopWidth: 1,
    },
    bookBtn: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 8,
      borderRadius: 14,
      height: 54,
    },
    bookBtnText: { color: "#fff", fontSize: 16, fontFamily: "Inter_700Bold" },
  });
}
