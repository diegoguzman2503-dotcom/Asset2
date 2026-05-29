import { Feather } from "@expo/vector-icons";
import { router } from "expo-router";
import React from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import type { User } from "@/data/seed";
import { useColors } from "@/hooks/useColors";

interface Props {
  user: User;
  onSelect?: (user: User) => void;
  selected?: boolean;
  compact?: boolean;
}

const ROLE_LABELS: Record<string, { label: string; icon: string }> = {
  producer: { label: "Producer", icon: "headphones" },
  photographer: { label: "Photographer / Director", icon: "camera" },
};

export function TalentCard({ user, onSelect, selected, compact }: Props) {
  const colors = useColors();

  function handlePress() {
    if (onSelect) {
      onSelect(user);
    } else {
      router.push(`/talent/${user.id}`);
    }
  }

  if (compact) {
    return (
      <TouchableOpacity
        style={[
          compactStyles.card,
          {
            backgroundColor: colors.card,
            borderColor: selected ? (user.avatarColor ?? colors.primary) : colors.border,
          },
          selected && { backgroundColor: `${user.avatarColor ?? colors.primary}12` },
        ]}
        onPress={handlePress}
        activeOpacity={0.8}
      >
        <View
          style={[
            compactStyles.avatar,
            { backgroundColor: user.avatarColor ?? colors.primary },
          ]}
        >
          <Text style={compactStyles.avatarText}>
            {user.name.charAt(0).toUpperCase()}
          </Text>
        </View>
        <View style={compactStyles.info}>
          <Text style={[compactStyles.name, { color: colors.foreground }]} numberOfLines={1}>
            {user.name}
          </Text>
          <Text style={[compactStyles.rate, { color: colors.mutedForeground }]}>
            ${user.hourlyRate}/hr
          </Text>
        </View>
        {selected && (
          <View
            style={[
              compactStyles.check,
              { backgroundColor: user.avatarColor ?? colors.primary },
            ]}
          >
            <Feather name="check" size={10} color="#fff" />
          </View>
        )}
      </TouchableOpacity>
    );
  }

  return (
    <TouchableOpacity
      style={[
        fullStyles.card,
        { backgroundColor: colors.card, borderColor: colors.border },
        selected && {
          borderColor: user.avatarColor ?? colors.primary,
          backgroundColor: `${user.avatarColor ?? colors.primary}10`,
        },
      ]}
      onPress={handlePress}
      activeOpacity={0.85}
    >
      <View style={fullStyles.header}>
        <View
          style={[
            fullStyles.avatar,
            { backgroundColor: user.avatarColor ?? colors.primary },
          ]}
        >
          <Text style={fullStyles.avatarText}>
            {user.name.charAt(0).toUpperCase()}
          </Text>
        </View>
        <View style={fullStyles.headerInfo}>
          <Text style={[fullStyles.name, { color: colors.foreground }]}>
            {user.name}
          </Text>
          <View style={fullStyles.roleRow}>
            <Feather
              name={(ROLE_LABELS[user.role]?.icon ?? "user") as any}
              size={11}
              color={colors.mutedForeground}
            />
            <Text style={[fullStyles.roleText, { color: colors.mutedForeground }]}>
              {ROLE_LABELS[user.role]?.label ?? user.role}
            </Text>
          </View>
        </View>
        <View style={fullStyles.rateBlock}>
          <Text
            style={[
              fullStyles.rate,
              { color: user.avatarColor ?? colors.primary },
            ]}
          >
            ${user.hourlyRate}
          </Text>
          <Text style={[fullStyles.rateUnit, { color: colors.mutedForeground }]}>
            /hr
          </Text>
        </View>
      </View>

      {user.bio && (
        <Text
          style={[fullStyles.bio, { color: colors.mutedForeground }]}
          numberOfLines={2}
        >
          {user.bio}
        </Text>
      )}

      {user.specialties && user.specialties.length > 0 && (
        <View style={fullStyles.tags}>
          {user.specialties.slice(0, 3).map((s) => (
            <View
              key={s}
              style={[
                fullStyles.tag,
                {
                  backgroundColor: `${user.avatarColor ?? colors.primary}15`,
                  borderColor: `${user.avatarColor ?? colors.primary}30`,
                },
              ]}
            >
              <Text
                style={[
                  fullStyles.tagText,
                  { color: user.avatarColor ?? colors.primary },
                ]}
              >
                {s}
              </Text>
            </View>
          ))}
        </View>
      )}

      {selected && (
        <View
          style={[
            fullStyles.selectedBadge,
            { backgroundColor: user.avatarColor ?? colors.primary },
          ]}
        >
          <Feather name="check" size={11} color="#fff" />
          <Text style={fullStyles.selectedText}>Selected</Text>
        </View>
      )}
    </TouchableOpacity>
  );
}

const compactStyles = StyleSheet.create({
  card: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    padding: 12,
    borderRadius: 12,
    borderWidth: 1.5,
    marginRight: 10,
    width: 160,
  },
  avatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: { fontSize: 14, fontFamily: "Inter_700Bold", color: "#fff" },
  info: { flex: 1 },
  name: { fontSize: 12, fontFamily: "Inter_600SemiBold", marginBottom: 2 },
  rate: { fontSize: 11, fontFamily: "Inter_400Regular" },
  check: {
    width: 18,
    height: 18,
    borderRadius: 9,
    alignItems: "center",
    justifyContent: "center",
  },
});

const fullStyles = StyleSheet.create({
  card: {
    borderRadius: 14,
    borderWidth: 1.5,
    padding: 14,
    gap: 10,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: { fontSize: 18, fontFamily: "Inter_700Bold", color: "#fff" },
  headerInfo: { flex: 1 },
  name: {
    fontSize: 15,
    fontFamily: "Inter_600SemiBold",
    marginBottom: 3,
  },
  roleRow: { flexDirection: "row", alignItems: "center", gap: 4 },
  roleText: { fontSize: 12, fontFamily: "Inter_400Regular" },
  rateBlock: { flexDirection: "row", alignItems: "baseline", gap: 1 },
  rate: { fontSize: 18, fontFamily: "Inter_700Bold" },
  rateUnit: { fontSize: 11, fontFamily: "Inter_400Regular" },
  bio: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    lineHeight: 18,
  },
  tags: { flexDirection: "row", flexWrap: "wrap", gap: 6 },
  tag: {
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 20,
    borderWidth: 1,
  },
  tagText: { fontSize: 11, fontFamily: "Inter_500Medium" },
  selectedBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    alignSelf: "flex-start",
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
    marginTop: 2,
  },
  selectedText: {
    fontSize: 11,
    fontFamily: "Inter_600SemiBold",
    color: "#fff",
  },
});
