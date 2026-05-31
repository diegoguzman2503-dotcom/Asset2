import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import * as Linking from "expo-linking";
import { router } from "expo-router";
import React, { useMemo } from "react";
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
import type { Post } from "@/data/seed";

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
  const days = Math.floor(hrs / 24);
  return `${days}d`;
}

function detectPlatform(url: string): "spotify" | "apple_music" | "unknown" {
  if (url.includes("spotify.com") || url.startsWith("spotify:"))
    return "spotify";
  if (url.includes("music.apple.com") || url.includes("itunes.apple.com"))
    return "apple_music";
  return "unknown";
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
  const author = users.find((u) => u.id === post.authorId);
  const isLiked = user ? post.likes.includes(user.id) : false;
  const roleColor = ROLE_COLORS[author?.role ?? "client"] ?? colors.primary;
  const s = cardStyles(colors);

  const platform = post.musicLink
    ? detectPlatform(post.musicLink)
    : post.streamingLink
    ? detectPlatform(post.streamingLink)
    : "unknown";

  const platformColor = platform === "spotify" ? "#1DB954" : platform === "apple_music" ? "#FC3C44" : colors.primary;
  const platformIcon = platform === "spotify" ? "music" : platform === "apple_music" ? "headphones" : "link";
  const platformLabel = platform === "spotify" ? "Spotify" : platform === "apple_music" ? "Apple Music" : "Stream";

  function handleLike() {
    if (!user) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    likePost(post.id, user.id);
  }

  function openLink(url?: string) {
    if (!url) return;
    Linking.openURL(url).catch(() => {});
  }

  return (
    <View
      style={[s.card, { backgroundColor: colors.card, borderColor: colors.border }]}
    >
      <View style={s.header}>
        <View style={[s.avatar, { backgroundColor: author?.avatarColor ?? colors.primary }]}>
          <Text style={s.avatarText}>{author?.name.charAt(0).toUpperCase() ?? "?"}</Text>
        </View>
        <View style={s.authorInfo}>
          <Text style={[s.authorName, { color: colors.foreground }]}>{author?.name ?? "Unknown"}</Text>
          <View style={s.metaRow}>
            <View style={[s.rolePill, { backgroundColor: `${roleColor}15` }]}>
              <Text style={[s.roleText, { color: roleColor }]}>
                {ROLE_LABELS[author?.role ?? "client"]}
              </Text>
            </View>
            <Text style={[s.time, { color: colors.mutedForeground }]}>
              · {timeAgo(post.createdAt)}
            </Text>
          </View>
        </View>
        {post.type === "status" && (
          <View style={[s.typeBadge, { backgroundColor: `${colors.primary}15` }]}>
            <Feather name="message-square" size={11} color={colors.primary} />
          </View>
        )}
        {post.type === "project" && (
          <View style={[s.typeBadge, { backgroundColor: `${colors.success}15` }]}>
            <Feather name="layers" size={11} color={colors.success} />
          </View>
        )}
        {post.type === "music_embed" && (
          <View style={[s.typeBadge, { backgroundColor: `${platformColor}15` }]}>
            <Feather name="music" size={11} color={platformColor} />
          </View>
        )}
      </View>

      {post.text && (
        <Text style={[s.text, { color: colors.foreground }]}>{post.text}</Text>
      )}

      {post.type === "project" && (
        <TouchableOpacity
          style={[
            s.projectCard,
            {
              backgroundColor: `${colors.success}08`,
              borderColor: `${colors.success}20`,
            },
          ]}
          onPress={() => openLink(post.streamingLink)}
          activeOpacity={0.8}
        >
          <View style={[s.projectIconWrap, { backgroundColor: `${platformColor}15` }]}>
            <Feather name={platformIcon as any} size={18} color={platformColor} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={[s.projectTitle, { color: colors.foreground }]}>
              {post.title}
            </Text>
            {post.description && (
              <Text
                style={[s.projectDesc, { color: colors.mutedForeground }]}
                numberOfLines={2}
              >
                {post.description}
              </Text>
            )}
          </View>
          {post.streamingLink && (
            <View style={[s.listenBtn, { backgroundColor: platformColor }]}>
              <Feather name="external-link" size={12} color="#fff" />
              <Text style={s.listenBtnText}>Listen</Text>
            </View>
          )}
        </TouchableOpacity>
      )}

      {post.type === "music_embed" && post.musicLink && (
        <TouchableOpacity
          style={[
            s.musicEmbed,
            {
              backgroundColor: `${platformColor}08`,
              borderColor: `${platformColor}25`,
            },
          ]}
          onPress={() => openLink(post.musicLink)}
          activeOpacity={0.8}
        >
          <View style={[s.musicVisualizer, { backgroundColor: `${platformColor}15` }]}>
            {[0.5, 1, 0.7, 0.9, 0.6, 0.8, 0.4, 1, 0.6, 0.75].map((h, i) => (
              <View
                key={i}
                style={[
                  s.visualizerBar,
                  { backgroundColor: platformColor, height: h * 24 },
                ]}
              />
            ))}
          </View>
          <View style={{ flex: 1 }}>
            <View style={s.platformRow}>
              <Feather name={platformIcon as any} size={13} color={platformColor} />
              <Text style={[s.platformLabel, { color: platformColor }]}>
                {platformLabel}
              </Text>
            </View>
            <Text
              style={[s.musicLinkText, { color: colors.mutedForeground }]}
              numberOfLines={1}
            >
              {post.musicLink.replace("https://", "").split("/").slice(0, 3).join("/")}
            </Text>
          </View>
          <View style={[s.playBtn, { backgroundColor: platformColor }]}>
            <Feather name="play" size={14} color="#fff" />
          </View>
        </TouchableOpacity>
      )}

      <View style={[s.actions, { borderTopColor: colors.border }]}>
        <TouchableOpacity style={s.actionBtn} onPress={handleLike}>
          <Feather
            name="heart"
            size={15}
            color={isLiked ? "#FF6B6B" : colors.mutedForeground}
            fill={isLiked ? "#FF6B6B" : "none"}
          />
          <Text
            style={[
              s.actionText,
              { color: isLiked ? "#FF6B6B" : colors.mutedForeground },
            ]}
          >
            {post.likes.length > 0 ? post.likes.length : "Like"}
          </Text>
        </TouchableOpacity>
        <TouchableOpacity style={s.actionBtn}>
          <Feather name="message-circle" size={15} color={colors.mutedForeground} />
          <Text style={[s.actionText, { color: colors.mutedForeground }]}>Comment</Text>
        </TouchableOpacity>
        <TouchableOpacity style={s.actionBtn}>
          <Feather name="share-2" size={15} color={colors.mutedForeground} />
          <Text style={[s.actionText, { color: colors.mutedForeground }]}>Share</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const cardStyles = (colors: ReturnType<typeof useColors>) =>
  StyleSheet.create({
    card: {
      borderRadius: 16,
      borderWidth: 1,
      overflow: "hidden",
      marginBottom: 12,
    },
    header: {
      flexDirection: "row",
      alignItems: "center",
      gap: 10,
      padding: 14,
      paddingBottom: 10,
    },
    avatar: {
      width: 38,
      height: 38,
      borderRadius: 19,
      alignItems: "center",
      justifyContent: "center",
    },
    avatarText: { fontSize: 14, fontFamily: "Inter_700Bold", color: "#fff" },
    authorInfo: { flex: 1 },
    authorName: { fontSize: 14, fontFamily: "Inter_600SemiBold", marginBottom: 3 },
    metaRow: { flexDirection: "row", alignItems: "center", gap: 4 },
    rolePill: {
      paddingHorizontal: 7,
      paddingVertical: 2,
      borderRadius: 10,
    },
    roleText: { fontSize: 10, fontFamily: "Inter_600SemiBold" },
    time: { fontSize: 11, fontFamily: "Inter_400Regular" },
    typeBadge: {
      width: 28,
      height: 28,
      borderRadius: 8,
      alignItems: "center",
      justifyContent: "center",
    },
    text: {
      fontSize: 14,
      fontFamily: "Inter_400Regular",
      lineHeight: 21,
      paddingHorizontal: 14,
      paddingBottom: 12,
    },
    projectCard: {
      flexDirection: "row",
      alignItems: "center",
      gap: 12,
      marginHorizontal: 14,
      marginBottom: 12,
      borderRadius: 12,
      borderWidth: 1,
      padding: 12,
    },
    projectIconWrap: {
      width: 40,
      height: 40,
      borderRadius: 10,
      alignItems: "center",
      justifyContent: "center",
    },
    projectTitle: { fontSize: 13, fontFamily: "Inter_700Bold", marginBottom: 3 },
    projectDesc: { fontSize: 12, fontFamily: "Inter_400Regular", lineHeight: 17 },
    listenBtn: {
      flexDirection: "row",
      alignItems: "center",
      gap: 4,
      paddingHorizontal: 10,
      paddingVertical: 6,
      borderRadius: 20,
    },
    listenBtnText: { fontSize: 11, fontFamily: "Inter_600SemiBold", color: "#fff" },
    musicEmbed: {
      flexDirection: "row",
      alignItems: "center",
      gap: 12,
      marginHorizontal: 14,
      marginBottom: 12,
      borderRadius: 12,
      borderWidth: 1,
      padding: 12,
    },
    musicVisualizer: {
      flexDirection: "row",
      alignItems: "flex-end",
      gap: 2,
      paddingHorizontal: 6,
      paddingVertical: 4,
      borderRadius: 8,
      height: 40,
    },
    visualizerBar: { width: 3, borderRadius: 2 },
    platformRow: { flexDirection: "row", alignItems: "center", gap: 5, marginBottom: 3 },
    platformLabel: { fontSize: 12, fontFamily: "Inter_700Bold" },
    musicLinkText: { fontSize: 11, fontFamily: "Inter_400Regular" },
    playBtn: {
      width: 36,
      height: 36,
      borderRadius: 18,
      alignItems: "center",
      justifyContent: "center",
    },
    actions: {
      flexDirection: "row",
      borderTopWidth: 1,
      paddingHorizontal: 8,
    },
    actionBtn: {
      flex: 1,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 5,
      paddingVertical: 10,
    },
    actionText: { fontSize: 12, fontFamily: "Inter_500Medium" },
  });

export default function FeedScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { posts } = useApp();
  const { user } = useAuth();

  const s = styles(colors);

  const sortedPosts = useMemo(
    () => [...posts].sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
    [posts]
  );

  const topPad = insets.top + (Platform.OS === "web" ? 67 : 16);

  return (
    <ScrollView
      style={[s.root, { backgroundColor: colors.background }]}
      contentContainerStyle={[
        s.scroll,
        { paddingTop: topPad, paddingBottom: insets.bottom + 100 },
      ]}
      showsVerticalScrollIndicator={false}
    >
      <View style={s.headerRow}>
        <View>
          <Text style={s.screenTitle}>Community</Text>
          <Text style={s.screenSubtitle}>Studio feed & updates</Text>
        </View>
        <TouchableOpacity
          style={[s.composeBtn, { backgroundColor: colors.primary }]}
          onPress={() => router.push("/new-post")}
          activeOpacity={0.85}
        >
          <Feather name="edit-3" size={16} color="#fff" />
          <Text style={s.composeBtnText}>Post</Text>
        </TouchableOpacity>
      </View>

      <View style={s.filterRow}>
        {(["All", "Updates", "Projects", "Music"] as const).map((f) => (
          <TouchableOpacity
            key={f}
            style={[
              s.filterChip,
              f === "All" && {
                backgroundColor: `${colors.primary}15`,
                borderColor: `${colors.primary}30`,
              },
            ]}
          >
            <Text
              style={[
                s.filterText,
                {
                  color: f === "All" ? colors.primary : colors.mutedForeground,
                  fontFamily:
                    f === "All" ? "Inter_600SemiBold" : "Inter_400Regular",
                },
              ]}
            >
              {f}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {sortedPosts.length === 0 ? (
        <View style={s.empty}>
          <Feather name="users" size={40} color={colors.mutedForeground} />
          <Text style={[s.emptyTitle, { color: colors.foreground }]}>
            No posts yet
          </Text>
          <Text style={[s.emptySubtitle, { color: colors.mutedForeground }]}>
            Be the first to share something with the community
          </Text>
          <TouchableOpacity
            style={[s.emptyBtn, { backgroundColor: colors.primary }]}
            onPress={() => router.push("/new-post")}
          >
            <Text style={s.emptyBtnText}>Create a post</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <View>
          {sortedPosts.map((post) => (
            <PostCard key={post.id} post={post} colors={colors} />
          ))}
        </View>
      )}
    </ScrollView>
  );
}

function styles(colors: ReturnType<typeof useColors>) {
  return StyleSheet.create({
    root: { flex: 1 },
    scroll: { paddingHorizontal: 16 },
    headerRow: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      marginBottom: 16,
    },
    screenTitle: {
      fontSize: 24,
      fontFamily: "Inter_700Bold",
      color: colors.foreground,
    },
    screenSubtitle: {
      fontSize: 13,
      color: colors.mutedForeground,
      fontFamily: "Inter_400Regular",
      marginTop: 2,
    },
    composeBtn: {
      flexDirection: "row",
      alignItems: "center",
      gap: 6,
      paddingHorizontal: 16,
      paddingVertical: 9,
      borderRadius: 20,
    },
    composeBtnText: {
      fontSize: 13,
      fontFamily: "Inter_600SemiBold",
      color: "#fff",
    },
    filterRow: {
      flexDirection: "row",
      gap: 8,
      marginBottom: 16,
    },
    filterChip: {
      paddingHorizontal: 14,
      paddingVertical: 6,
      borderRadius: 20,
      borderWidth: 1,
      borderColor: colors.border,
    },
    filterText: { fontSize: 13 },
    empty: {
      alignItems: "center",
      paddingVertical: 48,
      gap: 10,
    },
    emptyTitle: {
      fontSize: 18,
      fontFamily: "Inter_600SemiBold",
    },
    emptySubtitle: {
      fontSize: 13,
      fontFamily: "Inter_400Regular",
      textAlign: "center",
      paddingHorizontal: 20,
    },
    emptyBtn: {
      marginTop: 8,
      paddingHorizontal: 24,
      paddingVertical: 10,
      borderRadius: 20,
    },
    emptyBtnText: { fontSize: 14, fontFamily: "Inter_600SemiBold", color: "#fff" },
  });
}
