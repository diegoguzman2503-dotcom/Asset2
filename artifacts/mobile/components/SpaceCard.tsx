import { Feather } from "@expo/vector-icons";
import { router } from "expo-router";
import React from "react";
import {
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import type { Space } from "@/data/seed";
import { useColors } from "@/hooks/useColors";

const IMAGES: Record<string, any> = {
  "main-studio": require("@/assets/images/main-studio.png"),
  "photo-studio": require("@/assets/images/photo-studio.png"),
  "aux-studio": require("@/assets/images/aux-studio.png"),
};

interface Props {
  space: Space;
}

export function SpaceCard({ space }: Props) {
  const colors = useColors();

  return (
    <TouchableOpacity
      style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}
      onPress={() => router.push(`/space/${space.id}`)}
      activeOpacity={0.85}
    >
      <Image
        source={IMAGES[space.imageKey]}
        style={styles.image}
        resizeMode="cover"
      />
      <View
        style={[styles.accentBar, { backgroundColor: space.accentColor }]}
      />
      <View style={styles.info}>
        <Text
          style={[styles.name, { color: colors.foreground }]}
          numberOfLines={1}
        >
          {space.name}
        </Text>
        <Text
          style={[styles.desc, { color: colors.mutedForeground }]}
          numberOfLines={2}
        >
          {space.description}
        </Text>
        <View style={styles.footer}>
          <View style={styles.rateRow}>
            <Text style={[styles.rate, { color: space.accentColor }]}>
              ${space.hourlyRate}
            </Text>
            <Text style={[styles.rateUnit, { color: colors.mutedForeground }]}>
              /hr
            </Text>
          </View>
          <TouchableOpacity
            style={[styles.bookBtn, { backgroundColor: space.accentColor }]}
            onPress={() => router.push(`/space/${space.id}`)}
          >
            <Text style={styles.bookBtnText}>Book</Text>
            <Feather name="arrow-right" size={12} color="#fff" />
          </TouchableOpacity>
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 16,
    overflow: "hidden",
    borderWidth: 1,
  },
  image: { width: "100%", height: 140 },
  accentBar: { height: 3 },
  info: { padding: 14 },
  name: {
    fontSize: 16,
    fontFamily: "Inter_600SemiBold",
    marginBottom: 4,
  },
  desc: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    lineHeight: 18,
    marginBottom: 12,
  },
  footer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  rateRow: { flexDirection: "row", alignItems: "baseline", gap: 2 },
  rate: { fontSize: 20, fontFamily: "Inter_700Bold" },
  rateUnit: { fontSize: 12, fontFamily: "Inter_400Regular" },
  bookBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
  },
  bookBtnText: {
    color: "#fff",
    fontSize: 12,
    fontFamily: "Inter_600SemiBold",
  },
});
