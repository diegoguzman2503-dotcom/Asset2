import { Feather } from "@expo/vector-icons";
import React from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useApp } from "@/context/AppContext";
import type { Booking } from "@/data/seed";
import { useColors } from "@/hooks/useColors";

interface Props {
  booking: Booking;
  showClient?: boolean;
  onPress?: () => void;
}

const HOURS = [
  "12am","1am","2am","3am","4am","5am","6am","7am","8am","9am","10am","11am",
  "12pm","1pm","2pm","3pm","4pm","5pm","6pm","7pm","8pm","9pm","10pm","11pm",
];

const STATUS_CONFIG: Record<
  Booking["status"],
  { label: string; bg: string; text: string }
> = {
  confirmed: { label: "Confirmed", bg: "#00C48C20", text: "#00C48C" },
  pending: { label: "Pending", bg: "#FFB02020", text: "#FFB020" },
  cancelled: { label: "Cancelled", bg: "#FF456020", text: "#FF4560" },
};

export function BookingCard({ booking, showClient = false, onPress }: Props) {
  const colors = useColors();
  const { spaces, users } = useApp();

  const space = spaces.find((s) => s.id === booking.spaceId);
  const talent = booking.talentId
    ? users.find((u) => u.id === booking.talentId)
    : null;
  const client = showClient ? users.find((u) => u.id === booking.clientId) : null;

  const statusConf = STATUS_CONFIG[booking.status];
  const dateObj = new Date(booking.date + "T00:00:00");
  const dateStr = dateObj.toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
  });

  const s = StyleSheet.create({
    card: {
      backgroundColor: colors.card,
      borderRadius: 14,
      padding: 16,
      borderWidth: 1,
      borderColor: colors.border,
      borderLeftWidth: 3,
      borderLeftColor: space?.accentColor ?? colors.primary,
    },
    topRow: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "flex-start",
      marginBottom: 10,
    },
    spaceName: {
      fontSize: 15,
      fontFamily: "Inter_600SemiBold",
      color: colors.foreground,
      flex: 1,
    },
    statusBadge: {
      paddingHorizontal: 8,
      paddingVertical: 3,
      borderRadius: 20,
      backgroundColor: statusConf.bg,
    },
    statusText: {
      fontSize: 11,
      fontFamily: "Inter_600SemiBold",
      color: statusConf.text,
    },
    infoRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: 5,
      marginBottom: 4,
    },
    infoText: {
      fontSize: 13,
      color: colors.mutedForeground,
      fontFamily: "Inter_400Regular",
    },
    bottomRow: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      marginTop: 10,
      paddingTop: 10,
      borderTopWidth: 1,
      borderTopColor: colors.border,
    },
    talentRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: 6,
    },
    talentDot: {
      width: 20,
      height: 20,
      borderRadius: 10,
      alignItems: "center",
      justifyContent: "center",
    },
    talentDotText: {
      fontSize: 9,
      fontFamily: "Inter_700Bold",
      color: "#fff",
    },
    talentName: {
      fontSize: 12,
      color: colors.mutedForeground,
      fontFamily: "Inter_400Regular",
    },
    amount: {
      fontSize: 15,
      fontFamily: "Inter_700Bold",
      color: colors.foreground,
    },
  });

  return (
    <TouchableOpacity style={s.card} onPress={onPress} activeOpacity={0.75}>
      <View style={s.topRow}>
        <Text style={s.spaceName} numberOfLines={1}>
          {space?.name ?? "Studio"}
        </Text>
        <View style={s.statusBadge}>
          <Text style={s.statusText}>{statusConf.label}</Text>
        </View>
      </View>

      <View style={s.infoRow}>
        <Feather name="calendar" size={12} color={colors.mutedForeground} />
        <Text style={s.infoText}>{dateStr}</Text>
      </View>
      <View style={s.infoRow}>
        <Feather name="clock" size={12} color={colors.mutedForeground} />
        <Text style={s.infoText}>
          {HOURS[booking.startHour]} – {HOURS[booking.endHour]}
        </Text>
      </View>
      {showClient && client && (
        <View style={s.infoRow}>
          <Feather name="user" size={12} color={colors.mutedForeground} />
          <Text style={s.infoText}>{client.name}</Text>
        </View>
      )}

      <View style={s.bottomRow}>
        {talent ? (
          <View style={s.talentRow}>
            <View
              style={[s.talentDot, { backgroundColor: talent.avatarColor ?? colors.primary }]}
            >
              <Text style={s.talentDotText}>
                {talent.name.charAt(0).toUpperCase()}
              </Text>
            </View>
            <Text style={s.talentName}>+ {talent.name}</Text>
          </View>
        ) : (
          <Text style={s.talentName}>Space only</Text>
        )}
        <Text style={s.amount}>${booking.totalAmount.toLocaleString()}</Text>
      </View>
    </TouchableOpacity>
  );
}
