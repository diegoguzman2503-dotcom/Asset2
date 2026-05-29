import { Feather } from "@expo/vector-icons";
import { router } from "expo-router";
import React, { useMemo, useState } from "react";
import {
  FlatList,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { SpaceCard } from "@/components/SpaceCard";
import { TalentCard } from "@/components/TalentCard";
import { useApp } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";

type Tab = "spaces" | "talent";

const FILTERS: { id: string; label: string }[] = [
  { id: "all", label: "All" },
  { id: "producer", label: "Producers" },
  { id: "photographer", label: "Photographers" },
];

export default function ExploreScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { spaces, users } = useApp();

  const [tab, setTab] = useState<Tab>("spaces");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");

  const s = styles(colors);

  const talent = useMemo(
    () =>
      users.filter(
        (u) =>
          (u.role === "producer" || u.role === "photographer") && u.approved
      ),
    [users]
  );

  const filteredTalent = useMemo(() => {
    let list = talent;
    if (filter !== "all") list = list.filter((u) => u.role === filter);
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(
        (u) =>
          u.name.toLowerCase().includes(q) ||
          u.specialties?.some((s) => s.toLowerCase().includes(q)) ||
          u.bio?.toLowerCase().includes(q)
      );
    }
    return list;
  }, [talent, filter, search]);

  const filteredSpaces = useMemo(() => {
    if (!search.trim()) return spaces;
    const q = search.toLowerCase();
    return spaces.filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        s.description.toLowerCase().includes(q) ||
        s.features.some((f) => f.toLowerCase().includes(q))
    );
  }, [spaces, search]);

  const topPad = insets.top + (Platform.OS === "web" ? 67 : 16);

  return (
    <View style={[s.root, { backgroundColor: colors.background }]}>
      <View style={[s.header, { paddingTop: topPad }]}>
        <Text style={s.title}>Explore</Text>

        <View style={s.searchWrap}>
          <Feather name="search" size={15} color={colors.mutedForeground} />
          <TextInput
            style={s.searchInput}
            placeholder={tab === "spaces" ? "Search spaces..." : "Search talent, genre..."}
            placeholderTextColor={colors.mutedForeground}
            value={search}
            onChangeText={setSearch}
            autoCorrect={false}
          />
          {search.length > 0 && (
            <TouchableOpacity onPress={() => setSearch("")}>
              <Feather name="x" size={14} color={colors.mutedForeground} />
            </TouchableOpacity>
          )}
        </View>

        <View style={s.tabs}>
          {(["spaces", "talent"] as Tab[]).map((t) => (
            <TouchableOpacity
              key={t}
              style={[s.tab, tab === t && s.tabActive]}
              onPress={() => setTab(t)}
              activeOpacity={0.8}
            >
              <Text style={[s.tabText, tab === t && s.tabTextActive]}>
                {t === "spaces" ? "Spaces" : "Talent"}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {tab === "talent" && (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={s.filters}
          >
            {FILTERS.map((f) => (
              <TouchableOpacity
                key={f.id}
                style={[
                  s.filterChip,
                  filter === f.id && {
                    backgroundColor: colors.primary,
                    borderColor: colors.primary,
                  },
                ]}
                onPress={() => setFilter(f.id)}
                activeOpacity={0.8}
              >
                <Text
                  style={[
                    s.filterText,
                    filter === f.id && { color: "#fff" },
                  ]}
                >
                  {f.label}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        )}
      </View>

      {tab === "spaces" ? (
        <FlatList
          data={filteredSpaces}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <View style={s.cardWrap}>
              <SpaceCard space={item} />
            </View>
          )}
          contentContainerStyle={s.list}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View style={s.empty}>
              <Feather name="inbox" size={32} color={colors.mutedForeground} />
              <Text style={[s.emptyText, { color: colors.mutedForeground }]}>
                No spaces found
              </Text>
            </View>
          }
        />
      ) : (
        <FlatList
          data={filteredTalent}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <View style={s.cardWrap}>
              <TalentCard user={item} />
            </View>
          )}
          contentContainerStyle={s.list}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View style={s.empty}>
              <Feather name="users" size={32} color={colors.mutedForeground} />
              <Text style={[s.emptyText, { color: colors.mutedForeground }]}>
                No talent found
              </Text>
            </View>
          }
        />
      )}

      <TouchableOpacity
        style={[s.fab, { backgroundColor: colors.primary }]}
        onPress={() => router.push("/new-booking")}
        activeOpacity={0.85}
      >
        <Feather name="plus" size={22} color="#fff" />
      </TouchableOpacity>
    </View>
  );
}

function styles(colors: ReturnType<typeof useColors>) {
  return StyleSheet.create({
    root: { flex: 1 },
    header: {
      paddingHorizontal: 20,
      paddingBottom: 12,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
    },
    title: {
      fontSize: 26,
      fontFamily: "Inter_700Bold",
      color: colors.foreground,
      marginBottom: 14,
    },
    searchWrap: {
      flexDirection: "row",
      alignItems: "center",
      gap: 10,
      backgroundColor: colors.input,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: colors.border,
      paddingHorizontal: 14,
      height: 46,
      marginBottom: 14,
    },
    searchInput: {
      flex: 1,
      fontSize: 14,
      color: colors.foreground,
      fontFamily: "Inter_400Regular",
    },
    tabs: {
      flexDirection: "row",
      backgroundColor: colors.secondary,
      borderRadius: 10,
      padding: 3,
      marginBottom: 10,
    },
    tab: {
      flex: 1,
      paddingVertical: 8,
      alignItems: "center",
      borderRadius: 8,
    },
    tabActive: { backgroundColor: colors.card },
    tabText: {
      fontSize: 13,
      fontFamily: "Inter_500Medium",
      color: colors.mutedForeground,
    },
    tabTextActive: {
      color: colors.foreground,
      fontFamily: "Inter_600SemiBold",
    },
    filters: {
      gap: 8,
      paddingBottom: 4,
    },
    filterChip: {
      paddingHorizontal: 14,
      paddingVertical: 6,
      borderRadius: 20,
      backgroundColor: colors.secondary,
      borderWidth: 1,
      borderColor: colors.border,
    },
    filterText: {
      fontSize: 12,
      fontFamily: "Inter_500Medium",
      color: colors.mutedForeground,
    },
    list: { padding: 20, gap: 14, paddingBottom: 100 },
    cardWrap: {},
    empty: { alignItems: "center", paddingTop: 60, gap: 10 },
    emptyText: { fontSize: 15, fontFamily: "Inter_500Medium" },
    fab: {
      position: "absolute",
      bottom: 96,
      right: 20,
      width: 52,
      height: 52,
      borderRadius: 26,
      alignItems: "center",
      justifyContent: "center",
      shadowColor: colors.primary,
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.4,
      shadowRadius: 8,
      elevation: 8,
    },
  });
}
