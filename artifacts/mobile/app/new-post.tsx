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
import { useLang } from "@/context/LanguageContext";
import { useColors } from "@/hooks/useColors";
import type { PostType, MusicPlatform } from "@/data/seed";

type AllPostType = PostType;

const ROLE_COLORS: Record<string, string> = {
  client: "#00D4FF",
  producer: "#7C5CF6",
  photographer: "#00C48C",
  admin: "#FFB020",
};

function detectMusicPlatform(url: string): MusicPlatform {
  if (url.includes("spotify.com") || url.startsWith("spotify:")) return "spotify";
  if (url.includes("music.apple.com") || url.includes("itunes.apple.com")) return "apple_music";
  return "unknown";
}

function MusicPreview({ link, colors }: { link: string; colors: ReturnType<typeof useColors> }) {
  const platform = detectMusicPlatform(link);
  const platformColor = platform === "spotify" ? "#1DB954" : platform === "apple_music" ? "#FC3C44" : colors.primary;
  const platformName = platform === "spotify" ? "Spotify" : platform === "apple_music" ? "Apple Music" : "Music Link";
  const icon = platform === "spotify" ? "music" : "headphones";
  return (
    <View style={[pv.wrap, { backgroundColor: `${platformColor}10`, borderColor: `${platformColor}25` }]}>
      <View style={[pv.iconWrap, { backgroundColor: `${platformColor}20` }]}>
        <Feather name={icon as any} size={20} color={platformColor} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={[pv.platformLabel, { color: platformColor }]}>{platformName}</Text>
        <Text style={[pv.linkText, { color: colors.mutedForeground }]} numberOfLines={1}>
          {link.replace("https://", "")}
        </Text>
      </View>
      <Feather name="check-circle" size={16} color={platformColor} />
    </View>
  );
}

const pv = StyleSheet.create({
  wrap: { flexDirection: "row", alignItems: "center", gap: 10, borderRadius: 12, borderWidth: 1, padding: 12, marginTop: 8 },
  iconWrap: { width: 40, height: 40, borderRadius: 10, alignItems: "center", justifyContent: "center" },
  platformLabel: { fontSize: 13, fontFamily: "Inter_700Bold", marginBottom: 2 },
  linkText: { fontSize: 11, fontFamily: "Inter_400Regular" },
});

export default function NewPostScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const { addPost } = useApp();
  const { t } = useLang();

  const [type, setType] = useState<AllPostType>("status");
  const [text, setText] = useState("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [streamingLink, setStreamingLink] = useState("");
  const [musicLink, setMusicLink] = useState("");
  const [audioTitle, setAudioTitle] = useState("");
  const [audioDuration, setAudioDuration] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const s = styles(colors);
  const roleColor = ROLE_COLORS[user?.role ?? "client"] ?? colors.primary;

  const POST_TYPES: { id: AllPostType; label: string; icon: string; desc: string; color: string }[] = [
    { id: "status", label: t("statusUpdate"), icon: "message-square", desc: t("shareQuick"), color: roleColor },
    { id: "project", label: t("projectType"), icon: "layers", desc: t("showcaseRelease"), color: "#00C48C" },
    { id: "audio", label: t("audioTrack"), icon: "mic", desc: t("shareABeat"), color: "#7C5CF6" },
    { id: "music_embed", label: t("musicShare"), icon: "music", desc: t("pasteMusicLink"), color: "#1DB954" },
  ];

  const activeType = POST_TYPES.find((tp) => tp.id === type)!;

  function validate(): string | null {
    if (type === "status" && !text.trim()) return "Please write something";
    if (type === "project") {
      if (!title.trim()) return "Please enter a project title";
      if (!description.trim()) return "Please add a description";
    }
    if (type === "music_embed" && !musicLink.trim()) return "Please paste a music link";
    if (type === "audio" && !audioTitle.trim()) return "Please enter a track title";
    return null;
  }

  async function handlePost() {
    const err = validate();
    if (err) { setError(err); return; }
    if (!user) return;
    setLoading(true);
    setError("");
    try {
      if (type === "status") {
        await addPost({ authorId: user.id, type, text: text.trim() });
      } else if (type === "project") {
        await addPost({
          authorId: user.id, type,
          title: title.trim(),
          description: description.trim(),
          streamingLink: streamingLink.trim() || undefined,
        });
      } else if (type === "audio") {
        await addPost({
          authorId: user.id, type,
          text: text.trim() || undefined,
          audioTitle: audioTitle.trim(),
          audioDuration: parseInt(audioDuration, 10) || 120,
          audioUrl: undefined,
        });
      } else {
        const trimmed = musicLink.trim();
        await addPost({
          authorId: user.id, type,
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
      <View style={[s.header, { paddingTop: insets.top + 16, borderBottomColor: colors.border }]}>
        <TouchableOpacity style={s.cancelBtn} onPress={() => router.back()}>
          <Text style={[s.cancelText, { color: colors.mutedForeground }]}>{t("publishCancel")}</Text>
        </TouchableOpacity>
        <Text style={[s.headerTitle, { color: colors.foreground }]}>{t("newPost")}</Text>
        <TouchableOpacity
          style={[s.publishBtn, { backgroundColor: activeType.color, opacity: loading ? 0.7 : 1 }]}
          onPress={handlePost}
          disabled={loading}
        >
          {loading ? <ActivityIndicator color="#fff" size="small" /> : (
            <Text style={s.publishBtnText}>{t("publish")}</Text>
          )}
        </TouchableOpacity>
      </View>

      <ScrollView
        contentContainerStyle={[s.scroll, { paddingBottom: insets.bottom + 40 }]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={s.authorRow}>
          <View style={[s.avatar, { backgroundColor: user?.avatarColor ?? colors.primary }]}>
            <Text style={s.avatarText}>{user?.name.charAt(0).toUpperCase() ?? "?"}</Text>
          </View>
          <View>
            <Text style={[s.authorName, { color: colors.foreground }]}>{user?.name}</Text>
            <Text style={[s.authorSub, { color: colors.mutedForeground }]}>{t("postingTo")}</Text>
          </View>
        </View>

        <Text style={[s.sectionLabel, { color: colors.mutedForeground }]}>{t("postType")}</Text>

        <View style={s.typeGrid}>
          {POST_TYPES.map((tp) => {
            const active = type === tp.id;
            return (
              <TouchableOpacity
                key={tp.id}
                style={[s.typeCard, { backgroundColor: active ? `${tp.color}12` : colors.card, borderColor: active ? tp.color : colors.border }]}
                onPress={() => { setType(tp.id); setError(""); Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); }}
                activeOpacity={0.8}
              >
                <View style={[s.typeIcon, { backgroundColor: `${tp.color}15` }]}>
                  <Feather name={tp.icon as any} size={16} color={tp.color} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={[s.typeLabel, { color: active ? tp.color : colors.foreground }]}>{tp.label}</Text>
                  <Text style={[s.typeDesc, { color: colors.mutedForeground }]} numberOfLines={1}>{tp.desc}</Text>
                </View>
                {active && <Feather name="check-circle" size={16} color={tp.color} />}
              </TouchableOpacity>
            );
          })}
        </View>

        {(type === "status" || type === "music_embed") && (
          <TextInput
            style={[s.textArea, { color: colors.foreground, borderColor: colors.border, backgroundColor: colors.input }]}
            placeholder={type === "status" ? t("statusPlaceholder") : t("captionOptional")}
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
            <View style={[s.inputRow, { borderColor: colors.border, backgroundColor: colors.input }]}>
              <Feather name="layers" size={16} color={colors.mutedForeground} style={s.inputIcon} />
              <TextInput
                style={[s.inputField, { color: colors.foreground }]}
                placeholder={t("projectTitle")}
                placeholderTextColor={colors.mutedForeground}
                value={title}
                onChangeText={setTitle}
                maxLength={80}
              />
            </View>
            <TextInput
              style={[s.textArea, { color: colors.foreground, borderColor: colors.border, backgroundColor: colors.input, marginTop: 0 }]}
              placeholder={t("projectDesc")}
              placeholderTextColor={colors.mutedForeground}
              value={description}
              onChangeText={setDescription}
              multiline
              numberOfLines={4}
              textAlignVertical="top"
              maxLength={400}
            />
            <View style={[s.inputRow, { borderColor: colors.border, backgroundColor: colors.input }]}>
              <Feather name="link" size={16} color={colors.mutedForeground} style={s.inputIcon} />
              <TextInput
                style={[s.inputField, { color: colors.foreground }]}
                placeholder={t("streamingLink")}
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

        {type === "audio" && (
          <>
            <View style={[s.inputRow, { borderColor: colors.border, backgroundColor: colors.input }]}>
              <Feather name="mic" size={16} color="#7C5CF6" style={s.inputIcon} />
              <TextInput
                style={[s.inputField, { color: colors.foreground }]}
                placeholder={t("audioTitle")}
                placeholderTextColor={colors.mutedForeground}
                value={audioTitle}
                onChangeText={setAudioTitle}
                maxLength={80}
              />
            </View>
            <View style={[s.inputRow, { borderColor: colors.border, backgroundColor: colors.input }]}>
              <Feather name="clock" size={16} color={colors.mutedForeground} style={s.inputIcon} />
              <TextInput
                style={[s.inputField, { color: colors.foreground }]}
                placeholder={t("audioDuration")}
                placeholderTextColor={colors.mutedForeground}
                value={audioDuration}
                onChangeText={setAudioDuration}
                keyboardType="number-pad"
                maxLength={4}
              />
            </View>
            <TextInput
              style={[s.textArea, { color: colors.foreground, borderColor: colors.border, backgroundColor: colors.input, marginTop: 0 }]}
              placeholder={t("writeCaption")}
              placeholderTextColor={colors.mutedForeground}
              value={text}
              onChangeText={setText}
              multiline
              numberOfLines={3}
              textAlignVertical="top"
              maxLength={300}
            />
          </>
        )}

        {type === "music_embed" && (
          <>
            <View style={[s.inputRow, { borderColor: isLinkValid ? "#1DB954" : colors.border, backgroundColor: colors.input }]}>
              <Feather name="music" size={16} color={isLinkValid ? "#1DB954" : colors.mutedForeground} style={s.inputIcon} />
              <TextInput
                style={[s.inputField, { color: colors.foreground }]}
                placeholder={t("pasteSpotify")}
                placeholderTextColor={colors.mutedForeground}
                value={musicLink}
                onChangeText={setMusicLink}
                autoCapitalize="none"
                autoCorrect={false}
                keyboardType="url"
              />
              {isLinkValid && <Feather name="check-circle" size={16} color="#1DB954" />}
            </View>
            {isLinkValid && <MusicPreview link={musicLink} colors={colors} />}
            <Text style={[s.hint, { color: colors.mutedForeground }]}>{t("supportedLinks")}</Text>
          </>
        )}

        {error ? (
          <View style={s.errorRow}>
            <Feather name="alert-circle" size={13} color={colors.destructive} />
            <Text style={[s.errorText, { color: colors.destructive }]}>{error}</Text>
          </View>
        ) : null}

        {type === "status" && (
          <Text style={[s.charCount, { color: colors.mutedForeground }]}>{text.length}/500</Text>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function styles(colors: ReturnType<typeof useColors>) {
  return StyleSheet.create({
    root: { flex: 1 },
    header: {
      flexDirection: "row", alignItems: "center", justifyContent: "space-between",
      paddingHorizontal: 16, paddingBottom: 14, borderBottomWidth: 1,
    },
    cancelBtn: { paddingVertical: 6, paddingHorizontal: 4 },
    cancelText: { fontSize: 15, fontFamily: "Inter_400Regular" },
    headerTitle: { fontSize: 16, fontFamily: "Inter_700Bold" },
    publishBtn: { paddingHorizontal: 18, paddingVertical: 8, borderRadius: 20, minWidth: 80, alignItems: "center" },
    publishBtnText: { fontSize: 14, fontFamily: "Inter_700Bold", color: "#fff" },
    scroll: { paddingHorizontal: 16, paddingTop: 16, gap: 12 },
    authorRow: { flexDirection: "row", alignItems: "center", gap: 10, marginBottom: 4 },
    avatar: { width: 40, height: 40, borderRadius: 20, alignItems: "center", justifyContent: "center" },
    avatarText: { fontSize: 15, fontFamily: "Inter_700Bold", color: "#fff" },
    authorName: { fontSize: 14, fontFamily: "Inter_600SemiBold", marginBottom: 2 },
    authorSub: { fontSize: 12, fontFamily: "Inter_400Regular" },
    sectionLabel: { fontSize: 10, fontFamily: "Inter_600SemiBold", letterSpacing: 1, textTransform: "uppercase" },
    typeGrid: { gap: 8 },
    typeCard: {
      flexDirection: "row", alignItems: "center", gap: 12,
      padding: 12, borderRadius: 14, borderWidth: 1.5,
    },
    typeIcon: { width: 36, height: 36, borderRadius: 10, alignItems: "center", justifyContent: "center" },
    typeLabel: { fontSize: 14, fontFamily: "Inter_600SemiBold", marginBottom: 2 },
    typeDesc: { fontSize: 11, fontFamily: "Inter_400Regular" },
    textArea: {
      borderWidth: 1, borderRadius: 12, paddingHorizontal: 14,
      paddingTop: 12, paddingBottom: 12, fontSize: 15,
      fontFamily: "Inter_400Regular", minHeight: 110, marginTop: 4,
    },
    inputRow: {
      flexDirection: "row", alignItems: "center",
      borderWidth: 1, borderRadius: 12, paddingHorizontal: 14, height: 52,
    },
    inputIcon: { marginRight: 10 },
    inputField: { flex: 1, fontSize: 15, fontFamily: "Inter_400Regular" },
    hint: { fontSize: 12, fontFamily: "Inter_400Regular", marginTop: -4 },
    errorRow: { flexDirection: "row", alignItems: "center", gap: 6 },
    errorText: { fontSize: 13, fontFamily: "Inter_400Regular" },
    charCount: { fontSize: 12, fontFamily: "Inter_400Regular", textAlign: "right", marginTop: -8 },
  });
}
