import { Feather } from "@expo/vector-icons";
import React, { useMemo, useState } from "react";
import {
  Platform,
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
import type { Booking } from "@/data/seed";

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MONTHS = [
  "January","February","March","April","May","June",
  "July","August","September","October","November","December",
];
const HOURS_LABELS = [
  "8am","9am","10am","11am","12pm","1pm","2pm",
  "3pm","4pm","5pm","6pm","7pm","8pm","9pm",
];
const START_HOUR = 8;

export default function CalendarScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const { bookings, spaces, users } = useApp();

  const today = new Date();
  const [selectedDate, setSelectedDate] = useState(today);
  const [viewMonth, setViewMonth] = useState(new Date(today.getFullYear(), today.getMonth(), 1));

  const s = styles(colors);

  const relevantBookings = useMemo(() => {
    if (!user) return [] as Booking[];
    if (user.role === "admin") return bookings.filter((b) => b.status !== "cancelled");
    if (user.role === "client") return bookings.filter((b) => b.clientId === user.id && b.status !== "cancelled");
    return bookings.filter((b) => b.talentId === user.id && b.status !== "cancelled");
  }, [bookings, user]);

  const selectedDateStr = selectedDate.toISOString().split("T")[0] as string;
  const dayBookings = useMemo(
    () => relevantBookings.filter((b) => b.date === selectedDateStr),
    [relevantBookings, selectedDateStr]
  );

  function getDaysInMonth(year: number, month: number) {
    return new Date(year, month + 1, 0).getDate();
  }

  function getFirstDayOfMonth(year: number, month: number) {
    return new Date(year, month, 1).getDay();
  }

  const year = viewMonth.getFullYear();
  const month = viewMonth.getMonth();
  const daysInMonth = getDaysInMonth(year, month);
  const firstDay = getFirstDayOfMonth(year, month);

  const bookingDates = useMemo(() => {
    const set = new Set<string>();
    relevantBookings.forEach((b) => set.add(b.date));
    return set;
  }, [relevantBookings]);

  function getSpaceColor(spaceId: string) {
    return spaces.find((s) => s.id === spaceId)?.accentColor ?? colors.primary;
  }

  function getClientName(clientId: string) {
    return users.find((u) => u.id === clientId)?.name ?? "Unknown";
  }

  function getTalentName(talentId?: string) {
    if (!talentId) return null;
    return users.find((u) => u.id === talentId)?.name ?? null;
  }

  const HOUR_HEIGHT = 60;
  const topPad = insets.top + (Platform.OS === "web" ? 67 : 16);

  return (
    <View style={[s.root, { backgroundColor: colors.background }]}>
      <View style={[s.header, { paddingTop: topPad }]}>
        <View style={s.monthNav}>
          <TouchableOpacity
            style={s.navBtn}
            onPress={() => setViewMonth(new Date(year, month - 1, 1))}
          >
            <Feather name="chevron-left" size={20} color={colors.foreground} />
          </TouchableOpacity>
          <Text style={s.monthTitle}>
            {MONTHS[month]} {year}
          </Text>
          <TouchableOpacity
            style={s.navBtn}
            onPress={() => setViewMonth(new Date(year, month + 1, 1))}
          >
            <Feather name="chevron-right" size={20} color={colors.foreground} />
          </TouchableOpacity>
        </View>

        <View style={s.dayLabels}>
          {DAYS.map((d) => (
            <Text key={d} style={s.dayLabel}>{d}</Text>
          ))}
        </View>

        <View style={s.calendarGrid}>
          {Array.from({ length: firstDay }).map((_, i) => (
            <View key={`empty-${i}`} style={s.dayCell} />
          ))}
          {Array.from({ length: daysInMonth }).map((_, i) => {
            const day = i + 1;
            const dateStr = `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
            const isToday =
              day === today.getDate() &&
              month === today.getMonth() &&
              year === today.getFullYear();
            const isSelected = dateStr === selectedDateStr;
            const hasBooking = bookingDates.has(dateStr);

            return (
              <TouchableOpacity
                key={day}
                style={[
                  s.dayCell,
                  isSelected && { backgroundColor: colors.primary, borderRadius: 8 },
                ]}
                onPress={() => setSelectedDate(new Date(year, month, day))}
                activeOpacity={0.7}
              >
                <Text
                  style={[
                    s.dayNum,
                    isToday && !isSelected && { color: colors.primary },
                    isSelected && { color: "#fff", fontFamily: "Inter_700Bold" },
                  ]}
                >
                  {day}
                </Text>
                {hasBooking && !isSelected && (
                  <View style={[s.dot, { backgroundColor: colors.primary }]} />
                )}
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      <View style={s.dayHeader}>
        <Text style={s.dayHeaderText}>
          {selectedDate.toLocaleDateString("en-US", {
            weekday: "long",
            month: "long",
            day: "numeric",
          })}
        </Text>
        <Text style={[s.dayHeaderCount, { color: colors.mutedForeground }]}>
          {dayBookings.length} session{dayBookings.length !== 1 ? "s" : ""}
        </Text>
      </View>

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={[s.timeline, { paddingBottom: insets.bottom + 100 }]}
        showsVerticalScrollIndicator={false}
      >
        {HOURS_LABELS.map((label, idx) => {
          const hour = START_HOUR + idx;
          const hourBookings = dayBookings.filter(
            (b) => b.startHour <= hour && b.endHour > hour
          );

          return (
            <View key={label} style={[s.hourRow, { height: HOUR_HEIGHT }]}>
              <Text style={s.hourLabel}>{label}</Text>
              <View style={s.hourLine}>
                <View
                  style={[s.line, { backgroundColor: colors.border }]}
                />
                {hourBookings.map((b, i) => {
                  const durationHours = b.endHour - b.startHour;
                  const offsetFromHour = hour - b.startHour;
                  if (offsetFromHour > 0) return null;
                  const spaceColor = getSpaceColor(b.spaceId);
                  const spaceName =
                    spaces.find((sp) => sp.id === b.spaceId)?.name ?? "";
                  const talentName = getTalentName(b.talentId);
                  const clientName =
                    user?.role !== "client" ? getClientName(b.clientId) : null;

                  return (
                    <View
                      key={b.id}
                      style={[
                        s.bookingBlock,
                        {
                          height: durationHours * HOUR_HEIGHT - 4,
                          backgroundColor: `${spaceColor}20`,
                          borderLeftColor: spaceColor,
                          top: 0,
                          left: 56 + i * 4,
                          right: 4,
                        },
                      ]}
                    >
                      <Text
                        style={[s.blockTitle, { color: spaceColor }]}
                        numberOfLines={1}
                      >
                        {spaceName}
                      </Text>
                      {clientName && (
                        <Text
                          style={[s.blockSub, { color: colors.mutedForeground }]}
                          numberOfLines={1}
                        >
                          {clientName}
                        </Text>
                      )}
                      {talentName && (
                        <Text
                          style={[s.blockSub, { color: colors.mutedForeground }]}
                          numberOfLines={1}
                        >
                          + {talentName}
                        </Text>
                      )}
                    </View>
                  );
                })}
              </View>
            </View>
          );
        })}
      </ScrollView>
    </View>
  );
}

function styles(colors: ReturnType<typeof useColors>) {
  return StyleSheet.create({
    root: { flex: 1 },
    header: {
      paddingHorizontal: 16,
      paddingBottom: 10,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
    },
    monthNav: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      marginBottom: 12,
    },
    navBtn: {
      width: 36,
      height: 36,
      borderRadius: 8,
      backgroundColor: colors.secondary,
      alignItems: "center",
      justifyContent: "center",
    },
    monthTitle: {
      fontSize: 17,
      fontFamily: "Inter_700Bold",
      color: colors.foreground,
    },
    dayLabels: {
      flexDirection: "row",
      marginBottom: 4,
    },
    dayLabel: {
      flex: 1,
      textAlign: "center",
      fontSize: 11,
      fontFamily: "Inter_500Medium",
      color: colors.mutedForeground,
      textTransform: "uppercase",
    },
    calendarGrid: {
      flexDirection: "row",
      flexWrap: "wrap",
    },
    dayCell: {
      width: `${100 / 7}%`,
      aspectRatio: 1,
      alignItems: "center",
      justifyContent: "center",
    },
    dayNum: {
      fontSize: 13,
      fontFamily: "Inter_400Regular",
      color: colors.foreground,
    },
    dot: {
      width: 4,
      height: 4,
      borderRadius: 2,
      marginTop: 2,
    },
    dayHeader: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      paddingHorizontal: 20,
      paddingVertical: 12,
    },
    dayHeaderText: {
      fontSize: 14,
      fontFamily: "Inter_600SemiBold",
      color: colors.foreground,
    },
    dayHeaderCount: {
      fontSize: 12,
      fontFamily: "Inter_400Regular",
    },
    timeline: { paddingHorizontal: 0 },
    hourRow: {
      flexDirection: "row",
      alignItems: "flex-start",
    },
    hourLabel: {
      width: 48,
      fontSize: 11,
      color: colors.mutedForeground,
      fontFamily: "Inter_400Regular",
      paddingLeft: 12,
      paddingTop: 2,
    },
    hourLine: {
      flex: 1,
      position: "relative",
    },
    line: {
      position: "absolute",
      left: 0,
      right: 0,
      top: 0,
      height: 1,
    },
    bookingBlock: {
      position: "absolute",
      borderLeftWidth: 3,
      borderRadius: 6,
      padding: 6,
      overflow: "hidden",
    },
    blockTitle: {
      fontSize: 12,
      fontFamily: "Inter_600SemiBold",
    },
    blockSub: {
      fontSize: 10,
      fontFamily: "Inter_400Regular",
      marginTop: 1,
    },
  });
}
