import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import * as Linking from "expo-linking";
import { router } from "expo-router";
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
import AudioPlayer from "@/components/AudioPlayer";
import { useApp } from "@/context/AppContext";
import { useAuth } from "@/context/AuthContext";
import { useLang } from "@/context/LanguageContext";
import { useColors } from "@/hooks/useColors";
import type { Post } from "@/data/seed";

type FilterKey = "all" | "status" | "project" | "audio" | "music_embed";

const ROLE_COLORS: Record<string, string> = {
  client: "#00D4FF",
  producer: "#7C5CF6",
  photographer: "#00C48C",
  admin: "#FFB020",
};
const ROLE_LABELS: Record<string, string> = {
  client: "Artist",
  producer: "Producer",
  photographer: "Photographer",
  admin: "Studio",
};

function timeAgo(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h`;
  return `${Math.floor(hrs / 24)}d`;
}

function detectPlatform(url: string): "spotify" | "apple_music" | "unknown" {
  if (url.includes("spotify.com") || url.startsWith("spotify:")) return "spotify";
  if (url.includes("music.apple.com") || url.includes("itunes.apple.com")) return "apple_music";
  return "unknown";
}

function StoriesRow({ colors }: { colors: ReturnType<typeof useColors> }) {
  const { users } = useApp();
  const { user } = useAuth();
  const community = users.filter((u) => u.id !== user?.id).slice(0, 6);

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      style={{ marginHorizontal: -16, marginBottom: 4 }}
      contentContainerStyle={{ paddingHorizontal: 16, gap: 12, paddingVertical: 4 }}
    >
      <TouchableOpacity
        style={s.storyItem}
        onPress={() => router.push("/new-post")}
        activeOpacity={0.8}
      >
        <View style={[s.storyAvatar, { backgroundColor: colors.primary, borderColor: colors.primary }]}>
          <Feather name="plus" size={22} color="#fff" />
        </View>
        <Text style={[s.storyName, { color: colors.foreground }]} numberOfLines={1}>
          Add Post
        </Text>
      </TouchableOpacity>
      {community.map((u) => (
        <View key={u.id} style={s.storyItem}>
          <View
            style={[
              s.storyAvatar,
              {
                backgroundColor: u.avatarColor ?? colors.primary,
                borderColor: u.avatarColor ?? colors.primary,
              },
            ]}
          >
            <Text style={s.storyInitial}>{u.name.charAt(0).toUpperCase()}</Text>
          </View>
          <Text style={[s.storyName, { color: colors.foreground }]} numberOfLines={1}>
            {u.name.split(" ")[0]}
          </Text>
        </View>
      ))}
    </ScrollView>
  );
}

function PostCard({
  post,
  colors,
}: {
  post: Post;
  colors: ReturnType<typeof useColors>;
}) {
  const { users, likePost } = useApp();
  const { user } = useAuth();
  const { t } = useLang();
  const author = users.find((u) => u.id === post.authorId);
  const isLiked = user ? post.likes.includes(user.id) : false;
  const roleColor = ROLE_COLORS[author?.role ?? "client"] ?? colors.primary;

  const platform = post.musicLink
    ? detectPlatform(post.musicLink)
    : post.streamingLink
    ? detectPlatform(post.streamingLink)
    : "unknown";
  const platformColor =
    platform === "spotify" ? "#1DB954" : platform === "apple_music" ? "#FC3C44" : colors.primary;
  const platformIcon =
    platform === "spotify" ? "music" : platform === "apple_music" ? "headphones" : "link";
  const platformLabel =
    platform === "spotify" ? "Spotify" : platform === "apple_music" ? "Apple Music" : "Stream";

  function handleLike() {
    if (!user) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    likePost(post.id, user.id);
  }

  function openLink(url?: string) {
    if (!url) return;
    Linking.openURL(url).catch(() => {});
  }

  const cs = cardStyles(colors);

  return (
    <View style={[cs.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
      <View style={cs.header}>
        <View style={[cs.avatar, { backgroundColor: author?.avatarColor ?? colors.primary }]}>
          <Text style={cs.avatarText}>{author?.name.charAt(0).toUpperCase() ?? "?"}</Text>
        </View>
        <View style={cs.authorInfo}>
          <Text style={[cs.authorName, { color: colors.foreground }]}>
            {author?.name ?? "Unknown"}
          </Text>
          <View style={cs.metaRow}>
            <View style={[cs.rolePill, { backgroundColor: `${roleColor}18` }]}>
              <Text style={[cs.roleText, { color: roleColor }]}>
                {ROLE_LABELS[author?.role ?? "client"]}
              </Text>
            </View>
            <Text style={[cs.time, { color: colors.mutedForeground }]}>
              · {timeAgo(post.createdAt)}
            </Text>
          </View>
        </View>
        <TouchableOpacity style={cs.moreBtn}>
          <Feather name="more-horizontal" size={18} color={colors.mutedForeground} />
        </TouchableOpacity>
      </View>

      {post.text && (
        <Text style={[cs.bodyText, { color: colors.foreground }]}>{post.text}</Text>
      )}

      {post.type === "audio" && (
        <View style={cs.mediaBlock}>
          <AudioPlayer
            title={post.audioTitle ?? "Audio Track"}
            duration={post.audioDuration ?? 120}
            accentColor={roleColor}
          />
        </View>
      )}

      {post.type === "project" && (
        <TouchableOpacity
          style={[cs.projectCard, { backgroundColor: `${platformColor}07`, borderColor: `${platformColor}20` }]}
          onPress={() => openLink(post.streamingLink)}
          activeOpacity={0.85}
        >
          <View style={[cs.projectIcon, { backgroundColor: `${platformColor}15` }]}>
            <Feather name={platformIcon as any} size={18} color={platformColor} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={[cs.projectTitle, { color: colors.foreground }]}>{post.title}</Text>
            {post.description && (
              <Text style={[cs.projectDesc, { color: colors.mutedForeground }]} numberOfLines={2}>
                {post.description}
              </Text>
            )}
          </View>
          {post.streamingLink && (
            <View style={[cs.listenBtn, { backgroundColor: platformColor }]}>
              <Feather name="external-link" size={11} color="#fff" />
              <Text style={cs.listenBtnText}>Listen</Text>
            </View>
          )}
        </TouchableOpacity>
      )}

      {post.type === "music_embed" && post.musicLink && (
        <TouchableOpacity
          style={[cs.musicEmbed, { backgroundColor: `${platformColor}07`, borderColor: `${platformColor}20` }]}
          onPress={() => openLink(post.musicLink)}
          activeOpacity={0.85}
        >
          <View style={[cs.musicViz, { backgroundColor: `${platformColor}15` }]}>
            {[0.5, 1, 0.7, 0.9, 0.6, 0.8, 0.4, 1, 0.65].map((h, i) => (
              <View key={i} style={[cs.vizBar, { backgroundColor: platformColor, height: h * 22 }]} />
            ))}
          </View>
          <View style={{ flex: 1 }}>
            <View style={cs.platformRow}>
              <Feather name={platformIcon as any} size={13} color={platformColor} />
              <Text style={[cs.platformLabel, { color: platformColor }]}>{platformLabel}</Text>
            </View>
            <Text style={[cs.musicUrl, { color: colors.mutedForeground }]} numberOfLines={1}>
              {post.musicLink.replace("https://", "").split("/").slice(0, 3).join("/")}
            </Text>
          </View>
          <View style={[cs.playCircle, { backgroundColor: platformColor }]}>
            <Feather name="play" size={13} color="#fff" />
          </View>
        </TouchableOpacity>
      )}

      <View style={[cs.divider, { backgroundColor: colors.border }]} />

      <View style={cs.actions}>
        <TouchableOpacity style={cs.actionBtn} onPress={handleLike}>
          <Feather name="thumbs-up" size={15} color={isLiked ? colors.primary : colors.mutedForeground} />
          <Text style={[cs.actionText, { color: isLiked ? colors.primary : colors.mutedForeground }]}>
            {post.likes.length > 0 ? `${post.likes.length} ${t("like")}` : t("like")}
          </Text>
        </TouchableOpacity>
        <TouchableOpacity style={cs.actionBtn}>
          <Feather name="message-square" size={15} color={colors.mutedForeground} />
          <Text style={[cs.actionText, { color: colors.mutedForeground }]}>{t("comment")}</Text>
        </TouchableOpacity>
        <TouchableOpacity style={cs.actionBtn}>
          <Feather name="share" size={15} color={colors.mutedForeground} />
          <Text style={[cs.actionText, { color: colors.mutedForeground }]}>{t("share")}</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const cardStyles = (colors: ReturnType<typeof useColors>) =>
  StyleSheet.create({
    card: { borderRadius: 0, borderTopWidth: 1, marginBottom: 0 },
    header: { flexDirection: "row", alignItems: "center", gap: 10, padding: 14, paddingBottom: 8 },
    avatar: { width: 40, height: 40, borderRadius: 20, alignItems: "center", justifyContent: "center" },
    avatarText: { fontSize: 15, fontFamily: "Inter_700Bold", color: "#fff" },
    authorInfo: { flex: 1 },
    authorName: { fontSize: 14, fontFamily: "Inter_600SemiBold", marginBottom: 2 },
    metaRow: { flexDirection: "row", alignItems: "center", gap: 4 },
    rolePill: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 10 },
    roleText: { fontSize: 10, fontFamily: "Inter_600SemiBold" },
    time: { fontSize: 11, fontFamily: "Inter_400Regular" },
    moreBtn: { padding: 4 },
    bodyText: { fontSize: 14, fontFamily: "Inter_400Regular", lineHeight: 21, paddingHorizontal: 14, paddingBottom: 12 },
    mediaBlock: { paddingHorizontal: 14, paddingBottom: 12 },
    projectCard: { flexDirection: "row", alignItems: "center", gap: 10, marginHorizontal: 14, marginBottom: 12, borderRadius: 12, borderWidth: 1, padding: 12 },
    projectIcon: { width: 40, height: 40, borderRadius: 10, alignItems: "center", justifyContent: "center" },
    projectTitle: { fontSize: 13, fontFamily: "Inter_700Bold", marginBottom: 3 },
    projectDesc: { fontSize: 12, fontFamily: "Inter_400Regular", lineHeight: 17 },
    listenBtn: { flexDirection: "row", alignItems: "center", gap: 4, paddingHorizontal: 10, paddingVertical: 6, borderRadius: 20 },
    listenBtnText: { fontSize: 11, fontFamily: "Inter_600SemiBold", color: "#fff" },
    musicEmbed: { flexDirection: "row", alignItems: "center", gap: 12, marginHorizontal: 14, marginBottom: 12, borderRadius: 12, borderWidth: 1, padding: 12 },
    musicViz: { flexDirection: "row", alignItems: "flex-end", gap: 2, paddingHorizontal: 6, paddingVertical: 4, borderRadius: 8, height: 38 },
    vizBar: { width: 3, borderRadius: 2 },
    platformRow: { flexDirection: "row", alignItems: "center", gap: 5, marginBottom: 2 },
    platformLabel: { fontSize: 12, fontFamily: "Inter_700Bold" },
    musicUrl: { fontSize: 11, fontFamily: "Inter_400Regular" },
    playCircle: { width: 34, height: 34, borderRadius: 17, alignItems: "center", justifyContent: "center" },
    divider: { height: 1, marginTop: 4 },
    actions: { flexDirection: "row", paddingHorizontal: 4 },
    actionBtn: { flex: 1, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 5, paddingVertical: 10 },
    actionText: { fontSize: 12, fontFamily: "Inter_600SemiBold" },
  });

const FILTERS: { key: FilterKey; labelKey: "allPosts" | "updates" | "projects" | "audioLabel" | "music" }[] = [
  { key: "all", labelKey: "allPosts" },
  { key: "status", labelKey: "updates" },
  { key: "project", labelKey: "projects" },
  { key: "audio", labelKey: "audioLabel" },
  { key: "music_embed", labelKey: "music" },
];

export default function FeedScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { posts } = useApp();
  const { user } = useAuth();
  const { t } = useLang();

  const [filter, setFilter] = useState<FilterKey>("all");

  const topPad = insets.top + (Platform.OS === "web" ? 67 : 0);

  const filtered = useMemo(() => {
    const sorted = [...posts].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    if (filter === "all") return sorted;
    return sorted.filter((p) => p.type === filter);
  }, [posts, filter]);

  return (
    <View style={[s2.root, { backgroundColor: colors.background }]}>
      <View style={[s2.topNav, { paddingTop: topPad + 12, borderBottomColor: colors.border, backgroundColor: colors.background }]}>
        <View style={s2.navLeft}>
          <View style={[s2.logoWrap, { backgroundColor: colors.primary }]}>
            <Feather name="aperture" size={16} color="#fff" />
          </View>
          <Text style={[s2.navTitle, { color: colors.foreground }]}>Studio</Text>
        </View>
        <View style={s2.navRight}>
          <TouchableOpacity style={[s2.navBtn, { backgroundColor: colors.secondary }]}>
            <Feather name="search" size={18} color={colors.foreground} />
          </TouchableOpacity>
          <TouchableOpacity style={[s2.navBtn, { backgroundColor: colors.secondary }]}>
            <Feather name="bell" size={18} color={colors.foreground} />
          </TouchableOpacity>
          <TouchableOpacity
            style={[s2.navBtn, { backgroundColor: colors.primary }]}
            onPress={() => router.push("/new-post")}
          >
            <Feather name="edit-3" size={16} color="#fff" />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={[s2.scroll, { paddingBottom: insets.bottom + 100 }]}
        showsVerticalScrollIndicator={false}
      >
        <View style={[s2.composeCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={[s2.composeAvatar, { backgroundColor: user?.avatarColor ?? colors.primary }]}>
            <Text style={s2.composeAvatarText}>{user?.name.charAt(0).toUpperCase() ?? "?"}</Text>
          </View>
          <TouchableOpacity
            style={[s2.composeInput, { backgroundColor: colors.input, borderColor: colors.border }]}
            onPress={() => router.push("/new-post")}
            activeOpacity={0.8}
          >
            <Text style={[s2.composePlaceholder, { color: colors.mutedForeground }]}>
              {t("whatsOnMind")}
            </Text>
          </TouchableOpacity>
        </View>

        <View style={[s2.composeActions, { borderColor: colors.border, backgroundColor: colors.card }]}>
          <TouchableOpacity style={s2.composeAction} onPress={() => router.push("/new-post")}>
            <Feather name="video" size={16} color="#FF6B6B" />
            <Text style={[s2.composeActionText, { color: colors.mutedForeground }]}>Shorts</Text>
          </TouchableOpacity>
          <View style={[s2.composeDivider, { backgroundColor: colors.border }]} />
          <TouchableOpacity style={s2.composeAction} onPress={() => router.push("/new-post")}>
            <Feather name="mic" size={16} color="#7C5CF6" />
            <Text style={[s2.composeActionText, { color: colors.mutedForeground }]}>{t("audioLabel")}</Text>
          </TouchableOpacity>
          <View style={[s2.composeDivider, { backgroundColor: colors.border }]} />
          <TouchableOpacity style={s2.composeAction} onPress={() => router.push("/new-post")}>
            <Feather name="image" size={16} color="#00C48C" />
            <Text style={[s2.composeActionText, { color: colors.mutedForeground }]}>Photo</Text>
          </TouchableOpacity>
        </View>

        <View style={[s2.storiesCard, { borderColor: colors.border }]}>
          <StoriesRow colors={colors} />
        </View>

        <View style={[s2.filterBar, { borderColor: colors.border, backgroundColor: colors.card }]}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s2.filterScroll}>
            {FILTERS.map((f) => {
              const active = filter === f.key;
              return (
                <TouchableOpacity
                  key={f.key}
                  style={[
                    s2.filterChip,
                    active && { backgroundColor: `${colors.primary}15`, borderColor: `${colors.primary}40` },
                    !active && { borderColor: colors.border },
                  ]}
                  onPress={() => {
                    setFilter(f.key);
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  }}
                >
                  <Text
                    style={[
                      s2.filterText,
                      { color: active ? colors.primary : colors.mutedForeground },
                      active && { fontFamily: "Inter_600SemiBold" },
                    ]}
                  >
                    {t(f.labelKey)}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>

        {filtered.length === 0 ? (
          <View style={[s2.empty, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Feather name="users" size={36} color={colors.mutedForeground} />
            <Text style={[s2.emptyTitle, { color: colors.foreground }]}>{t("noPosts")}</Text>
            <Text style={[s2.emptySub, { color: colors.mutedForeground }]}>{t("beFirst")}</Text>
            <TouchableOpacity
              style={[s2.emptyBtn, { backgroundColor: colors.primary }]}
              onPress={() => router.push("/new-post")}
            >
              <Text style={s2.emptyBtnText}>{t("createPost")}</Text>
            </TouchableOpacity>
          </View>
        ) : (
          filtered.map((post) => <PostCard key={post.id} post={post} colors={colors} />)
        )}
      </ScrollView>
    </View>
  );
}

const s2 = StyleSheet.create({
  root: { flex: 1 },
  topNav: {
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
  },
  navLeft: { flexDirection: "row", alignItems: "center", gap: 8 },
  logoWrap: { width: 32, height: 32, borderRadius: 8, alignItems: "center", justifyContent: "center" },
  navTitle: { fontSize: 20, fontFamily: "Inter_700Bold" },
  navRight: { flexDirection: "row", alignItems: "center", gap: 8 },
  navBtn: { width: 36, height: 36, borderRadius: 18, alignItems: "center", justifyContent: "center" },
  scroll: { paddingBottom: 20 },
  composeCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    padding: 12,
    borderBottomWidth: 1,
  },
  composeAvatar: { width: 40, height: 40, borderRadius: 20, alignItems: "center", justifyContent: "center" },
  composeAvatarText: { fontSize: 15, fontFamily: "Inter_700Bold", color: "#fff" },
  composeInput: {
    flex: 1,
    height: 40,
    borderRadius: 20,
    borderWidth: 1,
    paddingHorizontal: 16,
    justifyContent: "center",
  },
  composePlaceholder: { fontSize: 14, fontFamily: "Inter_400Regular" },
  composeActions: {
    flexDirection: "row",
    borderBottomWidth: 1,
    paddingVertical: 4,
  },
  composeAction: { flex: 1, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 5, paddingVertical: 8 },
  composeActionText: { fontSize: 13, fontFamily: "Inter_500Medium" },
  composeDivider: { width: 1, marginVertical: 8 },
  storiesCard: { borderBottomWidth: 1, paddingVertical: 12, paddingLeft: 16 },
  filterBar: { borderBottomWidth: 1 },
  filterScroll: { paddingHorizontal: 12, paddingVertical: 8, gap: 8 },
  filterChip: { paddingHorizontal: 14, paddingVertical: 6, borderRadius: 20, borderWidth: 1 },
  filterText: { fontSize: 13, fontFamily: "Inter_500Medium" },
  empty: {
    alignItems: "center",
    paddingVertical: 48,
    margin: 16,
    borderRadius: 16,
    borderWidth: 1,
    gap: 8,
  },
  emptyTitle: { fontSize: 17, fontFamily: "Inter_600SemiBold" },
  emptySub: { fontSize: 13, fontFamily: "Inter_400Regular", textAlign: "center", paddingHorizontal: 30 },
  emptyBtn: { marginTop: 8, paddingHorizontal: 24, paddingVertical: 10, borderRadius: 20 },
  emptyBtnText: { fontSize: 14, fontFamily: "Inter_600SemiBold", color: "#fff" },
});

const s = StyleSheet.create({
  storyItem: { alignItems: "center", gap: 5, width: 60 },
  storyAvatar: {
    width: 54,
    height: 54,
    borderRadius: 27,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2.5,
  },
  storyInitial: { fontSize: 18, fontFamily: "Inter_700Bold", color: "#fff" },
  storyName: { fontSize: 11, fontFamily: "Inter_500Medium", textAlign: "center" },
});
