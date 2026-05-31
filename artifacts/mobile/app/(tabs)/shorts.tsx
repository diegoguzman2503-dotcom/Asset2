import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
import React, { useCallback, useRef, useState } from "react";
import {
  Dimensions,
  FlatList,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  ViewToken,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useApp } from "@/context/AppContext";
import { useAuth } from "@/context/AuthContext";
import { useLang } from "@/context/LanguageContext";
import { useColors } from "@/hooks/useColors";
import type { ShortVideo } from "@/data/seed";
import { SEED_SHORTS } from "@/data/seed";

const { width: SCREEN_W, height: SCREEN_H } = Dimensions.get("window");
const ITEM_HEIGHT = Platform.OS === "web" ? Math.min(SCREEN_H - 84, 700) : SCREEN_H;

function timeAgo(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 60) return `${mins}m`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h`;
  return `${Math.floor(hrs / 24)}d`;
}

function ShortCard({
  item,
  isActive,
}: {
  item: ShortVideo;
  isActive: boolean;
}) {
  const colors = useColors();
  const { users } = useApp();
  const { user } = useAuth();
  const insets = useSafeAreaInsets();

  const author = users.find((u) => u.id === item.authorId);
  const [liked, setLiked] = useState(() =>
    user ? item.likes.includes(user.id) : false
  );
  const [likeCount, setLikeCount] = useState(item.likes.length);
  const [showComments, setShowComments] = useState(false);
  const [isPlaying, setIsPlaying] = useState(true);

  function handleLike() {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setLiked((l) => !l);
    setLikeCount((c) => (liked ? c - 1 : c + 1));
  }

  function handleComment() {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setShowComments((s) => !s);
  }

  function handleShare() {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  }

  function handlePlayToggle() {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setIsPlaying((p) => !p);
  }

  const roleColor = author?.avatarColor ?? colors.primary;

  return (
    <View style={[s.card, { height: ITEM_HEIGHT, width: SCREEN_W }]}>
      <LinearGradient
        colors={[item.gradientColors[0], item.gradientColors[1]]}
        style={StyleSheet.absoluteFill}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      />

      <View
        style={[
          s.videoPlaceholder,
          { backgroundColor: `${item.accentColor}08` },
        ]}
      >
        <View style={s.playIconOuter}>
          <TouchableOpacity
            style={[s.centerPlay, { borderColor: `${item.accentColor}60` }]}
            onPress={handlePlayToggle}
            activeOpacity={0.9}
          >
            <Feather
              name={isPlaying ? "pause" : "play"}
              size={32}
              color={item.accentColor}
            />
          </TouchableOpacity>
        </View>

        <View style={s.categoryBadge}>
          <Text style={[s.categoryText, { color: item.accentColor }]}>
            {item.category}
          </Text>
        </View>

        {isPlaying && (
          <View style={s.progressBarWrap}>
            <View
              style={[
                s.progressBarFill,
                { backgroundColor: item.accentColor, width: "35%" },
              ]}
            />
          </View>
        )}
      </View>

      <LinearGradient
        colors={["transparent", "rgba(0,0,0,0.85)"]}
        style={s.bottomGradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 0, y: 1 }}
      />

      <View
        style={[
          s.bottomInfo,
          { paddingBottom: insets.bottom + (Platform.OS === "web" ? 16 : 90) },
        ]}
      >
        <View style={s.authorRow}>
          <View style={[s.authorAvatar, { backgroundColor: roleColor }]}>
            <Text style={s.authorInitial}>
              {author?.name.charAt(0).toUpperCase() ?? "?"}
            </Text>
          </View>
          <View>
            <Text style={s.authorName}>{author?.name ?? "Unknown"}</Text>
            <Text style={s.timeAgo}>{timeAgo(item.createdAt)}</Text>
          </View>
        </View>
        <Text style={s.videoTitle}>{item.title}</Text>
        {item.description && (
          <Text style={s.videoDesc} numberOfLines={2}>
            {item.description}
          </Text>
        )}
      </View>

      <View
        style={[
          s.rightActions,
          { bottom: insets.bottom + (Platform.OS === "web" ? 24 : 120) },
        ]}
      >
        <TouchableOpacity style={s.actionItem} onPress={handleLike}>
          <View
            style={[
              s.actionIconWrap,
              liked && { backgroundColor: "#FF6B6B20" },
            ]}
          >
            <Feather
              name="heart"
              size={26}
              color={liked ? "#FF6B6B" : "#fff"}
            />
          </View>
          <Text style={s.actionCount}>{likeCount}</Text>
        </TouchableOpacity>

        <TouchableOpacity style={s.actionItem} onPress={handleComment}>
          <View
            style={[
              s.actionIconWrap,
              showComments && { backgroundColor: "#ffffff20" },
            ]}
          >
            <Feather name="message-circle" size={26} color="#fff" />
          </View>
          <Text style={s.actionCount}>{item.comments}</Text>
        </TouchableOpacity>

        <TouchableOpacity style={s.actionItem} onPress={handleShare}>
          <View style={s.actionIconWrap}>
            <Feather name="share-2" size={24} color="#fff" />
          </View>
          <Text style={s.actionCount}>{item.shares}</Text>
        </TouchableOpacity>

        <View style={[s.authorAvatarSmall, { backgroundColor: roleColor }]}>
          <Text style={s.authorInitialSmall}>
            {author?.name.charAt(0).toUpperCase() ?? "?"}
          </Text>
        </View>
      </View>

      {showComments && (
        <View style={[s.commentsSheet, { backgroundColor: colors.card }]}>
          <View style={[s.commentsHandle, { backgroundColor: colors.border }]} />
          <Text style={[s.commentsTitle, { color: colors.foreground }]}>
            Comments ({item.comments})
          </Text>
          <View style={s.commentPlaceholder}>
            <Feather name="message-circle" size={28} color={colors.mutedForeground} />
            <Text style={[s.commentPlaceholderText, { color: colors.mutedForeground }]}>
              Comments coming soon
            </Text>
          </View>
        </View>
      )}
    </View>
  );
}

export default function ShortsScreen() {
  const { t } = useLang();
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const [activeIndex, setActiveIndex] = useState(0);

  const onViewableItemsChanged = useCallback(
    ({ viewableItems }: { viewableItems: ViewToken[] }) => {
      if (viewableItems.length > 0 && viewableItems[0] != null) {
        setActiveIndex(viewableItems[0].index ?? 0);
      }
    },
    []
  );

  const viewabilityConfig = useRef({ viewAreaCoveragePercentThreshold: 60 }).current;

  return (
    <View style={[s.root, { backgroundColor: "#000" }]}>
      <View
        style={[
          s.topBar,
          { paddingTop: insets.top + 8, backgroundColor: "transparent" },
        ]}
      >
        <Text style={s.topTitle}>{t("shortsTitle")}</Text>
        <View style={s.topTabs}>
          <TouchableOpacity style={s.topTabActive}>
            <Text style={s.topTabTextActive}>{t("forYou")}</Text>
          </TouchableOpacity>
          <TouchableOpacity style={s.topTab}>
            <Text style={[s.topTabText, { color: "rgba(255,255,255,0.5)" }]}>
              Following
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      <FlatList
        data={SEED_SHORTS}
        keyExtractor={(item) => item.id}
        renderItem={({ item, index }) => (
          <ShortCard item={item} isActive={index === activeIndex} />
        )}
        pagingEnabled
        snapToInterval={ITEM_HEIGHT}
        snapToAlignment="start"
        decelerationRate="fast"
        showsVerticalScrollIndicator={false}
        onViewableItemsChanged={onViewableItemsChanged}
        viewabilityConfig={viewabilityConfig}
        getItemLayout={(_, index) => ({
          length: ITEM_HEIGHT,
          offset: ITEM_HEIGHT * index,
          index,
        })}
      />

      <View style={s.indicators}>
        {SEED_SHORTS.map((_, i) => (
          <View
            key={i}
            style={[
              s.dot,
              i === activeIndex && { backgroundColor: "#fff", height: 16 },
            ]}
          />
        ))}
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  root: { flex: 1 },
  topBar: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    zIndex: 10,
    paddingHorizontal: 20,
    paddingBottom: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  topTitle: {
    fontSize: 22,
    fontFamily: "Inter_700Bold",
    color: "#fff",
    textShadowColor: "rgba(0,0,0,0.5)",
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 4,
  },
  topTabs: { flexDirection: "row", gap: 16 },
  topTab: { paddingVertical: 4 },
  topTabActive: { paddingVertical: 4, borderBottomWidth: 2, borderBottomColor: "#fff" },
  topTabText: { fontSize: 15, fontFamily: "Inter_500Medium" },
  topTabTextActive: { fontSize: 15, fontFamily: "Inter_700Bold", color: "#fff" },
  card: { position: "relative", overflow: "hidden" },
  videoPlaceholder: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  playIconOuter: {
    position: "absolute",
    alignItems: "center",
    justifyContent: "center",
  },
  centerPlay: {
    width: 80,
    height: 80,
    borderRadius: 40,
    borderWidth: 2,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(0,0,0,0.3)",
  },
  categoryBadge: {
    position: "absolute",
    top: 70,
    left: 16,
    backgroundColor: "rgba(0,0,0,0.5)",
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 5,
  },
  categoryText: { fontSize: 11, fontFamily: "Inter_600SemiBold" },
  progressBarWrap: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    height: 3,
    backgroundColor: "rgba(255,255,255,0.15)",
  },
  progressBarFill: { height: "100%", borderRadius: 2 },
  bottomGradient: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    height: 260,
  },
  bottomInfo: {
    position: "absolute",
    left: 0,
    right: 72,
    bottom: 0,
    paddingHorizontal: 16,
    gap: 6,
  },
  authorRow: { flexDirection: "row", alignItems: "center", gap: 10 },
  authorAvatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: "#fff",
  },
  authorInitial: { fontSize: 14, fontFamily: "Inter_700Bold", color: "#fff" },
  authorName: { fontSize: 14, fontFamily: "Inter_700Bold", color: "#fff" },
  timeAgo: { fontSize: 11, fontFamily: "Inter_400Regular", color: "rgba(255,255,255,0.7)" },
  videoTitle: {
    fontSize: 17,
    fontFamily: "Inter_700Bold",
    color: "#fff",
    lineHeight: 22,
  },
  videoDesc: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    color: "rgba(255,255,255,0.8)",
    lineHeight: 18,
  },
  rightActions: {
    position: "absolute",
    right: 12,
    alignItems: "center",
    gap: 20,
  },
  actionItem: { alignItems: "center", gap: 4 },
  actionIconWrap: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(255,255,255,0.12)",
  },
  actionCount: {
    fontSize: 12,
    fontFamily: "Inter_600SemiBold",
    color: "#fff",
    textShadowColor: "rgba(0,0,0,0.5)",
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
  authorAvatarSmall: {
    width: 46,
    height: 46,
    borderRadius: 23,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2.5,
    borderColor: "#fff",
  },
  authorInitialSmall: { fontSize: 17, fontFamily: "Inter_700Bold", color: "#fff" },
  commentsSheet: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    height: 300,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 16,
    alignItems: "center",
  },
  commentsHandle: {
    width: 36,
    height: 4,
    borderRadius: 2,
    marginBottom: 14,
  },
  commentsTitle: {
    fontSize: 15,
    fontFamily: "Inter_700Bold",
    alignSelf: "flex-start",
    marginBottom: 20,
  },
  commentPlaceholder: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  commentPlaceholderText: { fontSize: 14, fontFamily: "Inter_400Regular" },
  indicators: {
    position: "absolute",
    right: 6,
    top: "50%",
    gap: 4,
    transform: [{ translateY: -40 }],
  },
  dot: {
    width: 3,
    height: 8,
    borderRadius: 2,
    backgroundColor: "rgba(255,255,255,0.3)",
  },
});
