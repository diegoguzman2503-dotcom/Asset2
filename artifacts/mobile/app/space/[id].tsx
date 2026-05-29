import { Feather } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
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
import { useApp } from "@/context/AppContext";
import { useAuth } from "@/context/AuthContext";
import { useColors } from "@/hooks/useColors";

const IMAGES: Record<string, any> = {
  "main-studio": require("@/assets/images/main-studio.png"),
  "photo-studio": require("@/assets/images/photo-studio.png"),
  "aux-studio": require("@/assets/images/aux-studio.png"),
};

const TODAY = new Date().toISOString().split("T")[0] as string;

export default function SpaceDetailScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { spaces, bookings } = useApp();
  const { user } = useAuth();

  const space = useMemo(() => spaces.find((s) => s.id === id), [spaces, id]);

  const todayBookings = useMemo(
    () =>
      bookings.filter(
        (b) =>
          b.spaceId === id &&
          b.date === TODAY &&
          b.status !== "cancelled"
      ),
    [bookings, id]
  );

  if (!space) {
    return (
      <View style={{ flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: colors.background }}>
        <Text style={{ color: colors.foreground }}>Space not found</Text>
      </View>
    );
  }

  const s = styles(colors);

  return (
    <View style={[s.root, { backgroundColor: colors.background }]}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={s.imageWrap}>
          <Image
            source={IMAGES[space.imageKey]}
            style={s.heroImage}
            resizeMode="cover"
          />
          <View style={[s.accentBar, { backgroundColor: space.accentColor }]} />
          <TouchableOpacity
            style={[s.backBtn, { top: insets.top + 12 }]}
            onPress={() => router.back()}
          >
            <Feather name="arrow-left" size={20} color="#fff" />
          </TouchableOpacity>
        </View>

        <View style={s.content}>
          <View style={s.titleRow}>
            <View>
              <Text style={s.name}>{space.name}</Text>
              <Text style={[s.type, { color: space.accentColor }]}>
                {space.type === "main"
                  ? "Recording & Mixing"
                  : space.type === "auxiliary"
                  ? "Production & Podcast"
                  : "Photo & Film"}
              </Text>
            </View>
            <View style={s.priceBlock}>
              <Text style={[s.price, { color: space.accentColor }]}>
                ${space.hourlyRate}
              </Text>
              <Text style={[s.priceUnit, { color: colors.mutedForeground }]}>
                /hr
              </Text>
            </View>
          </View>

          <Text style={s.desc}>{space.description}</Text>

          <Text style={s.sectionLabel}>Features & Equipment</Text>
          <View style={s.features}>
            {space.features.map((f) => (
              <View key={f} style={[s.featureRow, { borderColor: colors.border }]}>
                <View style={[s.featureDot, { backgroundColor: space.accentColor }]} />
                <Text style={[s.featureText, { color: colors.foreground }]}>{f}</Text>
              </View>
            ))}
          </View>

          <Text style={s.sectionLabel}>Today's Schedule</Text>
          {todayBookings.length === 0 ? (
            <View style={[s.availableNotice, { backgroundColor: `${colors.success}12`, borderColor: `${colors.success}25` }]}>
              <Feather name="check-circle" size={16} color={colors.success} />
              <Text style={[s.availableText, { color: colors.success }]}>
                Fully available today
              </Text>
            </View>
          ) : (
            <View style={s.schedulePills}>
              {todayBookings.map((b) => (
                <View
                  key={b.id}
                  style={[
                    s.schedulePill,
                    {
                      backgroundColor: `${space.accentColor}20`,
                      borderColor: `${space.accentColor}40`,
                    },
                  ]}
                >
                  <Text style={[s.pillText, { color: space.accentColor }]}>
                    {HOURS[b.startHour]}–{HOURS[b.endHour]}
                  </Text>
                </View>
              ))}
            </View>
          )}
        </View>
      </ScrollView>

      {user?.role === "client" && (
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
            style={[s.bookBtn, { backgroundColor: space.accentColor }]}
            onPress={() =>
              router.push({
                pathname: "/new-booking",
                params: { spaceId: space.id },
              })
            }
            activeOpacity={0.85}
          >
            <Feather name="calendar" size={17} color="#fff" />
            <Text style={s.bookBtnText}>Book This Space</Text>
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
    imageWrap: { position: "relative" },
    heroImage: { width: "100%", height: 240 },
    accentBar: { height: 4 },
    backBtn: {
      position: "absolute",
      left: 16,
      width: 40,
      height: 40,
      borderRadius: 20,
      backgroundColor: "rgba(0,0,0,0.5)",
      alignItems: "center",
      justifyContent: "center",
    },
    content: { padding: 20 },
    titleRow: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "flex-start",
      marginBottom: 12,
    },
    name: {
      fontSize: 22,
      fontFamily: "Inter_700Bold",
      color: colors.foreground,
      marginBottom: 4,
    },
    type: {
      fontSize: 13,
      fontFamily: "Inter_500Medium",
      textTransform: "uppercase",
      letterSpacing: 1,
    },
    priceBlock: { flexDirection: "row", alignItems: "baseline", gap: 1 },
    price: { fontSize: 28, fontFamily: "Inter_700Bold" },
    priceUnit: { fontSize: 14, fontFamily: "Inter_400Regular" },
    desc: {
      fontSize: 14,
      color: colors.mutedForeground,
      fontFamily: "Inter_400Regular",
      lineHeight: 22,
      marginBottom: 24,
    },
    sectionLabel: {
      fontSize: 13,
      fontFamily: "Inter_700Bold",
      color: colors.foreground,
      textTransform: "uppercase",
      letterSpacing: 1,
      marginBottom: 12,
    },
    features: { gap: 0, marginBottom: 24 },
    featureRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: 10,
      paddingVertical: 10,
      borderBottomWidth: 1,
    },
    featureDot: { width: 6, height: 6, borderRadius: 3 },
    featureText: { fontSize: 14, fontFamily: "Inter_400Regular" },
    availableNotice: {
      flexDirection: "row",
      alignItems: "center",
      gap: 8,
      padding: 14,
      borderRadius: 10,
      borderWidth: 1,
      marginBottom: 20,
    },
    availableText: { fontSize: 14, fontFamily: "Inter_500Medium" },
    schedulePills: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 20 },
    schedulePill: {
      paddingHorizontal: 12,
      paddingVertical: 6,
      borderRadius: 20,
      borderWidth: 1,
    },
    pillText: { fontSize: 12, fontFamily: "Inter_600SemiBold" },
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
