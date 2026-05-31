import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import React, { useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useApp } from "@/context/AppContext";
import { useAuth } from "@/context/AuthContext";
import { useColors } from "@/hooks/useColors";
import type { PostType, MusicPlatform } from "@/data/seed";

const POST_TYPES: { id: PostType; label: string; icon: string; desc: string; color: string }[] = [
  {
    id: "status",
    label: "Status Update",
    icon: "message-square",
    desc: "Share a quick update or announcement",
    color: "#7C5CF6",
  },
  {
    id: "project",
    label: "Project",
    icon: "layers",
    desc: "Showcase a release or music video",
    color: "#00C48C",
  },
  {
    id: "music_embed",
    label: "Music Share",
    icon: "music",
    desc: "Paste a Spotify or Apple Music link",
    color: "#1DB954",
  },
];

function detectMusicPlatform(url: string): MusicPlatform {
  if (url.includes("spotify.com") || url.startsWith("spotify:")) return "spotify";
  if (url.includes("music.apple.com") || url.includes("itunes.apple.com")) return "apple_music";
  return "unknown";
}

function MusicPreview({
  link,
  colors,
}: {
  link: string;
  colors: ReturnType<typeof useColors>;
}) {
  const platform = detectMusicPlatform(link);
  const platformColor = platform === "spotify" ? "#1DB954" : platform === "apple_music" ? "#FC3C44" : colors.primary;
  const platformName = platform === "spotify" ? "Spotify" : platform === "apple_music" ? "Apple Music" : "Music Link";
  const icon = platform === "spotify" ? "music" : "headphones";

  return (
    <View
      style={[
        previewStyles.wrap,
        { backgroundColor: `${platformColor}10`, borderColor: `${platformColor}25` },
      ]}
    >
      <View style={[previewStyles.iconWrap, { backgroundColor: `${platformColor}20` }]}>
        <Feather name={icon as any} size={20} color={platformColor} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={[previewStyles.platformLabel, { color: platformColor }]}>
          {platformName}
        </Text>
        <Text style={[previewStyles.linkText, { color: colors.mutedForeground }]} numberOfLines={1}>
          {link.replace("https://", "")}
        </Text>
      </View>
      <Feather name="check-circle" size={16} color={platformColor} />
    </View>
  );
}

const previewStyles = StyleSheet.create({
  wrap: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    borderRadius: 12,
    borderWidth: 1,
    padding: 12,
    marginTop: 8,
  },
  iconWrap: {
    width: 40,
    height: 40,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  platformLabel: { fontSize: 13, fontFamily: "Inter_700Bold", marginBottom: 2 },
  linkText: { fontSize: 11, fontFamily: "Inter_400Regular" },
});

export default function NewPostScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const { addPost } = useApp();

  const [type, setType] = useState<PostType>("status");
  const [text, setText] = useState("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [streamingLink, setStreamingLink] = useState("");
  const [musicLink, setMusicLink] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const s = styles(colors);
  const activeType = POST_TYPES.find((t) => t.id === type)!;

  function validate(): string | null {
    if (type === "status" && !text.trim()) return "Please write something";
    if (type === "project") {
      if (!title.trim()) return "Please enter a project title";
      if (!description.trim()) return "Please add a description";
    }
    if (type === "music_embed" && !musicLink.trim()) return "Please paste a music link";
    return null;
  }

  async function handlePost() {
    const err = validate();
    if (err) {
      setError(err);
      return;
    }
    if (!user) return;
    setLoading(true);
    setError("");

    try {
      if (type === "status") {
        await addPost({ authorId: user.id, type, text: text.trim() });
      } else if (type === "project") {
        await addPost({
          authorId: user.id,
          type,
          title: title.trim(),
          description: description.trim(),
          streamingLink: streamingLink.trim() || undefined,
        });
      } else {
        const trimmed = musicLink.trim();
        await addPost({
          authorId: user.id,
          type,
          text: text.trim() || undefined,
          musicLink: trimmed,
          musicPlatform: detectMusicPlatform(trimmed),
        });
      }
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      router.back();
    } finally {
      setLoading(false);
    }
  }

  const isLinkValid =
    type === "music_embed" &&
    musicLink.length > 8 &&
    (musicLink.includes("spotify") || musicLink.includes("apple.com") || musicLink.includes("music."));

  return (
    <KeyboardAvoidingView
      style={[s.root, { backgroundColor: colors.background }]}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <View
        style={[
          s.modalHeader,
          {
            paddingTop: insets.top + 16,
            borderBottomColor: colors.border,
          },
        ]}
      >
        <TouchableOpacity style={s.cancelBtn} onPress={() => router.back()}>
          <Text style={[s.cancelText, { color: colors.mutedForeground }]}>Cancel</Text>
        </TouchableOpacity>
        <Text style={[s.modalTitle, { color: colors.foreground }]}>New Post</Text>
        <TouchableOpacity
          style={[
            s.postBtn,
            {
              backgroundColor: activeType.color,
              opacity: loading ? 0.7 : 1,
            },
          ]}
          onPress={handlePost}
          disabled={loading}
          activeOpacity={0.85}
        >
          {loading ? (
            <ActivityIndicator color="#fff" size="small" />
          ) : (
            <Text style={s.postBtnText}>Publish</Text>
          )}
        </TouchableOpacity>
      </View>

      <ScrollView
        contentContainerStyle={[s.scroll, { paddingBottom: insets.bottom + 32 }]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={s.authorRow}>
          <View
            style={[s.avatar, { backgroundColor: user?.avatarColor ?? colors.primary }]}
          >
            <Text style={s.avatarText}>{user?.name.charAt(0).toUpperCase() ?? "?"}</Text>
          </View>
          <View>
            <Text style={[s.authorName, { color: colors.foreground }]}>{user?.name}</Text>
            <Text style={[s.authorRole, { color: colors.mutedForeground }]}>
              Posting to Community Feed
            </Text>
          </View>
        </View>

        <Text style={[s.sectionLabel, { color: colors.mutedForeground }]}>POST TYPE</Text>
        <View style={s.typeRow}>
          {POST_TYPES.map((t) => {
            const active = type === t.id;
            return (
              <TouchableOpacity
                key={t.id}
                style={[
                  s.typeChip,
                  {
                    backgroundColor: active ? `${t.color}15` : colors.card,
                    borderColor: active ? t.color : colors.border,
                  },
                ]}
                onPress={() => {
                  setType(t.id);
                  setError("");
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                }}
                activeOpacity={0.8}
              >
                <Feather
                  name={t.icon as any}
                  size={14}
                  color={active ? t.color : colors.mutedForeground}
                />
                <Text
                  style={[
                    s.typeChipText,
                    { color: active ? t.color : colors.mutedForeground },
                  ]}
                >
                  {t.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <View
          style={[
            s.typeDesc,
            {
              backgroundColor: `${activeType.color}08`,
              borderColor: `${activeType.color}20`,
            },
          ]}
        >
          <Feather name={activeType.icon as any} size={13} color={activeType.color} />
          <Text style={[s.typeDescText, { color: activeType.color }]}>
            {activeType.desc}
          </Text>
        </View>

        {(type === "status" || type === "music_embed") && (
          <TextInput
            style={[
              s.textArea,
              {
                color: colors.foreground,
                borderColor: colors.border,
                backgroundColor: colors.input,
              },
            ]}
            placeholder={
              type === "status"
                ? "What's on your mind? Share a studio update, availability, or announcement..."
                : "Add a caption (optional)..."
            }
            placeholderTextColor={colors.mutedForeground}
            value={text}
            onChangeText={setText}
            multiline
            numberOfLines={5}
            textAlignVertical="top"
            maxLength={500}
          />
        )}

        {type === "project" && (
          <>
            <View
              style={[
                s.inputWrap,
                { borderColor: colors.border, backgroundColor: colors.input },
              ]}
            >
              <Feather name="layers" size={16} color={colors.mutedForeground} style={s.inputIcon} />
              <TextInput
                style={[s.inputField, { color: colors.foreground }]}
                placeholder="Project title (e.g. Midnight Frequencies EP)"
                placeholderTextColor={colors.mutedForeground}
                value={title}
                onChangeText={setTitle}
                maxLength={80}
              />
            </View>
            <TextInput
              style={[
                s.textArea,
                {
                  color: colors.foreground,
                  borderColor: colors.border,
                  backgroundColor: colors.input,
                  marginTop: 0,
                },
              ]}
              placeholder="Describe your project — the story behind it, where it was made, what inspired it..."
              placeholderTextColor={colors.mutedForeground}
              value={description}
              onChangeText={setDescription}
              multiline
              numberOfLines={4}
              textAlignVertical="top"
              maxLength={400}
            />
            <View
              style={[
                s.inputWrap,
                { borderColor: colors.border, backgroundColor: colors.input },
              ]}
            >
              <Feather name="link" size={16} color={colors.mutedForeground} style={s.inputIcon} />
              <TextInput
                style={[s.inputField, { color: colors.foreground }]}
                placeholder="Streaming link (Spotify, Apple Music, YouTube...)"
                placeholderTextColor={colors.mutedForeground}
                value={streamingLink}
                onChangeText={setStreamingLink}
                autoCapitalize="none"
                autoCorrect={false}
                keyboardType="url"
              />
            </View>
          </>
        )}

        {type === "music_embed" && (
          <>
            <View
              style={[
                s.inputWrap,
                {
                  borderColor: isLinkValid ? "#1DB954" : colors.border,
                  backgroundColor: colors.input,
                },
              ]}
            >
              <Feather
                name="music"
                size={16}
                color={isLinkValid ? "#1DB954" : colors.mutedForeground}
                style={s.inputIcon}
              />
              <TextInput
                style={[s.inputField, { color: colors.foreground }]}
                placeholder="Paste Spotify or Apple Music link..."
                placeholderTextColor={colors.mutedForeground}
                value={musicLink}
                onChangeText={setMusicLink}
                autoCapitalize="none"
                autoCorrect={false}
                keyboardType="url"
              />
              {isLinkValid && (
                <Feather name="check-circle" size={16} color="#1DB954" />
              )}
            </View>
            {isLinkValid && (
              <MusicPreview link={musicLink} colors={colors} />
            )}
            <Text style={[s.linkHint, { color: colors.mutedForeground }]}>
              Supported: open.spotify.com, music.apple.com
            </Text>
          </>
        )}

        {error ? (
          <View style={s.errorRow}>
            <Feather name="alert-circle" size={13} color={colors.destructive} />
            <Text style={[s.errorText, { color: colors.destructive }]}>{error}</Text>
          </View>
        ) : null}

        {type === "status" && (
          <Text style={[s.charCount, { color: colors.mutedForeground }]}>
            {text.length}/500
          </Text>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function styles(colors: ReturnType<typeof useColors>) {
  return StyleSheet.create({
    root: { flex: 1 },
    modalHeader: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      paddingHorizontal: 16,
      paddingBottom: 14,
      borderBottomWidth: 1,
    },
    cancelBtn: { paddingVertical: 6, paddingHorizontal: 4 },
    cancelText: { fontSize: 15, fontFamily: "Inter_400Regular" },
    modalTitle: { fontSize: 16, fontFamily: "Inter_700Bold" },
    postBtn: {
      paddingHorizontal: 18,
      paddingVertical: 8,
      borderRadius: 20,
      minWidth: 80,
      alignItems: "center",
    },
    postBtnText: { fontSize: 14, fontFamily: "Inter_700Bold", color: "#fff" },
    scroll: { paddingHorizontal: 16, paddingTop: 16, gap: 12 },
    authorRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: 10,
      marginBottom: 4,
    },
    avatar: {
      width: 40,
      height: 40,
      borderRadius: 20,
      alignItems: "center",
      justifyContent: "center",
    },
    avatarText: { fontSize: 15, fontFamily: "Inter_700Bold", color: "#fff" },
    authorName: { fontSize: 14, fontFamily: "Inter_600SemiBold", marginBottom: 2 },
    authorRole: { fontSize: 12, fontFamily: "Inter_400Regular" },
    sectionLabel: {
      fontSize: 10,
      fontFamily: "Inter_600SemiBold",
      letterSpacing: 1,
      textTransform: "uppercase",
    },
    typeRow: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
    typeChip: {
      flexDirection: "row",
      alignItems: "center",
      gap: 6,
      paddingHorizontal: 12,
      paddingVertical: 7,
      borderRadius: 20,
      borderWidth: 1.5,
    },
    typeChipText: { fontSize: 13, fontFamily: "Inter_600SemiBold" },
    typeDesc: {
      flexDirection: "row",
      alignItems: "center",
      gap: 8,
      padding: 10,
      borderRadius: 10,
      borderWidth: 1,
    },
    typeDescText: { fontSize: 12, fontFamily: "Inter_400Regular", flex: 1 },
    textArea: {
      borderWidth: 1,
      borderRadius: 12,
      paddingHorizontal: 14,
      paddingTop: 12,
      paddingBottom: 12,
      fontSize: 15,
      fontFamily: "Inter_400Regular",
      minHeight: 120,
      marginTop: 4,
    },
    inputWrap: {
      flexDirection: "row",
      alignItems: "center",
      borderWidth: 1,
      borderRadius: 12,
      paddingHorizontal: 14,
      height: 52,
    },
    inputIcon: { marginRight: 10 },
    inputField: {
      flex: 1,
      fontSize: 15,
      fontFamily: "Inter_400Regular",
    },
    linkHint: { fontSize: 12, fontFamily: "Inter_400Regular", marginTop: -4 },
    errorRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: 6,
    },
    errorText: { fontSize: 13, fontFamily: "Inter_400Regular" },
    charCount: {
      fontSize: 12,
      fontFamily: "Inter_400Regular",
      textAlign: "right",
      marginTop: -8,
    },
  });
}
